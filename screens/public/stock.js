// Full-screen view of one stock: chart on the left, its news on the right. app.js closes it after 3 idle minutes.
(() => {
  const RANGES = { '1D': 'Today', '5D': 'Past 5 days', '1M': 'Past month', '1Y': 'Past year' };
  const chart = $('#chart');
  let label, range, data, request = 0;

  const note = () => (data?.rolling ? 'Past 24 hours' : RANGES[range]);

  const stamp = (t, r) => {
    if (r === '1D') return time(t);
    const opts = { '5D': { weekday: 'short', hour: 'numeric' }, '1M': { month: 'short', day: 'numeric' }, '1Y': { month: 'short', year: 'numeric' } };
    return new Date(t).toLocaleString([], opts[r]);
  };

  function drawPrice(price, from, note) {
    const change = from ? price - from : 0, up = change >= 0;
    $('#detail').classList.toggle('falling', !up);
    fill('#quote', el('span', 'big', money(price)),
      el('span', up ? 'up' : 'down', `${up ? '▲' : '▼'} ${money(Math.abs(change))} (${Math.abs(from ? change / from * 100 : 0).toFixed(2)}%)`),
      el('span', 'muted', note));
  }

  function drawRange(name, low, high, price) {
    if (!low || !high) return '';
    const dot = el('i', '');
    dot.style.left = `${Math.max(0, Math.min(100, (price - low) / (high - low || 1) * 100))}%`;
    return el('div', 'stat', el('small', 'muted', name), el('div', 'bar', dot), el('div', 'row', el('small', '', money(low)), el('small', '', money(high))));
  }

  function geometry() {
    const w = chart.clientWidth, h = chart.clientHeight, values = data.points.map(p => p[1]);
    if (range === '1D' && data.from) values.push(data.from); // so the "previous close" line is always in view
    const low = Math.min(...values), high = Math.max(...values), right = w * 0.1, bottom = h * 0.1;
    return { w, h, low, high, right, bottom,
      x: i => i / (data.points.length - 1 || 1) * (w - right),
      y: v => 10 + (high - v) / (high - low || 1) * (h - bottom - 24) };
  }

  function drawChart() {
    const p = data.points;
    if (p.length < 2) return chart.replaceChildren(el('span', 'muted', 'No chart for this period yet'));
    const { w, h, low, high, right, bottom, x, y } = geometry();
    const line = p.map(([, v], i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    const grid = [0, 1, 2, 3].map(i => low + (high - low) * i / 3).map(v =>
      `<path class="grid" d="M0 ${y(v)}H${w - right}"/><text x="${w}" y="${y(v) + 5}" text-anchor="end">${money(v)}</text>`).join('');
    const dates = [0, 1, 2, 3].map(i => Math.round((p.length - 1) * i / 3)).map((n, i) =>
      `<text x="${x(n)}" y="${h - 4}" text-anchor="${['start', 'middle', 'middle', 'end'][i]}">${stamp(p[n][0], range === '5D' ? '1M' : range)}</text>`).join('');
    // Only numbers and dates go into this markup, never text from the internet.
    chart.innerHTML = `<svg width="${w}" height="${h}"><defs><linearGradient id="glow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      ${grid}${dates}<path fill="url(#glow)" d="${line}V${h - bottom}H0Z"/><path class="line" d="${line}"/>
      ${range === '1D' && data.from ? `<path class="previous" d="M0 ${y(data.from)}H${w - right}"/>` : ''}
      <g id="cursor" visibility="hidden"><path class="previous" d="M0 0V${h - bottom}"/><circle r="7"/></g></svg>`;
  }

  // Drag across the chart to read the price at any moment.
  function scrub(e) {
    if (!data || data.points.length < 2) return;
    const { w, right, x, y } = geometry(), last = data.points.length - 1;
    const i = Math.max(0, Math.min(last, Math.round((e.clientX - chart.getBoundingClientRect().left) / (w - right) * last)));
    const [t, v] = data.points[i];
    $('#cursor').setAttribute('visibility', 'visible');
    $('#cursor').setAttribute('transform', `translate(${x(i)})`);
    $('#cursor circle').setAttribute('cy', y(v));
    drawPrice(v, data.from, stamp(t, range));
  }
  function release() {
    if (!data) return;
    $('#cursor')?.setAttribute('visibility', 'hidden');
    drawPrice(data.price, data.from, note());
  }
  chart.addEventListener('pointerdown', scrub);
  chart.addEventListener('pointermove', scrub);
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) chart.addEventListener(type, release);

  async function load(next) {
    const mine = ++request;
    range = next;
    data = null;
    all('#ranges button').forEach(b => b.setAttribute('aria-pressed', b.textContent === range));
    chart.replaceChildren(el('span', 'muted', 'Loading chart…'));
    try {
      const d = await get(`stock?label=${encodeURIComponent(label)}&range=${range}`);
      if (mine !== request) return; // another stock or period was picked meanwhile
      data = d;
      $('#company').textContent = d.name;
      release();
      drawChart();
      fill('#stats', drawRange('Day range', d.low, d.high, d.price), drawRange('52-week range', d.yearLow, d.yearHigh, d.price));
    } catch (e) {
      if (mine === request) chart.replaceChildren(el('span', 'muted', 'The chart didn’t load. Tap a period to try again.'));
    }
  }

  async function loadNews(mine) {
    fill('#stories', el('span', 'muted', 'Loading news…'));
    let list = [];
    try { list = await get(`stocknews?label=${encodeURIComponent(mine)}`); } catch (e) { /* shown as no news */ }
    if (mine !== label) return;
    fill('#stories', ...(list.length ? list.map(n => story(n, n.publisher))
      : [el('span', 'muted', 'No recent news')]));
  }

  fill('#ranges', ...Object.keys(RANGES).map(r => { const b = el('button', '', r); b.onclick = () => load(r); return b; }));
  $('#close').onclick = () => { $('#detail').hidden = true; };

  window.openStock = (next, known = stocks.find(s => s.label === next)) => {
    label = next;
    $('#symbol').textContent = known?.label ?? label;
    $('#company').textContent = '';
    fill('#stats');
    fill('#quote');
    if (known?.price) drawPrice(known.price, known.price / (1 + known.day / 100), RANGES['1D']);
    $('#detail').hidden = false;
    $('#stories').scrollTop = 0;
    load('1D');
    loadNews(label);
  };
})();
