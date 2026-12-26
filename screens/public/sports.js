// Your teams' games on the home screen, and the full Sports screen.
(() => {
  const MINE = 'My teams', PLAYOFFS = 'Playoffs';
  let leagues = [], games = [], teams = [], playoffs = [], events = [], tab = MINE, cup = '';
  const nameOf = id => leagues.find(l => l.id === id)?.name ?? id;

  // "Yesterday", "Sat" or "Feb 19"; nothing for today.
  function dayOf(start) {
    const d = new Date(start), days = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000);
    if (!days) return '';
    if (days === -1) return 'Yesterday';
    return d.toLocaleDateString('en', days > 0 && days < 7 ? { weekday: 'short' } : { month: 'short', day: 'numeric' });
  }
  const clock = g => (g.tbd ? 'Time TBD' : time(g.start));
  const join = (...parts) => parts.filter(Boolean).join(' · ');

  function tile(g) {
    const status = g.state === 'pre' ? clock(g) : g.detail.replace(/^\d+\/\d+ - /, '');
    const side = s => el('div', `row${s.won ? ' won' : ''}`, el('span', 'name', s.name), el('span', '', s.score));
    const cls = `score ${g.state}${g.mine ? ' mine' : ''}`, kids = [el('small', '', join(g.league && nameOf(g.league), dayOf(g.start), status)), side(g.away), side(g.home)];
    return g.id ? button(cls, () => matchup.open(g, nameOf(g.league)), ...kids) : el('div', cls, ...kids); // matches and fights have no page
  }

  // What a team is playing now or played last, and what comes after it.
  const plays = (g, team) => g.league === team.league && [g.home.id, g.away.id].includes(team.id);
  function latest(team) {
    const today = games.find(g => plays(g, team) && g.today && g.state !== 'pre');
    const last = today ?? team.last;
    return { last, next: team.coming.find(g => g.start !== last?.start) };
  }

  // One game per team: today's or yesterday's, or else the next one if it's within a week. There's room for four.
  function drawTicker() {
    const found = teams.map(t => {
      const recent = games.find(g => plays(g, t)); // today's sorts before yesterday's
      const { next } = latest(t);
      return recent ?? (next && Date.parse(next.start) - Date.now() < 7 * 86400000 ? next : null);
    }).filter(Boolean);
    const soon = g => (g.state === 'in' ? 0 : g.today || !dayOf(g.start) ? 1 : 2);
    const unique = found.filter((g, i) => found.findIndex(x => x.league === g.league && x.start === g.start && x.home.id === g.home.id) === i);
    const shown = unique.length > 4 ? unique.sort((a, b) => soon(a) - soon(b) || Math.abs(Date.parse(a.start) - Date.now()) - Math.abs(Date.parse(b.start) - Date.now())).slice(0, 4) : unique;
    $('#ticker').hidden = !shown.length;
    $('#ticker').style.gridTemplateColumns = `repeat(${Math.max(3, shown.length)}, minmax(0, 1fr))`;
    fill('#ticker', ...shown.map(tile));
  }

  function teamCard(t) {
    const { last, next } = latest(t);
    const home = g => g.home.id === t.id, us = g => (home(g) ? g.home : g.away), them = g => (home(g) ? g.away : g.home);
    const line = (label, text, when, g, cls = '') => {
      const kids = [el('small', '', label), el('span', 'name', text), el('small', '', when)];
      return g?.id ? button(`line ${cls}`, () => matchup.open(g, nameOf(g.league)), ...kids) : el('div', `line ${cls}`, ...kids);
    };
    const logo = el('img');
    logo.alt = '';
    logo.onerror = () => logo.remove();
    if (t.logo) logo.src = t.logo;
    const form = el('div', 'form', ...t.form.map(won => el('i', won ? 'w' : 'l', won ? 'W' : 'L')));
    const lines = [];
    if (last) {
      const [a, b] = [us(last), them(last)], live = last.state === 'in';
      const word = live ? 'Live' : a.won ? 'Won' : b.won ? 'Lost' : 'Tied';
      lines.push(line(word, `${a.score}–${b.score} ${home(last) ? 'vs' : 'at'} ${b.name}`, live ? last.detail : dayOf(last.start) || 'Today', last, live ? 'live' : ''));
    }
    lines.push(next ? line('Next', `${home(next) ? 'vs' : 'at'} ${them(next).name}`, join(dayOf(next.start) || 'Today', clock(next)), next) : line('Next', 'No game scheduled', ''));
    return el('div', 'card team', el('div', 'head', ...(t.logo ? [logo] : []), el('div', 'name', el('div', 'title', t.name), el('small', '', join(t.record, t.place)))), form, ...lines);
  }

  function seriesCard(s) {
    const side = t => el('div', `row${t.won ? ' won' : s.done ? ' out' : ''}${t.mine ? ' us' : ''}`, el('span', 'name', t.name), el('span', '', t.score));
    return el('div', 'series', ...s.teams.map(side), ...(s.note ? [el('small', s.live ? 'live' : '', s.note)] : s.start ? [el('small', '', join(dayOf(s.start) || 'Today', clock(s)))] : []));
  }
  function bracket() {
    const shown = playoffs.find(p => p.league === cup) ?? playoffs[0];
    if (playoffs.length > 1) fill('#cups', ...playoffs.map(p => pill(p.league, p === shown, () => { cup = p.league; draw(); })));
    return [el('div', 'bracket', ...shown.rounds.map(r => el('div', 'round', el('h2', '', r.name),
      el('div', 'column', ...(r.series.length ? r.series.map(seriesCard) : [el('span', 'muted', 'To be decided')])))))];
  }

  // A tournament, race weekend or fight card.
  function eventCard(e) {
    const days = [dayOf(e.state === 'post' ? e.end ?? e.start : e.start) || 'Today', e.end && new Date(e.end) - new Date(e.start) > 86400000 && e.state !== 'post' ? `to ${dayOf(e.end) || 'today'}` : ''].filter(Boolean).join(' ');
    const row = r => el('div', `row${r.won ? ' won' : ''}`, el('small', '', r.place), el('span', 'name', r.name), el('span', '', r.score));
    const half = Math.ceil(e.rows.length / 2);
    return el('div', `card event ${e.state}`, el('div', 'head', el('div', 'title', e.name), el('small', '', join(nameOf(e.league), days, e.state === 'in' ? e.detail || 'On now' : e.detail || (e.state === 'post' ? 'Final' : '')))),
      ...(e.rows.length ? [el('div', 'leaders', el('div', '', ...e.rows.slice(0, half).map(row)), el('div', '', ...e.rows.slice(half).map(row)))] : []),
      ...(e.matches.length ? [el('div', 'tiles', ...e.matches.map(tile))] : []),
      ...(e.next ? [el('small', '', `Next: ${e.next.name}, ${new Date(e.next.start).toLocaleDateString('en', { month: 'short', day: 'numeric' })}`)] : []));
  }

  function pill(text, on, action) {
    const b = button('', action, text);
    b.setAttribute('aria-pressed', on);
    return b;
  }
  function open(name) { tab = name; draw(); $('#scores').scrollTop = 0; }
  function draw() {
    if (tab === PLAYOFFS ? !playoffs.length : tab !== MINE && tab !== 'All' && !leagues.some(l => l.on && l.id === tab)) tab = MINE;
    const bar = $('#leagues'), at = bar.scrollLeft;
    fill('#leagues', ...[MINE, 'All', ...(playoffs.length ? [PLAYOFFS] : []), ...leagues.filter(l => l.on).map(l => l.id)].map(t => pill(nameOf(t), t === tab, () => open(t))));
    bar.scrollLeft = at; // redrawing would jump back to the start
    $('#sports').classList.toggle('full', tab === PLAYOFFS);
    fill('#cups');
    if (tab === MINE) return fill('#scores', teams.length ? el('div', 'teams', ...teams.map(teamCard)) : el('span', 'muted', 'Pick your teams in Settings and they’ll show here.'));
    if (tab === PLAYOFFS) return fill('#scores', ...bracket());
    if (leagues.some(l => l.tour && l.id === tab)) {
      const own = events.filter(e => e.league === tab);
      return fill('#scores', el('div', 'events', ...(own.length ? own.map(eventCard) : [el('span', 'muted', 'Nothing on right now')])));
    }
    const shown = games.filter(g => tab === 'All' || g.league === tab);
    // Events on now, or within three days either way.
    const near = 3 * 86400000, current = events.filter(e => e.state === 'in' || (Date.parse(e.start) < Date.now() + near && Date.parse(e.end ?? e.start) > Date.now() - near));
    const group = (title, list) => [el('h2', '', title), list.length ? el('div', 'tiles', ...list.map(tile)) : el('span', 'muted', 'No games')];
    fill('#scores', ...group('Today', shown.filter(g => g.today)), ...group('Yesterday', shown.filter(g => !g.today)), ...(tab === 'All' && current.length ? [el('h2', '', 'Tournaments and races'), el('div', 'events', ...current.map(eventCard))] : []));
  }

  draw();
  $('nav [data-view=sports]').addEventListener('click', () => open(MINE));
  poll('leagues', 60, l => { leagues = l; draw(); drawTicker(); });
  poll('events', 5, e => { events = e; draw(); });
  poll('sports', 2, g => { games = g; draw(); drawTicker(); });
  poll('myteams', 10, t => { teams = t; draw(); drawTicker(); }, '#scores');
  poll('playoffs', 10, p => { playoffs = p; draw(); });
  poll('sportsnews', 15, list => fill('#teamnews', ...list.map(n => story(n, n.team))), '#teamnews');
})();
