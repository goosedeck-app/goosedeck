// The parental control on screen: the PIN pad, what a child sees when it's time to learn, and the rules in Settings.
const parents = (() => {
  const AGES = ['Ages 4–5', 'Ages 6–7', 'Ages 8–9', 'Ages 10–12'];
  let rules = { on: false, kids: {}, bank: {}, points: 10, minutes: 15 }, pin = '', visit = 0, quiet, redraw;
  // The PIN is forgotten when the step closes, or after 2 minutes without a touch.
  function lock() { pin = ''; visit++; clearTimeout(quiet); }
  function stay() { clearTimeout(quiet); if (pin) quiet = setTimeout(() => { lock(); redraw(); }, 120000); }
  document.addEventListener('pointerdown', stay, true);
  const ask = what => send('parents', what).then(r => { rules = r; return r; });
  const kid = name => rules.on && Object.hasOwn(rules.kids, name);
  const of = name => rules.bank[name] ?? { points: 0, seconds: 0 };
  const minutes = s => `${Math.ceil(s / 60)} min`;

  // Shows the pad until check(pin) works or it's closed. Gives back the PIN, or null.
  function pad(title, check = async () => {}) {
    return new Promise(done => {
      let typed = '';
      const dots = el('div', 'dots'), note = el('div', 'muted', '\u00a0');
      const close = value => { box.remove(); done(value); };
      const show = () => dots.replaceChildren(...[0, 1, 2, 3].map(i => el('i', i < typed.length ? 'on' : '')));
      async function press(d) {
        if (typed.length >= 4) return;
        note.textContent = '\u00a0';
        typed += d;
        show();
        if (typed.length < 4) return;
        try { await check(typed); close(typed); } catch (e) { note.textContent = e.message; typed = ''; show(); }
      }
      const box = el('div', 'pinpad', el('div', 'card', el('h2', '', title), dots, note, el('div', 'digits',
        ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => button('soft', () => press(d), d)),
        button('soft', () => close(null), 'Cancel'), button('soft', () => press('0'), '0'), button('soft', () => { typed = typed.slice(0, -1); show(); }, '⌫'))));
      box.onpointerdown = () => wake();
      show();
      document.body.append(box);
    });
  }
  const parent = title => pad(title, typed => ask({ what: 'check', pin: typed }));

  // What a child sees with no time left.
  function wall(name, play, study) {
    const { points } = of(name), enough = points >= rules.points, part = Math.min(100, points / rules.points * 100);
    const bar = el('i', '');
    bar.style.width = `${part}%`;
    return el('div', 'wall', el('div', 'pic', enough ? '🎉' : '📚'),
      el('h2', '', enough ? `${name}, you earned it!` : `${name}, let’s learn first`),
      el('div', 'points', bar),
      el('div', 'muted', enough ? `You have ${points} points. ${rules.points} points is ${rules.minutes} minutes of games.` : `You have ${points} of ${rules.points} points. Every right answer on the first try is a point.`),
      el('div', 'both', ...(enough ? [button('soft go', async () => { try { await ask({ what: 'buy', player: name }); play(); } catch (e) { study(); } }, `Play for ${rules.minutes} minutes`)] : []), button(`soft${enough ? '' : ' go'}`, study, 'Go and learn')));
  }

  // The step in Settings.
  async function draw(say) {
    const mine = visit, here = () => mine === visit; // false once the step has closed
    redraw = () => draw(say);
    try { rules = (await get('scores')).parents; } catch (e) { return say(e.message); }
    if (!here()) return;
    const again = async what => {
      say('');
      let ok = true;
      try { await ask({ pin, ...what }); } catch (e) { ok = false; say(e.message); }
      if (here() && ok && what.next) { pin = what.next; stay(); }
      if (here()) draw(say);
    };
    const change = what => again({ what: 'rules', on: rules.on, points: rules.points, minutes: rules.minutes, kids: rules.kids, ...what });
    async function choosePin() {
      const next = await pad('Choose a PIN');
      if (next && await pad('Type it once more', async typed => { if (typed !== next) throw new Error('Those don’t match'); })) return again({ what: 'pin', next });
      if (here()) draw(say);
    }
    if (!pin) {
      return fill('#setupbody', el('p', '', 'Children earn a point for every right answer. When they have enough points, they can swap them for time on the Play side of Games.'),
        el('p', 'muted', rules.pin ? 'Only someone with the PIN can change this.' : 'First, choose a four-number PIN that only grown-ups know.'),
        button('soft big', async () => { if (rules.pin) { const typed = await parent('Parent PIN'); if (!here()) return; pin = typed ?? ''; stay(); draw(say); } else choosePin(); }, rules.pin ? 'Enter the PIN' : 'Choose a PIN'));
    }
    const pills = (value, options, choose) => el('div', 'pills', ...options.map(([v, label]) => { const b = button('', () => choose(v), label); b.setAttribute('aria-pressed', v === value); return b; }));
    const line = (name, note, control) => el('div', 'setting', el('div', '', el('div', '', name), el('small', 'muted', note)), control);
    const names = arcade.people.filter(p => p !== 'Guest');
    fill('#setupbody', el('div', 'scroll',
      line('Learn first, then play', rules.on ? 'Grown-ups and guests need the PIN to play' : 'Everyone can play any time', pills(rules.on, [[true, 'On'], [false, 'Off']], on => change({ on }))),
      ...names.map(name => line(name, Object.hasOwn(rules.kids, name) ? `${of(name).points} points · ${minutes(of(name).seconds)} to play` : 'Grown-up: plays with the PIN',
        el('div', 'hoursrow', ...(kid(name) ? [button('soft', () => again({ what: 'gift', player: name }), `+${rules.minutes} min`)] : []),
          pills(rules.kids[name] ?? -1, [[-1, 'Grown-up'], ...AGES.map((a, i) => [i, a.replace('Ages ', '')])], age => { const { [name]: _, ...rest } = rules.kids; change({ kids: age < 0 ? rest : { ...rest, [name]: age } }); })))),
      line('Points needed', 'One for each right answer', pills(rules.points, [5, 10, 20, 30].map(n => [n, String(n)]), points => change({ points }))),
      line('Playing time', 'What those points buy', pills(rules.minutes, [10, 15, 30].map(n => [n, `${n} min`]), minutes => change({ minutes }))),
      line('PIN', 'Four numbers', button('soft', choosePin, 'Change'))));
  }

  // Time runs while a child has a game open on the screen.
  setInterval(async () => {
    const names = arcade.playersNow.filter(kid);
    if (!names.length || views[current] !== 'games' || asleep()) return;
    for (const player of names) await ask({ what: 'spend', player, seconds: 5 }).catch(() => {});
    arcade.time(names.find(n => !of(n).seconds));
  }, 5000);

  return {
    apply(r) { if (r) rules = r; },
    kid, of, wall, parent, draw,
    get on() { return rules.on; },
    lock,
    tooEasy: (name, age) => kid(name) && age < rules.kids[name],
    chip: (name, play) => (!kid(name) ? '' : play ? `⏳ ${minutes(of(name).seconds)}` : `⭐ ${of(name).points}/${rules.points}`),
    summary: () => (rules.on ? `${Object.keys(rules.kids).join(', ') || 'Nobody yet'}: ${rules.points} points for ${rules.minutes} minutes` : 'Off'),
    async earn(player, age, card, n = 1) { if (kid(player)) { await ask({ what: 'earn', player, age, card, n }).catch(() => {}); arcade.time(); } },
  };
})();
