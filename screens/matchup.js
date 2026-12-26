// Everything about one game: both teams, the numbers, the odds, where to watch and recent stories.
const STATS = { // in the order they're shown; each league sends its own few
  avgPoints: 'Points per game', avgPointsAgainst: 'Points allowed per game', totalPointsPerGame: 'Points per game', totalPointsPerGameAllowed: 'Points allowed per game',
  avgGoals: 'Goals per game', avgGoalsAgainst: 'Goals allowed per game', avgShots: 'Shots per game', avgShotsAgainst: 'Shots allowed per game',
  totalGoals: 'Goals', goalsConceded: 'Goals allowed', goalAssists: 'Assists',
  possessionPct: 'Possession', possessionTime: 'Time with the ball', totalYards: 'Total yards', yardsPerGame: 'Yards per game', yardsPerGameAllowed: 'Yards allowed per game',
  netPassingYards: 'Passing yards', passingYardsPerGame: 'Passing yards per game', rushingYards: 'Rushing yards', rushingYardsPerGame: 'Rushing yards per game', firstDowns: 'First downs', thirdDownEff: 'Third downs', turnovers: 'Turnovers',
  shotsTotal: 'Shots', totalShots: 'Shots', shotsOnTarget: 'Shots on goal', fieldGoalPct: 'Shooting', threePointFieldGoalPct: 'Three-pointers', freeThrowPct: 'Free throws',
  totalRebounds: 'Rebounds', assists: 'Assists', avgRebounds: 'Rebounds per game', avgAssists: 'Assists per game', steals: 'Steals', blocks: 'Blocks',
  powerPlayPct: 'Power play', penaltyKillPct: 'Penalty kill', faceoffPercent: 'Faceoffs won', hits: 'Body checks', blockedShots: 'Blocked shots', penaltyMinutes: 'Penalty minutes',
  wonCorners: 'Corner kicks', foulsCommitted: 'Fouls', yellowCards: 'Yellow cards', saves: 'Saves',
};
const NESTED = { batting: { runs: 'Runs', hits: 'Hits', homeRuns: 'Home runs', walks: 'Walks', runnersLeftOnBase: 'Left on base', avg: 'Batting average' }, pitching: { strikeouts: 'Strikeouts', ERA: 'Earned run average' }, fielding: { errors: 'Errors' } };
const LEADERS = { points: 'Points', pointsPerGame: 'Points per game', goals: 'Goals', goalsLeaders: 'Goals', assists: 'Assists', assistsPerGame: 'Assists per game', assistsLeaders: 'Assists', rebounds: 'Rebounds', reboundsPerGame: 'Rebounds per game',
  passingYards: 'Passing', rushingYards: 'Rushing', receivingYards: 'Receiving', totalShots: 'Shots', saves: 'Saves' };
const CHANNELS = { SN: 'Sportsnet', SN1: 'Sportsnet One', SN360: 'Sportsnet 360', SNE: 'Sportsnet East', SNO: 'Sportsnet Ontario', SNW: 'Sportsnet West', SNP: 'Sportsnet Pacific', 'SN+': 'Sportsnet+', TVAS: 'TVA Sports', 'USA Net': 'USA Network' };
const list = v => (Array.isArray(v) ? v : []);
const uniq = names => [...new Set(names.filter(Boolean).map(n => CHANNELS[n] ?? n))];

function statistics(teams, sides) {
  const numbers = id => {
    const found = {};
    for (const s of list(teams.find(t => t.team?.id === id)?.statistics)) {
      if (s.stats) { for (const x of s.stats) if (NESTED[s.name]?.[x.name]) found[NESTED[s.name][x.name]] ??= x.displayValue; }
      else if (STATS[s.name] && s.displayValue) found[STATS[s.name]] ??= /(Pct|Percent)$/.test(s.name) ? `${s.displayValue}%` : s.displayValue;
    }
    return found;
  };
  const [away, home] = sides.map(numbers), order = [...new Set([...Object.values(STATS), ...Object.values(NESTED).flatMap(Object.values)])];
  return order.filter(label => away[label] !== undefined && home[label] !== undefined).slice(0, 10).map(label => [label, away[label], home[label]]);
}

function leaders(groups, sides) {
  const [away, home] = sides.map(id => list(groups.find(g => g.team?.id === id)?.leaders));
  const best = l => { const x = l?.leaders?.[0]; return x?.athlete && { who: x.athlete.shortName ?? x.athlete.displayName, what: String(x.displayValue).replace(/^Matches:.*: /, '') }; };
  return away.filter(l => LEADERS[l.name]).slice(0, 4).map(l => ({ label: LEADERS[l.name], away: best(l), home: best(home.find(h => h.name === l.name)) })).filter(l => l.away && l.home);
}

const plus = n => (Number.isFinite(n) ? `${n > 0 ? '+' : ''}${n}` : '');
function odds(o) {
  if (!o) return null;
  const { awayTeamOdds: a = {}, homeTeamOdds: h = {} } = o, rows = [];
  if (a.moneyLine && h.moneyLine) rows.push(['To win', plus(a.moneyLine), plus(h.moneyLine)]);
  if (Number.isFinite(o.spread)) rows.push(['Spread', plus(-o.spread || 0), plus(o.spread || 0)]);
  if (!rows.length && !o.overUnder) return null;
  return { by: o.provider?.name ?? '', rows, total: o.overUnder ?? null, draw: plus(o.drawOdds?.moneyLine) };
}

