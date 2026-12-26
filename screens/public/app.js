const $ = q => document.querySelector(q), all = q => document.querySelectorAll(q);

function el(tag, cls, ...kids) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  n.append(...kids);
  return n;
}
const fill = (sel, ...kids) => $(sel).replaceChildren(...kids);
const time = d => new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

async function get(name) {
  const r = await fetch('/api/' + name);
  const body = await r.json();
  if (!r.ok) throw new Error(body.error);
  return body;
}

async function send(name, body) {
  const r = await fetch('/api/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const reply = await r.json();
  if (!r.ok) throw new Error(reply.error);
  return reply;
}

// The logo. While it's "shining", its goose ducks into the cards and pops back up.
const LOGO = $('#logo').content.firstElementChild;
function logo(shining) {
  const n = LOGO.cloneNode(true);
  n.classList.toggle('shining', Boolean(shining));
  return n;
}
// Shows the shining logo while something is saved or fetched, for at least one full pop.
let working = 0;
async function shine(job) {
  if (!working++) { fill('#busy', logo(true)); $('#busy').hidden = false; }
  const pop = new Promise(done => setTimeout(done, 1400));
  try { return await job; }
  finally { pop.then(() => { if (!--working) { $('#busy').hidden = true; fill('#busy'); } }); }
}

// The apps that are turned off, by id. Theirs isn't shown, asked about in setup, or fetched.
const off = new Set(), FEEDS = { markets: ['stocks', 'news', 'watchlist'], calendar: ['calendar'], weatherview: ['cities'], sports: ['leagues', 'sports', 'myteams', 'playoffs', 'events', 'sportsnews'], family: ['family'], games: ['scores'] };
const appOf = feed => Object.keys(FEEDS).find(app => FEEDS[app].includes(feed)); // the main weather feed also draws the sky, so it always runs
let appsKnown;
const appsReady = new Promise(done => { appsKnown = done; });
const refreshers = {}, refresh = name => refreshers[name]?.forEach(run => run());
// Keeps the last good data on screen when a refresh fails.
function poll(name, minutes, draw, sel) {
  let loaded = false;
  if (sel) all(sel).forEach(n => { if (!n.childElementCount) n.replaceChildren(logo(true)); });
  const run = async () => {
    if (off.has(appOf(name))) return;
    try { draw(await get(name)); loaded = true; }
    catch (e) { if (!loaded && sel) all(sel).forEach(n => n.replaceChildren(el('span', 'muted', e.message))); }
  };
  (refreshers[name] ??= []).push(run);
  appsReady.then(run);
  setInterval(run, minutes * 60000);
}

function tick() {
  const now = new Date();
  const clock = time(now).replace(/\s?[ap]\.?m\.?/i, '');
  all('[data-clock]').forEach(n => { n.textContent = clock; });
  $('[data-date]').textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}

function svg(paths, box = '0 0 24 24') {
  const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  n.setAttribute('viewBox', box);
  for (const d of paths) n.appendChild(document.createElementNS(n.namespaceURI, 'path')).setAttribute('d', d);
  return n;
}
const CLOUD = 'M7 17a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5 1.5A3.3 3.3 0 0 1 17 17z';
const HIGH_CLOUD = 'M7 14a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5 1.5A3.3 3.3 0 0 1 17 14z';
const ICONS = {
  sun: ['M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9', 'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5'],
  moon: ['M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5z'],
  partly: ['M8 21a3.5 3.5 0 0 1 0-7 5 5 0 0 1 9.5 1.3A2.9 2.9 0 0 1 17 21z', 'M8.5 10.5a4 4 0 0 1 7.6-.6M12 3v1.5M5.8 5.6l1 1M18.2 5.6l-1 1'],
  cloud: [CLOUD],
  rain: [HIGH_CLOUD, 'M8 17l-1 3M12.5 17l-1 3M17 17l-1 3'],
  snow: [HIGH_CLOUD, 'M8 18v.1M12 18v.1M16 18v.1M10 21v.1M14 21v.1'],
  storm: [HIGH_CLOUD, 'M12.5 15l-2 3.5h3l-2 3.5'],
};
function drawWeather(w) {
  const now = w.night && w.icon === 'sun' ? 'moon' : w.icon;
  fill('#weather',
    el('div', 'now', svg(ICONS[now]), el('span', 'temp', `${w.temp}°`), el('div', '', el('div', '', w.text), el('small', 'muted', w.city))),
    el('div', 'days', ...w.days.map(d => el('div', '', el('small', 'muted', d.name), svg(ICONS[d.icon]),
      el('div', '', `${d.high}° `, el('small', 'muted', `${d.low}°`))))));
  $('[data-temp]').textContent = `${w.temp}°`;
  scene.update(w);
}

const money = n => n.toLocaleString([], { minimumFractionDigits: 2, maximumFractionDigits: n < 1 ? 4 : 2 });
function button(cls, action, ...kids) {
  const b = el('button', cls, ...kids);
  b.onclick = action;
  return b;
}
// Opens a page in a private window of the display's web browser. Its round Home button comes back here.
// The server does the opening, so the window can be private and close itself.
function openWeb(link, keep = false) {
  if (/^https:\/\//.test(link)) send('open', { link, keep }).catch(() => {});
}
const story = (n, note) => button('story', () => openWeb(n.link), el('div', 'title', n.title), el('small', 'muted', `${note} · ${ago(n.time)}`));
function spark({ spark: p, day }) {
  const low = Math.min(...p), high = Math.max(...p);
  const line = p.map((v, i) => `${i ? 'L' : 'M'}${(i / (p.length - 1 || 1) * 60).toFixed(1)} ${(18 - (v - low) / (high - low || 1) * 16).toFixed(1)}`);
  const n = svg([line.join('')], '0 0 60 20');
  n.setAttribute('class', `spark ${day >= 0 ? 'up' : 'down'}`);
  return n;
}

// Side panel: prices for 5 minutes, flicking between today and the last hour, then news for 5 minutes.
const STEP_MS = 20000, STEPS = 15, PER_PAGE = { stocks: 9, news: 4 };
let stocks = [], news = [], step = 0;
function drawPanel() {
  const phase = Math.floor(step / STEPS) % 2 && news.length ? 'news' : 'stocks';
  const turn = step % STEPS;
  const pick = (list, n) => {
    const start = n % Math.ceil(list.length / PER_PAGE[phase]) * PER_PAGE[phase];
    return list.slice(start, start + PER_PAGE[phase]);
  };
  if (phase === 'news') {
    return fill('#stocks', heading('News', ''), ...pick(news, turn).map(n => story(n, `${n.label} · ${n.publisher}`)));
  }
  const span = turn % 2 ? 'hour' : 'day';
  fill('#stocks', heading('Markets', span === 'day' ? 'Today' : 'Last hour'), ...pick(stocks, Math.floor(turn / 2)).map(s => {
    if (s.error) return el('div', 'row', el('span', 'sym', s.label), el('small', 'muted', s.error));
    const up = s[span] >= 0;
    return button('row', () => openStock(s.label), el('span', 'sym', s.label), spark(s), el('div', 'price',
      el('div', '', money(s.price)),
      el('small', `flick ${up ? 'up' : 'down'}`, `${up ? '▲' : '▼'} ${Math.abs(s[span]).toFixed(2)}%`)));
  }));
}
const heading = (title, note) => button('row head', () => show('markets'), el('span', 'title', title), el('small', 'chip', note));

// A search box: shows matches in `found` while you type, in place of `rest`, and hands over the one you tap.
function search(input, found, rest, api, words, choose) {
  const box = $(input);
  let wait, latest = 0;
  const clear = () => { latest++; clearTimeout(wait); box.value = ''; fill(found); $(rest).hidden = false; };
  box.oninput = () => {
    const q = box.value.trim(), mine = ++latest;
    clearTimeout(wait);
    if (q.length < 2) { fill(found); $(rest).hidden = false; return; }
    wait = setTimeout(async () => {
      let list = null;
      try { list = await get(`${api}?q=${encodeURIComponent(q)}`); } catch (e) { /* said below */ }
      if (mine !== latest) return; // more was typed meanwhile
      $(rest).hidden = true;
      fill(found, ...(list?.length ? list.map(item => {
        const [title, note] = words(item);
        return button('found', () => { clear(); box.blur(); choose(item); }, el('div', 'name', el('div', 'name', title), el('small', 'muted', note)), el('span', 'plus', '+'));
      }) : [el('div', 'muted', list ? 'Nothing found' : 'Search isn’t working right now')]));
    }, 350);
  };
  box.closest('form').onsubmit = e => { e.preventDefault(); box.blur(); };
}
function ago(t) {
  const min = Math.max(1, Math.round((Date.now() - t) / 60000));
  return min < 60 ? `${min} min` : min < 1440 ? `${Math.round(min / 60)} hr` : `${Math.round(min / 1440)} d`;
}

function drawCalendar(events) {
  const today = new Date().toDateString();
  const day = e => new Date(e.start).toDateString();
  const row = e => [el('span', 'name', e.title), el('span', 'when', e.allDay ? 'All day' : time(e.start))];
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const tomorrow = date.toDateString();
  // Once today's events are over, look ahead to tomorrow's.
  const shown = events.some(e => day(e) === today) ? today : tomorrow;
  const next = events.filter(e => day(e) === shown).slice(0, 3);
  $('#nextday').textContent = next.length && shown === tomorrow ? 'Tomorrow' : 'Up next';
  fill('#next', ...(next.length ? next.map(e => el('div', 'row', ...row(e))) : [el('span', 'muted', 'Nothing else today or tomorrow')]));
  calendarScreen.list(events);
}

const views = [...all('.view')].map(v => v.id);
const dockId = b => b.dataset.view ?? b.dataset.app;
// Every app that can be turned off. Home and Settings always stay.
const APPS = {
  calendar: 'What’s next, on Home and by month', weatherview: 'Your forecast and other cities', markets: 'Prices and news beside the clock', sports: 'Scores and your teams',
  family: 'Shopping, chores and birthdays', games: 'Games, math and coloring', music: 'A remote for Spotify', tivimate: 'TV, if you’ve installed it', iptv: 'Open-source TV, if you’ve installed it', claude: 'Talk or type to Claude',
  photos: 'When nobody touches the screen', phone: 'Scan a code to type here',
};
const dockButton = id => [...all('nav > *')].find(b => dockId(b) === id);
const appName = id => ({ photos: 'Photos', phone: 'Phone typing', music: 'Music (Spotify)' })[id] ?? dockButton(id).textContent.trim();
const appIcon = id => dockButton(id)?.querySelector('svg').cloneNode(true) ?? svg(id === 'photos' ? ['M4 5h16v14H4z', 'M4 16l5-5 4 4 3-3 4 4M15.5 8.5v.1'] : ['M7 3h10v18H7z', 'M11 18h2']);
function setApps(ids) {
  const back = [...off].filter(id => !ids.includes(id));
  off.clear();
  ids.forEach(id => off.add(id));
  document.body.dataset.off = ids.join(' ');
  all('nav > *').forEach(b => { b.hidden = off.has(dockId(b)); });
  appsKnown();
  back.flatMap(id => FEEDS[id] ?? []).forEach(refresh);
}
let current = 0;
function show(view) {
  current = views.indexOf(view);
  $('#detail').hidden = true;
  matchup.close();
  document.body.dataset.view = view;
  all('.view').forEach((v, i) => {
    v.classList.toggle('before', i < current);
    v.classList.toggle('after', i > current);
  });
  all('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  if (view === 'games') arcade.open(); else arcade.close();
  if (view === 'settings') settings.open();
  if (view === 'music') music.open();
  if (view === 'claude') claude.open(); else claude.close();
}
all('nav button').forEach(b => { b.onclick = () => show(b.dataset.view); });

const asleep = () => !$('#photos').hidden || !$('#night').hidden;
let startX, startY;
document.addEventListener('touchstart', e => { if (!asleep()) wake(); ({ clientX: startX, clientY: startY } = e.touches[0]); }, { passive: true });
document.addEventListener('touchend', e => {
  const { clientX, clientY } = e.changedTouches[0];
  const dx = clientX - startX;
  if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(clientY - startY)) return;
  if (asleep()) return wake();
  if (!$('#detail').hidden || !$('#matchup').hidden || (views[current] === 'games' && arcade.active)) return; // those use the swipe themselves
  if (setup.showing) return;
  const step = dx < 0 ? 1 : -1;
  let n = current + step;
  while (off.has(views[n])) n += step;
  const next = views[n];
  if (next) show(next);
}, { passive: true });
document.addEventListener('input', () => wake()); // typing counts as using the screen

let detailId, idleId, slideId, idleMs = 180000, slideMs = 20000, photos = [], shot = 0, night = [];
// True between the two times in config.json, which usually span midnight.
function isNight() {
  const [from, to] = night, now = new Date().toTimeString().slice(0, 5);
  return from < to ? now >= from && now < to : now >= from || now < to;
}
function wake() {
  clearTimeout(idleId);
  clearTimeout(detailId);
  detailId = setTimeout(() => { $('#detail').hidden = true; matchup.close(); }, 180000);
  clearInterval(slideId);
  $('#photos').hidden = $('#night').hidden = true;
  idleId = setTimeout(sleep, isNight() ? 60000 : idleMs);
}
async function sleep() {
  if (arcade.playing || setup.showing || claude.busy) return wake();
  if (views[current] === 'games') arcade.rest();
  if (isNight()) {
    clearInterval(slideId);
    $('#photos').hidden = true;
    $('#night').hidden = false;
    return;
  }
  if (off.has('photos')) return wake();
  try { photos = await get('photos'); } catch (e) { /* keep the previous list */ }
  if (!photos.length) return wake();
  $('#photos').hidden = false;
  slide();
  slideId = setInterval(slide, slideMs);
}
function slide() {
  if (isNight()) return sleep();
  const [a, b] = all('#photos img');
  const next = a.classList.contains('on') ? b : a, prev = next === a ? b : a;
  next.onload = () => { next.classList.toggle('tall', next.naturalHeight > next.naturalWidth); next.classList.add('on'); prev.classList.remove('on'); };
  next.src = '/photo/' + encodeURIComponent(photos[shot++ % photos.length]);
}
// Capture phase, so the tap that wakes the screen doesn't also press a button.
document.addEventListener('click', e => {
  if (asleep()) e.stopPropagation();
  wake();
}, true);
