// Backgrounds for central Europe, from the Alps to the Dnipro.
{
  // --- Shared shapes: lit from the left, shaded on the right. `base` is always the foot of a thing.
  const panes = k => (k.lit ? k.p.glow : k.p.ink);
  // Draws a shape, then its part right of x again, darker.
  const shaded = (k, x, color, draw, t = 0.26) => { draw(color); k.c.save(); k.c.beginPath(); k.c.rect(x, -50, 1400, 900); k.c.clip(); draw(k.dark(color, t)); k.c.restore(); };
  const taper = (k, color, x, top, wt, base, wb) => shaded(k, x + wt * 0.14, color, q => k.poly(q, [x - wt / 2, top], [x + wt / 2, top], [x + wb / 2, base], [x - wb / 2, base]));
  const spire = (k, color, x, top, w, base) => { k.poly(color, [x, top], [x + w / 2, base], [x - w / 2, base]); k.poly(k.dark(color, 0.3), [x, top], [x + w / 2, base], [x + w * 0.1, base]); };
  const block = (k, color, x, top, w, base, much = 0) => k.building(color, x - w / 2, top, w, base, much);
  const dome = (k, color, x, y, rx, ry = rx) => shaded(k, x + rx * 0.2, color, q => k.dome(q, x, y + 0.5, rx, ry));
  const arch = (k, color, x, base, w, h) => { k.rect(color, x - w / 2, base - h + w / 2, w, h - w / 2); k.dome(color, x, base - h + w / 2 + 0.5, w / 2); };
  const lancet = (k, color, x, base, w, h) => k.poly(color, [x - w / 2, base], [x - w / 2, base - h * 0.68], [x - w * 0.28, base - h * 0.88], [x, base - h], [x + w * 0.28, base - h * 0.88], [x + w / 2, base - h * 0.68], [x + w / 2, base]);
  const grid = (k, color, x, y, w, h, nx, ny, ww, hh) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) k.rect(color, x + w * (i + 0.5) / nx - ww / 2, y + h * (j + 0.5) / ny - hh / 2, ww, hh); };
  // Windows with some of the lamps lit.
  const lamps = (k, wall, x, y, w, h, nx, ny, ww, hh) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) k.rect(k.lit && k.rnd() < 0.6 ? k.p.glow : k.dark(wall, 0.62), x + w * (i + 0.5) / nx - ww / 2, y + h * (j + 0.5) / ny - hh / 2, ww, hh); };
  const cross = (k, color, x, y, h) => { k.rect(color, x - h * 0.05, y - h, h * 0.1, h); k.rect(color, x - h * 0.24, y - h * 0.72, h * 0.48, h * 0.1); };
  const clock = (k, x, y, r) => { k.disc(k.p.pale, x, y, r); k.ring(k.p.ink, r * 0.16, x, y, r); k.line(k.p.ink, r * 0.16, [x, y - r * 0.62], [x, y], [x + r * 0.42, y + r * 0.2]); if (k.lit) k.glow(k.p.glow, x, y, r * 3, 0.4); };
  const onion = (k, color, x, y, w, h, top = 0) => {
    const { c } = k;
    shaded(k, x + w * 0.1, color, q => { c.fillStyle = q; c.beginPath(); c.moveTo(x - w * 0.36, y); c.bezierCurveTo(x - w * 0.78, y - h * 0.36, x - w * 0.3, y - h * 0.6, x - w * 0.05, y - h * 0.8); c.lineTo(x, y - h); c.lineTo(x + w * 0.05, y - h * 0.8); c.bezierCurveTo(x + w * 0.3, y - h * 0.6, x + w * 0.78, y - h * 0.36, x + w * 0.36, y); c.fill(); });
    if (top) cross(k, color, x, y - h + 2, top);
  };
  // A baroque cap: a bell, an open lantern, a bulb and a point.
  const cap = (k, color, x, y, w, h) => {
    shaded(k, x + w * 0.1, color, q => k.poly(q, [x - w * 0.56, y], [x - w * 0.46, y - h * 0.1], [x - w * 0.4, y - h * 0.24], [x - w * 0.2, y - h * 0.36], [x + w * 0.2, y - h * 0.36], [x + w * 0.4, y - h * 0.24], [x + w * 0.46, y - h * 0.1], [x + w * 0.56, y]));
    k.rect(k.light(color, 0.45), x - w * 0.16, y - h * 0.52, w * 0.32, h * 0.17); k.rect(panes(k), x - w * 0.05, y - h * 0.5, w * 0.1, h * 0.14); onion(k, color, x, y - h * 0.51, w * 0.42, h * 0.5);
  };
  // Houses: a gable facing us, or a long roof.
  const gabled = (k, wall, roof, x, base, w, h, rise) => {
    k.poly(wall, [x, base], [x, base - h], [x + w / 2, base - h - rise], [x + w, base - h], [x + w, base]); k.poly(k.dark(wall, 0.2), [x + w * 0.7, base], [x + w * 0.7, base - h - rise * 0.6], [x + w, base - h], [x + w, base]);
    k.line(roof, Math.max(4, w * 0.09), [x - w * 0.05, base - h + rise * 0.1], [x + w / 2, base - h - rise], [x + w * 1.05, base - h + rise * 0.1]);
    lamps(k, wall, x, base - h, w, h, Math.max(2, Math.round(w / 24)), Math.max(1, Math.round(h / 34)), 8, 14); k.rect(k.dark(wall, 0.6), x + w / 2 - 4, base - h - rise * 0.45, 8, 11);
  };
  const long = (k, wall, roof, x, base, w, h, rise, plain) => {
    k.rect(wall, x, base - h, w, h); k.poly(roof, [x - 5, base - h + 1], [x + rise * 0.35, base - h - rise], [x + w - rise * 0.35, base - h - rise], [x + w + 5, base - h + 1]); k.poly(k.dark(roof, 0.25), [x - 5, base - h + 1], [x + rise * 0.02, base - h - rise * 0.18], [x + w, base - h - rise * 0.18], [x + w + 5, base - h + 1]);
    if (!plain) lamps(k, wall, x, base - h, w, h, Math.max(2, Math.round(w / 24)), Math.max(1, Math.round(h / 34)), 8, 14);
  };
  // A street of old houses.
  const town = (k, x0, x1, base, lo, hi, walls, roofs, wide = 1) => { for (let x = x0, i = 0; x < x1; i++) { const w = k.rnd(44, 86) * wide, h = k.rnd(lo, hi); (k.rnd() < 0.45 ? gabled : long)(k, walls[Math.floor(k.rnd(0, walls.length))], roofs[i % roofs.length], x, base, w, h, k.rnd(0.42, 0.62) * Math.min(w, 60)); x += w + k.rnd(-1, 3); } };
  // A bridge with open arches: the view behind shows through.
  const bridge = (k, color, x0, x1, top, base, n, { pier = 0.2, deck = 14, flat = 1 } = {}) => {
    const { c } = k, s = (x1 - x0) / n, r = s * (1 - pier) / 2, rise = Math.min(r * flat, base - top - deck);
    c.fillStyle = color; c.beginPath(); c.rect(x0, top, x1 - x0, base - top);
    for (let i = 0; i < n; i++) { const m = x0 + s * (i + 0.5); c.moveTo(m - r, base); c.lineTo(m - r, top + deck + rise); c.ellipse(m, top + deck + rise, r, rise, 0, Math.PI, 0); c.lineTo(m + r, base); c.closePath(); }
    c.fill('evenodd');
    for (let i = 0; i < n; i++) k.ring(k.dark(color, 0.35), 4, x0 + s * (i + 0.5), top + deck + rise, r, rise, Math.PI, 0);
    k.rect(k.light(color, 0.3), x0, top - 3, x1 - x0, 6);
  };
  const battlement = (k, color, x0, x1, y, w = 10, h = 10) => { for (let x = x0; x < x1 - w * 0.5; x += w * 1.8) k.rect(color, x, y - h, Math.min(w, x1 - x), h + 1); };
  // Rocky mountains: each summit gets a dark side, and snow on the first `snow` of its slopes.
  const range = (k, color, pts, depth = 200, snow = 0) => {
    k.land(color, pts);
    pts.forEach(([x, y], i) => {
      const l = pts[i - 1], r = pts[i + 1]; if (!l || !r || l[1] < y || r[1] < y) return;
      const R = r[0] - x, L = x - l[0], ry = r[1] - y, ly = l[1] - y;
      k.poly(k.dark(color, 0.3), [x, y], r, [r[0] + R * 0.1, r[1] + depth * 0.35], [x + R * 0.5, y + ry + depth * 0.8], [x + R * 0.12, y + ry + depth * 0.4], [x + R * 0.3, y + ry * 0.8], [x - L * 0.08, y + ry * 0.45]);
      k.poly(k.light(color, 0.14), [x - L * 0.3, y + ly * 0.5], [x - L * 0.12, y + ly * 0.9], [x - L * 0.3, y + ly + depth * 0.4], [x - L * 0.7, y + ly + depth * 0.2]);
      if (snow) k.poly(k.p.pale, [x, y - 1], [x + R * snow, y + ry * snow], [x + R * snow * 0.7, y + ry * snow + 16], [x + R * snow * 0.4, y + ry * snow * 0.8], [x + R * 0.08, y + ry * snow * 1.5 + 14], [x - L * snow * 0.3, y + ly * snow * 0.9], [x - L * snow * 0.6, y + ly * snow + 18], [x - L * snow, y + ly * snow]);
    });
  };
  const woods = (k, colors, x0, x1, y0, y1, n, r = 24) => { for (let i = 0; i < n; i++) k.disc(colors[Math.floor(k.rnd(0, colors.length))], k.rnd(x0, x1), y0 + (y1 - y0) * i / n, k.rnd(r * 0.7, r * 1.3), k.rnd(r * 0.6, r * 1.1)); };
  const sailboat = (k, x, y, s, color) => { k.poly(k.p.pale, [x + 0.04 * s, y - s * 1.25], [x + 0.04 * s, y - s * 0.1], [x + s * 0.5, y - s * 0.1]); k.poly(color, [x - 0.03 * s, y - s * 1.12], [x - 0.03 * s, y - s * 0.1], [x - s * 0.38, y - s * 0.1]); k.poly(k.p.ink, [x - s * 0.46, y - s * 0.06], [x + s * 0.54, y - s * 0.06], [x + s * 0.36, y + s * 0.1], [x - s * 0.34, y + s * 0.1]); };
  const bird = (k, color, x, y, s) => k.curve(color, s * 0.16, [x - s, y - s * 0.35], [x - s * 0.5, y - s * 0.6], [x, y], [x + s * 0.5, y - s * 0.6], [x + s, y - s * 0.35]);
  const foam = (k, x0, x1, y, n, a = 0.45) => { for (let i = 0; i < n; i++) k.disc(k.alpha(k.p.pale, a), k.rnd(x0, x1), y + k.rnd(-5, 7), k.rnd(14, 46), k.rnd(3, 9)); };
  const lamp = (k, x, base, h) => { k.rect(k.p.ink, x - 2, base - h, 4, h); k.disc(k.lit ? k.p.glow : k.p.pale, x, base - h - 6, 8); k.rect(k.p.ink, x - 7, base - h, 14, 3); if (k.lit) k.glow(k.p.glow, x, base - h - 6, 40, 0.5); };

  art.add('europe', {
    poland: { name: 'Poland', base: 190, scheme: 'complementary', scenes: [
      { name: 'Warsaw skyline', sun: [812, 96], draw(k) {
        const { p } = k, x = 690, s = k.light(p.b, 0.35), d = k.dark(s, 0.4);
        k.city(p.far, -10, 1290, 470, 590); k.city(p.mid, -10, 1290, 480, 610, { gap: [560, 830] });
        // Glass towers: the waisted Warsaw Spire, the sail of Zlota 44 and Varso with its mast.
        const g = k.light(p.mid, 0.2); shaded(k, 455, g, q => k.poly(q, [396, 712], [408, 520], [402, 400], [392, 332], [470, 348], [464, 430], [470, 540], [486, 712])); k.rect(g, 396, 306, 3, 30); k.windows(406, 350, 56, 350, 0.5);
        shaded(k, 900, k.light(p.far, 0.15), q => k.blob(q, [842, 712], [842, 712], [842, 330], [846, 256], [880, 262], [926, 330], [930, 420], [930, 712], [930, 712], [842, 712])); k.windows(848, 300, 70, 400, 0.45);
        block(k, g, 990, 236, 92, 712, 0.5); k.poly(g, [944, 238], [1036, 190], [1036, 238]); k.rect(g, 1028, 84, 4, 110); if (k.lit) k.glow(p.b, 1030, 86, 22, 0.9);
        block(k, k.light(p.mid, 0.1), 1130, 390, 80, 712, 0.5); block(k, k.light(p.mid, 0.1), 270, 430, 70, 712, 0.4);
        // The Palace of Culture and Science, stepping up to its needle.
        for (const [u, w, top] of [[-184, 92, 600], [184, 92, 600], [-112, 70, 520], [112, 70, 520]]) { block(k, s, x + u, top, w, 712); battlement(k, s, x + u - w / 2, x + u + w / 2, top, 7, 13); lamps(k, s, x + u - w / 2, top + 14, w, 712 - top - 20, 5, Math.round((712 - top) / 26), 6, 13); }
        for (const u of [-112, 112]) { block(k, s, x + u, 484, 34, 522); spire(k, s, x + u, 440, 26, 486); }
        block(k, s, x, 268, 116, 712); for (let i = 0; i < 9; i++) { const u = x - 48 + i * 12; k.rect(d, u - 2.5, 290, 5, 330); if (k.lit) for (let y = 296; y < 612; y += 13) if (k.rnd() < 0.55) k.rect(p.glow, u - 2.5, y, 5, 8); }
        k.rect(k.light(s, 0.4), x - 62, 266, 124, 8); for (let i = 0; i < 7; i++) spire(k, s, x - 54 + i * 18, 236, 12, 268); for (const u of [-54, 54]) { block(k, s, x + u, 246, 14, 300); spire(k, s, x + u, 212, 14, 248); }
        block(k, s, x, 204, 74, 268); clock(k, x, 234, 19); for (const u of [-32, 32]) spire(k, s, x + u, 180, 11, 206);
        block(k, s, x, 168, 48, 206); grid(k, panes(k), x - 24, 172, 48, 30, 4, 1, 5, 22); k.poly(s, [x - 24, 169], [x - 8, 142], [x + 8, 142], [x + 24, 169]); spire(k, p.a, x, 40, 15, 144); k.disc(p.a, x, 136, 7);
        k.rect(k.light(s, 0.4), x - 150, 640, 300, 6); for (let i = 0; i < 8; i++) k.rect(d, x - 52 + i * 15, 652, 8, 60);
        if (k.lit) k.glow(p.glow, x, 240, 150, 0.25);
        woods(k, [p.near, k.dark(p.near, 0.2), k.light(p.near, 0.12)], -10, 1290, 690, 712, 90, 24); k.rect(p.ink, 0, 716, 1280, 8); k.water(722); k.reflect(722, () => k.rect(s, x - 60, 640, 120, 90), 0.2);
      } },
      { name: "Kraków's market square", sun: [820, 110], draw(k) {
        const { p, rnd } = k, br = k.dark(p.b, 0.12), g = p.ink, st = k.light(p.b, 0.55);
        town(k, -10, 1290, 712, 160, 240, [p.far, k.light(p.far, 0.15), p.mid], [k.dark(p.mid, 0.2)]);
        // St. Mary's: two towers of different heights with a tall gable between them.
        k.poly(k.dark(br, 0.35), [640, 440], [708, 300], [776, 440]); k.rect(br, 640, 430, 140, 280); k.poly(br, [650, 432], [708, 326], [766, 432]); lancet(k, panes(k), 708, 600, 46, 200); for (const u of [-12, 0, 12]) k.rect(br, 706 + u, 424, 3, 176); for (const y of [470, 520, 560]) k.rect(br, 684, y, 48, 3);
        const tower = (x, top, w) => { block(k, br, x, top, w, 710); for (let y = top + 24; y < 660; y += 76) { k.rect(k.light(br, 0.35), x - w / 2 - 3, y + 58, w + 6, 5); for (const u of [-w * 0.2, w * 0.2]) lancet(k, k.lit && y < top + 120 ? p.glow : k.dark(br, 0.6), x + u, y + 48, 14, 44); } };
        tower(618, 262, 84); tower(796, 340, 84);
        // The taller one: a ring of small turrets and a golden crown round the needle.
        k.rect(st, 572, 256, 92, 8); for (const u of [-38, 38]) { block(k, br, 618 + u, 214, 15, 262); spire(k, g, 618 + u, 160, 18, 216); } taper(k, br, 618, 214, 60, 262, 66); for (const u of [-19, 0, 19]) { spire(k, g, 618 + u, 150, 16, 216); lancet(k, panes(k), 618 + u, 254, 9, 32); }
        spire(k, g, 618, 48, 40, 214); k.poly(p.a, [600, 142], [597, 122], [606, 132], [612, 118], [618, 130], [624, 118], [630, 132], [639, 122], [636, 142]); k.disc(p.a, 618, 50, 5);
        // The lower one: a rounded helmet with little domes at its corners.
        k.rect(st, 750, 334, 92, 8); for (const u of [-34, 34]) onion(k, g, 796 + u, 336, 20, 40); cap(k, g, 796, 336, 62, 118);
        k.poly(k.dark(br, 0.3), [666, 712], [666, 640], [708, 606], [750, 640], [750, 712]); arch(k, panes(k), 708, 712, 30, 58);
        // The Cloth Hall with its arcade and fancy parapet.
        const w = k.light(p.a, 0.4); k.poly(k.dark(p.c, 0.2), [-10, 520], [-10, 470], [470, 470], [500, 520]); k.rect(w, -10, 516, 516, 200); k.rect(k.dark(w, 0.2), -10, 560, 516, 5);
        for (let i = 0; i < 15; i++) { const u = 2 + i * 36; k.dome(w, u, 518, 13, 17); k.rect(w, u - 2, 490, 4, 14); k.rect(k.dark(w, 0.3), u - 9, 528, 18, 24, 8); }
        for (let i = 0; i < 9; i++) { arch(k, k.dark(w, 0.6), 24 + i * 58, 716, 40, 120); if (k.lit) k.glow(p.glow, 24 + i * 58, 640, 24, 0.7); } k.poly(w, [206, 520], [206, 470], [226, 444], [248, 420], [270, 444], [290, 470], [290, 520]); arch(k, k.dark(w, 0.5), 248, 512, 24, 50);
        for (const [x, c, t] of [[866, p.a, 96], [960, p.pale, 120], [1050, k.light(p.b, 0.3), 90], [1140, k.light(p.c, 0.3), 116], [1230, p.a, 100]]) gabled(k, c, k.dark(p.c, 0.4), x, 712, 90, 130 + t, 40);
        k.wash(708, 800, k.light(p.near, 0.2), p.near); for (let i = 0; i < 70; i++) k.rect(k.alpha(p.pale, 0.16), rnd(0, 1280), rnd(714, 796), rnd(14, 40), 2);
        for (let i = 0; i < 5; i++) { const x = 545 + i * 78; k.rect(k.dark(p.c, 0.3), x, 722, 56, 18); k.poly([p.a, p.pale][i % 2], [x - 6, 698], [x + 28, 682], [x + 62, 698]); k.line(p.ink, 2, [x, 698], [x, 724]); k.line(p.ink, 2, [x + 56, 698], [x + 56, 724]); for (let j = 0; j < 9; j++) k.disc([p.a, p.b, p.pale][j % 3], x + 4 + j * 6, 720 - (j % 2) * 5, 5); }
        for (let i = 0; i < 22; i++) { const x = rnd(120, 1200), y = rnd(752, 790); k.disc(k.mix(p.pale, p.far, 0.5), x, y, 7, 4.5); k.disc(k.mix(p.pale, p.far, 0.5), x + 6, y - 5, 3); }
      } },
      { name: 'Bison in Białowieża Forest', sun: [640, 120], draw(k) {
        const { p, rnd, c } = k;
        k.wash(0, 640, p.sky[2], k.light(p.sky[3], 0.25), k.light(p.sky[3], 0.45));
        const trunks = (color, n, w, base) => { for (let i = 0; i < n; i++) { const x = (i + rnd(0.1, 0.9)) * 1280 / n, t = rnd(w * 0.7, w * 1.3); shaded(k, x + t * 0.2, color, q => k.poly(q, [x - t * 0.4, -5], [x + t * 0.4, -5], [x + t * 0.5, base - 30], [x + t * 1.1, base], [x - t * 1.1, base], [x - t * 0.5, base - 30])); for (let j = 0; j < 3; j++) { const y = rnd(20, 330), s = rnd() < 0.5 ? -1 : 1; k.line(color, t * 0.18, [x, y], [x + s * rnd(40, 90), y - rnd(20, 60)]); } } };
        trunks(k.mix(p.far, p.sky[3], 0.45), 22, 14, 560); woods(k, [k.mix(p.far, p.sky[3], 0.35), k.mix(p.far, p.sky[3], 0.5)], -10, 1290, -10, 90, 70, 44);
        k.land(k.mix(p.far, p.sky[3], 0.3), [[0, 540], [320, 520], [700, 548], [1280, 520]], true); k.glow(p.glow, 660, 380, 380, 0.35);
        trunks(p.far, 13, 24, 600); woods(k, [p.far, k.light(p.far, 0.12)], -10, 1290, -10, 60, 60, 46); k.land(p.mid, [[0, 590], [300, 566], [760, 590], [1280, 560]], true);
        for (let i = 0; i < 70; i++) { const x = rnd(0, 1280), y = rnd(585, 640); for (const a of [-1, -0.5, 0, 0.5, 1]) k.curve(k.light(p.mid, 0.18), 3, [x, y], [x + a * 14, y - 26], [x + a * 34, y - 20 + Math.abs(a) * 10]); }
        // One big bull, head low, facing left.
        const beast = (x, y, s, far) => {
          const m = far ? k.mix(p.b, p.near, 0.6) : k.dark(p.b, 0.35), d = k.dark(m, 0.4), at = (...q) => q.map(([u, v]) => [x + u * s, y + v * s]);
          for (const [u, w] of [[-70, 1], [128, 0.9]]) k.poly(d, ...at([u - 18 * w, -80], [u + 26 * w, -80], [u + 12, -34], [u + 14, 2], [u - 10, 2], [u - 8, -34]));
          k.blob(m, ...at([196, -120], [186, -168], [120, -192], [40, -200], [-20, -238], [-80, -262], [-140, -232], [-170, -186], [-166, -90], [-130, -50], [-60, -56], [40, -72], [120, -78], [170, -70], [196, -120]));
          k.blob(k.light(m, 0.12), ...at([170, -150], [120, -182], [40, -192], [-20, -228], [-70, -250], [-90, -220], [0, -190], [80, -170], [170, -150]));
          for (const [u, w] of [[-116, 1], [160, 1]]) k.poly(k.dark(m, 0.12), ...at([u - 30 * w, -110], [u + 34 * w, -110], [u + 14, -40], [u + 15, 6], [u - 13, 6], [u - 12, -40]));
          k.curve(d, 7 * s, ...at([194, -150], [212, -120], [206, -70])); k.disc(d, x + 206 * s, y - 62 * s, 8 * s, 16 * s);
          k.blob(d, ...at([-120, -240], [-176, -222], [-214, -176], [-238, -120], [-248, -88], [-234, -72], [-212, -74], [-196, -56], [-184, -16], [-160, -34], [-120, -44], [-96, -120], [-120, -240])); // the shaggy head and beard
          k.disc(k.light(d, 0.25), x - 238 * s, y - 84 * s, 13 * s, 11 * s); k.disc(p.ink, x - 243 * s, y - 86 * s, 4 * s); k.disc(p.ink, x - 208 * s, y - 132 * s, 5 * s); k.disc(p.pale, x - 209.5 * s, y - 134 * s, 1.6 * s);
          k.poly(m, ...at([-152, -190], [-122, -196], [-134, -172])); k.curve(p.pale, 9 * s, ...at([-184, -200], [-206, -208], [-204, -240])); k.curve(p.pale, 7 * s, ...at([-160, -212], [-172, -226], [-166, -250]));
        };
        beast(1040, 622, 0.52, true); beast(330, 616, 0.42, true); k.land(p.near, [[0, 660], [340, 640], [720, 668], [1280, 636]], true); beast(716, 706, 1.24);
        for (let i = 0; i < 130; i++) { const x = rnd(0, 1280), y = rnd(700, 800); for (const a of [-1, -0.4, 0.4, 1]) k.curve(i % 3 ? k.light(p.near, 0.16) : k.dark(p.near, 0.3), 3.5, [x, y], [x + a * 14, y - 30], [x + a * 36, y - 22 + Math.abs(a) * 12]); }
        k.rect(p.ink, 40, -5, 76, 810); k.rect(k.light(p.ink, 0.15), 40, -5, 20, 810); k.rect(p.ink, 1180, -5, 60, 810); k.poly(p.ink, [20, 800], [40, 700], [116, 700], [150, 800]); k.poly(p.ink, [1160, 800], [1180, 720], [1240, 720], [1262, 800]);
      } },
    ] },

    czechia: { name: 'Czechia', base: 120, scheme: 'triadic', scenes: [
      { name: 'Prague skyline', sun: [560, 130], draw(k) {
        const { p, rnd } = k, st = k.mix(p.far, p.pale, 0.35), g = k.dark(p.c, 0.3), red = [p.b, k.dark(p.b, 0.18), k.dark(p.b, 0.3)];
        k.land(p.far, [[0, 460], [240, 400], [480, 366], [1000, 360], [1280, 430]], true);
        // St. Vitus: two western spires, the great south tower, and the long choir.
        const sp = k.dark(st, 0.28); k.poly(sp, [650, 300], [664, 226], [880, 226], [904, 300]); k.rect(st, 650, 296, 250, 76); for (let i = 0; i < 9; i++) { const u = 786 + i * 14; lancet(k, k.dark(st, 0.55), u, 366, 8, 58); k.rect(st, u + 5, 276, 4, 96); spire(k, st, u + 7, 254, 7, 278); }
        for (const u of [636, 674]) { block(k, st, u, 218, 28, 372); for (const y of [244, 300]) lancet(k, k.dark(st, 0.55), u, y + 40, 9, 36); for (const e of [-13, 13]) spire(k, st, u + e, 184, 8, 220); spire(k, sp, u, 118, 25, 220); }
        block(k, st, 738, 190, 50, 372); for (const y of [214, 276]) for (const e of [-10, 10]) lancet(k, k.dark(st, 0.55), 738 + e, y + 50, 10, 46); clock(k, 738, 282, 12); k.rect(k.light(st, 0.3), 708, 186, 60, 6); for (const e of [-24, 24]) onion(k, g, 738 + e, 188, 13, 34); cap(k, g, 738, 188, 46, 118); 
        // The palace along the ridge.
        const w = k.light(p.a, 0.35); k.rect(w, 420, 366, 620, 62); k.poly(k.dark(p.b, 0.2), [412, 368], [424, 346], [1036, 346], [1048, 368]); lamps(k, w, 424, 370, 612, 54, 36, 2, 7, 13); k.rect(k.light(w, 0.4), 420, 396, 620, 2);
        k.land(p.mid, [[0, 520], [300, 440], [420, 426], [1040, 426], [1160, 450], [1280, 500]]); woods(k, [p.mid, k.light(p.mid, 0.1), k.dark(p.mid, 0.12)], 330, 1180, 426, 480, 90, 22);
        // The Lesser Town, with St. Nicholas's dome and belfry.
        town(k, 260, 1290, 540, 24, 50, [w, p.pale, k.light(p.b, 0.4)], red); block(k, w, 500, 440, 62, 600); k.rect(k.light(w, 0.4), 464, 438, 72, 5); dome(k, g, 500, 439, 34, 44); block(k, w, 500, 376, 15, 398); onion(k, g, 500, 377, 18, 38); block(k, w, 556, 402, 26, 600); lancet(k, panes(k), 556, 440, 9, 28); cap(k, g, 556, 402, 24, 62);
        town(k, -10, 1290, 610, 30, 62, [w, p.pale, k.light(p.a, 0.2), k.light(p.b, 0.4)], red);
        // Charles Bridge, its towers and its statues.
        for (const [x, t, h] of [[226, 470, 74], [146, 508, 56]]) { block(k, k.dark(st, 0.2), x, t, 54, 660); arch(k, k.dark(st, 0.6), x, 640, 26, 60); k.rect(st, x - 31, t - 4, 62, 7); shaded(k, x, k.dark(p.ink, 0), q => k.poly(q, [x - 30, t - 3], [x - 10, t - h], [x + 10, t - h], [x + 30, t - 3])); for (const e of [-27, 27]) spire(k, p.ink, x + e, t - 34, 11, t); }
        k.rect(k.alpha(p.ink, 0.35), 0, 604, 1280, 130); k.water(690); const b = k.mix(p.near, p.a, 0.42); bridge(k, b, 170, 1290, 632, 724, 9, { pier: 0.24, deck: 22, flat: 0.72 });
        for (let i = 0; i < 10; i++) { const x = 170 + i * 124.4; k.poly(k.light(b, 0.16), [x - 17, 740], [x - 12, 664], [x + 12, 664], [x + 17, 740], [x, 752]); k.rect(b, x - 8, 610, 16, 22); k.poly(p.ink, [x - 7, 611], [x - 5, 588], [x, 578], [x + 5, 588], [x + 7, 611]); k.disc(p.ink, x, 576, 4.5); if (i % 2) lamp(k, x + 62, 630, 26); }
        k.poly(k.dark(p.mid, 0.4), [0, 800], [0, 624], [170, 632], [182, 740], [240, 800]); woods(k, [p.mid, k.dark(p.mid, 0.25), k.light(p.mid, 0.1)], -10, 150, 640, 790, 46, 26);
        for (const [x, y] of [[560, 768], [612, 776], [760, 764]]) { k.blob(p.pale, [x - 18, y - 4], [x - 8, y - 10], [x + 12, y - 9], [x + 22, y - 16], [x + 16, y + 4], [x - 10, y + 5], [x - 18, y - 4]); k.curve(p.pale, 4, [x - 13, y - 2], [x - 20, y - 16], [x - 12, y - 24], [x - 22, y - 23]); }
        for (let i = 0; i < 5; i++) bird(k, k.alpha(p.pale, 0.7), rnd(880, 1180), rnd(150, 290), 11);
      } },
      { name: 'Český Krumlov', sun: [832, 96], draw(k) {
        const { p, rnd } = k, x = 690, red = [p.b, k.dark(p.b, 0.16), k.dark(p.b, 0.3)], w = k.light(p.a, 0.45), g = k.dark(p.c, 0.25);
        k.land(p.far, [[0, 430], [260, 350], [560, 392], [900, 320], [1280, 372]], true); woods(k, [k.dark(p.far, 0.15), k.dark(p.far, 0.25)], -10, 1290, 420, 500, 110, 26);
        k.poly(k.dark(p.mid, 0.05), [120, 640], [200, 500], [330, 486], [900, 488], [960, 640]); for (let i = 0; i < 26; i++) { const u = rnd(200, 880), v = rnd(505, 600); k.poly(k.light(p.mid, i % 2 ? 0.2 : 0.08), [u, v], [u + 18, v - 14], [u + 46, v - 8], [u + 40, v + 26], [u + 12, v + 30]); }
        // The long castle on its rock.
        long(k, w, red[1], 210, 500, 190, 96, 44); long(k, k.light(p.b, 0.55), red[0], 390, 500, 150, 72, 38); long(k, w, red[2], 530, 500, 100, 104, 40); long(k, p.pale, red[1], 756, 500, 130, 62, 36);
        // The round painted tower: solid below, an open gallery, then a copper cap with four turrets.
        const t = k.light(p.b, 0.4); shaded(k, x + 22, t, q => k.rect(q, x - 58, 296, 116, 216)); for (const y of [338, 410, 470]) { k.rect(p.pale, x - 60, y - 4, 120, 5); for (const u of [-34, 0, 34]) { k.rect(k.dark(t, 0.45), x + u - 8, y + 14, 16, 26, 2); k.rect(p.a, x + u - 12, y + 9, 24, 3); } } for (let i = 0; i < 10; i++) k.disc(p.a, x - 52 + i * 11.5, 322, 3.6);
        k.rect(p.pale, x - 70, 286, 140, 13); k.rect(panes(k), x - 60, 236, 120, 50); for (let i = 0; i < 8; i++) k.rect(p.pale, x - 62 + i * 17.1, 238, 6, 50); for (let i = 0; i < 7; i++) k.ring(p.pale, 5, x - 50.4 + i * 17.1, 246, 8, 9, Math.PI, 0); k.rect(p.pale, x - 68, 226, 136, 13); for (let i = 0; i < 20; i++) k.rect(p.pale, x - 60 + i * 6.3, 272, 2, 15);
        block(k, t, x, 184, 78, 228); clock(k, x, 206, 15); for (const u of [-52, 52]) { block(k, t, x + u, 192, 20, 228); onion(k, g, x + u, 194, 23, 46); } k.rect(p.pale, x - 44, 180, 88, 6); cap(k, g, x, 182, 74, 132); if (k.lit) k.glow(p.glow, x, 258, 110, 0.4);
        // St. Vitus church and the old town in the river's bend.
        block(k, p.pale, 1010, 392, 46, 640); for (const y of [420, 480]) lancet(k, panes(k), 1010, y + 36, 13, 34); for (const u of [-19, 19]) spire(k, p.ink, 1010 + u, 356, 10, 394); spire(k, p.ink, 1010, 268, 40, 394); k.poly(red[2], [1020, 520], [1040, 440], [1150, 440], [1170, 520]); k.rect(p.pale, 1030, 516, 134, 90); for (let i = 0; i < 5; i++) lancet(k, panes(k), 1050 + i * 24, 586, 11, 54);
        town(k, -10, 1290, 622, 40, 74, [w, p.pale, k.light(p.b, 0.5), k.light(p.c, 0.45)], red); town(k, 20, 1290, 684, 40, 70, [w, p.pale, k.light(p.b, 0.35), p.a], red, 1.15);
        k.rect(k.dark(p.near, 0.1), 0, 680, 1280, 24); for (let i = 0; i < 40; i++) k.rect(k.alpha(p.pale, 0.14), i * 33 + (i % 2) * 8, 684 + (i % 3) * 6, 22, 4); k.water(700); k.reflect(700, () => { for (let i = 0; i < 20; i++) k.rect([w, p.b, p.pale][i % 3], i * 66, 640, 50, 60); }, 0.2);
        for (const [u, v, q] of [[640, 756, p.a], [420, 742, p.b], [1010, 764, p.c]]) { k.blob(q, [u - 62, v - 12], [u - 40, v + 8], [u, v + 12], [u + 40, v + 8], [u + 62, v - 12], [u + 30, v - 1], [u - 30, v - 1], [u - 62, v - 12]); for (const e of [-22, 20]) { k.rect(p.ink, u + e - 6, v - 24, 12, 24, 5); k.disc(p.pale, u + e, v - 30, 6); k.line(p.pale, 3, [u + e - 12, v - 20], [u + e + 16, v + 14]); } }
      } },
      { name: 'Pravčická Gate', sun: [690, 330], draw(k) {
        const { p, rnd, c } = k, r = k.mix(p.a, p.b, 0.35), wood = k.dark(p.mid, 0.45);
        // Table hills and forest as far as you can see.
        k.land(p.far, [[0, 470], [300, 440], [560, 452], [620, 410], [770, 408], [820, 452], [1280, 430]]); k.land(k.mix(p.far, p.mid, 0.5), [[0, 500], [200, 440], [330, 438], [380, 500], [900, 520], [1280, 470]]);
        k.land(p.mid, [[0, 560], [300, 530], [640, 566], [960, 530], [1280, 560]], true); k.pines(k.dark(p.mid, 0.1), -10, 1290, 620, 40, 80, 20);
        // The great sandstone arch.
        const top = [[360, 800], [388, 640], [380, 520], [410, 420], [404, 330], [440, 270], [500, 250], [560, 214], [650, 204], [740, 216], [850, 208], [930, 222], [980, 214], [1040, 250], [1150, 240], [1290, 210], [1290, 800]], hole = [[900, 800], [872, 700], [880, 600], [866, 500], [846, 420], [800, 364], [730, 336], [660, 326], [590, 338], [544, 372], [524, 440], [532, 520], [514, 610], [528, 700], [510, 800]];
        const rock = q => { c.fillStyle = q; c.beginPath(); top.concat([[1290, 800]], hole).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
        rock(r); c.save(); c.beginPath(); top.concat(hole).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
        for (let y = 216; y < 800; y += 26) k.curve(k.alpha(y % 3 ? k.dark(r, 0.5) : p.pale, 0.24), rnd(4, 11), ...Array.from({ length: 12 }, (_, i) => [340 + i * 88, y + rnd(-9, 9)]));
        k.poly(k.dark(r, 0.4), [524, 440], [544, 372], [590, 338], [660, 326], [730, 336], [800, 364], [846, 420], [866, 500], [880, 600], [872, 700], [900, 800], [950, 800], [920, 690], [930, 580], [910, 480], [880, 396], [820, 332], [740, 304], [660, 296], [580, 306], [520, 344], [500, 440]);
        k.poly(k.dark(r, 0.25), [1040, 250], [1060, 400], [1030, 520], [1070, 800], [1290, 800], [1290, 210], [1150, 240]); for (let i = 0; i < 34; i++) { const x = rnd(390, 1270), y = rnd(230, 780), l = rnd(30, 90); k.line(k.alpha(p.ink, 0.22), rnd(2, 5), [x, y], [x + rnd(-8, 8), y + l]); }
        for (const [x, y] of [[440, 470], [470, 610], [1120, 460], [980, 560], [1180, 620], [430, 720]]) k.poly(k.light(r, 0.24), [x, y], [x + 34, y - 18], [x + 62, y - 6], [x + 50, y + 40], [x + 12, y + 48]);
        c.restore(); for (const [x, y, h] of [[470, 262, 46], [520, 246, 62], [600, 212, 40], [880, 214, 52], [1000, 232, 66], [1090, 250, 80], [1160, 242, 60], [1230, 228, 90]]) k.pine(wood, x, y, h);
        // The Falcon's Nest, the little chateau beside it.
        const w = k.light(p.a, 0.6); k.poly(k.dark(r, 0.2), [230, 800], [260, 640], [470, 632], [510, 800]); long(k, w, k.dark(p.c, 0.3), 262, 644, 176, 84, 46); gabled(k, w, k.dark(p.c, 0.3), 320, 644, 62, 96, 50); block(k, w, 262, 536, 34, 644); spire(k, k.dark(p.c, 0.3), 262, 474, 42, 538); block(k, w, 440, 544, 34, 644); spire(k, k.dark(p.c, 0.3), 440, 482, 42, 546); for (let x = 240; x < 480; x += 14) k.rect(w, x, 634, 3, 16); k.rect(w, 238, 632, 240, 4);
        k.land(wood, [[0, 720], [220, 690], [520, 742], [700, 720], [930, 752], [1280, 700]], true); k.pines(wood, -10, 330, 730, 60, 130, 30); k.pines(wood, 930, 1290, 740, 60, 140, 32); k.pines(p.ink, -10, 1290, 806, 50, 100, 34);
        for (const [x, q] of [[668, p.b], [706, p.pale]]) { k.line(p.ink, 6, [x - 5, 728], [x - 3, 704]); k.line(p.ink, 6, [x + 6, 728], [x + 3, 704]); k.rect(q, x - 8, 676, 16, 32, 6); k.disc(p.pale, x, 668, 7); k.rect(p.a, x - 16, 678, 10, 22, 4); k.line(p.ink, 2.5, [x + 16, 730], [x + 12, 688]); }
      } },
    ] },

    slovakia: { name: 'Slovakia', base: 270, scheme: 'square', scenes: [
      { name: 'Bratislava skyline', sun: [640, 110], draw(k) {
        const { p, rnd } = k, x = 730, w = k.light(p.pale, 0), red = [p.b, k.dark(p.b, 0.18), k.dark(p.b, 0.32)];
        k.land(p.far, [[0, 520], [240, 450], [520, 470], [900, 420], [1280, 480]], true); k.city(p.far, 900, 1290, 440, 520);
        k.land(p.mid, [[330, 712], [430, 560], [540, 440], [620, 410], [860, 408], [960, 470], [1080, 580], [1290, 620]]);
        // The castle: a square white block with a tower at each corner, one of them bigger.
        for (const [u, t, s] of [[-86, 214, 40], [70, 206, 40]]) { block(k, k.dark(w, 0.3), x + u, t, s, 400); k.poly(k.dark(red[2], 0.2), [x + u - s * 0.6, t], [x + u - s * 0.18, t - 34], [x + u + s * 0.18, t - 34], [x + u + s * 0.6, t]); }
        k.rect(w, x - 122, 252, 244, 168); k.poly(red[1], [x - 128, 254], [x - 96, 214], [x + 96, 214], [x + 128, 254]); lamps(k, w, x - 100, 264, 200, 140, 9, 4, 9, 18); k.rect(k.dark(w, 0.2), x - 122, 326, 244, 3);
        for (const [u, t, s] of [[-124, 206, 50], [126, 176, 62]]) { block(k, w, x + u, t, s, 420); k.rect(k.dark(w, 0.25), x + u - s * 0.58, t - 3, s * 1.16, 6); k.poly(red[0], [x + u - s * 0.62, t - 2], [x + u - s * 0.2, t - s * 0.8], [x + u + s * 0.2, t - s * 0.8], [x + u + s * 0.62, t - 2]); k.poly(k.dark(red[0], 0.3), [x + u + s * 0.05, t - 2], [x + u + s * 0.05, t - s * 0.8], [x + u + s * 0.2, t - s * 0.8], [x + u + s * 0.62, t - 2]); lamps(k, w, x + u - s / 2, t + 10, s, 190, 2, 5, 9, 16); }
        const wall = k.light(p.mid, 0.35); k.poly(wall, [560, 420], [900, 416], [912, 452], [548, 456]); battlement(k, wall, 560, 900, 418, 12, 9); woods(k, [p.mid, k.light(p.mid, 0.12), k.dark(p.mid, 0.12)], 430, 1100, 470, 610, 130, 24);
        // St. Martin's Cathedral and the old town.
        k.poly(red[2], [1000, 540], [1022, 466], [1140, 466], [1164, 540]); k.rect(w, 1004, 538, 158, 90); for (let i = 0; i < 6; i++) lancet(k, panes(k), 1022 + i * 25, 610, 11, 60); block(k, w, 986, 410, 48, 640); for (const y of [440, 510]) lancet(k, panes(k), 986, y + 40, 14, 38); spire(k, p.ink, 986, 290, 46, 412); k.disc(p.a, 986, 290, 6);
        town(k, 560, 1290, 662, 36, 78, [w, k.light(p.a, 0.55), k.light(p.c, 0.45), k.light(p.b, 0.6)], red); k.city(k.dark(p.mid, 0.1), -10, 330, 510, 600, { base: 700 }); woods(k, [p.near, k.dark(p.near, 0.2)], -10, 420, 660, 690, 40, 24);
        // The bridge that hangs from one leaning tower, with a restaurant like a flying saucer on top.
        k.water(676); const b = k.light(p.c, 0.3), d = k.dark(b, 0.4);
        for (const e of [650, 830, 1030]) k.line(k.alpha(p.pale, 0.8), 3, [478, 372], [e, 652]); for (const e of [250, 330]) k.line(k.alpha(p.pale, 0.8), 4, [478, 372], [e, 652]);
        k.poly(d, [470, 350], [492, 350], [446, 712], [418, 712]); k.poly(b, [462, 350], [480, 350], [404, 712], [376, 712]); k.rect(b, 420, 520, 48, 13);
        k.poly(b, [446, 352], [508, 352], [536, 326], [418, 326]); k.disc(b, 477, 324, 72, 15); k.rect(panes(k), 416, 306, 122, 13, 5); for (let i = 1; i < 10; i++) k.rect(b, 416 + i * 12.2, 306, 2.5, 13); k.disc(d, 477, 304, 66, 8); k.rect(b, 474, 262, 4, 40); if (k.lit) k.glow(p.glow, 477, 312, 110, 0.5);
        k.rect(b, -10, 648, 1300, 9); k.rect(d, -10, 657, 1300, 13); for (let i = 0; i < 33; i++) k.rect(k.lit ? p.glow : p.pale, i * 40, 640, 3, 8); for (let i = 0; i < 6; i++) k.rect([p.a, p.b, p.pale][i % 3], 560 + i * 120, 636, 26, 12, 4);
        k.poly(d, [350, 712], [500, 712], [480, 736], [370, 736]); k.poly(p.pale, [640, 738], [900, 738], [872, 766], [664, 766]); k.rect(p.pale, 676, 712, 180, 27, 4); lamps(k, p.pale, 680, 714, 172, 22, 10, 1, 12, 11); k.rect(p.b, 644, 746, 248, 5);
      } },
      { name: 'Štrbské Pleso in the High Tatras', sun: [560, 100], draw(k) {
        const { p } = k, wood = k.dark(p.mid, 0.38);
        range(k, k.mix(p.far, p.sky[3], 0.35), [[-20, 400], [80, 300], [170, 360], [280, 270], [380, 330], [470, 250], [560, 330], [700, 300], [900, 320], [1000, 220], [1090, 300], [1180, 230], [1300, 330]], 160, 0.35);
        range(k, p.far, [[-20, 520], [90, 420], [180, 460], [300, 350], [360, 392], [450, 300], [520, 350], [610, 220], [650, 262], [716, 132], [770, 220], [806, 196], [880, 300], [950, 250], [1040, 370], [1130, 320], [1300, 460]], 240, 0.5);
        range(k, k.dark(p.far, 0.18), [[-20, 560], [200, 480], [330, 520], [480, 430], [600, 510], [820, 420], [960, 500], [1120, 440], [1300, 540]], 120, 0.22);
        k.land(p.mid, [[0, 560], [280, 530], [640, 556], [980, 520], [1280, 550]], true); k.pines(k.dark(p.mid, 0.15), -10, 1290, 590, 50, 90, 18);
        // The grand hotel on the shore.
        const w = k.light(p.a, 0.6), r = k.dark(p.b, 0.2); const hotel = () => { long(k, w, r, 760, 606, 280, 92, 52); for (const x of [806, 900, 990]) gabled(k, w, r, x - 24, 606, 56, 100, 44); block(k, w, 756, 450, 56, 606); lamps(k, w, 728, 456, 56, 150, 2, 4, 10, 18); spire(k, r, 756, 356, 72, 452); for (const u of [-28, 28]) spire(k, r, 756 + u, 410, 16, 452); block(k, w, 1046, 484, 46, 606); spire(k, r, 1046, 410, 60, 486); }; hotel();
        k.pines(wood, -10, 740, 612, 60, 130, 22); k.pines(wood, 1050, 1290, 612, 70, 140, 22); k.rect(k.light(wood, 0.25), 0, 606, 1280, 7);
        k.water(612); k.reflect(612, () => { k.poly(p.far, [480, 612], [610, 480], [716, 420], [860, 500], [960, 612]); k.pines(wood, -10, 740, 612, 60, 130, 24); hotel(); }, 0.3);
        // Rowing boats, and one with a couple aboard.
        const boat = (x, y, s, q) => { k.blob(q, [x - 100 * s, y - 26 * s], [x - 76 * s, y + 10 * s], [x, y + 18 * s], [x + 76 * s, y + 10 * s], [x + 104 * s, y - 28 * s], [x + 60 * s, y - 8 * s], [x - 60 * s, y - 8 * s], [x - 100 * s, y - 26 * s]); k.line(k.light(q, 0.5), 3 * s, [x - 92 * s, y - 17 * s], [x - 50 * s, y - 2 * s], [x + 56 * s, y - 2 * s], [x + 96 * s, y - 18 * s]); };
        for (const [u, q] of [[-34, p.pale], [36, p.b]]) { k.rect(q, 640 + u - 11, 646, 22, 40, 9); k.disc(k.light(p.b, 0.5), 640 + u, 636, 10); k.dome(p.ink, 640 + u, 634, 11, 10); } boat(640, 690, 1, p.a); k.line(p.pale, 5, [604, 664], [560, 716]); k.line(p.pale, 5, [612, 664], [672, 724]);
        boat(300, 656, 0.5, p.b); boat(1010, 668, 0.6, p.c); k.pine(p.ink, 1200, 806, 330); k.pine(p.ink, 1110, 812, 220); k.pine(p.ink, 60, 806, 380); k.pine(p.ink, 160, 812, 240); k.land(p.ink, [[0, 780], [300, 790], [640, 806], [1000, 796], [1280, 776]], true);
      } },
      { name: 'Painted houses of Čičmany', sun: [500, 100], draw(k) {
        const { p, rnd } = k, log = k.mix(p.ink, p.c, 0.3), roof = k.mix(p.near, p.ink, 0.3), W = p.pale;
        range(k, p.far, [[-20, 420], [200, 330], [420, 400], [690, 300], [960, 390], [1120, 330], [1300, 400]], 120); k.land(k.mix(p.pale, p.far, 0.45), [[0, 500], [260, 420], [620, 470], [980, 400], [1280, 460]], true); k.pines(p.mid, -10, 460, 470, 50, 100, 26); k.pines(p.mid, 900, 1290, 450, 50, 110, 26); k.land(k.mix(p.pale, p.far, 0.25), [[0, 600], [400, 560], [900, 580], [1280, 560]], true);
        // White patterns on dark logs: borders, crosses, diamonds, hearts.
        const at = (x, y, s, kind) => { if (kind === 0) { k.poly(W, [x, y - s], [x + s, y], [x, y + s], [x - s, y]); k.poly(log, [x, y - s * 0.5], [x + s * 0.5, y], [x, y + s * 0.5], [x - s * 0.5, y]); } else if (kind === 1) { for (const a of [0, 1, 2, 3]) { const u = Math.cos(a * 1.571), v = Math.sin(a * 1.571); k.poly(W, [x, y], [x + (u - v * 0.45) * s, y + (v + u * 0.45) * s], [x + (u + v * 0.45) * s, y + (v - u * 0.45) * s]); } } else { k.disc(W, x - s * 0.42, y - s * 0.3, s * 0.5); k.disc(W, x + s * 0.42, y - s * 0.3, s * 0.5); k.poly(W, [x - s * 0.88, y - s * 0.1], [x + s * 0.88, y - s * 0.1], [x, y + s]); } };
        const zig = (x0, x1, y, s) => { k.rect(W, x0, y - s * 0.9, x1 - x0, 2.5); k.rect(W, x0, y + s * 0.9, x1 - x0, 2.5); for (let x = x0; x < x1 - s; x += s * 1.5) k.line(W, 3, [x, y + s * 0.5], [x + s * 0.75, y - s * 0.5], [x + s * 1.5, y + s * 0.5]); };
        const home = (x, base, w, h, rise) => {
          const l = x - w / 2, n = Math.round(w / 34), t = base - h;
          k.poly(k.dark(log, 0.35), [l - w * 0.12, t + 12], [x, t - rise], [x + w * 0.62, t + 12]); k.poly(log, [l, base], [l, t], [x, t - rise + 16], [x + w / 2, t], [x + w / 2, base]);
          for (let y = t - rise + 40; y < base; y += 17) { const e = y < t ? (y - t + rise - 16) / (rise - 16) * w / 2 : w / 2; k.line(k.alpha(p.pale, 0.12), 2, [x - e, y], [x + e, y]); }
          for (const y of [t + h * 0.5, base - 16]) zig(l + 6, l + w - 6, y, 13); zig(l + 6, l + w - 6, t + 2, 13);
          for (const [y, m] of [[t + h * 0.26, 0], [t + h * 0.72, 1]]) for (let i = 0; i < n; i++) { const u = l + (i + 0.5) * w / n; if (i % 3 === 1) { const s = w / n * 0.5; k.rect(W, u - s - 5, y - s * 1.35, s * 2 + 10, s * 2.7); k.rect(k.lit ? p.glow : k.light(p.mid, 0.2), u - s, y - s * 1.1, s * 2, s * 2.2); k.rect(W, u - 1.5, y - s, 3, s * 2); k.rect(W, u - s, y - 2, s * 2, 3); if (k.lit) k.glow(p.glow, u, y, s * 3, 0.35); } else at(u, y, w / n * 0.38, (i + m) % 3); }
          for (let i = 0; i < 5; i++) at(x + (i - 2) * w * 0.12, t - rise * 0.2, w * 0.034, i % 2 ? 1 : 0); for (const u of [-1, 0, 1]) at(x + u * w * 0.1, t - rise * 0.44, w * 0.032, u ? 2 : 0); at(x, t - rise * 0.64, w * 0.03, 1);
          k.line(k.dark(p.c, 0.35), 9, [l - w * 0.07, t + 20], [x, t - rise + 2], [x + w * 0.57, t + 20]); k.line(p.pale, 13, [l - w * 0.08, t + 8], [x, t - rise - 10], [x + w * 0.58, t + 8]); k.rect(k.mix(p.mid, p.pale, 0.35), l - 4, base - 4, w + 8, 14);
        };
        home(1100, 610, 230, 150, 120); home(236, 616, 250, 156, 124); k.pine(k.dark(p.mid, 0.35), 440, 620, 170); k.pine(k.dark(p.mid, 0.35), 936, 622, 200); home(690, 670, 390, 240, 210);
        k.land(W, [[0, 640], [260, 628], [500, 676], [860, 678], [1080, 630], [1280, 640]], true); k.poly(k.mix(p.pale, p.far, 0.3), [640, 684], [730, 684], [900, 800], [540, 800]);
        for (let i = 0; i < 26; i++) { const x = i * 52 - 10; if (x > 480 && x < 880) continue; k.rect(log, x, 690, 11, 62, 3); k.dome(W, x + 5.5, 692, 9, 7); } for (const [a, b] of [[-10, 490], [890, 1290]]) for (const y of [708, 730]) { k.rect(log, a, y, b - a, 7); k.rect(W, a, y - 3, b - a, 4); }
        k.disc(W, 960, 770, 34); k.disc(W, 960, 724, 24); k.disc(W, 960, 690, 17); k.poly(p.b, [962, 688], [986, 694], [962, 697]); k.disc(p.ink, 955, 685, 2.6); k.disc(p.ink, 967, 684, 2.6); k.rect(p.b, 942, 703, 36, 7, 3); k.line(log, 4, [938, 722], [904, 700]); k.line(log, 4, [982, 722], [1016, 704]); k.rect(log, 946, 652, 28, 22); k.rect(log, 936, 672, 48, 5);
        for (let i = 0; i < 40; i++) k.disc(k.alpha(p.pale, 0.6), rnd(0, 1280), rnd(300, 640), rnd(1, 2.6));
      } },
    ] },

    hungary: { name: 'Hungary', base: 278, scheme: 'complementary', scenes: [
      { name: 'Budapest skyline', sun: [860, 100], draw(k) {
        const { p } = k, x = 690, s = k.light(p.a, 0.5), d = k.dark(s, 0.5), r = k.mix(p.c, p.ink, 0.35), rr = k.dark(r, 0.25);
        k.land(p.far, [[0, 520], [300, 480], [700, 500], [1280, 470]], true); k.city(p.far, -10, 1290, 480, 570, { base: 650 }); k.city(p.mid, -10, 1290, 520, 600, { base: 660 });
        // The basilica downriver.
        const st = k.mix(p.far, p.pale, 0.35); block(k, st, 1170, 450, 80, 650); dome(k, k.dark(p.c, 0.2), 1170, 450, 40, 48); block(k, st, 1170, 384, 14, 406); for (const u of [-56, 56]) { block(k, st, 1170 + u, 430, 26, 650); onion(k, k.dark(p.c, 0.2), 1170 + u, 432, 28, 40); }
        // Parliament: long gothic wings, corner towers and the great ribbed dome.
        const draw = () => {
          for (const m of [-1, 1]) {
            const a = m < 0 ? x - 390 : x + 90; k.poly(r, [a, 526], [a + 12, 482], [a + 288, 482], [a + 300, 526]); k.rect(s, a, 524, 300, 136);
            for (let i = 0; i <= 15; i++) { const u = a + i * 20; k.rect(k.light(s, 0.35), u - 2, 516, 4, 144); spire(k, s, u, 490, 7, 518); if (i < 15) { lancet(k, panes(k), u + 10, 578, 10, 42); lancet(k, k.lit ? k.mix(p.glow, p.b, 0.35) : d, u + 10, 652, 12, 56); } } k.rect(k.light(s, 0.35), a, 586, 300, 4);
            for (const u of [396, 252]) { const v = x + m * u, big = u > 300; block(k, s, v, big ? 460 : 446, big ? 44 : 54, 660); for (const y of [474, 536, 598]) for (const e of [-9, 9]) lancet(k, panes(k), v + e, y + 40, 9, 38); for (const e of [-1, 1]) spire(k, s, v + e * (big ? 20 : 25), 414, 9, 462); k.poly(r, [v - 20, 460], [v - 6, big ? 400 : 392], [v + 6, big ? 400 : 392], [v + 20, 460]); spire(k, r, v, big ? 372 : 362, 8, 402); }
            // The slim twin towers beside the dome.
            const t = x + m * 116; block(k, s, t, 350, 34, 660); for (const y of [364, 430, 500, 570]) for (const e of [-7, 7]) lancet(k, panes(k), t + e, y + 48, 8, 44); for (const e of [-15, 15]) spire(k, s, t + e, 310, 8, 352); spire(k, s, t, 226, 28, 352);
          }
          block(k, s, x, 430, 196, 660); for (let i = 0; i < 9; i++) { const u = x - 84 + i * 21; lancet(k, panes(k), u, 520, 13, 64); lancet(k, k.lit ? k.mix(p.glow, p.b, 0.35) : d, u, 650, 14, 90); k.rect(k.light(s, 0.35), u + 9, 420, 3, 240); spire(k, s, u + 10.5, 392, 8, 424); }
          k.rect(s, x - 74, 336, 148, 96); for (let i = 0; i < 9; i++) { const u = x - 66 + i * 16.5; k.rect(k.light(s, 0.35), u - 2, 322, 4, 108); spire(k, s, u, 298, 7, 324); if (i < 8) lancet(k, panes(k), u + 8, 420, 9, 62); }
          k.poly(r, [x - 66, 338], [x - 62, 290], [x - 46, 244], [x - 22, 212], [x + 22, 212], [x + 46, 244], [x + 62, 290], [x + 66, 338]); k.poly(rr, [x + 12, 338], [x + 8, 212], [x + 22, 212], [x + 46, 244], [x + 62, 290], [x + 66, 338]);
          for (const u of [-0.72, -0.4, 0, 0.4, 0.72]) k.curve(s, 3, [x + u * 80, 336], [x + u * 74, 270], [x + u * 26, 212]); block(k, s, x, 172, 28, 214); lancet(k, panes(k), x - 5, 206, 7, 28); lancet(k, panes(k), x + 6, 206, 7, 28); for (const e of [-13, 13]) spire(k, s, x + e, 148, 7, 174); spire(k, r, x, 78, 22, 174);
        };
        if (k.lit) k.glow(p.glow, x, 420, 420, 0.3); draw(); k.rect(k.dark(s, 0.35), 0, 658, 1280, 16); for (let i = 0; i < 24; i++) lamp(k, i * 56 + 10, 660, 22); 
        k.water(674); k.reflect(674, draw, 0.24); k.rect(p.ink, 0, 672, 1280, 3);
        k.poly(p.pale, [180, 738], [460, 738], [430, 768], [206, 768]); k.rect(p.pale, 214, 710, 206, 29, 4); lamps(k, p.pale, 218, 712, 198, 24, 11, 1, 12, 13); k.rect(k.light(p.c, 0.2), 230, 700, 170, 9); k.rect(p.b, 186, 746, 268, 5);
      } },
      { name: 'Tihany on Lake Balaton', sun: [560, 100], draw(k) {
        const { p, rnd } = k, x = 712, w = k.light(p.a, 0.5), r = k.dark(p.b, 0.12);
        k.land(p.far, [[0, 420], [120, 402], [200, 360], [300, 360], [360, 400], [520, 420], [1280, 410]]); k.rect(k.light(p.water, 0.25), 0, 424, 1280, 200); for (let i = 0; i < 70; i++) k.rect(k.alpha(p.pale, 0.25), rnd(0, 700), rnd(430, 600), rnd(12, 40), 1.6);
        sailboat(k, 180, 480, 40, p.b); sailboat(k, 330, 456, 26, p.c); sailboat(k, 420, 520, 60, p.a);
        k.land(p.mid, [[440, 640], [520, 540], [580, 462], [640, 430], [860, 424], [980, 446], [1120, 420], [1290, 440]]); woods(k, [p.mid, k.light(p.mid, 0.12), k.dark(p.mid, 0.15)], 540, 1290, 460, 580, 150, 26);
        // The abbey church: two baroque towers and a long red roof.
        const R = k.dark(r, 0.1); long(k, p.pale, R, 800, 446, 250, 78, 40); k.poly(R, [x + 20, 300], [x + 46, 236], [x + 210, 236], [x + 236, 300]); k.rect(w, x + 20, 298, 212, 150); for (let i = 0; i < 5; i++) arch(k, panes(k), x + 78 + i * 34, 400, 14, 56);
        k.rect(w, x - 74, 286, 148, 162); k.poly(w, [x - 36, 288], [x - 30, 262], [x, 236], [x + 30, 262], [x + 36, 288]); arch(k, k.dark(w, 0.5), x, 280, 13, 26); arch(k, panes(k), x, 380, 22, 56); arch(k, k.dark(w, 0.6), x, 448, 30, 54); k.rect(p.pale, x - 76, 392, 152, 6);
        for (const u of [-70, 70]) { block(k, w, x + u, 216, 46, 448); k.rect(p.pale, x + u - 27, 212, 54, 7); k.rect(p.pale, x + u - 26, 296, 52, 5); arch(k, panes(k), x + u, 280, 17, 46); arch(k, panes(k), x + u, 370, 14, 40); clock(k, x + u, 315, 9); cap(k, k.dark(p.c, 0.3), x + u, 213, 44, 112); }
        town(k, 940, 1290, 520, 30, 50, [p.pale, w], [r, R]); town(k, 610, 900, 516, 24, 38, [p.pale, w], [r, R]); woods(k, [k.dark(p.mid, 0.1), p.near], 500, 1290, 530, 590, 90, 24);
        // Lavender rows running to the viewer.
        k.land(k.light(p.near, 0.12), [[0, 620], [300, 596], [700, 590], [1280, 576]], true); const v = k.mix(p.c, p.sky[2], 0.2), cx = 760;
        for (let i = -13; i <= 13; i++) for (let j = 0; j < 26; j++) { const t = (j / 25) ** 1.7, y = 604 + t * 206, u = cx + i * (24 + t * 96), R = 7 + t * 34; if (u < -60 || u > 1340) continue; k.disc(k.dark(v, 0.3), u, y + R * 0.3, R, R * 0.6); k.disc(j % 2 ? v : k.light(v, 0.16), u, y, R * 0.92, R * 0.55); if (t > 0.2) for (let q = 0; q < 3; q++) k.disc(k.light(v, 0.42), u + rnd(-0.7, 0.7) * R, y - rnd(0, 0.5) * R, 1.5 + t * 2.6, 2.5 + t * 4); }
      } },
      { name: 'Hortobágy, the great plain', sun: [860, 210], draw(k) {
        const { p, rnd } = k, gold = k.mix(p.near, p.a, 0.5);
        k.cloud(k.alpha(p.pale, 0.16), 980, 330, 90); k.cloud(k.alpha(p.pale, 0.12), 420, 400, 80);
        k.land(k.mix(p.far, p.sky[3], 0.3), [[0, 516], [400, 508], [900, 514], [1280, 506]], true); woods(k, [p.far], 0, 300, 512, 520, 16, 16); woods(k, [p.far], 960, 1280, 508, 516, 18, 18); k.rect(k.mix(p.far, gold, 0.5), 0, 520, 1280, 290);
        // The old inn, and the white bridge of nine arches.
        long(k, p.pale, k.dark(p.b, 0.25), 60, 552, 230, 40, 34); for (let i = 0; i < 6; i++) arch(k, k.dark(p.pale, 0.45), 84 + i * 36, 552, 22, 32);
        k.poly(p.water, [330, 604], [1290, 596], [1290, 662], [900, 690], [330, 650]); k.poly(k.light(p.water, 0.2), [330, 604], [1290, 596], [1290, 604], [330, 614]);
        const w = k.light(p.pale, 0.2); bridge(k, w, 380, 1180, 530, 612, 9, { pier: 0.26, deck: 16, flat: 0.9 }); k.poly(w, [250, 612], [380, 528], [380, 612]); k.poly(w, [1310, 612], [1180, 528], [1180, 612]); k.rect(k.dark(w, 0.2), 380, 540, 800, 3); for (let i = 0; i <= 9; i++) k.poly(k.dark(w, 0.14), [372 + i * 88.9, 618], [376 + i * 88.9, 566], [384 + i * 88.9, 566], [388 + i * 88.9, 618]); for (const u of [380, 1180]) k.rect(w, u - 14, 512, 28, 100); 
        k.land(gold, [[0, 620], [300, 612], [560, 660], [900, 680], [1280, 646]], true); for (let i = 0; i < 260; i++) { const x = rnd(0, 1280), y = rnd(650, 800), h = rnd(10, 26); k.line(i % 2 ? k.light(gold, 0.25) : k.dark(gold, 0.3), 2, [x, y], [x + rnd(-6, 8), y - h]); }
        // The shadoof: a forked post, a long balance beam and a bucket over the well.
        const wood = k.mix(p.near, p.ink, 0.45); k.poly(wood, [676, 716], [682, 310], [672, 262], [682, 260], [690, 296], [700, 260], [710, 264], [698, 312], [704, 716]); k.line(wood, 11, [476, 470], [690, 296]); k.line(wood, 8, [690, 296], [890, 134]); k.rect(p.ink, 462, 462, 44, 34, 6); k.disc(p.pale, 690, 296, 4); k.line(wood, 4, [888, 136], [884, 600]); k.poly(k.dark(p.b, 0.3), [868, 596], [900, 596], [896, 634], [872, 634]); k.ring(wood, 3, 884, 596, 14, 16, Math.PI, 0);
        k.poly(k.light(wood, 0.25), [828, 652], [944, 652], [936, 716], [836, 716]); k.poly(k.dark(wood, 0.1), [828, 652], [944, 652], [926, 640], [846, 640]); for (let i = 1; i < 6; i++) k.line(wood, 3, [828 + i * 19, 654], [836 + i * 16.6, 716]); k.poly(k.light(wood, 0.2), [700, 688], [828, 688], [820, 716], [708, 716]); k.rect(p.water, 706, 686, 118, 5);
        // Horses galloping.
        const horse = (x, y, s, q) => { const at = (...a) => a.map(([u, v]) => [x + u * s, y + v * s]), d = k.dark(q, 0.45);
          for (const l of [[[-52, -62], [-82, -34], [-112, -30]], [[42, -62], [78, -46], [104, -20]]]) k.line(k.dark(q, 0.25), 8 * s, ...at(...l)); 
          k.blob(q, ...at([-72, -92], [-50, -112], [0, -104], [40, -116], [62, -100], [58, -66], [20, -58], [-30, -58], [-66, -58], [-72, -92])); k.poly(q, ...at([28, -108], [74, -160], [92, -168], [122, -142], [118, -132], [92, -138], [62, -74])); k.poly(q, ...at([82, -164], [88, -180], [94, -164])); k.disc(p.ink, x + 96 * s, y - 154 * s, 2.4 * s);
          for (const l of [[[-58, -70], [-66, -36], [-96, -8]], [[48, -70], [88, -60], [84, -26]]]) k.line(q, 10 * s, ...at(...l)); k.curve(d, 13 * s, ...at([-70, -96], [-104, -108], [-134, -84])); for (let i = 0; i < 5; i++) k.curve(d, 8 * s, ...at([80 - i * 11, -160 + i * 12], [64 - i * 11, -166 + i * 12], [48 - i * 11, -152 + i * 12])); };
        horse(150, 700, 0.8, p.pale); horse(330, 726, 1, k.dark(p.b, 0.35)); horse(520, 752, 1.15, k.mix(p.near, p.ink, 0.2)); horse(1110, 760, 1.1, k.light(p.b, 0.2)); for (const x of [150, 330, 520, 1110]) for (let i = 0; i < 6; i++) k.disc(k.alpha(p.pale, 0.16), x - 60 - i * 18, 722 + rnd(-10, 40), rnd(12, 28), rnd(6, 12));
        for (const [x, y] of [[930, 300], [1000, 268], [1060, 316]]) bird(k, p.pale, x, y, 16);
      } },
    ] },

    austria: { name: 'Austria', base: 215, scheme: 'complementary', scenes: [
      { name: 'Vienna skyline', sun: [830, 100], draw(k) {
        const { p, rnd, c } = k, s = k.light(p.a, 0.42), d = k.dark(s, 0.55), g = k.dark(p.c, 0.25);
        k.land(p.far, [[0, 480], [300, 430], [700, 450], [1280, 410]], true);
        // The Giant Ferris Wheel in the Prater, with its red cabins.
        const wx = 250, wy = 530, R = 128; for (const r of [R, R - 12]) k.ring(k.light(p.far, 0.45), 4, wx, wy, r); for (let i = 0; i < 30; i++) { const a = i * Math.PI / 15; k.line(k.alpha(p.pale, 0.35), 1.4, [wx, wy], [wx + Math.cos(a) * R, wy + Math.sin(a) * R]); } for (let i = 0; i < 15; i++) { const a = i * Math.PI / 7.5; k.rect(p.a, wx + Math.cos(a) * (R + 9) - 11, wy + Math.sin(a) * (R + 9) - 6, 22, 14, 3); } k.poly(k.light(p.far, 0.3), [wx, wy - 6], [wx + 70, 712], [wx + 54, 712], [wx, wy + 24], [wx - 54, 712], [wx - 70, 712]); k.disc(p.pale, wx, wy, 11);
        k.city(p.far, -10, 1290, 520, 600, { gap: [90, 420] }); town(k, -10, 1290, 712, 100, 156, [k.light(p.mid, 0.25), k.light(p.mid, 0.1), k.light(p.far, 0.3)], [k.dark(p.mid, 0.25)]);
        // St. Charles's Church: a big green dome between two spiral columns.
        const w = k.light(p.pale, 0.1); block(k, w, 1070, 520, 170, 712); block(k, w, 1070, 436, 104, 522); for (const u of [-34, 0, 34]) arch(k, d, 1070 + u, 510, 16, 56); k.rect(w, 1012, 430, 116, 8); dome(k, g, 1070, 431, 52, 76); block(k, w, 1070, 332, 22, 360); dome(k, g, 1070, 333, 12, 16); cross(k, p.a, 1070, 318, 18); k.poly(k.dark(w, 0.3), [1008, 602], [1070, 562], [1132, 602]); k.poly(w, [1022, 597], [1070, 569], [1118, 597]); k.rect(w, 1012, 602, 116, 110); for (let i = 0; i < 6; i++) k.rect(k.dark(w, 0.3), 1024 + i * 17, 600, 6, 100);
        for (const u of [-112, 112]) { block(k, w, 1070 + u, 450, 32, 712); for (let y = 470; y < 700; y += 22) k.line(k.dark(w, 0.35), 3, [1054 + u, y + 10], [1086 + u, y - 4]); k.rect(w, 1050 + u, 444, 40, 8); block(k, w, 1070 + u, 424, 20, 446); dome(k, g, 1070 + u, 425, 12, 16); }
        // St. Stephen's Cathedral: zigzag tiles, the pair of western towers and the tall south spire.
        const roof = [[556, 520], [584, 350], [872, 350], [896, 520]]; k.poly(p.pale, ...roof); c.save(); c.beginPath(); roof.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); for (let j = 0; j < 9; j++) k.line([p.ink, p.a, p.pale, g][j % 4], 10, ...Array.from({ length: 25 }, (_, i) => [540 + i * 15, 352 + j * 21 + (i % 2) * 16])); k.poly(k.alpha(p.ink, 0.22), [540, 480], [910, 480], [910, 530], [540, 530]); c.restore(); k.rect(k.light(s, 0.3), 582, 345, 292, 7);
        k.rect(s, 556, 518, 344, 194); for (let i = 0; i < 6; i++) { const u = 584 + i * 54; if (u > 650 && u < 760) continue; lancet(k, panes(k), u, 684, 26, 130); k.rect(s, u - 1.5, 560, 3, 124); k.poly(s, [u - 24, 520], [u, 462], [u + 24, 520]); k.disc(d, u, 504, 7); } for (let i = 0; i <= 6; i++) { block(k, s, 557 + i * 57, 500, 10, 712); spire(k, s, 557 + i * 57, 468, 11, 502); }
        for (const u of [520, 566]) { block(k, s, u, 376, 36, 712); for (const y of [392, 446, 500]) for (const e of [-8, 8]) arch(k, d, u + e, y + 38, 9, 32); k.rect(k.light(s, 0.3), u - 20, 440, 40, 4); k.rect(k.light(s, 0.3), u - 20, 372, 40, 5); spire(k, k.dark(s, 0.3), u, 294, 36, 374); }
        const x = 706; taper(k, s, x, 420, 74, 712, 104); lancet(k, d, x, 712, 44, 100); lancet(k, panes(k), x, 590, 34, 110); k.rect(s, x - 1.5, 490, 3, 100); for (const e of [-1, 1]) { block(k, s, x + e * 46, 470, 15, 712); spire(k, s, x + e * 46, 420, 15, 472); } k.poly(s, [x - 34, 480], [x, 400], [x + 34, 480]);
        taper(k, s, x, 300, 48, 424, 74); for (const e of [-13, 13]) lancet(k, panes(k), x + e, 412, 15, 94); for (const e of [-1, 1]) { spire(k, s, x + e * 34, 330, 13, 440); spire(k, s, x + e * 24, 240, 11, 330); } k.poly(s, [x - 24, 330], [x, 268], [x + 24, 330]);
        spire(k, s, x, 52, 50, 304); for (let y = 100; y < 296; y += 17) { const e = (y - 52) * 0.1; k.poly(k.light(s, 0.25), [x - e - 5, y - 5], [x - e, y - 7], [x - e, y + 3]); k.poly(k.dark(s, 0.3), [x + e + 5, y - 5], [x + e, y - 7], [x + e, y + 3]); } k.disc(p.a, x, 54, 5);
        k.rect(k.dark(p.near, 0.1), 0, 706, 1280, 100); k.rect(k.light(p.near, 0.12), 0, 706, 1280, 7); for (let i = 0; i < 60; i++) k.rect(k.alpha(p.pale, 0.13), rnd(0, 1280), rnd(722, 796), rnd(16, 44), 2);
        // A fiaker with its horse.
        const h = p.pale; k.blob(h, [560, 730], [574, 716], [612, 718], [634, 712], [644, 728], [636, 744], [600, 746], [564, 744], [560, 730]); k.poly(h, [560, 728], [550, 694], [530, 700], [524, 692], [548, 676], [562, 680], [586, 720]); for (const u of [570, 582, 622, 634]) k.line(h, 5, [u, 738], [u - 2, 776]); k.curve(k.dark(h, 0.4), 5, [642, 720], [656, 734], [652, 754]); k.line(p.ink, 3, [590, 728], [690, 734]);
        k.poly(p.ink, [674, 716], [700, 748], [790, 748], [806, 712], [786, 712], [776, 728], [716, 728], [700, 712]); k.poly(k.dark(p.b, 0.2), [746, 716], [754, 682], [800, 676], [812, 714]); for (const [u, r] of [[704, 19], [784, 25]]) { k.ring(p.a, 4, u, 776 - r + 2, r); for (let i = 0; i < 4; i++) k.line(p.a, 2, [u - Math.cos(i * 0.785) * r, 778 - r - Math.sin(i * 0.785) * r], [u + Math.cos(i * 0.785) * r, 778 - r + Math.sin(i * 0.785) * r]); } k.rect(p.ink, 680, 684, 18, 32, 6); k.disc(k.light(p.b, 0.6), 689, 678, 7); k.rect(p.ink, 682, 662, 14, 12); k.rect(p.ink, 678, 672, 22, 3);
      } },
      { name: 'Hallstatt', sun: [500, 90], draw(k) {
        const { p, rnd } = k, x = 700, wood = k.dark(p.mid, 0.35), wd = k.mix(p.b, p.ink, 0.45);
        range(k, k.mix(p.far, p.sky[3], 0.4), [[-20, 380], [120, 300], [240, 360], [360, 290], [470, 400], [600, 380], [800, 300], [1300, 300]], 120, 0.3);
        range(k, p.far, [[-20, 330], [60, 260], [180, 400], [260, 420], [340, 500], [420, 560], [500, 620]], 160, 0.2);
        range(k, k.dark(p.far, 0.08), [[380, 640], [520, 480], [600, 400], [700, 260], [770, 220], [860, 110], [930, 150], [1010, 60], [1096, 150], [1180, 70], [1300, 170]], 260, 0.12);
        k.land(p.mid, [[430, 640], [560, 520], [700, 420], [860, 330], [1040, 300], [1290, 210]], true); for (let i = 0; i < 150; i++) { const t = i / 150, y = 330 + t * 270; k.pine(k.mix(p.mid, p.ink, rnd(0.12, 0.4)), rnd(1290 - 760 * (0.45 + t * 0.6), 1290), y + rnd(0, 20), rnd(44, 78)); } k.pines(wood, 0, 440, 622, 24, 60, 16);
        // Houses climbing the slope, the Catholic church above and the slender Lutheran spire by the water.
        const walls = [k.light(p.a, 0.5), p.pale, k.light(p.b, 0.35), wd, k.light(p.a, 0.2)], roofs = [k.dark(p.near, 0.15), k.dark(wd, 0.35)];
        block(k, p.pale, 1010, 372, 44, 480); arch(k, panes(k), 1010, 414, 14, 28); clock(k, 1010, 390, 0.1); k.poly(k.dark(wd, 0.3), [982, 374], [1010, 316], [1038, 374]); long(k, p.pale, roofs[0], 1032, 480, 130, 66, 50);
        for (const [y, a, b] of [[476, 850, 1290], [532, 780, 1290], [590, 600, 1290]]) town(k, a, b, y, 34, 58, walls, roofs, 1); woods(k, [p.mid, wood], 640, 1290, 480, 600, 34, 17);
        town(k, 480, 1290, 652, 44, 72, walls, roofs, 1.05);
        const st = k.light(p.a, 0.62), sp = k.dark(p.near, 0.1); k.poly(sp, [712, 540], [736, 474], [838, 474], [856, 540]); k.rect(st, 716, 538, 136, 114); for (let i = 0; i < 4; i++) lancet(k, panes(k), 740 + i * 30, 626, 14, 66);
        block(k, st, x, 380, 54, 652); for (const y of [394, 500]) lancet(k, panes(k), x, y + 52, 15, 46); clock(k, x, 474, 13); k.rect(k.dark(st, 0.2), x - 29, 560, 58, 5); for (const e of [-1, 1]) k.poly(sp, [x + e * 32, 384], [x + e * 24, 356], [x, 376]); k.poly(st, [x - 27, 382], [x, 336], [x + 27, 382]); spire(k, sp, x, 170, 34, 366); cross(k, p.a, x, 172, 22);
        // Boathouses and the still lake.
        k.rect(k.dark(p.near, 0.25), 470, 648, 820, 12); for (const u of [560, 880, 1060]) { gabled(k, wd, roofs[1], u, 672, 84, 36, 34); k.rect(k.dark(p.water, 0.5), u + 16, 640, 52, 34); }
        k.water(660); k.reflect(660, () => { k.poly(p.mid, [430, 660], [860, 330], [1290, 210], [1290, 660]); k.rect(st, x - 27, 420, 54, 240); spire(k, sp, x, 200, 40, 420); for (let i = 0; i < 13; i++) k.poly(walls[i % 5], [480 + i * 64, 660], [480 + i * 64, 612 - (i % 3) * 8], [506 + i * 64, 580 - (i % 3) * 8], [532 + i * 64, 612 - (i % 3) * 8], [532 + i * 64, 660]); }, 0.26); for (const u of [560, 880, 1060]) for (const e of [6, 78]) k.rect(wd, u + e - 3, 640, 6, 34);
        for (const [u, v, s] of [[430, 742, 1.2], [520, 764, 1.5], [340, 720, 0.9]]) { k.blob(p.pale, [u - 22 * s, v - 4 * s], [u - 8 * s, v - 13 * s], [u + 14 * s, v - 12 * s], [u + 28 * s, v - 20 * s], [u + 20 * s, v + 5 * s], [u - 12 * s, v + 6 * s], [u - 22 * s, v - 4 * s]); k.curve(p.pale, 5 * s, [u - 16 * s, v - 2 * s], [u - 25 * s, v - 20 * s], [u - 14 * s, v - 31 * s], [u - 25 * s, v - 30 * s]); k.poly(p.a, [u - 24 * s, v - 33 * s], [u - 35 * s, v - 27 * s], [u - 24 * s, v - 27 * s]); }
        k.poly(wd, [830, 742], [1010, 742], [986, 768], [850, 768]); k.rect(k.light(wd, 0.3), 826, 738, 188, 6); k.poly(p.b, [850, 706], [990, 706], [1000, 716], [840, 716]); for (const u of [858, 920, 982]) k.rect(wd, u - 2, 714, 4, 26);
      } },
      { name: 'Skiing in Tyrol', sun: [560, 92], draw(k) {
        const { p, rnd, c } = k, snow = p.pale, sh = k.mix(p.pale, p.far, 0.35);
        range(k, k.mix(p.far, p.sky[3], 0.3), [[-20, 360], [100, 260], [220, 340], [330, 250], [450, 350], [600, 230], [700, 330], [820, 150], [900, 230], [980, 180], [1090, 300], [1190, 220], [1300, 300]], 200, 0.55);
        range(k, p.far, [[-20, 480], [160, 380], [300, 450], [480, 340], [640, 440], [760, 350], [860, 400], [1010, 280], [1160, 390], [1300, 330]], 200, 0.5); k.land(sh, [[0, 540], [260, 490], [560, 540], [900, 470], [1280, 500]], true); k.pines(k.dark(p.mid, 0.15), -10, 460, 560, 60, 120, 22); k.pines(k.dark(p.mid, 0.15), 880, 1290, 520, 60, 120, 24);
        // The gondola over the slope.
        k.line(p.ink, 3, [-10, 372], [1290, 214]); const wire = u => 372 - (u + 10) * 0.1215; for (const [u, q] of [[180, p.b], [470, p.a], [1010, p.b]]) { const y = wire(u); k.line(p.ink, 4, [u, y], [u, y + 26]); k.rect(q, u - 32, y + 24, 64, 52, 12); k.rect(k.lit ? p.glow : k.dark(p.water, 0.3), u - 26, y + 32, 52, 22, 5); k.rect(q, u - 2, y + 30, 4, 26); k.rect(p.ink, u - 32, y + 64, 64, 4); }
        k.poly(p.ink, [330, wire(337)], [344, wire(337)], [352, 560], [322, 560]); k.rect(p.ink, 312, wire(337) - 4, 50, 8);
        // A chalet with a balcony and snow on its roof.
        const wd = k.mix(p.b, p.ink, 0.4), hx = 1040, hb = 600; k.poly(k.light(p.pale, 0), [hx - 110, hb], [hx - 110, hb - 60], [hx + 110, hb - 60], [hx + 110, hb]); k.poly(wd, [hx - 110, hb - 58], [hx - 110, hb - 126], [hx, hb - 190], [hx + 110, hb - 126], [hx + 110, hb - 58]); for (const y of [40, 102]) for (const u of [-72, -24, 24, 72]) { k.rect(p.a, hx + u - 19, hb - y - 12, 38, 26); k.rect(panes(k), hx + u - 11, hb - y - 12, 22, 26); } k.rect(k.light(wd, 0.2), hx - 120, hb - 78, 240, 7); for (let i = 0; i < 25; i++) k.rect(k.light(wd, 0.2), hx - 118 + i * 9.8, hb - 76, 4, 20); k.line(k.dark(wd, 0.3), 12, [hx - 142, hb - 106], [hx, hb - 188], [hx + 142, hb - 106]); k.line(snow, 20, [hx - 142, hb - 120], [hx, hb - 203], [hx + 142, hb - 120]);
        k.land(snow, [[0, 590], [240, 570], [560, 640], [860, 610], [1100, 586], [1280, 580]], true); k.land(sh, [[600, 800], [760, 730], [1000, 670], [1290, 640]], true); k.land(snow, [[640, 800], [820, 740], [1040, 694], [1290, 672]], true);
        for (let i = 0; i < 4; i++) k.curve(sh, 5, [-10, 640 + i * 30], [220, 600 + i * 40], [420, 700 + i * 20], [600, 690 + i * 26]);
        // The skier, carving a turn in a spray of powder.
        for (let i = 0; i < 60; i++) { const t = rnd(); k.disc(k.alpha(k.light(p.far, 0.6), 0.5), 640 - t * 210 + rnd(-10, 10), 660 - rnd(0, 1) * t * 130, rnd(5, 22) * (0.5 + t), rnd(5, 16) * (0.5 + t)); }
        c.save(); c.translate(700, 520); c.rotate(-0.16); const suit = p.b, leg = k.dark(p.c, 0.35);
        for (const [dx, dy] of [[22, -10], [0, 10]]) { k.curve(p.ink, 9, [-140 + dx, 142 + dy], [0 + dx, 150 + dy], [120 + dx, 144 + dy], [152 + dx, 126 + dy]); }
        k.line(k.dark(leg, 0.3), 34, [-14, 20], [66, 62], [42, 122]); k.line(leg, 36, [-28, 22], [44, 72], [12, 132]); k.rect(p.ink, 24, 112, 42, 26, 6); k.rect(p.ink, -8, 122, 46, 28, 6);
        k.line(k.dark(suit, 0.3), 24, [34, -70], [92, -38], [120, -66]); k.line(p.ink, 5, [122, -66], [54, 40], [-40, 92]); k.poly(suit, [-52, 18], [-34, -52], [10, -96], [58, -92], [66, -56], [34, -10], [2, 40]); k.poly(p.a, [-46, -8], [-37, -42], [58, -36], [42, -14]);
        k.line(suit, 27, [20, -72], [58, -14], [104, -20]); k.disc(p.ink, 108, -22, 15); k.line(p.ink, 5, [112, -22], [26, 74], [-70, 112]);
        k.disc(k.light(p.b, 0.6), 72, -116, 22); k.dome(p.a, 68, -118, 31, 32); k.rect(p.a, 38, -122, 30, 24, 8); k.rect(p.ink, 62, -128, 40, 18, 8); k.rect(k.light(p.c, 0.4), 70, -125, 28, 11, 5); k.poly(p.a, [48, -98], [82, -96], [78, -84], [40, -84]); c.restore();
        k.pine(k.dark(p.mid, 0.35), 70, 800, 270); k.pine(k.dark(p.mid, 0.35), 1210, 800, 240); for (const [u, v, w] of [[70, 610, 26], [44, 690, 36], [1210, 640, 22], [1190, 714, 32]]) k.poly(snow, [u - w, v + 14], [u, v - 12], [u + w, v + 14], [u, v + 5]);
      } },
    ] },

    liechtenstein: { name: 'Liechtenstein', base: 180, scheme: 'triadic', scenes: [
      { name: 'Vaduz Castle', sun: [600, 100], draw(k) {
        const { p, rnd } = k, st = k.light(p.b, 0.6), w = p.pale, r = k.dark(p.a, 0.4), wood = k.dark(p.mid, 0.35), wd = k.mix(p.a, p.ink, 0.55);
        range(k, k.mix(p.far, p.sky[3], 0.35), [[-20, 380], [140, 290], [260, 350], [400, 280], [540, 330], [640, 200], [760, 260], [890, 90], [980, 170], [1090, 70], [1180, 160], [1300, 90]], 220, 0.4);
        k.land(p.far, [[0, 470], [280, 420], [520, 400], [760, 300], [980, 260], [1280, 190]], true); k.pines(k.dark(p.far, 0.12), 560, 1290, 400, 50, 90, 17); k.land(p.mid, [[260, 640], [420, 520], [520, 440], [900, 420], [1100, 350], [1290, 320]], true); for (let i = 0; i < 120; i++) { const t = i / 120; k.pine(k.mix(p.mid, p.ink, rnd(0.1, 0.35)), rnd(880 - t * 380, 1290), 400 + t * 200, rnd(44, 84)); }
        // Its rock, with the wall along the edge.
        const rock = k.mix(p.mid, p.pale, 0.35); k.poly(rock, [440, 640], [480, 520], [500, 440], [890, 432], [930, 540], [960, 640]); for (let i = 0; i < 40; i++) { const x = rnd(480, 900), y = rnd(462, 600); k.poly(i % 2 ? k.dark(rock, 0.28) : k.light(rock, 0.2), [x, y], [x + 20, y - 16], [x + 50, y - 6], [x + 34, y + 30], [x + 8, y + 26]); }
        // Living quarters, the square keep, and the two round bastions.
        long(k, w, r, 590, 444, 210, 126, 60); for (let i = 0; i < 3; i++) gabled(k, w, r, 612 + i * 56, 322, 32, 22, 22);
        block(k, st, 700, 186, 92, 444); for (let i = 0; i < 26; i++) k.rect(k.alpha(p.ink, 0.13), 656 + rnd(0, 60), 200 + i * 9, rnd(12, 26), 4); k.rect(wd, 650, 180, 100, 18); k.poly(r, [640, 184], [668, 130], [732, 130], [760, 184]); k.poly(k.dark(r, 0.3), [712, 184], [710, 130], [732, 130], [760, 184]); for (const [u, v] of [[684, 230], [716, 262], [690, 300]]) k.rect(panes(k), u - 5, v, 11, 19, 2);
        shaded(k, 556, st, q => k.poly(q, [482, 290], [596, 290], [604, 462], [474, 462])); k.disc(k.dark(st, 0.2), 539, 290, 57, 8); k.rect(wd, 478, 262, 122, 26, 3); for (let i = 0; i < 7; i++) k.rect(panes(k), 486 + i * 16, 267, 9, 13); shaded(k, 560, r, q => k.poly(q, [466, 266], [518, 222], [562, 222], [612, 266])); for (const [u, v] of [[510, 330], [560, 330], [536, 390]]) { k.rect(panes(k), u - 7, v, 14, 22, 2); k.rect(p.a, u - 15, v, 7, 22); k.rect(p.a, u + 8, v, 7, 22); }
        shaded(k, 850, st, q => k.poly(q, [792, 316], [884, 316], [890, 458], [786, 458])); shaded(k, 852, r, q => k.poly(q, [780, 320], [838, 244], [896, 320])); for (const [u, v] of [[816, 346], [856, 346], [838, 396]]) k.rect(panes(k), u - 6, v, 12, 20, 2);
        k.poly(k.dark(st, 0.12), [580, 420], [800, 420], [806, 470], [576, 470]); battlement(k, k.dark(st, 0.12), 580, 800, 421, 12, 10); arch(k, k.dark(st, 0.65), 640, 470, 22, 34); if (k.lit) k.glow(p.glow, 690, 340, 190, 0.22);
        // Vaduz below, its church, and the Prince's vineyard.
        k.land(k.dark(p.mid, 0.12), [[0, 620], [300, 590], [700, 600], [1280, 570]], true); town(k, -10, 1290, 656, 34, 60, [w, st, k.light(p.a, 0.6)], [r, k.dark(r, 0.25)]); block(k, w, 960, 466, 44, 668); clock(k, 960, 508, 13); for (const y of [530, 590]) lancet(k, panes(k), 960, y + 36, 13, 34); k.poly(w, [938, 468], [960, 434], [982, 468]); spire(k, wood, 960, 342, 40, 464); long(k, w, r, 980, 668, 150, 66, 60); woods(k, [wood, k.dark(p.mid, 0.2)], -10, 1290, 655, 672, 60, 17);
        k.land(k.light(p.near, 0.06), [[0, 690], [400, 668], [800, 676], [1280, 660]], true); for (let j = 0; j < 7; j++) for (let x = -10; x < 1290; x += 26 + j * 4) { const y = 690 + j * 17 + j * j * 0.6, s = 1 + j * 0.16; k.rect(wd, x, y - 14 * s, 2.4, 20 * s); k.disc(j % 2 ? k.light(p.mid, 0.15) : p.mid, x + 8, y - 9 * s, 13 * s, 8 * s); k.disc(p.a, x + 8 + rnd(-6, 6), y - 5 * s, 2.6 * s); }
      } },
      { name: 'Gutenberg Castle, Balzers', sun: [820, 92], draw(k) {
        const { p, rnd } = k, st = k.light(p.b, 0.55), r = k.dark(p.a, 0.38), wood = k.dark(p.mid, 0.35), g = k.light(p.mid, 0.1);
        range(k, k.mix(p.far, p.sky[3], 0.35), [[-20, 300], [90, 180], [170, 250], [280, 330], [380, 360], [520, 390], [760, 390], [900, 330], [1020, 250], [1100, 170], [1180, 230], [1300, 130]], 240, 0.42); range(k, p.far, [[-20, 460], [120, 380], [260, 480], [420, 500], [880, 500], [1060, 400], [1300, 330]], 150);
        k.land(p.mid, [[0, 560], [340, 540], [900, 540], [1280, 520]], true); k.pines(k.dark(p.mid, 0.15), -10, 1290, 570, 26, 54, 17);
        // A lone hill rising out of the flat valley, planted with vines.
        k.blob(g, [380, 680], [380, 680], [450, 590], [520, 480], [590, 420], [820, 408], [880, 450], [930, 560], [1030, 650], [1070, 680], [1070, 680], [380, 680]); const rock = k.mix(p.mid, p.pale, 0.4); k.poly(rock, [560, 470], [586, 412], [824, 402], [872, 446], [890, 520], [840, 490], [806, 540], [760, 478], [700, 512], [650, 470], [600, 520]); for (let i = 0; i < 16; i++) { const x = rnd(590, 850), y = rnd(424, 476); k.poly(i % 2 ? k.dark(rock, 0.3) : k.light(rock, 0.25), [x, y], [x + 14, y - 12], [x + 38, y - 4], [x + 24, y + 22]); }
        for (let j = 0; j < 8; j++) { const y = 540 + j * 19, a = 500 - j * 14, b = 840 + j * 22; for (let x = a; x < b; x += 17) { k.rect(k.dark(p.a, 0.6), x, y - 13, 2, 18); k.disc(j % 2 ? wood : k.dark(p.mid, 0.12), x + 6, y - 8, 9, 6); } }
        // Keep, chapel and living quarters inside the ring wall.
        k.poly(k.dark(st, 0.12), [566, 440], [572, 372], [838, 366], [858, 440]); battlement(k, k.dark(st, 0.12), 574, 838, 370, 12, 10); arch(k, p.ink, 612, 436, 22, 38);
        long(k, p.pale, r, 740, 380, 104, 78, 46); gabled(k, st, r, 588, 384, 66, 76, 44); block(k, st, 694, 164, 84, 400); for (let i = 0; i < 30; i++) k.rect(k.alpha(p.ink, 0.13), 654 + rnd(0, 56), 186 + i * 7, rnd(10, 24), 3.5); battlement(k, st, 650, 738, 166, 15, 15); k.rect(k.light(st, 0.25), 648, 164, 92, 6); k.poly(r, [664, 164], [682, 124], [706, 124], [724, 164]); for (const [u, v] of [[694, 200], [680, 258], [708, 310]]) arch(k, panes(k), u, v + 24, 12, 24);
        block(k, p.pale, 846, 300, 28, 420); spire(k, r, 846, 240, 36, 302); if (k.lit) k.glow(p.glow, 700, 290, 190, 0.22);
        // The village and its church with the tall belfry.
        k.land(k.dark(p.mid, 0.1), [[0, 660], [320, 640], [700, 676], [1280, 640]], true); town(k, -10, 420, 690, 34, 60, [p.pale, st, k.light(p.a, 0.55)], [r, k.dark(r, 0.25)]); town(k, 940, 1290, 690, 34, 60, [p.pale, st, k.light(p.a, 0.55)], [r, k.dark(r, 0.25)]);
        block(k, st, 330, 450, 50, 694); for (const u of [-12, 12]) arch(k, panes(k), 330 + u, 510, 15, 44); clock(k, 330, 536, 13); k.rect(k.light(st, 0.3), 302, 446, 56, 6); k.poly(st, [305, 448], [330, 414], [355, 448]); spire(k, k.dark(p.near, 0.1), 330, 336, 42, 440); long(k, st, r, 356, 694, 150, 74, 54, true); for (let i = 0; i < 4; i++) arch(k, panes(k), 384 + i * 32, 682, 14, 46);
        k.land(k.light(p.near, 0.1), [[0, 700], [420, 688], [800, 700], [1280, 684]], true); woods(k, [wood, k.dark(p.mid, 0.15)], -10, 1290, 690, 700, 50, 16); for (let i = 0; i < 9; i++) k.curve(k.alpha(p.pale, 0.12), 6, [-10, 716 + i * 11], [500, 704 + i * 12], [1290, 712 + i * 10]); for (let i = 0; i < 90; i++) { const x = rnd(0, 1280), y = rnd(720, 796); k.disc([p.a, p.b, p.pale][i % 3], x, y, 3.4); k.line(k.dark(p.near, 0.4), 1.5, [x, y + 3], [x, y + 13]); }
      } },
      { name: 'Cattle coming home from the Alps', sun: [540, 100], draw(k) {
        const { p, rnd } = k, wood = k.dark(p.mid, 0.35), wd = k.mix(p.a, p.ink, 0.5), g = k.light(p.mid, 0.12);
        range(k, k.mix(p.far, p.sky[3], 0.35), [[-20, 340], [120, 250], [240, 330], [370, 230], [490, 340], [640, 180], [760, 280], [900, 140], [1010, 240], [1130, 150], [1300, 280]], 220, 0.3); k.land(p.far, [[0, 460], [300, 400], [600, 440], [940, 360], [1280, 400]], true); k.pines(k.dark(p.far, 0.15), -10, 1290, 460, 36, 74, 22); k.land(g, [[0, 540], [280, 480], [640, 520], [1000, 450], [1280, 480]], true);
        for (const [x, y, w] of [[90, 540, 110], [250, 516, 90], [1010, 500, 130], [1170, 520, 100]]) { gabled(k, wd, k.dark(wd, 0.4), x, y, w, 40, 34); k.rect(p.pale, x, y - 12, w, 13); } k.pines(wood, 360, 520, 540, 50, 100, 24); k.pines(wood, 1080, 1180, 512, 50, 90, 24);
        k.land(k.light(p.near, 0.12), [[0, 640], [400, 600], [800, 620], [1280, 580]], true); k.land(k.light(p.near, 0.3), [[0, 720], [500, 676], [900, 690], [1290, 640], [1290, 740], [700, 780], [0, 790]], true);
        // Brown Alpine cows with a crown of flowers and a big bell, walking left.
        const cow = (x, y, s, q, crown) => {
          const at = (...a) => a.map(([u, v]) => [x + u * s, y + v * s]), d = k.dark(q, 0.35), l = k.light(q, 0.6);
          for (const [u, e] of [[-78, -10], [122, 10]]) k.line(d, 21 * s, ...at([u, -90], [u + e, -46], [u + e * 0.6, -4]));
          k.blob(q, ...at([172, -186], [140, -204], [40, -194], [-60, -204], [-112, -196], [-134, -150], [-120, -96], [-60, -78], [60, -72], [120, -84], [160, -100], [178, -150], [172, -186]));
          k.poly(d, ...at([60, -74], [116, -86], [108, -58], [72, -56])); k.blob(k.light(q, 0.14), ...at([150, -190], [60, -188], [-60, -196], [-90, -180], [0, -170], [100, -172], [150, -190]));
          for (const [u, e] of [[-104, -14], [148, 12]]) { k.line(q, 24 * s, ...at([u, -110], [u + e, -52], [u + e * 0.5, -8])); k.rect(p.ink, x + (u + e * 0.5 - 14) * s, y - 12 * s, 28 * s, 13 * s, 3 * s); }
          k.curve(d, 7 * s, ...at([172, -186], [194, -160], [190, -90])); k.disc(d, x + 190 * s, y - 82 * s, 9 * s, 17 * s);
          k.poly(q, ...at([-92, -200], [-160, -232], [-190, -200], [-170, -140], [-116, -110])); k.blob(q, ...at([-150, -252], [-206, -248], [-226, -216], [-254, -170], [-248, -146], [-222, -142], [-188, -168], [-158, -196], [-150, -252]));
          k.disc(l, x - 238 * s, y - 158 * s, 20 * s, 17 * s); k.disc(p.ink, x - 246 * s, y - 164 * s, 4 * s, 5 * s); k.disc(p.ink, x - 206 * s, y - 212 * s, 6 * s); k.disc(p.pale, x - 208 * s, y - 214 * s, 2 * s); k.poly(d, ...at([-158, -236], [-116, -242], [-108, -226], [-150, -216]));
          k.curve(p.pale, 9 * s, ...at([-196, -248], [-222, -270], [-214, -300])); k.curve(p.pale, 9 * s, ...at([-162, -252], [-150, -280], [-164, -304]));
          k.curve(k.dark(p.a, 0.4), 15 * s, ...at([-150, -212], [-136, -160], [-168, -128])); k.poly(p.b, ...at([-182, -132], [-150, -132], [-136, -82], [-196, -82])); k.disc(k.dark(p.b, 0.4), x - 166 * s, y - 80 * s, 9 * s); k.rect(k.light(p.b, 0.5), x - 188 * s, y - 98 * s, 44 * s, 5 * s);
          if (crown) { for (let i = 0; i < 46; i++) { const a = rnd(Math.PI, 2 * Math.PI), m = rnd(0.2, 1); k.disc([wood, p.a, p.b, p.pale, k.light(p.a, 0.4), wood][i % 6], x + (-180 + Math.cos(a) * 50 * m) * s, y + (-240 + Math.sin(a) * 58 * m) * s, rnd(7, 12) * s); } for (let i = 0; i < 5; i++) k.line([p.a, p.b][i % 2], 4 * s, ...at([-206 + i * 13, -250], [-210 + i * 14, -228])); }
          else for (let i = 0; i < 12; i++) k.disc([p.a, p.b, p.pale][i % 3], x + (-208 + i * 5) * s, y + (-252 - (i % 3) * 7) * s, 7 * s);
        };
        cow(1080, 650, 0.6, k.mix(p.b, p.ink, 0.6)); cow(330, 636, 0.55, k.mix(p.b, p.ink, 0.35)); cow(760, 738, 1.35, k.mix(p.b, p.ink, 0.42), true);
        for (let i = 0; i < 110; i++) { const x = rnd(0, 1280), y = rnd(748, 796); k.line(k.dark(p.near, 0.2), 2.5, [x, y + 12], [x + rnd(-6, 6), y - rnd(8, 20)]); if (i % 3 === 0) k.disc([p.a, p.b, p.pale][i % 9 / 3], x, y - 14, 4.5); }
      } },
    ] },

    slovenia: { name: 'Slovenia', base: 345, scheme: 'analogous', scenes: [
      { name: 'Ljubljana skyline', sun: [560, 110], draw(k) {
        const { p, rnd } = k, w = p.pale, pk = k.light(p.a, 0.12), r = k.dark(p.b, 0.3), wood = k.dark(p.mid, 0.3), g = k.dark(p.c, 0.35);
        range(k, p.far, [[-20, 480], [130, 420], [260, 450], [420, 370], [540, 430], [700, 400], [900, 440], [1300, 420]], 100, 0.25);
        k.land(p.mid, [[420, 640], [540, 520], [640, 400], [720, 332], [980, 320], [1090, 400], [1290, 560]], true); woods(k, [p.mid, k.light(p.mid, 0.12), k.dark(p.mid, 0.15), wood], 620, 1130, 370, 560, 170, 24);
        // The castle on its green hill, with the lookout tower.
        long(k, w, r, 700, 340, 116, 60, 34); long(k, k.light(p.c, 0.6), r, 880, 340, 124, 72, 36); long(k, w, r, 800, 340, 96, 50, 30); shaded(k, 1020, w, q => k.rect(q, 990, 264, 50, 90)); spire(k, r, 1015, 218, 64, 266); block(k, w, 790, 176, 46, 340); clock(k, 790, 214, 11); arch(k, panes(k), 790, 268, 14, 28); k.rect(k.light(w, 0.3), 762, 174, 56, 7); battlement(k, w, 764, 816, 175, 9, 9); k.poly(r, [768, 168], [784, 128], [796, 128], [812, 168]); k.rect(p.a, 789, 100, 3, 30); for (const u of [720, 770]) k.rect(w, u, 338, 60, 12); if (k.lit) k.glow(p.glow, 850, 280, 180, 0.25);
        town(k, -10, 1290, 640, 90, 150, [w, k.light(p.c, 0.45), k.light(p.b, 0.5), k.light(p.a, 0.6)], [r, k.dark(r, 0.25)], 1.2);
        // The pink Franciscan church above its steps.
        const x = 640; for (const u of [-92, 92]) { block(k, pk, x + u, 330, 44, 640); k.rect(w, x + u - 26, 326, 52, 7); arch(k, panes(k), x + u, 398, 16, 44); cap(k, g, x + u, 328, 42, 92); }
        k.rect(pk, x - 104, 432, 208, 224); for (const y of [430, 540]) k.rect(w, x - 110, y, 220, 8); for (const u of [-96, -52, 42, 86]) { k.rect(w, x + u, 438, 10, 102); k.rect(w, x + u, 548, 10, 108); } k.poly(pk, [x - 62, 432], [x - 48, 396], [x, 372], [x + 48, 396], [x + 62, 432]); k.line(w, 7, [x - 64, 428], [x - 48, 396], [x, 372], [x + 48, 396], [x + 64, 428]); k.rect(p.c, x - 4, 338, 8, 34, 4); k.disc(p.c, x, 336, 5); arch(k, k.dark(pk, 0.4), x, 424, 18, 34); arch(k, panes(k), x, 526, 36, 74); for (const u of [-70, 68]) { arch(k, k.dark(pk, 0.4), x + u, 520, 20, 54); arch(k, k.dark(pk, 0.5), x + u, 640, 22, 64); } arch(k, k.dark(pk, 0.65), x, 656, 42, 88);
        // The Triple Bridge, all balusters and lamps.
        k.rect(k.dark(w, 0.25), -10, 652, 1300, 26); woods(k, [wood, p.mid], -10, 400, 650, 668, 26, 17); woods(k, [wood, p.mid], 890, 1290, 650, 668, 26, 17); k.water(674);
        const rail = (x0, x1, y, q) => { k.rect(q, x0, y, x1 - x0, 6); k.rect(q, x0, y + 24, x1 - x0, 6); for (let u = x0 + 5; u < x1 - 3; u += 12) k.rect(q, u, y + 5, 5, 20, 2); };
        for (const [x0, x1, y, q] of [[470, 810, 652, k.dark(w, 0.28)], [430, 850, 684, w]]) { bridge(k, q, x0, x1, y + 28, y + 84, 2, { pier: 0.12, deck: 10, flat: 0.44 }); rail(x0, x1, y, q); for (let i = 0; i < 5; i++) { const u = x0 + i * (x1 - x0) / 4; k.rect(q, u - 7, y - 4, 14, 36); if (y > 660) { lamp(k, u, y - 4, 34); for (const e of [-12, 12]) k.disc(k.lit ? p.glow : w, u + e, y - 34, 6); } } }
        // One of the city's bridge dragons on its pedestal.
        const d = k.mix(p.near, p.ink, 0.35), l = k.light(d, 0.22), X = 236, Y = 690; k.poly(k.dark(w, 0.15), [X - 92, 800], [X - 84, Y], [X + 104, Y], [X + 112, 800]); k.rect(w, X - 94, Y - 6, 208, 14);
        k.curve(d, 20, [X + 66, Y - 24], [X + 120, Y - 20], [X + 132, Y - 70], [X + 100, Y - 92]); k.poly(d, [X + 84, Y - 84], [X + 98, Y - 122], [X + 116, Y - 90]);
        k.poly(l, [X + 6, Y - 104], [X + 40, Y - 236], [X + 66, Y - 196], [X + 104, Y - 214], [X + 100, Y - 160], [X + 134, Y - 150], [X + 78, Y - 72]); for (const [u, v] of [[40, -236], [104, -214], [134, -150]]) k.line(d, 5, [X + 22, Y - 92], [X + u, Y + v]);
        k.blob(d, [X - 48, Y - 20], [X - 56, Y - 90], [X - 22, Y - 134], [X + 24, Y - 110], [X + 70, Y - 76], [X + 92, Y - 30], [X + 70, Y - 4], [X, Y - 6], [X - 48, Y - 20]); k.curve(d, 36, [X - 26, Y - 100], [X - 58, Y - 146], [X - 36, Y - 190], [X - 58, Y - 206]); k.poly(d, [X - 34, Y - 226], [X - 74, Y - 232], [X - 122, Y - 204], [X - 118, Y - 196], [X - 84, Y - 196], [X - 112, Y - 180], [X - 106, Y - 172], [X - 60, Y - 180], [X - 28, Y - 192]); k.poly(d, [X - 52, Y - 226], [X - 30, Y - 256], [X - 34, Y - 218]); k.disc(p.glow, X - 70, Y - 214, 4);
        k.line(d, 18, [X - 36, Y - 70], [X - 62, Y - 40], [X - 58, Y - 8]); k.line(l, 18, [X + 42, Y - 50], [X + 20, Y - 26], [X + 24, Y - 8]); for (let i = 0; i < 6; i++) k.poly(l, [X - 14 + i * 5, Y - 186 + i * 16], [X + 2 + i * 5, Y - 182 + i * 16], [X - 8 + i * 5, Y - 170 + i * 16]);
      } },
      { name: 'Lake Bled', sun: [560, 100], draw(k) {
        const { p, rnd } = k, w = p.pale, r = k.dark(p.b, 0.25), wood = k.dark(p.mid, 0.35), x = 690;
        range(k, k.mix(p.far, p.sky[3], 0.35), [[-20, 400], [130, 320], [250, 370], [370, 260], [470, 330], [580, 270], [660, 320], [780, 210], [880, 300], [990, 240], [1130, 330], [1300, 280]], 160, 0.45);
        k.land(p.far, [[0, 480], [240, 420], [520, 460], [840, 400], [1280, 430]], true); k.land(p.mid, [[0, 560], [260, 510], [620, 550], [1000, 520], [1280, 500]], true); k.pines(k.dark(p.mid, 0.15), -10, 1290, 586, 30, 62, 16);
        // The castle on its sheer cliff.
        const rock = k.mix(p.mid, p.pale, 0.35); k.poly(rock, [900, 590], [926, 470], [918, 390], [946, 330], [1150, 316], [1210, 400], [1290, 470], [1290, 590]); for (let i = 0; i < 26; i++) { const u = rnd(930, 1170), v = rnd(350, 530); k.poly(i % 2 ? k.dark(rock, 0.3) : k.light(rock, 0.2), [u, v], [u + 14, v - 10], [u + 28, v + 20], [u + 12, v + 60], [u - 4, v + 34]); } woods(k, [p.mid, wood], 1100, 1290, 400, 580, 60, 24); k.rect(k.dark(w, 0.2), 940, 300, 214, 34); battlement(k, k.dark(w, 0.2), 940, 1154, 301, 11, 9); long(k, w, r, 962, 310, 100, 44, 40); long(k, w, r, 1070, 310, 74, 56, 44); block(k, w, 1062, 214, 34, 310); spire(k, r, 1062, 164, 46, 216); shaded(k, 950, w, q => k.rect(q, 932, 268, 36, 60)); spire(k, r, 950, 226, 48, 270);
        k.pines(wood, 870, 1290, 602, 50, 90, 18); k.water(592);
        // The island: a pilgrimage church, its tall white belfry and ninety-nine steps.
        const isle = () => {
          woods(k, [p.mid, wood, k.light(p.mid, 0.12)], 500, 890, 520, 588, 90, 26);
          long(k, w, r, 540, 566, 70, 50, 34); k.poly(r, [724, 440], [744, 384], [828, 384], [846, 440]); k.rect(w, 728, 438, 114, 120); for (let i = 0; i < 3; i++) arch(k, panes(k), 754 + i * 32, 520, 15, 56); shaded(k, 852, w, q => k.rect(q, 836, 452, 34, 100)); k.poly(r, [832, 454], [846, 416], [862, 420], [876, 454]); block(k, w, 786, 356, 16, 386); onion(k, r, 786, 358, 18, 36);
          block(k, w, x, 262, 58, 570); for (const y of [276, 372]) arch(k, y < 300 ? panes(k) : k.dark(w, 0.4), x, y + 46, 20, 44); clock(k, x, 350, 13); for (const y of [336, 440]) k.rect(k.light(w, 0.3), x - 32, y + 30, 64, 5); k.rect(k.light(w, 0.3), x - 35, 258, 70, 8); k.poly(r, [x - 34, 260], [x - 18, 226], [x + 18, 226], [x + 34, 260]); spire(k, r, x, 122, 38, 230); cross(k, p.c, x, 124, 24);
          woods(k, [p.mid, wood, k.light(p.mid, 0.12), k.dark(p.a, 0.3)], 490, 660, 552, 596, 44, 22); woods(k, [p.mid, wood, k.light(p.mid, 0.12)], 740, 900, 552, 596, 44, 22); k.poly(k.light(w, 0.1), [672, 548], [706, 548], [728, 606], [650, 606]); for (let i = 0; i < 12; i++) k.line(k.dark(w, 0.35), 1.6, [671 - i * 1.7, 552 + i * 4.8], [707 + i * 1.7, 552 + i * 4.8]); k.rect(k.dark(w, 0.3), 480, 600, 430, 9, 3);
        };
        if (k.lit) k.glow(p.glow, x, 420, 210, 0.3); isle(); k.reflect(608, isle, 0.28);
        // A pletna, the lake's own flat boat, under its striped awning.
        const bx = 420, by = 716; k.blob(k.mix(p.b, p.ink, 0.35), [bx - 170, by - 22], [bx - 120, by + 16], [bx, by + 24], [bx + 120, by + 16], [bx + 172, by - 26], [bx + 110, by - 4], [bx - 110, by - 4], [bx - 170, by - 22]); for (let i = 0; i < 6; i++) { const u = bx - 84 + i * 30; k.rect([p.a, w, p.c][i % 3], u - 9, by - 32, 18, 30, 7); k.disc(k.light(p.b, 0.55), u, by - 39, 8); } for (const u of [-104, 86]) k.rect(p.ink, bx + u, by - 78, 4, 76); for (let i = 0; i < 10; i++) k.rect(i % 2 ? w : p.a, bx - 112 + i * 21, by - 88, 21, 18); k.rect(p.ink, bx + 116, by - 70, 17, 58, 7); k.disc(k.light(p.b, 0.55), bx + 124, by - 79, 10); k.line(k.light(p.c, 0.3), 5, [bx + 104, by - 60], [bx + 168, by + 34]);
        foam(k, 250, 600, 744, 10, 0.16);
      } },
      { name: 'Predjama Castle', sun: [260, 120], draw(k) {
        const { p, rnd, c } = k, rock = k.mix(p.far, p.pale, 0.42), w = k.light(p.pale, 0.1), r = k.dark(p.b, 0.25), wood = k.dark(p.mid, 0.35), x = 700;
        k.land(p.far, [[0, 420], [200, 370], [420, 420], [1280, 400]], true); k.land(p.mid, [[0, 520], [300, 470], [560, 540], [1280, 500]], true); k.pines(k.dark(p.mid, 0.12), -10, 460, 560, 40, 90, 20);
        // The cliff, over a hundred meters high, and the cave behind the castle.
        const face = [[330, 800], [370, 620], [350, 500], [392, 380], [386, 270], [440, 180], [530, 130], [640, 96], [780, 84], [920, 100], [1060, 80], [1290, 60], [1290, 800]]; k.poly(rock, ...face); c.save(); c.beginPath(); face.forEach(([u, v], i) => (i ? c.lineTo(u, v) : c.moveTo(u, v))); c.clip();
        for (let i = 0; i < 90; i++) { const u = rnd(340, 1280), v = rnd(90, 700), a = rnd(16, 52), b = rnd(50, 150); k.poly([k.dark(rock, 0.18), k.light(rock, 0.16), k.dark(rock, 0.32)][i % 3], [u, v], [u + a * 0.5, v - 12], [u + a, v + b * 0.4], [u + a * 0.7, v + b], [u + a * 0.2, v + b * 0.8]); } for (let i = 0; i < 16; i++) { const u = rnd(360, 1260); k.line(k.alpha(p.ink, 0.25), rnd(3, 8), [u, rnd(90, 240)], [u + rnd(-14, 14), rnd(300, 460)], [u + rnd(-20, 20), rnd(480, 640)]); } c.restore();
        for (let u = 420; u < 1280; u += 38) k.pine(wood, u, 196 - Math.min(110, (u - 420) * 0.5) + rnd(-4, 10) * (u > 640 ? 1 : 0), rnd(44, 88));
        k.blob(k.dark(p.ink, 0), [470, 560], [462, 420], [500, 320], [580, 252], [700, 226], [830, 246], [920, 310], [960, 420], [950, 560], [700, 600], [470, 560]); k.curve(k.light(rock, 0.25), 9, [462, 430], [496, 322], [580, 248], [700, 220], [832, 240], [926, 306], [966, 420]);
        // White walls stacked under the arch.
        const win = (u, v) => { k.rect(k.light(w, 0.1), u - 9, v - 3, 18, 26); k.rect(panes(k), u - 6, v, 12, 20); };
        long(k, k.dark(w, 0.16), k.dark(r, 0.15), 730, 580, 168, 178, 56); for (const v of [430, 480]) for (const u of [812, 866]) win(u, v);
        k.poly(w, [610, 620], [610, 356], [676, 286], [742, 356], [742, 620]); k.poly(k.dark(w, 0.2), [706, 620], [706, 318], [742, 356], [742, 620]); k.line(r, 13, [600, 366], [676, 284], [752, 366]); for (const v of [344, 400, 456, 512]) for (const u of v < 350 ? [676] : [640, 688]) win(u, v);
        k.rect(w, 516, 420, 100, 200); k.poly(r, [508, 422], [526, 362], [606, 362], [622, 422]); k.poly(k.dark(r, 0.3), [508, 422], [512, 408], [619, 408], [622, 422]); for (const v of [444, 500]) for (const u of [542, 586]) win(u, v); k.rect(w, 742, 500, 130, 130); k.poly(r, [736, 502], [750, 462], [864, 462], [880, 502]); for (const u of [766, 806, 846]) win(u, 526); block(k, w, 890, 470, 46, 640); k.poly(r, [860, 472], [878, 420], [902, 420], [920, 472]); win(884, 500);
        k.poly(k.dark(w, 0.1), [500, 580], [920, 580], [940, 690], [480, 690]); for (let i = 0; i < 24; i++) k.rect(k.alpha(p.ink, 0.13), rnd(500, 900), rnd(592, 680), rnd(14, 34), 4); arch(k, k.dark(w, 0.65), 566, 690, 40, 66); for (const u of [650, 740, 830]) k.rect(k.dark(w, 0.6), u, 612, 7, 20); if (k.lit) k.glow(p.glow, x, 480, 230, 0.28);
        // The meadow, the path and an orchard.
        k.land(p.mid, [[0, 660], [320, 640], [640, 690], [960, 676], [1280, 640]], true); k.land(k.dark(p.mid, 0.14), [[0, 736], [420, 700], [900, 730], [1280, 700]], true); k.poly(k.light(p.near, 0.4), [548, 688], [586, 688], [600, 716], [520, 740], [500, 800], [380, 800], [440, 728]); woods(k, [p.mid, wood, k.light(p.mid, 0.12)], 920, 1290, 640, 700, 50, 26); for (const [u, v, h] of [[90, 740, 110], [230, 716, 84], [700, 752, 76], [860, 768, 96], [1060, 760, 110]]) { k.tree(k.light(p.mid, 0.16), u, v, h); for (let i = 0; i < 8; i++) k.disc(p.a, u + rnd(-0.28, 0.28) * h, v - rnd(0.44, 0.86) * h, 3.6); } k.pine(wood, 330, 720, 170); k.pine(wood, 390, 706, 120); k.pine(wood, 1200, 740, 200);
      } },
    ] },

    croatia: { name: 'Croatia', base: 240, scheme: 'complementary', scenes: [
      { name: 'Zagreb skyline', sun: [860, 120], draw(k) {
        const { p, rnd } = k, x = 700, s = k.light(p.a, 0.6), d = k.dark(s, 0.55), r = k.dark(p.a, 0.2), r2 = k.dark(p.b, 0.35), wood = k.dark(p.mid, 0.3);
        k.land(p.far, [[0, 440], [240, 380], [520, 350], [860, 310], [1280, 360]], true); k.land(k.dark(p.far, 0.12), [[0, 500], [340, 450], [720, 470], [1280, 430]], true); k.city(k.mix(p.far, p.mid, 0.5), 780, 1290, 420, 530); woods(k, [p.mid, k.dark(p.mid, 0.14), k.light(p.mid, 0.1)], -10, 1290, 500, 600, 150, 26);
        // The Upper Town: Lotrščak Tower and the short blue funicular.
        k.land(p.mid, [[-10, 560], [120, 520], [400, 516], [520, 600], [560, 700]], true); town(k, 20, 280, 540, 40, 70, [p.pale, s, k.light(p.b, 0.5)], [r, r2]); block(k, p.pale, 330, 404, 66, 560); lamps(k, p.pale, 297, 414, 66, 130, 2, 4, 10, 16); k.poly(r2, [290, 406], [330, 356], [370, 406]); block(k, p.pale, 330, 338, 20, 372); spire(k, r2, 330, 308, 30, 340); town(k, 372, 452, 548, 40, 60, [p.pale, s], [r]);
        // The cathedral's twin openwork spires.
        k.poly(r2, [640, 470], [660, 396], [900, 396], [920, 470]); k.rect(k.dark(s, 0.12), 740, 466, 180, 190); for (let i = 0; i < 5; i++) { lancet(k, panes(k), 798 + i * 27, 600, 13, 84); k.rect(s, 809 + i * 27, 452, 6, 200); spire(k, s, 812 + i * 27, 424, 9, 454); }
        k.rect(s, x - 54, 420, 108, 240); k.poly(s, [x - 50, 422], [x, 346], [x + 50, 422]); cross(k, s, x, 348, 20); k.disc(panes(k), x, 402, 13); lancet(k, panes(k), x, 540, 44, 100); for (const u of [-11, 0, 11]) k.rect(s, x + u - 1, 450, 2.5, 90); k.poly(k.light(s, 0.25), [x - 46, 656], [x - 40, 590], [x, 552], [x + 40, 590], [x + 46, 656]); lancet(k, d, x, 656, 50, 74);
        for (const e of [-1, 1]) { const t = x + e * 80; block(k, s, t, 292, 58, 660); for (const y of [308, 400, 490, 580]) { lancet(k, y < 500 ? panes(k) : d, t, y + 76, 24, 70); k.rect(s, t - 1.5, y, 3, 76); k.rect(k.light(s, 0.3), t - 33, y + 80, 66, 4); } for (const u of [-28, 28]) { k.rect(s, t + u - 4, 280, 8, 380); spire(k, s, t + u, 238, 11, 294); } for (const u of [-14, 0, 14]) k.poly(s, [t + u - 10, 294], [t + u, 266], [t + u + 10, 294]);
          spire(k, s, t, 78, 46, 294); for (let y = 128; y < 280; y += 20) { const m = (y - 78) * 0.105; k.poly(k.dark(s, 0.5), [t, y - 6], [t + m * 0.5, y + 1], [t, y + 8], [t - m * 0.5, y + 1]); for (const u of [-1, 1]) k.poly(s, [t + u * (m + 6), y - 5], [t + u * m, y - 6], [t + u * m, y + 4]); } k.rect(s, t - 7, 90, 14, 4); cross(k, s, t, 80, 18); }
        town(k, 440, 1290, 706, 60, 110, [p.pale, s, k.light(p.b, 0.4), k.light(p.c, 0.5)], [r, r2], 1.1); town(k, -10, 370, 706, 70, 110, [p.pale, k.light(p.b, 0.4), k.light(p.c, 0.5)], [r, r2], 1.1);
        k.poly(k.dark(p.mid, 0.3), [372, 706], [440, 706], [444, 540], [410, 540]); for (const u of [0, 34]) k.line(p.pale, 2.5, [388 + u, 706], [414 + u * 0.7, 540]); const f = k.light(p.c, 0.1); k.rect(f, 396, 604, 40, 54, 5); k.rect(p.pale, 396, 624, 40, 4); k.rect(panes(k), 401, 609, 30, 14); k.rect(panes(k), 401, 632, 30, 12);
        // A blue tram.
        k.rect(k.dark(p.near, 0.15), 0, 700, 1280, 100); k.rect(k.light(p.near, 0.2), 0, 700, 1280, 6); k.rect(p.pale, 0, 772, 1280, 3); k.rect(p.pale, 0, 784, 1280, 3); k.line(p.ink, 2, [0, 654], [1290, 660]); k.line(p.ink, 3, [660, 710], [690, 684], [664, 658]);
        for (const [u, m] of [[470, 210], [690, 180]]) { k.rect(f, u, 706, m, 62, 10); k.rect(p.pale, u, 742, m, 5); for (let v = u + 12; v < u + m - 24; v += 33) k.rect(panes(k), v, 714, 26, 24, 3); for (const v of [u + 40, u + m - 40]) k.disc(p.ink, v, 768, 11); } k.rect(p.ink, 678, 716, 14, 46); if (k.lit) k.disc(p.glow, 866, 754, 5); for (const u of [60, 240, 960, 1160]) lamp(k, u, 712, 66); woods(k, [wood], 940, 1290, 694, 704, 14, 15);
      } },
      { name: 'Dubrovnik old town', sun: [560, 96], draw(k) {
        const { p, rnd } = k, st = k.light(p.b, 0.62), r = [p.a, k.dark(p.a, 0.14), k.dark(p.a, 0.28)], wood = k.dark(p.mid, 0.3), dk = k.dark(st, 0.2);
        k.land(k.mix(p.far, p.sky[3], 0.3), [[-10, 420], [90, 380], [200, 366], [330, 398], [440, 420]], true); k.wash(422, 800, k.light(p.water, 0.22), p.water); for (let i = 0; i < 60; i++) k.rect(k.alpha(p.pale, 0.22), rnd(0, 420), rnd(424, 720), rnd(14, 44), 1.8);
        // Mount Srđ behind the town.
        k.land(p.far, [[426, 470], [470, 400], [600, 322], [760, 270], [980, 220], [1290, 230]], true); for (let i = 0; i < 40; i++) { const x = rnd(640, 1280), y = rnd(290, 430); k.line(k.alpha(p.pale, 0.14), 3, [x, y], [x + rnd(20, 60), y - rnd(0, 10)]); } woods(k, [p.mid, k.dark(p.mid, 0.14)], 540, 1290, 400, 440, 80, 19);
        // The town: a sea of tiled roofs inside the walls.
        k.poly(dk, [410, 640], [430, 470], [560, 420], [1150, 410], [1290, 440], [1290, 640]); 
        for (let j = 0; j < 7; j++) { const y = 452 + j * 27; for (let x = 440 - j * 3 + (j % 2) * 14; x < 1280; x += rnd(40, 58)) (rnd() < 0.3 ? gabled : long)(k, [st, p.pale, k.light(p.a, 0.65)][Math.floor(rnd(0, 3))], r[Math.floor(rnd(0, 3))], x, y + rnd(-3, 5), rnd(38, 54), rnd(17, 26), rnd(15, 22)); }
        // The cathedral's dome, the bell tower and the friars' belfry.
        long(k, st, r[1], 640, 560, 150, 96, 34, true); block(k, st, 716, 384, 74, 470); for (const u of [-24, 0, 24]) arch(k, panes(k), 716 + u, 440, 13, 38); k.rect(k.light(st, 0.3), 674, 380, 84, 7); dome(k, k.dark(p.c, 0.1), 716, 381, 38, 52); block(k, st, 716, 312, 16, 334); dome(k, k.dark(p.c, 0.1), 716, 313, 10, 12); cross(k, st, 716, 303, 18); for (const u of [664, 700, 736, 770]) arch(k, panes(k), u, 530, 14, 40);
        block(k, st, 830, 300, 40, 520); for (const y of [312, 372]) arch(k, panes(k), 830, y + 42, 17, 38); clock(k, 830, 436, 13); k.rect(k.light(st, 0.3), 806, 296, 48, 6); block(k, st, 830, 268, 26, 298); arch(k, panes(k), 830, 294, 11, 22); dome(k, k.dark(st, 0.25), 830, 269, 15, 18);
        block(k, st, 560, 356, 34, 470); arch(k, panes(k), 560, 402, 14, 34); k.rect(k.light(st, 0.3), 540, 352, 40, 5); dome(k, r[1], 560, 353, 18, 22); block(k, st, 1010, 340, 36, 480); arch(k, panes(k), 1010, 386, 15, 34); dome(k, r[1], 1010, 341, 19, 22);
        // The round Minčeta Tower and the sea walls.
        const wall = [[396, 706], [404, 604], [520, 612], [700, 606], [900, 614], [1090, 600], [1290, 596], [1290, 706]]; k.poly(st, ...wall); k.poly(k.alpha(p.ink, 0.16), [396, 706], [400, 660], [1290, 664], [1290, 706]); for (let i = 0; i < 120; i++) k.rect(k.alpha(p.ink, 0.11), rnd(404, 1280), rnd(622, 700), rnd(12, 32), 4); battlement(k, st, 404, 1290, 606, 15, 12);
        for (const [x, t, w] of [[452, 520, 100], [760, 580, 74], [1080, 540, 130]]) { shaded(k, x + w * 0.1, st, q => k.poly(q, [x - w / 2, t], [x + w / 2, t], [x + w * 0.58, 712], [x - w * 0.58, 712])); for (let i = 0; i < 12; i++) k.rect(k.alpha(p.ink, 0.13), x + rnd(-0.45, 0.3) * w, rnd(t + 16, 700), rnd(12, 26), 4); k.rect(k.light(st, 0.25), x - w * 0.54, t - 3, w * 1.08, 8); battlement(k, st, x - w * 0.54, x + w * 0.54, t - 2, 13, 13); k.rect(k.dark(st, 0.65), x - 5, t + 40, 9, 18); }
        shaded(k, 462, st, q => k.rect(q, 424, 462, 60, 60)); k.rect(k.light(st, 0.25), 418, 460, 72, 6); battlement(k, st, 418, 490, 461, 10, 12);
        k.water(724); for (const [x, y, w] of [[420, 728, 60], [560, 724, 90], [700, 732, 80], [860, 726, 100], [1000, 732, 80], [1160, 728, 110]]) { k.poly(k.dark(st, 0.32), [x - w, y + 6], [x - w * 0.6, y - 30], [x, y - 40], [x + w * 0.7, y - 26], [x + w, y + 6]); k.poly(k.dark(st, 0.12), [x - w * 0.6, y - 30], [x, y - 40], [x + w * 0.4, y - 32], [x - w * 0.1, y - 14]); } foam(k, 340, 1290, 736, 40, 0.5);
        sailboat(k, 200, 560, 90, p.a); sailboat(k, 90, 470, 34, p.b); for (const [x, y, q] of [[330, 770, p.a], [560, 782, p.b]]) { k.blob(q, [x - 70, y - 6], [x, y + 10], [x + 70, y - 6], [x, y - 8], [x - 70, y - 6]); k.rect(p.ink, x - 7, y - 32, 14, 28, 6); k.disc(p.pale, x, y - 38, 7); k.line(p.pale, 3, [x - 36, y - 34], [x + 36, y - 10]); }
      } },
      { name: 'Plitvice Lakes', sun: [560, 80], draw(k) {
        const { p, rnd, c } = k, W = p.pale, aqua = k.mix(p.water, p.c, 0.45), moss = k.dark(p.mid, 0.1), gold = [p.a, p.b, k.dark(p.a, 0.22), k.dark(p.b, 0.25), p.mid, k.dark(p.mid, 0.2)];
        k.land(p.far, [[0, 270], [260, 200], [520, 236], [860, 170], [1280, 210]], true); woods(k, [p.far, k.dark(p.far, 0.14), k.dark(p.a, 0.3), k.dark(p.b, 0.35)], -10, 1290, 240, 340, 190, 27);
        // The Great Waterfall, dropping over a pale cliff.
        const rock = k.mix(p.far, p.pale, 0.42); k.poly(rock, [440, 500], [470, 300], [560, 262], [640, 240], [820, 236], [960, 268], [1040, 310], [1070, 500]); for (let i = 0; i < 44; i++) { const x = rnd(470, 1030), y = rnd(270, 440), h = rnd(30, 90); k.poly(i % 2 ? k.dark(rock, 0.28) : k.light(rock, 0.18), [x, y], [x + 16, y - 8], [x + 24, y + h * 0.6], [x + 8, y + h]); }
        const falls = (x0, x1, y0, y1, n, spread = 0) => { for (let i = 0; i < n; i++) { const x = rnd(x0, x1), w = rnd(4, 13), y = y0 + rnd(-4, 8), m = (x0 + x1) / 2; k.poly([W, k.mix(W, aqua, 0.3), k.mix(W, aqua, 0.15)][i % 3], [x - w / 2, y], [x + w / 2, y], [x + (x - m) * spread + w * 0.8, y1], [x + (x - m) * spread - w * 0.8, y1]); } };
        falls(650, 780, 240, 500, 34, 0.12); falls(800, 830, 246, 500, 8); falls(570, 590, 268, 500, 5); falls(890, 920, 262, 500, 7);
        woods(k, gold, -10, 470, 330, 500, 120, 30); woods(k, gold, 1030, 1290, 300, 500, 90, 30); woods(k, gold, 450, 1060, 226, 262, 30, 20);
        // Pools stepping down, each spilling into the next.
        const shelf = (y, h, runs) => { k.wash(y - 48, y + 6, k.light(aqua, 0.12), k.light(aqua, 0.34)); for (let i = 0; i < 24; i++) k.rect(k.alpha(W, 0.4), rnd(0, 1280), rnd(y - 44, y), rnd(16, 50), 2); k.land(moss, Array.from({ length: 33 }, (_, i) => [i * 40, y + Math.sin(i * 1.7) * 6]), true); for (let i = 0; i < 50; i++) k.disc([k.light(moss, 0.18), k.dark(moss, 0.25), k.dark(p.a, 0.35)][i % 3], rnd(0, 1280), rnd(y + 10, y + h), rnd(12, 30), rnd(8, 18)); for (const [a, b] of runs) falls(a, b, y, y + h + 6, Math.round((b - a) / 5), 0.06); foam(k, 0, 1280, y + h + 6, 40, 0.5); };
        shelf(530, 62, [[60, 200], [330, 420], [560, 780], [860, 960], [1100, 1240]]); shelf(652, 66, [[-10, 130], [220, 480], [640, 700], [900, 1160]]);
        k.wash(716, 800, k.light(aqua, 0.3), k.dark(aqua, 0.25)); foam(k, 0, 1280, 722, 46, 0.5); for (let i = 0; i < 40; i++) k.rect(k.alpha(W, 0.35), rnd(0, 1280), rnd(734, 796), rnd(16, 50), 2);
        for (const [x, y, r] of [[0, 520, 40], [270, 522, 30], [500, 520, 28], [820, 520, 26], [1020, 522, 34], [1280, 520, 40], [570, 646, 34], [790, 648, 40], [1230, 646, 40]]) for (let i = 0; i < 7; i++) k.disc(gold[i % 6], x + rnd(-1, 1) * r, y - rnd(0, 1) * r, r * rnd(0.5, 0.8), r * rnd(0.4, 0.7));
        // The boardwalk.
        const wd = k.light(k.mix(p.near, p.b, 0.35), 0.25); const deck = [[-10, 770], [260, 744], [520, 750], [760, 724], [960, 616], [1290, 600]]; for (let i = 0; i < 5; i++) { const [a, b] = deck[i], [u, v] = deck[i + 1], n = Math.round((u - a) / 26); for (let j = 0; j < n; j++) { const x = a + (u - a) * j / n, y = b + (v - b) * j / n; k.line(k.dark(wd, 0.45), 6, [x, y], [x, y + 26]); } } k.line(k.dark(wd, 0.35), 22, ...deck.map(([x, y]) => [x, y + 5])); k.line(wd, 17, ...deck); for (let i = 0; i < 5; i++) { const [a, b] = deck[i], [u, v] = deck[i + 1], n = Math.round(Math.hypot(u - a, v - b) / 13); for (let j = 0; j < n; j++) { const x = a + (u - a) * j / n, y = b + (v - b) * j / n; k.line(k.dark(wd, 0.3), 2, [x - 3, y - 8], [x + 3, y + 8]); } }
        for (const [x, y, q] of [[600, 738, p.a], [634, 734, p.pale]]) { k.line(p.ink, 6, [x - 4, y], [x - 3, y - 26]); k.line(p.ink, 6, [x + 6, y], [x + 3, y - 26]); k.rect(q, x - 9, y - 56, 18, 34, 7); k.disc(k.light(p.b, 0.55), x, y - 64, 8); k.dome(p.ink, x, y - 65, 9, 9); }
      } },
    ] },

    ukraine: { name: 'Ukraine', base: 90, scheme: 'split', scenes: [
      { name: 'Kyiv skyline', sun: [560, 100], draw(k) {
        const { p, rnd } = k, x = 706, w = k.light(p.pale, 0.1), t = k.mix(p.far, p.pale, 0.58), g = p.a, gr = k.dark(p.c, 0.2), wood = k.dark(p.mid, 0.3);
        k.land(p.far, [[0, 500], [280, 440], [620, 470], [960, 420], [1280, 460]], true); k.city(p.far, -10, 1290, 430, 520, { gap: [600, 800] }); k.city(k.mix(p.far, p.mid, 0.5), 60, 1290, 490, 570);
        // St. Andrew's Church on its hill: a big dome with four slim ones around it.
        k.land(p.mid, [[60, 712], [160, 600], [280, 540], [440, 540], [560, 620], [620, 712]], true); const ax = 360; k.poly(w, [ax - 120, 580], [ax - 96, 540], [ax + 96, 540], [ax + 120, 580]); block(k, t, ax, 440, 150, 548); for (const u of [-50, 0, 50]) { arch(k, panes(k), ax + u, 520, 16, 50); k.rect(w, ax + u - 25, 442, 5, 104); } k.rect(w, ax - 80, 438, 160, 7); k.poly(w, [ax - 40, 440], [ax, 414], [ax + 40, 440]); block(k, t, ax, 372, 62, 424); for (const u of [-18, 0, 18]) arch(k, panes(k), ax + u, 412, 9, 32); k.rect(w, ax - 35, 368, 70, 6); dome(k, gr, ax, 369, 34, 36); block(k, g, ax, 318, 12, 336); onion(k, g, ax, 319, 15, 26, 16);
        for (const u of [-66, 66]) { block(k, t, ax + u, 382, 22, 439); k.rect(w, ax + u - 14, 378, 28, 6); arch(k, panes(k), ax + u, 420, 8, 26); onion(k, gr, ax + u, 380, 24, 34); onion(k, g, ax + u, 350, 9, 18, 12); }
        woods(k, [p.mid, wood, k.light(p.mid, 0.12)], 90, 640, 580, 690, 120, 24);
        // St. Sophia's Cathedral: white walls under a cluster of green and golden domes.
        const cx = 980; k.rect(w, cx - 190, 540, 380, 172); for (let i = 0; i < 9; i++) { const u = cx - 168 + i * 42; k.dome(w, u, 541, 21, 16); arch(k, panes(k), u, 610, 13, 44); arch(k, k.dark(w, 0.45), u, 700, 18, 56); k.rect(k.dark(w, 0.16), u + 19, 530, 5, 180); }
        const drum = (u, y, r, h, q, foot) => { block(k, w, cx + u, y, r * 1.5, foot); for (const e of [-0.4, 0, 0.4]) arch(k, panes(k), cx + u + e * r, y + h * 0.8, r * 0.2, h * 0.6); k.rect(k.light(q, 0.3), cx + u - r * 0.85, y - 3, r * 1.7, 5); onion(k, q, cx + u, y - 2, r * 1.75, r * 1.75, r * 0.6); };
        for (const u of [-160, 160]) drum(u, 486, 24, 40, gr, 540); for (const u of [-112, 112]) drum(u, 450, 25, 46, gr, 540); for (const u of [-58, 58]) drum(u, 418, 27, 54, g, 530); drum(0, 366, 42, 80, g, 530); for (const u of [-86, 86]) drum(u, 500, 21, 34, gr, 542);
        // Its great bell tower: four pale tiers and a golden top.
        for (const [y, h, s] of [[560, 156, 136], [424, 136, 116], [300, 124, 98], [204, 96, 78]]) { block(k, t, x, y, s, y + h + 1); k.rect(w, x - s / 2 - 7, y - 4, s + 14, 9); for (const e of [-0.46, -0.24, 0.18, 0.4]) k.rect(w, x + e * s - 1, y + 6, 6, h - 10); arch(k, y > 540 ? k.dark(t, 0.65) : panes(k), x, y + h - 10, s * 0.26, h * 0.7); k.ring(w, 4, x, y + h - 10 - h * 0.7 + s * 0.13, s * 0.17, s * 0.17, Math.PI, 0); for (const e of [-0.37, 0.37]) k.disc(w, x + e * s, y + h * 0.4, 5); }
        shaded(k, x + 8, g, q => k.poly(q, [x - 44, 200], [x - 40, 182], [x - 24, 160], [x + 24, 160], [x + 40, 182], [x + 44, 200])); block(k, w, x, 132, 32, 162); for (const e of [-8, 8]) arch(k, panes(k), x + e, 158, 8, 22); onion(k, g, x, 134, 44, 70, 32); if (k.lit) k.glow(p.glow, x, 150, 110, 0.35);
        k.rect(w, 520, 662, 770, 54); k.rect(k.dark(p.c, 0.3), 516, 655, 780, 9); for (let i = 0; i < 16; i++) arch(k, k.dark(w, 0.18), 545 + i * 48, 710, 24, 34); arch(k, k.dark(w, 0.6), x, 716, 38, 60);
        // Chestnut trees in flower.
        k.land(k.dark(p.near, 0.1), [[0, 716], [640, 706], [1280, 712]], true); for (let i = 0; i < 15; i++) { const u = i * 96 - 30 + rnd(-14, 14), h = rnd(84, 118); if (u > 610 && u < 800) continue; k.tree([p.mid, wood][i % 2], u, 772, h); for (let j = 0; j < 9; j++) { const a = u + rnd(-0.3, 0.3) * h, b = 772 - rnd(0.44, 0.88) * h; k.poly(p.pale, [a - 3.5, b + 7], [a, b - 8], [a + 3.5, b + 7]); } } k.poly(k.light(p.near, 0.35), [676, 716], [736, 716], [810, 800], [600, 800]);
      } },
      { name: 'Sunflowers and a windmill', sun: [840, 100], draw(k) {
        const { p, rnd, c } = k, x = 700, wd = k.mix(p.near, p.a, 0.32), green = k.dark(p.mid, 0.1);
        k.cloud(k.alpha(p.pale, 0.14), 1000, 250, 90); k.cloud(k.alpha(p.pale, 0.1), 480, 380, 80); k.land(p.far, [[0, 520], [320, 470], [700, 500], [1280, 450]], true); k.land(k.mix(p.far, p.a, 0.5), [[0, 548], [400, 520], [900, 540], [1280, 500]], true); woods(k, [p.mid, green], -10, 420, 540, 556, 40, 20); woods(k, [p.mid, green], 900, 1290, 520, 540, 40, 20);
        // Whitewashed cottages under thatch.
        for (const [u, y, w] of [[930, 590, 190], [330, 586, 130]]) { const th = k.mix(p.a, p.near, 0.4); k.rect(p.pale, u, y - 62, w, 64); k.rect(k.dark(p.c, 0.1), u, y - 8, w, 10); shaded(k, u + w * 0.72, th, q => k.blob(q, [u - 20, y - 54], [u - 20, y - 54], [u + 10, y - 104], [u + 40, y - 128], [u + w - 40, y - 128], [u + w - 10, y - 104], [u + w + 20, y - 54], [u + w + 20, y - 54], [u - 20, y - 54]), 0.18); k.rect(th, u + w * 0.66, y - 142, 16, 24); for (let i = 0; i < 9; i++) k.line(k.alpha(p.ink, 0.16), 2, [u + i * w / 9 + 6, y - 118], [u + i * w / 8 - 4, y - 60]); for (const e of [0.2, 0.8]) { k.rect(p.b, u + w * e - 17, y - 46, 34, 24); k.rect(panes(k), u + w * e - 9, y - 46, 18, 24); } k.rect(k.dark(p.b, 0.2), u + w * 0.5 - 10, y - 46, 20, 46); }
        // The post mill, all boards and four long sails.
        k.poly(k.dark(wd, 0.4), [x - 74, 618], [x - 20, 520], [x + 20, 520], [x + 74, 618], [x + 56, 618], [x, 548], [x - 56, 618]); k.rect(k.dark(wd, 0.3), x - 9, 510, 18, 110); k.rect(k.dark(wd, 0.4), x - 82, 612, 164, 10);
        taper(k, wd, x, 326, 124, 532, 146); for (let u = -58; u < 62; u += 13) k.line(k.dark(wd, 0.3), 2, [x + u, 330], [x + u * 1.16, 530]); shaded(k, x + 14, k.dark(wd, 0.35), q => k.poly(q, [x - 80, 334], [x - 40, 262], [x, 240], [x + 40, 262], [x + 80, 334])); k.rect(panes(k), x - 48, 440, 24, 30); k.rect(panes(k), x + 26, 440, 24, 30); k.rect(k.dark(wd, 0.4), x - 82, 526, 164, 9);
        c.save(); c.translate(x, 356); for (let i = 0; i < 4; i++) { c.save(); c.rotate(0.42 + i * Math.PI / 2); k.rect(k.dark(wd, 0.55), -4.5, -222, 9, 222); k.rect(k.alpha(p.pale, 0.55), 5, -216, 32, 158); for (let j = 0; j < 9; j++) k.rect(k.dark(wd, 0.5), 0, -218 + j * 19.6, 38, 4); k.rect(k.dark(wd, 0.5), 35, -218, 4, 161); c.restore(); } k.disc(k.dark(wd, 0.6), 0, 0, 15); k.disc(p.pale, 0, 0, 5); c.restore();
        // The field, small and far to large and near.
        k.land(green, [[0, 612], [400, 596], [800, 606], [1280, 588]], true);
        const head = (u, v, r) => { const q = k.lit ? k.light(p.a, 0.1) : p.a; for (let i = 0; i < 14; i++) { const a = i * 0.449; k.poly(i % 2 ? q : k.dark(q, 0.16), [u + Math.cos(a - 0.3) * r * 0.5, v + Math.sin(a - 0.3) * r * 0.5], [u + Math.cos(a) * r * 1.08, v + Math.sin(a) * r * 1.08], [u + Math.cos(a + 0.3) * r * 0.5, v + Math.sin(a + 0.3) * r * 0.5]); } k.disc(k.mix(p.near, p.ink, 0.4), u, v, r * 0.52); k.ring(k.mix(p.near, p.a, 0.45), r * 0.1, u, v, r * 0.36); };
        for (let i = 0; i < 420; i++) { const f = i / 420, y = 604 + f * 60, r = 3 + f * 7; k.disc(k.dark(p.a, 0.25 * (i % 3) / 2), rnd(0, 1280), y, r, r * 0.8); if (i % 3 === 0) k.disc(green, rnd(0, 1280), y + r, r * 1.3, r * 0.7); }
        for (const [n, y, r] of [[34, 672, 17], [22, 708, 28], [13, 768, 48]]) for (let i = 0; i < n; i++) { const u = (i + 0.5) * 1280 / n + rnd(-0.25, 0.25) * r, v = y + rnd(-0.4, 0.4) * r; k.line(k.light(green, 0.12), r * 0.16, [u, v], [u + r * 0.1, v + r * 3]); for (const e of [-1, 1]) k.blob(e > 0 ? k.light(green, 0.2) : k.light(green, 0.1), [u, v + r * 1.9], [u + e * r * 0.5, v + r * 1.1], [u + e * r * 1.3, v + r * 1.3], [u + e * r * 0.8, v + r * 1.9], [u, v + r * 1.9]); head(u, v, r); }
      } },
      { name: 'Kamianets-Podilskyi Castle', sun: [540, 100], draw(k) {
        const { p, rnd } = k, st = k.light(p.a, 0.42), r = k.mix(p.b, p.ink, 0.3), wood = k.dark(p.mid, 0.3), rock = k.mix(p.mid, p.pale, 0.35);
        k.land(p.far, [[0, 470], [300, 430], [700, 450], [1280, 410]], true); town(k, -10, 330, 520, 30, 56, [k.light(p.far, 0.35), p.pale], [k.dark(p.far, 0.2)]); block(k, k.light(p.far, 0.4), 170, 392, 28, 520); spire(k, k.dark(p.far, 0.2), 170, 340, 34, 394);
        // The rock above the canyon.
        k.poly(rock, [-10, 540], [300, 524], [330, 600], [350, 800], [-10, 800]); k.poly(k.dark(rock, 0.1), [440, 800], [470, 640], [500, 540], [1290, 520], [1290, 800]); for (let i = 0; i < 90; i++) { const a = i % 3 === 0, x = a ? rnd(0, 290) : rnd(510, 1270), y = rnd(556, 720), w = rnd(30, 80), h = rnd(10, 40); k.poly(i % 2 ? k.dark(rock, 0.3) : k.light(rock, 0.16), [x, y], [x + w * 0.5, y - 8], [x + w, y], [x + w * 0.9, y + h], [x + w * 0.1, y + h * 0.8]); } woods(k, [p.mid, wood, k.light(p.mid, 0.1)], 480, 1290, 640, 730, 110, 25); woods(k, [p.mid, wood], -10, 330, 660, 740, 60, 25);
        // The stone bridge over the gap.
        bridge(k, k.dark(st, 0.18), 250, 560, 506, 760, 3, { pier: 0.34, deck: 34, flat: 1 }); battlement(k, k.dark(st, 0.18), 250, 560, 505, 16, 10);
        // Walls and a crowd of towers under pointed caps.
        const wall = (x0, x1, y0, y1, q) => { k.poly(q, [x0, y0], [x1, y1], [x1, 572], [x0, 572]); for (let i = 0; i < (x1 - x0) / 9; i++) k.rect(k.alpha(p.ink, 0.12), rnd(x0, x1 - 20), rnd(Math.max(y0, y1) + 10, 560), rnd(9, 22), 3.5); battlement(k, q, x0, x1, Math.max(y0, y1) + 1, 11, 9); };
        const tower = (x, w, top, base, cap, square) => { const q = square ? k.light(st, 0.14) : st; shaded(k, x + w * 0.12, q, z => k.poly(z, [x - w / 2, top], [x + w / 2, top], [x + w * 0.56, base], [x - w * 0.56, base])); for (let i = 0; i < w / 5; i++) k.rect(k.alpha(p.ink, 0.13), x + rnd(-0.45, 0.25) * w, rnd(top + 34, base - 8), rnd(9, 20), 3.5); k.rect(k.light(q, 0.25), x - w * 0.55, top - 2, w * 1.1, 6); for (const e of [-0.28, 0, 0.28]) k.rect(k.dark(q, 0.62), x + e * w - 3.5, top + 12, 7, 13); k.rect(panes(k), x - 5, top + 48, 10, 17); shaded(k, x + w * 0.1, r, z => k.poly(z, [x - w * 0.66, top], [x - w * 0.42, top - cap * 0.24], [x, top - cap], [x + w * 0.42, top - cap * 0.24], [x + w * 0.66, top])); k.rect(p.a, x - 1.5, top - cap - 14, 3, 18); };
        tower(620, 50, 356, 520, 84); tower(760, 54, 318, 520, 96); tower(910, 50, 350, 520, 84); wall(580, 1090, 446, 446, k.dark(st, 0.22)); long(k, p.pale, r, 780, 470, 130, 40, 38);
        wall(556, 700, 470, 470, st); wall(700, 880, 476, 476, st); wall(880, 1130, 470, 470, st); tower(566, 74, 408, 584, 110); tower(690, 88, 300, 590, 150); tower(806, 60, 424, 588, 88, true); tower(890, 80, 372, 592, 124); tower(1010, 66, 402, 584, 100); tower(1130, 84, 390, 590, 122); wall(1130, 1290, 486, 486, st); if (k.lit) k.glow(p.glow, 690, 400, 200, 0.22);
        // The Smotrych river at the bottom, and a hot-air balloon from the town's festival.
        k.water(736); woods(k, [wood, p.mid], -10, 1290, 728, 740, 70, 15); const balloon = (x, y, s, qs) => { k.poly(p.ink, [x - s * 0.16, y + s * 1.5], [x + s * 0.16, y + s * 1.5], [x + s * 0.13, y + s * 1.76], [x - s * 0.13, y + s * 1.76]); for (const e of [-1, 1]) k.line(p.ink, 1.5, [x + e * s * 0.3, y + s * 1.02], [x + e * s * 0.13, y + s * 1.5]); [1, 0.62, 0.22].forEach((m, i) => { k.disc(qs[i % 2], x, y, s * m, s); k.poly(qs[i % 2], [x - s * 0.96 * m, y + s * 0.28], [x + s * 0.96 * m, y + s * 0.28], [x + s * 0.3 * m, y + s * 1.08], [x - s * 0.3 * m, y + s * 1.08]); }); };
        balloon(1010, 190, 50, [p.b, p.pale]); balloon(836, 214, 26, [p.a, p.c]); balloon(380, 372, 24, [p.pale, p.b]);
      } },
    ] },

    moldova: { name: 'Moldova', base: 298, scheme: 'complementary', scenes: [
      { name: 'Chișinău skyline', sun: [830, 110], draw(k) {
        const { p, rnd } = k, w = k.light(p.pale, 0.1), g = k.mix(p.far, p.ink, 0.25), wood = k.dark(p.mid, 0.3), x = 740;
        k.land(p.far, [[0, 520], [320, 470], [700, 490], [1280, 440]], true); k.city(p.far, -10, 1290, 450, 540, { gap: [900, 1240] });
        // The Gates of the City: two stepped white blocks leaning toward the road.
        for (const [m, e] of [[980, 1], [1180, -1]]) { const q = k.mix(p.far, p.pale, 0.45); for (let i = 0; i < 7; i++) { const u = m + e * (i * 13 - 46), top = 300 + Math.abs(6 - i) * 34; block(k, i % 2 ? q : k.light(q, 0.15), u, top, 17, 660); for (let y = top + 10; y < 640; y += 13) k.rect(k.lit && rnd() < 0.4 ? p.glow : k.dark(q, 0.4), u - 5, y, 10, 5); } } 
        k.city(p.mid, -10, 1290, 540, 610, { gap: [440, 940] }); woods(k, [p.mid, k.light(p.mid, 0.12), wood], -10, 1290, 600, 680, 150, 28);
        // The Cathedral of the Nativity: a white cube, six Doric columns a side, one wide gray dome.
        k.rect(w, x - 170, 480, 340, 214); k.rect(k.dark(w, 0.14), x + 112, 480, 58, 214); k.rect(k.light(w, 0.3), x - 176, 472, 352, 12); for (const u of [-142, 142]) { arch(k, panes(k), x + u, 610, 22, 60); k.rect(k.dark(w, 0.24), x + u - 18, 520, 36, 5); }
        k.rect(k.dark(w, 0.45), x - 104, 520, 208, 166); arch(k, k.lit ? p.glow : k.dark(w, 0.7), x, 684, 36, 100); for (let i = 0; i < 6; i++) { const u = x - 95 + i * 38; taper(k, w, u, 526, 17, 684, 22); k.rect(k.light(w, 0.3), u - 13, 520, 26, 8); } k.rect(w, x - 116, 492, 232, 28); for (let i = 0; i < 14; i++) k.rect(k.dark(w, 0.25), x - 108 + i * 16.4, 498, 7, 16); k.poly(w, [x - 124, 492], [x, 440], [x + 124, 492]); k.poly(k.dark(w, 0.18), [x - 88, 486], [x, 450], [x + 88, 486]); for (let i = 0; i < 4; i++) k.rect(k.dark(w, 0.05 + i * 0.06), x - 124 - i * 10, 684 + i * 7, 248 + i * 20, 8);
        block(k, w, x, 352, 176, 446); for (let i = 0; i < 6; i++) { const u = x - 70 + i * 28; arch(k, panes(k), u, 432, 13, 54); } k.rect(k.light(w, 0.3), x - 96, 346, 192, 10); shaded(k, x + 22, g, q => k.dome(q, x, 348, 90, 104)); for (const m of [-0.62, -0.24, 0.24, 0.62]) k.ring(k.alpha(p.pale, 0.22), 2.5, x, 348, Math.abs(m) * 90, 103, m < 0 ? Math.PI : -1.571, m < 0 ? 4.712 : 0); block(k, w, x, 212, 30, 248); for (const e of [-7, 7]) arch(k, panes(k), x + e, 242, 7, 20); dome(k, g, x, 213, 17, 18); cross(k, p.a, x, 196, 30);
        // Its bell tower, standing apart.
        const b = 490; for (const [y, h, s] of [[560, 136, 106], [450, 110, 86], [360, 90, 68]]) { block(k, w, b, y, s, y + h); k.rect(k.light(w, 0.3), b - s / 2 - 6, y - 5, s + 12, 9); arch(k, y > 500 ? k.dark(w, 0.62) : panes(k), b, y + h - 6, s * 0.36, h * 0.72); for (const e of [-0.42, 0.34]) k.rect(k.dark(w, 0.18), b + e * s, y + 8, 6, h - 12); if (y < 500) { k.poly(p.a, [b - 9, y + h * 0.66], [b - 5, y + h * 0.46], [b + 5, y + h * 0.46], [b + 9, y + h * 0.66]); } } dome(k, g, b, 357, 34, 38); block(k, w, b, 302, 12, 324); dome(k, g, b, 303, 8, 9); cross(k, p.a, b, 295, 22);
        // The park: path, benches, flowers and trees.
        k.land(k.light(p.near, 0.08), [[0, 700], [500, 694], [1280, 702]], true); k.poly(k.light(p.near, 0.5), [650, 712], [830, 712], [980, 800], [500, 800]);
        for (const s of [-1, 1]) for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) k.disc([p.a, p.c, p.pale][(i + j) % 3], x + s * (112 + j * 24 + i * 17) + rnd(-3, 3), 724 + j * 15 + rnd(-2, 2), 6 + j * 0.8, 5 + j * 0.6);
        for (const u of [580, 900]) lamp(k, u, 726, 76); for (const [u, h] of [[40, 230], [170, 190], [300, 160], [1080, 170], [1210, 220]]) k.tree([wood, k.dark(p.mid, 0.15)][h % 20 ? 1 : 0], u, 760, h);
      } },
      { name: 'Old Orhei', sun: [860, 100], draw(k) {
        const { p, rnd } = k, rock = k.mix(p.a, p.pale, 0.5), w = k.light(p.pale, 0.1), wood = k.dark(p.mid, 0.3), x = 690;
        k.land(p.far, [[0, 470], [300, 420], [700, 440], [1280, 390]], true); k.land(k.mix(p.far, p.mid, 0.5), [[0, 520], [420, 480], [900, 500], [1280, 460]], true);
        // The long limestone ridge, with ledges and hermits' caves cut in its face.
        const top = [[-10, 560], [120, 520], [280, 470], [430, 424], [560, 396], [860, 384], [1000, 402], [1140, 380], [1290, 372]]; k.land(rock, top); k.land(k.light(p.mid, 0.08), [...top.map(([u, v]) => [u, v - 5]), [1290, 372 + 18], ...top.slice().reverse().map(([u, v]) => [u, v + 20])].slice(0, 9)); k.poly(rock, ...top.map(([u, v]) => [u, v + 16]), [1290, 800], [-10, 800]);
        const edge = u => { const i = Math.max(0, top.findIndex(q => q[0] > u) - 1), [a, b] = top[i], [m, n] = top[i + 1]; return b + (n - b) * (u - a) / (m - a); };
        for (let j = 0; j < 5; j++) { const pts = Array.from({ length: 27 }, (_, i) => { const u = -10 + i * 50; return [u, edge(Math.min(1280, Math.max(0, u))) + 36 + j * 27 + rnd(-6, 6)]; }); k.curve(j % 2 ? k.light(rock, 0.45) : k.dark(rock, 0.3), j % 2 ? 9 : 6, ...pts); }
        for (let i = 0; i < 60; i++) { const u = rnd(60, 1270), v = edge(u) + rnd(30, 140), a = rnd(16, 44); k.poly(i % 2 ? k.dark(rock, 0.22) : k.light(rock, 0.32), [u, v], [u + a, v - 5], [u + a * 0.85, v + a * 0.8], [u + a * 0.1, v + a * 0.6]); } for (const [u, d] of [[470, 74], [540, 62], [585, 66], [630, 70], [760, 74], [806, 70], [852, 76], [960, 66], [1090, 80], [1150, 76]]) { arch(k, k.dark(p.ink, 0), u, edge(u) + d + 26, 21, 34); k.rect(k.light(rock, 0.5), u - 16, edge(u) + d + 26, 32, 4); }
        // The bell tower over the cave monastery, and the village church.
        block(k, w, x, 262, 70, 398); k.rect(k.light(w, 0.3), x - 41, 256, 82, 9); arch(k, panes(k), x, 330, 26, 56); k.rect(k.dark(w, 0.2), x - 35, 342, 70, 4); arch(k, k.dark(w, 0.62), x, 398, 22, 44); k.poly(p.a, [x - 9, 312], [x - 5, 292], [x + 5, 292], [x + 9, 312]); k.poly(k.dark(p.a, 0.35), [x - 42, 258], [x - 16, 214], [x + 16, 214], [x + 42, 258]); block(k, w, x, 190, 22, 216); onion(k, p.a, x, 191, 28, 40, 30);
        const cx = 850; long(k, w, k.dark(p.a, 0.35), cx - 70, 390, 180, 58, 36, true); for (let i = 0; i < 4; i++) arch(k, panes(k), cx - 44 + i * 42, 378, 13, 36); block(k, w, cx + 10, 262, 44, 320); for (const e of [-11, 11]) arch(k, panes(k), cx + 10 + e, 304, 10, 32); k.rect(k.light(w, 0.3), cx - 16, 258, 52, 6); onion(k, p.a, cx + 10, 259, 50, 62, 28); k.rect(k.dark(w, 0.1), 580, 386, 80, 14);
        cross(k, k.dark(rock, 0.5), 560, 398, 56);
        // The Răut winding below, with fields and blue village houses.
        k.land(p.mid, [[0, 606], [300, 580], [640, 590], [1000, 570], [1280, 580]], true); woods(k, [p.mid, wood, k.light(p.mid, 0.12)], -10, 1290, 588, 616, 90, 18);
        k.land(k.light(p.near, 0.14), [[0, 634], [400, 614], [1280, 610]], true); k.blob(p.water, [1290, 626], [1290, 626], [900, 622], [520, 630], [300, 660], [360, 700], [700, 712], [960, 736], [900, 800], [900, 800], [360, 800], [360, 800], [560, 760], [420, 740], [130, 716], [90, 660], [300, 616], [800, 604], [1290, 604], [1290, 604]); for (let i = 0; i < 40; i++) { const u = rnd(480, 860), v = rnd(724, 796); k.rect(k.alpha(p.pale, 0.25), u, v, rnd(12, 40), 1.6); }
        for (const [u, y, s] of [[980, 690, 1], [1130, 720, 1.2], [560, 684, 0.7], [180, 780, 1.1]]) { gabled(k, k.light(p.c, 0.45), k.dark(p.near, 0.1), u, y, 86 * s, 40 * s, 34 * s); k.rect(p.pale, u, y - 8 * s, 86 * s, 8 * s); for (let i = 0; i < 9; i++) k.rect(p.pale, u + (96 + i * 9) * s, y - 20 * s, 4 * s, 20 * s); k.rect(p.pale, u + 92 * s, y - 14 * s, 86 * s, 3 * s); k.tree(wood, u - 22 * s, y + 4, 78 * s); } for (let i = 0; i < 9; i++) { const u = 1000 + i * 32, v = 770; k.disc([p.pale, k.light(p.pale, 0.4)][i % 2], u, v + (i % 3) * 8, 12, 8); k.disc(p.ink, u - 11, v - 3 + (i % 3) * 8, 4.5); }
      } },
      { name: 'Underground wine cellars', sun: false, draw(k) {
        const { p, rnd, c } = k, x = 690, y = 420, st = k.mix(p.near, p.pale, 0.34), wd = k.mix(p.c, p.ink, 0.35), hoop = k.dark(p.ink, 0);
        // A tunnel cut from limestone: rings of vault shrinking to a far light.
        const vault = (q, s) => { c.fillStyle = q; c.beginPath(); c.moveTo(x - 330 * s, y + 250 * s); c.lineTo(x - 330 * s, y - 60 * s); c.bezierCurveTo(x - 330 * s, y - 330 * s, x + 330 * s, y - 330 * s, x + 330 * s, y - 60 * s); c.lineTo(x + 330 * s, y + 250 * s); c.closePath(); c.fill(); };
        k.rect(k.dark(st, 0.42), 0, 0, 1280, 800); for (let i = 0; i <= 12; i++) { const s = 2.5 * 0.76 ** i; vault(k.mix(k.dark(st, 0.45), k.light(st, 0.2), i / 12), s); vault(k.mix(k.dark(st, 0.3), k.light(st, 0.35), i / 12), s * 0.95); } 
        for (let i = 0; i < 90; i++) { const a = rnd(Math.PI * 1.02, Math.PI * 1.98), m = rnd(150, 800), u = x + Math.cos(a) * m * 1.1, v = y - 40 + Math.sin(a) * m * 0.72; k.line(k.alpha(i % 2 ? p.ink : p.pale, 0.13), 3, [u, v], [u + Math.cos(a) * m * 0.09, v + Math.sin(a) * m * 0.06]); }
        k.poly(k.dark(st, 0.32), [x - 34, y + 25], [x + 34, y + 25], [x + 900, 800], [x - 900, 800]); k.poly(k.dark(st, 0.12), [x - 14, y + 25], [x + 14, y + 25], [x + 340, 800], [x - 340, 800]); for (let i = 0; i < 10; i++) { const t = (i / 10) ** 2; k.line(k.alpha(p.ink, 0.16), 2 + t * 3, [x - 14 - t * 326, y + 25 + t * 355], [x + 14 + t * 326, y + 25 + t * 355]); }
        k.glow(p.glow, x, y, 170, 0.75); vault(p.glow, 0.072);
        // Two rows of great casks, drawn from the far end forward.
        for (let i = 9; i >= 0; i--) { const s = 1.42 * 0.72 ** i; for (const e of [-1, 1]) { const u = x + e * 372 * s, v = y + 118 * s, r = 128 * s, q = k.mix(wd, st, i * 0.05), z = 0.72;
          c.fillStyle = k.dark(q, 0.35); c.beginPath(); c.ellipse(u, v, r * 1.03, r * 1.03, 0, 0, 7); c.fill(); const u2 = x + e * 372 * s * z, v2 = y + 118 * s * z, r2 = r * z; k.poly(k.dark(q, 0.45), [u - e * r * 0.2, v - r], [u2 - e * r2 * 0.6, v2 - r2 * 0.85], [u2 - e * r2, v2], [u2 - e * r2 * 0.6, v2 + r2 * 0.85], [u - e * r * 0.2, v + r]);
          k.disc(q, u, v, r); c.save(); c.beginPath(); c.arc(u, v, r * 0.94, 0, 7); c.clip(); for (let j = -4; j <= 4; j++) k.rect(j % 2 ? k.light(q, 0.12) : q, u + j * r * 0.23 - r * 0.115, v - r, r * 0.22, r * 2); k.poly(k.alpha(p.ink, 0.2), [u, v - r], [u + r, v - r], [u + r, v + r], [u + r * 0.3, v + r]); k.rect(k.dark(q, 0.25), u - r, v - r * 0.12, r * 2, r * 0.24); c.restore(); k.ring(hoop, r * 0.07, u, v, r * 0.97); k.ring(k.light(q, 0.35), r * 0.025, u, v, r * 0.88); k.disc(p.a, u, v + r * 0.55, r * 0.08); k.rect(p.a, u - r * 0.03, v + r * 0.55, r * 0.06, r * 0.22);
          k.poly(k.dark(wd, 0.55), [u - r * 0.9, v + r * 1.16], [u - r * 0.6, v + r * 0.72], [u, v + r * 0.98], [u + r * 0.6, v + r * 0.72], [u + r * 0.9, v + r * 1.16]);
          const lx = x + e * 268 * s, ly = y - 128 * s; k.rect(hoop, lx - 1.6 * s, ly - 46 * s, 3.4 * s, 34 * s); k.poly(hoop, [lx - 13 * s, ly - 8 * s], [lx, ly - 22 * s], [lx + 13 * s, ly - 8 * s]); k.disc(p.glow, lx, ly, 11 * s, 12 * s); k.glow(p.glow, lx, ly, 110 * s, 0.4); } }
        // A tasting table: a bottle, two glasses, bread and grapes.
        k.poly(k.dark(wd, 0.5), [420, 716], [960, 716], [1010, 800], [370, 800]); k.poly(k.light(wd, 0.25), [440, 690], [940, 690], [980, 730], [400, 730]); k.rect(k.dark(wd, 0.2), 400, 730, 580, 14);
        k.poly(p.ink, [586, 712], [586, 600], [592, 574], [604, 558], [604, 506], [626, 506], [626, 558], [638, 574], [644, 600], [644, 712]); k.rect(k.light(p.ink, 0.3), 592, 598, 6, 104, 3); k.rect(p.pale, 587, 626, 56, 52); k.disc(p.c, 615, 652, 13); k.rect(p.c, 603, 502, 24, 30, 3);
        for (const u of [700, 768]) { k.poly(k.alpha(p.pale, 0.38), [u - 26, 566], [u + 26, 566], [u + 30, 606], [u + 18, 640], [u, 650], [u - 18, 640], [u - 30, 606]); k.poly(p.c, [u - 29, 602], [u + 29, 602], [u + 18, 638], [u, 647], [u - 18, 638]); k.disc(k.light(p.c, 0.25), u, 602, 29, 5); k.rect(k.alpha(p.pale, 0.75), u - 2.5, 648, 5, 52); k.disc(k.alpha(p.pale, 0.75), u, 704, 23, 5); k.line(k.alpha(p.pale, 0.7), 3, [u - 20, 574], [u - 23, 598]); }
        for (let j = 0; j < 4; j++) for (let i = 0; i < 7 - j; i++) { const u = 826 + i * 15 + j * 7.5, v = 708 - j * 13; k.disc((i + j) % 2 ? p.b : k.light(p.b, 0.14), u, v, 9.5); k.disc(k.alpha(p.pale, 0.6), u - 3, v - 3, 2.4); } k.line(k.dark(p.near, 0.2), 4, [872, 660], [880, 640], [892, 634]); k.blob(p.mid, [880, 648], [900, 626], [930, 640], [914, 656], [880, 648]);
        k.disc(k.light(k.mix(p.a, p.c, 0.35), 0.2), 506, 698, 58, 23); for (let i = 0; i < 4; i++) k.curve(k.dark(p.a, 0.35), 4, [470 + i * 22, 682], [478 + i * 22, 690], [476 + i * 22, 706]);
      } },
    ] },
  });
}
