// Chooses a background and its colors. Used by Settings and the setup guide.
const picker = (() => {
  const KINDS = { canada: 'Provinces & territories', usa: 'States', europe: 'Europe', pop: 'Pop' };
  let kind = null, at = 0;
  // Previews are drawn as they scroll into view, one at a time, so the screen never freezes.
  const waiting = [];
  function work() {
    const canvas = waiting.shift();
    if (!canvas) return;
    if (canvas.isConnected) scene.preview(...canvas.job, canvas);
    if (waiting.length) setTimeout(work, 15);
  }
  const seen = new IntersectionObserver(list => {
    for (const { isIntersecting, target } of list) if (isIntersecting) { seen.unobserve(target); if (waiting.push(target) === 1) setTimeout(work, 15); }
  });
  function picture(id, scheme) {
    const canvas = el('canvas', '');
    canvas.job = [id, scheme];
    seen.observe(canvas);
    return canvas;
  }
  // The artist's color wheel, with a dot on each color in use.
  function wheel(id, scheme) {
    const canvas = Object.assign(el('canvas', 'wheel'), { width: 96, height: 96 }), c = canvas.getContext('2d');
    for (let a = 0; a < 360; a += 15) { c.strokeStyle = art.tone(a); c.lineWidth = 15; c.beginPath(); c.arc(48, 48, 34, (a - 98) * Math.PI / 180, (a - 81) * Math.PI / 180); c.stroke(); }
    const dots = [...new Set(art.palette(art.list[id].base, scheme, 'day').wheel)].map(a => [48 + 34 * Math.sin(a * Math.PI / 180), 48 - 34 * Math.cos(a * Math.PI / 180)]);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); dots.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.stroke();
    for (const [x, y] of dots) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
    return canvas;
  }
  function draw(host, now, choose) {
    const id = scene.pick(now), scheme = scene.schemeOf(id, now.scheme);
    kind ??= art.list[id].kind;
    const again = () => draw(host, now, choose);
    const tabs = el('div', 'pills', ...Object.entries(KINDS).map(([k, name]) => { const b = button('', () => { kind = k; at = 0; again(); }, name); b.setAttribute('aria-pressed', k === kind); return b; }));
    const names = Object.keys(art.list).filter(x => art.list[x].kind === kind).sort((a, b) => art.list[a].name.localeCompare(art.list[b].name));
    const grid = el('div', 'themes', ...names.map(x => {
      const b = button('theme', () => choose({ theme: x, scheme: '' }), picture(x, x === id ? scheme : ''), el('span', '', art.list[x].name));
      b.setAttribute('aria-pressed', x === id);
      return b;
    }));
    grid.onscroll = () => { at = grid.scrollTop; };
    const colors = el('div', 'schemes', ...Object.entries(art.SCHEMES).map(([s, { name }]) => {
      const p = art.palette(art.list[id].base, s, 'day');
      const b = button('', () => choose({ scheme: s }), wheel(id, s), el('div', '', el('div', '', name), el('div', 'swatches', ...[p.sky[1], p.near, p.a, p.b, p.c].map(color => { const i = el('i', ''); i.style.background = color; return i; }))));
      b.setAttribute('aria-pressed', s === scheme);
      return b;
    }));
    host.replaceChildren(tabs, grid, el('small', 'muted', `Colors for ${art.list[id].name}`), colors);
    grid.scrollTop = at;
  }
  return { draw, open() { kind = null; at = 0; } };
})();
