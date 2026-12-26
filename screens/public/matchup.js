// A page for one game. It opens when a score or a team's game is tapped, and app.js closes it after 3 idle minutes.
const matchup = (() => {
  const page = $('#matchup');
  let open = null, timer;
  const part = (title, ...kids) => el('section', 'card', el('h2', '', title), ...kids);
  const row = ([label, a, b]) => el('div', 'versus', el('b', '', a), el('span', '', label), el('b', '', b));

  function side(t, home) {
    const logo = el('img');
    Object.assign(logo, { alt: '', onerror() { logo.style.visibility = 'hidden'; } });
    if (t.logo) logo.src = t.logo; else logo.style.visibility = 'hidden';
    return el('div', `side${t.won ? ' won' : ''}`, logo, el('div', 'title keep', t.name), el('div', '', t.record), el('small', 'muted', t.place),
      ...(t.split ? [el('small', 'muted', `${home ? 'At home' : 'On the road'} ${t.split}`)] : []),
      ...(t.form.length ? [el('div', 'form keep', ...t.form.map(r => el('i', r === 'W' ? 'w' : 'l', r)))] : []));
  }
  function middle(g) {
    const day = new Date(g.start), today = day.toDateString() === new Date().toDateString();
    const date = today ? 'Today' : day.toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' });
    if (g.state === 'pre') return el('div', 'middle', el('span', '', date), el('div', 'big', g.tbd ? '–' : time(g.start)), el('small', 'muted', g.tbd ? 'Time TBD' : ''), el('small', 'muted keep', g.venue));
    return el('div', `middle ${g.state}`, el('span', '', g.detail), el('div', 'big', `${g.away.score} – ${g.home.score}`), el('small', 'muted', date), el('small', 'muted keep', g.venue));
  }
  function periods(g) {
    const n = Math.max(g.away.periods.length, g.home.periods.length);
    if (!n) return [];
    const line = (name, list, total, cls = '') => el('div', cls, el('span', 'name keep', name), ...Array.from({ length: n }, (_, i) => el('span', '', list[i] ?? '')), el('b', '', total));
    return [el('section', 'card periods', line('', Array.from({ length: n }, (_, i) => (i < g.regular ? `${i + 1}` : n - g.regular > 1 ? `OT${i - g.regular + 1}` : 'OT')), 'T', 'muted'), line(g.away.short, g.away.periods, g.away.score), line(g.home.short, g.home.periods, g.home.score))];
  }
  function watch({ local, abroad, inCanada }, over) {
    const names = list => el('div', 'channels keep', ...list.map(n => el('span', '', n)));
    const title = over ? 'Where it was on' : 'Where to watch';
    if (!local.length && !abroad.length) return part(title, el('span', 'muted', 'No channels listed yet'));
    if (!inCanada) return part(title, names(abroad));
    return part(title, ...(local.length ? [el('small', 'muted', 'In Canada'), names(local)] : []), ...(abroad.length ? [el('small', 'muted', 'In the U.S.'), names(abroad)] : []),
      ...(local.length ? [] : [el('small', 'muted', 'Canadian channels aren’t listed for this game')]));
  }
  function bets(o, g) {
    if (!o) return [];
    const total = [...(o.total ? [['Over/under', o.total]] : []), ...(o.draw ? [['Draw', o.draw]] : [])];
    return [part(g.state === 'pre' ? 'Betting lines' : 'Betting lines before the game', el('div', 'versus muted keep', el('b', '', g.away.abbr), el('span', ''), el('b', '', g.home.abbr)), ...o.rows.map(row),
      ...total.map(([name, value]) => el('div', 'versus one', el('span', '', name), el('b', '', String(value)))), ...(o.by ? [el('small', 'muted keep', o.by)] : []))];
  }
  function draw(g) {
    const heads = el('div', 'versus muted keep', el('b', '', g.away.abbr), el('span', ''), el('b', '', g.home.abbr));
    const stats = g.stats.length ? [part(g.state === 'pre' ? 'This season' : 'Game stats', heads, ...g.stats.map(row))] : [];
    const top = g.leaders.length ? [part('Top players', ...g.leaders.map(l => el('div', 'versus people', el('span', 'keep', el('b', '', l.away.who), el('small', '', l.away.what)), el('small', 'muted', l.label), el('span', 'keep', el('b', '', l.home.who), el('small', '', l.home.what)))))] : [];
    const at = $('#game').scrollTop;
    fill('#game', el('div', 'teams2', side(g.away), middle(g), side(g.home, true)), ...periods(g), el('div', 'parts', el('div', '', ...stats, ...(stats.length ? [] : top)), el('div', '', watch(g.watch, g.state === 'post'), ...bets(g.odds, g), ...(stats.length ? top : []))));
    $('#game').scrollTop = at;
    fill('#gamestories', ...(g.news.length ? g.news.map(n => story(n, 'ESPN')) : [el('span', 'muted', 'No recent news')]));
  }
  async function load(first) {
    clearTimeout(timer);
    const mine = open;
    let wait = 60000;
    try {
      const g = await get(`game?league=${mine.league}&id=${mine.id}`);
      if (mine !== open || page.hidden) return;
      draw(g);
      wait = g.state === 'in' ? 30000 : g.state === 'pre' ? 120000 : 0;
    } catch (e) {
      if (mine !== open || page.hidden) return;
      if (first) fill('#game', el('span', 'muted', 'This game’s page isn’t available right now'));
    }
    if (wait) timer = setTimeout(load, wait);
  }
  function close() { clearTimeout(timer); open = null; page.hidden = true; }
  $('#gameclose').onclick = close;
  return {
    close,
    open(g, league) {
      open = g;
      $('#gametitle').textContent = league;
      fill('#game', logo(true));
      fill('#gamestories');
      page.hidden = false;
      $('#gamestories').scrollTop = 0;
      load(true);
    },
  };
})();
