// The Settings screen. Choices are kept on the display, so updates never undo them.
const settings = (() => {
  let now = null;
  function apply(s) {
    now = s;
    idleMs = s.idleMinutes * 60000;
    slideMs = s.photoSeconds * 1000;
    night = s.night ?? [];
    scene.apply(s);
    claude.apply(s);
    setApps(s.hidden);
    draw();
  }
  async function change(what) {
    try {
      apply(await shine(send('settings', what)));
      if (what.language && what.language !== LANG) return location.reload(); // drawn again in the new language
      fill('#setnote', 'Saved');
      if (what.units || what.city) { refresh('weather'); refresh('cities'); }
    } catch (e) { fill('#setnote', e.message); }
  }
  const pills = (value, options, choose) => el('div', 'pills', ...options.map(([v, label]) => {
    const b = button('', () => choose(v), label);
    b.setAttribute('aria-pressed', v === value);
    return b;
  }));
  const languages = (value, choose) => { const p = pills(value, [['en', 'English'], ['fr', 'Français'], ['es', 'Español'], ['pl', 'Polski']], choose); p.classList.add('keep'); return p; };
  const line = (name, note, control) => el('div', 'setting', el('div', '', el('div', '', name), el('small', 'muted', note)), control);
  const HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`);
  function hour(value, choose) {
    const box = el('select', '', ...HOURS.map(h => new Option(time(`2000-01-01T${h}`), h, false, h === value)));
    box.onchange = () => choose(box.value);
    return box;
  }
  const units = choose => pills(now.units, [['celsius', '°C'], ['fahrenheit', '°F']], value => choose({ units: value }));
  function updateNote({ ready, checked, next, error, apps }) {
    if (apps.length) return `Plug into your computer and run the installer to update ${apps.join(' and ')}`;
    if (!ready) return 'These start with the first public release';
    if (error) return error;
    return checked ? `Last checked ${new Date(checked).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}${next ? '' : ' · up to date'}` : 'Checks every night around 3 AM';
  }
  async function updateNow() {
    fill('#setnote', 'Checking for updates…');
    try {
      const { version } = await shine(send('update', {}));
      fill('#setnote', version ? `Installing version ${version}…` : 'You have the newest version');
    } catch (e) { fill('#setnote', e.message); }
  }
  // Starts Goosedeck again, then draws the screen afresh once it answers.
  async function restart() {
    fill('#setnote', 'Restarting Goosedeck…');
    try { await send('restart', {}); } catch {}
    const back = async () => { try { if ((await fetch('/api/health')).ok) return location.reload(); } catch {} setTimeout(back, 2000); };
    setTimeout(back, 4000);
  }
  function draw() {
    if (!now || views[current] !== 'settings') return;
    picker.draw($('#themes'), now, change);
    const on = now.night?.length === 2, [from, to] = on ? now.night : ['22:00', '07:00'];
    const has = id => !now.hidden.includes(id), more = (step, name, note) => line(name, note, button('soft', () => setup.open(step, now), 'Change'));
    fill('#options',
      line('Language', 'For every screen. Lessons are taught in English', languages(now.language, language => change({ language }))),
      more('apps', 'Apps', `${Object.keys(APPS).filter(has).length} of ${Object.keys(APPS).length} turned on`),
      ...(has('weatherview') ? [line('Temperature', 'Used on every weather screen', units(change))] : []),
      ...(has('photos') ? [more('photos', 'Photos', pictures.count(now.photos)), line('Photos start after', 'When nobody touches the screen', pills(now.idleMinutes, [2, 5, 10, 30].map(n => [n, `${n} min`]), idleMinutes => change({ idleMinutes }))),
      line('Change photo every', 'While photos are showing', pills(now.photoSeconds, [[10, '10 sec'], [20, '20 sec'], [60, '1 min']], photoSeconds => change({ photoSeconds })))] : []),
      line('Change scene every', 'Each background has three', pills(now.sceneMinutes, [[2, '2 min'], [10, '10 min'], [60, '1 hour'], [1440, '24 hours']], sceneMinutes => change({ sceneMinutes }))),
      line('Night clock', 'A dim clock while you sleep', pills(on, [[true, 'On'], [false, 'Off']], yes => change({ night: yes ? [from, to] : [] }))),
      ...(on ? [line('Night hours', 'Start and end', el('div', 'hoursrow', hour(from, v => change({ night: [v, to] })), el('span', 'muted', 'to'), hour(to, v => change({ night: [from, v] }))))] : []),
      ...[['games', 'family', 'Players', now.players.filter(p => p !== 'Guest').join(', ') || 'Nobody yet'], ['games', 'learnfirst', 'Learn first, then play', parents.summary()], ['calendar', 'calendar', 'Calendar', now.calendar ? 'Connected' : 'Not connected'], ['sports', 'leagues', 'Leagues', `${now.leagues.length} followed`],
        ['sports', 'teams', 'Teams', now.leagues.flatMap(l => now.teams[l] ?? []).map(t => t.name).join(', ') || 'None yet'],
        ['claude', 'claude', 'Claude', now.mic ? 'Microphone on: only after you tap' : 'Microphone off'],
        ['markets', 'stocks', 'Stocks', `${now.stocks.length} beside the clock`]].filter(([app]) => has(app)).map(([, ...row]) => more(...row)),
      line('Nightly updates', updateNote(now.updates), pills(now.autoUpdate, [[true, 'On'], [false, 'Off']], autoUpdate => change({ autoUpdate }))),
      line('Firewall', 'Choose what each app may connect to', firewall()),
      line('Goosedeck', `Version ${now.version}`, el('div', 'hoursrow', ...(now.updates.ready ? [button('soft', updateNow, 'Update now')] : []), button('soft', restart, 'Restart Goosedeck'), button('soft', () => setup.open(null, now), 'Setup guide'))));
    $('#homecity').placeholder = `Home city: ${now.city}`;
  }
  search('#homecity', '#homefound', '#options', 'citysearch', p => [p.name, p.where], p => change({ city: [p.name, p.where].filter(Boolean).join(', ') }));
  function firewall() {
    const a = el('a', 'soft linkbutton', 'Open');
    a.href = 'intent:#Intent;component=com.celzero.bravedns/.ui.activity.LauncherAliasAppLock;end';
    return a;
  }
  return { apply, units, languages, open() { fill('#setnote'); picker.open(); draw(); } };
})();
