// Backgrounds that aren't places: ten graphic ideas, three variations each. The engine paints nothing behind these.
// The clock sits at x 30-530, y 30-290, so that corner stays dark and calm in every scene.
(() => {
  const TAU = Math.PI * 2, { sin, cos, PI, max, min, hypot, floor } = Math;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  // --- Shared shapes -----------------------------------------------------
  // A closed, smooth outline through the points, with no corner where it starts.
  function outline(c, pts) {
    const mid = i => { const a = pts[i % pts.length], b = pts[(i + 1) % pts.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    c.beginPath(); c.moveTo(...mid(0));
    for (let i = 1; i <= pts.length; i++) c.quadraticCurveTo(...pts[i % pts.length], ...mid(i));
    c.closePath();
  }
  const loop = (k, color, pts) => { k.c.fillStyle = color; outline(k.c, pts); k.c.fill(); };
  // Draws with the origin at x, y, turned and scaled.
  function at(k, x, y, turn, size, draw) { const { c } = k; c.save(); c.translate(x, y); c.rotate(turn); c.scale(size, size); draw(); c.restore(); }
  function clipped(k, path, draw) { const { c } = k; c.save(); path(); c.clip(); draw(); c.restore(); }
  const circle = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const pie = (k, color, x, y, r, from, to) => { const { c } = k; c.fillStyle = color; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, from, to); c.closePath(); c.fill(); };
  // Paper: a stack of faint copies makes a soft shadow, then the sheet itself. Cheaper than a real blur.
  function paper(k, color, path, dx = 0, dy = -5) {
    const { c, p } = k;
    c.fillStyle = k.alpha(p.ink, 0.1);
    for (let i = 5; i > 0; i--) { c.save(); c.translate(dx * i, dy * i); path(); c.fill(); c.restore(); }
    c.fillStyle = color; path(); c.fill();
  }
  function stars(k, n, high = 800) {
    const { p, rnd } = k;
    for (let i = 0; i < n; i++) k.disc(k.alpha(p.pale, rnd(0.25, 0.95).toFixed(2)), rnd(0, 1280), rnd(0, high), rnd(0.6, 2));
  }
  function sparkle(k, color, x, y, r) { const q = r * 0.13; k.poly(color, [x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q], [x - r, y], [x - q, y - q]); }

  // --- Nebula ------------------------------------------------------------
  function gas(k, color, pts, r, a) { for (const [x, y] of pts) k.glow(color, x + k.rnd(-40, 40), y + k.rnd(-40, 40), r * k.rnd(0.7, 1.2), a); }
  // A banded planet lit from the upper left. `ring` is how far the rings reach, as a multiple of the radius.
  function planet(k, x, y, r, colors, { tilt = -0.35, ring = 0, ringColors = [] } = {}) {
    const { c, p } = k;
    const rings = (from, to) => ringColors.forEach((color, i) => { const q = r * (ring - i * 0.17); k.ring(color, r * 0.13, 0, 0, q, q * 0.27, from, to); });
    at(k, x, y, tilt, 1, () => {
      if (ring) rings(PI, TAU);
      clipped(k, () => circle(c, 0, 0, r), () => {
        k.rect(colors[0], -r, -r, r * 2, r * 2);
        colors.slice(1).forEach((color, i, all) => { const v = -r * 0.62 + i * (r * 1.4 / all.length); k.disc(color, 0, v, r * 1.25, r * (0.09 + 0.05 * (i % 3))); });
        // The dark side: everything outside a circle nudged toward the light.
        c.rotate(-tilt);
        for (const [d, a] of [[0.22, 0.3], [0.42, 0.35]]) { c.fillStyle = k.alpha(p.ink, a); c.beginPath(); c.rect(-r * 2, -r * 2, r * 4, r * 4); c.arc(-r * d, -r * d, r * 1.08, 0, TAU, true); c.fill('evenodd'); }
      });
      if (ring) rings(0, PI);
    });
  }

  // --- Contours ----------------------------------------------------------
  // Fills bands of a height field, one color per level, with fine lines along some of the edges.
  const STEP = 10, COLS = 129, ROWS = 81;
  function contours(k, field, colors, lines) {
    const { c } = k, f = new Float32Array(COLS * ROWS);
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) f[j * COLS + i] = field(i * STEP, j * STEP);
    k.rect(colors[0], 0, 0, 1280, 800);
    for (let n = 1; n < colors.length; n++) {
      const edge = [];
      c.beginPath();
      for (let j = 0; j < ROWS - 1; j++) {
        let run = -1; // whole squares side by side become one rectangle
        const flush = i => { if (run >= 0) c.rect(run * STEP, j * STEP, (i - run) * STEP, STEP); run = -1; };
        for (let i = 0; i < COLS - 1; i++) {
          const o = j * COLS + i, v = [f[o] - n, f[o + 1] - n, f[o + COLS + 1] - n, f[o + COLS] - n], full = v.filter(q => q >= 0).length;
          if (full === 4) { if (run < 0) run = i; continue; }
          flush(i);
          if (!full) continue;
          const at = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], pts = [], cut = [];
          for (let q = 0; q < 4; q++) {
            const r = (q + 1) % 4;
            if (v[q] >= 0) pts.push([at[q][0] * STEP, at[q][1] * STEP]);
            if ((v[q] >= 0) !== (v[r] >= 0)) { const t = v[q] / (v[q] - v[r]), m = [(at[q][0] + (at[r][0] - at[q][0]) * t) * STEP, (at[q][1] + (at[r][1] - at[q][1]) * t) * STEP]; pts.push(m); cut.push(m); }
          }
          pts.forEach(([x, y], q) => (q ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
          for (let q = 0; q + 1 < cut.length; q += 2) edge.push([cut[q], cut[q + 1]]);
        }
        flush(COLS - 1);
      }
      c.fillStyle = colors[n]; c.fill();
      if (lines[n]) { c.beginPath(); for (const [a, b] of edge) { c.moveTo(...a); c.lineTo(...b); } c.strokeStyle = lines[n]; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); }
    }
  }
  // 1 behind the clock, fading to 0 around it.
  const clock = (x, y) => { const d = hypot(max(0, x - 500), max(0, y - 270)); return d > 130 ? 0 : (1 - d / 130) ** 2 * (1 + 2 * d / 130); };

  // --- Reef --------------------------------------------------------------
  const goldOf = k => k.mix(k.p.c, k.p.b, 0.38); // the third color alone is murky under water
  function sea(k) {
    const { p, c, rnd } = k;
    k.wash(0, 800, p.sky[0], p.sky[1], k.mix(p.sky[1], p.sky[2], 0.6), p.water);
    for (const [x, w] of [[600, 60], [740, 110], [930, 70], [1080, 130]]) { const g = c.createLinearGradient(0, 0, 0, 620); g.addColorStop(0, k.alpha(p.pale, 0.2)); g.addColorStop(1, k.alpha(p.pale, 0)); k.poly(g, [x, 0], [x + w, 0], [x + w * 1.6 - 170, 620], [x - 230, 620]); }
    for (let i = 0; i < 26; i++) { const x = rnd(550, 1270), y = rnd(20, 560), r = rnd(3, 10); k.ring(k.alpha(p.pale, 0.55), 2, x, y, r); }
  }
  function branch(k, color, x, y, h, a = -PI / 2, w = h * 0.13) {
    const u = x + cos(a) * h, v = y + sin(a) * h;
    k.line(color, w, [x, y], [u, v]);
    if (h > 22) for (const d of [-0.5, 0.42]) branch(k, color, u, v, h * k.rnd(0.68, 0.8), a + d + k.rnd(-0.12, 0.12), w * 0.76);
  }
  function brain(k, color, x, y, r) {
    k.dome(color, x, y, r, r * 0.8);
    clipped(k, () => { k.c.beginPath(); k.c.ellipse(x, y, r, r * 0.8, 0, PI, 0); }, () => { for (let i = 1; i < 6; i++) k.curve(k.dark(color, 0.32), r * 0.06, ...range(15, n => { const a = PI + n / 14 * PI, q = r * i / 5.6 + (n % 2 ? r * 0.05 : -r * 0.05); return [x + cos(a) * q, y + sin(a) * q * 0.8]; })); });
  }
  function tubes(k, color, x, y, h) { for (const [dx, s, w] of [[-0.3, 0.62, 0.2], [0.32, 0.74, 0.21], [0, 1, 0.24]]) { const u = x + dx * h, q = w * h; k.rect(color, u - q / 2, y - h * s, q, h * s + 10); k.rect(k.dark(color, 0.3), u + q * 0.18, y - h * s, q * 0.32, h * s + 10); k.disc(k.light(color, 0.45), u, y - h * s, q * 0.62, q * 0.24); k.disc(k.p.ink, u, y - h * s, q * 0.4, q * 0.13); } }
  function fan(k, color, x, y, r) { k.line(color, r * 0.08, [x, y], [x, y - r * 0.3]); for (let i = 0; i < 13; i++) { const a = PI * (1.12 + i / 12 * 0.76); k.line(color, r * 0.05, [x, y - r * 0.2], [x + cos(a) * r, y - r * 0.2 + sin(a) * r]); } for (const q of [0.4, 0.6, 0.8, 1]) k.ring(color, r * 0.04, x, y - r * 0.2, r * q, r * q, PI * 1.12, PI * 1.88); }
  function weed(k, color, x, y, h) { for (const [d, s] of [[-26, 0.7], [0, 1], [26, 0.82]]) k.curve(color, 13, ...range(8, i => [x + d + sin(i * 1.5 + d) * 15, y - h * s * i / 7])); }
  function bed(k) {
    const { p } = k, gold = goldOf(k);
    k.land(p.mid, [[0, 600], [180, 560], [420, 640], [700, 610], [960, 560], [1280, 500]], true);
    fan(k, k.dark(p.a, 0.25), 1010, 610, 190); weed(k, k.dark(gold, 0.3), 450, 690, 190); weed(k, k.dark(gold, 0.3), 1210, 600, 290); fan(k, k.dark(p.b, 0.25), 210, 640, 160);
    k.land(k.dark(p.near, 0.2), [[0, 660], [240, 690], [520, 720], [800, 690], [1060, 660], [1280, 620]], true);
    branch(k, p.b, 92, 730, 82); tubes(k, gold, 330, 722, 150); brain(k, p.a, 560, 745, 98); branch(k, p.a, 780, 730, 76); tubes(k, p.b, 960, 720, 170); brain(k, gold, 1180, 730, 118);
    k.land(k.mix(p.pale, gold, 0.35), [[0, 742], [300, 764], [620, 738], [940, 768], [1280, 734]], true);
  }
  function angelfish(k, x, y, s, [body, stripe, fin], flip = 1) {
    const { c, p } = k;
    c.save(); c.translate(x, y); c.scale(s * flip, s);
    loop(k, fin, [[-30, -40], [10, -84], [70, -128], [112, -138], [84, -70], [60, -10]]);
    loop(k, fin, [[-30, 40], [10, 84], [70, 128], [112, 138], [84, 70], [60, 10]]);
    loop(k, fin, [[60, 0], [96, -22], [138, -54], [150, -46], [126, 0], [150, 46], [138, 54], [96, 22]]);
    const shape = () => outline(c, [[-116, 4], [-96, -12], [-50, -70], [20, -88], [74, -34], [92, 0], [74, 34], [20, 88], [-50, 70], [-96, 16]]);
    c.fillStyle = body; shape(); c.fill();
    clipped(k, shape, () => { for (const [u, w] of [[-62, 20], [-8, 26], [46, 20]]) k.curve(stripe, w, [u + 8, -110], [u - 10, 0], [u + 8, 110]); });
    k.disc(p.pale, -76, -12, 12); k.disc(p.ink, -78, -12, 6.5);
    loop(k, fin, [[-22, 10], [14, 4], [34, 26], [8, 34]]);
    c.restore();
  }
  function jelly(k, color, x, y, r) {
    const { c, p } = k;
    k.glow(color, x, y, r * 2.1, 0.4);
    for (let i = 0; i < 7; i++) { const u = x + (i - 3) * r * 0.25; k.curve(i % 2 ? k.light(color, 0.5) : color, r * (i % 2 ? 0.09 : 0.05), ...range(10, n => [u + sin(n * 1.1 + i) * r * 0.13 * (1 + n / 9), y + n * r * (i % 2 ? 0.2 : 0.29)])); }
    c.fillStyle = color; c.beginPath(); c.moveTo(x - r, y + r * 0.12); c.bezierCurveTo(x - r, y - r * 1.15, x + r, y - r * 1.15, x + r, y + r * 0.12);
    for (let i = 0; i < 6; i++) c.quadraticCurveTo(x + r - (i + 0.5) * r / 3, y + r * 0.34, x + r - (i + 1) * r / 3, y + r * 0.12);
    c.fill();
    k.ring(k.light(color, 0.65), r * 0.08, x, y + r * 0.02, r * 0.72, r * 0.66, PI * 1.12, PI * 1.5);
    for (const [dx, dy, q] of [[0.1, -0.45, 0.1], [0.42, -0.3, 0.08], [0.3, -0.06, 0.1], [-0.15, -0.16, 0.08], [0.62, -0.02, 0.06]]) k.disc(k.dark(color, 0.35), x + dx * r, y + dy * r, q * r);
  }

  // --- Retro Sun ---------------------------------------------------------
  // The sun in slats: thin gaps near the middle, wide ones at the bottom.
  function slatSun(k, x, y, r) {
    const { c, p } = k, g = c.createLinearGradient(0, y - r, 0, y + r);
    k.glow(p.a, x, y, r * 1.9, 0.5);
    g.addColorStop(0, p.glow); g.addColorStop(0.35, p.a); g.addColorStop(0.7, p.b); g.addColorStop(1, p.c);
    clipped(k, () => circle(c, x, y, r), () => { k.rect(g, x - r, y - r, r * 2, r); for (let i = 0; i < 8; i++) k.rect(g, x - r, y - 1 + i * r / 7, r * 2, r / 7 - 2 - i * 1.7); });
  }
  function grid(k, y, vx, color) {
    const { p } = k;
    k.wash(y, 800, k.dark(p.sky[0], 0.3), k.dark(p.sky[0], 0.8));
    for (let i = -34; i <= 34; i++) k.line(color, 2.4, [vx + i * 9, y], [vx + i * 118, 800]);
    for (let i = 0; i < 14; i++) k.rect(color, 0, y + (800 - y) * (i / 13) ** 2.1, 1280, 1.5 + i * 0.22);
    k.glow(p.a, vx, y, 420, 0.25); k.rect(p.pale, 0, y - 2, 1280, 4);
  }
  function neonPalm(k, x, base, h, lean, leaf, trunk) {
    const tx = x + h * lean, ty = base - h, { p } = k;
    k.curve(trunk, h * 0.04, [x, base], [x + h * lean * 0.15, base - h * 0.5], [tx, ty]);
    for (const a of [-3.3, -2.75, -2.1, -1.1, -0.45, 0.1]) {
      const u = cos(a), v = sin(a), tip = [tx + u * h * 0.36, ty + v * h * 0.2 + h * 0.13], top = [tx + u * h * 0.2, ty + v * h * 0.2 - h * 0.05];
      k.c.fillStyle = leaf; k.c.beginPath(); k.c.moveTo(tx, ty); k.c.quadraticCurveTo(...top, ...tip); k.c.quadraticCurveTo(top[0] - u * h * 0.02, top[1] + h * 0.09, tx, ty + h * 0.03); k.c.fill();
    }
    k.disc(p.ink, tx, ty + h * 0.01, h * 0.025);
  }

  // --- Balloons ----------------------------------------------------------
  function balloon(k, x, y, r, [one, two, trim]) {
    const { c, p } = k;
    const shape = () => { c.beginPath(); c.moveTo(x - r * 0.24, y + r * 1.36); c.bezierCurveTo(x - r * 0.5, y + r * 0.95, x - r, y + r * 0.6, x - r, y); c.arc(x, y, r, PI, 0); c.bezierCurveTo(x + r, y + r * 0.6, x + r * 0.5, y + r * 0.95, x + r * 0.24, y + r * 1.36); c.closePath(); };
    for (const d of [-0.2, 0.2]) k.line(p.pale, max(1.5, r * 0.018), [x + d * r, y + r * 1.34], [x + d * r * 0.7, y + r * 1.72]);
    c.fillStyle = one; shape(); c.fill();
    clipped(k, shape, () => {
      [1, 0.72, 0.42, 0.14].forEach((w, i) => { c.fillStyle = i % 2 ? two : one; c.beginPath(); c.moveTo(x, y - r); c.bezierCurveTo(x - r * w * 1.36, y - r * 0.95, x - r * w * 1.3, y + r * 0.5, x - r * w * 0.24, y + r * 1.4); c.lineTo(x + r * w * 0.24, y + r * 1.4); c.bezierCurveTo(x + r * w * 1.3, y + r * 0.5, x + r * w * 1.36, y - r * 0.95, x, y - r); c.fill(); });
      const band = q => range(9, i => [x - r * 1.1 + i * r * 0.275, y + r * q + sin(i / 8 * PI) * r * 0.16]);
      k.curve(trim, r * 0.19, ...band(0.12)); k.curve(p.pale, r * 0.035, ...band(-0.03)); k.curve(p.pale, r * 0.035, ...band(0.27));
      c.fillStyle = k.alpha(p.ink, 0.24); c.beginPath(); c.rect(x - r * 2, y - r * 2, r * 4, r * 4); c.ellipse(x - r * 0.34, y, r * 1.12, r * 1.9, 0, 0, TAU, true); c.fill('evenodd');
    });
    k.rect(k.dark(trim, 0.2), x - r * 0.24, y + r * 1.32, r * 0.48, r * 0.09, r * 0.03);
    if (k.lit) k.glow(p.glow, x, y + r * 1.3, r * 0.7, 0.6);
    k.rect(k.dark(p.b, 0.45), x - r * 0.17, y + r * 1.7, r * 0.34, r * 0.27, r * 0.05); k.rect(p.pale, x - r * 0.19, y + r * 1.68, r * 0.38, r * 0.06, r * 0.03);
  }
  // A bank of cloud with a flat, solid body down to the bottom.
  function bank(k, color, y, r, shift = 0) { for (let x = -60 + shift, i = 0; x < 1400; x += r * 1.15, i++) { const q = r * (0.75 + 0.45 * sin(i * 2.4 + shift)); k.disc(color, x, y + r * 0.5, r * 0.95, q); } k.rect(color, 0, y + r * 0.5, 1280, 800 - y); }
  function puff(k, x, y, s) { for (const [color, d] of [[k.mix(k.p.pale, k.p.sky[2], 0.45), 0.16], [k.p.pale, 0]]) { k.rect(color, x - s * 1.7, y - s * 0.42 + d * s, s * 3.4, s * 0.6, s * 0.3); k.disc(color, x - s * 0.55, y - s * 0.4 + d * s, s * 0.62); k.disc(color, x + s * 0.45, y - s * 0.3 + d * s, s * 0.48); } }

  // --- Big Blooms --------------------------------------------------------
  function petals(k, color, x, y, r, n, w, turn = 0, from = 0.12) {
    const { c } = k;
    for (let i = 0; i < n; i++) at(k, x, y, turn + i / n * TAU, 1, () => {
      c.fillStyle = color; c.beginPath(); c.moveTo(r * from, 0); c.bezierCurveTo(r * 0.45, -r * w, r * 0.98, -r * w, r, 0); c.bezierCurveTo(r * 0.98, r * w, r * 0.45, r * w, r * from, 0); c.fill();
      k.line(k.dark(color, 0.22), r * 0.018, [r * 0.3, 0], [r * 0.78, 0]);
    });
  }
  function daisy(k, x, y, r, [under, over, eye], turn = 0) {
    const { p } = k;
    petals(k, under, x, y, r, 12, 0.24, turn + PI / 12); petals(k, over, x, y, r * 0.86, 12, 0.21, turn);
    k.disc(k.dark(eye, 0.45), x, y, r * 0.31); k.disc(eye, x, y, r * 0.27);
    for (let i = 0; i < 40; i++) { const q = r * 0.036 * i ** 0.5 * 1.08, a = i * 2.4; k.disc(i % 3 ? k.dark(eye, 0.5) : p.pale, x + cos(a) * q, y + sin(a) * q, r * 0.013); }
  }
  function leaf(k, color, x, y, len, turn) {
    at(k, x, y, turn, len, () => {
      const { c } = k; c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(0.3, -0.3, 0.75, -0.24, 1, 0); c.bezierCurveTo(0.75, 0.24, 0.3, 0.3, 0, 0); c.fill();
      c.fillStyle = k.dark(color, 0.28); c.beginPath(); c.moveTo(0, 0); c.lineTo(1, 0); c.bezierCurveTo(0.75, 0.24, 0.3, 0.3, 0, 0); c.fill();
      for (let i = 1; i < 6; i++) for (const s of [-1, 1]) k.line(k.light(color, 0.22), 0.009, [i * 0.15, 0], [i * 0.15 + 0.1, s * 0.13]);
    });
  }
  function tulip(k, x, top, h, base, color, bend = 0) {
    const { c, p } = k, w = h * 0.42, y = top + h, stem = k.mix(p.far, p.mid, 0.3);
    k.curve(stem, h * 0.075, [x, y - 8], [x + bend, (y + base) / 2], [x + bend * 0.6, base]);
    leaf(k, stem, x + bend * 0.7, min(base, y + h * 1.9), h * 1.5, -PI / 2 - 0.42); leaf(k, k.dark(stem, 0.15), x + bend * 0.7, min(base, y + h * 2.1), h * 1.4, -PI / 2 + 0.45);
    const petal = (tone, dx, half, lift) => { c.fillStyle = tone; c.beginPath(); c.moveTo(x + dx, top + lift); c.bezierCurveTo(x + dx + half * 1.3, top + h * 0.35, x + half * 1.1 + dx * 0.4, y, x, y); c.bezierCurveTo(x - half * 1.1 + dx * 0.4, y, x + dx - half * 1.3, top + h * 0.35, x + dx, top + lift); c.fill(); };
    petal(k.dark(color, 0.35), -w * 0.3, w * 0.6, h * 0.1); petal(k.dark(color, 0.35), w * 0.3, w * 0.6, h * 0.1);
    petal(k.dark(color, 0.12), -w * 0.66, w * 0.62, 0); petal(k.dark(color, 0.22), w * 0.66, w * 0.62, 0); petal(color, 0, w * 0.72, h * 0.12);
    k.curve(k.light(color, 0.5), h * 0.025, [x - w * 0.22, y - h * 0.2], [x - w * 0.3, y - h * 0.45], [x - w * 0.12, y - h * 0.68]);
  }
  function dahlia(k, x, y, r, colors) { colors.forEach((color, i) => petals(k, color, x, y, r * (1 - i / colors.length * 0.88), 18 - (i > 4 ? 6 : 0), 0.17 + i * 0.012, i * PI / 18, 0.1)); k.disc(k.p.ink, x, y, r * 0.06); k.disc(k.p.pale, x, y, r * 0.035); }

  // --- Confetti Pop ------------------------------------------------------
  // Everything gets the hard, offset shadow of 1980s prints.
  const squiggle = (n, w, h) => range(n * 8 + 1, i => [i / 8 * w - n * w / 2, sin(i / 8 * TAU) * h]);
  function wiggle(k, color, x, y, turn, { n = 4, w = 60, h = 26, thick = 20 } = {}) { const { p } = k; at(k, x, y, turn, 1, () => { k.c.save(); k.c.translate(9, 9); k.curve(p.ink, thick, ...squiggle(n, w, h)); k.c.restore(); k.curve(color, thick, ...squiggle(n, w, h)); }); }
  function zigzag(k, color, x, y, turn, n = 6, w = 36, h = 24, thick = 13) { at(k, x, y, turn, 1, () => { const pts = range(n + 1, i => [i * w - n * w / 2, i % 2 ? -h : h]); k.line(k.p.ink, thick, ...pts.map(([u, v]) => [u + 8, v + 8])); k.line(color, thick, ...pts); }); }
  function dots(k, color, x, y, cols, rows, gap = 24, r = 5.5) { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) k.disc(color, x + i * gap + (j % 2) * gap / 2, y + j * gap * 0.87, r); }
  function triangle(k, color, x, y, r, turn, solid) { const pts = range(3, i => [x + cos(turn + i * TAU / 3) * r, y + sin(turn + i * TAU / 3) * r]), shade = pts.map(([u, v]) => [u + 10, v + 10]); if (solid) { k.poly(k.p.ink, ...shade); k.poly(color, ...pts); } else { k.line(k.p.ink, 15, ...shade, shade[0]); k.line(color, 15, ...pts, pts[0]); } }
  function ball(k, color, stripe, x, y, r, turn = 0.6) { k.disc(k.p.ink, x + 12, y + 12, r); k.disc(color, x, y, r); clipped(k, () => circle(k.c, x, y, r), () => at(k, x, y, turn, 1, () => { for (let v = -r; v < r; v += r * 0.36) k.rect(stripe, -r, v, r * 2, r * 0.15); })); }
  function half(k, color, x, y, r, turn) { pie(k, k.p.ink, x + 10, y + 10, r, turn, turn + PI); pie(k, color, x, y, r, turn, turn + PI); }
  // Small bits everywhere but behind the clock.
  function confetti(k, n) {
    const { p, rnd } = k, colors = [p.a, p.b, p.c, p.pale];
    for (let i = 0; i < n; i++) { const x = rnd(0, 1280), y = rnd(0, 800), color = colors[i % 4]; if (x < 560 && y < 320) continue; if (i % 3) at(k, x, y, rnd(0, 6), 1, () => k.rect(color, -13, -3.5, 26, 7, 3.5)); else k.disc(color, x, y, 6); }
  }

  // --- Aurora ------------------------------------------------------------
  // Light hanging from a wandering line: `foot(t)` gives [x, y, height]. Dim over the clock.
  function curtain(k, low, high, foot, strength = 0.8, n = 150) {
    const { c } = k;
    for (let i = 0; i < n; i++) {
      const [x, y, h] = foot(i / n), [u] = foot((i + 1) / n), tall = h * (0.72 + 0.28 * sin(i * 0.9) * sin(i * 0.37 + 1)), a = strength * (1 - 0.86 * clock(x, y - tall * 0.4)) * (0.72 + 0.28 * sin(i * 1.7)), g = c.createLinearGradient(0, y, 0, y - tall);
      g.addColorStop(0, k.alpha(low, 0)); g.addColorStop(0.06, k.alpha(k.light(low, 0.35), a.toFixed(3))); g.addColorStop(0.35, k.alpha(low, (a * 0.7).toFixed(3))); g.addColorStop(0.7, k.alpha(high, (a * 0.4).toFixed(3))); g.addColorStop(1, k.alpha(high, 0));
      k.rect(g, min(x, u) - 0.4, y - tall, Math.abs(u - x) + 0.8, tall);
    }
  }
  const nightSky = k => { const { p } = k; k.wash(0, 800, k.dark(p.sky[0], 0.35), p.sky[0], p.sky[1], p.sky[1]); stars(k, 130, 480); };

  // --- Bauhaus -----------------------------------------------------------
  function tile(k, kind, x, y, s, [bg, one, two]) {
    k.rect(bg, x, y, s, s);
    if (kind === 0) pie(k, one, x, y, s, 0, PI / 2);
    if (kind === 1) { k.disc(one, x + s / 2, y + s / 2, s * 0.4); k.disc(two, x + s / 2, y + s / 2, s * 0.17); }
    if (kind === 2) k.poly(one, [x, y + s], [x + s, y + s], [x + s, y]);
    if (kind === 3) for (let i = 0; i < 4; i++) k.rect(one, x, y + i * s / 4, s, s / 8);
    if (kind === 4) { pie(k, one, x + s / 2, y, s / 2, 0, PI); pie(k, two, x + s / 2, y + s, s / 2, PI, TAU); }
    if (kind === 5) { pie(k, one, x + s, y + s, s, PI, PI * 1.5); pie(k, bg, x + s, y + s, s * 0.66, PI, PI * 1.5); pie(k, two, x + s, y + s, s * 0.36, PI, PI * 1.5); }
    if (kind === 6) { k.rect(one, x, y, s / 2, s / 2); k.rect(two, x + s / 2, y + s / 2, s / 2, s / 2); }
    if (kind === 7) { pie(k, one, x, y + s / 2, s / 2, -PI / 2, PI / 2); pie(k, two, x + s / 2, y + s / 2, s / 2, -PI / 2, PI / 2); }
  }

  art.add('pop', {
    nebula: { name: 'Nebula', base: 265, scheme: 'complementary', scenes: [
      { name: 'Ringed giant', draw(k) {
        const { p, c } = k;
        k.wash(0, 800, k.dark(p.sky[0], 0.45), p.sky[0], p.sky[1], p.sky[0]);
        gas(k, p.c, range(13, i => [560 + i * 62, 640 - i * 48]), 210, 0.34); gas(k, p.b, range(8, i => [720 + i * 70, 560 - i * 52]), 120, 0.26); gas(k, p.a, range(5, i => [900 + i * 70, 400 - i * 60]), 90, 0.4);
        stars(k, 260); [[1010, 90, 26], [590, 440, 20], [1190, 300, 18], [560, 52, 13], [300, 420, 16]].forEach(([x, y, r]) => sparkle(k, p.pale, x, y, r));
        planet(k, 705, 185, 104, [p.a, p.b, k.light(p.a, 0.45), p.b, k.dark(p.b, 0.2), k.light(p.a, 0.3)], { ring: 1.78, ringColors: [p.pale, p.c, k.light(p.c, 0.45)] });
        planet(k, 880, 70, 22, [p.pale, p.c]);
        // The near world's edge.
        k.glow(p.c, 460, 780, 620, 0.35); k.disc(k.light(p.c, 0.35), 420, 1640, 1010); k.disc(p.c, 420, 1650, 1010); k.disc(k.dark(p.c, 0.4), 400, 1672, 1010);
        for (const [x, y, r] of [[180, 740, 52], [420, 712, 34], [610, 752, 62], [830, 776, 30], [330, 790, 26]]) { k.disc(k.dark(p.c, 0.62), x, y, r, r * 0.36); k.ring(p.c, 4, x, y + 3, r, r * 0.36, 0.2, PI - 0.2); }
      } },
      { name: 'Spiral galaxy', draw(k) {
        const { p, rnd } = k;
        k.wash(0, 800, k.dark(p.sky[0], 0.5), p.sky[0], k.dark(p.sky[0], 0.3)); stars(k, 220);
        at(k, 800, 270, -0.42, 1, () => {
          k.c.scale(1, 0.56);
          k.glow(p.c, 0, 0, 440, 0.6);
          for (const [arm, color] of [[0, p.a], [PI, p.a], [PI / 2, p.c], [PI * 1.5, p.c]]) for (let i = 0; i < 190; i++) {
            const t = i / 190, r = 26 + 330 * t, a = arm + t * 5.2, s = 26 * t + 6;
            k.disc(k.alpha(i % 4 ? color : p.pale, (0.95 - t * 0.55).toFixed(2)), cos(a) * r + rnd(-s, s), sin(a) * r + rnd(-s, s), rnd(2, 11) * (1.1 - t * 0.6));
          }
          k.glow(p.glow, 0, 0, 170, 1); k.disc(p.pale, 0, 0, 34);
        });
        planet(k, 150, 700, 190, [p.b, p.a, k.dark(p.b, 0.15), p.a, k.light(p.a, 0.4), p.b], { tilt: 0.3 });
        planet(k, 1130, 660, 62, [p.c, p.pale, p.c, k.light(p.c, 0.4)], { ring: 1.8, ringColors: [p.a, p.b], tilt: 0.4 });
        sparkle(k, p.pale, 470, 480, 24); sparkle(k, p.pale, 1190, 80, 20); sparkle(k, p.a, 700, 610, 18);
      } },
      { name: 'Giant rising', draw(k) {
        const { p, rnd } = k;
        k.wash(0, 800, k.dark(p.sky[0], 0.4), p.sky[0], p.sky[2], p.c); stars(k, 200, 520);
        k.glow(p.a, 860, 330, 520, 0.4);
        planet(k, 900, 360, 345, [p.a, k.light(p.a, 0.3), p.b, k.light(p.a, 0.5), p.a, k.dark(p.b, 0.15), k.light(p.a, 0.25), p.b], { tilt: -0.25 });
        planet(k, 640, 96, 40, [p.pale, p.c, p.pale]); planet(k, 330, 440, 44, [p.c, k.light(p.c, 0.4), p.c], { ring: 1.8, ringColors: [p.pale, p.a] });
        // Wind-carved spires.
        k.land(k.dark(p.c, 0.25), [[0, 560], [90, 540], [120, 600], [240, 640], [420, 600], [520, 630], [700, 590], [900, 640], [1080, 560], [1130, 440], [1160, 430], [1190, 560], [1280, 540]]);
        k.land(k.dark(p.c, 0.6), [[0, 640], [70, 610], [96, 470], [120, 462], [150, 620], [300, 690], [560, 660], [760, 700], [960, 650], [1010, 560], [1036, 556], [1064, 660], [1280, 640]]);
        k.land(p.ink, [[0, 730], [200, 740], [460, 720], [700, 752], [980, 720], [1280, 744]], true);
      } },
    ] },

    waves: { name: 'Paper Waves', base: 210, scheme: 'complementary', scenes: [
      { name: 'Paper sea', draw(k) {
        const { p, c } = k;
        k.wash(0, 800, p.sky[0], p.sky[1], p.sky[1]);
        [[150, k.dark(p.b, 0.15)], [112, p.b], [74, p.a], [38, p.pale]].forEach(([r, color]) => paper(k, color, () => circle(c, 700, 200, r), 1, 3));
        [p.sky[2], p.far, p.pale, p.a, p.b, p.water, p.sky[0], p.ink].forEach((color, i) => paper(k, color, () => {
          const y = 350 + i * 57, w = 240 - i * 9;
          c.beginPath(); c.moveTo(0, 820);
          for (let x = 0; x <= 1290; x += 10) c.lineTo(x, y + sin((x + i * 137) / w * PI) * (30 + i * 2) + sin((x - i * 60) / 410) * 26);
          c.lineTo(1290, 820); c.closePath();
        }));
      } },
      { name: 'Paper tunnel', draw(k) {
        const { p, c } = k, tones = [k.dark(p.sky[0], 0.3), p.sky[0], k.mix(p.sky[0], p.sky[1], 0.5), p.water, p.c, p.b, p.a, p.pale];
        k.rect(k.dark(p.sky[0], 0.5), 0, 0, 1280, 800);
        // Each sheet has a hole; its shadow falls inside, on the next sheet down.
        const hole = (i, s = 0) => range(18, n => { const t = n / 18 * TAU, wob = 1 + 0.13 * sin(t * 3 + i * 0.55) + 0.07 * sin(t * 5 - i * 0.8), r = [1080, 860, 650, 520, 425, 335, 244, 146][i] - s; return [[900, 900, 920, 945, 915, 870, 805, 738][i] + cos(t) * r * wob * 0.94, [520, 540, 550, 540, 485, 410, 315, 216][i] + sin(t) * r * wob]; });
        tones.forEach((color, i) => { loop(k, color, hole(i)); if (i < 7) for (let s = 1; s < 6; s++) { c.fillStyle = k.alpha(p.ink, 0.085); outline(c, hole(i)); const pts = hole(i, s * 6).map(([x, y]) => [x + s * 1.5, y + s * 3]); const m = q => [(pts[q % 18][0] + pts[(q + 1) % 18][0]) / 2, (pts[q % 18][1] + pts[(q + 1) % 18][1]) / 2]; c.moveTo(...m(0)); for (let q = 1; q <= 18; q++) c.quadraticCurveTo(...pts[q % 18], ...m(q)); c.fill('evenodd'); } });
        [[p.c, 330], [p.b, 250], [p.a, 165], [p.pale, 85]].forEach(([color, r], i) => paper(k, color, () => outline(c, range(14, n => { const t = n / 14 * TAU, q = r * (1 + 0.12 * sin(t * 3 + i)); return [60 + cos(t) * q * 1.15, 850 + sin(t) * q]; })), 1, -4));
      } },
      { name: 'Breaking wave', draw(k) {
        const { p, c } = k;
        k.wash(0, 800, p.sky[0], p.sky[1], p.sky[1]);
        paper(k, p.a, () => circle(c, 330, 470, 105), 1, 3); paper(k, p.pale, () => circle(c, 330, 470, 66), 1, 3);
        paper(k, p.far, () => { c.beginPath(); c.moveTo(0, 820); for (let x = 0; x <= 1290; x += 10) c.lineTo(x, 520 + sin(x / 90) * 20); c.lineTo(1290, 820); c.closePath(); });
        // One big curl, repeated smaller inside itself.
        const curl = [[1400, 300], [1180, 190], [1000, 70], [840, 26], [690, 50], [590, 130], [556, 232], [586, 262], [640, 196], [730, 172], [796, 226], [806, 330], [740, 450], [600, 560], [400, 640], [180, 640], [-120, 600], [-120, 1000], [1400, 1000]];
        [p.pale, p.b, p.a, p.pale, p.water, p.c, p.sky[0]].forEach((color, i) => paper(k, color, () => outline(c, curl.map(([x, y], n) => { const inner = n > 5 && n < 16; return [x + i * (inner ? 32 : 30), y + i * (n < 6 ? 38 : inner ? 23 : 30)]; })), -2, -4));
        for (const [x, y, r] of [[556, 300, 11], [596, 330, 7], [530, 340, 6], [640, 262, 9], [700, 232, 6]]) k.disc(p.pale, x, y, r);
        paper(k, p.ink, () => { c.beginPath(); c.moveTo(0, 820); for (let x = 0; x <= 1290; x += 10) c.lineTo(x, 756 + sin(x / 74) * 16); c.lineTo(1290, 820); c.closePath(); });
      } },
    ] },

    aurora: { name: 'Aurora', base: 190, scheme: 'analogous', scenes: [
      { name: 'Over the peaks', draw(k) {
        const { p } = k, lights = () => { curtain(k, p.c, p.c, t => [t * 1400 - 60, 330 + sin(t * 7) * 60, 330], 0.6); curtain(k, p.a, p.c, t => [t * 1400 - 60, 390 + sin(t * 9 + 2.4) * 70, 380], 1); };
        nightSky(k); lights();
        const peaks = () => { for (const [x, top, half, snow, t] of [[250, 370, 260, 0.3, 0.5], [1080, 300, 330, 0.32, 0], [690, 250, 300, 0.34, 0.3], [470, 420, 240, 0.26, 1], [900, 430, 250, 0.24, 1]]) k.peak(k.mix(p.far, p.mid, t), x, top, half, 592, snow); };
        peaks(); k.wash(590, 800, p.sky[1], k.dark(p.sky[0], 0.4)); k.reflect(590, () => { lights(); peaks(); }, 0.38);
        for (let i = 0; i < 22; i++) k.rect(k.alpha(p.a, 0.4), k.rnd(300, 1000), k.rnd(600, 780), k.rnd(40, 150), 2);
        k.pines(p.ink, -10, 400, 700, 60, 130, 30); k.pines(p.ink, 900, 1290, 706, 60, 150, 30); k.land(p.ink, [[0, 690], [230, 700], [470, 760], [660, 800], [820, 770], [1000, 700], [1280, 690]], true);
      } },
      { name: 'Northern crown', draw(k) {
        const { p, c } = k;
        nightSky(k);
        // A ring of light overhead: the far side first, then the near side across it.
        const crown = (from, r, y, h) => t => { const a = from + t * PI; return [880 + cos(a) * r, y + sin(a) * r * 0.3 + sin(a * 5) * 12, h]; };
        k.glow(p.a, 880, 220, 380, 0.22);
        curtain(k, p.c, p.c, crown(PI, 330, 200, 190), 0.8, 110); curtain(k, p.b, p.c, crown(PI, 190, 215, 150), 0.7, 80);
        curtain(k, p.a, p.b, crown(0, 190, 235, 170), 0.8, 80); curtain(k, k.light(p.a, 0.2), p.c, crown(0, 330, 250, 260), 1, 120);
        k.land(p.mid, [[0, 560], [260, 500], [560, 560], [860, 490], [1280, 550]], true); k.land(k.mix(p.pale, p.sky[1], 0.45), [[0, 650], [300, 610], [640, 650], [940, 610], [1280, 640]], true);
        k.pines(p.ink, -10, 300, 700, 170, 330, 58); k.pines(p.ink, 960, 1300, 700, 170, 360, 58);
        // A cabin with its lamp on.
        k.rect(k.dark(p.b, 0.55), 560, 610, 190, 100); k.poly(p.pale, [535, 618], [655, 540], [775, 618], [755, 622], [655, 560], [555, 622]); k.poly(k.dark(p.b, 0.55), [560, 622], [655, 560], [750, 622]);
        k.rect(p.pale, 705, 545, 20, 40); k.rect(p.glow, 584, 640, 46, 38); k.rect(p.glow, 680, 638, 34, 72); k.rect(k.dark(p.b, 0.55), 605, 640, 4, 38); k.glow(p.glow, 610, 670, 170, 0.45);
        k.land(k.mix(p.pale, p.sky[1], 0.2), [[0, 710], [300, 690], [660, 712], [980, 690], [1280, 716]], true);
      } },
      { name: 'Ribbon of light', draw(k) {
        const { p } = k;
        nightSky(k);
        // One ribbon folding back on itself, growing as it comes closer.
        curtain(k, p.b, p.c, t => [1330 - t * 760, 198 + sin(t * 5) * 40, 170], 0.8, 110);
        curtain(k, p.a, p.c, t => [570 + sin(t * PI * 0.5) * 520, 160 + t * 190, 170 + t * 60], 0.9, 90);
        curtain(k, k.light(p.a, 0.2), p.b, t => [1090 - t * 1160, 350 + sin(t * 6) * 45 + t * 90, 230 + t * 60], 1, 150);
        k.wash(560, 800, p.water, k.dark(p.sky[0], 0.5)); k.reflect(560, () => curtain(k, p.a, p.b, t => [1280 - t * 1300, 520, 260], 0.8), 0.5);
        const ice = (x, y, s) => at(k, x, y, 0, s, () => { k.poly(p.pale, [-150, 0], [-120, -70], [-70, -96], [-30, -190], [10, -220], [50, -140], [96, -110], [150, 0]); k.poly(k.mix(p.pale, p.water, 0.5), [10, -220], [50, -140], [96, -110], [150, 0], [30, 0], [46, -90], [4, -130]); k.poly(k.mix(p.pale, p.water, 0.3), [-120, -70], [-70, -96], [-60, 0], [-150, 0]); k.poly(k.alpha(p.pale, 0.25), [-150, 0], [150, 0], [90, 60], [-70, 70]); });
        ice(960, 590, 0.6); ice(240, 610, 0.8); ice(640, 690, 1.25);
        for (const [x, y, w] of [[60, 720, 150], [400, 770, 190], [1010, 720, 210], [860, 780, 160], [1210, 660, 90]]) { k.disc(k.mix(p.pale, p.water, 0.55), x, y + 8, w, w * 0.13); k.disc(p.pale, x, y, w, w * 0.12); }
      } },
    ] },

    geometric: { name: 'Bauhaus', base: 0, scheme: 'triadic', scenes: [
      { name: 'Circle, square, triangle', draw(k) {
        const { p } = k, gold = k.mix(p.b, p.a, 0.28);
        k.wash(0, 800, p.sky[0], p.sky[0]);
        k.rect(p.sky[1], 0, 470, 1280, 330);
        k.rect(gold, 850, 0, 230, 470); k.disc(p.a, 698, 190, 138); pie(k, p.pale, 698, 190, 138, -PI / 2, PI / 2); k.disc(p.ink, 698, 190, 58); pie(k, gold, 698, 190, 58, PI / 2, PI * 1.5);
        for (let i = 0; i < 6; i++) k.rect(p.ink, 850, 30 + i * 36, 230, 14);
        k.poly(p.a, [1080, 470], [1280, 470], [1280, 130]); k.disc(p.pale, 1180, 90, 44);
        k.poly(p.pale, [320, 800], [600, 470], [880, 800]); k.poly(k.mix(p.pale, p.ink, 0.35), [600, 470], [880, 800], [600, 800]);
        pie(k, p.a, 0, 800, 330, -PI / 2, 0); pie(k, p.sky[0], 0, 800, 220, -PI / 2, 0); pie(k, gold, 0, 800, 120, -PI / 2, 0);
        pie(k, gold, 1080, 800, 200, PI, TAU); pie(k, p.a, 1080, 800, 120, PI, TAU); pie(k, p.ink, 1080, 800, 50, PI, TAU);
        k.rect(p.ink, 0, 464, 1280, 12); k.line(p.ink, 12, [844, 0], [844, 470]);
        for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) k.disc(p.pale, 380 + i * 30, 388 + j * 26 - 6, 5);
      } },
      { name: 'Tiles', draw(k) {
        const { p, rnd } = k, gold = k.mix(p.b, p.a, 0.28), s = 148, sets = [[p.pale, p.a, p.ink], [p.a, p.pale, gold], [gold, p.ink, p.a], [p.water, gold, p.pale], [p.ink, p.a, gold], [p.pale, p.water, p.a]];
        k.rect(p.sky[0], 0, 0, 1280, 800);
        let last = -1;
        for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) {
          let kind = floor(rnd(0, 8)); if (kind === last) kind = (kind + 3) % 8; last = kind;
          const quiet = i < 4 && j < 2, a = k.mix(p.sky[0], p.sky[1], 0.45);
          tile(k, kind, i * s - 52, j * s, s + 0.5, quiet ? [p.sky[0], a, k.mix(p.sky[0], p.sky[1], 0.2)] : sets[(i * 2 + j * 3 + floor(rnd(0, 2))) % 6]);
        }
      } },
      { name: 'Diagonals', draw(k) {
        const { p } = k, gold = k.mix(p.b, p.a, 0.28);
        k.wash(0, 800, p.sky[0], p.sky[0]);
        k.disc(gold, 700, 185, 148); k.disc(p.sky[0], 700, 185, 104); k.disc(p.a, 700, 185, 70);
        // Bars all leaning the same way, some with a dot at the end.
        const bar = (color, x, y, len, w, dot) => at(k, x, y, -PI / 4, 1, () => { k.rect(color, 0, -w / 2, len, w); if (dot) { k.disc(color, len, 0, w); k.disc(dot, len, 0, w * 0.5); } });
        bar(p.water, -140, 1000, 760, 120); bar(p.a, 60, 960, 600, 74); bar(p.pale, 170, 980, 470, 26, p.a); bar(gold, 330, 960, 900, 46); bar(p.ink, 400, 1000, 1200, 90); bar(p.pale, 450, 1070, 1240, 22); bar(p.a, 620, 1010, 640, 100); bar(gold, 800, 1000, 380, 40, p.ink); bar(p.pale, 960, 970, 600, 64); bar(p.water, 1090, 980, 600, 110);
        pie(k, p.pale, 940, 240, 90, PI * 0.75, PI * 1.75); pie(k, p.a, 1190, 120, 120, -PI / 4, PI * 0.75); k.ring(p.pale, 12, 90, 430, 44);
        for (let i = 0; i < 5; i++) k.line(p.pale, 6, [220 + i * 24, 440], [280 + i * 24, 380]);
      } },
    ] },

    reef: { name: 'Coral Reef', base: 290, scheme: 'square', scenes: [
      { name: 'Angelfish', draw(k) {
        const { p, rnd } = k, gold = goldOf(k);
        sea(k); bed(k);
        angelfish(k, 690, 190, 1.12, [gold, p.ink, p.b]); angelfish(k, 965, 330, 0.62, [p.pale, p.a, gold]); angelfish(k, 330, 470, 0.58, [p.b, p.pale, p.a], -1); angelfish(k, 1150, 170, 0.5, [gold, p.ink, p.b]);
        for (let i = 0; i < 16; i++) { const x = 560 + i % 6 * 52 + rnd(-10, 10), y = 440 + floor(i / 6) * 40 + rnd(-12, 12); k.disc(p.pale, x, y, 15, 7); k.poly(p.pale, [x + 11, y], [x + 25, y - 9], [x + 25, y + 9]); k.disc(p.ink, x - 8, y - 1, 2); }
      } },
      { name: 'Sea turtle', draw(k) {
        const { p, c } = k, gold = goldOf(k), skin = k.mix(gold, p.pale, 0.35), shell = p.b;
        sea(k); bed(k);
        const turtle = (x, y, s, turn) => at(k, x, y, turn, s, () => {
          loop(k, k.dark(skin, 0.15), [[-50, -50], [-70, -110], [-20, -175], [44, -190], [20, -130], [6, -60]]); loop(k, skin, [[-50, 50], [-80, 100], [-40, 160], [20, 190], [6, 130], [4, 60]]);
          loop(k, skin, [[80, -40], [120, -66], [156, -60], [130, -30], [100, -14]]); loop(k, skin, [[80, 40], [120, 66], [156, 60], [130, 30], [100, 14]]);
          loop(k, skin, [[-90, -22], [-130, -30], [-166, -14], [-170, 10], [-134, 26], [-90, 22]]); k.disc(p.ink, -146, -14, 5); k.disc(p.ink, -146, 12, 5);
          const body = () => outline(c, [[-112, 0], [-96, -56], [-20, -88], [70, -62], [120, -14], [120, 14], [70, 62], [-20, 88], [-96, 56]]);
          c.fillStyle = k.dark(shell, 0.45); body(); c.fill(); c.save(); c.scale(0.88, 0.86); c.fillStyle = shell; body(); c.fill(); c.restore();
          clipped(k, () => { c.beginPath(); c.ellipse(0, 0, 97, 70, 0, 0, TAU); }, () => { const q = k.dark(shell, 0.45); for (const u of [-68, -20, 28, 76]) { k.poly(k.light(shell, 0.4), [u - 24, 0], [u - 12, -24], [u + 12, -24], [u + 24, 0], [u + 12, 24], [u - 12, 24]); k.line(q, 6, [u - 24, 0], [u - 12, -24], [u + 12, -24], [u + 24, 0], [u + 12, 24], [u - 12, 24], [u - 24, 0]); for (const d of [-1, 1]) { k.line(q, 6, [u - 12, d * 24], [u - 20, d * 90]); k.line(q, 6, [u + 12, d * 24], [u + 10, d * 90]); } } });
          for (const [u, v] of [[-34, -120], [-16, -146], [-44, 104], [-26, 134], [-6, 156], [124, -48], [124, 48]]) k.disc(k.dark(skin, 0.42), u, v, 7);
        });
        turtle(700, 200, 0.88, 0.42); turtle(1090, 380, 0.42, 0.2);
        angelfish(k, 300, 450, 0.5, [gold, p.ink, p.a], -1); angelfish(k, 440, 520, 0.36, [gold, p.ink, p.a], -1);
      } },
      { name: 'Jellyfish', draw(k) {
        const { p } = k, gold = goldOf(k);
        sea(k); k.wash(0, 800, k.alpha(p.sky[0], 0.5), k.alpha(p.sky[0], 0), k.alpha(p.sky[0], 0.7));
        jelly(k, gold, 1130, 200, 74); jelly(k, k.dark(p.a, 0.2), 440, 440, 58); jelly(k, p.a, 960, 330, 112); jelly(k, p.b, 690, 170, 134); jelly(k, gold, 210, 500, 96); jelly(k, p.b, 1180, 560, 62);
        k.land(p.near, [[0, 730], [300, 700], [640, 750], [960, 700], [1280, 720]], true); weed(k, gold, 60, 780, 170); weed(k, p.a, 420, 790, 130); branch(k, p.a, 590, 780, 48); branch(k, p.b, 860, 780, 56); weed(k, gold, 1030, 790, 200); branch(k, p.a, 1200, 790, 58); k.land(p.ink, [[0, 770], [400, 782], [800, 764], [1280, 780]], true);
      } },
    ] },

    synthwave: { name: 'Retro Sun', base: 320, scheme: 'analogous', scenes: [
      { name: 'Neon grid', draw(k) {
        const { p, rnd } = k, y = 400;
        k.wash(0, y, k.dark(p.sky[0], 0.35), p.sky[0], p.sky[1], p.b); k.wash(0, 300, k.alpha(p.sky[0], 0.4), k.alpha(p.sky[0], 0)); stars(k, 120, 300);
        slatSun(k, 695, 215, 152);
        // Faceted mountains with neon edges.
        const range1 = (x0, tops) => tops.forEach(([x, top, w]) => { k.poly(k.dark(p.sky[0], 0.4), [x0 + x - w, y], [x0 + x, top], [x0 + x + w, y]); k.poly(k.dark(p.sky[0], 0.75), [x0 + x, top], [x0 + x + w, y], [x0 + x + w * 0.2, y]); k.line(p.c, 3, [x0 + x - w, y], [x0 + x, top], [x0 + x + w, y]); k.line(k.alpha(p.c, 0.7), 2, [x0 + x, top], [x0 + x + w * 0.2, y]); k.line(k.alpha(p.c, 0.7), 2, [x0 + x, top], [x0 + x - w * 0.4, y]); });
        range1(0, [[300, 330, 110], [60, 316, 130], [190, 300, 120], [420, 352, 90]]); range1(900, [[60, 330, 100], [300, 200, 160], [170, 262, 130], [400, 280, 120]]);
        grid(k, y, 695, p.a);
      } },
      { name: 'Palm drive', draw(k) {
        const { p } = k, y = 430, vx = 695;
        k.wash(0, y, p.sky[0], p.sky[1], p.b); k.wash(0, 330, k.alpha(p.sky[0], 0.75), k.alpha(p.sky[0], 0)); slatSun(k, vx, 230, 150);
        k.land(k.dark(p.c, 0.55), [[0, 410], [200, 380], [460, 420], [700, 424], [960, 400], [1280, 372]], true);
        k.wash(y, 800, k.dark(p.a, 0.45), k.dark(p.sky[0], 0.6)); for (let i = 0; i < 9; i++) k.rect(k.alpha(p.a, 0.35), 0, y + 370 * (i / 9) ** 2, 1280, 2 + i);
        k.poly(p.ink, [vx - 10, y], [vx + 10, y], [vx + 520, 800], [vx - 520, 800]); k.line(p.pale, 5, [vx - 10, y], [vx - 500, 800]); k.line(p.pale, 5, [vx + 10, y], [vx + 500, 800]);
        for (let i = 0; i < 7; i++) { const a = (i / 7) ** 2, b = ((i + 0.55) / 7) ** 2, u = y + 370 * a, v = y + 370 * b; k.poly(p.a, [vx - 1 - a * 12, u], [vx + 1 + a * 12, u], [vx + 1 + b * 12, v], [vx - 1 - b * 12, v]); }
        for (const [d, h] of [[90, 90], [150, 150], [250, 250], [410, 400], [600, 560]]) for (const s of [-1, 1]) if (s > 0 || h < 420) neonPalm(k, vx + s * d * 1.02, y + d * 0.62, min(h, s < 0 && h > 300 ? 330 : h), -s * 0.08, h > 200 ? p.ink : k.dark(p.b, 0.6), p.ink);
        // The car ahead.
        at(k, 838, 650, 0, 1.25, () => { k.poly(k.dark(p.a, 0.1), [-86, 6], [-60, -48], [60, -48], [86, 6]); k.poly(p.ink, [-68, 0], [-50, -39], [50, -39], [68, 0]); k.poly(k.mix(p.ink, p.a, 0.4), [-10, 0], [8, -39], [32, -39], [16, 0]); k.rect(p.ink, -92, 44, 36, 30, 6); k.rect(p.ink, 56, 44, 36, 30, 6); k.rect(p.a, -108, 2, 216, 52, 9); k.rect(k.dark(p.a, 0.5), -96, 12, 192, 22, 5); for (const x of [-90, 34]) { k.rect(p.pale, x, 15, 56, 16, 4); for (const d of [18, 37]) k.rect(k.dark(p.a, 0.5), x + d, 15, 3, 16); } k.rect(p.pale, -20, 17, 40, 13, 2); k.rect(k.dark(p.a, 0.35), -108, 42, 216, 12, 5); k.glow(p.b, -62, 23, 70, 0.6); k.glow(p.b, 62, 23, 70, 0.6); });
      } },
      { name: 'City on the bay', draw(k) {
        const { p, rnd } = k, y = 480;
        k.wash(0, y, p.sky[0], p.sky[1], k.mix(p.sky[1], p.a, 0.5), p.b); k.wash(0, 330, k.alpha(p.sky[0], 0.7), k.alpha(p.sky[0], 0)); stars(k, 80, 260); slatSun(k, 690, 220, 155);
        const tower = (x, top, w, color, roof) => { k.rect(color, x, top, w, y - top); k.rect(k.alpha(p.ink, 0.4), x + w * 0.62, top, w * 0.38, y - top); if (roof === 1) k.poly(color, [x, top + 1], [x + w / 2, top - w * 0.8], [x + w, top + 1]); if (roof === 2) { k.rect(color, x + w * 0.2, top - 22, w * 0.6, 23); k.rect(p.a, x + w / 2 - 2, top - 70, 4, 50); } if (roof === 3) k.poly(color, [x, top + 1], [x + w, top - 34], [x + w, top + 1]); k.line(p.a, 2.5, [x, y], [x, top], roof ? [x, top] : [x + w, top]); for (let v = top + 16; v < y - 14; v += 20) for (let u = x + 9; u < x + w - 10; u += 14) if (rnd() < 0.5) k.rect(rnd() < 0.3 ? p.pale : p.a, u, v, 6, 9); };
        const back = k.dark(p.c, 0.5), front = k.dark(p.sky[0], 0.65);
        for (let x = -10; x < 1280;) { const w = rnd(46, 80); tower(x, rnd(x < 540 ? 372 : 350, 430), w, back, 0); x += w + 3; }
        [[20, 390, 70, 0], [120, 350, 58, 3], [215, 400, 84, 0], [330, 366, 60, 2], [420, 410, 90, 0], [540, 330, 54, 1], [612, 390, 66, 0], [700, 262, 62, 2], [782, 350, 74, 3], [880, 240, 66, 1], [965, 330, 86, 0], [1070, 200, 60, 2], [1150, 300, 90, 3]].forEach(([x, top, w, roof]) => tower(x, top, w, front, roof));
        k.wash(y, 800, k.dark(p.b, 0.35), p.sky[0], k.dark(p.sky[0], 0.6)); k.rect(p.pale, 0, y - 2, 1280, 4);
        for (let i = 0; i < 17; i++) { const v = y + 12 + i * 18, w = 165 * (1 - i / 26) * rnd(0.75, 1.2); k.rect(i < 5 ? p.c : i < 10 ? p.b : p.a, 690 - w + rnd(-18, 18), v, w * 2, 9 - i * 0.2, 4); }
        for (let i = 0; i < 40; i++) k.rect(k.alpha(p.a, 0.4), rnd(0, 1280), rnd(y + 14, 790), rnd(30, 110), 3, 1.5);
      } },
    ] },

    balloons: { name: 'Balloons', base: 340, scheme: 'triadic', scenes: [
      { name: 'Up and away', draw(k) {
        const { p } = k;
        k.wash(0, 800, p.sky[0], p.sky[1], p.sky[2], p.sky[3]);
        puff(k, 1040, 130, 46); puff(k, 560, 392, 36); bank(k, k.mix(p.sky[2], p.pale, 0.2), 560, 120, 30);
        balloon(k, 1010, 330, 66, [p.b, k.dark(p.b, 0.4), p.a]); balloon(k, 160, 440, 62, [p.b, p.pale, p.a]);
        balloon(k, 700, 170, 134, [p.a, p.pale, p.b]); balloon(k, 1180, 200, 94, [p.pale, p.water, p.a]); balloon(k, 420, 500, 86, [p.water, p.b, p.pale]);
        bank(k, k.mix(p.sky[2], p.pale, 0.55), 650, 100, 0); puff(k, 860, 610, 60); bank(k, p.pale, 730, 84, 50);
      } },
      { name: 'Valley morning', draw(k) {
        const { p, c } = k;
        k.wash(0, 620, p.sky[0], p.sky[1], p.sky[2], p.sky[3]);
        k.land(p.far, [[0, 470], [200, 420], [420, 480], [640, 410], [880, 470], [1100, 400], [1280, 450]]); k.land(p.mid, [[0, 540], [300, 490], [640, 540], [980, 480], [1280, 530]], true);
        // Striped fields running to the horizon.
        const field = () => { c.beginPath(); c.moveTo(0, 590); c.quadraticCurveTo(640, 520, 1280, 580); c.lineTo(1280, 800); c.lineTo(0, 800); c.closePath(); };
        c.fillStyle = k.dark(p.b, 0.3); field(); c.fill();
        clipped(k, field, () => { for (let i = -22; i < 22; i++) k.poly([k.dark(p.b, 0.12), k.dark(p.b, 0.5), k.dark(p.a, 0.2)][(i + 24) % 3], [700 + i * 26, 540], [700 + i * 26 + 14, 540], [700 + i * 120 + 64, 800], [700 + i * 120, 800]); });
        for (const [x, y, r, set] of [[610, 330, 26, 0], [900, 390, 22, 1], [380, 420, 26, 2], [1060, 330, 34, 0], [70, 380, 32, 1], [820, 290, 40, 2], [250, 520, 54, 0], [1190, 440, 60, 2], [590, 120, 56, 1], [760, 130, 92, 0], [1010, 130, 64, 2], [480, 590, 40, 1]]) balloon(k, x, y, r, [[p.a, p.pale, p.b], [p.b, p.a, p.pale], [p.pale, p.water, p.a]][set]);
      } },
      { name: 'Close-up', draw(k) {
        const { p } = k;
        k.wash(0, 800, p.sky[0], p.sky[1], p.sky[2], p.sky[3]);
        puff(k, 480, 400, 40); bank(k, k.mix(p.sky[2], p.pale, 0.25), 620, 110, 20);
        balloon(k, 170, 420, 78, [p.b, p.pale, p.a]); balloon(k, 440, 520, 50, [p.pale, p.water, p.a]);
        bank(k, k.mix(p.sky[2], p.pale, 0.55), 690, 84, 0);
        balloon(k, 915, 50, 350, [p.a, p.pale, p.b]);
        // Two people looking over the side.
        for (const [x, color] of [[888, p.b], [942, p.water]]) { k.rect(color, x - 20, 622, 40, 50, 16); k.disc(k.mix(p.pale, p.b, 0.35), x, 606, 17); k.dome(p.ink, x, 603, 18); }
        k.rect(k.dark(p.b, 0.45), 853, 650, 124, 92, 12); for (let y = 672; y < 736; y += 16) k.rect(k.dark(p.b, 0.25), 853, y, 124, 5); k.rect(p.pale, 846, 642, 138, 16, 8);
        puff(k, 1180, 700, 70); bank(k, p.pale, 764, 66, 40);
      } },
    ] },

    bloom: { name: 'Big Blooms', base: 30, scheme: 'split', scenes: [
      { name: 'Daisies', draw(k) {
        const { p } = k, green = k.mix(p.far, p.mid, 0.4), deep = p.mid;
        k.wash(0, 800, k.dark(p.sky[0], 0.3), p.sky[0], p.sky[0]);
        for (const [x, y, len, a, f] of [[560, 420, 260, -2.6, 0], [560, 400, 250, 2.7, 1], [820, 330, 330, 0.5, 0], [840, 160, 260, -0.4, 1], [720, 330, 300, 1.2, 1], [300, 600, 260, -2.4, 0], [360, 620, 280, -0.5, 1], [1060, 520, 280, -0.9, 0], [950, 680, 260, 2.8, 0], [1080, 180, 280, -1, 0]]) leaf(k, f ? green : deep, x, y, len, a);
        daisy(k, 1190, 250, 190, [k.dark(p.b, 0.2), p.b, p.a], 0.2); daisy(k, 700, 195, 172, [p.a, p.pale, p.a], 0.1); daisy(k, 160, 660, 220, [k.dark(p.a, 0.2), p.a, p.pale], 0); daisy(k, 940, 520, 170, [p.b, k.light(p.b, 0.5), p.a], 0.15); daisy(k, 500, 620, 150, [k.dark(p.b, 0.25), p.b, p.pale], 0.3); daisy(k, 1190, 740, 210, [p.a, p.pale, p.b], 0.1); daisy(k, 730, 780, 150, [k.dark(p.a, 0.2), p.a, p.pale], 0.2);
      } },
      { name: 'Tulips', draw(k) {
        const { p } = k;
        k.wash(0, 800, k.dark(p.sky[0], 0.2), p.sky[0], p.sky[1]);
        tulip(k, 850, 110, 150, 800, p.b, 20); tulip(k, 585, 130, 140, 800, p.b, -24); tulip(k, 1130, 60, 170, 800, p.pale, 26); tulip(k, 390, 370, 140, 800, p.pale, -20); tulip(k, 715, 40, 200, 800, p.a, 10); tulip(k, 985, 210, 180, 800, p.a, -14); tulip(k, 1230, 300, 180, 800, p.b, 20);
        tulip(k, 90, 390, 170, 800, p.a, 14); tulip(k, 250, 480, 170, 800, p.b, -12); tulip(k, 500, 480, 190, 800, p.a, 12); tulip(k, 800, 460, 190, 800, p.pale, -10); tulip(k, 1100, 500, 190, 800, p.a, 14);
        for (let x = -40; x < 1300; x += 62) leaf(k, x % 124 ? p.near : k.dark(p.mid, 0.3), x, 830, k.rnd(150, 230), -PI / 2 + k.rnd(-0.35, 0.35));
      } },
      { name: 'Dahlia', draw(k) {
        const { p } = k;
        k.wash(0, 800, k.dark(p.sky[0], 0.4), p.sky[0], k.dark(p.sky[0], 0.2));
        for (const [x, y, len, a] of [[700, 520, 330, 2.5], [1000, 560, 330, 1.2], [860, 560, 300, 1.9], [240, 620, 280, -0.7], [90, 560, 240, -1.7], [300, 740, 300, -0.1]]) leaf(k, a > 1 ? p.mid : p.far, x, y, len, a);
        dahlia(k, 858, 300, 322, [k.dark(p.a, 0.45), k.dark(p.a, 0.2), p.a, k.light(p.a, 0.35), p.pale, p.a, k.dark(p.b, 0.1), p.b]);
        dahlia(k, 110, 800, 300, [k.dark(p.b, 0.45), k.dark(p.b, 0.2), p.b, k.light(p.b, 0.35), p.pale, p.b, p.a]); dahlia(k, 1230, 780, 190, [k.dark(p.b, 0.2), p.b, p.pale, p.a]); dahlia(k, 560, 760, 120, [p.a, p.pale, p.b]);
      } },
    ] },

    marble: { name: 'Liquid Marble', base: 190, scheme: 'split', scenes: [
      { name: 'Swirl', draw(k) {
        const { p } = k;
        contours(k, (x, y) => { const u = x / 210, v = y / 210, a = sin(v * 1.3 + 0.6) + 0.6 * sin(u * 1.1 + v * 0.9), b = cos(u * 1.2 - 0.8) + 0.5 * sin(v * 2.1 - u * 0.6), w = sin(u * 0.9 + a * 1.5) + cos(v * 1.1 + b * 1.4) + 0.35 * sin((u + v) * 2 + a * 2); return 5.6 + w * 2.6 - 7.5 * clock(x, y); },
          [k.dark(p.sky[0], 0.35), p.sky[0], k.mix(p.sky[0], p.sky[1], 0.6), p.c, p.b, p.pale, p.a, k.dark(p.a, 0.4), p.ink, p.c, p.b], { 3: p.glow, 5: p.glow, 7: p.pale, 9: p.glow });
      } },
      { name: 'Agate', draw(k) {
        const { p } = k;
        // Rings around two stones; the bigger one is where the eye goes.
        const stone = (x, y, cx, cy, size, n) => { const dx = x - cx, dy = (y - cy) * 1.1, t = Math.atan2(dy, dx), d = hypot(dx, dy) * (1 + 0.12 * sin(t * 3 + n) + 0.06 * sin(t * 7 - n * 2) + 0.025 * sin(t * 13)); return 11.5 - d / size; };
        contours(k, (x, y) => max(stone(x, y, 765, 205, 22, 1), stone(x, y, 1120, 660, 36, 2.6), stone(x, y, 190, 770, 35, 4), 0.6 + 1.1 * sin(x / 170 + sin(y / 120)) * (1 - clock(x, y))),
          [k.dark(p.sky[0], 0.3), p.sky[0], k.mix(p.sky[0], p.sky[1], 0.7), p.c, p.b, p.pale, p.a, k.dark(p.a, 0.35), p.pale, p.a, p.ink], { 3: p.glow, 5: p.glow, 8: p.glow, 10: p.pale });
      } },
      { name: 'Ink flow', draw(k) {
        const { p } = k;
        contours(k, (x, y) => { const s = (x * 0.62 + y * 0.78) / 100, t = (x * 0.78 - y * 0.62) / 260; return (s + 1.05 * sin(t * 1.9 + 0.5) + 0.55 * sin(t * 4.3 + s * 0.8) + 0.2 * sin(t * 9 + s) - 1.6) * 1.25 - 2 - 5 * clock(x, y) + 2.2 * Math.exp(-(((x - 700) / 150) ** 2) - ((y - 150) / 130) ** 2); },
          [k.dark(p.sky[0], 0.35), p.sky[0], p.c, p.b, p.pale, p.a, k.dark(p.a, 0.4), p.ink, p.c, p.pale, p.b, p.a, p.ink], { 2: p.glow, 4: p.glow, 7: p.pale, 9: p.glow, 12: p.glow });
      } },
    ] },

    memphis: { name: 'Confetti Pop', base: 0, scheme: 'square', scenes: [
      { name: 'Party shapes', draw(k) {
        const { p } = k;
        k.wash(0, 800, p.sky[0], p.sky[0]); confetti(k, 90);
        dots(k, p.pale, 1010, 40, 9, 7); dots(k, p.a, 60, 400, 8, 6); dots(k, p.b, 660, 640, 8, 6);
        ball(k, p.a, p.pale, 700, 170, 118); triangle(k, p.b, 880, 280, 92, 0.4); wiggle(k, p.c, 640, 350, -0.25, { n: 4, w: 72, h: 30, thick: 26 });
        half(k, p.b, 1110, 260, 110, 2.6); zigzag(k, p.a, 1130, 450, 0.3, 7); k.disc(p.ink, 962, 502, 66); k.disc(p.c, 952, 492, 66); k.disc(p.sky[0], 952, 492, 30);
        triangle(k, p.c, 170, 690, 110, -0.3, true); wiggle(k, p.b, 380, 560, 0.5, { n: 4, w: 58, h: 28, thick: 22 }); half(k, p.a, 500, 730, 96, -0.5); zigzag(k, p.pale, 330, 385, -0.1, 6); ball(k, p.c, p.ink, 1200, 700, 92, -0.6); wiggle(k, p.a, 900, 720, -0.5, { n: 3, w: 64, h: 28, thick: 24 }); triangle(k, p.pale, 600, 520, 54, 1.2, true); zigzag(k, p.c, 1010, 90, 1.2, 4);
      } },
      { name: 'Super squiggle', draw(k) {
        const { p, c } = k;
        k.wash(0, 800, p.sky[0], p.sky[0]);
        k.poly(p.b, [570, 0], [1280, 0], [1280, 800], [0, 800], [0, 650], [570, 330]); k.poly(p.c, [1010, 0], [1280, 0], [1280, 800], [720, 800]);
        c.save(); c.beginPath(); for (const q of [[570, 0], [1010, 0], [720, 800], [0, 800], [0, 650], [570, 330]]) c.lineTo(...q); c.clip(); dots(k, k.dark(p.b, 0.35), 0, 10, 40, 40, 34, 6); c.restore();
        // One fat worm with a stripe down its back.
        const worm = (color, line, pts, w) => { k.curve(p.ink, w, ...pts.map(([x, y]) => [x + 14, y + 14])); k.curve(color, w, ...pts); c.save(); c.setLineDash([2, w * 0.5]); k.curve(line, w * 0.2, ...pts); c.restore(); };
        worm(p.a, p.pale, [[610, -80], [600, 60], [620, 170], [720, 180], [740, 60], [860, 40], [890, 170], [800, 300], [640, 350], [660, 480], [800, 480], [900, 400], [1020, 420], [1010, 560], [860, 620], [840, 760], [860, 900]], 76);
        worm(p.pale, p.a, [[-60, 520], [80, 470], [170, 540], [120, 660], [220, 740], [340, 670], [320, 560], [430, 500], [530, 590], [470, 720], [560, 860]], 58);
        triangle(k, p.pale, 1150, 190, 80, 0.5); zigzag(k, p.ink, 1160, 640, -0.4, 7, 34, 24, 14); half(k, p.b, 1150, 420, 70, 0.8); 
      } },
      { name: 'Toy blocks', draw(k) {
        const { p, c } = k, floorY = 690;
        k.wash(0, 800, p.sky[0], p.sky[0]);
        // Checkerboard floor, and a stack that shouldn't stand up.
        for (let j = 0; j < 3; j++) for (let i = -20; i < 20; i++) { const a = [1, 1.28, 1.66, 2.2], y = [690, 720, 758, 804]; k.poly((i + j) % 2 ? p.pale : p.ink, [700 + i * 70 * a[j], y[j]], [700 + (i + 1) * 70 * a[j], y[j]], [700 + (i + 1) * 70 * a[j + 1], y[j + 1]], [700 + i * 70 * a[j + 1], y[j + 1]]); }
        const block = (color, x, y, w, h) => { k.poly(k.dark(color, 0.5), [x + w, y], [x + w + 26, y - 20], [x + w + 26, y + h - 20], [x + w, y + h]); k.poly(k.light(color, 0.5), [x, y], [x + 26, y - 20], [x + w + 26, y - 20], [x + w, y]); k.rect(color, x, y, w, h); };
        const clip = (x, y, w, h, draw) => clipped(k, () => { c.beginPath(); c.rect(x, y, w, h); }, draw);
        block(p.c, 570, 560, 270, 130); for (const x of [580, 670, 760]) { pie(k, p.ink, x + 35, 640, 34, PI, TAU); k.rect(p.ink, x + 1, 639, 68, 51); }
        block(p.b, 610, 420, 80, 140); block(p.b, 740, 420, 80, 140); clip(610, 420, 80, 140, () => dots(k, p.ink, 612, 424, 5, 8, 20, 4)); clip(740, 420, 80, 140, () => dots(k, p.ink, 742, 424, 5, 8, 20, 4));
        block(p.pale, 560, 370, 300, 50); clip(560, 370, 300, 50, () => { for (let x = 540; x < 880; x += 40) k.poly(p.a, [x, 420], [x + 20, 420], [x + 50, 370], [x + 30, 370]); });
        block(p.a, 650, 250, 130, 120); clip(650, 250, 130, 120, () => k.curve(p.pale, 12, ...squiggle(3, 48, 24).map(([x, y]) => [x + 715, y + 310])));
        pie(k, p.ink, 724, 258, 112, PI, TAU); pie(k, p.c, 715, 250, 112, PI, TAU); pie(k, p.b, 715, 250, 74, PI, TAU); pie(k, p.a, 715, 250, 38, PI, TAU); ball(k, p.b, p.ink, 715, 92, 46);
        block(p.a, 960, 430, 110, 260); clip(960, 430, 110, 260, () => { for (let y = 440; y < 700; y += 40) k.rect(p.pale, 960, y, 110, 14); }); k.poly(p.b, [940, 410], [1028, 250], [1116, 410]); k.poly(k.dark(p.b, 0.45), [1028, 250], [1116, 410], [1050, 410]); ball(k, p.c, p.pale, 1190, 624, 66, 0.3);
        block(p.b, 60, 560, 150, 130); clip(60, 560, 150, 130, () => { for (let i = 0; i < 4; i++) k.line(p.ink, 9, ...range(9, n => [60 + n * 20, 584 + i * 30 + (n % 2 ? 9 : -9)])); }); block(p.a, 90, 450, 90, 90); k.disc(p.pale, 135, 495, 28); k.poly(p.c, [250, 690], [330, 500], [410, 690]); k.poly(k.dark(p.c, 0.45), [330, 500], [410, 690], [350, 690]); ball(k, p.a, p.pale, 480, 636, 54, 1);
        wiggle(k, p.pale, 1130, 130, 0.4, { n: 4, w: 52, h: 22, thick: 18 }); zigzag(k, p.c, 910, 130, 1.1, 5); triangle(k, p.a, 1180, 300, 46, 0.2); dots(k, p.a, 250, 380, 9, 4);
      } },
    ] },
  });
})();
