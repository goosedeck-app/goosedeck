// The setup guide. It runs once on a new display, and Settings can reopen any single step.
const setup = (() => {
  let now = {}, at = 0, single = false, timer, appsTimer;
  const save = async what => { now = await shine(send('settings', what)); settings.apply(now); };
  // Quick taps are saved together, once you pause or leave the step.
  let waiting = {};
  function soon(what) {
    now = { ...now, ...what };
    Object.assign(waiting, what);
    clearTimeout(appsTimer);
    appsTimer = setTimeout(flush, 1200);
  }
  async function flush() {
    clearTimeout(appsTimer);
    const what = waiting;
    if (!Object.keys(what).length) return true;
    waiting = {};
    try {
      const saved = await shine(send('settings', what));
      now = { ...saved, ...waiting }; // keeps anything tapped meanwhile
      settings.apply(now);
      if (what.leagues || what.teams) ['leagues', 'sports', 'myteams', 'playoffs', 'events', 'sportsnews'].forEach(refresh);
      return true;
    } catch (e) { waiting = { ...what, ...waiting }; say(e.message); return false; }
  }
  const say = text => fill('#setupnote', text);
  const chips = (list, remove) => el('div', 'chips', ...list.map(([label, id]) => button('soft', () => remove(id), label, el('span', 'x', ' ×'))));
  const lists = {}; // each league's teams, fetched once
  let league = '';

  // A search box and its matches. `rest` stays on screen until you type.
  function finder(placeholder, api, words, choose, rest) {
    const box = el('input', '');
    Object.assign(box, { id: 'setupbox', placeholder, autocomplete: 'off', maxLength: 60 });
    fill('#setupbody', el('form', '', box), el('div', 'scroll', el('div', '')), rest);
    $('#setupbody .scroll > div').id = 'setupfound';
    rest.id = 'setuprest';
    search('#setupbox', '#setupfound', '#setuprest', api, words, choose);
  }
  async function change(what) {
    say('');
    try { await save(what); draw(); } catch (e) { return say(e.message); }
    if (what.city || what.units) { refresh('weather'); refresh('cities'); }
  }

  const STEPS = {
    welcome: { title: 'Welcome to Goosedeck', note: 'Let’s set up your display. It takes about five minutes, and you can change everything later in Settings.', draw() {
      fill('#setupbody', el('div', 'biglogo', logo()), settings.languages(now.language, async language => { try { await save({ language }); if (language !== LANG) location.reload(); } catch (e) { say(e.message); } }));
    } },
    wifi: { title: 'Connect to Wi-Fi', note: 'When you’re connected, tap the round Home button to come back here.', async draw() {
      const open = el('a', 'soft linkbutton', 'Open Wi-Fi settings');
      open.href = 'intent:#Intent;action=android.settings.WIFI_SETTINGS;end';
      const state = el('p', '', 'Checking…');
      fill('#setupbody', open, state);
      const look = async () => {
        const { online } = await get('online').catch(() => ({}));
        state.textContent = online ? '✓ You’re online' : 'Not online yet';
        state.classList.toggle('up', Boolean(online));
        if (state.isConnected) timer = setTimeout(look, 4000);
      };
      look();
    } },
    apps: { title: 'Choose your apps', note: 'Tap to turn each one on or off. You can change this any time in Settings.', leave: () => flush(), draw() {
      fill('#setupbody', el('div', 'apps', ...Object.entries(APPS).map(([id, note]) => {
        const b = button('card', () => {
          const on = now.hidden.includes(id);
          soon({ hidden: on ? now.hidden.filter(x => x !== id) : [...now.hidden, id] });
          b.setAttribute('aria-pressed', on);
        }, appIcon(id), el('div', '', el('div', '', appName(id)), el('small', 'muted', note)), el('i', 'switch'));
        b.setAttribute('aria-pressed', !now.hidden.includes(id));
        return b;
      })));
    } },
    city: { title: 'Where do you live?', note: 'For the weather, and the sunrise and sunset behind the clock.', done: () => now.city || 'Pick your city first', draw() {
      finder('Type your city', 'citysearch', p => [p.name, p.where], p => change({ city: [p.name, p.where].filter(Boolean).join(', ') }),
        el('div', '', el('p', now.city ? 'up' : 'muted', now.city ? `✓ ${now.city}` : 'No city yet'), settings.units(change)));
    } },
    theme: { title: 'Pick a background', note: 'Each one moves through three scenes. Then choose its colors from the color wheel.', draw() { const host = el('div', 'backgrounds'); fill('#setupbody', host); picker.draw(host, now, change); } },
    family: { app: 'games', title: 'Who lives here?', note: 'Names for games and high scores. “Guest” is always there.', draw() {
      const box = el('input', ''), people = now.players.filter(p => p !== 'Guest'), form = el('form', '', box, el('button', '', 'Add'));
      Object.assign(box, { placeholder: 'Add a name', maxLength: 16, autocomplete: 'off' });
      form.onsubmit = e => {
        e.preventDefault();
        const name = box.value.trim();
        if (/^computer$/i.test(name)) return say('The computer player already has that name');
        if (name) change({ players: [...people.filter(p => !/^Player \d$/.test(p)), name, 'Guest'] });
      };
      fill('#setupbody', form, chips(people.map(p => [p, p]), id => change({ players: [...people.filter(p => p !== id), 'Guest'] })));
    } },
    learnfirst: { app: 'games', title: 'Learn first, then play', note: 'Optional. A parental control for the Games screen.', leave: () => { parents.lock(); return true; }, draw: () => parents.draw(say) },
    calendar: { app: 'calendar', title: 'Add your calendar', get note() { return now.hidden.includes('phone') ? 'Optional. Paste or type the address below.' : 'Optional. The easy way: tap the box, then “Type on your phone”, and paste the address there.'; }, draw() {
      const box = el('input', ''), form = el('form', '', box, el('button', '', 'Save'));
      Object.assign(box, { placeholder: 'https://…/basic.ics', maxLength: 500, autocomplete: 'off', type: 'password' });
      form.onsubmit = async e => { e.preventDefault(); box.blur(); say('Checking your calendar…'); await change({ calendarUrl: box.value.trim() }); refresh('calendar'); };
      fill('#setupbody', el('p', now.calendar ? 'up' : 'muted', now.calendar ? '✓ Your calendar is connected' : 'No calendar yet'),
        el('p', 'muted', 'In Google Calendar on a computer: Settings, pick your calendar, then copy “Secret address in iCal format”. Keep it private: anyone who has it can read your calendar.'), form,
        ...(now.calendar ? [button('soft', () => change({ calendarUrl: '' }), 'Remove calendar')] : []));
    } },
    photos: { app: 'photos', title: 'Add your photos', note: 'Optional. They show when nobody touches the screen. Tap photos to pick ones to remove.', async draw() {
      const host = el('div', 'photostep');
      fill('#setupbody', host);
      await pictures.draw(host, say, n => { now = { ...now, photos: n }; settings.apply(now); });
    } },
    leagues: { app: 'sports', title: 'Pick your leagues', note: 'Scores and results for these show on the Sports screen.', leave: flush, async draw() {
      fill('#setupbody', el('div', 'biglogo', logo(true)));
      const found = await get('leagues').catch(e => { say(e.message); return []; });
      if (key() !== 'leagues') return;
      fill('#setupbody', el('div', 'apps picks', ...found.map(({ id, name, about }) => {
        const b = button('card', () => {
          const on = !now.leagues.includes(id);
          soon({ leagues: on ? [...now.leagues, id] : now.leagues.filter(x => x !== id) });
          b.setAttribute('aria-pressed', on);
        }, el('div', '', el('div', '', name), el('small', 'muted', about)), el('i', 'switch'));
        b.setAttribute('aria-pressed', now.leagues.includes(id));
        return b;
      })));
    } },
    teams: { app: 'sports', title: 'Pick your teams', note: 'Optional. Their games show on your home screen. Up to five in each league.', leave: flush, async draw() {
      fill('#setupbody', el('div', 'biglogo', logo(true)));
      const all = await get('leagues').catch(e => { say(e.message); return []; }), found = all.filter(l => !l.tour && now.leagues.includes(l.id));
      if (key() !== 'teams') return;
      if (!found.length) return fill('#setupbody', el('p', 'muted', 'None of the leagues you follow have teams. Add some under Leagues.'));
      if (!found.some(l => l.id === league)) league = found[0].id;
      const pills = el('div', 'pills'), box = el('input', ''), form = el('form', '', box), grid = el('div', 'apps picks teamgrid');
      Object.assign(box, { placeholder: 'Search teams', autocomplete: 'off', maxLength: 40 });
      form.onsubmit = e => { e.preventDefault(); box.blur(); };
      fill('#setupbody', pills, form, grid);
      const mine = () => now.teams[league] ?? [], shown = () => {
        const list = lists[league], text = box.value.trim().toLowerCase(), has = t => mine().some(x => x.id === t.id);
        const match = list.filter(t => t.full.toLowerCase().includes(text));
        return [...match.filter(has), ...match.filter(t => !has(t))].slice(0, 60);
      };
      const cards = () => grid.replaceChildren(...shown().map(t => {
        const img = el('img'), b = button('card', () => {
          const on = !mine().some(x => x.id === t.id);
          say('');
          if (on && mine().length >= 5) return say('That’s five teams. Turn one off first.');
          soon({ teams: { ...now.teams, [league]: on ? [...mine(), { id: t.id, name: t.name, words: t.words }] : mine().filter(x => x.id !== t.id) } });
          b.setAttribute('aria-pressed', on);
        }, img, el('div', '', t.full));
        Object.assign(img, { alt: '', loading: 'lazy', onerror() { img.style.visibility = 'hidden'; } });
        if (t.logo) img.src = t.logo; else img.style.visibility = 'hidden';
        b.setAttribute('aria-pressed', mine().some(x => x.id === t.id));
        return b;
      }));
      async function choose(id) {
        league = id;
        box.value = '';
        const at = pills.scrollLeft;
        pills.replaceChildren(...found.map(l => { const b = button('', () => choose(l.id), l.name); b.setAttribute('aria-pressed', l.id === id); return b; }));
        pills.scrollLeft = at;
        form.hidden = true;
        grid.replaceChildren(logo(true));
        try { lists[id] ??= await get(`leagueteams?league=${id}`); } catch (e) { return void (league === id && grid.replaceChildren(el('span', 'muted', e.message))); }
        if (league !== id) return;
        form.hidden = lists[id].length <= 60;
        cards();
      }
      box.oninput = cards;
      await choose(league);
    } },
    stocks: { app: 'markets', title: 'Pick your stocks', note: 'Optional. Prices and news show beside the clock. The first nine fit on one page.', draw() {
      const label = s => s.symbol.replace(/-USD$/, '');
      finder('Search a company or coin', 'stocksearch', s => [`${s.label} · ${s.name}`, s.exchange],
        s => change({ stocks: [...now.stocks.filter(x => x.symbol !== s.symbol), { symbol: s.symbol, ...(s.symbol.endsWith('-USD') && { news: s.name.replace(/ USD$/, '') }) }] }).then(again),
        chips(now.stocks.map(s => [label(s), s.symbol]), id => change({ stocks: now.stocks.filter(s => s.symbol !== id) }).then(again)));
    } },
    claude: { app: 'claude', title: 'Talk to Claude', note: 'Optional. Ask about your day, your teams or anything else, by voice or by typing.', async draw() {
      fill('#setupbody', el('div', 'biglogo', logo(true)));
      const { connected, hears, speaks } = await get('claude').catch(e => { say(e.message); return {}; });
      if (key() !== 'claude') return;
      const row = (name, note, id, can, missing) => el('div', 'setting', el('div', '', el('div', '', name), el('small', 'muted', can ? note : missing)), ...(can ? [el('div', 'pills', ...[[true, 'On'], [false, 'Off']].map(([v, label]) => {
        const b = button('', () => change({ [id]: v }), label);
        b.setAttribute('aria-pressed', now[id] === v);
        return b;
      }))] : []));
      const connect = async key => {
        say(key ? 'Checking your key…' : '');
        try { await shine(send('claudekey', { key })); say(''); draw(); } catch (e) { say(e.message); }
      };
      const box = el('input', ''), form = el('form', '', box, el('button', '', 'Connect'));
      Object.assign(box, { placeholder: 'Your Claude key', maxLength: 220, autocomplete: 'off', type: 'password' });
      form.onsubmit = e => { e.preventDefault(); box.blur(); if (box.value.trim()) connect(box.value.trim()); };
      fill('#setupbody', ...(connected ? [el('div', 'hoursrow', el('p', 'up', '✓ Claude is connected'), button('soft', () => connect(''), 'Disconnect'))] : [
        el('p', 'muted', 'On a computer, sign in at platform.claude.com, create an API key and set a monthly spending limit. Claude Max, Ultra and Team plans include API credit you can claim on claude.ai, under Settings > Billing.'), form,
        el('small', 'muted', `${now.hidden.includes('phone') ? '' : 'The easy way: tap the box, then “Type on your phone”, and paste the key there. '}It’s kept on this display. Anyone who has it can spend your credit, so keep it private.`)]),
      el('div', '', row('Microphone', LANG === 'en' ? 'Listens only after you tap, and your voice never leaves this display' : 'Understands English only', 'mic', hears, 'Run the installer again to add speech'),
        row('Read answers aloud', 'The voice speaks English only', 'aloud', speaks, 'Run the installer again to add the voice')),
      el('small', 'muted', 'Questions go to Claude as text, with any calendar, list or score details needed to answer them. Apps you turn off are never looked up.'));
    } },
    done: { title: 'You’re all set', note: '', draw() {
      fill('#setupbody', el('div', 'biglogo', logo()), el('p', '', 'Swipe left or right, or tap the buttons, to move between screens.'), el('p', 'muted', 'You can turn apps on or off any time in Settings.'));
    } },
  };
  const again = () => { refresh('stocks'); refresh('news'); };
  // Steps for apps that are turned off are skipped.
  const keys = Object.keys(STEPS), key = () => keys[at], wanted = i => !now.hidden.includes(STEPS[keys[i]].app);
  function beside(way) { let i = at + way; while (!wanted(i)) i += way; return i; }
  function draw() {
    clearTimeout(timer);
    const step = STEPS[key()];
    $('#setuptitle').textContent = step.title;
    fill('#setuphint', step.note);
    $('#setupback').hidden = single || !at;
    $('#setupnext').textContent = single ? 'Done' : key() === 'welcome' ? 'Start' : key() === 'done' ? 'Finish' : 'Next';
    fill('#setupdots', ...(single ? [] : keys.flatMap((k, i) => (wanted(i) ? [el('i', i === at ? 'on' : '')] : []))));
    step.draw();
  }
  function go(to) { say(''); at = to; draw(); }
  $('#setupback').onclick = async () => { if (await (STEPS[key()].leave?.() ?? true)) go(beside(-1)); };
  $('#setupnext').onclick = async () => {
    const ok = STEPS[key()].done?.() ?? true;
    if (key() === 'city' && !now.city) return say(ok);
    if (!await (STEPS[key()].leave?.() ?? true)) return;
    if (!single && at < keys.length - 1) return go(beside(1));
    clearTimeout(timer);
    if (!single) await save({ setup: true }).catch(() => {});
    $('#setup').hidden = true;
    settings.open();
    if (views[current] === 'claude') claude.open();
  };
  return {
    get showing() { return !$('#setup').hidden; },
    open(step, latest) { now = latest; single = Boolean(step); at = step ? keys.indexOf(step) : 0; $('#setup').hidden = false; go(at); },
  };
})();
