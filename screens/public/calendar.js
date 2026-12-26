// The Calendar screen: Day, Week and Month, plus a plain list of what's coming.
const calendarScreen = (() => {
  const VIEWS = ['Day', 'Week', 'Month', 'List'];
  const months = new Map(); // each month's grid of six weeks, kept so moving around is instant
  let view = 'Week', day = midnight(new Date()), coming = null, request = 0;

  function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const sunday = d => plus(d, -d.getDay());
  const gridStart = d => sunday(new Date(d.getFullYear(), d.getMonth(), 1));
  const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const isToday = d => +d === +midnight(new Date());
  const say = (d, opts) => d.toLocaleDateString('en', opts);
  const on = d => (months.get(key(gridStart(day))) ?? []).filter(e => e.from < plus(d, 1) && (e.to > d || +e.from === +d)).sort((a, b) => b.allDay - a.allDay || a.from - b.from);
  const when = e => (e.allDay ? 'All day' : time(e.from));

  function openDay(d) { view = 'Day'; day = d; draw(); load(); }

  function drawDay() {
    const events = on(day), timed = events.filter(e => !e.allDay), next = plus(day, 1);
    const hours = t => (Math.min(Math.max(t, day), next) - day) / 3600000;
    const first = Math.min(7, ...timed.map(e => Math.floor(hours(e.from)))), last = Math.max(20, ...timed.map(e => Math.ceil(hours(e.to))));
    const y = h => (h - first) / (last - first) * 100, LEAST = (last - first) / 13; // short events stay tall enough to read
    // Events that overlap share the width.
    const blocks = [];
    let group = [], ends = 0;
    for (const e of timed) {
      const a = hours(e.from), b = Math.max(hours(e.to), a + LEAST);
      if (a >= ends - 0.001) { group = []; ends = 0; }
      const used = group.filter(g => g.b > a + 0.001).map(g => g.col);
      const block = { e, a, b, col: 0, group };
      while (used.includes(block.col)) block.col++;
      group.push(block);
      blocks.push(block);
      ends = Math.max(ends, b);
    }
    const lines = Array.from({ length: last - first }, (_, i) => {
      const n = el('div', 'hour', el('small', '', new Date(2000, 0, 1, first + i).toLocaleTimeString('en', { hour: 'numeric' })));
      n.style.top = `${y(first + i)}%`;
      return n;
    });
    const placed = blocks.map(({ e, a, b, col, group: g }) => {
      const cols = Math.max(...g.map(x => x.col)) + 1;
      const n = el('div', 'block', el('span', 'name', e.title), el('small', '', `${time(e.from)}${e.to > e.from ? ` – ${time(e.to)}` : ''}${e.where ? ` · ${e.where}` : ''}`));
      Object.assign(n.style, { top: `${y(a)}%`, height: `calc(${y(b) - y(a)}% - .3vw)`, left: `calc(7vw + (100% - 7vw) * ${col / cols})`, width: `calc((100% - 7vw) / ${cols} - .5vw)` });
      return n;
    });
    const now = [];
    if (isToday(day) && hours(new Date()) >= first && hours(new Date()) < last) { now.push(el('div', 'nowline')); now[0].style.top = `${y(hours(new Date()))}%`; }
    const whole = events.filter(e => e.allDay);
    return el('div', 'card dayview', ...(whole.length ? [el('div', 'whole', ...whole.map(e => el('span', 'chip-day', e.title)))] : []), el('div', 'hoursgrid', ...lines, ...placed, ...now),
      ...(events.length ? [] : [el('div', 'nothing muted', 'Nothing planned')]));
  }
  function drawWeek() {
    return el('div', 'week7', ...Array.from({ length: 7 }, (_, i) => {
      const d = plus(sunday(day), i), events = on(d);
      return el('div', `card col${isToday(d) ? ' today7' : ''}`,
        button('colhead', () => openDay(d), el('small', '', say(d, { weekday: 'short' })), el('span', '', String(d.getDate()))),
        el('div', 'scroll', ...events.map(e => el('div', `ev${e.allDay ? ' full' : ''}`, el('small', '', when(e)), el('div', 'title', e.title)))));
    }));
  }
  function drawMonth() {
    const start = gridStart(day), weeks = plus(start, 35).getMonth() === day.getMonth() ? 6 : 5;
    const grid = el('div', 'month', ...Array.from({ length: 7 }, (_, i) => el('small', 'dow', say(plus(start, i), { weekday: 'short' }))),
      ...Array.from({ length: weeks * 7 }, (_, i) => {
        const d = plus(start, i), events = on(d), room = weeks === 6 ? 2 : 3, few = events.length > room ? events.slice(0, room - 1) : events;
        return button(`cell${d.getMonth() === day.getMonth() ? '' : ' other'}${isToday(d) ? ' now7' : ''}`, () => openDay(d), el('span', 'num', String(d.getDate())),
          ...few.map(e => el('div', `mini${e.allDay ? ' full' : ''}`, e.title)), ...(events.length > few.length ? [el('small', 'muted', `+${events.length - few.length} more`)] : []));
      }));
    grid.style.gridTemplateRows = `auto repeat(${weeks}, minmax(0, 1fr))`;
    return grid;
  }
  function drawList() {
    if (!coming) return [el('span', 'muted', 'Loading your calendar…')];
    const out = [];
    let last;
    for (const e of coming) {
      const d = new Date(e.start), name = d.toDateString();
      if (name !== last) { last = name; out.push(el('h2', '', isToday(midnight(d)) ? 'Today' : say(d, { weekday: 'long', month: 'short', day: 'numeric' }))); }
      out.push(el('div', 'card row', el('span', 'name', e.title), el('span', 'when', e.allDay ? 'All day' : time(e.start))));
    }
    return out.length ? out : [el('span', 'muted', 'Nothing in the next 7 days')];
  }

  function draw() {
    const from = sunday(day), to = plus(from, 6), short = { month: 'short', day: 'numeric' };
    $('#caltitle').textContent = { Day: say(day, { weekday: 'long', month: 'long', day: 'numeric' }), Week: `${say(from, short)} – ${say(to, from.getMonth() === to.getMonth() ? { day: 'numeric' } : short)}`,
      Month: say(day, { month: 'long', year: 'numeric' }), List: 'Coming up' }[view];
    all('#calviews button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    $('#calmove').hidden = view === 'List';
    fill('#events', ...(view === 'List' ? drawList() : [{ Day: drawDay, Week: drawWeek, Month: drawMonth }[view]()]));
  }
  // Every day shown in any view of a month falls inside that month's six-week grid.
  async function load(again) {
    const start = gridStart(day), id = key(start), mine = ++request;
    $('#calnote').textContent = '';
    if (months.has(id) && !again) return;
    if (!months.has(id)) $('#calnote').textContent = 'Loading…';
    try {
      const list = await get(`calendar?from=${id}&days=42`);
      if (months.size > 12) months.clear();
      months.set(id, list.map(e => ({ ...e, from: new Date(e.start), to: new Date(e.end ?? e.start) })));
      if (mine === request) { $('#calnote').textContent = ''; draw(); }
    } catch (e) { if (mine === request && !months.has(id)) $('#calnote').textContent = e.message; }
  }
  function move(n) {
    if (view === 'Month') {
      const target = new Date(day.getFullYear(), day.getMonth() + n, 1);
      const days = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
      day = new Date(target.getFullYear(), target.getMonth(), Math.min(day.getDate(), days));
    } else day = plus(day, view === 'Week' ? 7 * n : n);
    draw(); load();
  }
  function today() { day = midnight(new Date()); draw(); load(); }

  fill('#calviews', ...VIEWS.map(v => { const b = button('', () => { view = v; draw(); load(); }, v); b.dataset.view = v; return b; }));
  $('#calback').onclick = () => move(-1);
  $('#calnext').onclick = () => move(1);
  $('#caltoday').onclick = today;
  $('nav [data-view=calendar]').addEventListener('click', today);
  $('#upnext').addEventListener('click', () => { today(); show('calendar'); });
  today();
  setInterval(() => load(true), 300000);
  return { list(events) { coming = events; if (view === 'List') draw(); } };
})();
