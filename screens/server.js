import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import ical from 'node-ical';
import * as claude from './claude.js';
import { matchup } from './matchup.js';
import parental from './parents.js';
import { phone } from './phone.js';
import { spotifyPhone } from './spotifyphone.js';
import { placeless, upload } from './upload.js';
import * as updates from './update.js';
import * as voice from './voice.js';

const PORT = Number(process.env.PORT) || 8088;
const DEFAULTS = JSON.parse(await readFile(path.join(import.meta.dirname, 'defaults.json'), 'utf8'));
const DATA = process.env.GOOSEDECK_DATA || path.join(import.meta.dirname, 'data'); // everything personal lives here; updates never touch it
const PUBLIC = path.join(import.meta.dirname, 'public');
const PHOTOS = path.join(DATA, 'photos');
const FAMILY = path.join(DATA, 'family.json');
const CITIES = path.join(path.dirname(FAMILY), 'cities.json');
const WATCHLIST = path.join(path.dirname(FAMILY), 'watchlist.json');
const SETTINGS = path.join(path.dirname(FAMILY), 'settings.json'); // what was chosen in setup and Settings; wins over defaults.json
const SPOTIFY = path.join(path.dirname(FAMILY), 'spotify.json');
const CLAUDE = path.join(DATA, 'claude.json'); // the key, which is never sent back out
// Every app on the display can reach this address, so only one that knows the pass gets in. The installer makes it and gives it
// to the full-screen app. Run straight from the source there is none, and everything is open.
const PASS = (await readFile(path.join(DATA, 'pass'), 'utf8').catch(() => '')).trim();
const SPEECH = path.join(DATA, 'speech'); // the installer puts the listening files here
const VOICE = path.join(path.dirname(SPEECH), 'voice');
const UPDATES = path.join(DATA, 'updates.json');
const SCORES = path.join(path.dirname(FAMILY), 'scores.json');
// What wins in each game: the highest score, the fewest moves, or the most wins.
const LEARNED = path.join(path.dirname(FAMILY), 'learned.json'); // stars for each lesson: { Name: { 'science:a6:0': 3 } }
const RANKING = { birds: 'high', hoops: 'high', batter: 'high', bricks: 'high', snake: 'high', merge: 'high', memory: 'low', tictactoe: 'wins', hangman: 'high', quiz: 'high', make: 'high', line: 'high', pizza: 'high', match: 'low' };
// Each level has its own board, such as "snake:easy".
const ranking = board => (/^[a-z]+(:(easy|medium|hard|a4|a6|a8|a10))?$/.test(board) && Object.hasOwn(RANKING, board.split(':')[0]) ? RANKING[board.split(':')[0]] : null);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };

let chosen = [], teams = {}; // your leagues, and your teams in each: { NHL: [{ id, name, words }] }
async function config() {
  const all = { ...DEFAULTS, ...await stored(SETTINGS, {}) };
  // Before there could be several teams in a league, each league held just one.
  all.teams = Object.fromEntries(Object.entries(all.teams).map(([league, t]) => [league, [t].flat()]));
  chosen = Object.keys(LEAGUES).filter(l => all.leagues.includes(l));
  teams = all.teams;
  return all;
}

async function stored(file, empty) {
  try { return JSON.parse(await readFile(file, 'utf8')); }
  catch (e) {
    if (e.code !== 'ENOENT') throw e;
    return empty;
  }
}

async function fetchOk(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(10000), headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!r.ok) throw new Error(`Service returned ${r.status}`);
  return r;
}
async function most(r, limit) { // the text of a reply that could be endless
  const parts = [];
  let size = 0;
  for await (const part of r.body) { if ((size += part.length) > limit) throw new Error('That’s too big to open'); parts.push(part); }
  return Buffer.concat(parts).toString();
}
const json = async url => (await fetchOk(url)).json();

const WEATHER = [[0, 'Clear', 'sun'], [2, 'Partly cloudy', 'partly'], [3, 'Cloudy', 'cloud'], [48, 'Fog', 'cloud'],
  [57, 'Drizzle', 'rain'], [67, 'Rain', 'rain'], [77, 'Snow', 'snow'], [82, 'Showers', 'rain'], [86, 'Snow showers', 'snow'], [99, 'Thunderstorm', 'storm']];
const sky = code => WEATHER.find(([max]) => code <= max) ?? WEATHER[2];

const places = new Map();
async function place(city) {
  if (!places.has(city)) {
    // The search takes a bare city name; the rest ("Ontario, Canada") picks between matches.
    const [name, ...hints] = city.split(',').map(s => s.trim());
    const { results = [] } = await json(`https://geocoding-api.open-meteo.com/v1/search?count=20&name=${encodeURIComponent(name)}`);
    const match = results.find(r => hints.every(h =>
      [r.admin1, r.country, r.country_code].some(v => v?.toLowerCase() === h.toLowerCase())));
    if (!match) throw new Error(`City not found: ${city}`);
    places.set(city, match);
  }
  return places.get(city);
}

// The cities on the Weather screen until you change them there. Your own city always comes first.
const STARTERS = [
  { id: 4887398, name: 'Chicago', region: 'Illinois', latitude: 41.85, longitude: -87.65 },
  { id: 3530597, name: 'Mexico City', region: 'Mexico', latitude: 19.43, longitude: -99.13 },
  { id: 3621849, name: 'San José', region: 'Costa Rica', latitude: 9.93, longitude: -84.08 },
  { id: 4164138, name: 'Miami', region: 'Florida', latitude: 25.77, longitude: -80.19 },
];
const spot = p => ({ id: p.id, name: p.name, region: (['US', 'CA'].includes(p.country_code) ? p.admin1 : p.country) ?? '', latitude: p.latitude, longitude: p.longitude });

async function forecasts({ city, units }) {
  if (!city) throw new Error('Pick your home city in Settings');
  const home = spot(await place(city));
  const list = [home, ...(await stored(CITIES, STARTERS)).filter(c => c.id !== home.id)];
  const all = [await json(`https://api.open-meteo.com/v1/forecast?latitude=${list.map(c => c.latitude)}&longitude=${list.map(c => c.longitude)}` +
    '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&hourly=temperature_2m,weather_code,precipitation_probability,is_day' +
    '&daily=sunrise,sunset,weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
    `&timezone=auto&forecast_days=7&forecast_hours=24&temperature_unit=${units}&wind_speed_unit=${units === 'fahrenheit' ? 'mph' : 'kmh'}`)].flat();
  return all.map(({ current: c, hourly: h, daily: d, utc_offset_seconds: offset }, n) => ({
    id: list[n].id, name: list[n].name, region: list[n].region, home: !n, offset,
    temp: Math.round(c.temperature_2m), feels: Math.round(c.apparent_temperature), humidity: c.relative_humidity_2m,
    wind: `${Math.round(c.wind_speed_10m)} ${units === 'fahrenheit' ? 'mph' : 'km/h'}`,
    text: sky(c.weather_code)[1], icon: sky(c.weather_code)[2], night: !c.is_day, sunrise: d.sunrise[0], sunset: d.sunset[0],
    hours: h.time.map((time, i) => ({ time, temp: Math.round(h.temperature_2m[i]), icon: sky(h.weather_code[i])[2], night: !h.is_day[i], rain: h.precipitation_probability[i] ?? 0 })).filter((_, i) => i % 2 === 0).slice(0, 9),
    days: d.time.map((day, i) => ({ name: new Date(`${day}T12:00`).toLocaleDateString('en', { weekday: 'short' }), icon: sky(d.weather_code[i])[2],
      high: Math.round(d.temperature_2m_max[i]), low: Math.round(d.temperature_2m_min[i]), rain: d.precipitation_probability_max[i] ?? 0 })),
  }));
}

const labelOf = symbol => symbol.replace('-USD', '');

