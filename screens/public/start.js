// Loaded last, once every screen's own file is in place.
tick();
setInterval(tick, 1000);
setInterval(() => { if (!$('#night').hidden && !isNight()) wake(); }, 30000); // morning
show('home');
wake();
// The name is written out before the screens appear. It starts once the first rush of loading is over, or it would stutter.
const named = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : new Promise(r => { $('.wordmark .bird').onanimationend = r; });
const quiet = () => new Promise(r => requestIdleCallback(r, { timeout: 2000 }));
get('settings').then(s => { settings.apply(s); wake(); if (!s.setup) setup.open(null, s); }).finally(() => { appsKnown(); new Promise(r => setTimeout(r, 400)).then(quiet).then(() => $('.wordmark').classList.add('go')); Promise.race([named, new Promise(r => setTimeout(r, 7000))]).then(() => setTimeout(() => $('#splash').remove(), 900)); });
// After an update, load the new screens once nobody is using them.
let running = null;
setInterval(async () => {
  const { version } = await get('health').catch(() => ({}));
  running ??= version;
  if (version && version !== running && (asleep() || !arcade.playing && !setup.showing && !claude.busy)) location.reload();
}, 60000);
// Once a day, when nobody has touched the screen for 10 minutes, close leftover browser windows.
let touched = Date.now();
document.addEventListener('pointerdown', () => { touched = Date.now(); }, true);
setInterval(() => {
  const now = Date.now();
  try {
    localStorage.tidied ??= now;
    if (document.hidden || now - touched < 600000 || now - localStorage.tidied < 86400000) return;
    localStorage.tidied = now;
  } catch (e) { return; }
  send('tidy', {}).catch(() => {});
}, 60000);
poll('weather', 15, drawWeather, '#weather');
poll('stocks', 2, s => { const names = list => list.map(x => x.label).join(), changed = names(s) !== names(stocks); stocks = s; if (changed) { step = 0; drawPanel(); } }, '#stocks');
poll('news', 10, n => { news = n; });
poll('calendar', 5, drawCalendar, '#next');
setInterval(() => { if (stocks.length) { step++; drawPanel(); } }, STEP_MS);
