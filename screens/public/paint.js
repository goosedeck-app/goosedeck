// Color by Number. Each picture starts as an emoji: it's split into flat shapes, and each shape gets the number of its color.
const paint = (() => {
  const PICTURES = {
    Animals: '🐶 🐱 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐤 🦉 🐴 🦄 🐰 🐭 🐹 🐘 🦒 🦓 🦔 🦜 🐇 🐿️ 🐑 🦆',
    'Sea & bugs': '🐙 🦀 🐠 🐡 🐬 🐳 🦈 🐢 🐊 🦞 🐝 🐞 🦋 🐌 🐛 🐚',
    'Dinos & magic': '🦖 🦕 🐉 🐲 👻 🎃 🤖 👑 🏰 🔮 🧚 🧜‍♀️ 🧞 🧙 🦸',
    'Things that go': '🚗 🚌 🚒 🚓 🚑 🚜 🚂 🚀 🚁 ⛵ 🚲 ✈️ 🛸 🚢 🏎️ 🚚',
    Food: '🍎 🍌 🍉 🍓 🍍 🍇 🥕 🌽 🍕 🍔 🌮 🍩 🍪 🧁 🎂 🍦 🍭 🍿 🥑 🥞',
    Outdoors: '🌈 🌻 🌷 🌳 🍄 🌵 ⛄ 🌍 🌙 🔥 🏝️ 🌋 🍁 🌹',
    Fun: '🎈 🎁 🧸 🎸 🥁 ⚽ 🏀 🎨 🎄 🎪 🪁 🎠 🏆 🎹 🎭',
  };
  for (const [name, list] of Object.entries(PICTURES)) PICTURES[name] = list.split(' ');
  // By level: how many colors, how wide a shape should be (in picture pixels), and how small it may get to reach enough shapes.
  const LEVELS = [{ colors: 4, thin: 17, least: 8, enough: 6 }, { colors: 6, thin: 11, least: 6, enough: 10 }, { colors: 9, thin: 8, least: 5, enough: 15 }];
  const W = 560, INK = [24, 38, 62], PAPER = [205, 217, 231], HERE = [150, 178, 210];
  let host, group = 'Animals', pic = null, seat = '', shapes, color, done, ctx, wide;

  const key = p => `paint ${arcade.player} ${arcade.level} ${p}`;
  const recall = p => { try { return JSON.parse(localStorage[key(p)]); } catch (e) { return null; } };
  const remember = () => { try { localStorage[key(pic)] = JSON.stringify({ of: shapes.list.length, done: [...done] }); } catch (e) { /* not remembered */ } };
  const finished = p => { const r = recall(p); return Boolean(r && r.done.length === r.of); };

  function emoji(p) {
    const c = Object.assign(el('canvas', ''), { width: W, height: W }), g = c.getContext('2d', { willReadFrequently: true });
    g.font = `${W * 0.76}px "Noto Color Emoji", "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
    g.textAlign = 'center';
    const m = g.measureText(p);
    g.fillText(p, W / 2, W / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    return c;
  }

  // The few colors that describe the picture best. The first guesses are always the same, so a picture never changes.
  function choose(px, count, alike) {
    const sample = [];
    for (let i = 0; i < W * W; i += 7) if (px[i * 4 + 3] > 200) sample.push([px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]);
    const gap = (a, b) => 3 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 2 * (a[2] - b[2]) ** 2;
    const nearest = (c, from) => from.reduce((best, x, i) => { const d = gap(c, x); return d < best[1] ? [i, d] : best; }, [0, Infinity]);
    let mid = [sample[Math.floor(sample.length / 2)] ?? [0, 0, 0]];
    while (mid.length < count) mid.push(sample.reduce((far, c) => { const d = nearest(c, mid)[1]; return d > far[1] ? [c, d] : far; }, [mid[0], -1])[0]);
    for (let round = 0; round < 8; round++) {
      const sums = mid.map(() => [0, 0, 0, 0]);
      for (const c of sample) { const s = sums[nearest(c, mid)[0]]; s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; s[3]++; }
      mid = mid.map((m, i) => (sums[i][3] ? sums[i].slice(0, 3).map(v => v / sums[i][3]) : m));
    }
    const kept = []; // colors too alike to tell apart become one
    for (const m of mid) if (kept.every(k => gap(k, m) > alike)) kept.push(m);
    return { colors: kept.map(c => c.map(Math.round)), of: c => nearest(c, kept)[0] };
  }

  // Joins touching pixels of one color into shapes. Returns each pixel's shape (0 is outside), and each shape's color.
  function join(tone) {
    const id = new Int32Array(W * W), stack = new Int32Array(W * W), tones = [-1];
    for (let s = 0; s < W * W; s++) {
      if (id[s] || tone[s] < 0) continue;
      const n = tones.push(tone[s]) - 1;
      let top = 0;
      stack[top++] = s; id[s] = n;
      while (top) {
        const i = stack[--top], x = i % W;
        for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * W && !id[j] && tone[j] === tone[s]) { id[j] = n; stack[top++] = j; }
      }
    }
    return { id, tones };
  }
  // How far each pixel is from the edge of its shape, and each shape's roomiest spot, where its number goes.
  function depth({ id, tones }) {
    const far = new Float32Array(W * W), spot = tones.map(() => ({ r: 0, i: 0 }));
    const look = (i, j, step) => { far[i] = Math.min(far[i], id[j] === id[i] ? far[j] + step : 0.5); };
    far.fill(1e6);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!x || !y || x === W - 1 || y === W - 1) { far[i] = 0.5; continue; }
      look(i, i - 1, 1); look(i, i - W, 1); look(i, i - W - 1, 1.4); look(i, i - W + 1, 1.4);
    }
    for (let y = W - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) {
      const i = y * W + x;
      look(i, i + 1, 1); look(i, i + W, 1); look(i, i + W + 1, 1.4); look(i, i + W - 1, 1.4);
      if (id[i] && far[i] > spot[id[i]].r) spot[id[i]] = { r: far[i], i };
    }
    return spot;
  }

  // A plain picture gets more shades, then smaller shapes, until there's enough to color.
  function split(p, level) {
    const art = emoji(p), px = art.getContext('2d').getImageData(0, 0, W, W).data, want = LEVELS[level];
    let best;
    for (const [extra, alike, least] of [[0, 6000, want.least], [3, 2500, want.least], [6, 900, want.least], [6, 400, 5]]) {
      const made = shape(px, want, extra, alike, least);
      if (!best || made.list.length > best.list.length) best = made;
      if (best.list.length >= want.enough) break;
    }
    return { art, ...best };
  }
  function shape(px, want, extra, alike, least) {
    const tone = new Int8Array(W * W).fill(-1), { colors, of } = choose(px, want.colors + extra, alike);
    for (let i = 0; i < W * W; i++) if (px[i * 4 + 3] > 128) tone[i] = of([px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]);
    const first = join(tone), spot = depth(first), sizes = spot.slice(1).map(s => s.r).sort((a, b) => b - a);
    // Slivers, like blurry edges, are given to the shapes beside them. Thin dark lines, like a mouth, stay as ink.
    const thin = Math.max(least, Math.min(want.thin, sizes[want.enough - 1] ?? 0)), ink = new Uint8Array(W * W);
    const keep = first.tones.map((t, n) => n && spot[n].r >= thin);
    if (!keep.includes(true)) { const best = spot.reduce((b, s, n) => (s.r > spot[b].r ? n : b), 0); keep[best] = true; }
    const queue = new Int32Array(W * W);
    let head = 0, tail = 0;
    for (let i = 0; i < W * W; i++) {
      if (tone[i] < 0) continue;
      const c = colors[tone[i]];
      if (keep[first.id[i]]) queue[tail++] = i;
      else { if (c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1 < 75) ink[i] = 1; tone[i] = -2; }
    }
    while (head < tail) {
      const i = queue[head++], x = i % W;
      for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * W && tone[j] === -2) { tone[j] = tone[i]; queue[tail++] = j; }
    }
    for (let i = 0; i < W * W; i++) if (tone[i] === -2) tone[i] = -1; // a loose bit with nothing beside it
    const { id, tones } = join(tone), places = depth({ id: id.map((n, i) => (ink[i] ? 0 : n)), tones }); // numbers keep clear of the ink
    const used = [...new Set(tones.slice(1))].sort((a, b) => a - b);
    return { id, ink, colors: used.map(t => colors[t]), list: tones.slice(1).map((t, n) => ({ n: n + 1, color: used.indexOf(t), ...places[n + 1] })) };
  }

  const left = c => shapes.list.filter(s => s.color === c && !done.has(s.n)).length;
  function draw() {
    const image = ctx.createImageData(W, W), { data } = image, { id, ink, list, colors } = shapes;
    const tint = [null, ...list.map(s => (done.has(s.n) ? colors[s.color] : s.color === color ? HERE : PAPER))];
    for (let i = 0; i < W * W; i++) {
      const n = id[i], edge = n !== id[i + 1] || n !== id[i + W] || (i % W && n !== id[i - 1]);
      const c = edge || (ink[i] && n) ? INK : tint[n];
      if (c) { data[i * 4] = c[0]; data[i * 4 + 1] = c[1]; data[i * 4 + 2] = c[2]; data[i * 4 + 3] = 255; }
    }
    ctx.putImageData(image, 0, 0);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const s of list) {
      if (done.has(s.n)) continue;
      ctx.font = `500 ${Math.max(13, Math.min(34, s.r * 1.15))}px Roboto, sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = `rgb(${s.color === color ? HERE : PAPER})`;
      ctx.fillStyle = `rgb(${INK})`;
      ctx.strokeText(s.color + 1, s.i % W, Math.floor(s.i / W));
      ctx.fillText(s.color + 1, s.i % W, Math.floor(s.i / W));
    }
    stats({ Colored: `${done.size}/${list.length}` });
  }
  function side() {
    const over = done.size === shapes.list.length;
    wide.replaceChildren(...(over ? [el('h2', '', 'Beautiful!'), el('div', 'muted', 'You colored every shape.')] : [el('div', 'paints', ...shapes.colors.map((c, i) => {
      const n = left(i), b = button('', () => { color = i; draw(); side(); }, n ? String(i + 1) : '✓');
      b.style.background = `rgb(${c})`;
      b.style.color = c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1 > 140 ? '#14233C' : '#fff';
      b.setAttribute('aria-pressed', i === color);
      b.setAttribute('aria-label', n ? `Color ${i + 1}, ${n} left` : `Color ${i + 1}, done`);
      return b;
    }))]), button('soft', () => { pic = null; gallery(); }, over ? 'Pick another picture' : '‹ Pictures'));
  }
  function tap(e) {
    const box = ctx.canvas.getBoundingClientRect(), k = W / box.width, x = (e.clientX - box.left) * k, y = (e.clientY - box.top) * k;
    // Small shapes are hard to hit, so a near miss counts.
    let hit = null;
    for (let r = 0; r <= 24 && !hit; r += 4) for (let a = 0; a < 6.3 && !hit; a += r ? 0.5 : 7) {
      const s = shapes.list[shapes.id[Math.round(y + r * Math.sin(a)) * W + Math.round(x + r * Math.cos(a))] - 1];
      if (s && s.color === color && !done.has(s.n)) hit = s;
    }
    if (!hit) return;
    done.add(hit.n);
    remember();
    if (done.size === shapes.list.length) {
      const mine = pic;
      draw(); side();
      setTimeout(() => { if (pic === mine && arcade.active === 'paint' && done.size === shapes.list.length) reveal(); }, 700);
      return;
    }
    if (!left(color)) do color = (color + 1) % shapes.colors.length; while (!left(color));
    draw(); side();
  }
  function reveal() { ctx.clearRect(0, 0, W, W); ctx.drawImage(shapes.art, 0, 0); ctx.canvas.classList.add('finished'); }

  function begin(p) {
    pic = p;
    shapes = split(p, arcade.level);
    const old = recall(p);
    done = new Set(old?.of === shapes.list.length ? old.done : []);
    color = Math.max(0, shapes.colors.findIndex((_, i) => left(i)));
    show();
  }
  function show() {
    const canvas = Object.assign(el('canvas', 'picture'), { width: W, height: W, onclick: tap });
    ctx = canvas.getContext('2d');
    wide = el('div', 'side');
    host.replaceChildren(el('div', 'paint', canvas, wide));
    draw(); side();
    if (done.size === shapes.list.length) reveal();
  }
  function gallery() {
    const all = Object.values(PICTURES).flat();
    host.replaceChildren(el('div', 'gallery', el('div', 'pills', ...Object.keys(PICTURES).map(name => {
      const b = button('', () => { group = name; gallery(); }, name);
      b.setAttribute('aria-pressed', name === group);
      return b;
    })), el('div', 'pictures', ...PICTURES[group].map(p => button(finished(p) ? 'finished' : '', () => begin(p), p)))));
    stats({ Finished: `${all.filter(finished).length}/${all.length}` });
  }
  return {
    playing: false, score: 0, PICTURES, split,
    reset() {
      const now = `${arcade.player} ${arcade.level}`;
      if (pic && seat === now) { done.clear(); remember(); color = 0; } else pic = null;
      seat = now;
    },
    start(h) { host = h; if (pic) show(); else gallery(); },
    stop() {},
  };
})();