async function quotes(symbol, range, interval) {
  // Coins trade around the clock, so their "day" is the last 24 hours, not since midnight UTC.
  const rolling = range === '1d' && symbol.endsWith('-USD');
  const d = await json(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${rolling ? '2d' : range}&interval=${interval}`);
  const { meta, timestamp = [], indicators } = d.chart.result[0];
  let points = timestamp.map((t, i) => [t, indicators.quote[0].close?.[i]]).filter(([, close]) => close);
  if (rolling) points = points.filter(([t]) => t >= meta.regularMarketTime - 86400);
  return { meta, points, from: rolling ? points[0]?.[1] : meta.chartPreviousClose ?? points[0]?.[1], rolling };
}

// A stock's price now, its change today and in the last hour, and a small line of the day.
async function price(symbol) {
  const label = labelOf(symbol);
  try {
    const { meta, points, from } = await quotes(symbol, '1d', '5m');
    const now = meta.regularMarketPrice;
    // The last trade at least an hour before the newest one, or the day's first in the opening hour.
    const hourAgo = points.findLast(([t]) => t <= meta.regularMarketTime - 3600) ?? points[0];
    const change = before => (before ? (now / before - 1) * 100 : 0);
    return { symbol, label, name: meta.shortName ?? meta.longName ?? '', price: now, day: change(from), hour: change(hourAgo?.[1]),
      spark: points.filter((_, i) => i % Math.ceil(points.length / 30) === 0).map(([, close]) => close) };
  } catch {
    return { symbol, label, name: '', error: 'No price' };
  }
}
// Until you change it on the Stocks screen, the watchlist is the home page's stocks.
const watched = ({ stocks }) => stored(WATCHLIST, stocks.map(s => s.symbol));
const watching = async config => Promise.all((await watched(config)).map(price));

async function headlines({ symbol, news = symbol }, count) {
  const d = await json(`https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(news)}&newsCount=${count}&quotesCount=0`);
  const own = d.news.filter(n => n.relatedTickers?.includes(symbol));
  return (own.length >= Math.min(3, count) ? own : d.news).map(n => ({ label: labelOf(symbol), title: n.title, publisher: n.publisher, time: n.providerPublishTime * 1000, link: n.link }));
}

const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/';
const STANDINGS = 'https://site.api.espn.com/apis/v2/sports/';
// The leagues you can follow, with when and how the playoffs run where there's a bracket.
const LEAGUES = {
  NHL: { sport: 'hockey/nhl', months: [4, 5, 6], rounds: ['First round', 'Second round', 'Conference finals', 'Stanley Cup Final'], about: 'Hockey' },
  NBA: { sport: 'basketball/nba', months: [4, 5, 6], rounds: ['First round', 'Second round', 'Conference finals', 'NBA Finals'], about: 'Basketball' },
  NFL: { sport: 'football/nfl', months: [1, 2], rounds: ['Wild card', 'Divisional', 'Conference', 'Super Bowl'], about: 'Football' },
  MLB: { sport: 'baseball/mlb', months: [9, 10, 11], rounds: ['Wild card', 'Division series', 'League series', 'World Series'], about: 'Baseball' },
  MLS: { sport: 'soccer/usa.1', about: 'Soccer' },
  CFL: { sport: 'football/cfl', about: 'Canadian football' },
  WNBA: { sport: 'basketball/wnba', about: 'Women’s basketball' },
  PWHL: { sport: 'hockey/pwhl', about: 'Women’s hockey' },
  NWSL: { sport: 'soccer/usa.nwsl', about: 'Women’s soccer' },
  LIGAMX: { name: 'Liga MX', sport: 'soccer/mex.1', about: 'Mexican soccer' },
  NLL: { sport: 'lacrosse/nll', about: 'Lacrosse' },
  // `top` is the number of the group that holds every big college.
  NCAAF: { name: 'College football', sport: 'football/college-football', top: 80, about: 'Top 25' },
  NCAAM: { name: 'Men’s college', sport: 'basketball/mens-college-basketball', top: 50, about: 'Basketball top 25' },
  NCAAW: { name: 'Women’s college', sport: 'basketball/womens-college-basketball', top: 50, about: 'Basketball top 25' },
  // Tours have events with many players instead of games between two teams.
  PGA: { name: 'PGA Tour', sport: 'golf/pga', tour: 'golf', about: 'Men’s golf' },
  LPGA: { name: 'LPGA Tour', sport: 'golf/lpga', tour: 'golf', about: 'Women’s golf' },
  ATP: { name: 'ATP Tour', sport: 'tennis/atp', tour: 'tennis', singles: /^Men.s Singles/, about: 'Men’s tennis' },
  WTA: { name: 'WTA Tour', sport: 'tennis/wta', tour: 'tennis', singles: /^Women.s Singles/, about: 'Women’s tennis' },
  F1: { name: 'Formula 1', sport: 'racing/f1', tour: 'race', about: 'Racing' },
  NASCAR: { name: 'NASCAR Cup', sport: 'racing/nascar-premier', tour: 'race', about: 'Stock cars' },
  INDYCAR: { name: 'IndyCar', sport: 'racing/irl', tour: 'race', about: 'Racing' },
  UFC: { sport: 'mma/ufc', tour: 'fights', about: 'Mixed martial arts' },
};
const settled = new Map(); // finished days and months don't change, so they're fetched once
function keep(key, value) {
  if (settled.size > 100) settled.clear();
  settled.set(key, value);
  return value;
}
const two = n => String(n).padStart(2, '0');

const follow = league => (chosen.includes(league) && teams[league]) || [];

function gameOf(league, e) {
  const c = e.competitions[0], { state, shortDetail } = (e.status ?? c.status).type, { top } = LEAGUES[league], ids = follow(league).map(t => t.id);
  const side = where => {
    const t = c.competitors.find(x => x.homeAway === where);
    return { id: t.team.id, name: (top && t.curatedRank?.current <= 25 ? `#${t.curatedRank.current} ` : '') + t.team.shortDisplayName, score: state === 'pre' ? '' : t.score?.displayValue ?? t.score ?? '', won: state === 'post' && Boolean(t.winner) };
  };
  const away = side('away'), home = side('home');
  return { league, id: e.id, start: e.date, tbd: (e.timeValid ?? c.timeValid) === false, state, detail: shortDetail, away, home, mine: ids.includes(away.id) || ids.includes(home.id) };
}

async function games(league, daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const date = `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`;
  const key = league + date;
  if (settled.has(key)) return settled.get(key);
  const { sport, top } = LEAGUES[league];
  const { events = [] } = await json(`${ESPN}${sport}/scoreboard?dates=${date}${top ? `&groups=${top}&limit=400` : ''}`);
  // Colleges play over a hundred games a day, so only the top 25 and your own teams are kept.
  const ranked = e => !top || follow(league).some(t => e.competitions[0].competitors.some(x => x.team.id === t.id)) || e.competitions[0].competitors.some(x => x.curatedRank?.current <= 25);
  const list = events.filter(ranked).map(e => ({ ...gameOf(league, e), today: !daysAgo }));
  return daysAgo && list.every(g => g.state === 'post') ? keep(key, list) : list;
}

