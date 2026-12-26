// The background: a picture from the art-*.js files, under a sky that follows the real sunrise, sunset and weather.
// Each one has a few scenes and moves on every few minutes. In between it's a still picture, so it costs the display nothing.
const scene = (() => {
  const box = $('#scene'), pages = [...box.querySelectorAll('canvas')];
  for (const page of pages) { page.width = art.W; page.height = art.H; }
  const FIRST = 'aurora'; // until the display knows where it lives
  let id = FIRST, scheme = '', minutes = 2, now = null, shown = '', front = 0;
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  // The chosen background, or the one for the province, state or country in the family's address.
  function pick({ theme, city = '' }) {
    if (Object.hasOwn(art.list, theme)) return theme;
    const parts = city.split(',').slice(1).map(x => plain(x).replace(/^(the|republic of) /, '')); // such as "The Netherlands"
    // A country is always the last part of an address. There's a Luxembourg in Belgium too.
    const here = ({ kind, name }) => (kind === 'europe' ? parts.at(-1) === plain(name) : kind !== 'pop' && parts.includes(plain(name)));
    return Object.keys(art.list).find(x => here(art.list[x])) ?? FIRST;
  }
  const schemeOf = (x, chosen) => (Object.hasOwn(art.SCHEMES, chosen) ? chosen : art.list[x].scheme);

  function phaseAt(t, { sunrise, sunset }) {
    const near = (x, before, after) => t > x - before * 60000 && t < x + after * 60000;
    if (near(sunrise, 45, 50)) return 'dawn';
    if (near(sunset, 50, 45)) return 'dusk';
    return t > sunrise && t < sunset ? 'day' : 'night';
  }
  function refresh() {
    const phase = now ? phaseAt(Date.now(), now) : 'night', turn = Math.floor(Date.now() / 60000 / minutes) % art.list[id].scenes.length;
    const key = [id, turn, scheme, phase, now?.icon].join();
    if (key === shown) return;
    const first = !shown, next = pages[1 - front];
    shown = key;
    art.draw(next.getContext('2d'), id, turn, scheme, phase, now?.icon);
    // The new picture fades in on top of the old one.
    pages[front].classList.remove('on');
    next.classList.toggle('still', first);
    next.classList.add('on');
    front = 1 - front;
  }
  setInterval(refresh, 10000);

  const small = {}; // finished previews, so they're only drawn once
  function preview(x, chosen, canvas) {
    const key = `${x} ${schemeOf(x, chosen)}`;
    if (!small[key]) {
      const big = document.createElement('canvas'), mini = document.createElement('canvas');
      Object.assign(big, { width: art.W, height: art.H });
      Object.assign(mini, { width: 320, height: 200 });
      art.draw(big.getContext('2d'), x, 0, schemeOf(x, chosen), 'dusk', 'sun');
      mini.getContext('2d').drawImage(big, 0, 0, 320, 200);
      small[key] = mini;
    }
    Object.assign(canvas, { width: 320, height: 200 });
    canvas.getContext('2d').drawImage(small[key], 0, 0);
  }
  return {
    phaseAt, pick, preview, schemeOf,
    apply(s) {
      id = pick(s);
      scheme = schemeOf(id, s.scheme);
      minutes = s.sceneMinutes;
      const { ui } = art.palette(art.list[id].base, scheme, 'night');
      for (const [name, value] of Object.entries({ ...ui, panel: `${ui.panel}BD` })) document.documentElement.style.setProperty(`--${name}`, value);
      refresh();
    },
    update(weather) { now = { icon: weather.icon, sunrise: Date.parse(weather.sunrise), sunset: Date.parse(weather.sunset) }; refresh(); },
  };
})();
