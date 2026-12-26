// Backgrounds: the color wheel, the drawing kit, and the list every art-*.js file adds to.
const art = (() => {
  const W = 1280, H = 800, SHORE = 712;

  // --- Color -------------------------------------------------------------
  // The artist's wheel: red 0, orange 60, yellow 120, green 180, blue 240, purple 300. Opposites are complements.
  const WHEEL = [27, 58, 100, 148, 255, 312, 387];
  const hue = deg => { const d = ((deg % 360) + 360) % 360 / 60, i = Math.floor(d); return WHEEL[i] + (WHEEL[i + 1] - WHEEL[i]) * (d - i); };
  // Even steps of lightness look even in OKLCH. A color the screen can't show loses saturation, not brightness.
  function oklch(l, c, h) {
    const a = Math.cos(h * Math.PI / 180), b = Math.sin(h * Math.PI / 180);
    for (; ; c = Math.max(0, c - 0.008)) {
      const A = c * a, B = c * b;
      const x = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3, y = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3, z = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
      const rgb = [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
      if (c > 0 && rgb.some(v => v < -0.002 || v > 1.002)) continue;
      return '#' + rgb.map(v => { const u = Math.min(1, Math.max(0, v)); return Math.round(255 * (u <= 0.0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0'); }).join('');
    }
  }
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const alpha = (color, a) => `rgba(${[1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)).join()},${a})`;

  // Steps around the wheel from a background's own color.
  const SCHEMES = {
    complementary: { name: 'Complementary', note: 'Opposite colors', turns: [0, 180, 200, 20] },
    analogous: { name: 'Analogous', note: 'Neighboring colors', turns: [0, 35, -35, 60], lead: [2, 1] },
    triadic: { name: 'Triadic', note: 'Three, evenly spaced', turns: [0, 120, 240, 120], lead: [1, 2] },
    split: { name: 'Split', note: 'Either side of the opposite', turns: [0, 150, 210, 180], lead: [1, 2] },
    square: { name: 'Square', note: 'Four, evenly spaced', turns: [0, 90, 180, 270], lead: [3, 1] },
    mono: { name: 'One color', note: 'Light to dark', turns: [0, 0, 0, 0] },
  };
  const LIGHT = {
    night: { sky: [0.16, 0.25, 0.36, 0.47], land: [0.34, 0.27, 0.19, 0.12], pop: [0.72, 0.62, 0.55], pale: 0.8, water: 0.22 },
    dawn: { sky: [0.27, 0.42, 0.6, 0.82], land: [0.52, 0.41, 0.28, 0.18], pop: [0.78, 0.69, 0.6], pale: 0.9, water: 0.42 },
    day: { sky: [0.36, 0.48, 0.65, 0.86], land: [0.62, 0.5, 0.36, 0.22], pop: [0.8, 0.71, 0.61], pale: 0.95, water: 0.5 },
    dusk: { sky: [0.24, 0.37, 0.54, 0.76], land: [0.46, 0.35, 0.24, 0.15], pop: [0.77, 0.67, 0.58], pale: 0.88, water: 0.36 },
  };
  // The scheme's places on the wheel, sky first. Some schemes give the sky a color other than the background's own, so the
  // palettes look different from each other. A dark yellow sky looks muddy, so yellow never leads.
  function spin(base, { turns, lead = [] }) {
    const at = turns.map(t => ((base + t) % 360 + 360) % 360), first = lead.find(i => at[i] < 70 || at[i] > 170) ?? 0;
    return [at[first], ...at.filter((_, i) => i !== first)];
  }
  function palette(base, scheme, phase) {
    const wheel = spin(base, SCHEMES[scheme]), turns = wheel.map(hue), [h, a, b, d] = turns, L = LIGHT[phase], one = scheme === 'mono', low = phase === 'dawn' || phase === 'dusk';
    const top = L.sky.map((l, i) => oklch(l, [0.085, 0.11, 0.115, 0.09][i], h)), warm = oklch(L.sky[3], 0.13, a);
    return {
      sky: low ? [top[0], top[1], mix(top[2], oklch(L.sky[2], 0.13, a), 0.5), warm] : top,
      far: oklch(L.land[0], 0.08, h), mid: oklch(L.land[1], 0.085, h), near: oklch(L.land[2], 0.07, b), ink: oklch(L.land[3], 0.045, h),
      a: oklch(L.pop[0], one ? 0.1 : 0.16, a), b: oklch(L.pop[1], one ? 0.13 : 0.17, b), c: oklch(L.pop[2], one ? 0.12 : 0.16, d),
      pale: oklch(L.pale, 0.025, a), water: oklch(L.water, 0.095, h), glow: oklch(0.88, 0.11, one ? h : a),
      ui: { accent: oklch(0.86, 0.1, a), bg: oklch(0.29, 0.07, h), deep: oklch(0.21, 0.05, h), high: oklch(0.36, 0.085, h), panel: oklch(0.225, 0.045, h), card: oklch(0.38, 0.09, h), muted: oklch(0.83, 0.05, h) },
      wheel,
    };
  }

  // --- Drawing kit -------------------------------------------------------
  function kit(c, p, phase, name) {
    let seed = [...name].reduce((s, x) => (s * 31 + x.charCodeAt(0)) % 2147483646, 7) + 1;
    const rnd = (a = 0, b = 1) => { seed = seed * 16807 % 2147483647; return a + seed / 2147483647 * (b - a); }; // same picture every time
    const lit = phase !== 'day', k = { c, p, phase, lit, W, H, SHORE, rnd, mix, alpha };
    const trace = pts => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
    // A smooth line through every point.
    const smooth = pts => { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i], [u, v] = pts[i + 1]; c.quadraticCurveTo(x, y, i === pts.length - 2 ? u : (x + u) / 2, i === pts.length - 2 ? v : (y + v) / 2); } };
    Object.assign(k, {
      light: (color, t = 0.2) => mix(color, p.pale, t),
      dark: (color, t = 0.25) => mix(color, p.ink, t),
      rect(color, x, y, w, h, r = 0) { c.fillStyle = color; c.beginPath(); if (r) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); },
      poly(color, ...pts) { c.fillStyle = color; trace(pts); c.closePath(); c.fill(); },
      blob(color, ...pts) { c.fillStyle = color; smooth(pts); c.closePath(); c.fill(); },
      line(color, width, ...pts) { c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; trace(pts); c.stroke(); },
      curve(color, width, ...pts) { c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; smooth(pts); c.stroke(); },
      disc(color, x, y, rx, ry = rx) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); },
      ring(color, width, x, y, rx, ry = rx, from = 0, to = 7) { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.ellipse(x, y, rx, ry, 0, from, to); c.stroke(); },
      dome(color, x, y, rx, ry = rx) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.fill(); },
      glow(color, x, y, r, a = 0.4) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(color, a)); g.addColorStop(1, alpha(color, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); },
      // Fills a band from y0 to y1 with colors blending downward.
      wash(y0, y1, ...colors) { const g = c.createLinearGradient(0, y0, 0, y1); colors.forEach((x, i) => g.addColorStop(colors.length > 1 ? i / (colors.length - 1) : 0, x)); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); },
      // Land down to the bottom edge, following the points. `soft` makes hills instead of peaks.
      land(color, pts, soft) { c.fillStyle = color; (soft ? smooth : trace)(pts); c.lineTo(pts[pts.length - 1][0], H); c.lineTo(pts[0][0], H); c.closePath(); c.fill(); },
      // A mountain with one side in shadow and an optional snow cap (0 to 1 of its height).
      peak(color, x, top, half, base, snow = 0) {
        k.poly(color, [x - half, base], [x, top], [x + half, base]);
        k.poly(k.dark(color, 0.3), [x, top], [x + half, base], [x + half * 0.12, base], [x - half * 0.08, top + (base - top) * 0.45]);
        if (snow) { const h = (base - top) * snow, w = half * snow; k.poly(p.pale, [x, top], [x + w, top + h], [x + w * 0.45, top + h * 0.72], [x + w * 0.1, top + h * 1.12], [x - w * 0.35, top + h * 0.74], [x - w, top + h]); }
      },
      windows(x, y, w, h, much = 0.4) { if (!lit) return; for (let v = y + 7; v < y + h - 7; v += 12) for (let u = x + 5; u < x + w - 6; u += 9) if (rnd() < much) k.rect(alpha(p.glow, rnd(0.3, 0.85).toFixed(2)), u, v, 3.5, 6); },
      building(color, x, top, w, base = SHORE, much = 0.35) { k.rect(color, x, top, w, base - top); k.rect(k.dark(color, 0.22), x + w * 0.66, top, w * 0.34, base - top); k.windows(x, top, w, base - top, much); },
      // A row of ordinary buildings from x0 to x1. `gap: [from, to]` leaves room for a landmark.
      city(color, x0, x1, high, low, { base = SHORE, gap, much = 0.3 } = {}) {
        for (let x = x0; x < x1;) {
          const w = rnd(34, 74), top = rnd(high, low);
          if (!gap || x + w < gap[0] || x > gap[1]) { const roof = rnd(); if (roof < 0.2) k.rect(color, x + w * 0.2, top - 12, w * 0.6, 13); else if (roof < 0.32) k.rect(color, x + w / 2 - 1, top - 28, 2, 29); else if (roof < 0.42) k.poly(color, [x, top + 1], [x + w, top - 22], [x + w, top + 1]); k.building(color, x, top, w, base, much); }
          x += w + rnd(-2, 12);
        }
      },
      pine(color, x, base, h) { const w = h * 0.24; k.rect(k.dark(color, 0.5), x - h * 0.02, base - h * 0.1, h * 0.04, h * 0.1); for (const [t, s] of [[0.08, 1], [0.32, 0.78], [0.56, 0.54]]) k.poly(color, [x - w * s, base - h * t], [x, base - h * Math.min(1, t + 0.46)], [x + w * s, base - h * t]); },
      pines(color, x0, x1, base, low, high, step = 26) { for (let x = x0; x < x1; x += rnd(step * 0.6, step * 1.4)) k.pine(color, x, base + rnd(-3, 6), rnd(low, high)); },
      tree(color, x, base, h) { k.rect(p.ink, x - h * 0.04, base - h * 0.4, h * 0.08, h * 0.4); for (const [dx, dy, r] of [[-0.2, 0.52, 0.22], [0.2, 0.54, 0.21], [0, 0.72, 0.27]]) k.disc(color, x + dx * h, base - dy * h, r * h); },
      palm(color, x, base, h, lean = 0.12) { const tx = x + h * lean, ty = base - h; k.curve(p.ink, h * 0.045, [x, base], [x + h * lean * 0.2, base - h * 0.55], [tx, ty]); for (const a of [-2.9, -2.3, -1.2, -0.5, 0.1, 3.3]) k.curve(color, h * 0.05, [tx, ty], [tx + Math.cos(a) * h * 0.2, ty + Math.sin(a) * h * 0.2 - h * 0.04], [tx + Math.cos(a) * h * 0.36, ty + Math.sin(a) * h * 0.2 + h * 0.1]); },
      cloud(color, x, y, s) { for (const [dx, dy, r] of [[-1.5, 0.2, 0.55], [-0.7, -0.15, 0.8], [0.2, -0.3, 1], [1.1, 0, 0.75], [1.8, 0.25, 0.45]]) k.disc(color, x + dx * s, y + dy * s * 0.5, r * s, r * s * 0.42); },
      // Water from y down, with light on the ripples.
      water(y = SHORE, color = p.water) { k.wash(y, H, color, k.dark(color, 0.45)); for (let i = 0; i < (H - y) * 0.7; i++) { const v = rnd(y + 4, H), t = (v - y) / (H - y); k.rect(alpha(i % 3 ? p.pale : p.a, rnd(0.08, 0.3).toFixed(2)), rnd(0, W), v, rnd(12, 40) * (1 + t), 1.6); } },
      // Draws something again upside down below y, faded, as a reflection. Draw the water first.
      reflect(y, draw, fade = 0.22) { c.save(); c.beginPath(); c.rect(0, y, W, H - y); c.clip(); c.globalAlpha = fade; c.translate(0, y * 2); c.scale(1, -1); draw(); c.restore(); },
    });
    return k;
  }

  // --- A whole picture ---------------------------------------------------
  const list = {};
  function draw(c, id, scene, scheme, phase, weather) {
    const it = list[id], shot = it.scenes[scene % it.scenes.length], p = palette(it.base, SCHEMES[scheme] ? scheme : it.scheme, phase), k = kit(c, p, phase, id + shot.name);
    const wet = ['rain', 'storm', 'snow'].includes(weather), grey = wet || weather === 'cloud';
    c.save();
    if (it.kind !== 'pop') {
      k.wash(0, H, p.sky[0], p.sky[1], p.sky[2], p.sky[3], p.sky[3]);
      if (phase !== 'day') for (let i = 0; i < 150; i++) { const y = k.rnd(0, 430); k.disc(alpha(p.pale, (k.rnd(0.2, 0.95) * { night: 1, dusk: 0.35, dawn: 0.25 }[phase] * (grey ? 0.15 : 1) * (1 - y / 520)).toFixed(2)), k.rnd(0, W), y, k.rnd(0.5, 1.6)); }
      if (!grey && shot.sun !== false) { const [x, y] = shot.sun ?? [760, 112]; k.glow(p.glow, x, y, phase === 'night' ? 130 : 220, phase === 'night' ? 0.25 : 0.5); k.disc(phase === 'night' ? p.pale : mix(p.pale, p.glow, 0.5), x, y, phase === 'night' ? 26 : 34); if (phase === 'night') k.disc(alpha(p.sky[1], 0.25), x - 8, y - 6, 6); }
      if (grey || weather === 'partly') for (let i = 0; i < (grey ? 9 : 4); i++) k.cloud(alpha(p.pale, 0.09), k.rnd(300, 1280), k.rnd(50, 300), k.rnd(45, 105));
    }
    shot.draw(k);
    c.restore();
    if (wet && it.kind !== 'pop') for (let i = 0; i < 150; i++) { const x = k.rnd(0, W), y = k.rnd(0, H); if (weather === 'snow') k.disc(alpha(p.pale, k.rnd(0.2, 0.7).toFixed(2)), x, y, k.rnd(0.8, 2.6)); else k.line(alpha(p.pale, k.rnd(0.08, 0.26).toFixed(2)), 1.2, [x, y], [x - 5, y + 20]); }
  }
  return { W, H, SCHEMES, list, palette, draw, tone: deg => oklch(0.72, 0.15, hue(deg)), add(kind, places) { for (const [id, it] of Object.entries(places)) list[id] = { kind, scheme: 'complementary', ...it }; } };
})();