// A team's record and place in its division.
async function standing(league, id) {
  const { sport } = LEAGUES[league];
  const find = group => [...(group.standings?.entries?.some(e => e.team.id === id) ? [group] : []), ...(group.children ?? []).flatMap(find)];
  const [division] = find(await json(`${STANDINGS}${sport}/standings?level=3`));
  if (!division) return {};
  const stat = (e, name) => e.stats.find(s => s.name === name)?.value ?? 0;
  const { entries } = division.standings, us = entries.find(e => e.team.id === id);
  // Leagues order their tables by different numbers: a seed or rank counts up from 1, points and wins count down.
  const by = ['playoffSeed', 'rank', 'points', 'winPercent'].find(name => entries.some(e => stat(e, name))), down = ['points', 'winPercent'].includes(by);
  const place = by && 1 + entries.filter(e => (down ? stat(e, by) > stat(us, by) : stat(e, by) < stat(us, by))).length;
  const extra = league === 'NHL' ? stat(us, 'otLosses') : stat(us, 'ties');
  const late = name => (league === 'PWHL' ? stat(us, name) : 0); // listed apart from the rest
  const wins = stat(us, 'wins') + late('OTWins'), losses = stat(us, 'losses') + late('OTLosses');
  return { record: sport.startsWith('soccer') ? `${wins} W · ${stat(us, 'ties')} D · ${losses} L` : [wins, losses, ...(league === 'NHL' || extra ? [extra] : [])].join('–'),
    place: place ? `${place}${/1[1-3]$/.test(place) ? 'th' : ['th', 'st', 'nd', 'rd'][place % 10] ?? 'th'} in ${division.name.replace(' Division', '').replace('American League', 'AL').replace('National League', 'NL').replace('National Lacrosse League', 'NLL').replace(' Conference', '')}` : '' };
}