// The main source only knows American channels. The NHL and MLB list Canadian ones themselves.
async function canadian(league, start, names, json) {
  const day = new Date(Date.parse(start) - 10 * 3600000).toISOString().slice(0, 10), same = (a, b) => a && b && (a.endsWith(b) || b.endsWith(a));
  if (league === 'NHL') {
    const g = list((await json(`https://api-web.nhle.com/v1/score/${day}`)).games).find(x => same(names[0], x.awayTeam.name?.default) && same(names[1], x.homeTeam.name?.default));
    return list(g?.tvBroadcasts).filter(b => b.countryCode === 'CA').map(b => b.network);
  }
  if (league === 'MLB') {
    const { dates } = await json(`https://statsapi.mlb.com/api/v1/schedule?sportId=1&date=${day}&hydrate=broadcasts(all),team`);
    const near = g => Math.abs(Date.parse(g.gameDate) - Date.parse(start)), g = list(dates?.[0]?.games).filter(x => same(names[0], x.teams.away.team.name) && same(names[1], x.teams.home.team.name)).sort((a, b) => near(a) - near(b))[0]; // some days have two
    return list(g?.broadcasts).filter(b => b.type === 'TV' && /sportsnet(?! ?(pittsburgh|la|ny))|\bTSN|\bRDS|TVA/i.test(b.name)).map(b => b.name);
  }
  return [];
}

async function stories(d, sport, teams, { json, ESPN }) {
  const feeds = await Promise.all(teams.map(async t => {
    const words = [t.name, t.location].filter(Boolean);
    const { articles } = await json(`${ESPN}${sport}/news?team=${t.id}&limit=20`).catch(() => ({}));
    return list(articles).filter(a => words.some(w => `${a.headline} ${a.description}`.includes(w))).slice(0, 5);
  }));
  const own = d.article?.headline ? [d.article] : [], found = [...own, ...feeds.flat().sort((a, b) => Date.parse(b.published) - Date.parse(a.published))], seen = new Set();
  const use = found.length ? found : list(d.news?.articles);
  return use.filter(a => a.type !== 'Media' && a.headline && !seen.has(a.headline) && seen.add(a.headline)).slice(0, 10)
    .map(a => ({ title: a.headline, time: Date.parse(a.published), link: a.links?.web?.href?.replace(/^http:/, 'https:') })).filter(a => a.link);
}

// `top` marks the colleges: their tables count only games inside each conference, so just their full record is shown.
export async function matchup(league, id, { sport, top, json, ESPN, small, standing, inCanada }) {
  const d = await json(`${ESPN}${sport}/summary?event=${id}`), c = d.header.competitions[0], { state, shortDetail } = c.status.type;
  const [away, home] = ['away', 'home'].map(w => c.competitors.find(x => x.homeAway === w)), sides = [away.id, home.id], names = [away, home].map(x => x.team.displayName);
  const [tables, ca, news] = await Promise.all([Promise.all(sides.map(s => (top ? {} : standing(league, s).catch(() => ({}))))), inCanada ? canadian(league, c.date, names, json).catch(() => []) : [], stories(d, sport, [away.team, home.team], { json, ESPN })]);
  const form = s => list(d.lastFiveGames).length ? list(d.lastFiveGames.find(t => t.team?.id === s)?.events) : list(list(d.boxscore?.form).find(t => t.team?.id === s)?.events);
  const team = (x, i) => {
    const of = type => x.record?.find(r => r.type === type)?.summary?.replaceAll('-', '–') ?? '';
    const old = !top && !/[1-9]/.test(of('total')) && tables[i].place; // before a season starts, the table is still the last one
    return { id: x.id, name: x.team.displayName, short: x.team.name ?? x.team.displayName, abbr: x.team.abbreviation, logo: small(x.team.logos), score: state === 'pre' ? '' : x.score ?? '', won: state === 'post' && Boolean(x.winner),
      record: tables[i].record || of('total'), place: old ? `${old} last season` : tables[i].place ?? '', split: of(i ? 'home' : 'road'), form: [...form(x.id)].sort((a, b) => a.gameDate.localeCompare(b.gameDate)).slice(-5).map(e => e.gameResult),
      periods: state === 'pre' ? [] : list(x.linescores).map(p => p.displayValue ?? '') };
  };
  const abroad = uniq(list(c.broadcasts).map(b => b.media?.shortName)), local = uniq(ca), venue = d.gameInfo?.venue;
  return { league, id, start: c.date, tbd: c.timeValid === false || shortDetail === 'TBD', state, detail: shortDetail, venue: [venue?.fullName, venue?.address?.city].filter(Boolean).join(', '), away: team(away, 0), home: team(home, 1),
    regular: sport.startsWith('hockey') ? 3 : /^(basketball|football|lacrosse)/.test(sport) ? 4 : 99,
    stats: statistics(list(d.boxscore?.teams), sides), leaders: leaders(list(d.leaders), sides), odds: odds(d.pickcenter?.[0]), watch: { local, abroad: abroad.filter(n => !local.includes(n)), inCanada }, news };
}
