// The Weather screen: your cities on the left, the chosen one in full on the right.
(() => {
  let cities = [], chosen = null;
  const local = c => new Date(Date.now() + c.offset * 1000).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
  const icon = (name, night) => svg(ICONS[night && name === 'sun' ? 'moon' : name]);
  const hour = h => new Date(`${h}Z`).toLocaleTimeString('en', { hour: 'numeric', timeZone: 'UTC' });
  const clock = t => new Date(`${t}Z`).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });

  function draw() {
    const c = cities.find(x => x.id === chosen) ?? cities[0];
    if (!c) return;
    chosen = c.id;
    fill('#cities', ...cities.map(x => {
      const b = button('city', () => { chosen = x.id; draw(); }, el('div', 'name', el('div', 'name', x.name), el('small', 'muted', `${x.region} · ${local(x)}`)), icon(x.icon, x.night), el('span', 'temp', `${x.temp}°`));
      b.setAttribute('aria-pressed', x === c);
      return b;
    }));
    const low = Math.min(...c.days.map(d => d.low)), high = Math.max(...c.days.map(d => d.high)), at = t => (t - low) / (high - low || 1) * 100;
    const fact = (name, value) => el('div', '', el('small', 'muted', name), el('div', '', value));
    fill('#forecast',
      el('header', '', el('div', 'name', el('h1', '', c.name), el('small', 'muted', `${c.region} · ${local(c)}`)),
        ...(c.home ? [] : [button('soft', () => change('removecity', { id: c.id }), 'Remove')])),
      el('div', 'today', icon(c.icon, c.night), el('span', 'big', `${c.temp}°`), el('div', 'say', el('div', '', c.text), el('small', 'muted', `Feels like ${c.feels}°`)),
        fact('Wind', c.wind), fact('Humidity', `${c.humidity}%`), fact('Sunrise', clock(c.sunrise)), fact('Sunset', clock(c.sunset))),
      el('div', 'card hours', ...c.hours.map((h, i) => el('div', '', el('small', 'muted', i ? hour(h.time) : 'Now'), icon(h.icon, h.night), el('div', '', `${h.temp}°`), el('small', 'wet', h.rain >= 20 ? `${h.rain}%` : '')))),
      el('div', 'card week', ...c.days.map((d, i) => {
        const bar = el('i', '');
        bar.style.left = `${at(d.low)}%`;
        bar.style.right = `${100 - at(d.high)}%`;
        return el('div', 'day', el('span', 'name', i ? d.name : 'Today'), icon(d.icon), el('small', 'wet', d.rain >= 20 ? `${d.rain}%` : ''), el('span', 'muted', `${d.low}°`), el('div', 'bar', bar), el('span', '', `${d.high}°`));
      })));
  }
  async function change(what, body) {
    try {
      cities = await send(what, body);
      if (what === 'addcity') chosen = body.id;
      draw();
    } catch (e) { fill('#cityfound', el('div', 'muted', e.message)); }
  }
  search('#citysearch', '#cityfound', '#cities', 'citysearch', p => [p.name, p.where], p => change('addcity', p));
  poll('cities', 15, list => { cities = list; draw(); }, '#cities');
  setInterval(() => { if (views[current] === 'weatherview') draw(); }, 60000); // the local times
  $('#weather').addEventListener('click', () => { chosen = cities[0]?.id; draw(); show('weatherview'); });
})();