// The pictures are big, so ask for one that fits. The one for dark screens is best.
function small(logos = []) {
  const href = (logos.find(l => l.rel?.includes('dark')) ?? logos[0])?.href;
  return href?.replace(/^https:\/\/a\.espncdn\.com\/i\//, 'https://a.espncdn.com/combiner/i?h=160&w=160&img=/i/');
}

async function myTeam(league, { id, name }) {
  const { sport, top } = LEAGUES[league], schedule = async (extra = '') => (await json(`${ESPN}${sport}/teams/${id}/schedule${extra}`)).events ?? [];
  const [table, past, ahead, about] = await Promise.all([standing(league, id).catch(() => ({})), schedule(),
    sport.startsWith('soccer') ? schedule('?fixture=true').catch(() => []) : [], json(`${ESPN}${sport}/teams/${id}`).catch(() => ({}))]);
  const events = [...past, ...ahead].length ? [...past, ...ahead] : await schedule('?seasontype=2').catch(() => []); // between seasons, the last regular one
  const all = events.map(e => ({ ...gameOf(league, e), over: e.competitions[0].status.type.completed })).sort((a, b) => a.start.localeCompare(b.start));
  const played = all.filter(g => g.over), us = g => (g.home.id === id ? g.home : g.away);
  const overall = about.team?.record?.items?.[0]?.summary?.replaceAll('-', '–');
  return { league, id, name, record: (top || !table.record) && overall ? overall : table.record, place: played.length || !table.place ? table.place : `${table.place} last season`,
    logo: small(about.team?.logos),
    form: played.filter(g => g.home.won || g.away.won).slice(-5).map(g => us(g).won), last: played.at(-1), coming: all.filter(g => g.state === 'pre').slice(0, 2) };
}

const person = c => c?.athlete?.displayName ?? c?.team?.displayName ?? 'To be decided';
const LIVE_FIRST = { in: 0, pre: 1, post: 2 };
// Two people facing each other, in the same shape as a game.
function duel(c, detail, score) {
  const { state } = c.status.type, [away, home] = [...c.competitors].sort((a, b) => a.order - b.order).map(x => ({ name: x.athlete?.shortName ?? person(x), score: score(x), won: state === 'post' && Boolean(x.winner) }));
  return { start: c.date, tbd: c.timeValid === false, state, detail, away, home };
}
function leaders(kind, c) {
  const { state, completed } = c.status.type, order = [...c.competitors].sort((a, b) => a.order - b.order);
  if (state === 'pre') return [];
  return order.slice(0, 10).map((x, i) => {
    if (kind !== 'golf' || (completed && !i)) return { place: `${i + 1}`, name: person(x), score: kind === 'golf' ? x.score : '', won: completed && !i };
    // Players on the same score share a place. A winner is alone even after a playoff.
    const from = completed ? 1 : 0, same = order.slice(from).filter(y => y.score === x.score).length;
    return { place: (same > 1 ? 'T' : '') + (from + 1 + order.slice(from).findIndex(y => y.score === x.score)), name: person(x), score: x.score, won: false };
  });
}
async function tour(league) {
  const { sport, tour: kind, singles } = LEAGUES[league], d = await json(`${ESPN}${sport}/scoreboard`), now = Date.now();
  const coming = (d.leagues?.[0]?.calendar ?? []).find(x => Date.parse(x.startDate) > now);
  return (d.events ?? []).slice(0, 3).map(e => {
    const all = e.competitions ?? [], about = { league, name: e.name, start: e.date, end: e.endDate, state: e.status.type.state, detail: '', rows: [], matches: [] };
    if (kind === 'tennis') {
      const matches = (e.groupings ?? []).filter(g => singles.test(g.grouping.displayName)).flatMap(g => g.competitions).filter(c => c.competitors?.length === 2);
      const near = c => LIVE_FIRST[c.status.type.state] * 1e14 + Math.abs(Date.parse(c.date) - now); // on now, then next, then just finished
      const pick = state => matches.filter(c => c.status.type.state === state).sort((a, b) => near(a) - near(b));
      about.matches = [...pick('in').slice(0, 6), ...pick('pre').filter(c => c.competitors.some(x => x.athlete)).slice(0, 3), ...pick('post').slice(0, 6)].slice(0, 9)
        .map(c => duel(c, c.round?.displayName ?? '', x => (x.linescores ?? []).map(s => s.value).join(' ')));
    } else if (kind === 'fights') {
      about.start = all.at(-1)?.date ?? e.date;
      about.matches = all.toReversed().slice(0, 9).filter(c => c.competitors?.length === 2).map(c => duel(c, c.type?.abbreviation ?? '', x => x.records?.[0]?.summary ?? ''));
    } else if (all.length) {
      // A race weekend has practice and qualifying first: show the one on now, or the last one finished.
      const c = all.find(x => x.status.type.state === 'in') ?? all.findLast(x => x.status.type.state === 'post') ?? all.at(-1);
      about.detail = kind === 'golf' ? (c.status.type.state === 'in' ? c.status.type.detail : '') : all.length > 1 ? c.type?.text ?? c.type?.abbreviation ?? '' : '';
      if (kind === 'race') about.start = all.at(-1).date;
      about.rows = leaders(kind, c);
    }
    return about;
  }).map((about, i, list) => (i === list.length - 1 && coming && coming.label !== about.name ? { ...about, next: { name: coming.label, start: coming.startDate } } : about));
}

const roundOf = title => (/1st Round|First Round|Wild ?Card|^[AN]LWC/i.test(title) ? 0 : /2nd Round|Second Round|Semifinal|Divisional|^[AN]LDS/i.test(title) ? 1
  : /^(East|West).* Finals?|Championship|^[AN]LCS/i.test(title) ? 2 : /Stanley Cup|NBA Finals|World Series|Super Bowl/i.test(title) ? 3 : -1);
// The bracket, from the first known matchup until a week after the champion is decided.
async function playoff(league) {
  const { sport, months, rounds } = LEAGUES[league], mine = follow(league).map(t => t.id), now = new Date(), month = now.getMonth() + 1;
  if (month < months[0] || month > months.at(-1) + 1) return null;
  const events = (await Promise.all(months.map(async m => {
    const key = `${league} playoffs ${now.getFullYear()}${two(m)}`;
    if (settled.has(key)) return settled.get(key);
    const d = await json(`${ESPN}${sport}/scoreboard?dates=${now.getFullYear()}${two(m)}&limit=500`);
    const list = (d.events ?? []).filter(e => e.season?.type === 3);
    return m < month && list.every(e => e.status.type.state === 'post') ? keep(key, list) : list;
  }))).flat().sort((a, b) => a.date.localeCompare(b.date));

  const found = new Map();
  for (const e of events) {
    const c = e.competitions[0], title = c.notes?.[0]?.headline ?? '', round = roundOf(title), ids = c.competitors.map(x => x.team.id).sort();
    if (round < 0 || ids.every(x => Number(x) < 0)) continue; // not a playoff round, or neither team is known yet
    const key = `${round} ${ids}`;
    if (!found.has(key)) found.set(key, { round, side: /^(East|West|AFC|NFC|AL|NL)/.exec(title)?.[0] ?? '', ids, games: [] });
    found.get(key).games.push(e);
  }
  const all = [...found.values()];
  const open = all.some(s => s.games.some(e => e.status.type.state !== 'post'));
  if (!all.length || (!open && now - new Date(events.at(-1).date) > 7 * 86400000)) return null;

  // Work back from the final so each matchup sits beside the ones that fed it.
  const order = [];
  for (let r = 3; r >= 0; r--) {
    const here = all.filter(s => s.round === r), fed = (order[r + 1] ?? []).flatMap(s => s.ids.map(t => here.find(x => x.ids.includes(t)))).filter(Boolean);
    order[r] = [...new Set([...fed, ...here])].sort((a, b) => a.side.localeCompare(b.side));
  }
  const describe = ({ games: list }) => {
    const past = list.filter(e => e.status.type.state === 'post').at(-1), live = list.find(e => e.status.type.state === 'in'), next = list.find(e => e.status.type.state === 'pre');
    const series = past?.competitions[0].series, single = league === 'NFL', shown = live ?? past ?? next, c = shown.competitions[0];
    const done = single ? Boolean(past) : Boolean(series?.completed);
    const teams = c.competitors.map(t => {
      const wins = series?.competitors.find(x => x.id === t.team.id)?.wins ?? 0;
      return { id: t.team.id, name: t.team.shortDisplayName, mine: mine.includes(t.team.id), score: single ? (shown === next ? '' : t.score) : wins };
    });
    const best = Math.max(...teams.map(t => Number(t.score)));
    return { teams: teams.sort((a, b) => a.id - b.id).map(({ id: _, ...t }) => ({ ...t, won: done && Number(t.score) === best })), done, live: Boolean(live),
      note: live?.status.type.shortDetail ?? '', start: done ? null : next?.date, tbd: next?.competitions[0].timeValid === false };
  };
  return { league, rounds: rounds.map((name, r) => ({ name, series: order[r].map(describe) })) };
}

const words = (v, most = 200) => String(v?.val ?? v ?? '').slice(0, most);
// A shared calendar can hold an event that repeats every second. One that repeats more than 48 times a day is shown once.
function steady(e) {
  if (!e.rrule) return e;
  const { freq, byHour, byMinute, bySecond } = e.rrule.options, many = v => Math.max(1, [v ?? []].flat().length);
  const daily = { SECONDLY: Infinity, MINUTELY: Infinity, HOURLY: 24 }[freq] ?? many(byHour);
  return daily * many(byMinute) * many(bySecond) > 48 ? { ...e, rrule: undefined } : e;
}
// The calendar file is big, so it's read at most once every 4 minutes and shared by everything that asks.
let diary = { at: 0 };
function appointments(url) {
  if (diary.url === url && Date.now() - diary.at < 240000) return diary.events;
  const read = async () => {
    const text = /^(https?|webcal):/.test(url) ? await most(await fetchOk(url.replace(/^webcal:/, 'https:')), 20_000_000) : await readFile(url, 'utf8');
    if (!text.trimStart().startsWith('BEGIN:VCALENDAR')) throw new Error('That calendar link opens a web page. Use Google’s “Secret address in iCal format” instead.');
    return Object.values(ical.sync.parseICS(text));
  };
  const mine = { url, at: Date.now(), events: read() };
  mine.events.catch(() => { if (diary === mine) diary = { at: 0 }; }); // try again next time
  diary = mine;
  return mine.events;
}

const RANGES = { '1D': ['1d', '5m'], '5D': ['5d', '30m'], '1M': ['1mo', '1d'], '1Y': ['1y', '1wk'] };
async function pickStock(config, query) {
  const wanted = query.get('label');
  const known = [...config.stocks, ...(await watched(config)).map(symbol => ({ symbol }))];
  const stock = known.find(s => s.symbol === wanted) ?? known.find(s => labelOf(s.symbol) === wanted);
  if (!stock) throw new Error('Not one of your stocks');
  return stock;
}

// Spotify: sign-in happens on Spotify's own page, which hands back a pass that's kept only on the display.
const REDIRECT = `http://127.0.0.1:${PORT}/spotify`;
const ACCOUNTS = process.env.SPOTIFY_ACCOUNTS || 'https://accounts.spotify.com', SPOTIFY_API = process.env.SPOTIFY_API || 'https://api.spotify.com/v1';
const tune = x => ({
  uri: x.uri, name: x.name, by: x.artists?.map(a => a.name).join(', ') ?? x.show?.name ?? `Playlist${x.owner?.display_name ? ` · ${x.owner.display_name}` : ''}`,
  image: (x.album ?? x.show ?? x).images?.[0]?.url ?? null,
});
let signingIn = null, renewing = null;
async function tokens(form) {
  const r = await fetch(`${ACCOUNTS}/api/token`, { method: 'POST', signal: AbortSignal.timeout(10000), body: new URLSearchParams(form) });
  const t = await r.json().catch(() => ({}));
  if (r.ok) {
    await save(SPOTIFY, async () => ({ ...await stored(SPOTIFY, {}), access: t.access_token, expires: Date.now() + (t.expires_in - 60) * 1000, ...(t.refresh_token && { refresh: t.refresh_token }) }));
    return t.access_token;
  }
  if (t.error === 'invalid_grant') await signOut();
  throw new Error(t.error === 'invalid_grant' ? 'Please sign in to Spotify again' : 'Spotify sign-in isn’t working right now');
}
const signOut = () => save(SPOTIFY, async () => ({ clientId: (await stored(SPOTIFY, {})).clientId }));
async function pass() {
  const s = await stored(SPOTIFY, {});
  if (!s.refresh) throw new Error('Sign in to Spotify first');
  if (Date.now() < s.expires) return s.access;
  // One renewal at a time, because the old pass can stop working once it's used.
  renewing ??= tokens({ grant_type: 'refresh_token', refresh_token: s.refresh, client_id: s.clientId }).finally(() => { renewing = null; });
  return renewing;
}
async function spotify(path, method = 'GET', body) {
  const r = await fetch(SPOTIFY_API + path, { method, signal: AbortSignal.timeout(10000), headers: { Authorization: `Bearer ${await pass()}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const text = await r.text();
  let reply = null;
  try { reply = JSON.parse(text); } catch (e) { /* some replies are empty */ }
  if (r.ok) return reply;
  if (r.status === 401) { await signOut(); throw new Error('Please sign in to Spotify again'); }
  if (r.status === 404 && path.startsWith('/me/player')) throw new Error('Pick a speaker first');
  if (r.status === 403) throw new Error(reply?.error?.reason === 'PREMIUM_REQUIRED' ? 'Spotify needs Premium for this' : 'Spotify didn’t allow that');
  throw new Error(r.status === 429 ? 'Spotify is busy. Try again in a minute' : `Spotify returned ${r.status}`);
}
// Saves the Client ID found in whatever was pasted, such as a line that starts with "Client ID". Empty clears it.
async function setClientId(clientId) {
  const id = String(clientId).match(/(?<![0-9a-z])[0-9a-f]{32}(?![0-9a-z])/i)?.[0];
  if (clientId && !id) throw new Error(`That isn’t a Client ID. It’s 32 characters, only 0 to 9 and a to f, and this was ${String(clientId).length}. Copy it from your app’s page on developer.spotify.com`);
  await save(SPOTIFY, () => (id ? { clientId: id } : {}));
}
// Where Spotify's sign-in page sends you back to.
async function signedIn(query) {
  const mine = signingIn;
  if (!mine || query.get('state') !== mine.state) return 'That sign-in has expired. Go back and try again.';
  signingIn = null;
  if (!query.get('code')) return 'Spotify wasn’t connected.';
  try {
    await tokens({ grant_type: 'authorization_code', code: query.get('code'), redirect_uri: REDIRECT, client_id: mine.clientId, code_verifier: mine.verifier });
    return 'Spotify is connected. Press the round Home button to go back.';
  } catch (e) { return e.message; }
}

// Apps on the display that are older than this version was tested with. The installer records what it put there.
async function oldApps() {
  const tested = await stored(path.join(import.meta.dirname, 'components.json'), {}), have = await stored(path.join(DATA, 'installed.json'), {});
  return Object.values(tested.apps ?? {}).filter(a => have[a.id] && have[a.id] < a.code).map(a => a.name);
}

// What Claude may look up. Each belongs to an app, and goes away when that app is turned off.
const none = { type: 'object', properties: {}, additionalProperties: false };
const local = t => new Date(t).toLocaleString('en', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const LOOKUPS = {
  calendar: { app: 'calendar', description: 'Events on the family calendar, in order. Covers up to 62 days from the start day.',
    input_schema: { type: 'object', properties: { from: { type: 'string', description: 'First day, as YYYY-MM-DD' }, days: { type: 'integer', description: 'How many days, 1 to 62' } }, required: ['from', 'days'], additionalProperties: false },
    async run(config, { from, days }) {
      const found = await api.calendar(config, new URLSearchParams({ from, days }));
      return found.slice(0, 150).map(({ title, where, start, end, allDay }) => ({ title, where: where || undefined, ...(allDay ? { allDay: new Date(start).toDateString() } : { start: local(start), end: local(end) }) }));
    } },
  weather: { app: 'weatherview', description: 'Weather now, for the next day by the hour, and for the next 7 days, at home and in the other cities the family follows. Temperatures are in the unit the family uses, and rain is the percent chance.', input_schema: none,
    run: async config => (await forecasts(config)).map(({ hours, offset, id, ...c }) => (c.home ? { ...c, hours } : c)) },
  sports: { app: 'sports', description: 'The family’s teams (record, last game, next game), scores in the leagues they follow, and golf, tennis, racing or fights they follow.', input_schema: none,
    async run() {
      const [teams, scores, events] = (await Promise.allSettled([api.myteams(), api.sports(), api.events()])).map(r => r.value ?? []);
      const plain = x => JSON.parse(JSON.stringify(x, (k, v) => (/^(logo|link|words|color)$/.test(k) ? undefined : /^(start|time|date)$/.test(k) && v && !Number.isNaN(Date.parse(v)) ? local(v) : v)));
      return plain({ teams, scores: scores.slice(0, 40), events });
    } },
  stocks: { app: 'markets', description: 'Prices now for the stocks and coins the family follows, with the percent change today and in the last hour.', input_schema: none,
    async run(config) {
      const symbols = [...new Set([...config.stocks.map(s => s.symbol), ...await watched(config)])];
      return (await Promise.all(symbols.map(price))).map(({ label, name, price: now, day, hour, error }) => (error ? { label, error } : { label, name, price: now, todayPercent: day.toFixed(2), lastHourPercent: hour.toFixed(2) }));
    } },
  family_lists: { app: 'family', description: 'The family’s shopping list, daily chores and birthdays.', input_schema: none, run: () => api.family() },
};
let answer = ''; // the last one, for reading aloud
const allowed = (config, ...needs) => { if (config.hidden.includes('claude') || needs.some(n => !config[n])) throw new Error('That’s turned off in Settings'); };

let opened = null;
const api = {
  // start.sh checks this after an update. The installer also dares it to show that it knows the pass, without saying it.
  health: async (config, query) => ({ version: updates.version, ...(PASS && query.get('dare') && { proof: createHash('sha256').update(`${PASS} ${query.get('dare')}`).digest('hex') }) }),
  screen: async () => ({ opened }), // when the display last opened these screens; the installer checks it
  async online() {
    try { return { online: (await fetch('https://api.open-meteo.com/', { method: 'HEAD', signal: AbortSignal.timeout(5000) })).status > 0 }; }
    catch { return { online: false }; }
  },
  async settings({ calendarUrl, updateUrl, ...rest }) {
    // The calendar address is a secret, so only whether there is one is ever sent out.
    return { ...rest, calendar: Boolean(calendarUrl), photos: (await api.photos()).length, version: updates.version, updates: { ...await stored(UPDATES, {}), ready: updates.installed && Boolean(updateUrl), apps: await oldApps() } };
  },

  // The Claude screen: what's ready. Opening it with the microphone on gets the listener ready too.
  async claude(config) {
    const hears = await voice.canHear(SPEECH), connected = Boolean((await stored(CLAUDE, {})).key);
    if (connected && hears && config.mic && !config.hidden.includes('claude')) voice.wake(SPEECH).catch(() => {});
    return { connected, hears, speaks: await voice.canSpeak(VOICE) };
  },

  // The music screen: what's needed next, or what's playing.
  async spotify() {
    const { clientId, refresh } = await stored(SPOTIFY, {});
    if (!clientId) return { state: 'setup', redirect: REDIRECT };
    if (!refresh) return { state: 'login' };
    let p;
    try { p = await spotify('/me/player'); }
    catch (e) {
      if (!(await stored(SPOTIFY, {})).refresh) return { state: 'login' }; // the pass ran out
      throw e;
    }
    const t = p?.item;
    return {
      state: 'on', device: p?.device && { name: p.device.name, volume: p.device.supports_volume === false ? null : p.device.volume_percent },
      now: t ? { ...tune(t), playing: p.is_playing, position: p.progress_ms ?? 0, length: t.duration_ms } : null,
    };
  },
  async speakers() {
    return (await spotify('/me/player/devices')).devices.filter(d => d.id && !d.is_restricted).map(d => ({ id: d.id, name: d.name, type: d.type, active: d.is_active }));
  },
  async playlists() {
    return (await spotify('/me/playlists?limit=50')).items.filter(Boolean).map(tune);
  },
  async songs(config, query) {
    const found = await spotify(`/search?type=track,playlist&limit=6&q=${encodeURIComponent(query.get('q'))}`);
    return [...found.tracks.items, ...found.playlists.items].filter(Boolean).map(tune);
  },

  async weather({ city, units }) {
    if (!city) throw new Error('Add your city to see the weather');
    const p = await place(city);
    const w = await json(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}` +
      `&current=temperature_2m,weather_code,is_day&daily=sunrise,sunset,weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4&temperature_unit=${units}`);
    return {
      city: p.name,
      temp: Math.round(w.current.temperature_2m),
      text: sky(w.current.weather_code)[1],
      icon: sky(w.current.weather_code)[2],
      night: !w.current.is_day,
      sunrise: w.daily.sunrise[0],
      sunset: w.daily.sunset[0],
      days: w.daily.time.map((d, i) => ({
        name: new Date(`${d}T12:00`).toLocaleDateString('en', { weekday: 'short' }),
        icon: sky(w.daily.weather_code[i])[2],
        high: Math.round(w.daily.temperature_2m_max[i]),
        low: Math.round(w.daily.temperature_2m_min[i]),
      })),
    };
  },

  cities: forecasts,

  async citysearch(config, query) {
    const { results = [] } = await json(`https://geocoding-api.open-meteo.com/v1/search?count=6&name=${encodeURIComponent(query.get('q'))}`);
    return results.map(p => ({ ...spot(p), where: [p.admin1, p.country].filter(Boolean).join(', ') }));
  },

  watchlist: watching,

  async stocksearch(config, query) {
    const { quotes: found = [] } = await json(`https://query1.finance.yahoo.com/v1/finance/search?newsCount=0&quotesCount=12&q=${encodeURIComponent(query.get('q'))}`);
    return found.filter(q => ['EQUITY', 'ETF', 'CRYPTOCURRENCY', 'INDEX', 'MUTUALFUND'].includes(q.quoteType)).slice(0, 6)
      .map(q => ({ symbol: q.symbol, label: labelOf(q.symbol), name: q.shortname ?? q.longname ?? q.symbol, exchange: q.exchDisp ?? '' }));
  },

  async stocks({ stocks }) {
    if (!stocks.length) throw new Error('Add your stock symbols');
    return Promise.all(stocks.map(({ symbol }) => price(symbol)));
  },

  async news({ stocks }) {
    const found = await Promise.all(stocks.map(s => headlines(s, 3).catch(() => [])));
    const seen = new Set();
    return found.flat().sort((a, b) => b.time - a.time).filter(n => !seen.has(n.title) && seen.add(n.title));
  },

  async stock(config, query) {
    const { symbol } = await pickStock(config, query);
    const { meta, points, from, rolling } = await quotes(symbol, ...(RANGES[query.get('range')] ?? RANGES['1D']));
    return { name: meta.longName ?? meta.shortName ?? '', price: meta.regularMarketPrice, from, rolling,
      low: meta.regularMarketDayLow, high: meta.regularMarketDayHigh, yearLow: meta.fiftyTwoWeekLow, yearHigh: meta.fiftyTwoWeekHigh,
      points: points.map(([t, close]) => [t * 1000, close]) };
  },

  async stocknews(config, query) {
    return (await headlines(await pickStock(config, query), 8)).sort((a, b) => b.time - a.time);
  },

  async sports() {
    const wanted = chosen.filter(l => !LEAGUES[l].tour).flatMap(league => [[league, 0], [league, 1]]);
    const found = await Promise.allSettled(wanted.map(([league, ago]) => games(league, ago)));
    if (found.length && found.every(f => f.status === 'rejected')) throw new Error('Scores aren’t available right now');
    const rank = g => (g.mine ? 0 : 4) + (!g.today ? 3 : { in: 0, pre: 1, post: 2 }[g.state]);
    return found.flatMap(f => f.value ?? []).sort((a, b) => rank(a) - rank(b) || a.start.localeCompare(b.start));
  },

  // One game in full.
  async game({ city }, query) {
    const league = query.get('league'), id = query.get('id');
    if (!Object.hasOwn(LEAGUES, league) || LEAGUES[league].tour || !/^\d{1,12}$/.test(id)) throw new Error('Not a game');
    return matchup(league, id, { sport: LEAGUES[league].sport, top: LEAGUES[league].top, json, ESPN, small, standing, inCanada: /, Canada$/.test(city) });
  },

  async myteams() {
    const wanted = chosen.flatMap(l => follow(l).map(t => [l, t]));
    const found = (await Promise.allSettled(wanted.map(([l, t]) => myTeam(l, t)))).flatMap(f => f.value ?? []);
    if (wanted.length && !found.length) throw new Error('Your teams aren’t available right now');
    return found;
  },
  // Golf, tennis, racing and fights: the event on now, or the last one, and what's next.
  async events() {
    const found = await Promise.allSettled(chosen.filter(l => LEAGUES[l].tour).map(tour));
    return found.flatMap(f => f.value ?? []);
  },
  async leagues() {
    return Object.entries(LEAGUES).map(([id, { name = id, about, tour: t }]) => ({ id, name, about, tour: Boolean(t), on: chosen.includes(id) }));
  },
  async leagueteams(config, query) {
    if (!Object.hasOwn(LEAGUES, query.get('league')) || LEAGUES[query.get('league')].tour) throw new Error('Not a league');
    const { sport } = LEAGUES[query.get('league')];
    const d = await json(`${ESPN}${sport}/teams?limit=1000`);
    return d.sports[0].leagues[0].teams.map(({ team: t }) => ({ id: t.id, full: t.displayName, logo: small(t.logos), name: t.shortDisplayName, words: [...new Set([t.shortDisplayName, t.name, t.location].filter(Boolean))] }));
  },

  async playoffs() {
    const found = await Promise.allSettled(chosen.filter(l => LEAGUES[l].rounds).map(playoff));
    return found.flatMap(f => f.value ?? []);
  },

  async sportsnews() {
    const found = await Promise.all(chosen.flatMap(l => follow(l).map(t => [l, t])).map(async ([league, { id, name: team, words }]) => {
      try {
        const { sport } = LEAGUES[league];
        const { articles } = await json(`${ESPN}${sport}/news?team=${id}&limit=20`);
        const stories = articles.filter(a => a.type !== 'Media');
        // A team's feed also carries league-wide stories: keep those only when there is nothing about the team.
        const own = stories.filter(a => words.some(w => `${a.headline} ${a.description}`.includes(w)));
        return (own.length ? own.slice(0, 4) : stories.slice(0, 1)).map(a => ({ team, title: a.headline, time: Date.parse(a.published), link: a.links?.web?.href?.replace(/^http:/, 'https:') }));
      } catch {
        return [];
      }
    }));
    const seen = new Set();
    return found.flat().sort((a, b) => b.time - a.time).filter(n => !seen.has(n.title) && seen.add(n.title));
  },

  async family() {
    return stored(FAMILY, { shopping: [], chores: [], birthdays: [] });
  },

  async scores({ players }) {
    return { players, boards: await stored(SCORES, {}), learned: await stored(LEARNED, {}), speaks: await voice.canSpeak(VOICE), clips: await clips(), parents: await rules.view() };
  },

  // The next 7 days, or any stretch of days when given a start.
  async calendar({ calendarUrl }, query) {
    if (!calendarUrl) throw new Error('Connect your calendar to see events');
    const now = new Date(), start = /^(\d{4})-(\d\d)-(\d\d)$/.exec(query.get('from') ?? '')?.slice(1).map(Number);
    const [y, m, d] = start ? [start[0], start[1] - 1, start[2]] : [now.getFullYear(), now.getMonth(), now.getDate()];
    const from = new Date(y, m, d), to = new Date(y, m, d + Math.min(62, Number(query.get('days')) || 7));
    return (await appointments(calendarUrl))
      .filter(e => e?.type === 'VEVENT' && e.status !== 'CANCELLED')
      .flatMap(e => { try { return ical.expandRecurringEvent(steady(e), { from, to, expandOngoing: true }).slice(0, 3000); } catch { return []; } }) // one bad event doesn't hide the rest
      .slice(0, 20000)
      .filter(e => (start ? e.end > from || e.start >= from : e.end > now) && e.start < to)
      .sort((a, b) => a.start - b.start)
      .map(e => ({ title: words(e.summary) || 'Busy', where: words(e.event?.location ?? e.location).split(/[\n,]/)[0], start: e.start, end: e.end, allDay: e.isFullDay }));
  },

  async photos() {
    return (await readdir(PHOTOS).catch(() => [])).filter(f => f.endsWith('.jpg'));
  },
};

// One write at a time, swapped in whole, so a power cut can't leave half a file.
let saving = Promise.resolve();
function save(file, make) {
  const write = async () => {
    const value = await make();
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(`${file}.new`, JSON.stringify(value));
    await rename(`${file}.new`, file);
    return value;
  };
  const done = saving.then(write, write);
  saving = done.catch(() => {});
  return done;
}

// The languages whose words have been recorded.
const clips = async () => { const files = await readdir(PUBLIC); return ['fr', 'es', 'pl'].filter(l => files.includes(`say-${l}-a4-0-0.mp3`)); };
const list = (v, max, ok) => Array.isArray(v) && v.length <= max && v.every(ok);
const short = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max;
const LANGUAGES = ['en', 'fr', 'es', 'pl'];
const PICKS = {
  theme: v => /^[a-z]{0,20}$/.test(v), scheme: v => /^[a-z]{0,20}$/.test(v), sceneMinutes: v => Number.isInteger(v) && v >= 1 && v <= 1440, units: v => ['celsius', 'fahrenheit'].includes(v),
  idleMinutes: v => Number.isInteger(v) && v >= 1 && v <= 120, photoSeconds: v => Number.isInteger(v) && v >= 5 && v <= 600,
  night: v => Array.isArray(v) && [0, 2].includes(v.length) && v.every(t => /^\d\d:00$/.test(t)), city: v => short(v, 200),
  setup: v => typeof v === 'boolean', language: v => LANGUAGES.includes(v), autoUpdate: v => typeof v === 'boolean', hidden: v => list(v, 20, x => /^[a-z]{1,20}$/.test(x)),
  players: v => list(v, 9, x => short(x, 16) && !/^\s*computer\s*$/i.test(x)) && v.includes('Guest') && new Set(v).size === v.length,
  stocks: v => list(v, 30, s => /^[\w.^=-]{1,20}$/.test(s?.symbol) && (s.news === undefined || short(s.news, 60))),
  leagues: v => list(v, 40, l => Object.hasOwn(LEAGUES, l)),
  teams: v => Object.entries(v ?? {}).every(([l, ts]) => Object.hasOwn(LEAGUES, l) && list(ts, 5, t => /^\d{1,9}$/.test(t?.id) && short(t.name, 40) && list(t.words, 4, w => short(w, 60)))),
  mic: v => typeof v === 'boolean', aloud: v => typeof v === 'boolean',
  calendarUrl: v => v === '' || (/^(https|webcal):\/\//.test(v) && v.length < 500),
};
const rules = parental({ rulesFile: path.join(DATA, 'parents.json'), bankFile: path.join(path.dirname(FAMILY), 'earned.json'), stored, save });
const am = (...args) => new Promise((done, fail) => execFile('am', ['start', ...args], { timeout: 15000 }, e => (e ? fail(new Error('Only works on the display')) : done())));
const post = {
  // Opens a page in the display's web browser, in a private window unless it needs a sign-in that lasts.
  // The browser opens a new window for every link; the flag makes Android close it once a different app opens a new one.
  async open(config, { link, keep }) {
    const { protocol, href } = new URL(link);
    if (protocol !== 'https:') throw new Error('Not a web page');
    await am('-a', 'android.intent.action.VIEW', '-d', href, '-f', '0x10800000', ...(keep ? [] : ['--ez', 'extra_incognito', 'true']), '-p', 'org.lineageos.jelly');
    return {};
  },
  async settings(old, changes) {
    if (!Object.entries(changes).every(([k, v]) => Object.hasOwn(PICKS, k) && PICKS[k](v))) throw new Error('Not a setting');
    if (changes.city) await place(changes.city); // must be a real city
    if (changes.calendarUrl) await appointments(changes.calendarUrl); // must be a real calendar
    if (changes.mic === false) voice.rest();
    if (changes.teams) settled.clear(); // saved games are marked with the old teams
    await save(SETTINGS, async () => ({ ...await stored(SETTINGS, {}), ...changes }));
    return api.settings(await config());
  },

  async claudekey(config, { key }) {
    if (key !== '' && !/^sk-ant-[\w-]{20,200}$/.test(key)) throw new Error('A Claude key starts with sk-ant-');
    if (key) await claude.check(key);
    await save(CLAUDE, () => (key ? { key } : {}));
    claude.forget();
    answer = '';
    return {};
  },
  async ask(config, { text, spoken }) {
    allowed(config);
    if (!short(text, 2000)) throw new Error('Ask something first');
    const { key } = await stored(CLAUDE, {});
    if (!key) throw new Error('Connect Claude first');
    const tools = Object.fromEntries(Object.entries(LOOKUPS).filter(([, t]) => !config.hidden.includes(t.app)).map(([name, t]) => [name, { ...t, run: input => t.run(config, input) }]));
    answer = await claude.ask(key, text, { city: config.city, language: config.language, tools, spoken: Boolean(spoken) });
    return { text: answer };
  },
  async newchat() { claude.forget(); answer = ''; return {}; },
  async hear(config, sound, query) {
    allowed(config, 'mic');
    return voice.hear(SPEECH, sound, { start: query.has('start'), end: query.has('end') });
  },

  phone: (config, what) => phone(what),
  photolink: ({ language }, what) => upload(PHOTOS, language, what),
  async photoremove(config, { names }) {
    const here = await api.photos();
    if (!Array.isArray(names) || !names.every(n => here.includes(n))) throw new Error('Not a photo');
    await Promise.all(names.map(n => rm(path.join(PHOTOS, n), { force: true })));
    return {};
  },
  // A new version stops this one; start.sh then starts it.
  async update({ updateUrl }) {
    if (!updates.installed || !updateUrl) throw new Error('Updates start with the first public release');
    const next = await updates.latest(updateUrl);
    await save(UPDATES, () => ({ checked: Date.now(), next: next?.version ?? null }));
    if (next) { await updates.install(next); setTimeout(() => process.exit(), 1000); }
    return { version: next?.version ?? null };
  },
  // Settings' Restart button. start.sh starts it again a few seconds later; the whole display can't be restarted without root.
  async restart() {
    setTimeout(() => process.exit(), 500);
    return {};
  },
  // Pictures sent by the installer, already sized for the screen.
  async photo(config, picture, query) {
    const name = path.basename(query.get('name') ?? '').replace(/[^\w.-]/g, '_');
    if (!/\.jpg$/i.test(name) || picture[0] !== 0xFF || picture[1] !== 0xD8) throw new Error('Not a JPG picture');
    await mkdir(PHOTOS, { recursive: true });
    await writeFile(path.join(PHOTOS, name.replace(/jpg$/i, 'jpg')), placeless(picture));
    return {};
  },

  async spotifysetup(config, { clientId }) { await setClientId(clientId); return {}; },
  spotifyphone: (config, what) => spotifyPhone(what, { redirect: REDIRECT, check: text => setClientId(text.trim()) }),
  async spotifylogin() {
    const { clientId } = await stored(SPOTIFY, {});
    if (!clientId) throw new Error('Set up Spotify first');
    const verifier = randomBytes(48).toString('base64url');
    signingIn = { clientId, verifier, state: randomBytes(16).toString('base64url') };
    return { url: `${ACCOUNTS}/authorize?${new URLSearchParams({ client_id: clientId, response_type: 'code', redirect_uri: REDIRECT, state: signingIn.state, code_challenge_method: 'S256', code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      scope: 'user-read-playback-state user-modify-playback-state user-read-currently-playing playlist-read-private playlist-read-collaborative' })}` };
  },
  async spotifyleave() { await signOut(); return {}; },
  async spotify(config, { action, context, track, device, volume }) {
    const at = device ? `?device_id=${encodeURIComponent(device)}` : '';
    if (action === 'play') await spotify(`/me/player/play${at}`, 'PUT', context ? { context_uri: context } : track ? { uris: [track] } : undefined);
    else if (action === 'pause') await spotify('/me/player/pause', 'PUT');
    else if (action === 'next' || action === 'previous') await spotify(`/me/player/${action}${at}`, 'POST');
    else if (action === 'volume' && Number.isInteger(volume)) await spotify(`/me/player/volume?volume_percent=${volume}`, 'PUT');
    else if (action === 'move') await spotify('/me/player', 'PUT', { device_ids: [device] });
    else throw new Error('Not something Spotify can do');
    return {};
  },

  async family(config, { shopping, chores, birthdays }) {
    if (![shopping, chores, birthdays].every(Array.isArray)) throw new Error('Not a family list');
    await save(FAMILY, () => ({ shopping, chores, birthdays }));
    return {};
  },

  async addcity(config, { id, name, region, latitude, longitude }) {
    if (![id, latitude, longitude].every(Number.isFinite) || !name) throw new Error('Not a city');
    await save(CITIES, async () => {
      const list = (await stored(CITIES, STARTERS)).filter(c => c.id !== id);
      if (list.length >= 12) throw new Error('That’s the most cities that fit. Remove one first.');
      return [...list, { id, name: String(name), region: String(region ?? ''), latitude, longitude }];
    });
    return forecasts(config);
  },
  async removecity(config, { id }) {
    await save(CITIES, async () => (await stored(CITIES, STARTERS)).filter(c => c.id !== id));
    return forecasts(config);
  },

  async watch(config, { symbol }) {
    if (!/^[\w.^=-]{1,20}$/.test(symbol)) throw new Error('Not a stock symbol');
    await save(WATCHLIST, async () => {
      const list = await watched(config);
      if (list.length >= 40) throw new Error('Your watchlist is full. Remove one first.');
      return list.includes(symbol) ? list : [...list, symbol];
    });
    return watching(config);
  },
  async unwatch(config, { symbol }) {
    await save(WATCHLIST, async () => (await watched(config)).filter(s => s !== symbol));
    return watching(config);
  },

  // Closes leftover browser windows. Links open in windows that Android drops as soon as a different app opens a new one,
  // so this opens Termux:Boot's small page for a moment, then goes back Home.
  async tidy() {
    await am('-f', '0x18800000', '-n', 'com.termux.boot/.BootActivity');
    await new Promise(done => setTimeout(done, 1000));
    await am('-a', 'android.intent.action.MAIN', '-c', 'android.intent.category.HOME');
    return {};
  },

  parents: (config, what) => rules.post(what),

  // Keeps the most stars a player has earned in a lesson.
  async learned({ players }, { player, lesson, stars }) {
    if (!players.includes(player) || !/^(geography|science|history|english|french|spanish|polish):a(4|6|8|10):[0-3]$/.test(lesson) || ![1, 2, 3].includes(stars)) throw new Error('Not a lesson');
    return save(LEARNED, async () => {
      const all = await stored(LEARNED, {});
      return { ...all, [player]: { ...all[player], [lesson]: Math.max(stars, all[player]?.[lesson] ?? 0) } };
    });
  },

  // Saves a result and returns that game's top 5. A run keeps its id, so carrying on improves it instead of adding another.
  async score({ players }, { game, player, id, score }) {
    const wins = ranking(game);
    if (!wins || !players.includes(player) || !Number.isInteger(score) || score < 1) throw new Error('Not a score');
    const boards = await save(SCORES, async () => {
      const all = await stored(SCORES, {}), board = all[game] ?? [];
      if (wins === 'wins') {
        const mine = board.find(s => s.player === player);
        if (mine) mine.score += 1; else board.push({ player, score: 1 });
      } else {
        const old = board.findIndex(s => s.id === id);
        if (old >= 0) board.splice(old, 1);
        board.push({ player, id, score });
      }
      board.sort((a, b) => (wins === 'low' ? a.score - b.score : b.score - a.score));
      return { ...all, [game]: board.slice(0, 5) };
    });
    return boards[game];
  },
};

async function body(req) {
  if (['image/jpeg', 'application/octet-stream'].includes(req.headers['content-type'])) { // a picture, or sound from the microphone
    const parts = [];
    let size = 0;
    for await (const part of req) { parts.push(part); size += part.length; if (size > 8_000_000) throw new Error('Too big'); }
    return Buffer.concat(parts);
  }
  // Other websites can't send this type here without permission, so only our own page can.
  if (req.headers['content-type'] !== 'application/json') throw new Error('Not allowed');
  let text = '';
  for await (const part of req) {
    text += part;
    if (text.length > 200000) throw new Error('Too long');
  }
  return JSON.parse(text);
}

createServer(async (req, res) => {
  const send = (status, type, body, more) => {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'Referrer-Policy': 'no-referrer', ...more });
    res.end(body);
  };
  try {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    const url = decodeURIComponent(pathname);
    const [, area, name] = url.split('/');
    // Only this display's own address works, so a web page can't reach in here under a name of its own.
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? '')) return send(403, 'text/plain', 'Not allowed');
    // Other websites can't load anything from here either. Only Spotify's sign-in page may send someone back.
    if (req.headers['sec-fetch-site'] === 'cross-site' && area !== 'spotify') return send(403, 'text/plain', 'Not allowed');
    const guarded = ['api', 'say', 'photo'].includes(area), front = !guarded && area !== 'spotify' && ['', 'index.html'].includes(path.basename(url)); // this page hands out the pass
    const shown = front && searchParams.get('pass') === PASS;
    const known = !PASS || shown || req.headers['x-pass'] === PASS || req.headers.cookie?.split('; ').includes(`pass=${PASS}`);
    if (!known && (front || guarded) && !['/api/health', '/api/screen'].includes(url)) return send(403, 'text/plain', 'This only opens on the display’s own screen');
    const handlers = req.method === 'POST' ? post : api;
    if (area === 'api' && Object.hasOwn(handlers, name)) {
      try { send(200, 'application/json', JSON.stringify(await (req.method === 'POST' ? handlers[name](await config(), await body(req), searchParams) : handlers[name](await config(), searchParams)))); }
      catch (e) { send(503, 'application/json', JSON.stringify({ error: e.message })); }
    } else if (area === 'spotify') {
      send(200, 'text/html; charset=utf-8', `<!DOCTYPE html><meta name=viewport content="width=device-width"><title>Spotify</title><body style="font:26px sans-serif;background:#042C53;color:#E6F1FB;display:grid;place-items:center;height:90vh;text-align:center"><p>${await signedIn(searchParams)}</p>`);
    } else if (area === 'say') {
      const text = name === 'lesson' ? searchParams.get('text')?.slice(0, 400) : voice.parts(answer)[Number(name)];
      if (!text) return send(404, 'text/plain', 'Nothing to say');
      send(200, 'audio/wav', await voice.speak(VOICE, text));
    } else if (area === 'photo' && name) {
      send(200, 'image/jpeg', await readFile(path.join(PHOTOS, path.basename(name))));
    } else {
      const file = path.basename(url) || 'index.html';
      if (file === 'index.html') {
        opened = Date.now();
        const { language } = await config();
        return send(200, TYPES['.html'], (await readFile(path.join(PUBLIC, file), 'utf8')).replace('<html lang="en">', `<html lang="${language}">`), PASS && { 'Set-Cookie': `pass=${PASS}; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000` });
      }
      send(200, TYPES[path.extname(file)] ?? 'application/octet-stream', await readFile(path.join(PUBLIC, file)));
    }
  } catch (e) {
    send(e.code === 'ENOENT' ? 404 : 500, 'text/plain', 'Not available');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Goosedeck ${updates.version} on http://localhost:${PORT}`));

// Once a night, between 3 and 4. Each display picks its own minute, so they don't all ask at once.
const minute = Math.floor(Math.random() * 50);
let lastNight = '';
setInterval(async () => {
  const now = new Date(), day = now.toDateString();
  if (now.getHours() !== 3 || now.getMinutes() < minute || lastNight === day) return;
  lastNight = day;
  const all = await config();
  if (!all.autoUpdate || !all.updateUrl || !updates.installed) return;
  try { await post.update(all); }
  catch (e) { await save(UPDATES, () => ({ checked: Date.now(), error: e.message })); }
}, 60000);
