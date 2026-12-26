// Western Europe: nine countries, three pictures each.
{
  const TAU = Math.PI * 2, { sin, cos, PI } = Math;
  // Draws in a landmark's own units, with its foot at 0,0.
  const at = (k, x, y, s, draw, flip = 1) => { const { c } = k; c.save(); c.translate(x, y); c.scale(s * flip, s); draw(); c.restore(); };
  // A filled shape, with details drawn only inside it.
  const form = (k, color, pts, detail, smooth) => { const { c } = k; c.save(); (smooth ? k.blob : k.poly)(color, ...pts); c.clip(); detail?.(); c.restore(); };
  const pane = (k, tone) => (k.lit ? k.mix(k.p.glow, tone, 0.12) : k.dark(tone, 0.55));
  // Pale walls dim after sunset, so that lit windows show.
  const plaster = (k, tone, t) => { const wall = k.mix(k.p.pale, tone, t); return k.lit ? k.mix(wall, k.p.near, 0.26) : wall; };
  // Dark roofs, lifted at night so they stand out from the sky.
  const lead = (k, t) => (k.phase === 'night' ? k.mix(k.p.mid, k.p.pale, 0.2) : k.mix(k.p.mid, k.p.ink, t));
  // Rows of equal windows from x0 to x1; `r` rounds their tops.
  const panes = (k, color, x0, x1, step, ys, w, h, r = 0) => { for (const y of ys) for (let x = x0; x <= x1 + 0.01; x += step) k.rect(color, x, y, w, h, r && [r, r, 0, 0]); };
  // A wall with see-through arches: spans are [left, right, spring line, rise]. `deep` shows the thickness of the arch.
  const arches = (k, color, outline, spans, deep = 0) => {
    const { c } = k;
    const cut = (tone, dx) => { c.beginPath(); c.rect(-3000, -3000, 6000, 6000); for (const [a, b, y, rise] of spans) { c.moveTo(a + dx, 2000); c.lineTo(a + dx, y); c.ellipse((a + b) / 2 + dx, y, (b - a) / 2, rise, 0, PI, TAU); c.lineTo(b + dx, 2000); c.closePath(); } c.fillStyle = tone; c.fill('evenodd'); };
    c.save(); c.beginPath(); outline.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
    if (deep) cut(k.dark(color, 0.45), deep);
    cut(color, 0); c.restore();
  };
  // A square or round tower with a pointed roof, lit from the left.
  const tower = (k, color, x, w, wall, base, cap, top, over = 3) => {
    k.rect(color, x - w / 2, wall, w, base - wall); k.rect(k.dark(color, 0.25), x + w * 0.16, wall, w * 0.34, base - wall);
    if (cap) { k.poly(cap, [x - w / 2 - over, wall + 1], [x, top], [x + w / 2 + over, wall + 1]); k.poly(k.dark(cap, 0.3), [x, top], [x + w / 2 + over, wall + 1], [x + w * 0.12, wall + 1]); }
  };
  // A pitched roof seen from its long side; `hip` slopes the ends.
  const roof = (k, color, x0, x1, top, base, hip = 0) => { k.poly(color, [x0, base], [x0 + hip, top], [x1 - hip, top], [x1, base]); k.poly(k.alpha(k.p.ink, 0.14), [x0, base], [x1, base], [x1 - hip * 0.2, base - (base - top) * 0.2], [x0 + hip * 0.2, base - (base - top) * 0.2]); };
  // A narrow old town house, gable to the front.
  const house = (k, color, x, w, top, base, gable = 'plain', cap = k.dark(k.p.b, 0.35)) => {
    const g = w * 0.62, m = x + w / 2, trim = k.light(color, 0.5), dark = k.dark(color, 0.22);
    k.rect(color, x, top, w, base - top);
    if (gable === 'step') { for (let i = 0; i < 5; i++) { k.rect(color, x + w * i * 0.095, top - g * (i + 1) / 5, w * (1 - i * 0.19), g / 5 + 1); k.rect(trim, x + w * i * 0.095, top - g * (i + 1) / 5, w * (1 - i * 0.19), 2.5); } k.rect(color, m - w * 0.07, top - g * 1.16, w * 0.14, g * 0.2); }
    else if (gable === 'neck') { k.poly(cap, [x, top + 1], [x + w * 0.24, top - g * 0.8], [x + w * 0.76, top - g * 0.8], [x + w, top + 1]); k.rect(color, x + w * 0.27, top - g, w * 0.46, g + 1); for (const s of [-1, 1]) k.blob(trim, [m + s * w * 0.23, top - g * 0.55], [m + s * w * 0.3, top - g * 0.2], [m + s * w * 0.47, top], [m + s * w * 0.23, top], [m + s * w * 0.23, top - g * 0.55]); k.poly(trim, [m - w * 0.28, top - g], [m, top - g * 1.25], [m + w * 0.28, top - g]); }
    else if (gable === 'bell') { k.blob(color, [x, top + 2], [x + w * 0.06, top - g * 0.3], [x + w * 0.27, top - g * 0.45], [x + w * 0.27, top - g * 0.95], [m, top - g * 1.2], [x + w * 0.73, top - g * 0.95], [x + w * 0.73, top - g * 0.45], [x + w * 0.94, top - g * 0.3], [x + w, top + 2]); k.curve(trim, 3, [x + 1, top], [x + w * 0.07, top - g * 0.3], [x + w * 0.27, top - g * 0.45], [x + w * 0.28, top - g * 0.95], [m, top - g * 1.18], [x + w * 0.72, top - g * 0.95], [x + w * 0.73, top - g * 0.45], [x + w * 0.93, top - g * 0.3], [x + w - 1, top]); }
    else if (gable === 'flat') { roof(k, cap, x + 1, x + w - 1, top - g * 0.5, top + 1, w * 0.14); k.rect(trim, x - 2, top - 4, w + 4, 6); }
    else k.poly(gable === 'roof' ? cap : color, [x - 2, top + 1], [m, top - g], [x + w + 2, top + 1]);
    k.rect(k.alpha(k.p.ink, 0.13), x + w * 0.88, top, w * 0.12, base - top);
    if (gable !== 'flat' && gable !== 'roof') k.rect(pane(k, color), m - w * 0.07, top - g * 0.55, w * 0.14, g * 0.36, w * 0.03);
    const n = Math.max(2, Math.round(w / 24)), s = w / n; for (let y = top + 12, i = 0; y < base - 26; y += 38, i++) { for (let j = 0; j < n; j++) { const u = x + s * j + s * 0.24; k.rect(trim, u - 2, y - 2, s * 0.52 + 4, 26); k.rect(k.lit && k.rnd() < 0.6 ? k.mix(k.p.glow, color, 0.1) : k.dark(color, 0.6), u, y, s * 0.52, 22); k.rect(trim, u + s * 0.24, y, 1.6, 22); } k.rect(dark, x, y + 29, w, 1.5); }
  };
  const GABLES = ['step', 'neck', 'bell', 'flat', 'plain'];
  const row = (k, tones, x0, x1, hi, lo, base, gables = GABLES, gap) => { for (let x = x0, i = 0; x < x1; i++) { const w = k.rnd(50, 74); if (!gap || x + w < gap[0] || x > gap[1]) house(k, tones[i % tones.length], x, w, k.rnd(hi, lo), base, gables[Math.floor(k.rnd(0, gables.length))]); x += w; } };
  // Mountains along a ridge line: every summit gets a shaded right side. `snow` is the height of the snow line.
  const massif = (k, color, pts, { base = 720, snow, jag = 26, shade = 0.28 } = {}) => form(k, color, [...pts, [pts.at(-1)[0], base], [pts[0][0], base]], () => {
    const { p, rnd } = k, x0 = pts[0][0], x1 = pts.at(-1)[0];
    if (snow) { const edge = []; for (let x = x0 - 20, up = 0; x < x1 + 60; x += rnd(16, 38), up ^= 1) edge.push([x, snow + (up ? -1 : 1) * rnd(jag * 0.3, jag)]); k.poly(p.pale, [x0 - 20, 0], ...edge, [x1 + 60, 0]); }
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i]; if (y > pts[i - 1][1] || y > pts[i + 1][1]) continue;
      let j = i + 1; while (j < pts.length - 1 && pts[j + 1][1] > pts[j][1]) j++;
      const [u, v] = pts[j], w = u - x, h = Math.min(base - y, w * 2.4);
      k.poly(k.alpha(p.ink, shade), ...pts.slice(i, j + 1), [u - w * 0.08, v + h * 0.2], [x + w * 0.7, y + h * 0.66], [x + w * 0.5, y + h * 0.44], [x + w * 0.2, y + h * 0.5], [x + w * 0.24, y + h * 0.3], [x - w * 0.12, y + h * 0.24], [x + w * 0.06, y + h * 0.12]);
    }
  });
  const birds = (k, color, ...spots) => spots.forEach(([x, y, s]) => { for (const t of [-1, 1]) k.curve(color, s * 0.16, [x, y], [x + t * s * 0.5, y - s * 0.55], [x + t * s, y - s * 0.1]); });
  // Treetops between two lines, back to front, each with a lit crown.
  const woods = (k, tones, x0, x1, y0, y1, lo, hi, n) => { for (let i = 0; i < n; i++) { const t = i / n, x = k.rnd(x0, x1), top = typeof y0 === 'function' ? y0(x) : y0, y = top + (y1 - top) * t, r = lo + (hi - lo) * t * k.rnd(0.8, 1.2), tone = tones[i % tones.length]; k.disc(tone, x, y, r, r * 1.05); k.disc(k.light(tone, 0.14), x - r * 0.22, y - r * 0.32, r * 0.55, r * 0.5); } };
  const cypress = (k, color, x, base, h) => { k.blob(color, [x - h * 0.02, base], [x - h * 0.13, base - h * 0.2], [x - h * 0.08, base - h * 0.7], [x, base - h * 1.08], [x + h * 0.08, base - h * 0.7], [x + h * 0.13, base - h * 0.2], [x + h * 0.02, base]); k.blob(k.dark(color, 0.3), [x + h * 0.02, base], [x + h * 0.12, base - h * 0.2], [x + h * 0.07, base - h * 0.7], [x, base - h], [x + h * 0.03, base - h * 0.4], [x + h * 0.02, base]); };
  // Field rows running to a vanishing point: narrow at y0, wide at y1.
  const rows = (k, tones, vx, y0, y1, d0, d1, n) => { for (let i = -n; i < n; i++) k.poly(tones[(i + n * 12) % tones.length], [vx + i * d0, y0], [vx + (i + 1) * d0 + 0.5, y0], [vx + (i + 1) * d1 + 1, y1], [vx + i * d1, y1]); };
  const sail = (k, x, y, s, tone) => { k.line(k.p.ink, s * 0.03, [x, y], [x, y - s * 1.25]); k.poly(k.p.pale, [x + s * 0.04, y - s * 1.2], [x + s * 0.55, y - s * 0.14], [x + s * 0.04, y - s * 0.14]); k.poly(tone, [x - s * 0.04, y - s * 1.1], [x - s * 0.42, y - s * 0.14], [x - s * 0.04, y - s * 0.14]); k.poly(k.p.ink, [x - s * 0.55, y - s * 0.06], [x + s * 0.65, y - s * 0.06], [x + s * 0.45, y + s * 0.12], [x - s * 0.4, y + s * 0.12]); };
  // Stone texture: scattered courses inside a clipped wall.
  const stones = (k, x0, y0, x1, y1, n, w = 16) => { for (let i = 0; i < n; i++) k.rect(k.alpha(i % 2 ? k.p.ink : k.p.pale, 0.12), k.rnd(x0, x1), k.rnd(y0, y1), k.rnd(w * 0.6, w * 1.4), w * 0.36, 1.5); };
  // Lamps along a quay.
  const lamps = (k, y, h, ...xs) => xs.forEach(x => { k.rect(k.p.ink, x - 1.5, y - h, 3, h); k.disc(k.lit ? k.p.glow : k.p.pale, x, y - h, h * 0.1); if (k.lit) k.glow(k.p.glow, x, y - h, h * 0.6, 0.6); });
  const person = (k, x, base, h, tone, head = k.mix(k.p.pale, k.p.a, 0.35)) => { k.rect(k.p.ink, x - h * 0.1, base - h * 0.45, h * 0.2, h * 0.45); k.rect(tone, x - h * 0.14, base - h * 0.8, h * 0.28, h * 0.42, h * 0.08); k.disc(head, x, base - h * 0.89, h * 0.1); };
  const puffin = (k, x, base, s, flip) => at(k, x, base, s, () => {
    const { p } = k;
    for (const u of [-9, 9]) { k.line(p.b, 5, [u, -16], [u, -2]); k.poly(p.b, [u - 12, 0], [u, -7], [u + 5, 0]); }
    k.blob(p.ink, [0, -12], [30, -22], [40, -70], [26, -112], [18, -142], [-4, -156], [-26, -142], [-28, -112], [-34, -70], [-24, -24], [0, -12]);
    k.blob(p.pale, [-6, -14], [-30, -30], [-34, -72], [-26, -102], [-4, -98], [8, -60], [4, -28], [-6, -14]);
    k.disc(p.pale, -12, -128, 14, 15); k.line(p.ink, 2, [-8, -128], [4, -122]); k.disc(p.ink, -13, -131, 3.4);
    k.poly(p.b, [-22, -143], [-40, -138], [-54, -121], [-42, -115], [-22, -116]); k.poly(p.a, [-22, -143], [-30, -141], [-28, -116], [-22, -116]); k.line(p.pale, 2, [-37, -139], [-36, -116]);
    k.blob(k.light(p.ink, 0.12), [14, -104], [36, -76], [36, -36], [24, -26], [12, -60], [14, -104]);
  }, flip);
  // A Dutch polder mill, about 300 units to the tip of a sail.
  const mill = (k, x, base, s, tone, turn = 0.5) => at(k, x, base, s, () => {
    const { p } = k, hub = -196, thatch = k.mix(p.near, p.a, 0.25);
    form(k, thatch, [[-62, 0], [-52, -52], [-34, -186], [34, -186], [52, -52], [62, 0]], () => { k.rect(tone, -70, -52, 140, 52); k.rect(k.light(tone, 0.4), -70, -56, 140, 6); k.poly(k.alpha(p.ink, 0.28), [14, -190], [24, 0], [70, 0], [60, -190]); k.poly(k.alpha(p.pale, 0.14), [-34, -186], [-62, 0], [-34, 0], [-20, -186]); });
    k.rect(p.pale, -13, -40, 26, 40, [4, 4, 0, 0]); k.rect(k.dark(p.c, 0.3), -9, -36, 18, 36); for (const [u, v] of [[-36, -34], [28, -34], [-7, -90], [-7, -136]]) { k.rect(p.pale, u - 2, v - 2, 16, 20); k.rect(pane(k, tone), u, v, 12, 16); }
    k.blob(k.dark(thatch, 0.35), [-40, -184], [-40, -204], [-20, -226], [4, -230], [28, -218], [40, -196], [40, -184]); k.rect(p.pale, -40, -187, 80, 5);
    for (let i = 0; i < 4; i++) { const a = turn + i * PI / 2, u = cos(a), v = sin(a), pt = (r, o) => [u * r - v * o, hub + v * r + u * o]; k.poly(k.alpha(p.pale, 0.5), pt(24, 0), pt(150, 0), pt(150, 26), pt(24, 26)); for (let r = 24; r <= 150; r += 14) k.line(p.pale, 1.8, pt(r, -5), pt(r, 26)); for (const o of [13, 26]) k.line(p.pale, 1.8, pt(24, o), pt(150, o)); k.line(p.b, 6, [0, hub], pt(154, 0)); }
    k.disc(p.a, 0, hub, 9);
  });

  art.add('europe', {
    ireland: { name: 'Ireland', base: 150, scheme: 'split', scenes: [
      { name: 'Dublin skyline', sun: [600, 110], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[0, 520], [200, 470], [420, 500], [700, 460], [980, 490], [1280, 450]], true);
        for (const x of [148, 178]) { k.poly(p.b, [x - 8, 660], [x - 5, 400], [x + 5, 400], [x + 8, 660]); for (const y of [404, 440]) k.rect(p.pale, x - 6, y, 12, 16); } // the harbor's twin chimneys
        k.city(p.far, -10, 1290, 520, 600); k.poly(p.pale, [494, 680], [499, 300], [501, 300], [506, 680]); // the Spire
        k.city(p.mid, -10, 1290, 530, 620, { gap: [220, 440] });
        // The Custom House: a long front, a portico and a tall green dome.
        const s = plaster(k, p.b, 0.18), g = k.dark(p.a, 0.2);
        k.rect(s, 196, 606, 280, 90); k.rect(k.light(s, 0.5), 190, 600, 292, 8); panes(k, pane(k, s), 206, 462, 21, [618, 656], 9, 22); k.rect(s, 296, 590, 80, 106); k.poly(k.light(s, 0.4), [290, 592], [336, 566], [382, 592]); for (let x = 300; x < 376; x += 14) k.rect(k.dark(s, 0.4), x, 604, 7, 76);
        k.rect(s, 314, 536, 44, 40); k.rect(k.dark(s, 0.3), 342, 536, 16, 40); panes(k, pane(k, s), 319, 350, 11, [542], 6, 24, 3); k.dome(g, 336, 536, 23, 40); k.rect(s, 331, 486, 10, 14); k.rect(g, 334, 470, 4, 18);
        // The convention centre: a glass drum leaning out of a stone block.
        k.rect(k.mix(p.near, p.b, 0.25), 980, 470, 230, 230); for (let y = 490; y < 690; y += 24) k.rect(k.alpha(p.pale, 0.16), 980, y, 230, 3); k.rect(k.dark(p.near, 0.3), 1150, 470, 60, 230);
        form(k, k.mix(p.water, p.pale, 0.2), [[1030, 430], [1140, 448], [1112, 700], [1002, 700]], () => { for (let i = 0; i < 16; i++) k.line(k.alpha(k.lit ? p.glow : p.pale, 0.55), 3, [990, 440 + i * 18], [1150, 466 + i * 18]); for (let i = 0; i < 6; i++) k.line(k.alpha(p.ink, 0.3), 2, [1034 + i * 21, 420], [1006 + i * 21, 710]); k.poly(k.alpha(p.ink, 0.22), [1112, 430], [1080, 710], [1150, 710], [1150, 430]); });
        at(k, 1085, 439, 1, () => { k.c.rotate(0.16); k.disc(k.light(p.water, 0.55), 0, 0, 56, 13); });
        k.rect(p.near, 0, 690, 1280, 30); k.water(712);
        // The Samuel Beckett Bridge: a curved mast strung like a harp.
        const base = [800, 660], bow = [905, 470], tip = [862, 150], on = t => [0, 1].map(i => (1 - t) ** 2 * base[i] + 2 * t * (1 - t) * bow[i] + t * t * tip[i]);
        for (let i = 0; i < 25; i++) { const t = 0.2 + i * 0.0325; k.line(k.alpha(p.pale, 0.8), 1.7, on(t), [748 - i * 15.4, 658 + i * 0.6]); }
        for (const x of [968, 984]) k.line(p.pale, 5, on(0.985), [x, 662]);
        const edge = w => Array.from({ length: 21 }, (_, i) => { const t = i / 20, [x, y] = on(t); return [x + w * (1 - t * 0.75), y]; });
        k.poly(p.pale, ...edge(-15), ...edge(15).reverse()); k.poly(k.mix(p.pale, p.near, 0.45), ...edge(4), ...edge(15).reverse());
        k.poly(p.pale, [330, 668], [800, 654], [1010, 662], [1010, 676], [800, 684], [330, 678]); k.poly(k.dark(p.pale, 0.35), [330, 678], [800, 684], [1010, 676], [1010, 682], [800, 696], [330, 684]); k.poly(k.mix(p.pale, p.near, 0.3), [778, 690], [824, 690], [838, 740], [764, 740]);
        for (let x = 380; x < 960; x += 58) k.disc(k.lit ? p.glow : p.b, x, 664, 3);
        k.reflect(738, () => { for (let i = 1; i < 21; i++) k.line(p.pale, 14 - i * 0.5, on((i - 1) / 20), on(i / 20)); }, 0.16);
        k.poly(p.b, [420, 744], [600, 744], [580, 768], [440, 768]); k.rect(p.pale, 450, 722, 112, 23, 4); panes(k, p.ink, 458, 548, 18, [727], 12, 11); // a river boat
        lamps(k, 712, 46, 40, 120, 200, 1060, 1150, 1240);
      } },
      { name: 'Cliffs of Moher', sun: [470, 330], draw(k) {
        const { p, rnd } = k, rock = k.mix(p.near, p.b, 0.18), grass = k.mix(p.a, p.near, 0.3);
        k.water(486); k.glow(p.glow, 470, 500, 160, 0.4); for (let i = 0; i < 26; i++) k.rect(k.alpha(p.glow, 0.35), 470 - rnd(0, 60), 492 + i * 8, rnd(20, 90), 2);
        k.land(p.far, [[0, 480], [90, 470], [170, 482], [220, 488]], true); k.water(488);
        // Headland behind headland, each a sheer wall of thin rock beds with grass on top.
        const head = (x, y, foot, tone, tilt) => {
          const face = [[x, y], [x - 10, y + (foot - y) * 0.3], [x + 6, y + (foot - y) * 0.55], [x - 16, y + (foot - y) * 0.8], [x - 26, foot]];
          form(k, tone, [...face, [1290, foot + 60], [1290, y - tilt]], () => {
            for (let v = y - tilt; v < foot + 70; v += rnd(9, 17)) k.line(k.alpha(rnd() < 0.5 ? p.pale : p.ink, 0.15), rnd(2, 5), [x - 40, v + tilt * 0.4], [1290, v]);
            for (let u = x + 40; u < 1290; u += rnd(70, 120)) k.poly(k.alpha(p.ink, 0.24), [u, y - 80], [u + rnd(24, 46), y - 80], [u + rnd(10, 70), foot + 60], [u - 20, foot + 60]);
            k.poly(k.alpha(p.pale, 0.12), [x, y], [x + 24, y], [x + 14, foot + 50], [x - 30, foot + 50]);
          });
          k.blob(grass, [x - 6, y + 5], [x + 40, y - tilt * 0.16], [(x + 1290) / 2, y - tilt * 0.62], [1292, y - tilt - 14], [1292, y - tilt + 34], [(x + 1290) / 2, y - tilt * 0.45 + 22], [x + 40, y + 12], [x - 6, y + 5]);
          for (let i = 0; i < 24; i++) k.disc(k.alpha(p.pale, 0.3), x - 40 + i * i * 1.5, foot + 4 + i * 1.6, rnd(14, 34), rnd(3, 7));
        };
        head(404, 408, 506, k.mix(rock, p.far, 0.6), 34); head(500, 368, 530, k.mix(rock, p.far, 0.4), 48); head(592, 316, 566, k.mix(rock, p.far, 0.18), 60);
        form(k, k.dark(rock, 0.15), [[520, 640], [532, 560], [546, 520], [560, 540], [572, 580], [584, 640]], () => { for (let v = 520; v < 640; v += 13) k.rect(k.alpha(p.pale, 0.16), 500, v, 100, 4); }); k.disc(k.alpha(p.pale, 0.45), 552, 640, 56, 7); // the sea stack
        head(690, 274, 650, rock, 70);
        // O'Brien's Tower.
        const s = plaster(k, p.b, 0.15); form(k, s, [[752, 266], [752, 154], [812, 154], [812, 262]], () => { stones(k, 752, 156, 812, 262, 44, 10); k.rect(k.alpha(p.ink, 0.28), 790, 150, 30, 120); }); k.rect(k.light(s, 0.3), 748, 162, 68, 6); for (let x = 748; x < 812; x += 13.6) k.rect(s, x, 144, 8, 12); k.rect(s, 812, 208, 34, 54); k.rect(k.dark(s, 0.2), 832, 208, 14, 54); for (let x = 814; x < 846; x += 11) k.rect(s, x, 201, 6, 8); for (const y of [180, 218]) k.rect(pane(k, s), 768, y, 11, 24, [6, 6, 0, 0]);
        person(k, 722, 270, 25, p.b); person(k, 882, 252, 25, p.a); person(k, 896, 250, 23, p.pale);
        birds(k, p.pale, [330, 420, 15], [372, 444, 11], [610, 236, 14], [650, 210, 10], [280, 560, 14]);
        k.land(k.dark(grass, 0.45), [[0, 700], [140, 690], [330, 726], [520, 770], [640, 800]], true); for (let i = 0; i < 90; i++) { const x = rnd(0, 480), y = 712 + x * 0.15 + rnd(0, 60); k.disc([p.a, p.pale, p.b][i % 3], x, y, rnd(2.5, 5)); }
      } },
      { name: 'Skellig Michael', sun: [480, 380], draw(k) {
        const { p, rnd } = k, rock = k.mix(p.near, p.b, 0.12), moss = k.mix(p.a, p.near, 0.25);
        k.water(590); massif(k, p.far, [[196, 592], [230, 530], [262, 500], [286, 516], [316, 478], [344, 526], [376, 592]], { base: 594 });
        const isle = [[474, 620], [500, 560], [530, 530], [548, 470], [584, 420], [600, 350], [628, 300], [640, 250], [664, 214], [680, 236], [700, 290], [728, 330], [752, 336], [776, 290], [800, 240], [820, 180], [838, 128], [852, 112], [870, 150], [886, 210], [914, 260], [930, 330], [964, 390], [980, 450], [1020, 510], [1040, 570], [1080, 620]];
        form(k, rock, [...isle, [1080, 640], [474, 640]], () => {
          for (let i = 0; i < 70; i++) { const x = rnd(480, 1060), y = rnd(180, 600), h = rnd(30, 100); k.poly(k.alpha(i % 3 ? p.ink : p.pale, i % 3 ? 0.13 : 0.13), [x, y], [x + rnd(8, 26), y + h], [x - rnd(4, 24), y + h * 0.9]); }
          k.poly(k.alpha(p.ink, 0.3), [852, 100], [880, 300], [860, 420], [920, 640], [1100, 640], [1080, 300]); k.poly(k.alpha(p.ink, 0.28), [664, 200], [672, 330], [710, 400], [690, 500], [760, 640], [800, 640], [770, 460], [752, 336]);
          for (let i = 0; i < 60; i++) { const x = rnd(560, 900), y = 380 + Math.abs(x - 740) * 0.5 + rnd(0, 170); k.disc(k.alpha(moss, 0.55), x, y, rnd(12, 32), rnd(5, 12)); }
          k.curve(p.pale, 4, [640, 620], [690, 570], [630, 520], [700, 460], [748, 400], [742, 344]); k.curve(p.pale, 4, [742, 350], [722, 344], [700, 318]); // the stone stairway
        });
        // The monks' beehive huts on their terrace.
        k.rect(k.light(rock, 0.4), 630, 308, 74, 8); for (const [x, r] of [[642, 13], [668, 16], [694, 12]]) { k.dome(k.light(rock, 0.55), x, 309, r, r * 1.35); k.rect(p.ink, x - 3, 301, 6, 8); }
        for (let i = 0; i < 40; i++) k.disc(k.alpha(p.pale, 0.34), rnd(470, 1090), rnd(616, 632), rnd(14, 40), rnd(3, 8));
        birds(k, p.pale, [560, 250, 13], [596, 210, 10], [742, 210, 14], [940, 180, 12], [980, 220, 9], [440, 440, 12]);
        k.land(k.dark(p.near, 0.4), [[0, 716], [160, 690], [330, 716], [520, 742], [700, 736], [880, 756], [1080, 712], [1280, 690]]); k.land(k.dark(moss, 0.4), [[0, 742], [240, 730], [560, 764], [900, 770], [1280, 730]], true);
        for (let i = 0; i < 70; i++) k.disc(i % 2 ? p.pale : p.a, rnd(0, 1280), rnd(752, 796), rnd(2, 5));
        puffin(k, 600, 758, 1.4); puffin(k, 726, 766, 1.25, -1); puffin(k, 250, 744, 0.9); puffin(k, 1050, 742, 1, -1);
      } },
    ] },
    unitedkingdom: { name: 'United Kingdom', base: 350, scheme: 'triadic', scenes: [
      { name: 'London skyline', sun: [560, 130], draw(k) {
        const { p } = k, x = 700, s = k.mix(p.b, p.pale, 0.4), d = k.dark(s, 0.3), w = pane(k, s), slate = lead(k, 0.35);
        k.city(p.far, -10, 1290, 510, 620);
        k.poly(k.light(p.far, 0.2), [494, 690], [524, 386], [530, 378], [536, 392], [568, 690]); k.poly(p.far, [532, 380], [536, 392], [568, 690], [540, 690]); // the Shard
        k.blob(k.mix(p.far, p.b, 0.3), [92, 690], [84, 590], [92, 520], [112, 476], [132, 520], [140, 590], [132, 690]); for (let i = 0; i < 4; i++) k.line(k.alpha(p.pale, 0.35), 2, [90, 640 - i * 28], [134, 610 - i * 28]); // the Gherkin
        k.city(p.mid, -10, 660, 560, 640);
        // The London Eye.
        const ex = 330, ey = 512, r = 148; k.line(p.pale, 7, [ex, ey], [ex - 62, 690]); k.line(p.pale, 7, [ex, ey], [ex + 62, 690]);
        for (let i = 0; i < 32; i++) { const t = i / 32 * TAU, u = cos(t), v = sin(t); k.line(k.alpha(p.pale, 0.35), 1.2, [ex, ey], [ex + u * r, ey + v * r]); k.disc(i % 4 ? p.pale : p.a, ex + u * (r + 9), ey + v * (r + 9), 6, 5); } k.ring(p.pale, 4, ex, ey, r); k.ring(k.alpha(p.pale, 0.6), 2, ex, ey, r - 10); k.disc(p.a, ex, ey, 10); if (k.lit) k.glow(p.a, ex, ey, 200, 0.28);
        // The Palace of Westminster, end tower to clock tower.
        k.rect(s, 730, 520, 480, 180); k.rect(k.light(s, 0.4), 730, 520, 480, 5); roof(k, slate, 744, 1130, 492, 521, 12); panes(k, w, 744, 1130, 17, [540, 580, 622], 8, 28, 4); for (let u = 736; u < 1130; u += 34) { k.rect(d, u, 506, 5, 194); k.poly(s, [u - 3, 508], [u + 2.5, 484], [u + 8, 508]); }
        tower(k, s, 930, 44, 440, 520, slate, 340); tower(k, s, 850, 30, 470, 520, slate, 424); tower(k, s, 1010, 30, 470, 520, slate, 424);
        k.rect(s, 1134, 330, 84, 370); k.rect(d, 1190, 330, 28, 370); panes(k, w, 1146, 1196, 24, [356, 440, 540], 14, 62, 7); for (const u of [1134, 1218]) { k.rect(s, u - 8, 306, 16, 394); k.poly(slate, [u - 9, 307], [u, 276], [u + 9, 307]); } for (let u = 1146; u < 1210; u += 13) k.rect(s, u, 320, 7, 12);
        // The clock tower.
        k.rect(s, x - 34, 330, 68, 370); k.rect(d, x + 14, 330, 20, 370); for (let u = x - 25; u < x + 26; u += 11) k.rect(k.alpha(p.ink, 0.22), u, 350, 4, 330); for (const y of [400, 470, 540, 610]) k.rect(k.light(s, 0.35), x - 36, y, 72, 5);
        k.poly(s, [x - 34, 342], [x - 42, 328], [x - 42, 248], [x + 42, 248], [x + 42, 328], [x + 34, 342]); k.rect(d, x + 34, 248, 8, 80); k.rect(k.light(s, 0.5), x - 45, 322, 90, 6); k.rect(k.light(s, 0.5), x - 45, 246, 90, 6);
        k.disc(k.dark(p.a, 0.2), x, 287, 33); k.disc(k.lit ? k.mix(p.pale, p.glow, 0.5) : p.pale, x, 287, 28); for (let i = 0; i < 12; i++) { const t = i * PI / 6; k.line(p.ink, 2.4, [x + cos(t) * 22, 287 + sin(t) * 22], [x + cos(t) * 26, 287 + sin(t) * 26]); } k.line(p.ink, 3.6, [x, 287], [x + 11, 275]); k.line(p.ink, 2.8, [x, 287], [x - 6, 265]);
        k.rect(s, x - 36, 214, 72, 34); panes(k, w, x - 31, x + 24, 11, [219], 7, 26, 3); k.poly(slate, [x - 41, 215], [x - 22, 164], [x + 22, 164], [x + 41, 215]); k.poly(k.dark(slate, 0.3), [x + 8, 164], [x + 22, 164], [x + 41, 215], [x + 14, 215]); for (const u of [-18, 0, 18]) k.poly(s, [x + u - 5, 206], [x + u, 190], [x + u + 5, 206]);
        k.rect(p.glow, x - 20, 142, 40, 22); panes(k, k.dark(s, 0.5), x - 16, x + 12, 9, [146], 5, 16, 2); k.poly(slate, [x - 23, 143], [x, 72], [x + 23, 143]); k.poly(k.dark(slate, 0.3), [x, 72], [x + 23, 143], [x + 5, 143]); k.rect(p.glow, x - 1.5, 52, 3, 24); k.disc(p.glow, x, 60, 4);
        for (const u of [-1, 1]) k.poly(s, [x + u * 40 - 4, 248], [x + u * 40, 222], [x + u * 40 + 4, 248]);
        if (k.lit) { k.glow(p.glow, x, 287, 90, 0.5); k.glow(p.glow, x, 152, 60, 0.6); }
        k.rect(k.dark(p.near, 0.2), 660, 690, 620, 30);
        // Westminster Bridge, with a double-decker.
        k.water(712); const g = k.mix(p.c, p.near, 0.35); arches(k, g, [[-10, 654], [668, 640], [668, 730], [-10, 730]], Array.from({ length: 5 }, (_, i) => [i * 133 - 6, i * 133 + 112, 716, 46]), 7); k.line(k.light(g, 0.5), 5, [-10, 654], [668, 640]); for (let u = 4; u < 660; u += 12) k.rect(k.light(g, 0.25), u, 646 - u * 0.02, 2, 10); lamps(k, 648, 34, 50, 183, 316, 449, 582);
        k.rect(p.a, 484, 584, 96, 56, 7); k.rect(k.dark(p.a, 0.4), 484, 610, 96, 4); panes(k, pane(k, p.a), 490, 566, 15, [591, 617], 11, 13); for (const u of [504, 560]) k.disc(p.ink, u, 641, 8);
        k.reflect(720, () => { k.rect(s, x - 34, 560, 68, 150); k.rect(s, 740, 600, 470, 110); }, 0.25);
      } },
      { name: 'Glenfinnan Viaduct, Scotland', sun: [600, 96], draw(k) {
        const { p, rnd } = k, s = plaster(k, p.near, 0.3);
        massif(k, p.far, [[0, 330], [120, 300], [260, 330], [400, 270], [520, 300], [660, 214], [760, 260], [880, 170], [990, 230], [1110, 150], [1280, 240]]);
        massif(k, k.mix(p.far, p.mid, 0.7), [[0, 390], [180, 350], [340, 396], [560, 340], [760, 380], [980, 290], [1130, 340], [1280, 280]], { shade: 0.2 });
        k.poly(p.water, [420, 520], [900, 516], [1000, 560], [380, 566]); for (let i = 0; i < 12; i++) k.rect(k.alpha(p.pale, 0.4), rnd(430, 860), rnd(520, 560), rnd(20, 70), 2);
        k.land(p.mid, [[0, 420], [160, 470], [360, 556], [640, 560], [900, 540], [1080, 460], [1280, 370]], true); woods(k, [k.dark(p.c, 0.35), k.dark(p.a, 0.4), p.near], 930, 1290, x => 540 - (x - 930) * 0.38, 640, 12, 24, 70); woods(k, [k.dark(p.c, 0.35), k.dark(p.a, 0.4), p.near], -10, 260, x => 420 + x * 0.42, 640, 14, 26, 60);
        // Twenty-one arches on a long curve, nearest at the left.
        const X = [70]; for (let i = 0; i < 21; i++) X.push(X[i] + 65 - i * 1.55); const end = X[21], deck = x => { const t = (x - 70) / (end - 70); return 356 + 34 * t + 26 * sin(PI * t); }, foot = x => { const t = Math.min(1, Math.max(0, (x - 70) / (end - 70))); return deck(x) + 40 + 250 * sin(PI * t) ** 0.7 * (1 - 0.32 * t); };
        const line = f => X.map(x => [x, f(x)]), bays = X.slice(0, -1).map((x, i) => { const w = X[i + 1] - x; return [x + w * 0.1, x + w * 0.88, deck(x + w / 2) + 20 + w * 0.4, w * 0.39]; });
        arches(k, s, [[-20, 352], ...line(deck), [1300, 400], [1300, 440], ...line(foot).reverse(), [-20, 440]], bays, 7);
        for (const i of [7, 14]) k.poly(k.light(s, 0.3), [X[i] - 5, deck(X[i]) + 8], [X[i] + 6, deck(X[i]) + 8], [X[i] + 9, foot(X[i])], [X[i] - 9, foot(X[i])]);
        for (const [f, tone, w] of [[deck, k.light(s, 0.5), 7], [x => deck(x) + 11, k.dark(s, 0.35), 3]]) k.line(tone, w, [-20, f(70) - 3], ...line(f), [1300, f(end) + 8]);
        // The steam train, heading left.
        const ride = (x, w, draw) => { const y = deck(x); k.c.save(); k.c.translate(x, y - 3); k.c.rotate(Math.atan2(deck(x + w) - y, w)); draw(); k.c.restore(); };
        for (let i = 0; i < 30; i++) { const t = i / 30; k.disc(k.alpha(p.pale, 0.5 * (1 - t) + 0.08), 590 + t * 330 + rnd(-10, 10), 296 - t * 70 + rnd(-10, 10), 12 + t * 42, 9 + t * 24); }
        for (let i = 4; i >= 0; i--) ride(704 + i * 66, 62, () => { k.rect(p.a, 0, -34, 62, 28, 3); k.rect(k.dark(p.a, 0.5), 0, -37, 62, 6, 3); panes(k, pane(k, p.a), 6, 50, 11, [-27], 7, 9); for (const u of [12, 50]) k.disc(p.ink, u, -4, 5); });
        ride(572, 124, () => { const g = k.dark(p.a, 0.4); k.rect(p.ink, 0, -12, 124, 6); k.rect(g, 6, -36, 56, 23, 10); for (const u of [22, 38, 52]) k.rect(p.pale, u, -36, 2, 23); k.rect(p.ink, 12, -50, 9, 16); k.rect(p.ink, 9, -52, 15, 4); k.dome(p.glow, 34, -35, 5, 7); k.rect(g, 60, -46, 26, 34); k.rect(p.ink, 57, -50, 32, 5, 2); k.rect(pane(k, g), 66, -40, 12, 11); k.rect(g, 90, -32, 32, 20); k.rect(p.ink, 92, -37, 28, 6); for (const u of [30, 48, 66]) { k.disc(p.b, u, -8, 9); k.disc(p.ink, u, -8, 5); } for (const u of [10, 98, 114]) k.disc(p.b, u, -5, 6); k.line(p.pale, 2.5, [30, -7], [66, -7]); });
        // Heather and bracken.
        k.land(k.dark(p.near, 0.1), [[0, 640], [220, 612], [520, 660], [800, 650], [1060, 600], [1280, 560]], true); for (let i = 0; i < 260; i++) { const x = rnd(0, 1280), y = rnd(668, 800); k.disc([k.dark(p.a, 0.2), k.dark(p.c, 0.2), k.dark(p.near, 0.3), p.b][i % 4], x, y, rnd(6, 16), rnd(4, 9)); }
        k.pines(p.ink, -10, 210, 800, 120, 230, 60); k.pines(p.ink, 1080, 1290, 800, 120, 240, 60);
      } },
      { name: "Giant's Causeway, Northern Ireland", sun: [560, 150], draw(k) {
        const { p, rnd } = k, rock = k.mix(p.near, p.b, 0.2);
        k.water(440); k.land(p.far, [[-10, 446], [60, 420], [150, 430], [230, 446]], true); k.water(444);
        // Headlands with columns like organ pipes.
        const head = (tone, pts, v) => form(k, tone, pts, () => { for (let x = 700; x < 1290; x += rnd(10, 18)) k.rect(k.alpha(rnd() < 0.5 ? p.ink : p.pale, 0.16), x, v, rnd(4, 9), rnd(70, 110)); k.rect(k.alpha(p.ink, 0.2), 0, v + 120, 1290, 12); k.poly(k.alpha(k.mix(p.c, p.mid, 0.3), 0.75), [600, 600], [860, v + 150], [1290, v + 110], [1290, 700]); });
        head(k.mix(rock, p.far, 0.6), [[812, 470], [846, 400], [866, 330], [900, 284], [1000, 262], [1290, 240], [1290, 520]], 290); head(k.mix(rock, p.far, 0.25), [[930, 520], [966, 420], [1000, 300], [1040, 226], [1120, 196], [1290, 160], [1290, 560]], 226);
        for (let i = 0; i < 30; i++) k.disc(k.alpha(p.pale, 0.3), rnd(780, 1000), rnd(470, 500), rnd(14, 34), rnd(3, 6));
        // Hexagonal columns, drawn back to front; the pile climbs to a crest.
        const tall = (x, y) => 268 * Math.exp(-(((x - 700) / 124) ** 2)) * Math.max(0, 1 - (y - 520) / 210) + 60 * Math.exp(-(((x - 1080) / 190) ** 2)) + 26 * Math.exp(-(((x - 330) / 170) ** 2));
        for (let r = 0; r < 17; r++) { const y = 520 + r * 18, s = 21 + r * 0.9, step = s * 1.72, edge = 230 - r * 34 + rnd(-30, 30);
          for (let x = -40 + (r % 2) * step / 2; x < 1320; x += step) {
            if (x < edge && y < 740) continue;
            const top = y - tall(x, y) - rnd(0, 17), tone = k.mix(k.light(rock, rnd(0, 0.16)), p.a, rnd(0, 0.16)), h = s * 0.42, q = s * 0.86;
            k.poly(k.dark(tone, 0.2), [x - q, top], [x - q * 0.42, top + h * 0.8], [x - q * 0.42, y + 50], [x - q, y + 40]); k.poly(k.dark(tone, 0.38), [x - q * 0.42, top + h * 0.8], [x + q * 0.42, top + h * 0.8], [x + q * 0.42, y + 50], [x - q * 0.42, y + 50]); k.poly(k.dark(tone, 0.62), [x + q * 0.42, top + h * 0.8], [x + q, top], [x + q, y + 40], [x + q * 0.42, y + 50]);
            k.poly(k.light(tone, 0.26), [x - q, top], [x - q * 0.42, top - h * 0.8], [x + q * 0.42, top - h * 0.8], [x + q, top], [x + q * 0.42, top + h * 0.8], [x - q * 0.42, top + h * 0.8]);
            for (let v = top + rnd(28, 44); v < y + 6; v += rnd(28, 50)) k.line(k.alpha(p.ink, 0.4), 1.5, [x - q, v], [x - q * 0.42, v + h * 0.8], [x + q * 0.42, v + h * 0.8], [x + q, v]);
          } }
        for (let i = 0; i < 46; i++) { const y = rnd(530, 790); k.disc(k.alpha(p.pale, 0.35), Math.max(0, 236 - (y - 520) * 1.9 + rnd(-60, 30)), y, rnd(14, 44), rnd(4, 9)); }
        person(k, 700, 236, 46, p.b); person(k, 726, 242, 40, p.a); birds(k, p.pale, [420, 380, 14], [460, 352, 10], [830, 200, 13], [870, 176, 10]);
      } },
    ] },
    france: { name: 'France', base: 290, scheme: 'analogous', scenes: [
      { name: 'Paris skyline', sun: [560, 150], draw(k) {
        const { p, rnd, c } = k, wall = plaster(k, p.a, 0.22), zinc = k.mix(p.mid, p.near, 0.5);
        k.land(p.far, [[0, 600], [120, 560], [260, 520], [400, 560], [600, 610], [1280, 600]], true);
        at(k, 262, 526, 0.8, () => { const s = k.light(p.far, 0.65); k.rect(s, -46, -40, 92, 40); k.blob(s, [-20, -38], [-22, -80], [0, -122], [22, -80], [20, -38]); for (const u of [-37, 37]) k.blob(s, [u - 11, -38], [u - 12, -62], [u, -84], [u + 12, -62], [u + 11, -38]); k.rect(s, 52, -92, 14, 92); k.dome(s, 59, -91, 7, 16); panes(k, k.dark(p.far, 0.2), -20, 12, 14, [-26], 6, 26, 3); }); // the white basilica on its hill
        k.city(p.far, -10, 1290, 590, 640);
        // Cream apartment houses under gray mansard roofs.
        const block = (x, w, top) => { k.rect(wall, x, top, w, 700 - top); k.rect(k.dark(wall, 0.2), x + w * 0.8, top, w * 0.2, 700 - top); k.poly(zinc, [x - 2, top + 1], [x + 8, top - 34], [x + w - 8, top - 34], [x + w + 2, top + 1]); for (let u = x + 14; u < x + w - 14; u += 24) { k.rect(k.light(wall, 0.4), u - 2, top - 25, 13, 24, [6, 6, 0, 0]); k.rect(pane(k, wall), u, top - 21, 9, 19, [4, 4, 0, 0]); } for (const u of [0.2, 0.7]) { k.rect(k.dark(p.b, 0.3), x + w * u, top - 50, 15, 18); k.rect(p.b, x + w * u + 2, top - 55, 4, 6); k.rect(p.b, x + w * u + 9, top - 55, 4, 6); } for (let y = top + 12; y < 684; y += 32) { for (let u = x + 9; u < x + w - 12; u += 17) k.rect(k.lit && rnd() < 0.55 ? p.glow : k.dark(wall, 0.55), u, y, 8, 20); k.rect(k.alpha(p.ink, 0.35), x, y + 22, w, 2.5); } };
        for (const [x, w, top] of [[-20, 120, 560], [100, 104, 580], [204, 130, 566], [334, 110, 590], [444, 96, 604], [872, 98, 600], [970, 124, 574], [1094, 110, 590], [1204, 130, 556]]) block(x, w, top);
        // The Eiffel Tower, in meters.
        const iron = k.mix(p.a, p.near, 0.34), deep = k.dark(iron, 0.4);
        at(k, 700, 694, 1.92, () => {
          const outer = [[62, 0], [48, -28], [35.5, -57], [26, -86], [19, -115], [12.6, -160], [8.6, -205], [6, -245], [4.6, -276]], inner = [[4.6, -276], [0, -276], [0, -168], [6.5, -118], [13, -86], [19, -57], [29, -28], [37, 0]];
          k.rect(k.mix(p.pale, p.near, 0.4), -66, -4, 32, 6); k.rect(k.mix(p.pale, p.near, 0.4), 34, -4, 32, 6);
          for (const s of [-1, 1]) form(k, iron, [...outer, ...inner].map(([x, y]) => [x * s, y]), () => {
            if (s > 0) k.rect(k.alpha(p.ink, 0.18), 0, -280, 70, 280);
            for (let i = 0; i < 26; i++) { const y = -i * 10.6, w = 80 - i * 2.6; k.line(k.alpha(p.ink, 0.36), 1.1, [0, y], [s * w, y - 24]); k.line(k.alpha(p.ink, 0.36), 1.1, [s * w, y], [0, y - 24]); k.line(k.alpha(p.pale, 0.3), 0.7, [0, y - 6], [s * w, y - 6]); }
            k.line(k.light(iron, 0.35), 1.6, ...outer.map(([x, y]) => [x * s, y]));
          });
          k.ring(deep, 5, 0, -6, 38, 40, PI, TAU); k.ring(k.light(iron, 0.3), 1.5, 0, -6, 40.5, 42.5, PI, TAU);
          for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.line(iron, 1.1, [s * (4 + i * 4.4), -57], [s * (4 + i * 4.4), -7 - 40 * Math.sqrt(1 - ((4 + i * 4.4) / 40) ** 2)]);
          k.rect(iron, -39, -64, 78, 8); k.rect(k.light(iron, 0.45), -40, -65, 80, 2); panes(k, pane(k, iron), -36, 33, 4.6, [-61.5], 2.6, 4);
          k.rect(iron, -22, -121, 44, 6.5); k.rect(k.light(iron, 0.45), -23, -122, 46, 1.8); panes(k, pane(k, iron), -19, 16, 4.4, [-119.5], 2.4, 3.4);
          k.rect(iron, -8, -282, 16, 6); k.rect(k.light(iron, 0.45), -8.6, -283, 17.2, 1.6); k.dome(iron, 0, -282, 6, 11); k.rect(iron, -1.6, -306, 3.2, 16); k.rect(iron, -0.7, -330, 1.4, 26);
          if (k.lit) for (let i = 0; i < 80; i++) { const h = rnd(0, 1) ** 1.6 * 270, j = outer.findIndex(o => -o[1] > h), [a, b] = [outer[Math.max(0, j - 1)], outer[Math.max(1, j)]], t = (h + a[1]) / (a[1] - b[1]) || 0; k.disc(p.glow, (a[0] + (b[0] - a[0]) * t) * (rnd() < 0.5 ? -1 : 1) * rnd(0.72, 0.98), -h, 0.8); }
        });
        if (k.lit) { k.glow(p.glow, 700, 150, 60, 0.7); k.glow(p.glow, 700, 560, 210, 0.3); }
        woods(k, [k.dark(p.c, 0.4), k.dark(p.c, 0.5), k.dark(p.near, 0.2)], -10, 1290, 686, 706, 9, 15, 150);
        k.rect(k.light(p.near, 0.15), 0, 704, 1280, 20); k.water(720);
        // A stone bridge of five arches and a glass-topped river boat.
        const s = k.dark(wall, 0.12); arches(k, s, [[-10, 712], [420, 706], [990, 706], [1290, 712], [1290, 770], [-10, 770]], [[20, 240], [270, 490], [520, 760], [790, 1010], [1040, 1260]].map(([a, b]) => [a, b, 764, 38]), 8); k.line(k.light(s, 0.5), 6, [-10, 710], [420, 704], [990, 704], [1290, 710]);
        lamps(k, 704, 40, 255, 505, 775, 1025);
        k.poly(p.ink, [548, 784], [742, 784], [722, 800], [566, 800]); k.rect(k.alpha(k.lit ? p.glow : p.pale, 0.85), 572, 764, 146, 20, [10, 10, 0, 0]); for (let u = 590; u < 716; u += 18) k.rect(p.ink, u, 764, 2, 20);
      } },
      { name: 'Mont-Saint-Michel', sun: [560, 170], draw(k) {
        const { p, rnd } = k, s = plaster(k, p.a, 0.25), d = k.dark(s, 0.3), slate = k.mix(p.near, p.mid, 0.3), w = pane(k, s), green = k.dark(p.c, 0.35);
        k.land(p.far, [[0, 566], [240, 552], [500, 566], [900, 560], [1280, 546]], true); k.wash(572, 800, k.mix(p.water, p.pale, 0.3), k.dark(p.water, 0.3));
        const mount = () => {
          k.blob(k.dark(p.near, 0.1), [430, 622], [470, 560], [540, 500], [580, 420], [640, 372], [760, 366], [830, 420], [870, 500], [950, 560], [1000, 622]); woods(k, [green, k.dark(p.c, 0.5), k.dark(p.near, 0.2)], 470, 640, x => 590 - (x - 470) * 0.8, 600, 12, 18, 70); woods(k, [green, k.dark(p.c, 0.5)], 830, 950, x => 440 + (x - 830) * 0.9, 600, 12, 18, 30);
          // The abbey: buttressed halls stacked below the church.
          k.rect(s, 590, 372, 232, 116); k.rect(d, 740, 372, 82, 116); for (let x = 590; x <= 820; x += 23) { k.rect(k.light(s, 0.3), x - 3, 360, 7, 128); k.poly(k.light(s, 0.3), [x - 4, 361], [x + 0.5, 350], [x + 5, 361]); } panes(k, w, 598, 806, 23, [384, 432], 9, 34, 5);
          roof(k, slate, 586, 700, 336, 373, 16); tower(k, s, 604, 34, 356, 480, slate, 306); tower(k, s, 812, 30, 392, 500, slate, 340);
          k.rect(s, 626, 292, 172, 82); k.rect(d, 760, 292, 38, 82); roof(k, slate, 622, 802, 262, 294, 12); panes(k, w, 638, 784, 21, [308], 10, 40, 5); for (let x = 632; x < 800; x += 21) k.poly(k.light(s, 0.3), [x - 3, 300], [x, 280], [x + 3, 300]);
          k.rect(s, 682, 208, 56, 90); k.rect(d, 718, 208, 20, 90); panes(k, w, 688, 724, 12, [220, 258], 7, 28, 4); for (const x of [684, 736]) k.poly(s, [x - 5, 210], [x, 184], [x + 5, 210]); k.poly(slate, [682, 209], [710, 86], [738, 209]); k.poly(k.dark(slate, 0.3), [710, 86], [738, 209], [716, 209]); k.rect(p.glow, 708.5, 62, 3, 26); k.disc(p.glow, 710, 66, 4.5);
          // Village houses climb the rock inside the walls.
          for (const [y, x0, x1] of [[500, 556, 860], [530, 512, 900], [562, 476, 944]]) for (let x = x0; x < x1; x += rnd(27, 38)) { const h = rnd(22, 34), u = rnd(22, 30), tone = k.mix(s, [p.a, p.near, p.pale][Math.floor(rnd(0, 3))], 0.25); k.rect(tone, x, y - h + 10, u, h + 34); k.poly(rnd() < 0.7 ? slate : k.dark(p.b, 0.3), [x - 2, y - h + 11], [x + u / 2, y - h - 12], [x + u + 2, y - h + 11]); panes(k, k.lit && rnd() < 0.6 ? p.glow : k.dark(tone, 0.5), x + 5, x + u - 8, 10, [y - h + 17], 5, 8); }
          form(k, d, [[424, 626], [430, 586], [1002, 586], [1010, 626]], () => { stones(k, 430, 588, 1010, 624, 110, 14); }); for (let x = 430; x < 1000; x += 13) k.rect(d, x, 579, 7, 9); for (const x of [456, 560, 700, 846, 976]) { k.rect(s, x - 20, 570, 40, 56); k.rect(d, x + 6, 570, 14, 56); for (let u = -20; u < 20; u += 11) k.rect(s, x + u, 562, 7, 9); } k.poly(slate, [434, 564], [456, 536], [478, 564]);
          k.rect(p.ink, 636, 596, 24, 30, [12, 12, 0, 0]);
        };
        mount(); if (k.lit) k.glow(p.glow, 710, 400, 230, 0.28);
        k.reflect(626, mount, 0.3);
        // Wet sand and tide pools.
        for (let i = 0; i < 60; i++) { const y = rnd(634, 796); k.disc(k.alpha(i % 2 ? p.pale : p.ink, 0.12), rnd(0, 1280), y, rnd(50, 170) * (y / 760), rnd(2, 6)); }
        k.curve(k.dark(p.near, 0.2), 9, [1290, 606], [1180, 600], [1080, 606], [1000, 616]); for (let x = 1020; x < 1280; x += 22) k.rect(k.dark(p.near, 0.3), x, 606, 3, 18); // the footbridge
        k.land(k.dark(p.c, 0.55), [[0, 716], [180, 700], [420, 740], [640, 770], [860, 800]], true); k.land(k.dark(p.c, 0.6), [[820, 800], [1040, 752], [1280, 706]], true);
        for (const [x, y, v] of [[190, 742, 1.2], [290, 764, 1.1], [80, 770, 1.3], [1130, 772, 1.2], [1210, 756, 1]]) at(k, x, y, v, () => { for (const u of [-14, -6, 8, 15]) k.rect(p.ink, u, -10, 3.5, 12); k.disc(p.pale, 0, -20, 23, 14); k.disc(p.pale, -12, -27, 10, 8); k.disc(p.ink, -26, -27, 8, 6); }); // salt-meadow sheep
        birds(k, p.pale, [520, 330, 12], [552, 300, 9], [880, 250, 12]);
      } },
      { name: 'Provence lavender', sun: [590, 110], draw(k) {
        const { p, rnd } = k, s = plaster(k, p.a, 0.32), d = k.dark(s, 0.28), tile = k.mix(s, p.near, 0.45), w = pane(k, s), vio = k.mix(p.a, p.b, 0.15);
        k.land(p.far, [[0, 370], [200, 330], [420, 350], [680, 250], [920, 190], [1120, 220], [1280, 170]], true);
        k.land(p.mid, [[0, 440], [240, 390], [470, 410], [700, 340], [960, 270], [1280, 280]], true); woods(k, [k.dark(p.c, 0.3), k.dark(p.c, 0.42), k.mix(p.mid, p.near, 0.6)], -10, 1290, x => 440 - Math.max(0, x - 350) * 0.18, 510, 9, 20, 330);
        // Sénanque Abbey: plain stone, a stout bell tower and a round apse.
        k.rect(s, 540, 420, 130, 100); roof(k, tile, 532, 676, 390, 422, 6); panes(k, w, 556, 650, 26, [446], 9, 26, 4); k.rect(d, 540, 500, 130, 20);
        k.rect(s, 660, 340, 190, 180); roof(k, tile, 652, 858, 300, 342, 4); k.rect(d, 792, 342, 58, 178); panes(k, w, 684, 760, 38, [376], 13, 42, 7); for (let x = 672; x < 850; x += 44) k.rect(k.light(s, 0.35), x, 344, 7, 176);
        k.rect(s, 716, 232, 66, 78); k.rect(d, 760, 232, 22, 78); panes(k, k.dark(s, 0.6), 726, 752, 22, [246], 12, 32, 6); k.poly(tile, [709, 234], [749, 192], [789, 234]); k.poly(k.dark(tile, 0.3), [749, 192], [789, 234], [758, 234]); k.rect(p.ink, 748, 172, 2.5, 22); k.rect(p.ink, 743, 178, 12, 2.5);
        k.poly(s, [846, 520], [846, 366], [902, 330], [958, 366], [958, 520]); k.poly(tile, [838, 372], [902, 326], [966, 372], [966, 360], [902, 312], [838, 360]); k.rect(d, 926, 376, 32, 144); for (const x of [874, 912]) k.rect(w, x, 400, 13, 40, [7, 7, 0, 0]); k.disc(w, 902, 364, 9);
        k.rect(s, 852, 440, 78, 80, [39, 39, 0, 0]); k.dome(tile, 891, 452, 46, 30); k.rect(w, 886, 466, 10, 30, [5, 5, 0, 0]);
        for (const [x, h] of [[486, 190], [516, 150], [1000, 210], [1040, 170], [1084, 190]]) cypress(k, k.dark(p.c, 0.5), x, 526, h);
        k.land(k.mix(p.a, p.near, 0.35), [[0, 516], [1280, 516]]);
        // Rows of lavender, bushy near the front.
        const vx = 700; rows(k, [vio, k.dark(vio, 0.45)], vx, 520, 800, 13, 74, 60);
        for (let r = 0, y = 526; y < 830; r++, y += 5 + r * 0.9) { const t = (y - 520) / 280, step = (13 + (74 - 13) * t) * 2; for (let i = -Math.ceil(700 / step) - 1; i < 700 / step + 1; i++) { const x = vx + (i + 0.25) * step, u = step * 0.31; if (x < -60 || x > 1340) continue; k.disc(k.dark(vio, 0.12), x, y, u, u * 0.62); k.disc(k.light(vio, rnd(0.12, 0.34)), x - u * 0.2, y - u * 0.2, u * 0.66, u * 0.36); } }
        for (let i = 0; i < 90; i++) { const x = rnd(0, 1280), y = rnd(700, 800); k.line(k.light(vio, 0.45), 3, [x, y], [x + rnd(-5, 5), y - 20]); }
      } },
    ] },
    belgium: { name: 'Belgium', base: 75, scheme: 'triadic', scenes: [
      { name: 'Grand-Place, Brussels', sun: [560, 130], draw(k) {
        const { p, rnd } = k, s = plaster(k, p.a, 0.2), d = k.dark(s, 0.3), w = pane(k, s), slate = k.dark(p.b, 0.45);
        k.city(p.far, -10, 1290, 470, 600);
        // Guild houses with curling gables and gilded trim.
        const guild = (x, wide, top, gable, tone) => { house(k, tone, x, wide, top, 640, gable, slate); k.rect(p.glow, x + 4, top - 2, wide - 8, 2.5); for (const u of [0.02, 0.94]) k.rect(k.light(tone, 0.45), x + wide * u, top, 4, 640 - top); k.disc(p.glow, x + wide / 2, top - wide * 0.62 * 1.24, 4.5); };
        const tones = [k.mix(p.pale, p.c, 0.35), k.mix(p.a, p.pale, 0.45), s, k.mix(p.c, p.near, 0.2), k.mix(p.b, p.pale, 0.55)], kinds = ['bell', 'neck', 'step', 'bell', 'neck'];
        [[-22, 82, 430], [60, 74, 446], [134, 84, 414], [218, 72, 440], [290, 80, 424], [990, 80, 428], [1070, 74, 412], [1144, 82, 440], [1226, 74, 420]].forEach(([x, wide, top], i) => guild(x, wide, top, kinds[i % 5], tones[i % 5]));
        // The Town Hall: the tower stands off center, the left wing longer than the right.
        const wing = (x0, x1) => {
          k.rect(s, x0, 430, x1 - x0, 210); k.poly(slate, [x0, 432], [x0 + 10, 330], [x1 - 10, 330], [x1, 432]);
          for (let r = 0; r < 4; r++) for (let x = x0 + 16 + (r % 2) * 9; x < x1 - 16; x += 18) { k.poly(k.light(slate, 0.35), [x, 356 + r * 20], [x + 4, 346 + r * 20], [x + 8, 356 + r * 20]); k.rect(k.lit ? p.glow : p.ink, x + 2, 356 + r * 20, 4, 5); }
          k.rect(k.light(s, 0.5), x0, 424, x1 - x0, 5); for (let x = x0; x < x1; x += 11) k.rect(s, x, 416, 6, 10);
          panes(k, w, x0 + 10, x1 - 16, 24, [444, 504], 13, 42, 6); for (let x = x0 + 5; x < x1; x += 24) k.rect(k.dark(s, 0.16), x - 2, 430, 3, 140);
          k.rect(k.light(s, 0.4), x0, 560, x1 - x0, 5); arches(k, d, [[x0, 568], [x1, 568], [x1, 640], [x0, 640]], Array.from({ length: Math.floor((x1 - x0) / 30) }, (_, i) => [x0 + 4 + i * 30, x0 + 28 + i * 30, 598, 20]), 0);
        };
        k.rect(p.ink, 390, 566, 570, 74); if (k.lit) k.rect(k.alpha(p.glow, 0.4), 390, 580, 570, 60); wing(392, 676); wing(744, 944);
        for (const x of [390, 946]) { tower(k, s, x, 22, 400, 640, null); k.poly(slate, [x - 13, 401], [x, 320], [x + 13, 401]); }
        k.rect(s, 672, 270, 76, 370); k.rect(d, 724, 270, 24, 370); panes(k, w, 682, 724, 21, [290, 350, 446, 506], 12, 44, 6); for (const y of [340, 404, 430, 560]) k.rect(k.light(s, 0.45), 669, y, 82, 5); k.rect(p.ink, 692, 580, 36, 60, [18, 18, 0, 0]);
        for (const x of [672, 748]) { k.rect(s, x - 6, 240, 12, 400); k.poly(s, [x - 7, 242], [x, 206], [x + 7, 242]); }
        k.rect(s, 684, 178, 52, 94); k.rect(d, 718, 178, 18, 94); panes(k, k.dark(s, 0.6), 690, 722, 16, [186, 230], 8, 34, 4); for (const x of [684, 736]) k.poly(s, [x - 5, 180], [x, 146], [x + 5, 180]); k.rect(k.light(s, 0.5), 680, 176, 60, 4); k.rect(k.light(s, 0.5), 680, 224, 60, 3);
        k.poly(s, [689, 178], [707, 82], [713, 82], [731, 178]); k.poly(d, [710, 82], [713, 82], [731, 178], [714, 178]); for (let i = 0; i < 5; i++) for (const t of [-1, 1]) k.disc(k.dark(s, 0.55), 710 + t * (4 + i * 1.8), 104 + i * 15, 2 + i * 0.4, 5);
        k.rect(p.glow, 708, 56, 4, 28); k.disc(p.glow, 710, 54, 5); k.line(p.glow, 3, [702, 70], [710, 62], [719, 66]); if (k.lit) k.glow(p.glow, 710, 240, 190, 0.35);
        // The square, laid with its summer carpet of flowers.
        k.wash(638, 800, k.light(p.near, 0.2), k.dark(p.near, 0.3)); for (let i = 0; i < 9; i++) k.line(k.alpha(p.ink, 0.14), 2, [0, 648 + i * i * 2.2], [1280, 648 + i * i * 2.2]);
        const bed = (tone, a, b) => k.poly(tone, [710 - a, 664 + (330 - a) * 0], [710 + a, 664], [710 + b, 792], [710 - b, 792]);
        bed(p.pale, 230, 420); bed(k.mix(p.c, p.near, 0.15), 222, 408); bed(p.a, 204, 376);
        for (const [x, y, r] of [[710, 726, 92], [540, 726, 52], [880, 726, 52]]) for (const [t, tone] of [[1, p.pale], [0.84, p.b], [0.6, p.c], [0.34, p.pale], [0.18, p.b]]) k.disc(tone, x, y, r * t, r * t * 0.46);
        for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; k.disc(p.a, 710 + cos(t) * 68, 726 + sin(t) * 31, 7, 4); } for (let i = 0; i < 380; i++) { const y = rnd(666, 790), e = 222 + (y - 664) * 1.45; k.disc(k.alpha([p.pale, p.ink, p.glow][i % 3], 0.28), 710 + rnd(-e, e), y, 2.6, 1.6); }
        for (const [x, h, t] of [[330, 50, p.b], [352, 46, p.pale], [1080, 52, p.c], [1110, 46, p.a], [1150, 50, p.pale], [180, 54, p.c], [206, 50, p.a]]) person(k, x, 708, h, t);
      } },
      { name: 'Atomium', sun: [470, 150], draw(k) {
        const { p, rnd, c } = k;
        k.land(p.far, [[0, 560], [260, 530], [560, 556], [900, 520], [1280, 546]], true); k.city(p.mid, -10, 1290, 540, 610); woods(k, [k.mix(p.c, p.near, 0.4), k.mix(p.b, p.near, 0.5), p.near], -10, 1290, 610, 676, 16, 30, 130);
        k.land(k.mix(p.near, p.b, 0.2), [[0, 668], [640, 654], [1280, 668]], true);
        // A cube of nine spheres balanced on its corner.
        const X = 706, Y = 344, R = 218, tilt = 0.16, V = [[0, -1, 0], [0, 1, 0], [0, 0, 0]]; for (const [y, turn] of [[-1 / 3, 0.34], [1 / 3, 0.34 + PI / 3]]) for (let i = 0; i < 3; i++) { const t = turn + i * TAU / 3; V.push([sin(t) * 0.943, y, cos(t) * 0.943]); }
        const at2 = V.map(([x, y, z]) => ({ x: X + x * R * 1.06, y: Y + y * R * 1.06 + z * tilt * R * 0.6, z })), edges = [[0, 3], [0, 4], [0, 5], [1, 6], [1, 7], [1, 8], ...Array.from({ length: 8 }, (_, i) => [2, i + (i > 1 ? 1 : 0)])]; for (const u of [3, 4, 5]) for (const v of [6, 7, 8]) { const d = V[u].reduce((s, a, i) => s + (a - V[v][i]) ** 2, 0); if (d < 1.6) edges.push([u, v]); }
        const steel = k.mix(p.pale, p.a, 0.1), tube = (m, n, w) => { const l = Math.hypot(n.x - m.x, n.y - m.y), u = (n.x - m.x) / l * 36, v = (n.y - m.y) / l * 36, a = { x: m.x + u, y: m.y + v }, b = { x: n.x - u, y: n.y - v }; k.line(k.dark(steel, 0.55), w, [a.x, a.y], [b.x, b.y]); k.line(k.light(steel, 0.1), w * 0.4, [a.x - w * 0.16, a.y - w * 0.1], [b.x - w * 0.16, b.y - w * 0.1]); };
        const ball = o => { const r = 43 + o.z * 4; c.save(); c.beginPath(); c.arc(o.x, o.y, r, 0, 7); c.clip(); k.rect(k.dark(steel, 0.5), o.x - r, o.y - r, r * 2, r * 2); k.disc(k.dark(steel, 0.24), o.x - r * 0.14, o.y - r * 0.16, r * 0.92); k.disc(steel, o.x - r * 0.24, o.y - r * 0.28, r * 0.68); k.disc(p.pale, o.x - r * 0.36, o.y - r * 0.42, r * 0.28, r * 0.22); for (const t of [0.35, 0.72]) { k.ring(k.alpha(p.ink, 0.22), 1.3, o.x, o.y, r * t, r); k.ring(k.alpha(p.ink, 0.22), 1.3, o.x, o.y, r, r * t); } for (let i = -3; i < 4; i++) k.rect(k.lit ? p.glow : k.dark(steel, 0.75), o.x + i * 10 - 3, o.y + 5, 7, 5, 2); c.restore(); if (k.lit) k.glow(p.glow, o.x, o.y, r * 1.5, 0.26); };
        k.disc(k.alpha(p.ink, 0.3), X, 672, 260, 18); for (const v of [6, 7, 8]) for (const s of [-16, 16]) k.line(k.dark(steel, 0.35), 8, [at2[v].x, at2[v].y + 30], [X + (at2[v].x - X) * 1.12 + s, 668]);
        k.rect(steel, X - 74, 640, 148, 32, 4); k.rect(pane(k, steel), X - 68, 650, 136, 13); k.rect(k.light(steel, 0.4), X - 82, 634, 164, 8, 4); k.rect(k.dark(steel, 0.3), X - 26, 590, 52, 50);
        const deep = o => o.z ?? 0; edges.sort((a, b) => deep(at2[a[0]]) + deep(at2[a[1]]) - deep(at2[b[0]]) - deep(at2[b[1]]));
        const order = [...at2].sort((a, b) => a.z - b.z); for (const [a, b] of edges) if (at2[a].z + at2[b].z < -0.1) tube(at2[a], at2[b], 15); order.filter(o => o.z < -0.1).forEach(ball); for (const [a, b] of edges) if (Math.abs(at2[a].z + at2[b].z) <= 0.1) tube(at2[a], at2[b], 17); order.filter(o => Math.abs(o.z) <= 0.1).forEach(ball); for (const [a, b] of edges) if (at2[a].z + at2[b].z > 0.1) tube(at2[a], at2[b], 18); order.filter(o => o.z > 0.1).forEach(ball); ball(at2[0]); ball(at2[1]);
        // Paths and flower beds.
        k.poly(k.light(p.near, 0.4), [610, 672], [802, 672], [1010, 800], [420, 800]); for (let i = 0; i < 5; i++) k.line(k.alpha(p.ink, 0.12), 2, [600 - i * 36, 684 + i * 24], [812 + i * 40, 684 + i * 24]);
        for (const s of [-1, 1]) for (let i = 0; i < 90; i++) { const t = rnd(), x = X + s * (150 + t * 230 + rnd(0, 170)); k.disc([p.a, p.c, p.b, p.pale][i % 4], x, 690 + t * 104, 4 + t * 6, 3 + t * 4); }
        for (const [x, y, h, t] of [[596, 712, 46, p.c], [620, 712, 42, p.a], [820, 720, 48, p.b], [760, 700, 36, p.pale], [664, 742, 60, p.b]]) person(k, x, y, h, t);
        for (const x of [40, 130, 230, 1050, 1150, 1245]) k.tree(k.mix(p.c, p.near, 0.45), x, 730, rnd(130, 190));
      } },
      { name: 'Canals of Bruges', sun: [560, 140], draw(k) {
        const { p, rnd } = k, brick = k.mix(p.a, p.near, 0.3), d = k.dark(brick, 0.3), stone = plaster(k, p.a, 0.3), w = k.lit ? p.glow : k.dark(brick, 0.65);
        k.city(p.far, -10, 1290, 530, 620); row(k, [p.mid, k.mix(p.mid, p.near, 0.4)], -10, 1290, 500, 540, 650, ['step', 'plain']);
        // The Belfry: two square stages and an eight-sided lantern.
        const x = 690; k.rect(brick, x - 58, 352, 116, 300); k.rect(d, x + 24, 352, 34, 300); for (const u of [-42, -8, 26]) { k.rect(k.dark(brick, 0.5), x + u, 380, 16, 66, [8, 8, 0, 0]); k.rect(k.dark(brick, 0.5), x + u, 470, 16, 60, [8, 8, 0, 0]); } k.rect(stone, x - 62, 346, 124, 7); for (let u = -60; u < 60; u += 15) k.rect(brick, x + u, 334, 9, 13); for (const s of [-1, 1]) { k.rect(brick, x + s * 56 - 8, 306, 16, 60); k.poly(stone, [x + s * 56 - 9, 307], [x + s * 56, 276], [x + s * 56 + 9, 307]); }
        k.rect(brick, x - 43, 222, 86, 126); k.rect(d, x + 18, 222, 25, 126); for (const u of [-30, -7, 16]) k.rect(k.dark(brick, 0.55), x + u, 272, 14, 60, [7, 7, 0, 0]); k.disc(stone, x, 248, 17); k.disc(k.lit ? p.glow : p.pale, x, 248, 14); k.line(p.ink, 2.5, [x, 248], [x, 238]); k.line(p.ink, 2.5, [x, 248], [x + 7, 251]); k.rect(stone, x - 47, 216, 94, 6); for (const s of [-1, 1]) { k.rect(brick, x + s * 41 - 6, 184, 12, 40); k.poly(stone, [x + s * 41 - 7, 185], [x + s * 41, 158], [x + s * 41 + 7, 185]); }
        k.rect(stone, x - 29, 104, 58, 114); k.rect(k.dark(stone, 0.3), x + 12, 104, 17, 114); for (const u of [-23, -5, 14]) k.rect(k.dark(stone, 0.65), x + u, 122, 10, 80, [5, 5, 0, 0]); k.rect(k.light(stone, 0.4), x - 32, 100, 64, 5); for (let u = -30; u < 30; u += 12) k.poly(stone, [x + u, 101], [x + u + 4, 82], [x + u + 8, 101]); if (k.lit) k.glow(p.glow, x, 160, 110, 0.4);
        // Brick houses standing straight in the water.
        const tones = [brick, stone, k.mix(p.a, p.pale, 0.35), k.mix(p.c, p.pale, 0.5), k.dark(p.a, 0.3)], scene = () => { for (const [u, wide, top, g, t] of [[268, 84, 500, 'step', 1], [352, 70, 528, 'plain', 0], [422, 90, 490, 'step', 2], [512, 74, 520, 'plain', 3], [806, 78, 506, 'step', 1], [884, 100, 470, 'step', 0], [984, 70, 510, 'bell', 3], [1054, 96, 478, 'step', 2], [1150, 72, 500, 'plain', 1], [1222, 80, 476, 'step', 4]]) house(k, tones[t], u, wide, top, 664, g); k.rect(brick, 584, 582, 224, 82); roof(k, k.dark(p.a, 0.5), 578, 814, 540, 584, 14); panes(k, w, 598, 786, 27, [602], 13, 24); for (const u of [626, 690, 754]) house(k, stone, u - 14, 32, 566, 584, 'step'); };
        scene(); k.rect(k.dark(brick, 0.4), 0, 656, 1280, 14); k.water(668); k.reflect(668, scene, 0.3); k.reflect(700, () => k.rect(brick, x - 40, 560, 80, 140), 0.2);
        // A weeping willow and a stone bridge on the left; a boat out for a tour.
        const b = k.dark(stone, 0.2); arches(k, b, [[-10, 620], [90, 612], [236, 640], [264, 660], [264, 730], [-10, 730]], [[20, 200, 706, 52]], 9); k.line(k.light(b, 0.4), 6, [-10, 618], [90, 610], [236, 638], [264, 658]);
        k.curve(p.ink, 24, [250, 700], [262, 560], [232, 470]); k.curve(p.ink, 12, [256, 560], [300, 480], [330, 450]); const leaf = k.mix(p.c, p.near, 0.35); for (const [u, v, r] of [[230, 440, 74], [310, 430, 66], [164, 480, 52], [366, 476, 44]]) k.disc(leaf, u, v, r, r * 0.66); for (let i = 0; i < 90; i++) { const u = rnd(110, 412), v = 440 + Math.abs(u - 262) * 0.32, h = rnd(70, 190); k.curve(i % 3 ? leaf : k.light(leaf, 0.22), 3.5, [u, v], [u + (u - 262) * 0.1, v + h * 0.5], [u + (u - 262) * 0.1, v + h]); }
        k.poly(k.dark(p.c, 0.25), [592, 726], [844, 726], [810, 764], [624, 764]); k.rect(p.pale, 590, 720, 256, 7, 3); for (let i = 0; i < 8; i++) { const u = 624 + i * 25; k.rect([p.b, p.pale, p.a][i % 3], u - 8, 698, 16, 23, 6); k.disc(k.mix(p.pale, p.a, 0.35), u, 690, 7.5); } for (let i = 0; i < 6; i++) k.rect(k.alpha(p.pale, 0.35), 850 + i * 16, 748 + i * 4, 40, 2);
        for (const [u, v] of [[470, 748], [430, 764], [960, 740]]) { k.blob(p.pale, [u - 20, v], [u - 24, v - 14], [u, v - 12], [u + 12, v - 6], [u + 12, v + 4], [u - 8, v + 6], [u - 20, v]); k.curve(p.pale, 4.5, [u + 9, v - 2], [u + 20, v - 18], [u + 8, v - 26], [u + 16, v - 34]); k.poly(p.a, [u + 15, v - 37], [u + 26, v - 31], [u + 15, v - 30]); } // swans
      } },
    ] },
    netherlands: { name: 'Netherlands', base: 330, scheme: 'square', scenes: [
      { name: 'Amsterdam skyline', sun: [560, 130], draw(k) {
        const { p, rnd } = k, tones = [k.mix(p.b, p.near, 0.3), k.mix(p.pale, p.b, 0.2), k.mix(p.a, p.near, 0.35), k.dark(p.near, 0.1), k.mix(p.c, p.near, 0.4), k.mix(p.b, p.pale, 0.4), k.mix(p.near, p.ink, 0.4)];
        k.city(p.far, -10, 1290, 490, 600);
        // The Westerkerk tower: brick, then three white stages and a blue crown.
        const x = 700, brick = k.mix(p.b, p.near, 0.25), s = plaster(k, p.b, 0.12), d = k.dark(s, 0.3), hole = k.dark(s, 0.62), blue = k.mix(p.water, p.pale, 0.25);
        k.rect(brick, x - 47, 330, 94, 320); k.rect(k.dark(brick, 0.3), x + 18, 330, 29, 320); for (const y of [420, 520]) k.rect(k.dark(brick, 0.5), x - 12, y, 24, 52, [12, 12, 0, 0]); k.disc(p.pale, x, 376, 25); k.disc(k.dark(p.water, 0.2), x, 376, 21); k.line(p.glow, 3, [x, 376], [x, 361]); k.line(p.glow, 3, [x, 376], [x + 10, 380]); k.rect(s, x - 52, 324, 104, 9);
        const stage = (w, top, base, n) => { k.rect(s, x - w / 2, top, w, base - top); k.rect(d, x + w * 0.2, top, w * 0.3, base - top); const step = w / n; for (let i = 0; i < n; i++) k.rect(hole, x - w / 2 + step * (i + 0.24), top + 12, step * 0.52, base - top - 14, [step * 0.26, step * 0.26, 0, 0]); k.rect(k.light(s, 0.5), x - w / 2 - 5, top - 2, w + 10, 6); };
        stage(74, 256, 324, 3); for (const t of [-1, 1]) k.poly(s, [x + t * 42 - 5, 256], [x + t * 42, 232], [x + t * 42 + 5, 256]); stage(52, 198, 254, 3); stage(34, 156, 197, 2); k.blob(blue, [x - 17, 156], [x - 26, 138], [x - 20, 116], [x, 104], [x + 20, 116], [x + 26, 138], [x + 17, 156]); k.rect(p.glow, x - 19, 150, 38, 5); for (const u of [-16, 0, 16]) k.disc(p.glow, x + u, 122 - (u ? 0 : 14), 4); k.rect(p.glow, x - 1.5, 62, 3, 44); k.disc(p.glow, x, 92, 5); k.poly(p.glow, [x, 66], [x + 13, 70], [x, 74]);
        if (k.lit) k.glow(p.glow, x, 230, 130, 0.35);
        // Canal houses, each with its own gable and hoist beam.
        const row = [[-14, 66, 440, 'neck'], [52, 62, 456, 'step'], [114, 72, 430, 'bell'], [186, 60, 462, 'flat'], [246, 68, 438, 'neck'], [314, 64, 452, 'step'], [378, 72, 426, 'bell'], [450, 62, 446, 'neck'], [512, 68, 470, 'flat'], [580, 62, 500, 'bell'], [642, 58, 516, 'step'], [700, 66, 504, 'neck'], [766, 62, 482, 'bell'], [828, 70, 440, 'step'], [898, 62, 456, 'neck'], [960, 74, 424, 'bell'], [1034, 62, 450, 'flat'], [1096, 68, 432, 'neck'], [1164, 62, 456, 'step'], [1226, 70, 430, 'bell']];
        const houses = () => row.forEach(([u, w, top, g], i) => { house(k, tones[(i * 3) % 7], u, w, top, 660, g, k.dark(p.near, 0.4)); k.rect(k.dark(tones[(i + 3) % 7], 0.5), u + w * 0.38, 628, w * 0.24, 32); });
        houses(); k.rect(k.dark(p.near, 0.35), 0, 656, 1280, 16); for (const u of [30, 160, 300, 440, 1000, 1130, 1250]) { k.tree(k.mix(p.c, p.near, 0.35), u, 662, rnd(120, 160)); }
        k.water(672); k.reflect(672, houses, 0.26);
        // A brick bridge with bicycles along its rail.
        const b = k.mix(brick, p.near, 0.3); for (const u of [-10, 960]) { k.rect(k.dark(b, 0.2), u, 658, 450, 42); k.rect(k.light(b, 0.4), u, 654, 450, 6); } arches(k, b, [[430, 664], [560, 648], [700, 640], [840, 648], [970, 664], [970, 770], [430, 770]], [[470, 590, 742, 48], [620, 780, 742, 70], [810, 930, 742, 48]], 10); for (const [u, v, w, h] of [[530, 742, 60, 48], [700, 742, 80, 70], [870, 742, 60, 48]]) k.ring(p.pale, 5, u, v, w, h, PI, TAU); k.curve(p.pale, 7, [430, 664], [560, 648], [700, 636], [840, 648], [970, 664]);
        const rail = u => 640 + ((u - 700) / 270) ** 2 * 22; for (let u = 440; u <= 960; u += 13) k.line(p.ink, 1.6, [u, rail(u)], [u, rail(u) - 24]); k.curve(p.ink, 3, ...Array.from({ length: 14 }, (_, i) => [440 + i * 40, rail(440 + i * 40) - 24]));
        const bike = (u, tone) => at(k, u, rail(u) - 14, 1, () => { for (const t of [-15, 15]) k.ring(p.ink, 2.4, t, 0, 11); k.line(tone, 3, [-15, 0], [-6, -15], [10, -15], [0, 0], [-15, 0]); k.line(tone, 3, [0, 0], [-8, -20]); k.line(tone, 3, [15, 0], [9, -23], [15, -25]); k.line(p.ink, 4, [-13, -21], [-4, -21]); }); [[508, p.a], [566, p.glow], [650, p.a], [742, p.pale], [812, p.b], [886, p.a]].forEach(([u, t]) => bike(u, t));
        lamps(k, 654, 60, 600, 800); if (k.lit) for (const [u, v, w, h] of [[530, 742, 60, 48], [700, 742, 80, 70], [870, 742, 60, 48]]) for (let i = 0; i <= 10; i++) k.disc(p.glow, u - cos(i / 10 * PI) * w, v - sin(i / 10 * PI) * h, 3);
        // Houseboats.
        for (const [u, w, t] of [[90, 210, p.c], [1050, 200, p.a]]) { k.poly(p.ink, [u - 14, 736], [u + w + 14, 736], [u + w - 4, 764], [u + 6, 764]); k.rect(k.mix(t, p.near, 0.25), u, 704, w, 33, 3); k.rect(p.pale, u - 4, 700, w + 8, 6, 2); panes(k, k.lit ? p.glow : p.ink, u + 14, u + w - 28, 31, [713], 17, 14); for (let i = 0; i < 6; i++) k.disc([p.a, p.b, p.pale][i % 3], u + 20 + i * 26, 697, 7, 5); }
      } },
      { name: 'Kinderdijk windmills', sun: [540, 190], draw(k) {
        const { p, rnd } = k, grass = k.mix(p.c, p.near, 0.4);
        for (const [x, y, s] of [[930, 130, 60], [1090, 210, 44], [380, 330, 34]]) k.cloud(k.alpha(p.pale, 0.18), x, y, s);
        k.land(p.far, [[0, 520], [300, 512], [700, 520], [1280, 508]], true); k.city(p.far, 60, 330, 496, 516, { base: 530 }); woods(k, [p.mid, k.mix(p.mid, p.c, 0.3)], -10, 1290, 516, 528, 7, 12, 150);
        k.land(k.mix(grass, p.mid, 0.4), [[0, 526], [1280, 526]]);
        // Mills line both banks of the canal; the sails catch the light.
        k.poly(p.water, [566, 540], [604, 540], [1020, 800], [230, 800]);
        for (const [x, y, s, t] of [[486, 536, 0.32, 0.3], [410, 548, 0.42, 0.9]]) mill(k, x, y, s, k.mix(p.b, p.near, 0.4), t); mill(k, 304, 574, 0.62, k.mix(p.b, p.near, 0.3), 0.62); mill(k, 1016, 560, 0.7, k.mix(p.b, p.near, 0.3), 0.2); mill(k, 1180, 550, 0.54, k.mix(p.b, p.near, 0.4), 1);
        k.disc(k.dark(grass, 0.15), 730, 646, 180, 26); mill(k, 730, 640, 1.52, k.mix(p.b, p.near, 0.15), 0.52);
        k.land(k.dark(grass, 0.2), [[700, 652], [860, 640], [1280, 600], [1290, 800], [1000, 800], [840, 720]]); k.land(k.dark(grass, 0.2), [[0, 600], [300, 612], [440, 636], [340, 720], [240, 800]]);
        k.wash(0, 0, p.water); k.poly(p.water, [452, 640], [700, 652], [850, 716], [1030, 800], [210, 800], [330, 716]);
        k.c.save(); k.c.beginPath(); k.c.moveTo(452, 640); for (const q of [[700, 652], [850, 716], [1030, 800], [210, 800], [330, 716]]) k.c.lineTo(...q); k.c.clip(); k.reflect(650, () => mill(k, 730, 640, 1.52, k.mix(p.b, p.near, 0.15), 0.52), 0.28); for (let i = 0; i < 50; i++) k.rect(k.alpha(i % 3 ? p.pale : p.glow, 0.28), rnd(220, 1000), rnd(650, 798), rnd(20, 70), 1.8); k.c.restore();
        // Reeds along the edge, and a wooden footbridge.
        k.poly(k.dark(p.b, 0.4), [860, 652], [900, 648], [900, 672], [860, 676]); k.curve(p.pale, 6, [806, 660], [860, 628], [930, 632], [990, 652]); for (const x of [830, 870, 910, 950]) k.line(p.pale, 4, [x, 640], [x, 676]);
        for (let i = 0; i < 230; i++) { const left = i % 2, y = rnd(690, 806), x = left ? 340 - (y - 700) * 1.25 + rnd(-90, 20) : 830 + (y - 700) * 1.9 + rnd(-20, 90), h = rnd(30, 80); k.curve(i % 3 ? k.dark(p.c, 0.35) : k.mix(p.b, p.near, 0.2), 2.6, [x, y], [x + 2, y - h * 0.6], [x + rnd(-10, 14), y - h]); if (i % 4 === 0) k.line(k.dark(p.b, 0.4), 6, [x + 2, y - h], [x + 2, y - h - 14]); }
        for (const [u, v] of [[540, 724], [580, 734], [612, 726]]) { k.blob(k.dark(p.b, 0.4), [u - 14, v], [u - 16, v - 9], [u, v - 9], [u + 12, v - 4], [u + 10, v + 4], [u - 14, v]); k.disc(k.dark(p.c, 0.3), u + 13, v - 12, 6); k.rect(p.glow, u + 17, v - 13, 8, 3, 1); } birds(k, p.pale, [560, 330, 16], [596, 306, 12], [470, 390, 11]);
      } },
      { name: 'Tulip fields by bicycle', sun: [600, 130], draw(k) {
        const { p, rnd } = k, leaf = k.mix(p.c, p.near, 0.35), row = [p.a, leaf, p.b, leaf, p.pale, leaf, k.mix(p.a, p.b, 0.5), leaf, p.glow, leaf, k.dark(p.a, 0.35), leaf];
        for (const [x, y, s] of [[380, 380, 40], [980, 150, 70], [1150, 250, 46]]) k.cloud(k.alpha(p.pale, 0.2), x, y, s);
        k.land(p.far, [[0, 440], [500, 432], [1280, 440]], true); woods(k, [p.mid, k.mix(p.mid, p.c, 0.3)], -10, 1290, 436, 452, 8, 15, 150);
        // A village church, a farm and a mill along the horizon.
        k.rect(k.mix(p.b, p.near, 0.4), 214, 392, 56, 60); roof(k, k.dark(p.near, 0.2), 210, 274, 370, 393, 5); tower(k, k.mix(p.b, p.near, 0.4), 204, 22, 366, 452, k.dark(p.near, 0.3), 300); mill(k, 1080, 456, 0.62, k.mix(p.b, p.near, 0.3), 0.36);
        k.rect(k.mix(p.pale, p.b, 0.25), 896, 424, 84, 32); k.poly(k.dark(p.b, 0.35), [886, 426], [908, 378], [968, 378], [990, 426]); panes(k, k.lit ? p.glow : p.ink, 906, 966, 20, [434], 10, 12); for (const x of [30, 56, 82, 108, 360, 384, 408]) k.disc(k.dark(p.c, 0.35), x, 420, 9, 36);
        const vx = 660; rows(k, row, vx, 452, 800, 13, 138, 60);
        for (let r = 0, y = 456; y < 812; r++, y += 3.4 + r * 0.95) { const t = (y - 452) / 348, step = 13 + 125 * t; for (let i = -Math.ceil(700 / step) - 1; i < 700 / step + 1; i++) { const tone = row[(i + 720) % 12]; if (tone === leaf) continue; const n = t > 0.24 ? 4 : 2; for (let j = 0; j < n; j++) { const x = vx + (i + (j + 0.5) / n) * step, s = step * 0.62 / n; if (x > -30 && x < 1310) k.disc(k.mix(tone, j % 2 ? p.pale : p.ink, rnd(0, 0.22)), x, y + rnd(-1, 2), s, s * 0.9); } } }
        // The bicycle, parked by the path with a basket of tulips.
        const lx = 560, rx = 838, wy = 656, R = 88, tone = k.dark(p.water, 0.2), f = (...pts) => k.line(tone, 10, ...pts); k.disc(k.alpha(p.ink, 0.35), 700, 746, 260, 14);
        for (const x of [lx, rx]) { for (let i = 0; i < 18; i++) { const t = i / 18 * TAU; k.line(k.alpha(p.pale, 0.75), 1.4, [x, wy], [x + cos(t) * R, wy + sin(t) * R]); } k.ring(p.ink, 9, x, wy, R); k.ring(p.pale, 2.5, x, wy, R - 7); k.disc(p.ink, x, wy, 9); k.ring(tone, 7, x, wy, R + 11, R + 11, PI * 1.02, PI * 1.8); }
        const crank = [676, 668], seat = [634, 498], neck = [790, 480]; f([lx, wy], crank, seat, [lx, wy]); k.curve(tone, 10, neck, [760, 590], crank); k.curve(tone, 8, [796, 500], [742, 600], [664, 620]); f(neck, [800, 516], [rx, wy]); k.poly(k.alpha(p.ink, 0.85), [lx, wy - 16], [crank[0], crank[1] - 24], [crank[0] + 12, crank[1] + 14], [lx, wy + 12]);
        k.line(p.ink, 7, crank, [690, 710]); k.line(p.ink, 9, [676, 714], [706, 712]); k.disc(p.pale, ...crank, 8); k.line(p.ink, 8, seat, [628, 470]); k.blob(k.dark(p.b, 0.35), [590, 462], [590, 448], [640, 448], [676, 460], [648, 472], [604, 474], [590, 462]); k.line(p.ink, 6, [500, 540], [606, 540]); k.line(p.ink, 4, [514, 540], [lx, wy]);
        k.line(p.pale, 7, neck, [782, 432]); k.curve(p.pale, 7, [782, 432], [760, 412], [716, 420], [700, 436]); k.line(p.ink, 11, [716, 424], [700, 438]); k.disc(k.lit ? p.glow : p.pale, 824, 506, 13); if (k.lit) k.glow(p.glow, 830, 506, 60, 0.7);
        for (let i = 0; i < 17; i++) { const x = 796 + (i % 9) * 11.5, y = 372 + (i > 8 ? 26 : 0) + rnd(-14, 12), t = [p.a, p.glow, p.b, p.pale][i % 4]; k.line(k.light(leaf, 0.2), 3.5, [838, 440], [x, y + 8]); k.blob(t, [x, y + 14], [x - 12, y + 6], [x - 11, y - 14], [x - 4, y - 6], [x, y - 17], [x + 4, y - 6], [x + 11, y - 14], [x + 12, y + 6], [x, y + 14]); }
        const cane = k.mix(p.b, p.pale, 0.3); form(k, cane, [[786, 424], [892, 424], [878, 488], [800, 488]], () => { for (let y = 432; y < 490; y += 10) k.rect(k.dark(cane, 0.35), 780, y, 120, 3); for (let x = 790; x < 896; x += 12) k.rect(k.dark(cane, 0.25), x, 420, 3, 70); }); k.rect(k.light(cane, 0.3), 782, 419, 114, 8, 4);
      } },
    ] },
    luxembourg: { name: 'Luxembourg', base: 20, scheme: 'analogous', scenes: [
      { name: 'Luxembourg City', sun: [560, 130], draw(k) {
        const { p, rnd } = k, s = plaster(k, p.b, 0.25), d = k.dark(s, 0.3), slate = lead(k, 0.35), w = pane(k, s), tones = [k.mix(p.b, p.near, 0.35), k.mix(p.a, p.near, 0.4), k.mix(p.c, p.near, 0.45), p.near];
        k.land(p.far, [[0, 460], [300, 440], [700, 452], [1280, 430]], true); k.city(p.far, -10, 1290, 400, 440, { base: 500 });
        for (let x = -10; x < 1290;) { const u = rnd(48, 84), top = rnd(392, 424); if (x < 480 || x > 900) { k.rect(k.mix(s, [p.a, p.c, p.near][Math.floor(rnd(0, 3))], 0.2), x, top, u, 90); roof(k, slate, x - 2, x + u + 2, top - 30, top + 1, 12); panes(k, k.lit && rnd() < 0.7 ? p.glow : k.dark(s, 0.55), x + 8, x + u - 12, 14, [top + 10, top + 38], 7, 16); } x += u; }
        // The cathedral's three slim spires.
        k.rect(s, 520, 376, 156, 90); roof(k, slate, 514, 682, 336, 378, 10); panes(k, w, 532, 660, 21, [392], 9, 40, 5); for (const [x, top] of [[546, 176], [612, 196], [650, 168]]) { tower(k, s, x, 26, 318, 460, slate, top, 2); panes(k, w, x - 7, x + 3, 9, [330], 5, 22, 2); for (const t of [-13, 13]) k.poly(slate, [x + t - 3, 319], [x + t, 292], [x + t + 3, 319]); k.rect(p.glow, x - 1, top - 14, 2.5, 16); }
        // The bank's clock tower.
        k.rect(s, 756, 360, 210, 106); roof(k, slate, 750, 972, 322, 362, 16); panes(k, w, 768, 950, 22, [376, 414], 10, 26); k.rect(s, 812, 226, 54, 240); k.rect(d, 848, 226, 18, 240); k.disc(k.lit ? p.glow : p.pale, 836, 260, 15); k.line(p.ink, 2.5, [836, 260], [836, 250]); k.line(p.ink, 2.5, [836, 260], [843, 263]); panes(k, w, 822, 844, 12, [296, 340], 7, 26, 3); k.rect(k.light(s, 0.5), 807, 220, 64, 7); k.poly(slate, [808, 221], [820, 186], [858, 186], [870, 221]); k.rect(s, 828, 160, 22, 28); k.poly(slate, [824, 161], [839, 112], [854, 161]);
        // The green valley under the Adolphe Bridge.
        k.land(k.mix(p.mid, p.near, 0.6), [[0, 460], [1280, 460]]); woods(k, tones, -10, 1290, 480, 690, 16, 34, 330);
        const b = k.mix(p.pale, p.a, 0.32), spans = [[450, 950, 700, 218], [236, 366, 640, 120], [1034, 1164, 640, 120], [70, 176, 590, 84], [1224, 1330, 590, 84]]; for (const t of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 700 + t * (236 - i * 42), o = 486 + 8; spans.push([x - 15, x + 15, o + 12, 14]); }
        const big = spans.slice(0, 5), small = spans.slice(5); arches(k, b, [[-10, 460], [1290, 460], [1290, 720], [-10, 720]], big, 14);
        for (const [x0, x1, y] of small) { const m = (x0 + x1) / 2, v = 700 - 218 * Math.sqrt(1 - ((m + Math.sign(700 - m) * 15 - 700) / 250) ** 2) - 24; if (v > y + 6) { k.rect(k.dark(b, 0.5), x0, y - 14, 30, v - y + 14, [15, 15, 0, 0]); k.rect(tones[1], x0 + 5, y - 10, 25, v - y + 10, [13, 13, 0, 0]); } }
        k.ring(k.light(b, 0.4), 6, 700, 700, 254, 222, PI, TAU); for (const [a, e, y, r] of big.slice(1)) k.ring(k.light(b, 0.4), 4, (a + e) / 2, y, (e - a) / 2 + 3, r + 3, PI, TAU); for (const x of [408, 992]) { k.rect(k.light(b, 0.16), x - 26, 452, 52, 268); k.rect(k.dark(b, 0.2), x + 10, 452, 16, 268); k.rect(k.light(b, 0.5), x - 31, 446, 62, 9); }
        k.rect(k.light(b, 0.5), 0, 456, 1280, 7); k.rect(k.dark(b, 0.3), 0, 466, 1280, 4); for (let x = 4; x < 1280; x += 12) k.rect(b, x, 442, 3, 15); k.rect(k.light(b, 0.4), 0, 440, 1280, 3); lamps(k, 442, 34, 120, 270, 480, 700, 920, 1130);
        k.rect(p.pale, 700, 414, 128, 30, 8); k.rect(p.a, 700, 434, 128, 7); panes(k, pane(k, p.near), 708, 812, 17, [419], 13, 12); // the tram
        k.land(k.dark(p.b, 0.4), [[0, 700], [260, 688], [560, 716], [860, 708], [1280, 684]], true); k.curve(p.water, 26, [560, 800], [640, 760], [600, 730], [700, 712], [760, 700]); k.curve(k.light(p.near, 0.4), 9, [820, 800], [780, 750], [880, 722], [1010, 706]); woods(k, tones, -20, 420, 726, 806, 26, 46, 40); woods(k, tones, 920, 1300, 726, 806, 26, 46, 40);
      } },
      { name: 'Vianden Castle', sun: [520, 150], draw(k) {
        const { p, rnd } = k, s = plaster(k, p.a, 0.25), d = k.dark(s, 0.28), slate = k.mix(p.near, p.ink, 0.35), w = pane(k, s), tones = [k.mix(p.b, p.near, 0.3), k.mix(p.a, p.near, 0.35), k.mix(p.c, p.near, 0.4), k.dark(p.near, 0.1)];
        k.land(p.far, [[0, 420], [220, 340], [460, 400], [760, 330], [1000, 250], [1280, 290]], true); k.land(p.mid, [[0, 520], [220, 440], [420, 480], [900, 380], [1280, 350]], true); woods(k, [p.mid, k.mix(p.mid, p.near, 0.5)], -10, 1290, x => 474 - Math.max(0, x - 500) * 0.12, 610, 9, 24, 520);
        k.land(k.dark(p.near, 0.2), [[300, 700], [420, 560], [540, 420], [900, 400], [1010, 520], [1180, 700]], true);
        // The castle: tall halls with steep gables, round turrets and a ten-sided chapel.
        const hall = (x0, x1, wall, top, base, tone = s) => { k.rect(tone, x0, wall, x1 - x0, base - wall); k.poly(slate, [x0 - 3, wall + 1], [x0 + 12, top], [x1 - 12, top], [x1 + 3, wall + 1]); for (let x = x0 + 18; x < x1 - 20; x += 30) { k.poly(k.dark(slate, 0.4), [x, wall - 12], [x + 6, wall - 28], [x + 12, wall - 12]); k.rect(w, x + 3, wall - 14, 6, 8); } }, gable = (x, u, wall, top, base, tone = s) => { k.poly(tone, [x - u / 2, base], [x - u / 2, wall], [x, top], [x + u / 2, wall], [x + u / 2, base]); k.poly(k.alpha(p.ink, 0.2), [x + u * 0.2, base], [x + u * 0.2, wall - (wall - top) * 0.6], [x + u / 2, wall], [x + u / 2, base]); k.line(slate, 7, [x - u / 2 - 4, wall + 4], [x, top - 3], [x + u / 2 + 4, wall + 4]); };
        hall(640, 860, 306, 232, 470, d); tower(k, s, 648, 34, 250, 460, slate, 156);
        gable(596, 82, 336, 246, 480); panes(k, w, 570, 612, 21, [350, 396], 11, 28, 5); k.rect(w, 591, 296, 10, 24, 5);
        hall(700, 846, 320, 214, 480); panes(k, w, 716, 826, 24, [336, 384, 430], 12, 28, 6); gable(866, 92, 300, 192, 480); panes(k, w, 838, 884, 23, [316, 366, 416], 12, 30, 6); k.rect(w, 860, 246, 12, 30, 6);
        k.poly(s, [934, 480], [934, 352], [954, 344], [992, 344], [1012, 352], [1012, 480]); k.rect(d, 984, 346, 28, 134); k.poly(slate, [926, 354], [973, 246], [1020, 354]); k.poly(k.dark(slate, 0.35), [973, 246], [1020, 354], [984, 354]); panes(k, w, 942, 996, 18, [366], 9, 36, 5); k.rect(p.glow, 972, 228, 2.5, 20);
        tower(k, s, 690, 32, 300, 480, slate, 186); tower(k, s, 916, 26, 300, 480, slate, 206); panes(k, w, 686, 686, 9, [320, 370], 7, 18, 3); tower(k, s, 556, 30, 396, 520, slate, 330); tower(k, s, 1030, 28, 420, 520, slate, 356);
        k.poly(d, [500, 520], [520, 452], [700, 462], [900, 460], [1056, 474], [1080, 540]); for (let x = 522; x < 1050; x += 14) k.rect(d, x, 446 + (x - 522) * 0.046, 8, 14); stones(k, 530, 466, 1040, 500, 70, 14); if (k.lit) k.glow(p.glow, 780, 400, 260, 0.3);
        woods(k, tones, 330, 1160, x => 486 + Math.abs(x - 780) * 0.34, 660, 14, 30, 250);
        // The village along the river Our.
        for (let x = -10, i = 0; x < 1290; i++) { const u = rnd(52, 84), top = rnd(604, 636); if (x > 560 && x < 900 && i % 5 === 4) x += 20; k.rect(k.mix(s, [p.a, p.c, p.b, p.pale][i % 4], 0.35), x, top, u, 706 - top); if (i % 3) roof(k, slate, x - 3, x + u + 3, top - 34, top + 1, 9); else k.poly(slate, [x - 3, top + 1], [x + u / 2, top - 40], [x + u + 3, top + 1]); panes(k, k.lit && rnd() < 0.7 ? p.glow : k.dark(s, 0.55), x + 9, x + u - 14, 17, [top + 12, top + 46], 9, 17); x += u + rnd(-2, 10); }
        tower(k, s, 386, 36, 540, 706, slate, 450); panes(k, w, 379, 387, 11, [556], 6, 22, 3);
        k.rect(k.dark(p.near, 0.3), 0, 700, 1280, 16); k.water(714); const b = k.dark(s, 0.12); arches(k, b, [[560, 706], [720, 690], [880, 706], [880, 760], [560, 760]], [[578, 660, 748, 32], [678, 762, 748, 40], [780, 862, 748, 32]], 8); k.line(k.light(b, 0.45), 6, [540, 706], [720, 688], [900, 706]); woods(k, tones, -20, 540, 744, 806, 20, 40, 60); woods(k, tones, 900, 1300, 744, 806, 20, 40, 46);
      } },
      { name: 'Schiessentümpel waterfall', sun: false, draw(k) {
        const { p, rnd } = k, leaf = [k.mix(p.b, p.near, 0.25), k.mix(p.a, p.near, 0.3), k.mix(p.c, p.near, 0.3), k.dark(p.near, 0.05)], rock = k.mix(p.near, p.mid, 0.4), moss = k.mix(p.c, p.near, 0.25);
        // Light through a beech wood.
        k.wash(0, 640, k.mix(p.sky[1], p.near, 0.35), k.mix(p.sky[2], p.far, 0.3)); k.glow(p.glow, 700, 180, 380, 0.5); for (let i = 0; i < 26; i++) { const x = i * 52 + rnd(-16, 16), w = rnd(9, 20); k.poly(k.mix(p.far, p.sky[3], 0.25), [x, 560], [x + w * 0.2, 0], [x + w * 0.8, 0], [x + w, 560]); }
        woods(k, [k.mix(p.far, p.b, 0.3), k.mix(p.far, p.a, 0.3), p.far], -10, 1290, x => 380 - Math.abs(x - 700) * 0.28, 520, 22, 42, 170);
        for (const [x, w] of [[70, 38], [196, 28], [330, 32], [1020, 30], [1120, 42], [1236, 36]]) { k.poly(k.dark(p.near, 0.25), [x - w * 0.8, 620], [x - w * 0.42, 420], [x - w * 0.36, 0], [x + w * 0.36, 0], [x + w * 0.44, 420], [x + w * 0.9, 620]); k.poly(k.alpha(p.pale, 0.12), [x - w * 0.36, 0], [x - w * 0.1, 0], [x - w * 0.14, 600], [x - w * 0.5, 600]); }
        for (let i = 0; i < 260; i++) { const x = rnd(-10, 1290), edge = Math.max(24, Math.abs(x - 700) * 0.24 - 10); k.disc(k.alpha(leaf[i % 4], 0.92), x, rnd(-10, edge), rnd(14, 34), rnd(10, 22)); }
        // Banks of mossy sandstone.
        const bank = pts => form(k, rock, pts, () => { for (let i = 0; i < 60; i++) k.disc(k.alpha(i % 3 ? moss : p.ink, 0.35), rnd(0, 1280), rnd(380, 700), rnd(24, 70), rnd(7, 18)); });
        bank([[-10, 470], [160, 440], [330, 420], [440, 400], [470, 700], [-10, 740]]); bank([[1290, 430], [1140, 410], [1000, 396], [930, 404], [910, 700], [1290, 740]]);
        // Three cascades pour from under the rustic bridge.
        form(k, k.dark(rock, 0.3), [[430, 440], [970, 440], [990, 640], [410, 640]], () => { for (let i = 0; i < 30; i++) k.disc(k.alpha(moss, 0.5), rnd(420, 980), rnd(470, 640), rnd(20, 44), rnd(8, 16)); });
        k.rect(k.dark(p.ink, 0.2), 440, 361, 520, 113); const fall = (x0, x1, y) => { for (let x = x0; x < x1; x += 6) { const t = (x - x0) / (x1 - x0) - 0.5, o = t * 26; k.poly([p.pale, k.mix(p.pale, p.water, 0.3), k.mix(p.pale, p.water, 0.5)][Math.floor(rnd(0, 3))], [x, y], [x + 6.6, y], [x + 7 + o * 0.6, 556], [x + 8 + o, 646], [x - 1 + o, 646], [x + o * 0.6, 556]); } k.disc(p.pale, (x0 + x1) / 2, y, (x1 - x0) / 2, 6); }; fall(484, 574, 454); fall(638, 762, 446); fall(828, 912, 454);
        for (const [x, y, r] of [[602, 560, 34], [796, 566, 34], [446, 596, 40], [956, 590, 44], [610, 626, 40], [800, 628, 38]]) { k.disc(k.dark(rock, 0.1), x, y, r, r * 0.7); k.disc(moss, x - 4, y - r * 0.36, r * 0.78, r * 0.34); }
        const b = k.mix(p.pale, p.near, 0.42), top = x => 322 + ((x - 700) / 270) ** 2 * 34, deck = Array.from({ length: 19 }, (_, i) => [394 + i * 34, top(394 + i * 34)]); arches(k, b, [...deck, [1006, 470], [394, 470]], [[478, 580, 430, 46], [630, 770, 424, 62], [820, 918, 430, 46]], 12);
        k.c.save(); k.c.beginPath(); for (const [i, [x, y]] of deck.entries()) i ? k.c.lineTo(x, y) : k.c.moveTo(x, y); k.c.lineTo(1006, 366); k.c.lineTo(394, 366); k.c.clip(); stones(k, 400, 320, 1000, 366, 90, 24); k.c.restore();
        for (const [m, y, a, r] of [[529, 430, 51, 46], [700, 424, 70, 62], [869, 430, 49, 46]]) for (let i = 0; i < 9; i++) { const t = PI + (i + 0.5) / 9 * PI; k.line(k.mix(k.light(b, 0.3), p.near, rnd(0, 0.3)), 9, [m + cos(t) * (a + 4), y + sin(t) * (r + 4)], [m + cos(t) * (a + 15), y + sin(t) * (r + 15)]); }
        for (let i = 0; i < 40; i++) { const x = rnd(396, 1000); k.disc(k.alpha(moss, 0.75), x, top(x) + rnd(2, 14), rnd(10, 26), rnd(4, 9)); }
        // Its rail of gnarled branches.
        const wood = k.dark(p.b, 0.45); for (let x = 412; x < 1000; x += 42) { k.line(wood, 7, [x, top(x) + 4], [x + 2, top(x) - 46]); if (x < 950) { k.line(wood, 4.5, [x, top(x) - 6], [x + 42, top(x + 42) - 38]); k.line(wood, 4.5, [x, top(x) - 38], [x + 42, top(x + 42) - 6]); } } k.curve(wood, 8, ...deck.slice(0).map(([x, y], i) => [x, y - 44 + (i % 2) * 3]));
        k.water(636); for (let i = 0; i < 46; i++) k.disc(k.alpha(p.pale, 0.2), rnd(440, 960), rnd(632, 664), rnd(20, 60), rnd(5, 14)); for (const [r, a] of [[180, 0.3], [270, 0.2], [370, 0.14]]) k.ring(k.alpha(p.pale, a), 3, 700, 664, r, r * 0.18);
        for (const [x, y, r] of [[60, 700, 110], [210, 740, 80], [350, 700, 54], [1080, 716, 84], [1220, 700, 120], [980, 762, 60], [470, 770, 50]]) { k.disc(k.dark(rock, 0.35), x, y, r, r * 0.55); k.disc(k.dark(moss, 0.2), x - r * 0.1, y - r * 0.24, r * 0.82, r * 0.28); } for (let i = 0; i < 70; i++) k.disc(leaf[i % 3], rnd(0, 1280), rnd(664, 796), rnd(4, 8), rnd(2, 4));
        for (const [x, y] of [[40, 780], [150, 800], [1160, 796], [1260, 780]]) for (let i = -4; i < 5; i++) k.curve(k.dark(p.c, 0.35), 7, [x, y], [x + i * 16, y - 74 + Math.abs(i) * 5], [x + i * 32, y - 50 + Math.abs(i) * 14]); // ferns
      } },
    ] },
    monaco: { name: 'Monaco', base: 45, scheme: 'triadic', scenes: [
      { name: 'Port Hercule', sun: [480, 140], draw(k) {
        const { p, rnd } = k, tones = [k.mix(p.pale, p.a, 0.25), k.mix(p.a, p.pale, 0.35), k.mix(p.pale, p.near, 0.3), k.mix(p.a, p.near, 0.3), k.mix(p.pale, p.b, 0.25)];
        massif(k, p.far, [[0, 430], [110, 350], [190, 300], [300, 330], [420, 300], [520, 250], [600, 200], [680, 190], [760, 150], [880, 110], [1000, 130], [1120, 90], [1280, 120]], { shade: 0.2 });
        k.land(k.mix(p.far, p.mid, 0.6), [[0, 500], [200, 430], [460, 400], [700, 330], [960, 270], [1280, 240]], true);
        // Apartment towers stacked up the hillside, back to front, balconies on every floor.
        const flat = (x, w, top, tone, base = 672) => { k.rect(tone, x, top, w, base - top); k.rect(k.dark(tone, 0.25), x + w * 0.72, top, w * 0.28, base - top); k.rect(tone, x + w * 0.2, top - 9, w * 0.4, 10); for (let y = top + 7; y < base - 6; y += 13) { for (let u = x + 4; u < x + w - 7; u += 10) k.rect(k.lit && rnd() < 0.42 ? p.glow : k.dark(tone, 0.5), u, y, 6.5, 6.5); k.rect(k.light(tone, 0.5), x - 2, y + 7.5, w + 4, 2.2); } };
        for (const [n, hi, lo] of [[0, 0, 70], [1, 60, 130], [2, 130, 190]]) for (let x = -20, i = n; x < 1290; i++) { const w = rnd(40, 84), slope = 420 - Math.max(0, x - 100) * 0.13; if (n < 2 || x < 1060) flat(x, w, slope + rnd(hi, lo), k.mix(tones[i % 5], p.far, 0.4 - n * 0.16)); x += w + rnd(2, 26); }
        // The tallest tower: two rounded glass columns.
        for (const [x, w, top] of [[704, 46, 146], [744, 54, 118]]) { k.rect(k.mix(p.water, p.pale, 0.35), x, top, w, 500, [w / 2, w / 2, 0, 0]); k.rect(k.alpha(p.ink, 0.25), x + w * 0.64, top + w * 0.3, w * 0.36, 480); for (let y = top + 22; y < 600; y += 10) k.rect(k.alpha(k.lit && rnd() < 0.5 ? p.glow : p.pale, 0.65), x + 2, y, w - 4, 3); }
        flat(596, 72, 330, tones[0]); flat(816, 66, 300, tones[1]); flat(540, 52, 410, tones[3]); flat(890, 84, 390, tones[2]); flat(664, 80, 440, tones[1]); flat(770, 90, 456, tones[4]);
        // The Rock on the right with its old town on top.
        const cliff = k.mix(p.near, p.a, 0.3); form(k, cliff, [[1020, 690], [1050, 610], [1064, 520], [1100, 470], [1290, 456], [1290, 690]], () => { for (let i = 0; i < 26; i++) { const x = rnd(1020, 1290), y = rnd(460, 640); k.poly(k.alpha(i % 2 ? p.ink : p.pale, 0.16), [x, y], [x + 22, y + 60], [x - 12, y + 70]); } for (let i = 0; i < 26; i++) k.disc(k.alpha(k.mix(p.b, p.near, 0.4), 0.8), rnd(1040, 1290), rnd(560, 680), rnd(14, 30), rnd(8, 16)); });
        for (let x = 1086, i = 0; x < 1290; i++) { const w = rnd(30, 46), top = rnd(414, 436); k.rect(tones[i % 4], x, top, w, 480 - top); roof(k, k.mix(p.a, p.near, 0.35), x - 2, x + w + 2, top - 11, top + 1, 7); panes(k, k.lit ? p.glow : p.ink, x + 6, x + w - 9, 11, [top + 10, top + 28], 5, 9); x += w; }
        for (let x = -10; x < 1290; x += rnd(24, 44)) if (x < 1040) k.palm(k.mix(p.b, p.near, 0.25), x, 690, rnd(46, 76), rnd(-0.05, 0.1));
        k.rect(k.light(p.near, 0.4), 0, 676, 1280, 12); k.water(686);
        // Yachts at their moorings, and one very big one.
        const yacht = (x, y, s, flip) => at(k, x, y, s, () => { k.poly(p.pale, [-150, -34], [172, -44], [128, 0], [-140, 0]); k.poly(k.dark(p.pale, 0.35), [-146, -12], [140, -12], [128, 0], [-140, 0]); k.rect(p.a, -146, -14, 288, 3); k.poly(p.pale, [-116, -34], [-108, -62], [84, -62], [112, -38]); k.poly(p.pale, [-88, -62], [-80, -86], [44, -86], [72, -62]); k.poly(p.pale, [-56, -86], [-50, -104], [10, -104], [30, -86]); for (const [u, v, y0] of [[-98, 82, -55], [-72, 48, -80], [-44, 14, -99]]) k.poly(k.lit ? p.glow : p.ink, [u, y0], [v - 8, y0], [v + 4, y0 + 10], [u, y0 + 10]); k.rect(p.pale, -34, -128, 4, 26); k.rect(p.pale, -44, -118, 24, 3); for (let u = -120; u < 120; u += 24) k.disc(k.lit ? p.glow : p.ink, u, -24, 3); }, flip);
        for (let x = 20; x < 1010; x += rnd(32, 58)) { const h = rnd(46, 90), y = 704; k.rect(p.pale, x, y - h, 2.4, h); k.line(k.alpha(p.pale, 0.5), 1, [x - 16, y - 6], [x + 1, y - h], [x + 20, y - 6]); k.poly(p.pale, [x - 18, y - 9], [x + 26, y - 9], [x + 18, y], [x - 14, y]); }
        yacht(200, 734, 0.7, 1); yacht(1090, 740, 0.84, -1); yacht(640, 768, 1.25, 1); sail(k, 940, 782, 60, p.a);
      } },
      { name: 'Monte Carlo Casino', sun: [700, 130], draw(k) {
        const { p, rnd } = k, s = plaster(k, p.a, 0.32), d = k.dark(s, 0.25), hi = k.light(s, 0.55), g = k.mix(p.b, p.near, 0.2), w = pane(k, s), x = 700;
        massif(k, p.far, [[0, 440], [200, 380], [400, 400], [640, 300], [860, 240], [1040, 260], [1280, 190]], { shade: 0.16 }); for (let u = -10; u < 1290;) { const n = rnd(40, 80); if (u < 380 || u > 1000) k.building(p.mid, u, rnd(400, 500) - (u > 1000 ? 70 : 0), n, 660, 0.4); u += n + rnd(4, 20); }
        // A long lower front, then the central block with its clock between two ornate towers.
        const mansard = (x0, x1, top, base) => { k.poly(g, [x0 - 4, base + 1], [x0 + 10, top], [x1 - 10, top], [x1 + 4, base + 1]); k.rect(k.light(g, 0.4), x0 + 8, top - 3, x1 - x0 - 16, 5); for (let u = x0 + 22; u < x1 - 20; u += 38) { k.rect(hi, u - 3, top + 12, 20, base - top - 12, [10, 10, 0, 0]); k.rect(w, u + 1, top + 17, 12, base - top - 18, [6, 6, 0, 0]); } };
        k.rect(s, 380, 478, 640, 182); mansard(380, 560, 440, 478); mansard(840, 1020, 440, 478); k.rect(hi, 374, 472, 652, 8); k.rect(hi, 380, 560, 640, 5); panes(k, hi, 396, 1000, 40, [494, 576], 25, 60, 12); panes(k, w, 400, 1004, 40, [499, 581], 17, 55, 8);
        k.rect(s, 540, 400, 320, 260); k.rect(d, 540, 640, 320, 20); mansard(620, 780, 352, 402); k.rect(hi, 532, 396, 336, 9); for (let u = 546; u < 860; u += 12) k.rect(hi, u, 384, 5, 13);
        for (let i = 0; i < 3; i++) { const u = 612 + i * 88; k.rect(hi, u - 34, 430, 68, 116, [34, 34, 0, 0]); k.rect(w, u - 26, 440, 52, 106, [26, 26, 0, 0]); k.rect(hi, u - 2, 440, 4, 106); k.rect(hi, u - 26, 484, 52, 3); } for (const u of [552, 656, 744, 848]) { k.rect(hi, u - 6, 420, 12, 128); k.rect(p.glow, u - 8, 418, 16, 6); }
        // The clock, flanked by two seated figures.
        k.poly(hi, [646, 398], [656, 344], [672, 326], [728, 326], [744, 344], [754, 398]); k.disc(p.glow, x, 360, 25); k.disc(k.lit ? p.pale : p.pale, x, 360, 20); k.line(p.ink, 3, [x, 360], [x, 346]); k.line(p.ink, 3, [x, 360], [x + 10, 364]); for (const t of [-1, 1]) k.blob(k.light(g, 0.35), [x + t * 34, 398], [x + t * 30, 366], [x + t * 40, 352], [x + t * 50, 370], [x + t * 70, 392], [x + t * 34, 398]); k.dome(p.glow, x, 328, 22, 13);
        for (const u of [572, 828]) {
          k.rect(s, u - 38, 300, 76, 104); k.rect(d, u + 14, 300, 24, 104); k.rect(hi, u - 43, 296, 86, 8); k.rect(w, u - 15, 324, 30, 68, [15, 15, 0, 0]); k.rect(hi, u - 1.5, 324, 3, 68); for (const t of [-30, 24]) k.rect(hi, u + t, 306, 6, 92);
          k.rect(s, u - 30, 240, 60, 58); k.rect(d, u + 12, 240, 18, 58); panes(k, k.dark(s, 0.6), u - 23, u + 13, 18, [250], 10, 46, 5); k.rect(hi, u - 35, 234, 70, 8); for (const t of [-36, 36]) { k.rect(hi, u + t - 3, 276, 6, 22); k.disc(p.glow, u + t, 273, 5); }
          k.blob(g, [u - 33, 235], [u - 34, 206], [u - 18, 186], [u, 176], [u + 18, 186], [u + 34, 206], [u + 33, 235]); k.blob(k.dark(g, 0.3), [u + 10, 235], [u + 12, 206], [u + 8, 188], [u, 176], [u + 18, 186], [u + 34, 206], [u + 33, 235]); k.disc(hi, u, 216, 10); k.disc(k.dark(g, 0.5), u, 216, 6); k.rect(hi, u - 9, 154, 18, 24); k.dome(g, u, 155, 12, 13); k.rect(p.glow, u - 1.2, 118, 2.5, 26);
          if (k.lit) k.glow(p.glow, u, 270, 80, 0.45);
        }
        // The glass awning and front steps.
        for (let i = 0; i < 3; i++) k.rect(k.lit ? p.glow : k.dark(s, 0.6), 594 + i * 78, 584, 56, 76, [8, 8, 0, 0]); k.poly(k.mix(p.water, p.pale, 0.4), [560, 578], [586, 556], [814, 556], [840, 578]); k.rect(p.glow, 556, 576, 288, 5); for (let u = 580; u < 830; u += 22) k.line(k.alpha(p.pale, 0.7), 1.5, [u, 556], [u - 4, 577]); for (let i = 0; i < 3; i++) k.rect(k.light(s, 0.3 - i * 0.12), 560 - i * 14, 656 + i * 6, 280 + i * 28, 6);
        k.wash(672, 800, k.light(p.near, 0.3), k.dark(p.near, 0.2)); k.disc(k.mix(p.b, p.near, 0.25), 330, 748, 250, 40); k.disc(k.mix(p.b, p.near, 0.25), 1100, 746, 220, 36);
        for (let i = 0; i < 170; i++) { const t = rnd() * TAU, r = Math.sqrt(rnd()); k.disc([p.a, p.pale, p.c][i % 3], (i % 2 ? 330 : 1100) + cos(t) * r * 210, 748 + sin(t) * r * 30, 5, 4); }
        // The fountain, and a vintage car at the curb.
        k.disc(p.pale, 330, 734, 96, 18); k.disc(p.water, 330, 731, 86, 13); for (let i = -4; i < 5; i++) k.curve(k.alpha(p.pale, 0.8), 3, [330, 730], [330 + i * 9, 610 + Math.abs(i) * 10], [330 + i * 18, 730]); k.rect(p.pale, 324, 690, 12, 42);
        at(k, 700, 752, 1.15, () => { const t = k.dark(p.a, 0.1); k.disc(k.alpha(p.ink, 0.4), 0, 2, 160, 9); k.blob(t, [-140, -22], [-136, -44], [-86, -52], [-20, -54], [40, -56], [112, -52], [140, -40], [142, -18], [-140, -14]); k.poly(p.ink, [-34, -54], [-52, -80], [-49, -82], [-26, -54]); k.blob(k.light(t, 0.4), [-18, -54], [4, -70], [50, -68], [66, -54], [-18, -52]); for (const u of [-90, 92]) { k.dome(k.dark(t, 0.3), u, -18, 38, 32); k.disc(p.ink, u, -20, 24); k.disc(p.pale, u, -20, 13); for (let i = 0; i < 6; i++) k.line(p.ink, 1.5, [u, -20], [u + cos(i * PI / 3) * 13, -20 + sin(i * PI / 3) * 13]); } k.disc(k.lit ? p.glow : p.pale, -137, -40, 9); k.rect(p.pale, -150, -20, 18, 6, 3); if (k.lit) k.glow(p.glow, -146, -40, 50, 0.7); });
        for (const [u, h, l] of [[70, 330, 0.05], [170, 260, -0.05], [470, 210, -0.04], [930, 220, 0.05], [1110, 280, 0.05], [1220, 350, -0.05]]) k.palm(k.mix(p.b, p.near, 0.15), u, 752, h, l); lamps(k, 720, 90, 520, 880);
      } },
      { name: 'Oceanographic Museum', sun: [500, 150], draw(k) {
        const { p, rnd } = k, s = plaster(k, p.a, 0.22), d = k.dark(s, 0.28), hi = k.light(s, 0.55), w = pane(k, s), rock = k.mix(p.near, p.a, 0.35);
        massif(k, p.far, [[0, 470], [140, 400], [260, 420], [420, 350], [560, 360], [760, 270], [900, 200], [1060, 230], [1180, 150], [1280, 180]], { shade: 0.16 }); for (let x = 960; x < 1290;) { const n = rnd(34, 60); k.building(k.mix(p.far, p.mid, 0.6), x, rnd(270, 360), n, 520, 0.5); x += n + rnd(0, 14); }
        k.water(560, k.mix(p.water, p.sky[2], 0.2));
        // A sheer cliff with pines and agaves clinging to it.
        const face = [[330, 700], [352, 620], [390, 560], [408, 480], [440, 420], [470, 392], [940, 388], [1000, 372], [1290, 350], [1290, 700]]; form(k, rock, face, () => { for (let i = 0; i < 90; i++) { const x = rnd(330, 1290), y = rnd(380, 660), h = rnd(30, 110); k.poly(k.alpha(i % 2 ? p.ink : p.pale, 0.13), [x, y], [x + rnd(12, 34), y + h], [x - rnd(6, 26), y + h * 0.9]); } });
        const pine = [k.mix(p.b, p.near, 0.3), k.mix(p.b, p.near, 0.5), k.dark(p.b, 0.4)]; woods(k, pine, 940, 1290, x => 350 - (x - 940) * 0.05, 420, 16, 30, 90); woods(k, pine, 396, 480, x => 440 - (x - 396) * 0.6, 520, 10, 18, 26); for (let i = 0; i < 60; i++) k.disc(pine[i % 3], rnd(920, 1290), rnd(430, 640), rnd(12, 28), rnd(8, 14));
        // The museum: a colonnaded palace on tall stone footings that reach down the rock.
        k.poly(d, [500, 390], [900, 390], [890, 600], [840, 640], [560, 640], [512, 600]); for (let i = 0; i < 9; i++) { const x = 506 + i * 43.5; k.rect(s, x, 392, 24, 200 + 34 * sin(i / 8 * PI)); k.rect(k.dark(s, 0.12), x + 16, 392, 8, 200 + 34 * sin(i / 8 * PI)); } for (let i = 0; i < 8; i++) k.rect(k.dark(s, 0.55), 532 + i * 43.5, 420, 16, 66, [8, 8, 0, 0]); k.rect(hi, 494, 386, 412, 9); k.rect(hi, 500, 512, 398, 6);
        k.rect(s, 470, 236, 460, 154); k.rect(d, 896, 236, 34, 154); k.rect(hi, 464, 230, 472, 9); k.rect(hi, 470, 326, 460, 5); for (let x = 472; x < 928; x += 11) k.rect(hi, x, 220, 5, 11); panes(k, hi, 480, 584, 34, [250], 24, 68, 12); panes(k, hi, 792, 896, 34, [250], 24, 68, 12); panes(k, w, 484, 588, 34, [255], 16, 63, 8); panes(k, w, 796, 900, 34, [255], 16, 63, 8); panes(k, w, 484, 588, 34, [342], 16, 36); panes(k, w, 796, 900, 34, [342], 16, 36);
        k.rect(s, 612, 178, 176, 212); k.rect(d, 768, 178, 20, 212); k.rect(k.dark(s, 0.55), 628, 226, 144, 104); if (k.lit) k.rect(k.alpha(p.glow, 0.55), 628, 226, 144, 104); for (let i = 0; i < 6; i++) { k.rect(hi, 626 + i * 27.2, 226, 11, 104); k.rect(hi, 623 + i * 27.2, 222, 17, 6); k.rect(hi, 623 + i * 27.2, 326, 17, 6); } k.rect(hi, 606, 172, 188, 10); k.rect(hi, 612, 210, 176, 5); k.rect(s, 640, 146, 120, 28); k.rect(hi, 634, 141, 132, 7); panes(k, w, 630, 750, 24, [344], 14, 46, 7);
        for (const x of [616, 784]) { k.blob(hi, [x - 12, 173], [x - 14, 150], [x - 4, 134], [x + 5, 134], [x + 14, 150], [x + 12, 173]); k.disc(hi, x, 128, 6); } k.dome(k.mix(p.b, p.near, 0.2), 700, 142, 34, 20); k.rect(p.glow, 699, 96, 2.5, 28); if (k.lit) { k.glow(p.glow, 700, 280, 170, 0.4); k.glow(p.glow, 700, 560, 210, 0.2); }
        for (const [x, y, r] of [[340, 690, 60], [450, 676, 50], [560, 660, 54], [690, 656, 62], [830, 660, 60], [950, 672, 56], [1080, 684, 80], [1220, 690, 90]]) form(k, k.dark(rock, 0.3), [[x - r, y + 30], [x - r * 0.8, y - r * 0.3], [x - r * 0.1, y - r * 0.6], [x + r * 0.7, y - r * 0.24], [x + r, y + 30]], () => k.poly(k.alpha(p.pale, 0.16), [x - r, y + 20], [x - r * 0.7, y - r], [x, y - r], [x - r * 0.3, y + 30]));
        k.water(690); for (let i = 0; i < 56; i++) k.disc(k.alpha(p.pale, 0.36), rnd(290, 1290), rnd(686, 702), rnd(14, 48), rnd(3, 8));
        sail(k, 214, 660, 78, p.a); sail(k, 90, 610, 40, p.b); for (const [x, y, s2] of [[520, 752, 1], [604, 764, 0.8]]) at(k, x, y, s2, () => { k.blob(k.mix(p.water, p.pale, 0.42), [-52, 8], [-44, -14], [-16, -34], [14, -34], [40, -20], [54, -4], [70, 2], [54, 6], [34, -4], [10, -14], [-16, -10], [-40, 8], [-52, 8]); k.poly(k.mix(p.water, p.pale, 0.42), [-4, -30], [-8, -50], [16, -30]); k.poly(k.mix(p.water, p.pale, 0.42), [-44, 4], [-70, 6], [-56, 16], [-52, 30], [-38, 8]); }); // dolphins
        birds(k, p.pale, [420, 280, 14], [450, 256, 10], [960, 130, 12]);
      } },
    ] },
    germany: { name: 'Germany', base: 150, scheme: 'triadic', scenes: [
      { name: 'Berlin skyline', sun: [600, 130], draw(k) {
        const { p, rnd } = k, s = plaster(k, p.b, 0.24), d = k.dark(s, 0.3), g = k.mix(p.a, p.near, 0.2), x = 790;
        k.city(p.far, -10, 1290, 470, 590); k.city(p.mid, -10, 1290, 500, 610, { gap: [740, 840] });
        // The television tower: a tapering shaft, a steel ball and a striped mast.
        const t = k.mix(p.pale, p.near, 0.22); k.poly(t, [x - 28, 700], [x - 15, 610], [x - 10, 480], [x - 7.5, 276], [x + 7.5, 276], [x + 10, 480], [x + 15, 610], [x + 28, 700]); k.poly(k.dark(t, 0.35), [x + 2, 276], [x + 7.5, 276], [x + 10, 480], [x + 15, 610], [x + 28, 700], [x + 6, 700]);
        form(k, t, Array.from({ length: 32 }, (_, i) => [x + cos(i / 32 * TAU) * 34, 250 + sin(i / 32 * TAU) * 34]), () => { k.rect(k.dark(t, 0.3), x - 40, 250, 80, 50); k.disc(k.light(t, 0.6), x - 11, 236, 14, 11); for (let v = 224; v < 284; v += 10) k.rect(k.alpha(p.ink, 0.18), x - 40, v, 80, 1.5); for (let u = -30; u < 34; u += 10) k.rect(k.alpha(p.ink, 0.14), x + u, 210, 1.5, 80); k.rect(k.lit ? p.glow : p.ink, x - 40, 250, 80, 5); k.rect(k.lit ? p.glow : p.ink, x - 40, 259, 80, 4); });
        k.poly(t, [x - 11, 219], [x - 8, 196], [x + 8, 196], [x + 11, 219]); for (let i = 0; i < 9; i++) k.rect(i % 2 ? p.pale : p.b, x - 4.5 + i * 0.3, 180 - i * 16, 9 - i * 0.6, 17); k.rect(p.pale, x - 1, 32, 2, 22); if (k.lit) { k.glow(p.glow, x, 254, 90, 0.5); k.glow(p.b, x, 36, 20, 0.9); }
        // The cathedral's great dome and corner towers.
        k.rect(s, 930, 540, 250, 160); k.rect(d, 1110, 540, 70, 160); panes(k, pane(k, s), 944, 1160, 27, [562], 13, 62, 7); k.rect(k.light(s, 0.5), 924, 534, 262, 8); k.rect(s, 1000, 462, 110, 76); k.rect(d, 1070, 462, 40, 76); panes(k, k.dark(s, 0.6), 1008, 1092, 21, [476], 10, 46, 5); k.rect(k.light(s, 0.5), 994, 456, 122, 7); k.dome(g, 1055, 457, 58, 74); for (const u of [-34, -12, 12, 34]) k.ring(k.alpha(p.ink, 0.25), 2, 1055, 457, Math.abs(u), 74, u < 0 ? PI : PI * 1.5, u < 0 ? PI * 1.5 : TAU); k.rect(s, 1045, 356, 20, 30); k.dome(g, 1055, 357, 13, 16); k.rect(p.glow, 1053.5, 318, 3, 26); k.rect(p.glow, 1048, 326, 14, 3);
        for (const u of [946, 1164]) { k.rect(s, u - 18, 478, 36, 70); k.rect(k.dark(s, 0.6), u - 6, 492, 12, 36, [6, 6, 0, 0]); k.dome(g, u, 479, 21, 28); k.rect(p.glow, u - 1, 436, 2.5, 18); }
        // The Brandenburg Gate: twelve columns in six pairs, five passages, a chariot on top.
        const x0 = 330, x1 = 700, wide = x1 - x0; k.rect(k.mix(d, p.ink, 0.35), x0 + 14, 536, wide - 28, 168); for (let i = 0; i < 5; i++) { const a = x0 + 33 + i * 64 + (i > 2 ? 6 : 0) - (i < 2 ? 4 : 0), v = i === 2 ? 54 : 40; k.rect(k.mix(p.far, k.lit ? p.glow : p.pale, 0.35), a + (54 - v) / 2 - 2, 536, v, 166); }
        for (let i = 0; i < 6; i++) { const a = x0 + 12 + i * 65.2 + (i > 2 ? 4 : 0) - (i < 3 ? 4 : 0); k.rect(s, a, 540, 24, 160); k.rect(d, a + 16, 540, 8, 160); for (const u of [4, 9, 14]) k.rect(k.alpha(p.ink, 0.16), a + u, 548, 1.6, 144); k.rect(k.light(s, 0.5), a - 3, 534, 30, 8); k.rect(k.light(s, 0.3), a - 3, 694, 30, 8); }
        k.rect(s, x0, 508, wide, 28); k.rect(k.light(s, 0.5), x0 - 6, 502, wide + 12, 7); for (let u = x0 + 6; u < x1 - 8; u += 20) k.rect(d, u, 513, 8, 16); k.rect(s, x0 + 40, 470, wide - 80, 34); k.rect(k.light(s, 0.5), x0 + 34, 464, wide - 68, 7); k.rect(k.dark(s, 0.2), 440, 478, 150, 18); for (let u = 448; u < 584; u += 13) k.disc(s, u, 487, 4.5, 7);
        const m = 515, q = g; k.rect(s, 470, 448, 90, 18); for (let i = -2; i < 2; i++) at(k, m + 11 + i * 22, 449, 0.52, () => { k.blob(q, [-14, -20], [-17, -48], [-6, -62], [0, -84], [-12, -80], [-10, -92], [8, -98], [16, -76], [18, -48], [14, -20], [-14, -20]); for (const u of [-11, 8]) k.rect(q, u, -28, 6, 28); }); k.blob(q, [m - 9, 402], [m - 8, 374], [m, 360], [m + 8, 374], [m + 9, 402]); k.disc(q, m, 356, 5); for (const u of [-1, 1]) k.poly(q, [m, 376], [m + u * 26, 356], [m + u * 20, 384]); k.rect(q, m + 12, 340, 2.5, 52); k.ring(q, 2.5, m + 13, 340, 6);
        for (const [a, b] of [[262, 318], [712, 768]]) { k.rect(s, a, 596, b - a, 108); k.poly(k.light(s, 0.35), [a - 5, 597], [(a + b) / 2, 576], [b + 5, 597]); for (let u = a + 4; u < b - 6; u += 15) k.rect(k.light(s, 0.35), u, 604, 7, 98); }
        if (k.lit) k.glow(p.glow, m, 600, 240, 0.35);
        k.wash(702, 800, k.light(p.near, 0.25), k.dark(p.near, 0.2)); for (let i = -12; i < 13; i++) k.line(k.alpha(p.ink, 0.16), 2, [m + i * 60, 702], [m + i * 170, 800]); for (let i = 0; i < 5; i++) k.rect(k.alpha(p.ink, 0.12), 0, 712 + i * i * 5, 1280, 2);
        for (const u of [20, 100, 186, 870, 960, 1060, 1150, 1240]) k.tree(k.mix(p.a, p.near, u % 40 ? 0.3 : 0.45), u, 724, rnd(110, 150)); for (const [u, h, c] of [[400, 40, p.b], [420, 38, p.pale], [560, 42, p.a], [640, 44, p.c], [820, 46, p.b]]) person(k, u, 736, h, c); lamps(k, 740, 90, 230, 800);
      } },
      { name: 'Neuschwanstein Castle', sun: [540, 120], draw(k) {
        const { p, rnd } = k, s = plaster(k, p.sky[3], 0.12), d = k.dark(s, 0.26), slate = lead(k, 0.25), w = k.lit ? p.glow : k.dark(s, 0.65), trees = [k.mix(p.a, p.near, 0.35), k.mix(p.b, p.near, 0.25), k.dark(p.a, 0.5), k.mix(p.b, p.a, 0.4)];
        massif(k, p.far, [[0, 400], [100, 330], [180, 360], [300, 280], [380, 320], [500, 250], [600, 300], [760, 230], [900, 260], [1000, 150], [1070, 200], [1160, 110], [1280, 170]], { snow: 280, jag: 34 });
        k.land(p.mid, [[0, 470], [240, 420], [520, 460], [900, 420], [1280, 340]], true); k.poly(p.water, [40, 540], [300, 528], [420, 544], [380, 570], [60, 572]); for (let i = 0; i < 14; i++) k.rect(k.alpha(p.pale, 0.4), rnd(70, 340), rnd(538, 568), rnd(16, 50), 2);
        k.pines(k.mix(p.mid, p.near, 0.5), 420, 1290, 520, 40, 90, 18); k.land(k.mix(p.near, p.a, 0.2), [[0, 590], [260, 572], [420, 580], [600, 560], [1280, 500]], true);
        // The crag, then the castle from its red gatehouse to the great hall.
        form(k, k.mix(p.near, p.pale, 0.25), [[440, 720], [500, 600], [520, 520], [560, 488], [960, 486], [1010, 540], [1060, 640], [1110, 720]], () => { for (let i = 0; i < 46; i++) { const x = rnd(460, 1080), y = rnd(490, 640); k.poly(k.alpha(i % 2 ? p.ink : p.pale, 0.2), [x, y], [x + rnd(8, 24), y + rnd(50, 100)], [x - rnd(6, 20), y + 60]); } });
        const block = (x0, x1, wall, top, base, hip = 8) => { k.rect(s, x0, wall, x1 - x0, base - wall); k.rect(d, x1 - (x1 - x0) * 0.2, wall, (x1 - x0) * 0.2, base - wall); roof(k, slate, x0 - 4, x1 + 4, top, wall + 1, hip); };
        block(836, 940, 380, 342, 500); panes(k, w, 850, 920, 18, [396, 430, 462], 8, 18, 4); const red = k.mix(p.b, p.near, 0.2); k.rect(red, 936, 408, 66, 100); k.rect(k.dark(red, 0.3), 982, 408, 20, 100); for (let i = 0; i < 4; i++) k.rect(red, 936 + i * 8, 400 - i * 9, 66 - i * 16, 10); k.rect(k.dark(red, 0.6), 958, 462, 22, 46, [11, 11, 0, 0]); panes(k, w, 948, 984, 18, [422], 8, 18, 4); tower(k, s, 934, 22, 384, 510, slate, 330); tower(k, s, 1004, 24, 390, 516, slate, 334);
        // The square tower and the tall round one.
        k.rect(s, 838, 250, 46, 131); k.rect(d, 866, 250, 18, 131); for (let x = 832; x < 888; x += 10) k.rect(s, x, 236, 6, 9); k.rect(s, 832, 243, 58, 10); panes(k, w, 846, 860, 14, [272, 320], 7, 22, 4); tower(k, s, 872, 18, 214, 250, slate, 160);
        tower(k, s, 776, 38, 176, 430, null); k.rect(s, 750, 160, 52, 20, 3); k.rect(d, 782, 160, 20, 20); for (let x = 752; x < 802; x += 10) k.rect(d, x, 178, 4, 8); k.rect(s, 760, 126, 32, 36); k.rect(d, 780, 126, 12, 36); panes(k, w, 765, 781, 9, [134], 5, 18, 2); k.poly(slate, [755, 127], [776, 48], [797, 127]); k.poly(k.dark(slate, 0.35), [776, 48], [797, 127], [781, 127]); k.rect(p.glow, 775, 32, 2.5, 18); for (const y of [210, 256, 300]) k.rect(w, 768, y, 8, 20, [4, 4, 0, 0]);
        // The great hall with its high gable and corner turrets.
        block(628, 826, 296, 214, 506, 0); panes(k, w, 706, 806, 20, [312, 352, 394, 436], 10, 24, 5); for (let x = 716; x < 800; x += 34) { k.poly(s, [x - 9, 290], [x, 266], [x + 9, 290]); k.rect(w, x - 3, 276, 6, 12); } k.poly(k.light(s, 0.3), [600, 510], [600, 300], [650, 200], [700, 300], [700, 510]); k.line(slate, 6, [595, 306], [650, 196], [705, 306]); panes(k, w, 618, 670, 19, [318, 358, 440], 11, 26, 5); k.rect(w, 642, 252, 16, 34, [8, 8, 0, 0]); k.rect(d, 612, 392, 76, 34); k.rect(k.light(s, 0.5), 608, 388, 84, 6); panes(k, w, 618, 676, 14, [400], 8, 24, 4);
        for (const x of [600, 702]) { tower(k, s, x, 20, 278, 510, slate, 206); } tower(k, s, 822, 22, 276, 506, slate, 206); k.rect(k.dark(s, 0.12), 590, 492, 250, 22); if (k.lit) k.glow(p.glow, 730, 380, 230, 0.32);
        woods(k, trees, 440, 1130, x => 520 + Math.abs(x - 780) * 0.32, 690, 13, 30, 240); k.pines(k.dark(p.a, 0.55), 470, 1120, 640, 50, 100, 46);
        woods(k, trees, -20, 1300, 690, 800, 24, 48, 90); k.pines(p.ink, -10, 330, 810, 130, 270, 54); k.pines(p.ink, 1060, 1290, 810, 150, 290, 54);
      } },
      { name: 'Cologne Cathedral', sun: [500, 150], draw(k) {
        const { p, rnd } = k, s = k.mix(p.near, p.pale, 0.34), d = k.dark(s, 0.35), hi = k.light(s, 0.35), w = k.lit ? p.glow : k.dark(s, 0.6), slate = lead(k, 0.3);
        k.city(p.far, -10, 1290, 520, 620); k.city(p.mid, -10, 1290, 570, 640, { gap: [540, 1000] });
        // Great St. Martin on the left, with its stout tower and four corner turrets.
        const m = plaster(k, p.b, 0.3); k.rect(m, 206, 440, 88, 220); k.rect(k.dark(m, 0.28), 264, 440, 30, 220); panes(k, k.lit ? p.glow : k.dark(m, 0.6), 218, 268, 25, [460, 520], 12, 36, 6); k.poly(slate, [214, 441], [250, 336], [286, 441]); k.poly(k.dark(slate, 0.3), [250, 336], [286, 441], [258, 441]); for (const u of [208, 292]) tower(k, m, u, 22, 412, 660, slate, 346);
        // The nave runs off to the right, held up by flying buttresses.
        k.rect(s, 770, 470, 236, 190); k.poly(slate, [760, 472], [764, 398], [990, 398], [1012, 472]); k.rect(hi, 766, 466, 244, 5); panes(k, w, 786, 984, 27, [484], 14, 66, 7); k.rect(d, 770, 566, 250, 94); panes(k, w, 790, 988, 27, [586], 12, 50, 6); for (let x = 779; x < 1016; x += 27) { k.rect(hi, x - 3, 540, 7, 120); k.poly(hi, [x - 5, 542], [x + 0.5, 506], [x + 6, 542]); k.poly(s, [x - 3, 470], [x, 444], [x + 3, 470]); }
        k.poly(s, [872, 470], [872, 412], [904, 366], [936, 412], [936, 660], [872, 660]); k.rect(w, 892, 430, 24, 96, [12, 12, 0, 0]); k.rect(hi, 903, 430, 3, 96); k.rect(slate, 876, 330, 12, 70); k.poly(slate, [872, 332], [882, 246], [892, 332]);
        // The twin spires, each square, then eight-sided, then stone lace.
        k.rect(s, 640, 430, 80, 230); k.poly(hi, [646, 432], [680, 352], [714, 432]); k.poly(d, [656, 430], [680, 370], [704, 430]); k.rect(w, 662, 450, 36, 86, [18, 18, 0, 0]); for (const u of [673, 684]) k.rect(hi, u, 450, 2.5, 86); k.poly(hi, [652, 660], [652, 604], [680, 556], [708, 604], [708, 660]); k.rect(p.ink, 664, 602, 32, 58, [16, 16, 0, 0]);
        for (const x of [606, 754]) {
          k.rect(s, x - 46, 386, 92, 274); k.rect(d, x + 20, 386, 26, 274); for (const y of [386, 468, 556]) k.rect(hi, x - 48, y, 96, 4); for (const y of [404, 482, 576]) for (const u of [-27, 6]) { k.rect(w, x + u, y, 20, 58, [10, 10, 0, 0]); k.rect(hi, x + u + 9, y, 2, 58); k.poly(hi, [x + u - 3, y + 4], [x + u + 10, y - 16], [x + u + 23, y + 4], [x + u + 19, y + 4], [x + u + 10, y - 9], [x + u + 1, y + 4]); }
          for (const u of [-46, -18, 18, 46]) { k.rect(hi, x + u - 3, 360, 6, 300); k.poly(hi, [x + u - 5, 362], [x + u, 322], [x + u + 5, 362]); }
          k.rect(s, x - 32, 282, 64, 106); k.rect(d, x + 14, 282, 18, 106); for (const u of [-25, -7, 12]) { k.rect(k.dark(s, 0.65), x + u, 300, 12, 80, [6, 6, 0, 0]); } for (const u of [-32, -11, 11, 32]) k.poly(hi, [x + u - 5, 286], [x + u, 246], [x + u + 5, 286]);
          k.poly(s, [x - 29, 282], [x - 2, 88], [x + 2, 88], [x + 29, 282]); k.poly(d, [x + 2, 88], [x + 29, 282], [x + 8, 282]); for (let i = 0; i < 9; i++) { const y = 118 + i * 18, h = (y - 88) / 194 * 29; for (const t of h > 14 ? [-0.55, 0, 0.55] : [0]) k.disc(k.dark(s, 0.68), x + t * h, y, Math.min(4, h * 0.3), 6); for (const t of [-1, 1]) k.disc(hi, x + t * (h + 2), y, 3); k.rect(k.alpha(p.pale, 0.22), x - h, y + 9, h * 2, 1.6); } k.rect(hi, x - 1.5, 66, 3, 26); k.rect(hi, x - 7, 82, 14, 4); k.disc(hi, x, 72, 4.5);
        }
        if (k.lit) { k.glow(p.glow, 680, 470, 260, 0.3); }
        // Painted houses on the river front.
        for (let x = -8, i = 0; x < 760; i++) { const u = rnd(44, 60); house(k, [k.mix(p.b, p.pale, 0.3), k.mix(p.pale, p.a, 0.25), k.mix(p.a, p.near, 0.3), k.mix(p.c, p.pale, 0.35), k.mix(p.b, p.near, 0.25)][i % 5], x, u, rnd(596, 620), 696, 'plain'); x += u; } woods(k, [k.mix(p.a, p.near, 0.3), k.mix(p.a, p.near, 0.5)], -10, 1290, 690, 702, 9, 15, 90);
        k.rect(k.dark(p.near, 0.2), 0, 696, 1280, 18); k.water(712);
        // The Hohenzollern Bridge: three steel arches in a row, with a train crossing.
        const steel = k.mix(p.a, p.near, 0.35); for (const x of [792, 1034, 1276]) { k.rect(k.dark(p.near, 0.1), x - 17, 664, 34, 92); k.rect(k.light(p.near, 0.4), x - 22, 660, 44, 8); }
        for (let i = 0; i < 4; i++) { const u = 850 + i * 112; k.rect(p.b, u, 622, 108, 28, 5); k.rect(p.pale, u, 641, 108, 4); panes(k, pane(k, p.b), u + 7, u + 92, 14, [627], 9, 10); }
        for (const x of [913, 1155]) { for (const [r, h, t] of [[119, 128, 8], [119, 104, 5]]) k.ring(steel, t, x, 652, r, h, PI, TAU); for (let i = 1; i < 14; i++) { const u = -119 + i * 17, q = Math.sqrt(1 - (u / 119) ** 2); k.line(steel, 2.4, [x + u, 652], [x + u, 652 - 128 * q]); k.line(steel, 2, [x + u, 652 - 128 * q], [x + u + 17, 652 - 104 * Math.sqrt(Math.max(0, 1 - ((u + 17) / 119) ** 2))]); } } k.ring(steel, 8, 1397, 652, 119, 128, PI, TAU);
        k.rect(steel, 770, 650, 520, 14); k.rect(k.light(steel, 0.35), 770, 648, 520, 4);
        k.poly(p.pale, [380, 744], [690, 744], [664, 772], [400, 772]); k.rect(p.pale, 420, 720, 220, 24, 4); k.rect(p.b, 384, 752, 300, 4); panes(k, k.lit ? p.glow : p.ink, 430, 620, 19, [726], 12, 11); // a river boat
      } },
    ] },
    switzerland: { name: 'Switzerland', base: 0, scheme: 'split', scenes: [
      { name: 'Bern old town', sun: [540, 140], draw(k) {
        const { p, rnd } = k, s = plaster(k, p.b, 0.16), d = k.dark(s, 0.3), tile = k.mix(p.a, p.near, 0.4), w = k.lit ? p.glow : k.dark(s, 0.62), trees = [k.mix(p.b, p.near, 0.3), k.mix(p.b, p.near, 0.5), k.mix(p.b, p.a, 0.25)];
        massif(k, p.far, [[0, 420], [140, 350], [240, 380], [360, 310], [440, 350], [560, 280], [660, 320], [800, 250], [860, 280], [960, 170], [1020, 230], [1090, 190], [1150, 240], [1220, 180], [1280, 220]], { snow: 330, jag: 40 }); k.land(p.mid, [[0, 460], [300, 430], [640, 450], [980, 400], [1280, 410]], true);
        // The Minster: one tall openwork spire above a long roof.
        const x = 700; k.rect(s, 724, 400, 200, 100); roof(k, tile, 716, 934, 340, 402, 10); panes(k, w, 746, 906, 26, [414], 12, 50, 6); for (let u = 738; u < 926; u += 26) { k.rect(s, u - 3, 390, 6, 100); k.poly(s, [u - 5, 392], [u, 366], [u + 5, 392]); }
        k.rect(s, x - 42, 306, 84, 200); k.rect(d, x + 16, 306, 26, 200); for (const y of [324, 410]) for (const u of [-26, 4]) k.rect(w, x + u, y, 18, 62, [9, 9, 0, 0]); for (const y of [302, 394]) k.rect(k.light(s, 0.5), x - 46, y, 92, 6); for (const u of [-42, 42]) { k.rect(s, x + u - 5, 276, 10, 230); k.poly(s, [x + u - 6, 278], [x + u, 240], [x + u + 6, 278]); }
        k.rect(s, x - 29, 216, 58, 88); k.rect(d, x + 11, 216, 18, 88); for (const u of [-22, -5, 13]) k.rect(k.dark(s, 0.6), x + u, 232, 10, 64, [5, 5, 0, 0]); k.rect(k.light(s, 0.5), x - 32, 212, 64, 5); for (const u of [-28, 28]) k.poly(s, [x + u - 5, 216], [x + u, 180], [x + u + 5, 216]);
        k.poly(s, [x - 24, 213], [x - 2, 78], [x + 2, 78], [x + 24, 213]); k.poly(d, [x + 2, 78], [x + 24, 213], [x + 7, 213]); for (let i = 0; i < 6; i++) { const y = 104 + i * 19, h = (y - 78) / 135 * 24; k.disc(k.dark(s, 0.65), x, y, Math.max(1.6, h * 0.3), 6); for (const t of [-1, 1]) k.disc(k.light(s, 0.3), x + t * (h + 1.5), y, 2.8); } k.rect(p.glow, x - 1.2, 56, 2.6, 24); if (k.lit) k.glow(p.glow, x, 250, 130, 0.38);
        // The Zytglogge clock tower.
        k.rect(s, 446, 392, 62, 100); k.rect(d, 488, 392, 20, 100); k.disc(p.glow, 477, 424, 22); k.disc(k.dark(p.water, 0.2), 477, 424, 18); k.line(p.glow, 3, [477, 424], [477, 411]); k.line(p.glow, 3, [477, 424], [486, 430]); k.poly(tile, [436, 394], [454, 336], [500, 336], [518, 394]); k.poly(k.dark(tile, 0.3), [488, 336], [500, 336], [518, 394], [498, 394]); k.rect(s, 468, 312, 18, 26); k.poly(tile, [464, 313], [477, 276], [490, 313]);
        // Sandstone houses under broad tiled roofs, stepping down to the river.
        for (const [r, y0, base] of [[0, 476, 560], [1, 526, 620], [2, 582, 680]]) for (let u = -20 + r * 14, i = r; u < 1290; i++) { const wd = rnd(58, 98), top = y0 + rnd(-8, 12) + Math.abs(u - 660) * 0.055, tone = k.mix(s, [p.b, p.a, p.near, p.pale][i % 4], 0.22); k.rect(tone, u, top, wd, base + 40 - top); k.rect(k.alpha(p.ink, 0.12), u + wd * 0.86, top, wd * 0.14, base + 40 - top); if (i % 3) roof(k, k.mix(tile, p.a, rnd(0, 0.25)), u - 4, u + wd + 4, top - 38, top + 1, 14); else { k.poly(tone, [u, top + 1], [u + wd / 2, top - 36], [u + wd, top + 1]); k.line(tile, 8, [u - 4, top + 3], [u + wd / 2, top - 38], [u + wd + 4, top + 3]); } k.rect(tile, u + wd * 0.24, top - 48, 9, 24); for (let v = u + 9; v < u + wd - 12; v += 17) for (const q of [12, 44]) { k.rect(k.lit && rnd() < 0.62 ? p.glow : k.dark(tone, 0.6), v, top + q, 9, 17); if (r > 1) for (const t of [-4, 9]) k.rect(k.mix(p.b, p.near, 0.25), v + t, top + q, 4, 17); } u += wd; }
        woods(k, trees, -10, 1290, x => 664 + Math.abs(x - 660) * 0.02, 700, 13, 24, 170);
        k.water(700, k.mix(p.water, p.b, 0.2)); const b = k.dark(s, 0.14); arches(k, b, [[380, 690], [700, 660], [1020, 690], [1020, 780], [380, 780]], [[424, 560, 748, 50], [610, 790, 748, 66], [840, 976, 748, 50]], 10); k.line(k.light(b, 0.5), 7, [360, 692], [700, 658], [1040, 692]); for (const u of [585, 815]) k.poly(k.light(b, 0.16), [u - 13, 770], [u - 13, 716], [u, 700], [u + 13, 716], [u + 13, 770]); lamps(k, 672, 42, 585, 815); woods(k, trees, -20, 360, 740, 800, 22, 40, 44); woods(k, trees, 1050, 1300, 740, 800, 22, 40, 36);
      } },
      { name: 'Matterhorn', sun: [520, 140], draw(k) {
        const { p, rnd } = k, rock = k.mix(p.mid, p.near, 0.25);
        massif(k, p.far, [[0, 440], [90, 390], [170, 420], [280, 340], [350, 390], [450, 350], [520, 400], [940, 380], [1030, 300], [1100, 340], [1190, 260], [1280, 310]], { base: 580, snow: 420, jag: 30 });
        // The hooked summit: a lit east face, a shaded north face and the ridge between them.
        const horn = () => {
          form(k, k.light(rock, 0.34), [[330, 600], [430, 530], [500, 462], [548, 392], [584, 316], [610, 236], [622, 214], [640, 160], [672, 112], [694, 90], [718, 62], [738, 88], [748, 124], [746, 158], [756, 186], [768, 246], [800, 300], [834, 366], [886, 424], [950, 478], [1050, 540], [1140, 600]], () => {
            const shade = k.dark(rock, 0.38), north = [[718, 60], [726, 120], [706, 196], [722, 280], [702, 370], [728, 470], [712, 610]]; k.poly(shade, ...north, [1150, 610], [1150, 60]);
            // Snow lies on the ledges, slanting down each face.
            for (const pts of [[[604, 262], [640, 224], [664, 238], [700, 206], [688, 252], [650, 262], [630, 292], [598, 300]], [[640, 330], [690, 286], [716, 292], [700, 340], [664, 344], [636, 384], [616, 372]], [[540, 408], [574, 352], [592, 366], [606, 340], [600, 398], [570, 420], [548, 462], [506, 470]], [[566, 474], [620, 424], [648, 432], [702, 384], [712, 420], [672, 446], [650, 482], [610, 474], [580, 506]], [[640, 520], [690, 470], [722, 474], [714, 516], [676, 540]]]) k.poly(p.pale, ...pts);
            for (const pts of [[[722, 214], [744, 196], [766, 250], [748, 246], [738, 262]], [[728, 300], [752, 312], [776, 288], [806, 330], [782, 334], [766, 356], [748, 330]], [[716, 400], [760, 420], [788, 396], [830, 372], [872, 424], [830, 420], [800, 452], [770, 440], [752, 462]], [[790, 500], [840, 478], [880, 440], [950, 486], [906, 492], [880, 520], [838, 506], [806, 530]]]) k.poly(k.mix(p.pale, shade, 0.42), ...pts);
            k.poly(p.pale, [330, 610], [420, 536], [500, 500], [560, 560], [640, 530], [706, 580], [712, 620]); k.poly(k.mix(p.pale, shade, 0.35), [712, 620], [722, 566], [800, 556], [870, 580], [950, 520], [1150, 610]);
            k.poly(p.pale, [620, 206], [638, 150], [668, 104], [690, 76], [718, 56], [726, 112], [700, 104], [690, 134], [668, 126], [654, 164], [642, 160]); k.poly(k.mix(p.pale, shade, 0.25), [718, 60], [750, 90], [746, 130], [734, 112], [726, 124]);
            for (let i = 0; i < 60; i++) { const y = rnd(150, 540), h = (y - 60) * 0.55, u = 706 + rnd(-h, h); k.line(k.alpha(p.ink, 0.15), rnd(2, 4), [u, y], [u + (u - 706) * 0.12 + 5, y + rnd(18, 50)]); }
            k.line(k.alpha(p.pale, 0.6), 3, ...north);
          });
        };
        horn(); for (const [x, y, r] of [[792, 128, 44], [860, 112, 34], [920, 122, 22]]) k.disc(k.alpha(p.pale, 0.3), x, y, r * 1.5, r * 0.36); // cloud off the summit
        const shore = () => { k.land(k.mix(p.b, p.near, 0.35), [[0, 556], [220, 530], [440, 560], [700, 574], [960, 556], [1280, 520]], true); k.pines(k.dark(p.b, 0.45), -10, 420, 578, 50, 110, 24); k.pines(k.dark(p.b, 0.45), 990, 1290, 572, 50, 120, 24); }; shore();
        // Wooden chalets with stone-weighted roofs.
        for (const [x, y, v] of [[892, 574, 1], [1004, 562, 0.8], [500, 580, 0.72]]) at(k, x, y, v, () => { const wood = k.dark(p.a, 0.5); k.rect(p.pale, -34, -20, 68, 20); k.poly(wood, [-34, -18], [-34, -44], [0, -64], [34, -44], [34, -18]); k.line(k.dark(p.near, 0.4), 7, [-46, -38], [0, -66], [46, -38]); panes(k, k.lit ? p.glow : p.ink, -24, 16, 20, [-40], 9, 11); k.rect(p.a, -30, -26, 60, 4); k.rect(k.lit ? p.glow : p.ink, -5, -15, 10, 15); });
        k.water(582, k.mix(p.water, p.sky[2], 0.3)); k.reflect(582, () => { horn(); shore(); }, 0.42); for (let i = 0; i < 46; i++) k.rect(k.alpha(p.pale, 0.25), rnd(260, 1040), rnd(590, 760), rnd(30, 120), 1.6);
        k.land(k.dark(p.near, 0.25), [[0, 690], [140, 680], [300, 726], [480, 762], [660, 800]], true); k.land(k.dark(p.near, 0.25), [[780, 800], [940, 758], [1120, 716], [1280, 690]], true);
        for (let i = 0; i < 130; i++) { const left = i % 2, x = left ? rnd(0, 420) : rnd(920, 1280), y = (left ? 700 + x * 0.17 : 700 + (1280 - x) * 0.17) + rnd(4, 50), t = [p.a, p.pale, p.glow][i % 3]; k.line(k.mix(p.b, p.near, 0.3), 2.5, [x, y + 12], [x, y]); for (let j = 0; j < 5; j++) k.disc(t, x + cos(j * TAU / 5) * 4, y + sin(j * TAU / 5) * 3.4, 3); k.disc(p.ink, x, y, 1.6); }
      } },
      { name: 'Chapel Bridge, Lucerne', sun: [560, 130], draw(k) {
        const { p, rnd } = k, stone = plaster(k, p.near, 0.4), d = k.dark(stone, 0.35), tile = k.mix(p.a, p.near, 0.4), wood = k.mix(p.near, p.a, 0.22), s = plaster(k, p.b, 0.12), w = k.lit ? p.glow : k.dark(s, 0.62);
        massif(k, p.far, [[0, 410], [120, 330], [180, 350], [270, 260], [320, 300], [380, 270], [470, 350], [640, 390], [820, 350], [960, 270], [1050, 310], [1160, 220], [1280, 260]], { snow: 316, jag: 30 }); k.land(p.mid, [[0, 480], [300, 450], [640, 474], [960, 430], [1280, 440]], true);
        // The waterfront, with the Jesuit Church and its two onion domes.
        for (let x = -10, i = 0; x < 1290; i++) { const u = rnd(56, 96), top = rnd(486, 524), tone = k.mix(s, [p.a, p.b, p.c, p.pale][i % 4], 0.22); if (x + u < 916 || x > 1096) { k.rect(tone, x, top, u, 640 - top); roof(k, k.mix(tile, p.ink, rnd(0, 0.25)), x - 3, x + u + 3, top - 36, top + 1, 12); for (let v = top + 12; v < 620; v += 30) for (let q = x + 9; q < x + u - 12; q += 18) { k.rect(k.lit && rnd() < 0.6 ? p.glow : k.dark(tone, 0.6), q, v, 9, 16); k.rect(k.mix(p.b, p.near, 0.2), q - 4, v, 4, 16); k.rect(k.mix(p.b, p.near, 0.2), q + 9, v, 4, 16); } } x += u; }
        k.rect(s, 926, 440, 160, 200); k.poly(s, [956, 441], [1006, 392], [1056, 441]); k.rect(k.light(s, 0.4), 922, 500, 168, 5); panes(k, w, 976, 1024, 24, [456, 520], 13, 34, 6); k.rect(p.ink, 992, 588, 28, 52, [14, 14, 0, 0]); for (const u of [934, 1078]) { k.rect(s, u - 22, 340, 44, 300); k.rect(k.dark(s, 0.25), u + 8, 340, 14, 300); k.rect(w, u - 7, 360, 14, 38, [7, 7, 0, 0]); k.rect(k.light(s, 0.5), u - 26, 336, 52, 6); const g = k.mix(p.b, p.near, 0.15); k.blob(g, [u - 21, 337], [u - 27, 318], [u - 16, 298], [u - 6, 288], [u, 262], [u + 6, 288], [u + 16, 298], [u + 27, 318], [u + 21, 337]); k.rect(p.glow, u - 1, 246, 2.5, 20); }
        k.rect(k.light(p.near, 0.3), 0, 632, 1280, 14); k.water(644, k.mix(p.water, p.b, 0.15));
        // The eight-sided Water Tower standing in the river.
        const x = 700, tower8 = () => { form(k, stone, [[x - 60, 740], [x - 56, 316], [x + 56, 316], [x + 60, 740]], () => { k.rect(k.light(stone, 0.22), x - 60, 300, 32, 460); k.rect(k.alpha(p.ink, 0.12), x + 6, 300, 26, 460); k.rect(k.alpha(p.ink, 0.36), x + 32, 300, 40, 460); stones(k, x - 60, 320, x + 60, 740, 130, 15); }); for (const [u, y] of [[-8, 350], [-8, 440], [-44, 396], [22, 396], [-8, 530]]) k.rect(k.lit ? p.glow : p.ink, x + u, y, 11, 24, [5, 5, 0, 0]); }; tower8();
        k.rect(wood, x - 63, 284, 126, 34); k.rect(k.dark(wood, 0.35), x + 32, 284, 31, 34); panes(k, k.lit ? p.glow : p.ink, x - 52, x + 44, 19, [292], 9, 15); k.poly(tile, [x - 76, 288], [x - 46, 236], [x, 112], [x + 46, 236], [x + 76, 288]); k.poly(k.dark(tile, 0.34), [x, 112], [x + 46, 236], [x + 76, 288], [x + 32, 288], [x + 20, 236]); k.poly(k.light(tile, 0.14), [x, 112], [x - 46, 236], [x - 76, 288], [x - 30, 288], [x - 20, 236]); k.rect(p.glow, x - 1.5, 84, 3, 32); k.disc(p.glow, x, 100, 4.5);
        // The covered wooden bridge, bending past the tower, hung with flowers.
        const path = [[-20, 586], [300, 604], [560, 632], [830, 640], [1050, 612], [1300, 560]], size = i => [66, 74, 86, 90, 82, 66][i], bridge = () => { for (let i = 0; i < 5; i++) { const [a, b] = path[i], [e, f] = path[i + 1], h = size(i), g = size(i + 1), n = 6, on = t => [a + (e - a) * t, b + (f - b) * t, h + (g - h) * t];
          for (let j = 0; j < 3; j++) { const [u, v, z] = on((j + 0.5) / 3); for (const q of [-9, 9]) k.line(k.dark(wood, 0.45), 8, [u + q, v + z * 0.3], [u + q * 1.6, v + z * 1.05]); }
          k.poly(k.dark(wood, 0.65), [a, b - h * 0.2], [e, f - g * 0.2], [e, f + g * 0.5], [a, b + h * 0.5]); if (k.lit) k.poly(k.alpha(p.glow, 0.3), [a, b - h * 0.2], [e, f - g * 0.2], [e, f + g * 0.1], [a, b + h * 0.1]);
          for (let j = 0; j <= n; j++) { const [u, v, z] = on(j / n); k.line(wood, 5, [u, v - z * 0.22], [u, v + z * 0.4]); } k.poly(wood, [a, b + h * 0.12], [e, f + g * 0.12], [e, f + g * 0.44], [a, b + h * 0.44]); k.line(k.dark(wood, 0.4), 4, [a, b + h * 0.44], [e, f + g * 0.44]);
          k.poly(tile, [a, b - h * 0.16], [a, b - h * 0.72], [e, f - g * 0.72], [e, f - g * 0.16]); k.poly(k.dark(tile, 0.22), [a, b - h * 0.16], [a, b - h * 0.36], [e, f - g * 0.36], [e, f - g * 0.16]); k.line(k.light(tile, 0.3), 4, [a, b - h * 0.72], [e, f - g * 0.72]); for (let j = 0; j < 14; j++) { const [u, v, z] = on(j / 14); k.line(k.alpha(p.ink, 0.13), 2, [u, v - z * 0.7], [u, v - z * 0.18]); }
          for (let j = 0; j < 40; j++) { const [u, v, z] = on(j / 40); k.disc([p.a, k.light(p.a, 0.4), k.mix(p.b, p.near, 0.2), p.a, p.pale][j % 5], u, v + z * 0.15 + rnd(-4, 6), rnd(4.5, 7.5)); }
        } }; bridge(); k.reflect(716, tower8, 0.2); if (k.lit) k.glow(p.glow, x, 330, 150, 0.3);
        for (const [u, v, f] of [[430, 752, 1], [500, 768, 1], [330, 772, -1], [900, 756, -1]]) at(k, u, v, 1.25, () => { k.blob(p.pale, [-22, 0], [-28, -16], [0, -14], [12, -7], [12, 4], [-8, 7], [-22, 0]); k.curve(p.pale, 5, [9, -2], [22, -20], [8, -29], [17, -38]); k.poly(p.a, [16, -41], [28, -34], [16, -33]); }, f); // swans
      } },
    ] },
  });
}
