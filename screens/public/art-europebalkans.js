// The Balkans: eight countries, three pictures each.
{
  const TAU = Math.PI * 2;
  // Draws in its own units, with (0, 0) at x, y.
  const at = (k, x, y, s, draw, flip = 1) => { const { c } = k; c.save(); c.translate(x, y); c.scale(s * flip, s); draw(); c.restore(); };
  // A filled shape, with details drawn only inside it.
  const form = (k, color, pts, detail, smooth) => { const { c } = k; c.save(); (smooth ? k.blob : k.poly)(color, ...pts); c.clip(); detail?.(); c.restore(); };
  const gilt = k => k.mix(k.p.a, k.p.glow, 0.45);
  const pane = (k, tone) => (k.lit ? k.mix(k.p.glow, k.p.a, 0.2) : k.dark(tone, 0.6));
  // Round-topped openings: one centered on x, or n of them spread from x0 to x1.
  const arc = (k, tone, x, y, w, h) => k.rect(tone, x - w / 2, y, w, h, [w / 2, w / 2, 0, 0]);
  const arcs = (k, tone, x0, x1, n, y, w, h) => { for (let i = 0; i < n; i++) arc(k, tone, x0 + (x1 - x0) * (i + 0.5) / n, y, w, h); };
  const cross = (k, x, y, h, tone = gilt(k)) => { k.rect(tone, x - h * 0.05, y - h, h * 0.1, h); k.rect(tone, x - h * 0.28, y - h * 0.72, h * 0.56, h * 0.1); };
  // A dome with ribs and a shaded side. `tip` is what stands on it: a cross, a ball or nothing.
  const dome = (k, tone, x, y, rx, ry, { ribs = 5, tip = 'cross', th = ry * 0.4 } = {}) => {
    const { c, p } = k; c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.clip();
    k.rect(tone, x - rx, y - ry, rx * 2, ry); k.disc(k.light(tone, 0.3), x - rx * 0.42, y - ry * 0.3, rx * 0.3, ry * 0.62); k.disc(tone, x - rx * 0.26, y - ry * 0.2, rx * 0.34, ry * 0.7);
    k.poly(k.dark(tone, 0.3), [x + rx * 0.12, y - ry], [x + rx * 0.42, y - ry * 0.6], [x + rx * 0.5, y], [x + rx, y], [x + rx, y - ry]);
    for (let i = 0; i < ribs; i++) { const u = (i + 0.5) / ribs * 2 - 1; k.ring(k.alpha(p.ink, 0.22), Math.max(1, rx * 0.02), x, y, Math.abs(u) * rx, ry, u < 0 ? Math.PI : Math.PI * 1.5, u < 0 ? Math.PI * 1.5 : TAU); }
    c.restore();
    if (tip === 'cross') { k.disc(gilt(k), x, y - ry - 2, Math.max(2, rx * 0.07)); cross(k, x, y - ry, th); }
    if (tip === 'ball') { k.line(gilt(k), Math.max(1.5, rx * 0.04), [x, y - ry], [x, y - ry - th]); k.disc(gilt(k), x, y - ry - th * 0.35, Math.max(2, th * 0.14)); k.disc(gilt(k), x, y - ry - th * 0.7, Math.max(1.5, th * 0.1)); }
  };
  // A round drum with windows, y being its foot, and a dome on it.
  const cupola = (k, wall, roof, x, y, r, drum, { ry = r, n = 5, ...more } = {}) => {
    k.rect(wall, x - r * 0.92, y - drum, r * 1.84, drum); k.rect(k.dark(wall, 0.25), x + r * 0.42, y - drum, r * 0.5, drum);
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 - 1, w = r * 1.05 / n * Math.sqrt(1.1 - a * a); arc(k, pane(k, wall), x + r * 0.9 * Math.sin(a * 1.35), y - drum * 0.8, w, drum * 0.62); }
    dome(k, roof, x, y - drum, r, ry, more); k.rect(k.light(wall, 0.4), x - r * 1.03, y - drum - r * 0.03, r * 2.06, Math.max(2.5, r * 0.09));
  };
  const minaret = (k, tone, roof, x, base, top, w) => {
    const h = base - top, y = top + h * 0.3, d = k.dark(tone, 0.28);
    k.rect(tone, x - w / 2, y, w, base - y); k.rect(d, x + w * 0.12, y, w * 0.38, base - y);
    k.poly(tone, [x - w / 2, y + w * 0.9], [x - w * 0.95, y], [x + w * 0.95, y], [x + w / 2, y + w * 0.9]); k.rect(k.light(tone, 0.45), x - w, y - w * 0.4, w * 2, w * 0.45);
    k.rect(tone, x - w * 0.38, y - h * 0.08, w * 0.76, h * 0.08); k.rect(d, x + w * 0.08, y - h * 0.08, w * 0.3, h * 0.08);
    k.poly(roof, [x - w * 0.55, y - h * 0.08], [x, top + h * 0.05], [x + w * 0.55, y - h * 0.08]); k.poly(k.dark(roof, 0.3), [x, top + h * 0.05], [x + w * 0.55, y - h * 0.08], [x + w * 0.08, y - h * 0.08]);
    k.line(gilt(k), 2, [x, top + h * 0.06], [x, top]); if (k.lit) k.glow(k.p.glow, x, y, w * 3, 0.35);
  };
  // A house with a hipped roof and rows of windows.
  const house = (k, x, base, w, h, wall, roof, { cols = 3, rows = 1, rh = h * 0.4, tall = 0.5 } = {}) => {
    const { p } = k; k.rect(wall, x, base - h, w, h); k.rect(k.dark(wall, 0.2), x + w * 0.72, base - h, w * 0.28, h);
    const cw = w / cols, ch = h / rows; for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) k.rect(k.lit && k.rnd() < 0.55 ? k.mix(p.glow, p.a, k.rnd(0, 0.4)) : k.dark(wall, 0.6), x + cw * (i + 0.24), base - h + ch * (r + 0.24), cw * 0.52, ch * tall);
    k.poly(roof, [x - w * 0.07, base - h + 1], [x + w * 0.17, base - h - rh], [x + w * 0.83, base - h - rh], [x + w * 1.07, base - h + 1]); k.poly(k.dark(roof, 0.25), [x + w * 0.72, base - h - rh], [x + w * 0.83, base - h - rh], [x + w * 1.07, base - h + 1], [x + w * 0.78, base - h + 1]);
  };
  // A bridge: its outline, less the arches [x, spring, rx, ry, foot] you can see through.
  const bridge = (k, color, pts, holes, detail) => {
    const { c } = k; c.save(); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
    for (const [x, y, rx, ry, foot] of holes) { c.moveTo(x - rx, foot); c.lineTo(x - rx, y); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.lineTo(x + rx, foot); c.closePath(); }
    c.fillStyle = color; c.fill('evenodd'); c.clip('evenodd'); detail?.(); c.restore();
  };
  const stones = (k, x, y, w, h, n, a = 0.14) => { for (let i = 0; i < n; i++) k.rect(k.alpha(i % 2 ? k.p.ink : k.p.pale, a), x + k.rnd(0, w), y + k.rnd(0, h), k.rnd(8, 20), k.rnd(3, 7), 1); };
  const merlons = (k, tone, x0, x1, y, s = 9) => { for (let x = x0; x <= x1 - s * 0.9; x += s * 1.9) k.rect(tone, x, y - s, s, s + 1); };
  // A fortress tower; `cone` is the height of its roof, if it has one.
  const tower = (k, tone, x, top, w, base, { cone = 0, roof = k.p.b, s = w * 0.14 } = {}) => {
    k.rect(tone, x - w / 2, top, w, base - top); stones(k, x - w / 2, top + 6, w - 16, Math.max(8, base - top - 10), w * (base - top) / 420); k.rect(k.alpha(k.p.ink, 0.28), x + w * 0.16, top, w * 0.34, base - top);
    for (let v = top + w * 0.5; v < base - w * 0.5; v += w * 1.1) k.rect(pane(k, tone), x - w * 0.1, v, w * 0.1, w * 0.26);
    if (cone) { k.poly(roof, [x - w * 0.62, top + 2], [x, top - cone], [x + w * 0.62, top + 2]); k.poly(k.dark(roof, 0.3), [x, top - cone], [x + w * 0.62, top + 2], [x + w * 0.14, top + 2]); } else merlons(k, tone, x - w / 2, x + w / 2 + 1, top, s);
  };
  const cypress = (k, tone, x, base, h) => { k.blob(tone, [x, base], [x - h * 0.13, base - h * 0.2], [x - h * 0.1, base - h * 0.6], [x, base - h], [x + h * 0.1, base - h * 0.6], [x + h * 0.13, base - h * 0.2], [x, base]); };
  const grove = (k, tones, x0, x1, base, lo, hi, step = 40) => { for (let x = x0, i = 0; x < x1; x += k.rnd(step * 0.6, step * 1.4), i++) k.tree(tones[i % tones.length], x, base + k.rnd(-3, 5), k.rnd(lo, hi)); };
  const person = (k, tone, x, base, h) => { k.rect(k.p.ink, x - h * 0.12, base - h * 0.45, h * 0.24, h * 0.45, h * 0.05); k.rect(tone, x - h * 0.16, base - h * 0.8, h * 0.32, h * 0.45, h * 0.1); k.disc(k.light(k.p.a, 0.4), x, base - h * 0.89, h * 0.11); };
  const lamp = (k, x, base, h) => { k.line(k.p.ink, 4, [x, base], [x, base - h]); k.disc(k.lit ? k.p.glow : k.p.pale, x, base - h - 6, 8); if (k.lit) k.glow(k.p.glow, x, base - h - 6, 46, 0.5); };
  const birds = (k, color, ...list) => list.forEach(([x, y, s]) => { for (const t of [-1, 1]) k.curve(color, s * 0.16, [x, y], [x + t * s * 0.5, y - s * 0.55], [x + t * s, y - s * 0.1]); });
  // Mountains along a ridge line: every summit gets a shaded right side. `snow` is the height of the snow line.
  const massif = (k, color, pts, { base = 720, snow, jag = 26, shade = 0.3 } = {}) => form(k, color, [...pts, [pts.at(-1)[0], base], [pts[0][0], base]], () => {
    const { p, rnd } = k, x0 = pts[0][0], x1 = pts.at(-1)[0];
    if (snow) { const edge = []; for (let x = x0 - 20, up = 0; x < x1 + 60; x += rnd(16, 38), up ^= 1) edge.push([x, snow + (up ? -1 : 1) * rnd(jag * 0.3, jag)]); k.poly(p.pale, [x0 - 20, 0], ...edge, [x1 + 60, 0]); }
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i]; if (y > pts[i - 1][1] || y > pts[i + 1][1]) continue;
      let j = i + 1; while (j < pts.length - 1 && pts[j + 1][1] > pts[j][1]) j++;
      const [u, v] = pts[j], w = u - x, h = Math.min(base - y, w * 2.4);
      k.poly(k.alpha(p.ink, shade), ...pts.slice(i, j + 1), [u - w * 0.08, v + h * 0.2], [x + w * 0.7, y + h * 0.66], [x + w * 0.5, y + h * 0.44], [x + w * 0.2, y + h * 0.5], [x + w * 0.24, y + h * 0.3], [x - w * 0.12, y + h * 0.24], [x + w * 0.06, y + h * 0.12]);
    }
  });
  // A rock face with ledges and cracks.
  const cliff = (k, tone, pts, { y0 = 100, y1 = 800, gap = 52 } = {}) => form(k, tone, pts, () => {
    const { p, rnd } = k, xs = pts.map(q => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
    for (let v = y0; v < y1; v += gap) { const s = rnd(-14, 14); k.line(k.alpha(p.pale, 0.14), 7, [x0, v + s], [(x0 + x1) / 2, v - s], [x1, v + s]); k.line(k.alpha(p.ink, 0.18), 10, [x0, v + s + 22], [(x0 + x1) / 2, v - s + 20], [x1, v + s + 24]); }
    for (let i = 0; i < (x1 - x0) / 9; i++) { const x = rnd(x0, x1), y = rnd(y0, y1); k.line(k.alpha(p.ink, 0.17), rnd(2, 5), [x, y], [x + rnd(-8, 8), y + rnd(20, 80)]); }
  });

  art.add('europe', {
    romania: { name: 'Romania', base: 335, scheme: 'analogous', scenes: [
      { name: 'Bucharest skyline', sun: [900, 110], draw(k) {
        const { p } = k, w = k.dark(k.mix(p.a, p.pale, 0.66), 0.16), d = k.dark(w, 0.28), roof = k.mix(p.b, p.near, 0.3);
        k.city(p.far, -10, 1290, 470, 600); k.city(p.mid, -10, 1290, 500, 620, { gap: [430, 930] });
        // The tall hotel with its tiers of curved balconies.
        form(k, k.light(p.mid, 0.2), [[1070, 700], [1078, 560], [1084, 290], [1196, 290], [1202, 560], [1210, 700]], () => { for (let v = 300; v < 700; v += 16) { k.rect(k.alpha(p.ink, 0.3), 1060, v + 8, 160, 6); for (let u = 1090; u < 1196; u += 15) if (k.lit && k.rnd() < 0.4) k.rect(p.glow, u, v + 8, 9, 6); } k.rect(k.alpha(p.ink, 0.25), 1160, 280, 60, 430); }); k.rect(p.mid, 1104, 270, 70, 21);
        // The savings bank: a big glass dome over a round-arched door, small domes at the corners.
        at(k, 220, 704, 1, () => { const t = k.light(p.near, 0.3); k.rect(t, -160, -120, 320, 120); k.rect(k.dark(t, 0.2), 60, -120, 100, 120); arcs(k, pane(k, t), -150, -50, 4, -92, 14, 50); arcs(k, pane(k, t), 50, 150, 4, -92, 14, 50); for (const x of [-136, 136]) dome(k, roof, x, -118, 28, 38, { tip: 'ball' }); k.rect(t, -50, -160, 100, 160); arc(k, pane(k, t), 0, -122, 60, 122); dome(k, k.lit ? k.mix(p.glow, p.b, 0.5) : k.light(p.b, 0.3), 0, -158, 64, 62, { ribs: 8, tip: 'ball' }); });
        grove(k, [k.dark(p.c, 0.45), k.dark(p.c, 0.6)], -10, 1290, 706, 70, 120, 46);
        // The Athenaeum: a round concert hall behind a temple front of six columns.
        at(k, 690, 706, 1.38, () => {
          k.rect(d, -196, -150, 392, 150); k.rect(w, -196, -150, 270, 150); k.rect(k.light(w, 0.4), -202, -158, 404, 10); arcs(k, pane(k, w), -188, -134, 2, -118, 14, 62); arcs(k, pane(k, w), 134, 188, 2, -118, 14, 62);
          k.poly(roof, [-196, -158], [-128, -186], [128, -186], [196, -158]);
          k.rect(w, -122, -248, 244, 74); k.rect(d, 60, -248, 62, 74); k.rect(k.light(w, 0.45), -128, -254, 256, 9); k.rect(k.light(w, 0.45), -126, -186, 252, 6);
          for (let i = 0; i < 9; i++) { const u = 116 * Math.sin((i - 4) * 0.33); k.disc(k.light(w, 0.5), u, -216, 12 * Math.cos((i - 4) * 0.3), 13); k.disc(pane(k, w), u, -216, 8 * Math.cos((i - 4) * 0.3), 9); }
          dome(k, roof, 0, -254, 118, 84, { ribs: 14, tip: '' }); for (const [y, r] of [[-268, 116], [-290, 104]]) k.ring(k.alpha(p.pale, 0.35), 2.5, 0, y, r, 7, 0.15, Math.PI - 0.15);
          k.rect(w, -30, -346, 60, 14); k.rect(d, -22, -366, 44, 22); arcs(k, pane(k, w), -20, 20, 3, -363, 8, 17); for (const s of [-1, 1]) k.blob(s < 0 ? roof : k.dark(roof, 0.25), [0, -365], [s * 26, -365], [s * 34, -384], [s * 5, -396], [0, -424], [0, -424]); k.line(gilt(k), 3, [0, -418], [0, -436]); k.disc(gilt(k), 0, -424, 4);
          k.rect(k.dark(w, 0.55), -116, -142, 232, 130); if (k.lit) k.rect(k.alpha(p.glow, 0.5), -116, -142, 232, 130); for (const x of [-46, 0, 46]) k.rect(k.dark(p.b, 0.4), x - 11, -84, 22, 72);
          for (let i = 0; i < 6; i++) { const x = -112 + i * 44.8; k.rect(w, x - 8, -136, 16, 126); k.rect(d, x + 3, -136, 5, 126); k.rect(k.light(w, 0.5), x - 12, -142, 24, 7, 3); k.rect(k.light(w, 0.4), x - 11, -16, 22, 6); }
          k.rect(k.light(w, 0.25), -130, -164, 260, 23); k.rect(d, -130, -145, 260, 4); k.poly(k.light(w, 0.45), [-138, -163], [0, -208], [138, -163]); k.poly(d, [-104, -167], [0, -200], [104, -167]);
          for (let i = 0; i < 3; i++) k.rect(k.light(w, 0.2 + i * 0.12), -132 - i * 9, -12 + i * 5, 264 + i * 18, 6);
        });
        if (k.lit) k.glow(p.glow, 690, 400, 230, 0.25);
        k.land(k.dark(p.c, 0.5), [[0, 708], [1280, 708]]); k.poly(k.light(p.near, 0.35), [640, 708], [740, 708], [900, 800], [480, 800]);
        for (let i = 0; i < 46; i++) { const x = 20 + i * 27.6; if (x < 560 || x > 820) { k.disc(k.dark(p.c, 0.65), x, 752, 20, 13); k.disc([p.a, p.b, p.pale][i % 3], x, 744, 5); } }
        for (const x of [150, 420, 960, 1210]) lamp(k, x, 752, 96);
      } },
      { name: 'Bran Castle', sun: [900, 104], draw(k) {
        const { p, rnd } = k, w = k.dark(k.mix(p.a, p.pale, 0.72), 0.15), d = k.dark(w, 0.26), r = k.dark(p.b, 0.12), hole = pane(k, w);
        massif(k, p.far, [[0, 380], [120, 330], [220, 356], [340, 300], [450, 340], [560, 290], [820, 330], [920, 250], [1000, 286], [1100, 210], [1190, 270], [1280, 230]], { snow: 306 });
        k.land(p.mid, [[0, 470], [240, 420], [480, 470], [760, 450], [1020, 400], [1280, 440]], true); k.pines(k.dark(p.mid, 0.2), -10, 1290, 520, 46, 90, 22);
        cliff(k, k.light(p.near, 0.12), [[420, 760], [452, 640], [440, 590], [484, 520], [500, 470], [600, 452], [760, 446], [900, 470], [930, 540], [968, 600], [960, 660], [1010, 760]], { y0: 460 });
        const slab = (x, top, wd, base, roof, lean = 0) => { k.rect(w, x, top, wd, base - top); k.rect(d, x + wd * 0.68, top, wd * 0.32, base - top); k.poly(r, [x - 8, top + 2], [x + wd * (0.3 + lean), top - roof], [x + wd * (0.7 + lean), top - roof], [x + wd + 8, top + 2]); k.poly(k.dark(r, 0.3), [x + wd * (0.7 + lean), top - roof], [x + wd + 8, top + 2], [x + wd * 0.72, top + 2]); };
        const holes = (...list) => list.forEach(([x, y, q = 9, h = 16]) => { k.rect(k.dark(w, 0.15), x - 2, y - 2, q + 4, h + 4); k.rect(hole, x, y, q, h); });
        // Back towers, then the walls that grow out of the rock.
        slab(660, 216, 84, 470, 108); holes([680, 240, 12, 20], [712, 240, 12, 20], [682, 292], [714, 300]);
        k.rect(k.dark(w, 0.45), 656, 262, 92, 6);
        slab(800, 296, 96, 480, 74); holes([816, 320], [846, 320], [872, 320], [820, 366], [858, 372]);
        slab(560, 316, 130, 480, 66, -0.05); holes([580, 338], [610, 338], [640, 338], [584, 386], [624, 392], [660, 384]);
        for (const x of [600, 770, 836]) { k.rect(w, x, 226 + (x === 836 ? 12 : 26), 14, 40); k.rect(r, x - 3, 224 + (x === 836 ? 12 : 26), 20, 6); }
        form(k, w, [[640, 500], [648, 372], [760, 360], [850, 372], [872, 500]], () => { k.rect(d, 796, 340, 90, 170); }); k.poly(r, [638, 374], [668, 326], [820, 316], [862, 376]); k.poly(k.dark(r, 0.3), [796, 318], [820, 316], [862, 376], [806, 372]); holes([664, 392], [694, 392], [724, 390], [756, 392], [822, 396], [680, 438], [740, 440, 12, 22]);
        // The round tower on the left and the watch turret on the right.
        const round = (x, top, q, base, cone) => { k.rect(w, x - q / 2, top, q, base - top); k.rect(d, x + q * 0.18, top, q * 0.32, base - top); k.poly(r, [x - q * 0.62, top + 3], [x, top - cone], [x + q * 0.62, top + 3]); k.poly(k.dark(r, 0.3), [x, top - cone], [x + q * 0.62, top + 3], [x + q * 0.14, top + 3]); k.line(p.ink, 2, [x, top - cone], [x, top - cone - 16]); };
        round(534, 352, 74, 500, 104); holes([510, 372], [530, 372], [550, 372], [524, 424]);
        round(902, 378, 56, 512, 78); holes([888, 398], [908, 398], [894, 444]);
        for (const [x, y] of [[500, 498], [560, 486], [640, 496], [720, 494], [800, 496], [870, 502], [930, 516]]) k.disc(k.dark(p.c, 0.5), x, y, 38, 18);
        for (let i = 0; i < 46; i++) { const t = i / 46, x = 400 + t * 640 + rnd(-14, 14), y = 640 + rnd(-40, 60) - 80 * Math.sin(t * 3.14); k.pine([k.dark(p.c, 0.5), p.near, k.dark(p.mid, 0.35)][i % 3], x, y + 40, rnd(56, 104)); }
        k.land(k.dark(p.near, 0.25), [[0, 660], [260, 640], [520, 720], [760, 700], [1020, 716], [1280, 640]], true);
        k.pines(p.ink, -10, 420, 730, 110, 230, 44); k.pines(p.ink, 980, 1290, 730, 110, 240, 44); k.land(p.ink, [[0, 730], [400, 744], [700, 770], [1000, 748], [1280, 724]], true);
        if (k.lit) k.glow(p.glow, 700, 400, 240, 0.22);
      } },
      { name: 'Transfăgărășan road', sun: [720, 96], draw(k) {
        const { p, rnd } = k, grass = k.mix(p.mid, p.c, 0.45);
        massif(k, p.far, [[0, 300], [110, 230], [190, 280], [300, 190], [380, 250], [480, 170], [560, 236], [640, 180], [720, 250], [800, 190], [880, 226], [980, 110], [1050, 180], [1140, 90], [1210, 160], [1280, 120]], { snow: 226, jag: 40, shade: 0.4 });
        massif(k, k.mix(p.far, p.mid, 0.7), [[0, 360], [90, 330], [200, 390], [330, 320], [470, 400], [600, 330], [700, 356], [800, 316], [940, 390], [1060, 280], [1170, 340], [1280, 260]], { snow: 322, jag: 34, shade: 0.4 });
        k.land(grass, [[0, 420], [180, 440], [420, 408], [680, 372], [900, 404], [1100, 420], [1280, 380]], true);
        for (const [x, y, w, h, t] of [[210, 520, 330, 60, 0.12], [1050, 500, 320, 50, 0.14], [420, 640, 420, 60, 0.18], [980, 690, 420, 70, 0.2]]) k.disc(k.dark(grass, t), x, y, w, h);
        for (let i = 0; i < 90; i++) { const y = rnd(430, 790), s = (y - 360) / 430; k.dome([k.dark(grass, 0.35), k.light(grass, 0.16), k.light(p.near, 0.3)][i % 3], rnd(0, 1280), y, rnd(8, 26) * (0.3 + s), rnd(5, 14) * (0.3 + s)); }
        // The road swings from side to side, wider as it comes nearer.
        const path = Array.from({ length: 420 }, (_, i) => { const t = i / 419, a = t * Math.PI * 7; return [690 + (46 + 430 * t) * Math.sin(a), 374 + 440 * t ** 1.55, 3 + 30 * t ** 1.4]; });
        const run = (tone, f, dy) => path.forEach(([x, y, w], i) => { if (i) k.line(tone, w * f, [path[i - 1][0], path[i - 1][1] + w * dy], [x, y + w * dy]); });
        run(k.dark(grass, 0.55), 1.3, 0.55); run(k.light(p.near, 0.6), 1.25, 0); run(k.mix(p.ink, p.far, 0.45), 1, 0); path.forEach(([x, y, w], i) => { if (i % 6 < 3 && i > 120) k.line(p.pale, w * 0.08, path[i - 1].slice(0, 2), [x, y]); });
        const car = (i, tone) => { const [x, y, w] = path[i]; k.rect(tone, x - w * 0.9, y - w * 0.75, w * 1.8, w * 0.6, w * 0.16); k.rect(k.light(tone, 0.5), x - w * 0.5, y - w * 1.15, w, w * 0.48, w * 0.14); for (const s of [-1, 1]) k.disc(p.ink, x + s * w * 0.55, y - w * 0.13, w * 0.19); if (k.lit) k.glow(p.glow, x + w, y - w * 0.4, w * 2, 0.7); };
        car(180, p.a); car(268, p.b); car(326, p.pale);
        k.pines(k.dark(p.c, 0.6), -10, 190, 800, 120, 230, 44); k.pines(k.dark(p.c, 0.6), 1170, 1290, 790, 150, 260, 44);
      } },
    ] },

    bulgaria: { name: 'Bulgaria', base: 85, scheme: 'triadic', scenes: [
      { name: 'Sofia skyline', sun: [930, 90], draw(k) {
        const { p } = k, w = k.mix(p.far, p.pale, 0.72), d = k.dark(w, 0.26), g = gilt(k), cu = k.mix(p.c, p.pale, 0.2), hole = pane(k, w);
        massif(k, p.far, [[0, 400], [160, 350], [330, 300], [470, 262], [560, 272], [690, 236], [850, 270], [980, 262], [1120, 330], [1280, 372]], { snow: 278, jag: 20, shade: 0.12 });
        k.land(p.mid, [[0, 480], [300, 440], [640, 420], [960, 440], [1280, 480]], true);
        k.city(p.mid, -10, 1290, 520, 620); k.city(p.near, -10, 1290, 550, 640, { gap: [360, 1000] });
        // Alexander Nevsky Cathedral: gold on the bell tower and great dome, copper on the lower ones.
        at(k, 690, 708, 1.24, () => {
          k.rect(w, -230, -120, 470, 120); k.rect(d, 130, -120, 110, 120); k.rect(k.light(w, 0.45), -236, -126, 482, 9);
          dome(k, cu, 206, -124, 42, 40, { th: 18 }); 
          k.rect(w, -110, -190, 300, 70); k.rect(d, 120, -190, 70, 70); // the upper walls
          dome(k, cu, -78, -188, 40, 34, { th: 16 }); dome(k, cu, 158, -188, 40, 34, { th: 16 });
          k.rect(w, -48, -226, 176, 60); k.rect(d, 80, -226, 48, 60); for (const x of [-6, 40, 86]) { k.disc(k.light(w, 0.45), x, -206, 26); k.disc(w, x, -204, 20); arc(k, hole, x, -214, 16, 28); }
          cupola(k, w, g, 40, -226, 72, 50, { ry: 66, n: 7, th: 38, ribs: 9 });
          // Big arched windows and the south porch.
          for (const x of [-60, 140]) { arc(k, k.light(w, 0.45), x, -186, 62, 66); arc(k, d, x, -180, 50, 58); arcs(k, hole, x - 24, x + 24, 3, -168, 11, 44); }
          arc(k, k.light(w, 0.45), 40, -174, 118, 174); arc(k, d, 40, -164, 98, 164); arcs(k, hole, -4, 84, 3, -140, 19, 52); k.rect(w, -14, -80, 108, 80); dome(k, cu, 40, -78, 56, 26, { tip: '', ribs: 7 }); arcs(k, hole, -10, 90, 3, -62, 22, 62);
          arcs(k, hole, -140, -30, 4, -96, 13, 46); arcs(k, hole, 110, 230, 4, -96, 13, 46); arcs(k, k.dark(w, 0.5), -140, -30, 4, -36, 15, 36); arcs(k, k.dark(w, 0.5), 110, 230, 4, -36, 15, 36);
          for (let y = -112; y < 0; y += 22) k.rect(k.alpha(p.ink, 0.09), -230, y, 470, 3);
          // The bell tower over the west door.
          k.rect(w, -218, -270, 92, 270); k.rect(d, -154, -270, 28, 270); k.rect(k.light(w, 0.45), -224, -204, 104, 8); arcs(k, hole, -212, -132, 3, -186, 15, 48); k.disc(hole, -172, -110, 15); arc(k, hole, -172, -66, 34, 66);
          for (const x of [-208, -136]) dome(k, g, x, -270, 13, 15, { ribs: 0, th: 12 });
          arcs(k, hole, -204, -140, 2, -258, 22, 46); k.rect(k.light(w, 0.45), -224, -274, 104, 7);
          cupola(k, w, g, -172, -272, 38, 40, { ry: 38, n: 5, th: 32, ribs: 5 });
        });
        if (k.lit) { k.glow(p.glow, 740, 330, 170, 0.35); k.glow(p.glow, 476, 330, 90, 0.35); }
        k.land(k.light(p.near, 0.12), [[0, 706], [1280, 706]]); for (let i = 0; i < 7; i++) k.rect(k.alpha(p.pale, 0.1), 0, 722 + i * i * 2.2, 1280, 3); // the yellow paving
        grove(k, [k.dark(p.a, 0.5), k.dark(p.a, 0.62)], -10, 380, 720, 90, 150, 50); grove(k, [k.dark(p.a, 0.5), k.dark(p.a, 0.62)], 1010, 1290, 720, 90, 150, 50);
        for (const [x, t] of [[520, p.b], [545, p.a], [860, p.c], [900, p.b]]) person(k, t, x, 740, 34); for (const x of [420, 980]) lamp(k, x, 750, 110);
      } },
      { name: 'Rila Monastery', sun: [900, 90], draw(k) {
        const { p, rnd } = k, w = k.mix(p.a, p.pale, 0.75), wing = k.dark(k.mix(w, p.far, 0.3), 0.12), d = k.dark(w, 0.24), r = k.dark(p.b, 0.3), stripe = k.dark(p.b, 0.35), hole = k.dark(w, 0.68);
        massif(k, p.far, [[0, 250], [140, 190], [260, 250], [430, 170], [560, 230], [700, 150], [830, 220], [990, 120], [1120, 190], [1280, 130]], { snow: 206 });
        k.land(k.mix(p.mid, p.a, 0.18), [[0, 330], [260, 280], [560, 320], [860, 270], [1280, 300]], true); k.pines(k.dark(p.mid, 0.25), -10, 1290, 400, 60, 120, 24);
        // The wings: four floors of arcades under a deep roof.
        k.rect(wing, 0, 410, 1280, 300); k.poly(r, [0, 366], [1280, 366], [1280, 416], [0, 416]); k.rect(k.dark(r, 0.35), 0, 410, 1280, 8);
        for (let x = 40; x < 1280; x += 124) { k.rect(w, x, 336, 20, 44); k.dome(k.dark(w, 0.4), x + 10, 337, 14, 10); }
        for (let f = 0; f < 4; f++) { const y = 424 + f * 70; for (let x = -10; x < 1290; x += 46) { arc(k, stripe, x + 23, y, 42, 58); arc(k, wing, x + 23, y + 4, 34, 54); arc(k, k.lit && rnd() < 0.3 ? k.mix(p.glow, hole, 0.35) : hole, x + 23, y + 8, 27, 50); } k.rect(k.light(wing, 0.3), 0, y + 58, 1280, 7); k.rect(stripe, 0, y + 65, 1280, 3); }
        for (const x of [130, 1130]) { k.rect(k.dark(p.near, 0.1), x - 62, 414, 124, 80); for (let u = x - 58; u < x + 54; u += 19) k.rect(k.lit ? p.glow : p.pale, u, 430, 12, 30); k.rect(k.light(p.near, 0.3), x - 66, 466, 132, 6); } // wooden balconies
        // Hrelyo's tower: medieval stone, with a chapel at the top.
        k.rect(k.mix(p.near, p.pale, 0.42), 850, 292, 106, 424); stones(k, 850, 300, 90, 410, 130, 0.17); k.rect(k.alpha(p.ink, 0.26), 922, 292, 34, 424); for (const x of [850, 884, 918, 944]) k.rect(k.mix(p.near, p.pale, 0.5), x, 318, 12, 398); for (const x of [873, 907, 936]) arc(k, k.dark(p.near, 0.4), x, 312, 20, 26); merlons(k, k.mix(p.near, p.pale, 0.42), 846, 962, 292, 15); arc(k, hole, 903, 420, 18, 40); arc(k, hole, 903, 540, 14, 34); k.poly(r, [868, 278], [903, 248], [938, 278]); cross(k, 903, 250, 24);
        // The church, striped like the arcades, with its domes.
        at(k, 620, 714, 1.18, () => {
          const cu = k.mix(p.c, p.far, 0.25);
          k.rect(w, -150, -196, 300, 120); k.rect(d, 80, -196, 70, 120); for (let y = -190; y < -76; y += 16) k.rect(stripe, -150, y, 300, 6);
          k.poly(cu, [-160, -194], [-120, -222], [120, -222], [160, -194]);
          cupola(k, w, cu, -104, -204, 34, 50, { n: 3, ry: 30, th: 30 }); cupola(k, w, cu, 104, -204, 34, 50, { n: 3, ry: 30, th: 30 }); cupola(k, w, cu, 0, -214, 56, 70, { n: 5, ry: 48, th: 42 });
          for (const x of [-88, 0, 88]) { k.disc(k.light(w, 0.4), x, -168, 24); k.disc(k.mix(p.c, p.pale, 0.3), x, -168, 18); k.disc(hole, x, -168, 9); }
          k.poly(cu, [-196, -108], [-164, -136], [164, -136], [196, -108]); for (const x of [-110, 0, 110]) dome(k, cu, x, -126, 38, 26, { tip: '', ribs: 3 });
          k.rect(k.light(w, 0.3), -190, -110, 380, 110); for (let i = 0; i < 7; i++) { const x = -162 + i * 54; arc(k, stripe, x, -100, 50, 100); for (let a = 0; a < 7; a++) { const t = Math.PI * (1 + (a + 0.5) / 7); if (a % 2) k.line(w, 7, [x + Math.cos(t) * 19, -75 + Math.sin(t) * 19], [x + Math.cos(t) * 24, -75 + Math.sin(t) * 24]); } arc(k, k.lit ? k.mix(p.glow, p.b, 0.35) : k.mix(p.b, p.c, 0.5), x, -92, 34, 92); arc(k, hole, x, -66, 18, 66); }
          for (let i = 0; i <= 7; i++) { k.rect(k.light(w, 0.5), -193 + i * 54, -74, 8, 74); k.rect(stripe, -195 + i * 54, -78, 12, 5); }
          k.rect(k.light(w, 0.2), -206, -4, 412, 8);
        });
        if (k.lit) k.glow(p.glow, 620, 640, 230, 0.3);
        k.land(k.light(p.near, 0.15), [[0, 712], [1280, 712]]); for (let i = 0; i < 120; i++) k.rect(k.alpha(i % 2 ? p.pale : p.ink, 0.13), rnd(0, 1280), rnd(722, 796), rnd(18, 50), 4, 2);
        for (const x of [80, 260, 1130]) k.tree(k.dark(p.a, 0.5), x, 740, 116); for (const [x, t] of [[420, p.c], [446, p.b], [1000, p.a]]) person(k, t, x, 752, 40);
      } },
      { name: 'Rose Valley', sun: [560, 108], draw(k) {
        const { p, rnd, c } = k, leaf = k.dark(k.mix(p.c, p.a, 0.3), 0.42), deep = k.dark(k.mix(p.c, p.a, 0.3), 0.64), pink = k.mix(p.b, p.pale, 0.5), rose = k.mix(p.b, p.pale, 0.12);
        massif(k, p.far, [[0, 330], [170, 280], [330, 300], [500, 240], [660, 262], [840, 210], [1010, 250], [1150, 200], [1280, 236]], { snow: 246, jag: 16, shade: 0.15 });
        k.land(p.mid, [[0, 390], [240, 350], [520, 384], [860, 340], [1280, 372]], true); k.land(k.mix(p.mid, leaf, 0.5), [[0, 420], [500, 404], [900, 410], [1280, 400]], true);
        for (let i = 0; i < 12; i++) { const x = 130 + i * 24 + rnd(-6, 6); k.rect(p.pale, x, 398, 15, 12); k.poly(p.b, [x - 2, 399], [x + 7, 389], [x + 17, 399]); } k.rect(p.pale, 262, 372, 9, 38); k.poly(p.b, [260, 373], [266.5, 354], [273, 373]);
        k.land(k.light(p.near, 0.12), [[0, 424], [1280, 424]]);
        // Rows of bushes running to the hills.
        for (let r = -11; r <= 11; r++) { const x0 = 690 + r * 26, x1 = 690 + r * 215; k.poly(deep, [x0 - 7, 426], [x0 + 7, 426], [x1 + 76, 800], [x1 - 76, 800]); }
        for (let i = 0; i < 26; i++) { const t = (i / 25) ** 2, y = 430 + 390 * t, s = 0.1 + 0.9 * (y - 424) / 376; for (let r = -12; r <= 12; r++) { const x = 690 + r * (26 + 189 * (y - 424) / 376); if (x < -80 || x > 1360) continue; k.disc(i % 2 ? leaf : k.light(leaf, 0.1), x + rnd(-6, 6) * s, y - 26 * s, 62 * s, 40 * s); for (let j = 0; j < 4; j++) k.disc(j % 2 ? rose : pink, x + rnd(-50, 50) * s, y - 26 * s + rnd(-32, 20) * s, 9 * s + 0.8, 8 * s + 0.8); } }
        for (const [x, y, h, t] of [[452, 560, 84, p.b], [930, 530, 66, p.pale]]) { person(k, t, x, y, h); k.poly(k.dark(p.a, 0.2), [x + h * 0.14, y - h * 0.48], [x + h * 0.5, y - h * 0.48], [x + h * 0.42, y - h * 0.24], [x + h * 0.2, y - h * 0.24]); k.dome(pink, x + h * 0.32, y - h * 0.47, h * 0.17, h * 0.1); k.disc(p.pale, x, y - h * 0.97, h * 0.2, h * 0.05); }
        // One spray up close.
        const bloom = (x, y, r) => { for (const [n, q, t] of [[7, 1, k.dark(rose, 0.12)], [6, 0.76, rose], [5, 0.52, k.light(rose, 0.25)], [4, 0.3, k.light(rose, 0.5)]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + q * 3; c.save(); c.translate(x + Math.cos(a) * r * q * 0.56, y + Math.sin(a) * r * q * 0.56); c.rotate(a); k.disc(t, 0, 0, r * q * 0.44, r * q * 0.52); k.ring(k.alpha(p.ink, 0.16), 2, 0, 0, r * q * 0.44, r * q * 0.52, -1.3, 1.3); c.restore(); } k.disc(gilt(k), x, y, r * 0.15); };
        const sprig = (x, y, a, s) => { c.save(); c.translate(x, y); c.rotate(a); k.blob(leaf, [0, 0], [s * 0.3, -s * 0.32], [s * 0.75, -s * 0.24], [s, 0], [s * 0.75, s * 0.24], [s * 0.3, s * 0.32], [0, 0]); k.line(k.light(leaf, 0.4), 2, [0, 0], [s * 0.86, 0]); c.restore(); };
        k.curve(deep, 11, [760, 810], [742, 640], [720, 480], [716, 330]); k.curve(deep, 8, [738, 600], [800, 540], [838, 450]); k.curve(deep, 7, [724, 520], [660, 480], [612, 424]);
        for (const [x, y, a, s] of [[742, 640, -2.7, 100], [746, 660, -0.3, 110], [724, 520, 0.2, 70], [716, 440, -2.7, 80], [718, 410, -0.4, 76], [800, 540, 0.5, 80], [820, 500, -2.6, 58], [664, 484, 1.8, 70], [630, 440, -1.2, 50], [752, 730, -2.9, 110]]) sprig(x, y, a, s);
        bloom(716, 290, 98); bloom(850, 420, 66); bloom(596, 408, 58);
      } },
    ] },

    serbia: { name: 'Serbia', base: 240, scheme: 'complementary', scenes: [
      { name: 'Belgrade skyline', sun: [930, 100], draw(k) {
        const { p, rnd } = k, w = k.mix(p.far, p.pale, 0.82), d = k.dark(w, 0.24), g = k.light(p.far, 0.22), hole = pane(k, w);
        k.land(p.far, [[0, 520], [300, 470], [690, 440], [1000, 480], [1280, 510]], true); k.city(p.far, -10, 1290, 470, 580);
        // The western gate: two towers joined near the top, with a round restaurant.
        at(k, 210, 700, 1, () => { for (const [x, h, q] of [[-42, 330, 46], [40, 292, 50]]) { k.building(k.light(p.mid, 0.12), x - q / 2, -h, q, 0, 0.35); } k.rect(k.light(p.mid, 0.2), -22, -262, 44, 20); k.disc(k.light(p.mid, 0.35), -42, -346, 32, 11); k.rect(k.light(p.mid, 0.12), -52, -350, 20, 26); k.line(p.mid, 3, [-42, -350], [-42, -392]); });
        k.city(p.mid, -10, 1290, 520, 620, { gap: [440, 940] });
        // The bridge at Ada: one needle and its stays.
        const nx = 1090; k.poly(p.b, [nx - 26, 712], [nx - 3, 200], [nx + 3, 200], [nx + 26, 712], [nx + 12, 712], [nx, 540], [nx - 12, 712]); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.line(k.alpha(p.pale, 0.55), 1.6, [nx, 236 + i * 20], [nx + s * (54 + i * 21), 640]); k.rect(k.dark(p.b, 0.3), 880, 638, 420, 13); for (const x of [910, 1240]) k.rect(k.dark(p.b, 0.35), x, 648, 14, 64);
        k.city(p.near, -10, 460, 570, 650); k.city(p.near, 900, 1290, 640, 680);
        // The Church of Saint Sava: white marble under a huge central dome, a bell tower at each corner.
        at(k, 690, 704, 1.2, () => {
          for (const x of [-150, 150]) dome(k, g, x, -150, 62, 46, { th: 28, ribs: 5 });
          k.rect(w, -222, -152, 444, 152); k.rect(d, 110, -152, 112, 152); k.rect(k.light(w, 0.4), -228, -158, 456, 9);
          k.rect(w, -112, -248, 224, 120); k.rect(d, 60, -248, 52, 120);
          cupola(k, w, g, 0, -246, 100, 44, { ry: 84, n: 11, th: 62, ribs: 11 });
          arc(k, k.light(w, 0.4), 0, -240, 160, 130); arc(k, d, 0, -230, 140, 120); arcs(k, hole, -58, 58, 5, -196, 14, 52);
          dome(k, g, 0, -138, 84, 46, { tip: '', ribs: 7 }); k.rect(w, -88, -140, 176, 140); k.rect(k.light(w, 0.4), -94, -144, 188, 8); arcs(k, hole, -78, 78, 5, -120, 18, 46); arcs(k, k.dark(w, 0.45), -66, 66, 3, -56, 30, 56);
          for (const x of [-118, 118]) { k.rect(w, x - 25, -270, 50, 270); k.rect(d, x + 7, -270, 18, 270); arcs(k, hole, x - 21, x + 21, 2, -256, 13, 46); arcs(k, hole, x - 20, x + 20, 2, -186, 10, 34); arc(k, hole, x, -110, 18, 50); k.rect(k.light(w, 0.45), x - 29, -276, 58, 8); k.rect(k.light(w, 0.45), x - 28, -198, 56, 5); dome(k, g, x, -276, 26, 28, { th: 34, ribs: 3 }); }
          for (const s of [-1, 1]) { arcs(k, hole, s * 183 - 34, s * 183 + 34, 3, -122, 13, 48); arcs(k, k.dark(w, 0.45), s * 183 - 34, s * 183 + 34, 3, -50, 16, 50); }
        });
        if (k.lit) k.glow(p.glow, 690, 380, 230, 0.28);
        for (let x = -10; x < 1290; x += rnd(26, 44)) k.disc(k.dark(p.c, 0.5), x, 706, 30, rnd(16, 34));
        k.water(714); k.reflect(714, () => { k.rect(w, 424, 620, 532, 90); k.rect(p.b, 1078, 560, 24, 152); }, 0.2);
        k.poly(p.ink, [430, 750], [610, 750], [590, 770], [450, 770]); k.rect(p.pale, 462, 732, 110, 18, 3); for (let x = 470; x < 564; x += 15) k.rect(k.lit ? p.glow : p.ink, x, 737, 9, 7);
      } },
      { name: 'Golubac Fortress', sun: [900, 96], draw(k) {
        const { p, rnd } = k, s = k.mix(p.a, p.pale, 0.3), s2 = k.dark(s, 0.34), s3 = k.dark(s, 0.17);
        k.land(p.far, [[0, 400], [170, 350], [340, 380], [520, 330], [700, 350], [900, 300], [1280, 330]], true);
        k.land(k.mix(p.far, p.mid, 0.6), [[0, 520], [160, 480], [330, 500], [480, 540], [600, 640]], true);
        // The cliff climbs away from the river.
        cliff(k, k.light(p.near, 0.1), [[430, 700], [470, 610], [560, 560], [620, 470], [700, 400], [760, 320], [830, 236], [900, 190], [980, 150], [1090, 170], [1180, 110], [1280, 130], [1280, 700]], { y0: 150, y1: 700 });
        for (let i = 0; i < 90; i++) { const x = rnd(700, 1290), y = rnd(260, 680); if (y > 760 - (x - 480) * 0.9 + 60) k.disc(k.mix(p.near, p.c, 0.35 + 0.2 * (i % 3)), x, y, rnd(12, 30), rnd(9, 20)); }
        // Curtain walls, highest first, then the towers in front of them.
        const wall = (...pts) => form(k, s2, [...pts, [pts.at(-1)[0], pts.at(-1)[1] + 74], [pts[0][0], pts[0][1] + 74]], () => stones(k, pts[0][0], Math.min(...pts.map(q => q[1])), pts.at(-1)[0] - pts[0][0], 170, 60));
        wall([640, 470], [720, 380], [830, 250]); wall([830, 262], [930, 330], [960, 470]); wall([560, 560], [650, 480], [780, 452], [960, 480]); wall([470, 610], [620, 600], [800, 596], [980, 610]);
        tower(k, s, 832, 168, 62, 330); tower(k, s3, 736, 290, 58, 430); tower(k, s, 930, 304, 58, 430); tower(k, s3, 654, 392, 60, 520); tower(k, s3, 962, 420, 66, 560);
        tower(k, s3, 790, 380, 66, 530); k.rect(s, 850, 460, 90, 130); k.poly(k.dark(p.b, 0.15), [844, 462], [872, 430], [918, 430], [946, 462]); arcs(k, pane(k, s), 856, 934, 3, 484, 13, 32); // the palace
        tower(k, s3, 566, 484, 68, 640); tower(k, s, 720, 500, 72, 660); tower(k, s, 480, 560, 82, 712); tower(k, s, 1000, 540, 74, 706);
        form(k, s2, [[480, 640], [1000, 628], [1000, 712], [480, 712]], () => { stones(k, 480, 632, 520, 80, 90); arc(k, k.dark(s, 0.6), 850, 664, 34, 50); }); merlons(k, s2, 524, 966, 638, 11); tower(k, s, 630, 588, 74, 712); tower(k, s, 780, 590, 66, 712);
        if (k.lit) for (const [x, y] of [[566, 560], [790, 460], [832, 250], [630, 650], [1000, 620]]) k.glow(p.glow, x, y, 96, 0.35);
        k.water(706); k.reflect(706, () => { for (const [x, y, w] of [[480, 560, 82], [630, 588, 74], [780, 590, 66], [1000, 540, 74]]) k.rect(s, x - w / 2, y, w, 160); k.rect(s, 480, 640, 520, 70); }, 0.25);
        for (const [x, y, q] of [[250, 748, 1], [360, 728, 0.6]]) { k.poly(p.ink, [x - 60 * q, y], [x + 60 * q, y], [x + 44 * q, y + 16 * q], [x - 46 * q, y + 16 * q]); k.poly(p.pale, [x, y - 6 * q], [x, y - 104 * q], [x + 48 * q, y - 6 * q]); k.poly(p.b, [x - 6 * q, y - 6 * q], [x - 6 * q, y - 88 * q], [x - 42 * q, y - 6 * q]); }
        birds(k, p.ink, [660, 210, 14], [700, 190, 10], [620, 244, 9]);
      } },
      { name: 'House on the Drina', sun: [860, 100], draw(k) {
        const { p, rnd } = k, wood = k.dark(p.a, 0.35), roof = k.dark(p.b, 0.3), rock = k.light(p.near, 0.28);
        k.land(p.far, [[0, 300], [200, 230], [420, 310], [640, 260], [880, 180], [1080, 250], [1280, 190]], true); k.land(k.mix(p.far, p.mid, 0.7), [[0, 390], [230, 340], [480, 410], [760, 350], [1020, 300], [1280, 340]], true);
        for (let i = 0; i < 190; i++) { const x = rnd(-10, 1290), y = rnd(430, 560); k.disc([p.mid, k.mix(p.mid, p.c, 0.35), k.mix(p.near, p.c, 0.3), k.dark(p.mid, 0.2)][i % 4], x, y, rnd(18, 40), rnd(18, 36)); }
        k.pines(k.dark(p.mid, 0.4), -10, 1290, 570, 50, 110, 60); k.water(560); k.reflect(560, () => { for (let i = 0; i < 40; i++) k.disc(k.mix(p.near, p.c, 0.3), i * 33, 520, 30, 40); }, 0.35);
        const hut = () => {
          // The rock in midstream.
          cliff(k, rock, [[500, 706], [528, 640], [516, 600], [560, 560], [574, 506], [630, 480], [700, 470], [790, 476], [846, 500], [860, 556], [900, 590], [888, 640], [926, 706]], { y0: 480, y1: 720, gap: 44 });
          k.poly(k.alpha(p.ink, 0.25), [790, 476], [846, 500], [860, 556], [900, 590], [888, 640], [926, 706], [780, 706], [800, 600], [770, 540]);
          // The deck on its props, and the cottage.
          for (const [x, y] of [[556, 580], [600, 540], [836, 540], [868, 590]]) k.line(p.ink, 7, [x, 474], [x + (x < 700 ? 14 : -14), y]);
          k.rect(k.dark(wood, 0.3), 536, 466, 352, 12); for (let x = 540; x < 890; x += 24) k.rect(k.light(wood, 0.25), x, 438, 5, 30); k.rect(k.light(wood, 0.25), 536, 434, 354, 6);
          k.rect(wood, 590, 336, 224, 130); for (let y = 346; y < 466; y += 13) k.rect(k.alpha(p.ink, 0.22), 590, y, 224, 3); k.rect(k.alpha(p.ink, 0.22), 744, 336, 70, 130);
          k.poly(wood, [590, 338], [702, 214], [814, 338]); for (let x = 604; x < 804; x += 14) k.rect(k.alpha(p.ink, 0.18), x, 226 + Math.abs(x - 702) * 1.1, 3, 112 - Math.abs(x - 702) * 1.1);
          k.poly(roof, [702, 186], [562, 346], [582, 356], [702, 222], [822, 356], [842, 346]); k.poly(k.dark(roof, 0.3), [702, 186], [842, 346], [822, 356], [702, 222]);
          k.rect(k.light(p.near, 0.4), 750, 196, 22, 62); k.rect(p.ink, 746, 192, 30, 7);
          const win = (x, y, w, h) => { k.rect(p.pale, x - 4, y - 4, w + 8, h + 8); k.rect(pane(k, wood), x, y, w, h); k.rect(p.pale, x + w / 2 - 1.5, y, 3, h); k.rect(p.pale, x, y + h / 2 - 1.5, w, 3); if (k.lit) k.glow(p.glow, x + w / 2, y + h / 2, 54, 0.45); };
          win(682, 270, 40, 36); win(612, 366, 42, 42); win(752, 366, 42, 42); k.rect(k.dark(p.b, 0.15), 682, 372, 44, 94); k.disc(p.glow, 718, 420, 3);
          for (const [x, y, r] of [[600, 494, 26], [840, 500, 24], [560, 566, 18], [880, 596, 20]]) k.disc(k.dark(p.c, 0.35), x, y, r, r * 0.6);
        };
        hut(); k.water(698); k.reflect(700, hut, 0.25);
        for (let i = 0; i < 24; i++) { const x = rnd(450, 960); k.rect(k.alpha(p.pale, 0.45), x, 698 + rnd(-3, 14), rnd(20, 60), 3, 2); }
        // Kayaks passing by.
        for (const [x, y, t] of [[330, 716, p.b], [1040, 748, p.a]]) { k.blob(t, [x - 76, y - 6], [x - 40, y + 13], [x + 40, y + 13], [x + 76, y - 6], [x, y + 2], [x - 76, y - 6]); k.rect(p.ink, x - 10, y - 34, 20, 36, 8); k.disc(k.light(p.a, 0.4), x, y - 42, 9); k.line(p.pale, 4, [x - 44, y - 34], [x + 44, y - 8]); }
      } },
    ] },

    bosniaandherzegovina: { name: 'Bosnia and Herzegovina', base: 189, scheme: 'complementary', scenes: [
      { name: 'Sarajevo skyline', sun: [560, 96], draw(k) {
        const { p, rnd } = k, w = k.mix(p.mid, p.pale, 0.75), roof = k.dark(p.a, 0.18), lead = k.mix(p.far, p.pale, 0.3), wood = k.dark(p.a, 0.42), cu = k.mix(p.c, p.pale, 0.2);
        massif(k, p.far, [[0, 330], [180, 260], [360, 320], [540, 250], [720, 300], [900, 220], [1080, 270], [1280, 200]], { shade: 0.15 });
        k.land(p.mid, [[0, 430], [200, 370], [420, 430], [640, 410], [860, 350], [1080, 330], [1280, 300]], true);
        for (let i = 0; i < 110; i++) { const y = 400 + 170 * (i / 110), x = rnd(-10, 1290); if (y > 440 - (x > 760 ? (x - 760) * 0.16 : 0)) { const q = rnd(20, 32); if (i % 4 === 0) cypress(k, k.dark(p.mid, 0.4), x + 40, y, rnd(26, 44)); house(k, x, y, q, q * 0.62, k.mix(w, p.far, rnd(0.1, 0.4)), roof, { cols: 3, rh: q * 0.36 }); } }
        // The twisted glass tower across town.
        form(k, k.mix(p.b, p.far, 0.35), [[1104, 640], [1112, 470], [1096, 330], [1112, 214], [1158, 196], [1168, 330], [1154, 470], [1170, 640]], () => { k.poly(k.alpha(p.ink, 0.3), [1140, 200], [1180, 190], [1180, 640], [1120, 640], [1150, 470], [1120, 330]); for (let v = 206; v < 640; v += 13) k.rect(k.alpha(k.lit ? p.glow : p.pale, rnd(0.15, 0.5)), 1090, v, 90, 3); }); k.line(p.b, 3, [1136, 204], [1136, 130]);
        // The old bazaar's great mosque and the clock tower.
        minaret(k, w, lead, 990, 660, 176, 26); k.rect(w, 836, 500, 250, 160); k.rect(k.dark(w, 0.22), 1010, 500, 76, 160); cupola(k, w, lead, 940, 502, 82, 24, { ry: 66, n: 7, tip: 'ball', ribs: 5 }); for (let i = 0; i < 5; i++) dome(k, lead, 852 + i * 54, 590, 27, 22, { tip: 'ball', th: 10, ribs: 1 }); k.rect(w, 826, 588, 270, 84); arcs(k, k.dark(w, 0.5), 826, 1096, 5, 604, 38, 70); arcs(k, pane(k, w), 850, 1010, 4, 524, 14, 34);
        k.rect(k.mix(p.near, p.pale, 0.4), 372, 356, 54, 300); k.rect(k.alpha(p.ink, 0.25), 406, 356, 20, 300); k.poly(lead, [364, 358], [399, 296], [434, 358]); k.disc(p.pale, 396, 392, 18); k.line(p.ink, 3, [396, 392], [396, 379]); k.line(p.ink, 3, [396, 392], [405, 396]);
        // Low wooden shops around the square.
        for (let x = -20; x < 1300; x += 112) { const y = 706; k.rect(k.mix(p.near, p.pale, 0.35), x, 616, 104, 90); k.poly(roof, [x - 8, 620], [x + 10, 582], [x + 96, 582], [x + 112, 620]); k.poly(k.alpha(p.ink, 0.2), [x - 8, 620], [x - 5, 612], [x + 109, 612], [x + 112, 620]); k.rect(k.dark(wood, 0.2), x + 8, 640, 88, 66); for (let u = 0; u < 3; u++) k.rect(k.lit ? k.mix(p.glow, p.a, 0.3) : k.dark(wood, 0.5), x + 13 + u * 28, 646, 23, 44); k.rect([p.b, p.c, p.a][Math.abs(x / 112 | 0) % 3], x + 4, 634, 96, 9); }
        k.land(k.light(p.near, 0.22), [[0, 704], [1280, 704]]); for (let i = 0; i < 150; i++) k.rect(k.alpha(i % 2 ? p.pale : p.ink, 0.14), rnd(0, 1280), rnd(710, 796), rnd(14, 36), 4, 2);
        // The Sebilj: a wooden fountain-house on a stone base, under a wide roof and a copper dome.
        at(k, 690, 752, 1.32, () => {
          for (let i = 0; i < 3; i++) k.rect(k.mix(p.near, p.pale, 0.4 + i * 0.1), -124 + i * 13, -8 - i * 9, 248 - i * 26, 10);
          const st = k.mix(p.near, p.pale, 0.62); k.poly(st, [-84, -26], [-84, -116], [84, -116], [84, -26]); k.poly(k.dark(st, 0.25), [40, -26], [40, -116], [84, -116], [84, -26]); k.rect(k.light(st, 0.4), -90, -122, 180, 9); for (const [x, q] of [[-62, 24], [0, 50], [62, 24]]) { arc(k, k.dark(st, 0.35), x, -106, q, 70); k.rect(gilt(k), x - 3, -66, 6, 9); } k.rect(k.dark(st, 0.45), -30, -42, 60, 14, 3);
          k.poly(wood, [-84, -122], [-88, -218], [88, -218], [84, -122]); k.poly(k.dark(wood, 0.35), [40, -122], [42, -218], [88, -218], [84, -122]);
          for (const [x, q] of [[-63, 30], [0, 66], [64, 30]]) { arc(k, k.light(wood, 0.3), x, -208, q + 6, 80); arc(k, k.lit ? k.mix(p.glow, p.a, 0.2) : k.dark(wood, 0.6), x, -204, q, 76); const { c } = k; c.save(); c.beginPath(); c.rect(x - q / 2, -204, q, 76); c.clip(); for (let u = -80; u < 80; u += 9) { k.line(wood, 2, [x + u, -204], [x + u + 76, -128]); k.line(wood, 2, [x + u, -204], [x + u - 76, -128]); } c.restore(); k.rect(k.light(wood, 0.25), x - q / 2 - 4, -150, q + 8, 26); for (let u = x - q / 2; u < x + q / 2; u += 8) k.rect(k.dark(wood, 0.3), u, -146, 3, 18); }
          for (const x of [-42, 42]) k.rect(k.light(wood, 0.2), x - 4, -218, 8, 96);
          k.poly(k.dark(wood, 0.45), [-88, -216], [-134, -226], [134, -226], [88, -216]); k.poly(cu, [-138, -226], [-70, -262], [70, -262], [138, -226]); k.poly(k.dark(cu, 0.28), [36, -262], [70, -262], [138, -226], [60, -226]); for (const x of [-34, 34]) k.line(k.alpha(p.ink, 0.25), 2, [x, -262], [x * 1.8, -226]); k.rect(k.light(cu, 0.35), -138, -229, 276, 5);
          k.rect(wood, -56, -276, 112, 16); dome(k, cu, 0, -274, 60, 58, { ribs: 7, tip: 'ball', th: 44 });
        });
        if (k.lit) k.glow(p.glow, 690, 540, 190, 0.35);
        for (const [x, y, f] of [[430, 764, 1], [470, 776, -1], [520, 760, 1], [900, 772, -1], [944, 760, 1], [990, 778, -1], [860, 756, 1], [380, 782, 1]]) at(k, x, y, 0.8, () => { k.blob(k.mix(p.far, p.pale, 0.35), [-20, -8], [-6, -22], [12, -18], [16, -8], [2, -1], [-20, -8]); k.disc(k.mix(p.far, p.b, 0.3), 14, -22, 6); k.poly(p.a, [19, -23], [26, -20], [19, -19]); k.line(p.b, 2, [2, -3], [2, 5]); }, f);
        birds(k, p.pale, [800, 190, 13], [836, 212, 10], [776, 226, 9]);
      } },
      { name: 'Old Bridge in Mostar', sun: [800, 110], draw(k) {
        const { p, rnd } = k, st = k.dark(k.mix(p.a, p.pale, 0.66), 0.12), d = k.dark(st, 0.25), roof = k.mix(p.near, p.pale, 0.35), wt = k.mix(p.water, p.c, 0.3);
        massif(k, p.far, [[0, 330], [170, 260], [340, 320], [520, 240], [700, 290], [880, 200], [1060, 250], [1280, 170]], { shade: 0.2 });
        k.land(p.mid, [[0, 440], [240, 390], [560, 440], [900, 380], [1280, 340]], true);
        minaret(k, st, k.dark(p.b, 0.2), 1160, 560, 150, 24); k.rect(st, 1080, 440, 120, 120); dome(k, k.mix(p.far, p.pale, 0.3), 1120, 442, 52, 44, { tip: 'ball' }); minaret(k, st, k.dark(p.b, 0.2), 320, 540, 240, 16);
        for (let i = 0; i < 34; i++) { const x = i < 17 ? rnd(-10, 330) : rnd(960, 1270), y = 470 + (i % 17) * 7, q = rnd(56, 88); house(k, x, y, q, q * 0.6, k.mix(st, p.mid, rnd(0, 0.25)), roof, { cols: 4, rh: q * 0.3 }); }
        for (let i = 0; i < 12; i++) k.disc(k.dark(p.c, 0.5), 480 + i * 40, 560 + rnd(-10, 14), 40, 40); // trees seen through the arch
        k.rect(k.dark(p.c, 0.6), 470, 566, 460, 90); k.rect(wt, 440, 616, 500, 40);
        // Two gate towers and one leap of stone between them.
        const gate = (x, top, w, base) => { k.rect(d, x, top, w, base - top); k.rect(st, x, top, w * 0.66, base - top); stones(k, x, top, w - 18, base - top, 70); k.poly(roof, [x - 8, top + 2], [x + w * 0.3, top - 32], [x + w * 0.7, top - 32], [x + w + 8, top + 2]); for (const [u, v] of [[0.25, 28], [0.55, 28], [0.25, 86], [0.55, 90]]) arc(k, pane(k, st), x + w * u + 6, top + v, 14, 26); };
        gate(352, 278, 104, 600); gate(934, 236, 112, 600);
        bridge(k, st, [[420, 640], [420, 420], [560, 356], [690, 312], [820, 356], [960, 420], [960, 640]], [[690, 612, 216, 238, 640]], () => { stones(k, 420, 310, 540, 330, 190, 0.12); k.ring(k.light(st, 0.5), 18, 690, 612, 224, 246, Math.PI, 0); k.ring(k.alpha(p.ink, 0.3), 3, 690, 612, 234, 256, Math.PI, 0); k.ring(k.alpha(p.ink, 0.35), 5, 690, 612, 217, 239, Math.PI, 0); });
        k.line(k.light(st, 0.45), 9, [420, 416], [560, 352], [690, 308], [820, 352], [960, 416]); k.line(d, 3, [420, 432], [560, 369], [690, 326], [820, 369], [960, 432]);
        for (const [x, y, t] of [[600, 342, p.b], [624, 334, p.c], [770, 336, p.a], [800, 348, p.b]]) person(k, t, x, y, 34);
        // The famous dive, arms wide.
        at(k, 712, 214, 1, () => { k.line(k.light(p.a, 0.35), 7, [0, 0], [6, 30]); k.line(p.b, 8, [6, 28], [8, 38]); k.line(k.light(p.a, 0.35), 5, [8, 38], [15, 66]); k.line(k.light(p.a, 0.35), 4, [-30, -8], [1, 5], [32, -4]); k.disc(k.light(p.a, 0.35), -1, -11, 6.5); });
        const rock = k.mix(p.near, p.pale, 0.25); cliff(k, rock, [[0, 560], [180, 546], [330, 560], [440, 580], [484, 620], [466, 660], [520, 712], [470, 800], [0, 800]], { y0: 560 }); cliff(k, rock, [[1280, 550], [1120, 560], [960, 578], [906, 610], [922, 660], [866, 710], [930, 800], [1280, 800]], { y0: 560 });
        for (let i = 0; i < 26; i++) { const x = i % 2 ? rnd(0, 420) : rnd(970, 1280); k.disc(k.dark(p.c, 0.35 + 0.1 * (i % 3)), x, rnd(566, 720), rnd(22, 50), rnd(14, 30)); }
        form(k, wt, [[440, 646], [940, 646], [900, 690], [862, 712], [940, 800], [440, 800], [524, 712], [480, 680]], () => { k.water(640, wt); k.disc(k.alpha(st, 0.2), 690, 650, 214, 90); for (let i = 0; i < 26; i++) k.rect(k.alpha(p.pale, 0.35), rnd(460, 900), rnd(660, 796), rnd(24, 80), 3, 2); });
        for (const [x, y, w] of [[540, 730, 36], [850, 728, 40], [590, 778, 26]]) k.dome(k.light(rock, 0.2), x, y, w, 16);
        if (k.lit) { k.glow(p.glow, 690, 420, 250, 0.2); k.glow(p.glow, 400, 400, 90, 0.3); k.glow(p.glow, 990, 360, 90, 0.3); }
      } },
      { name: 'Pliva Waterfall at Jajce', sun: [880, 92], draw(k) {
        const { p, rnd } = k, w = k.mix(p.near, p.pale, 0.72), roof = k.dark(p.a, 0.22), st = k.mix(p.near, p.pale, 0.42);
        k.land(p.far, [[0, 310], [220, 240], [430, 310], [700, 270], [960, 230], [1280, 280]], true); k.land(k.mix(p.far, p.mid, 0.6), [[0, 390], [240, 350], [420, 390], [940, 360], [1280, 330]], true);
        // The town climbs an egg-shaped hill to its fortress.
        const hill = x => 160 + 300 * (1 - Math.exp(-(((x - 700) / 250) ** 2))); k.land(k.mix(p.mid, p.c, 0.3), Array.from({ length: 27 }, (_, i) => [i * 50 - 10, hill(i * 50 - 10)]), true);
        const wall = []; for (let x = 580; x <= 820; x += 20) wall.push([x, hill(x) - 24]); form(k, st, [...wall, ...wall.map(([x, y]) => [x, y + 36]).reverse()], () => stones(k, 580, 130, 240, 120, 60)); for (let x = 590; x < 816; x += 15) k.rect(st, x, hill(x) - 33, 8, 14);
        tower(k, st, 592, hill(592) - 50, 44, hill(592) + 22); tower(k, st, 812, hill(812) - 54, 46, hill(812) + 22); k.rect(st, 676, 104, 70, 50); k.poly(roof, [670, 106], [690, 80], [732, 80], [752, 106]); for (const x of [690, 714]) k.rect(pane(k, st), x, 116, 8, 14);
        for (let r = 0; r < 6; r++) { const y = 264 + r * 38; for (let x = 0; x < 1280; x += rnd(48, 74)) { if (hill(x + 20) > y - 30) continue; if (rnd() < 0.24) { k.disc(k.dark(p.c, 0.5), x + 18, y - 12, 24, 22); continue; } const q = rnd(38, 54); house(k, x, y + rnd(-6, 6), q, q * 0.62, k.mix(w, p.mid, rnd(0, 0.25)), roof, { cols: 3, rh: q * 0.5 }); } }
        k.rect(w, 836, 268, 38, 150); k.rect(k.alpha(p.ink, 0.22), 860, 268, 14, 150); for (const v of [282, 322, 362]) arcs(k, k.dark(w, 0.6), 838, 872, 2, v, 10, 24); k.poly(roof, [832, 270], [855, 236], [878, 270]); minaret(k, w, k.mix(p.far, p.pale, 0.3), 540, 450, 256, 14); // the old bell tower and a minaret
        // The river falls straight off the edge of town.
        const rock = k.mix(p.near, p.mid, 0.25), lip = x => 470 + 5 * Math.sin(x / 31) + 4 * Math.sin(x / 13);
        cliff(k, rock, [[0, 486], [220, 470], [430, 462], [860, 462], [1060, 470], [1280, 480], [1280, 720], [0, 720]], { y0: 480, y1: 720 }); for (let i = 0; i < 120; i++) { const x = rnd(0, 1280); if (x < 470 || x > 850) k.disc([k.dark(p.c, 0.35), k.dark(p.c, 0.5), k.mix(p.near, p.c, 0.3)][i % 3], x, rnd(456, 640), rnd(18, 42), rnd(14, 34)); }
        for (let x = 486; x < 838; x += 7) { const y = lip(x), u = 662 + (x - 662) * 1.12; k.poly([p.pale, k.mix(p.pale, p.water, 0.25), k.mix(p.pale, p.water, 0.48), p.pale, k.mix(p.pale, p.b, 0.14)][Math.floor(rnd(0, 5))], [x, y], [x + 8, y], [u + 9, 684], [u, 684]); }
        for (const [x, w0] of [[450, 14], [872, 18], [910, 10]]) for (let i = 0; i < w0; i += 5) k.rect(i % 2 ? p.pale : k.mix(p.pale, p.water, 0.4), x + i, 490 + rnd(0, 16), 5.5, 190);
        k.line(k.mix(p.pale, p.water, 0.5), 9, ...Array.from({ length: 13 }, (_, i) => [486 + i * 29, lip(486 + i * 29)]));
        k.water(672); for (let i = 0; i < 34; i++) k.disc(k.alpha(p.pale, 0.15), rnd(430, 900), rnd(650, 700), rnd(40, 100), rnd(18, 44));
        k.land(p.ink, [[0, 700], [140, 706], [260, 750], [400, 800]], true); k.land(p.ink, [[920, 800], [1040, 752], [1160, 716], [1280, 700]], true); grove(k, [k.dark(p.c, 0.7), k.dark(p.c, 0.6)], -10, 230, 740, 130, 220, 60); grove(k, [k.dark(p.c, 0.7), k.dark(p.c, 0.6)], 1090, 1290, 740, 130, 220, 60);
      } },
    ] },

    montenegro: { name: 'Montenegro', base: 270, scheme: 'analogous', scenes: [
      { name: 'Podgorica skyline', sun: [600, 100], draw(k) {
        const { p, rnd } = k, st = k.dark(k.mix(p.a, p.pale, 0.68), 0.18), d = k.dark(st, 0.25), w = k.light(p.b, 0.55);
        massif(k, p.far, [[0, 420], [150, 350], [300, 390], [450, 310], [600, 360], [760, 290], [930, 340], [1090, 260], [1280, 320]], { shade: 0.2 }); k.land(k.mix(p.far, p.mid, 0.6), [[0, 490], [260, 450], [560, 480], [900, 430], [1280, 450]], true);
        k.city(p.mid, -10, 1290, 480, 580, { base: 640 }); k.city(k.mix(p.mid, p.near, 0.6), -10, 1290, 530, 600, { base: 640 });
        // The Cathedral of the Resurrection: rough stone below, two bell towers and a cluster of gold crosses.
        at(k, 330, 640, 0.9, () => {
          k.rect(st, -120, -150, 240, 150); k.rect(d, 60, -150, 60, 150); for (const x of [-70, 70]) cupola(k, st, st, x, -150, 26, 30, { n: 3, ry: 24, th: 24 }); cupola(k, st, st, 0, -146, 56, 70, { n: 7, ry: 50, th: 36 });
          for (const x of [-104, 104]) { k.rect(st, x - 24, -256, 48, 256); k.rect(d, x + 8, -256, 16, 256); arcs(k, pane(k, st), x - 20, x + 20, 2, -240, 12, 42); arcs(k, pane(k, st), x - 20, x + 20, 2, -176, 12, 36); k.rect(k.light(st, 0.4), x - 28, -260, 56, 7); dome(k, st, x, -260, 24, 28, { th: 26, ribs: 3 }); }
          arc(k, k.light(st, 0.4), 0, -140, 108, 140); arc(k, d, 0, -130, 90, 130); arcs(k, pane(k, st), -38, 38, 3, -112, 15, 44); arc(k, k.dark(st, 0.6), 0, -54, 36, 54); stones(k, -120, -70, 226, 64, 60);
        });
        grove(k, [k.dark(p.c, 0.5), k.dark(p.b, 0.55), k.dark(p.a, 0.6)], -10, 1290, 646, 50, 96, 42); k.rect(k.mix(p.near, p.mid, 0.4), 0, 636, 1280, 30);
        // The river has cut itself a little gorge.
        k.water(660); const rock = k.mix(p.near, p.pale, 0.22); cliff(k, rock, [[0, 636], [250, 632], [420, 640], [450, 680], [410, 730], [440, 800], [0, 800]], { y0: 640, gap: 36 }); cliff(k, rock, [[1280, 630], [1010, 634], [930, 644], [946, 690], [900, 740], [930, 800], [1280, 800]], { y0: 640, gap: 36 });
        for (let i = 0; i < 30; i++) { const x = i % 2 ? rnd(0, 420) : rnd(940, 1280); k.disc(k.dark(p.c, 0.5), x, rnd(640, 780), rnd(16, 40), rnd(10, 22)); }
        // The Millennium Bridge: one leaning mast, a fan of stays ahead and a pair of anchors behind.
        const top = [880, 126], foot = [816, 590], along = t => [foot[0] + (top[0] - foot[0]) * t, foot[1] + (top[1] - foot[1]) * t];
        for (let i = 0; i < 12; i++) { const a = along(0.96 - i * 0.047); k.line(k.alpha(w, 0.85), 2.4, a, [230 + i * 43, 590]); } for (let i = 0; i < 12; i++) k.line(k.alpha(w, 0.85), 2.4, along(0.96 - i * 0.047), [1150 - i * 9, 594]);
        k.poly(w, [798, 712], [806, 580], [872, 128], [888, 122], [846, 580], [850, 712]); k.poly(k.dark(w, 0.3), [830, 712], [832, 580], [883, 124], [888, 122], [846, 580], [850, 712]);
        k.rect(k.dark(w, 0.35), 0, 604, 1280, 12); k.rect(w, 0, 588, 1280, 17); for (let x = 6; x < 1280; x += 16) k.rect(k.light(p.near, 0.4), x, 574, 2, 14); k.rect(k.light(p.near, 0.5), 0, 572, 1280, 3); k.poly(k.dark(w, 0.2), [1030, 616], [1160, 588], [1176, 640], [1030, 640]);
        for (let x = 60; x < 1280; x += 122) if (Math.abs(x - 826) > 40) lamp(k, x, 588, 46); if (k.lit) k.glow(p.glow, 880, 140, 60, 0.5);
        k.reflect(700, () => k.poly(w, [798, 700], [806, 580], [846, 580], [850, 700]), 0.2);
      } },
      { name: 'Sveti Stefan', sun: [880, 110], draw(k) {
        const { p, rnd } = k, st = k.mix(p.a, p.pale, 0.62), roof = k.mix(p.c, p.b, 0.3), sand = k.mix(p.c, p.pale, 0.62), sea = 520;
        massif(k, p.far, [[0, 400], [130, 370], [300, 330], [430, 350], [600, 270], [740, 310], [900, 210], [1030, 260], [1160, 150], [1280, 190]], { shade: 0.18 }); k.land(k.mix(p.far, p.mid, 0.65), [[380, 530], [560, 460], [760, 440], [960, 370], [1120, 340], [1280, 290]], true);
        k.water(sea - 6); k.wash(sea - 6, 620, k.mix(p.water, p.sky[3], 0.3), p.water); for (let i = 0; i < 70; i++) k.rect(k.alpha(p.pale, 0.22), rnd(0, 1280), rnd(sea, 790), rnd(20, 70), 2);
        // The shore, with its two beaches either side of the causeway.
        k.blob(k.mix(p.near, p.mid, 0.4), [960, 650], [1010, 560], [1080, 500], [1170, 450], [1300, 410], [1300, 650], [960, 650]); for (let i = 0; i < 60; i++) { const x = rnd(1040, 1290), y = rnd(470, 640); if (y > 640 - (x - 960) * 0.72) k.disc([k.dark(p.c, 0.5), k.dark(p.mid, 0.3)][i % 2], x, y, rnd(18, 34), rnd(16, 30)); } for (const [x, y, q] of [[1120, 560, 66], [1200, 510, 76], [1190, 600, 70]]) house(k, x, y, q, q * 0.6, st, roof, { cols: 4 });
        k.blob(sand, [820, 640], [900, 622], [1010, 612], [1130, 640], [1280, 640], [1400, 820], [1000, 820], [1010, 720], [940, 672], [820, 656], [820, 640]); k.curve(k.alpha(p.pale, 0.8), 5, [820, 659], [940, 677], [1008, 724], [996, 810]);
        const isle = () => {
          cliff(k, k.mix(p.near, p.pale, 0.2), [[330, 668], [356, 610], [404, 580], [430, 520], [520, 440], [620, 380], [720, 360], [800, 430], [846, 520], [872, 580], [880, 640], [850, 668]], { y0: 400, y1: 670, gap: 36 });
          for (let i = 0; i < 26; i++) { const t = rnd(); k.disc(k.dark(p.c, 0.55), 370 + t * 480, 620 + rnd(-40, 20), rnd(18, 34), rnd(12, 24)); }
          k.poly(st, [384, 604], [400, 560], [850, 552], [866, 610]); k.poly(k.alpha(p.ink, 0.18), [384, 604], [388, 590], [861, 594], [866, 610]); stones(k, 400, 566, 440, 34, 40); // the sea wall
          for (const [x, y, h] of [[612, 330, 60], [742, 326, 76], [560, 420, 60], [812, 470, 70], [470, 500, 60]]) cypress(k, k.dark(p.mid, 0.5), x, y + 60, h + 24);
          const rows = [[640, 760, 368], [566, 800, 414], [512, 824, 460], [458, 838, 508], [412, 852, 556]];
          rows.forEach(([x0, x1, y], r) => { for (let x = x0; x < x1 - 20;) { const q = rnd(44, 68), h = rnd(34, 52); house(k, x, y + rnd(-4, 8), q, h, k.mix(st, p.near, rnd(0, 0.22)), k.mix(roof, p.ink, rnd(0, 0.18)), { cols: q > 56 ? 4 : 3, rows: h > 44 ? 2 : 1, rh: 15, tall: 0.46 }); x += q + rnd(-4, 7); } if (r > 1) for (let i = 0; i < 3; i++) k.disc(k.dark(p.c, 0.5), rnd(x0, x1), y + 2, 17, 13); });
          // The little church at the summit.
          k.rect(k.light(st, 0.35), 668, 290, 74, 58); k.poly(roof, [660, 292], [705, 262], [750, 292]); arcs(k, pane(k, st), 676, 734, 2, 304, 11, 28); k.rect(k.light(st, 0.35), 690, 226, 30, 44); k.rect(k.dark(st, 0.2), 709, 226, 11, 44); arc(k, pane(k, st), 705, 236, 10, 22); k.poly(roof, [686, 228], [705, 206], [724, 228]); cross(k, 705, 208, 20);
        };
        k.reflect(666, isle, 0.24); isle(); for (let i = 0; i < 22; i++) k.rect(k.alpha(p.pale, 0.6), rnd(320, 850), 664 + rnd(-3, 7), rnd(18, 50), 3, 2);
        k.poly(k.light(st, 0.2), [846, 632], [850, 646], [1080, 642], [1076, 626]); k.rect(k.dark(st, 0.25), 850, 644, 228, 5);
        for (let i = 0; i < 9; i++) { const x = 1040 + (i % 3) * 84 + (i > 5 ? 30 : 0), y = 690 + Math.floor(i / 3) * 40; k.line(p.ink, 3, [x, y], [x, y - 24]); k.dome([p.b, p.pale, p.c][i % 3], x, y - 20, 25, 15); k.rect(p.pale, x + 8, y - 4, 26, 5, 2); }
        for (const [x, y, q] of [[210, 610, 0.8], [420, 744, 1.3]]) { k.poly(p.ink, [x - 40 * q, y], [x + 44 * q, y], [x + 32 * q, y + 12 * q], [x - 32 * q, y + 12 * q]); k.poly(p.pale, [x + 2 * q, y - 5 * q], [x + 2 * q, y - 92 * q], [x + 38 * q, y - 5 * q]); k.poly(p.c, [x - 3 * q, y - 5 * q], [x - 3 * q, y - 76 * q], [x - 32 * q, y - 5 * q]); }
      } },
      { name: 'Tara Canyon bridge', sun: [600, 92], draw(k) {
        const { p, rnd } = k, st = k.mix(p.c, p.pale, 0.62), d = k.dark(st, 0.3), deck = 330;
        massif(k, p.far, [[0, 290], [130, 220], [260, 270], [420, 190], [560, 240], [700, 160], [820, 220], [960, 130], [1090, 200], [1280, 140]], { snow: 200 });
        k.land(k.mix(p.far, p.mid, 0.6), [[0, 330], [260, 360], [500, 470], [620, 540], [760, 460], [980, 360], [1280, 300]], true);
        k.land(p.mid, [[0, 380], [200, 420], [430, 560], [600, 650], [760, 560], [1000, 450], [1280, 390]], true);
        for (let i = 0; i < 130; i++) { const x = rnd(0, 1280), y = 420 + rnd(0, 220); if (y > 640 - Math.abs(x - 600) * 0.42) k.pine([k.dark(p.mid, 0.25), k.dark(p.c, 0.5), k.dark(p.mid, 0.42)][i % 3], x, y + 40, rnd(44, 80)); }
        const rock = k.mix(p.near, p.pale, 0.25);
        // One great arch over the gorge, four smaller ones up the far side; slim columns carry the road.
        const big = [570, 240, 236], small = [902, 1054, 1206, 1358], ground = x => 700 - (x - 820) * 0.34;
        const ribs = (x, foot, rx, ry, q) => { k.ring(d, q, x + 5, foot, rx, ry, Math.PI, TAU); k.ring(st, q, x, foot, rx, ry, Math.PI, TAU); for (let u = x - rx + 14; u < x + rx - 6; u += rx > 100 ? 24 : 19) { const v = foot - ry * Math.sqrt(Math.max(0, 1 - ((u - x) / rx) ** 2)); if (v - deck > 14) { k.rect(st, u - 2.5, deck, 5, v - deck); k.rect(d, u + 1.5, deck, 2, v - deck); } } };
        ribs(big[0], 616, big[1], big[2] + 34, 17); for (const x of small) ribs(x, 470, 62, 112, 11);
        for (const x of [320, 826, 978, 1130, 1282]) { k.poly(st, [x - 12, deck], [x + 12, deck], [x + 18, 800], [x - 18, 800]); k.poly(d, [x + 4, deck], [x + 12, deck], [x + 18, 800], [x + 5, 800]); }
        for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.rect(st, 320 + s * 24 * i - (i ? 2.5 : 0) - 120, deck, 5, i ? 260 : 0);
        k.rect(d, 0, deck, 1280, 8); k.rect(st, 0, deck - 13, 1280, 14); for (let x = 4; x < 1280; x += 13) k.rect(st, x, deck - 24, 3, 12); k.rect(k.light(st, 0.4), 0, deck - 27, 1280, 4);
        k.rect(p.b, 700, deck - 48, 62, 26, 5); for (let i = 0; i < 4; i++) k.rect(k.lit ? p.glow : p.pale, 706 + i * 13, deck - 43, 9, 9); for (const x of [714, 748]) k.disc(p.ink, x, deck - 23, 5); k.rect(p.a, 440, deck - 37, 30, 13, 4); k.rect(k.light(p.a, 0.4), 446, deck - 44, 17, 9, 3); for (const x of [447, 463]) k.disc(p.ink, x, deck - 24, 4);
        cliff(k, rock, [[0, 312], [150, 318], [236, 360], [262, 440], [330, 500], [346, 600], [440, 690], [470, 800], [0, 800]], { y0: 340 }); cliff(k, rock, [[1280, 440], [1140, 520], [1000, 560], [880, 590], [806, 610], [770, 700], [700, 800], [1280, 800]], { y0: 460 });
        k.poly(k.mix(p.water, p.pale, 0.25), [574, 640], [606, 640], [640, 700], [700, 800], [470, 800], [520, 700]); for (let i = 0; i < 26; i++) { const y = rnd(650, 796), s = (y - 630) / 170; k.rect(k.alpha(p.pale, 0.6), 585 + rnd(-90, 70) * s, y, 40 * s + 6, 3, 2); }
        for (let i = 0; i < 74; i++) { const x = i % 2 ? rnd(-10, 400) : rnd(790, 1290), y = i % 2 ? 420 + rnd(0, 380) : 610 + rnd(0, 190); if (i % 2 ? x < 200 + (y - 420) * 0.6 : x > 1010 - (y - 600)) k.pine([p.ink, k.dark(p.c, 0.62), k.dark(p.near, 0.45)][i % 3], x, y + 30, rnd(70, 130)); }
        birds(k, p.ink, [640, 250, 13], [676, 230, 10], [610, 226, 9]);
      } },
    ] },

    kosovo: { name: 'Kosovo', base: 12, scheme: 'square', scenes: [
      { name: 'Pristina skyline', sun: [590, 104], draw(k) {
        const { p, rnd, c } = k, w = k.mix(p.far, p.pale, 0.62), d = k.dark(w, 0.3), glass = k.lit ? k.mix(p.glow, p.a, 0.35) : k.mix(p.c, p.ink, 0.4);
        k.land(p.far, [[0, 480], [240, 420], [520, 460], [820, 400], [1060, 430], [1280, 390]], true); k.city(p.far, -10, 1290, 430, 560); k.city(p.mid, -10, 1290, 470, 610);
        // The cathedral, with its two square bell towers.
        at(k, 1090, 690, 1, () => { const t = k.dark(k.mix(p.a, p.pale, 0.6), 0.2), e = k.dark(t, 0.28); k.rect(t, -40, -210, 190, 210); k.rect(e, 90, -210, 60, 210); k.poly(k.dark(p.a, 0.2), [-50, -208], [-20, -250], [130, -250], [160, -208]); arcs(k, pane(k, t), 10, 140, 5, -176, 14, 90); for (const x of [-60, 20]) { k.rect(t, x - 27, -410, 54, 410); k.rect(e, x + 9, -410, 18, 410); arcs(k, pane(k, t), x - 22, x + 22, 2, -388, 13, 64); arc(k, pane(k, t), x, -290, 14, 70); k.rect(k.light(t, 0.4), x - 31, -414, 62, 7); k.poly(k.dark(p.a, 0.2), [x - 28, -414], [x, -444], [x + 28, -414]); cross(k, x, -442, 30); } });
        k.city(p.near, -10, 350, 540, 630);
        // The National Library: stacked cubes, each with a white dome, all wrapped in a metal net.
        const cube = (x, top, q, base = 706) => {
          const r = q * 0.4; k.disc(k.alpha(p.ink, 0.35), x + q / 2, top + 2, r * 1.12, 6); dome(k, k.mix(p.pale, w, 0.12), x + q / 2, top + 2, r, r * 0.92, { tip: '', ribs: 0 });
          c.save(); c.beginPath(); c.ellipse(x + q / 2, top + 2, r, r * 0.92, 0, Math.PI, 0); c.clip(); for (let i = -4; i < 5; i++) { k.line(k.alpha(p.ink, 0.28), 1.3, [x + q / 2 + i * r * 0.3, top + 2], [x + q / 2 + i * r * 0.3 + r * 0.6, top - r]); k.line(k.alpha(p.ink, 0.28), 1.3, [x + q / 2 + i * r * 0.3, top + 2], [x + q / 2 + i * r * 0.3 - r * 0.6, top - r]); } for (const t of [0.34, 0.66]) k.line(k.alpha(p.ink, 0.28), 1.3, [x, top - r * t], [x + q, top - r * t]); if (k.lit) k.glow(p.glow, x + q / 2, top, r, 0.5); c.restore();
          k.rect(glass, x, top, q, base - top); k.rect(k.alpha(p.ink, 0.3), x + q * 0.7, top, q * 0.3, base - top);
          c.save(); c.beginPath(); c.rect(x, top, q, base - top); c.clip(); c.strokeStyle = w; c.lineWidth = 2.6; c.beginPath(); for (let u = -(base - top); u < q; u += 13) { c.moveTo(x + u, top); c.lineTo(x + u + base - top, base); c.moveTo(x + u + base - top, top); c.lineTo(x + u, base); } c.stroke(); c.restore();
          k.rect(k.light(w, 0.25), x - 2, top - 2, q + 4, 8); k.rect(w, x - 1, top, 4, base - top); k.rect(d, x + q - 4, top, 5, base - top);
        };
        for (const [x, top, q] of [[446, 424, 98], [548, 382, 98], [650, 336, 116], [770, 388, 98], [872, 430, 98]]) cube(x, top, q);
        for (const [x, top, q] of [[390, 518, 104], [498, 488, 104], [606, 458, 96], [714, 458, 96], [814, 492, 104], [922, 522, 100]]) cube(x, top, q);
        for (const [x, top, q] of [[336, 606, 102], [442, 588, 102], [548, 570, 100], [768, 570, 100], [872, 590, 102], [978, 608, 98]]) cube(x, top, q);
        k.rect(w, 646, 574, 124, 14); k.rect(k.dark(glass, 0.3), 656, 588, 104, 118); for (let x = 656; x < 764; x += 25) k.rect(w, x, 588, 4, 118);
        for (let i = 0; i < 5; i++) k.rect(k.light(w, i * 0.09), 640 - i * 14, 690 + i * 6, 140 + i * 28, 7);
        k.land(k.dark(p.c, 0.5), [[0, 706], [1280, 706]]); k.poly(k.light(p.near, 0.35), [584, 718], [836, 718], [980, 800], [440, 800]); for (let i = 0; i < 5; i++) k.line(k.alpha(p.ink, 0.15), 2, [634 + i * 38, 718], [530 + i * 90, 800]);
        grove(k, [k.dark(p.c, 0.4), k.dark(p.c, 0.6)], -10, 350, 730, 100, 170, 58); grove(k, [k.dark(p.c, 0.4), k.dark(p.c, 0.6)], 1010, 1290, 730, 80, 150, 58); for (const [x, t] of [[560, p.b], [586, p.a], [820, p.c]]) person(k, t, x, 756, 40);
      } },
      { name: 'Prizren old town', sun: [640, 90], draw(k) {
        const { p, rnd } = k, w = k.dark(k.mix(p.a, p.pale, 0.72), 0.14), st = k.mix(p.near, p.pale, 0.45), lead = k.mix(p.far, p.pale, 0.35), roof = k.dark(p.a, 0.2);
        massif(k, p.far, [[0, 300], [140, 240], [290, 290], [440, 210], [600, 270], [760, 190], [920, 240], [1080, 150], [1280, 210]], { snow: 214 });
        // The fortress on its hill.
        const hill = x => 262 + 240 * (1 - Math.exp(-(((x - 520) / 330) ** 2))); k.land(k.mix(p.mid, p.c, 0.25), Array.from({ length: 28 }, (_, i) => [i * 50 - 20, hill(i * 50 - 20)]), true);
        const line = []; for (let x = 370; x <= 690; x += 20) line.push([x, hill(x) - 24]); form(k, st, [...line, ...line.map(([x, y]) => [x, y + 40]).reverse()], () => stones(k, 370, 230, 320, 110, 70)); for (let x = 374; x < 686; x += 15) k.rect(st, x, hill(x) - 32, 8, 12); for (const x of [380, 520, 676]) tower(k, st, x, hill(x) - 46, 48, hill(x) + 22);
        for (let i = 0; i < 70; i++) { const x = rnd(120, 1000), y = hill(x) + rnd(34, 150); k.disc([k.dark(p.c, 0.45), k.dark(p.c, 0.6)][i % 2], x, y, rnd(14, 30), rnd(12, 24)); }
        for (let r = 0; r < 5; r++) { const y = 440 + r * 34; for (let x = -20; x < 1290; x += rnd(56, 86)) { if (hill(x + 24) > y - 40) continue; const q = rnd(46, 66); house(k, x, y + rnd(-5, 5), q, q * 0.66, k.mix(w, p.mid, rnd(0, 0.3)), roof, { cols: 4, rows: 1, rh: q * 0.34 }); } }
        // The Sinan Pasha Mosque beside the river: one broad dome and one tall minaret.
        minaret(k, w, lead, 872, 600, 118, 28); k.rect(w, 650, 402, 190, 200); k.rect(k.dark(w, 0.22), 780, 402, 60, 200); for (const v of [430, 500]) arcs(k, pane(k, w), 658, 832, 4, v, 20, 44); k.rect(k.light(w, 0.4), 644, 396, 202, 9); cupola(k, w, lead, 745, 398, 90, 30, { ry: 74, n: 9, tip: 'ball', ribs: 7 }); for (let i = 0; i < 3; i++) dome(k, lead, 676 + i * 68, 550, 33, 26, { tip: 'ball', th: 12, ribs: 3 }); k.rect(w, 640, 548, 208, 60); arcs(k, k.dark(w, 0.5), 640, 848, 3, 556, 48, 52);
        for (const [x, q, h] of [[-20, 110, 96], [100, 96, 84], [206, 112, 100], [328, 100, 90], [438, 104, 94], [900, 112, 96], [1020, 100, 90], [1130, 116, 104], [1256, 90, 90]]) house(k, x, 616, q, h, k.mix(w, p.near, rnd(0, 0.18)), roof, { cols: 5, rows: 2, rh: 30 });
        grove(k, [k.dark(p.c, 0.5)], 60, 620, 622, 60, 90, 130); grove(k, [k.dark(p.c, 0.5)], 930, 1290, 622, 60, 90, 120);
        k.rect(st, 0, 612, 1280, 100); stones(k, 0, 620, 1280, 84, 150); k.water(694, k.mix(p.water, p.c, 0.2));
        // The old stone bridge: a wide middle arch between two smaller ones.
        const top = [[350, 720], [350, 632], [500, 596], [660, 572], [820, 596], [970, 632], [970, 720]]; k.rect(k.dark(p.water, 0.5), 400, 640, 520, 56);
        bridge(k, k.light(st, 0.3), top, [[660, 700, 98, 100, 720], [490, 700, 50, 62, 720], [830, 700, 50, 62, 720]], () => { stones(k, 350, 580, 620, 140, 200, 0.13); for (const [x, rx, ry] of [[660, 98, 100], [490, 50, 62], [830, 50, 62]]) { k.ring(k.light(st, 0.6), 12, x, 700, rx + 6, ry + 6, Math.PI, 0); k.ring(k.alpha(p.ink, 0.35), 3, x, 700, rx + 1, ry + 1, Math.PI, 0); } }); k.line(k.light(st, 0.55), 8, ...top.slice(1, 6));
        for (const [x, y, t] of [[560, 588, p.b], [586, 584, p.c], [724, 582, p.a], [430, 612, p.pale]]) person(k, t, x, y, 36);
        k.reflect(716, () => k.rect(k.light(st, 0.3), 350, 640, 620, 80), 0.18); for (let i = 0; i < 24; i++) k.rect(k.alpha(p.pale, 0.5), rnd(0, 1280), rnd(716, 796), rnd(20, 70), 3, 2); for (let i = 0; i < 16; i++) k.dome(k.light(st, rnd(0, 0.3)), rnd(0, 1280), rnd(740, 800), rnd(14, 34), rnd(8, 16));
        if (k.lit) { k.glow(p.glow, 745, 470, 170, 0.3); k.glow(p.glow, 520, 250, 130, 0.25); }
      } },
      { name: 'Sheep in the Sharr Mountains', sun: [560, 104], draw(k) {
        const { p, rnd } = k, grass = k.mix(p.mid, p.c, 0.5), wool = k.mix(p.pale, p.a, 0.06);
        massif(k, p.far, [[0, 370], [150, 290], [280, 340], [430, 270], [560, 320], [690, 190], [760, 230], [850, 120], [940, 220], [1030, 180], [1130, 90], [1210, 170], [1280, 140]], { snow: 260, jag: 40, shade: 0.35 });
        k.land(k.mix(p.far, p.mid, 0.7), [[0, 440], [220, 380], [470, 430], [760, 360], [1020, 330], [1280, 290]], true); k.pines(k.dark(p.mid, 0.25), -10, 1290, 480, 40, 80, 26); k.land(k.dark(grass, 0.18), [[0, 480], [260, 450], [560, 490], [860, 440], [1280, 420]], true);
        // A shepherd's stone hut.
        house(k, 960, 506, 120, 54, k.mix(p.near, p.pale, 0.45), k.dark(p.a, 0.35), { cols: 3, rh: 34 }); stones(k, 962, 458, 100, 44, 26); k.curve(k.alpha(p.pale, 0.35), 9, [1050, 414], [1062, 384], [1044, 360], [1066, 326]); k.rect(k.mix(p.near, p.pale, 0.4), 1042, 412, 16, 26);
        k.land(grass, [[0, 560], [240, 530], [520, 556], [800, 510], [1060, 540], [1280, 506]], true);
        const sheep = (x, y, s, f, tone = wool) => at(k, x, y, s, () => { for (const u of [-24, -14, 16, 25]) k.rect(p.ink, u, -20, 6, 21, 2); for (const [u, v, r] of [[-24, -36, 17], [-8, -44, 19], [12, -44, 18], [26, -35, 16], [0, -30, 24], [-26, -28, 13], [24, -26, 13]]) k.disc(tone, u, v, r, r * 0.86); for (const [u, v] of [[-14, -40], [6, -36], [20, -42], [-4, -26]]) k.ring(k.alpha(p.ink, 0.16), 2, u, v, 7, 6, 0.3, 3.4); k.disc(tone, 40, -50, 11, 9); k.blob(p.ink, [36, -54], [50, -52], [58, -36], [50, -30], [40, -36], [36, -54]); k.poly(p.ink, [38, -50], [26, -46], [36, -42]); }, f);
        for (let i = 0; i < 26; i++) { const t = i / 26; sheep(rnd(80, 1240), 548 + t * 60, 0.34 + t * 0.2, i % 3 ? 1 : -1, i % 9 === 4 ? k.dark(p.a, 0.6) : wool); }
        k.land(k.light(grass, 0.1), [[0, 650], [240, 622], [520, 600], [720, 590], [960, 626], [1280, 612]], true);
        for (const [x, y, s, f, t] of [[330, 664, 1, 1], [150, 700, 1.25, 1], [440, 730, 1.35, -1], [980, 676, 1.1, -1], [1130, 706, 1.4, -1], [260, 770, 1.5, 1, k.dark(p.a, 0.62)], [960, 772, 1.6, 1], [1210, 640, 0.9, 1]]) sheep(x, y, s, f, t);
        // The Sharr dog, big and shaggy, keeping watch from a rock.
        cliff(k, k.mix(p.near, p.pale, 0.35), [[530, 680], [548, 610], [600, 572], [700, 558], [800, 566], [856, 612], [884, 684]], { y0: 570, y1: 690, gap: 38 });
        at(k, 690, 568, 1.62, () => {
          const f = k.mix(p.near, p.pale, 0.34), dk = k.dark(f, 0.42), lt = k.light(f, 0.42);
          k.blob(dk, [-62, -72], [-88, -88], [-104, -72], [-100, -44], [-86, -34], [-84, -56], [-66, -56], [-62, -72]);
          for (const x of [-46, 34]) k.poly(dk, [x - 9, -50], [x + 13, -50], [x + 8, -20], [x + 11, 0], [x - 6, 0], [x - 6, -20]);
          k.blob(f, [-70, -60], [-66, -88], [-40, -98], [0, -94], [30, -108], [58, -104], [66, -76], [52, -46], [20, -38], [-24, -36], [-58, -34], [-70, -60]);
          k.poly(f, [-68, -66], [-34, -60], [-46, -30], [-50, 0], [-68, 0], [-64, -28]); k.poly(f, [34, -64], [62, -70], [58, -30], [60, 0], [42, 0], [42, -30]); for (const x of [-60, 51]) k.disc(lt, x + 3, -3, 12, 5);
          for (let i = 0; i < 9; i++) k.poly(f, [-58 + i * 10, -44], [-48 + i * 10, -44], [-56 + i * 10, -27]); k.blob(k.alpha(dk, 0.55), [-66, -84], [-40, -98], [0, -94], [24, -104], [26, -84], [-10, -76], [-46, -78], [-66, -84]);
          k.blob(lt, [26, -110], [50, -126], [76, -104], [72, -70], [56, -54], [40, -66], [26, -84], [26, -110]);
          k.blob(f, [36, -120], [44, -140], [66, -146], [84, -136], [92, -124], [112, -118], [114, -108], [96, -102], [76, -98], [52, -100], [36, -120]); k.blob(dk, [90, -124], [112, -120], [116, -110], [98, -102], [84, -108], [90, -124]);
          k.disc(p.ink, 113, -117, 4.5, 3.6); k.disc(p.ink, 83, -127, 3); k.line(p.ink, 1.6, [92, -107], [108, -109]); k.blob(dk, [46, -138], [60, -140], [64, -122], [56, -106], [46, -112], [46, -138]);
        });
        for (let i = 0; i < 70; i++) { const x = rnd(0, 1280), y = rnd(690, 796); k.line(k.dark(grass, 0.4), 2, [x, y], [x + rnd(-3, 3), y - 12]); k.disc([p.b, p.a, p.pale][i % 3], x, y - 13, 3.6); }
      } },
    ] },

    albania: { name: 'Albania', base: 15, scheme: 'complementary', scenes: [
      { name: 'Tirana skyline', sun: [792, 112], draw(k) {
        const { p, rnd } = k, w = k.mix(p.c, p.pale, 0.6), d = k.dark(w, 0.25), roof = k.dark(p.c, 0.22), hole = pane(k, w);
        massif(k, p.far, [[0, 400], [160, 350], [330, 380], [500, 300], [680, 340], [840, 250], [990, 290], [1130, 220], [1280, 290]], { shade: 0.18 }); k.land(k.mix(p.far, p.mid, 0.6), [[0, 470], [300, 430], [660, 460], [1000, 400], [1280, 430]], true); k.city(p.mid, -10, 1290, 500, 610, { gap: [600, 960] });
        // New towers in bright colors.
        k.building(k.dark(p.a, 0.25), 1096, 236, 74, 706, 0.4); k.building(k.dark(p.b, 0.3), 1190, 320, 82, 706, 0.4); k.building(k.dark(p.a, 0.45), 430, 390, 70, 706, 0.4); for (let v = 250; v < 700; v += 24) k.rect(k.alpha(p.pale, 0.35), 1096, v, 74, 4);
        // The Pyramid, now a set of steps to climb, with bright boxes scattered on it.
        const py = k.mix(p.mid, p.pale, 0.55); const foot = [36, 100, 182, 296, 380, 444]; for (let i = 0; i < 5; i++) { k.poly(i % 2 ? k.dark(py, 0.34) : k.dark(py, i * 0.04), [226 + i * 5.6, 498], [231.6 + i * 5.6, 498], [foot[i + 1], 706], [foot[i], 706]); if (i % 2) for (let v = 1; v < 12; v++) { const t = v / 12, a = 226 + i * 5.6; k.rect(k.alpha(k.lit ? p.glow : p.pale, 0.4), a + (foot[i] - a) * t + 5 * t, 498 + 208 * t, (5.6 + (foot[i + 1] - foot[i] - 5.6) * t) * 0.8, 5); } else for (let v = 1; v < 20; v++) { const t = v / 20, a = 226 + i * 5.6; k.rect(k.alpha(p.ink, 0.16), a + (foot[i] - a) * t, 498 + 208 * t, 5.6 + (foot[i + 1] - foot[i] - 5.6) * t, 3); } } for (const [x, y, t] of [[120, 640, p.a], [196, 574, p.b], [300, 600, p.c], [372, 662, p.a], [60, 680, p.b]]) { k.rect(t, x, y, 34, 26); k.rect(k.dark(t, 0.4), x + 6, y + 7, 22, 13); }
        // The Et'hem Bey Mosque: a painted porch, a tiled dome and one slim minaret.
        minaret(k, w, k.mix(p.far, p.pale, 0.35), 926, 690, 176, 25); k.rect(w, 744, 520, 164, 186); k.rect(d, 860, 520, 48, 186); cupola(k, w, roof, 826, 522, 84, 34, { ry: 60, n: 7, tip: 'ball', ribs: 9 }); k.poly(roof, [728, 606], [756, 582], [896, 582], [924, 606]); k.rect(k.light(w, 0.2), 736, 604, 180, 102); arcs(k, k.dark(w, 0.5), 736, 916, 5, 620, 29, 86); for (let i = 0; i < 6; i++) k.rect(k.light(w, 0.5), 735 + i * 35.2, 634, 6, 72); arcs(k, hole, 750, 900, 4, 540, 14, 34);
        for (let i = 0; i < 10; i++) k.disc([p.a, p.b, p.c][i % 3], 744 + i * 18.4, 613, 4);
        // The clock tower.
        const x = 652, t = k.mix(p.c, p.pale, 0.42), e = k.dark(t, 0.28);
        k.rect(t, x - 42, 262, 84, 446); k.rect(e, x + 16, 262, 26, 446); stones(k, x - 42, 270, 70, 430, 90, 0.1); k.rect(k.light(t, 0.4), x - 52, 640, 104, 8); k.rect(t, x - 50, 648, 100, 60); arc(k, k.dark(t, 0.6), x, 660, 26, 48);
        for (const v of [430, 500, 570]) arc(k, pane(k, t), x - 6, v, 13, 32); k.disc(k.light(t, 0.5), x - 4, 362, 32); k.disc(p.pale, x - 4, 362, 26); for (let i = 0; i < 12; i++) k.disc(p.ink, x - 4 + 21 * Math.cos(i * TAU / 12), 362 + 21 * Math.sin(i * TAU / 12), 1.8); k.line(p.ink, 4, [x - 4, 362], [x - 4, 345]); k.line(p.ink, 3, [x - 4, 362], [x + 9, 369]);
        k.rect(k.light(t, 0.4), x - 56, 296, 112, 9); for (let u = x - 54; u < x + 54; u += 9) k.rect(k.light(t, 0.3), u, 276, 3, 20); k.rect(k.light(t, 0.4), x - 56, 272, 112, 5);
        k.rect(t, x - 36, 194, 72, 80); k.rect(e, x + 14, 194, 22, 80); arcs(k, hole, x - 32, x + 32, 2, 206, 21, 64); k.rect(k.light(t, 0.4), x - 42, 188, 84, 8); k.poly(roof, [x - 42, 189], [x, 92], [x + 42, 189]); k.poly(k.dark(roof, 0.3), [x, 92], [x + 42, 189], [x + 12, 189]); k.line(gilt(k), 3, [x, 94], [x, 68]); k.disc(gilt(k), x, 78, 4);
        if (k.lit) { k.glow(p.glow, x, 240, 110, 0.4); k.glow(p.glow, 826, 650, 130, 0.35); }
        k.land(k.light(p.near, 0.25), [[0, 706], [1280, 706]]); for (let i = 0; i < 90; i++) k.rect(k.alpha([p.pale, p.ink, p.c][i % 3], 0.13), Math.floor(rnd(0, 26)) * 50, 716 + Math.floor(rnd(0, 6)) * 15, 48, 13); // the many-colored paving
        grove(k, [k.dark(p.a, 0.5), k.dark(p.a, 0.62)], 960, 1290, 724, 80, 130, 54); grove(k, [k.dark(p.a, 0.5), k.dark(p.a, 0.62)], 440, 590, 720, 70, 110, 50);
        for (const [u, v, q] of [[500, 752, p.a], [526, 752, p.b], [742, 748, p.c], [1010, 760, p.pale]]) person(k, q, u, v, 42);
      } },
      { name: 'Berat, city of a thousand windows', sun: [860, 84], draw(k) {
        const { p, rnd } = k, w = k.mix(p.pale, p.c, 0.1), roof = k.dark(p.c, 0.15), st = k.mix(p.near, p.pale, 0.42);
        massif(k, p.far, [[0, 330], [160, 280], [330, 320], [520, 230], [700, 270], [900, 180], [1090, 230], [1280, 160]], { snow: 206, jag: 16, shade: 0.2 });
        const hill = x => 236 + 210 * (1 - Math.exp(-(((x - 760) / 380) ** 2))); k.land(k.mix(p.mid, p.near, 0.4), Array.from({ length: 28 }, (_, i) => [i * 50 - 20, hill(i * 50 - 20)]), true);
        const line = []; for (let x = 560; x <= 1000; x += 20) line.push([x, hill(x) - 26]); form(k, st, [...line, ...line.map(([x, y]) => [x, y + 40]).reverse()], () => stones(k, 560, 200, 440, 110, 90)); for (let x = 564; x < 996; x += 15) k.rect(st, x, hill(x) - 34, 8, 12); for (const x of [570, 700, 850, 990]) tower(k, st, x, hill(x) - 48, 46, hill(x) + 20);
        for (let i = 0; i < 80; i++) { const x = rnd(0, 1280), y = hill(x) + rnd(24, 90); k.disc([k.dark(p.a, 0.55), k.dark(p.a, 0.42)][i % 2], x, y, rnd(14, 28), rnd(12, 22)); }
        for (let i = 0; i < 9; i++) cypress(k, k.dark(p.a, 0.65), 230 + i * 112 + rnd(-20, 20), hill(230 + i * 112) + 80, rnd(60, 90));
        // House above house, each with its whole front given to windows.
        const home = (x, base, q, h, n) => {
          const wall = k.mix(w, p.near, rnd(0, 0.16)), low = h * 0.42, sh = k.dark(wall, 0.22); k.rect(k.mix(wall, st, 0.55), x + 4, base - low, q - 8, low); stones(k, x + 6, base - low + 4, q - 28, low - 8, 8); arc(k, k.dark(p.near, 0.4), x + q * 0.3, base - low * 0.8, q * 0.14, low * 0.8); k.rect(pane(k, wall), x + q * 0.62, base - low * 0.72, q * 0.12, low * 0.36);
          k.rect(wall, x, base - h, q, h - low + 3); k.rect(sh, x, base - low, q, 4); k.rect(k.alpha(p.ink, 0.14), x + q * 0.8, base - h, q * 0.2, h);
          for (let i = 0; i < n; i++) { const u = x + q * (i + 0.5) / n, ww = q / n * 0.6; k.rect(k.dark(p.c, 0.55), u - ww / 2 - 2, base - h + h * 0.12, ww + 4, h * 0.38); k.rect(k.lit && rnd() < 0.66 ? k.mix(p.glow, p.c, rnd(0, 0.35)) : k.dark(wall, 0.62), u - ww / 2, base - h + h * 0.14, ww, h * 0.34); k.rect(k.dark(p.c, 0.55), u - 0.8, base - h + h * 0.14, 1.6, h * 0.34); }
          k.poly(roof, [x - 9, base - h + 2], [x + q * 0.14, base - h * 1.24], [x + q * 0.86, base - h * 1.24], [x + q + 9, base - h + 2]); k.poly(k.dark(roof, 0.25), [x + q * 0.78, base - h * 1.24], [x + q * 0.86, base - h * 1.24], [x + q + 9, base - h + 2], [x + q * 0.84, base - h + 2]); k.rect(k.dark(roof, 0.5), x - 9, base - h, q + 18, 3);
        };
        for (const [y, x0, x1, q, h] of [[404, 520, 980, 74, 54], [456, 390, 1110, 82, 60], [512, 270, 1210, 90, 66], [572, 130, 1290, 98, 72], [638, -20, 1290, 108, 80]]) { for (let x = x0 + rnd(-10, 20); x < x1;) { const z = q * rnd(0.85, 1.3); if (rnd() < 0.14) { k.tree(k.dark(p.a, 0.5), x + 24, y + 4, h * 1.1); x += 48; } else { home(x, y + rnd(-6, 6), z, h * rnd(0.92, 1.1), Math.max(4, Math.round(z / 17))); x += z + rnd(2, 12); } } }
        k.rect(st, 0, 640, 1280, 66); stones(k, 0, 648, 1280, 50, 120); for (let x = 20; x < 1290; x += 74) k.tree(k.dark(p.a, 0.5 + (x % 3) * 0.06), x, 660, 52); k.rect(k.light(st, 0.3), 0, 656, 1280, 7);
        k.water(700, k.mix(p.water, k.dark(p.a, 0.5), 0.65)); k.reflect(700, () => { for (let i = 0; i < 18; i++) k.disc(p.a, 20 + i * 74, 662, 24, 26); }, 0.16);
        if (k.lit) k.glow(p.glow, 760, 530, 330, 0.2);
      } },
      { name: 'Theth in the Albanian Alps', sun: [570, 96], draw(k) {
        const { p, rnd } = k, st = k.mix(p.c, p.pale, 0.62), d = k.dark(st, 0.26), shingle = k.mix(p.near, p.mid, 0.4), grass = k.mix(p.mid, p.a, 0.5);
        massif(k, p.far, [[0, 330], [90, 250], [190, 300], [310, 200], [390, 260], [480, 210], [600, 300], [720, 190], [800, 240], [900, 90], [960, 150], [1020, 110], [1110, 40], [1190, 130], [1280, 70]], { snow: 236, jag: 56, shade: 0.42 });
        massif(k, k.mix(p.far, p.mid, 0.65), [[0, 390], [120, 330], [260, 410], [420, 350], [560, 420], [760, 370], [900, 300], [1040, 350], [1170, 240], [1280, 290]], { shade: 0.3, base: 600 });
        k.pines(k.dark(p.mid, 0.2), -10, 1290, 490, 50, 110, 18); k.land(k.dark(grass, 0.2), [[0, 490], [300, 470], [640, 496], [960, 474], [1280, 480]], true); k.pines(k.dark(p.mid, 0.4), -10, 400, 530, 60, 110, 34); k.pines(k.dark(p.mid, 0.4), 920, 1290, 530, 70, 130, 34);
        k.land(grass, [[0, 560], [300, 540], [640, 570], [960, 548], [1280, 556]], true);
        house(k, 210, 582, 96, 66, st, shingle, { cols: 4, rows: 2, rh: 44 }); house(k, 1060, 580, 88, 86, st, shingle, { cols: 3, rows: 3, rh: 34, tall: 0.36 });
        // The little stone church: steep shingles, a square belfry with a pointed cap.
        at(k, 690, 652, 1.18, () => {
          k.rect(st, -60, -108, 230, 108); k.rect(k.alpha(p.ink, 0.12), -60, -108, 230, 14); stones(k, -58, -100, 214, 94, 74); arcs(k, pane(k, st), -6, 160, 3, -78, 17, 44);
          k.poly(shingle, [-76, -102], [-34, -216], [140, -216], [186, -102]); k.poly(k.dark(shingle, 0.3), [140, -216], [186, -102], [150, -102], [122, -216]); for (let i = 1; i < 9; i++) k.rect(k.alpha(p.ink, 0.17), -34 - i * 4.6, -216 + i * 12.6, 174 + i * 9.6, 2.6);
          k.rect(st, -118, -236, 76, 236); k.rect(d, -64, -236, 22, 236); stones(k, -116, -228, 58, 220, 46); for (let v = -230; v < -6; v += 18) for (const x of [-119, -53]) k.rect(k.light(st, 0.35), x, v, 12, 9, 1);
          arcs(k, pane(k, st), -114, -46, 2, -218, 18, 40); arc(k, pane(k, st), -80, -136, 13, 34); arc(k, k.dark(st, 0.6), -80, -56, 30, 56); arc(k, k.dark(p.c, 0.5), -80, -50, 23, 50);
          k.rect(k.light(st, 0.3), -122, -240, 84, 6); k.poly(shingle, [-128, -238], [-80, -318], [-32, -238]); k.poly(k.dark(shingle, 0.3), [-80, -318], [-32, -238], [-66, -238]); cross(k, -80, -316, 34);
        });
        k.land(k.light(grass, 0.1), [[0, 660], [280, 640], [560, 652], [860, 648], [1280, 636]], true); k.curve(k.mix(p.near, p.pale, 0.45), 22, [596, 654], [580, 690], [660, 730], [620, 810]);
        // Haystacks and a split-rail fence.
        for (const [x, y, s] of [[380, 662, 1], [470, 640, 0.7], [1020, 668, 1.1], [1140, 650, 0.8]]) { k.blob(k.mix(p.c, p.pale, 0.35), [x - 44 * s, y], [x - 40 * s, y - 50 * s], [x, y - 122 * s], [x + 40 * s, y - 50 * s], [x + 44 * s, y], [x - 44 * s, y]); k.line(p.ink, 4 * s, [x, y - 84 * s], [x, y - 124 * s]); for (let i = -3; i < 4; i++) k.line(k.alpha(p.ink, 0.2), 2, [x + i * 4 * s, y - 70 * s], [x + i * 11 * s, y - 6]); }
        for (let x = -10; x < 1290; x += 62) if (Math.abs(x - 640) > 50) { k.line(p.ink, 6, [x, 760], [x + 2, 706]); if (Math.abs(x + 62 - 640) > 50) for (const v of [718, 738]) k.line(k.dark(p.near, 0.2), 5, [x, v], [x + 62, v + rnd(-5, 5)]); }
        for (let i = 0; i < 90; i++) { const x = rnd(0, 1280), y = rnd(700, 798); k.line(k.dark(grass, 0.4), 2, [x, y], [x, y - 12]); k.disc([p.b, p.c, p.pale][i % 3], x, y - 13, 3.8); } if (k.lit) k.glow(p.glow, 710, 570, 150, 0.3);
      } },
    ] },

    northmacedonia: { name: 'North Macedonia', base: 100, scheme: 'triadic', scenes: [
      { name: 'Skopje skyline', sun: [600, 96], draw(k) {
        const { p, rnd } = k, st = k.mix(p.a, p.pale, 0.5), d = k.dark(st, 0.25), roof = k.dark(p.b, 0.2), w = k.mix(p.far, p.pale, 0.78);
        massif(k, p.far, [[0, 360], [180, 310], [360, 350], [540, 270], [720, 310], [900, 230], [1080, 280], [1280, 220]], { shade: 0.16 }); k.city(k.mix(p.far, p.mid, 0.6), -10, 1290, 440, 560);
        // Kale Fortress along its hill.
        k.land(k.mix(p.mid, p.c, 0.25), [[0, 560], [200, 500], [380, 410], [560, 356], [760, 340], [900, 380], [1040, 480], [1280, 560]], true);
        const top = [[380, 392], [470, 356], [570, 326], [680, 310], [780, 310], [880, 342]]; form(k, st, [...top, ...top.map(([x, y]) => [x, y + 74]).reverse()], () => stones(k, 380, 310, 500, 150, 180)); top.slice(1).forEach(([x, y], i) => { const [u, v] = top[i]; for (let t = 0; t < 1; t += 0.16) k.rect(st, u + (x - u) * t, v + (y - v) * t - 10, 9, 13); });
        tower(k, st, 390, 330, 66, 478); tower(k, st, 556, 252, 70, 410); tower(k, st, 716, 218, 84, 398); tower(k, st, 880, 290, 70, 426); for (let i = 0; i < 24; i++) { const x = 350 + i * 25; k.disc(k.mix(p.mid, p.c, 0.3 + (i % 3) * 0.12), x, 412 + Math.abs(x - 690) * 0.2 + rnd(-6, 8), rnd(20, 32), rnd(16, 24)); }
        for (let i = 0; i < 90; i++) { const x = rnd(120, 1160), y = 440 + Math.abs(x - 660) * 0.22 + rnd(-24, 90); k.disc([k.dark(p.c, 0.45), k.dark(p.c, 0.6), k.mix(p.near, p.c, 0.3)][i % 3], x, y, rnd(16, 34), rnd(14, 28)); }
        minaret(k, w, k.mix(p.far, p.pale, 0.35), 1010, 600, 176, 24); k.rect(w, 1024, 440, 130, 160); cupola(k, w, k.mix(p.far, p.pale, 0.35), 1089, 442, 66, 26, { ry: 54, n: 7, tip: 'ball' }); arcs(k, pane(k, w), 1032, 1146, 4, 470, 14, 34);
        for (let x = -20; x < 1290; x += rnd(64, 94)) { const q = rnd(60, 84); house(k, x, 604, q, q * 0.72, k.mix(st, p.near, rnd(0, 0.3)), roof, { cols: 4, rows: 2, rh: 24 }); }
        k.rect(k.mix(p.near, p.pale, 0.35), 0, 632, 1280, 60); stones(k, 0, 638, 1280, 46, 100); grove(k, [k.dark(p.c, 0.5), k.dark(p.c, 0.62)], -10, 880, 640, 44, 74, 50); k.water(684);
        // The Stone Bridge: a long, gently humped row of round arches, tallest in the middle.
        const cx = 640, holes = []; let x = cx; const spans = [52, 47, 42, 36, 30, 25, 21]; for (let i = 0; i < 7; i++) { const r = spans[i]; if (i) x += spans[i - 1] + r + 22; for (const s of i ? [-1, 1] : [1]) holes.push([cx + s * (x - cx), 716, r, r * 1.12, 748]); }
        const deck = x => 616 + 36 * (Math.abs(x - cx) / 560) ** 1.5, edge = Array.from({ length: 41 }, (_, i) => [i * 32, deck(i * 32)]);
        k.rect(k.dark(p.water, 0.45), 60, 660, 1160, 40); bridge(k, k.light(st, 0.18), [...edge, [1280, 748], [0, 748]], holes, () => { stones(k, 0, 620, 1280, 126, 330, 0.12); for (const [x, y, r] of holes) { k.ring(k.light(st, 0.6), 9, x, y, r + 4.5, r * 1.12 + 4.5, Math.PI, 0); k.ring(k.alpha(p.ink, 0.35), 3, x, y, r + 1, r * 1.12 + 1, Math.PI, 0); } });
        for (let i = 0; i < holes.length; i++) { const [x, , r] = holes[i], u = x + (x < cx ? -1 : 1) * (r + 11); k.poly(st, [u - 13, 750], [u, 690], [u + 13, 750]); k.poly(d, [u, 690], [u + 13, 750], [u + 2, 750]); }
        k.line(k.light(st, 0.5), 9, ...edge.map(([x, y]) => [x, y - 2])); k.rect(st, 690, 572, 34, 46); k.rect(k.light(st, 0.4), 686, 566, 42, 8); arc(k, d, 707, 582, 16, 32); // the niche at mid-span
        for (const [x, t] of [[430, p.b], [456, p.a], [560, p.c], [810, p.b], [970, p.pale]]) person(k, t, x, deck(x) - 4, 38); for (const x of [240, 520, 850, 1100]) lamp(k, x, deck(x), 60);
        k.reflect(748, () => { k.rect(st, 0, 660, 1280, 88); for (const [x, , r] of holes) k.disc(p.ink, x, 748, r, r * 1.1); }, 0.2); if (k.lit) k.glow(p.glow, 716, 330, 260, 0.24);
      } },
      { name: 'Church at Kaneo, Lake Ohrid', sun: [900, 110], draw(k) {
        const { p, rnd } = k, st = k.mix(p.a, p.pale, 0.42), d = k.dark(st, 0.26), roof = k.mix(p.b, p.near, 0.15), hole = k.dark(st, 0.62), brick = k.mix(p.b, st, 0.35);
        massif(k, p.far, [[0, 400], [170, 350], [320, 380], [500, 330], [660, 370], [820, 320], [990, 360], [1140, 310], [1280, 350]], { shade: 0.16 }); k.land(k.mix(p.far, p.mid, 0.4), [[0, 440], [300, 420], [640, 446], [980, 410], [1280, 430]], true);
        k.wash(446, 800, k.mix(p.water, p.sky[3], 0.35), p.water, k.dark(p.water, 0.4)); for (let i = 0; i < 150; i++) { const y = 452 + 340 * rnd() ** 1.4; k.rect(k.alpha(i % 3 ? p.pale : p.a, 0.24), rnd(0, 1280), y, rnd(14, 40) * (1 + (y - 446) / 200), 2); }
        // The headland.
        cliff(k, k.mix(p.near, p.pale, 0.24), [[440, 742], [462, 650], [500, 610], [496, 560], [530, 520], [560, 496], [900, 488], [1000, 440], [1120, 400], [1280, 360], [1280, 740], [1000, 760], [700, 740]], { y0: 450, y1: 760 });
        k.poly(k.mix(p.mid, p.c, 0.3), [850, 540], [960, 440], [1080, 380], [1280, 320], [1280, 540]);
        for (let i = 0; i < 90; i++) { const x = rnd(890, 1290), y = rnd(350, 530); if (y > 560 - (x - 850) * 0.52) k.disc([k.dark(p.c, 0.4), k.dark(p.c, 0.55), k.mix(p.near, p.c, 0.35)][i % 3], x, y, rnd(18, 38), rnd(16, 32)); } for (const [x, y, h] of [[940, 508, 130], [990, 500, 170], [1050, 490, 150], [1180, 460, 170], [530, 528, 70]]) cypress(k, k.dark(p.c, 0.62), x, y, h);
        cliff(k, k.mix(p.near, p.pale, 0.24), [[500, 610], [496, 560], [534, 514], [900, 508], [1100, 516], [1280, 500], [1280, 752], [1000, 764], [700, 750], [440, 742], [462, 650]], { y0: 530, y1: 740, gap: 40 });
        // Saint John's: a small brick-banded cross of a church under a tall drum with a zigzag roof.
        at(k, 712, 506, 1.18, () => {
          const band = (x, y, w, h, n) => { for (let i = 0; i < n; i++) k.rect(k.alpha(brick, 0.75), x, y + (i + 0.5) * h / n, w, 3); };
          k.rect(st, -128, -112, 256, 112); k.rect(d, 70, -112, 58, 112); band(-128, -112, 256, 112, 8); k.poly(roof, [-138, -108], [-112, -132], [112, -132], [138, -108]); k.poly(k.dark(roof, 0.3), [80, -132], [112, -132], [138, -108], [84, -108]);
          k.poly(st, [-54, 0], [-54, -156], [0, -196], [54, -156], [54, 0]); band(-54, -150, 108, 150, 10); k.poly(d, [30, 0], [30, -174], [54, -156], [54, 0]); k.line(roof, 11, [-64, -150], [0, -198], [64, -150]);
          arc(k, brick, 0, -146, 58, 96); arc(k, st, 0, -138, 46, 88); arc(k, pane(k, st), 0, -126, 13, 40); for (const x of [-15, 15]) arc(k, hole, x, -116, 9, 30); arc(k, brick, 0, -54, 36, 54); arc(k, hole, 0, -48, 26, 48); for (const x of [-92, 92]) { arc(k, brick, x, -90, 32, 60); arc(k, pane(k, st), x, -82, 14, 42); }
          // Eight-sided drum: three sides show, each with its own little gable.
          k.rect(st, -44, -276, 88, 100); k.rect(d, 22, -276, 22, 100); band(-44, -276, 88, 100, 8); for (const [x, w] of [[-33, 18], [0, 40], [33, 18]]) { arc(k, brick, x, -266, w * 0.62, 66); arc(k, pane(k, st), x, -260, w * 0.32, 56); k.poly(st, [x - w / 2 - 2, -274], [x, -274 - w * 0.5 - 6], [x + w / 2 + 2, -274]); }
          k.poly(roof, [-52, -272], [-33, -290], [-22, -274], [0, -302], [22, -274], [33, -290], [52, -272], [0, -346]); k.poly(k.dark(roof, 0.3), [0, -346], [52, -272], [33, -290], [22, -274], [10, -288]); for (const x of [-22, 22]) k.line(k.alpha(p.ink, 0.25), 2, [0, -344], [x, -276]); cross(k, 0, -344, 34);
        });
        if (k.lit) k.glow(p.glow, 712, 390, 190, 0.32);
        k.rect(k.mix(p.near, p.pale, 0.42), 556, 500, 330, 12); for (let i = 0; i < 24; i++) k.disc([k.dark(p.c, 0.45), k.mix(p.b, p.near, 0.3), k.dark(p.c, 0.6)][i % 3], 520 + i * 17, 524 + rnd(-6, 40), rnd(12, 24), rnd(8, 16));
        k.reflect(746, () => { k.rect(st, 660, 640, 110, 106); k.rect(k.mix(p.near, p.pale, 0.2), 480, 700, 800, 46); }, 0.25); for (let i = 0; i < 26; i++) k.rect(k.alpha(p.pale, 0.55), rnd(440, 1280), 738 + rnd(-6, 20), rnd(16, 56), 3, 2);
        // A wooden lake boat with a striped awning.
        k.poly(p.ink, [180, 640], [408, 632], [372, 672], [216, 672]); k.line(p.b, 6, [186, 644], [402, 637]); for (const x of [226, 292, 358]) k.rect(p.ink, x, 592, 4, 48); for (let i = 0; i < 8; i++) k.rect(i % 2 ? p.pale : p.b, 216 + i * 19, 582, 19, 13); person(k, p.a, 262, 644, 42); person(k, p.c, 322, 642, 42); k.rect(k.alpha(p.pale, 0.4), 170, 676, 240, 3);
      } },
      { name: 'Matka Canyon', sun: [640, 100], draw(k) {
        const { p, rnd } = k, rock = k.mix(p.near, p.pale, 0.36), wt = k.mix(p.water, p.c, 0.3);
        massif(k, p.far, [[300, 420], [420, 300], [520, 340], [620, 250], [700, 300], [800, 230], [900, 330], [1000, 300]], { shade: 0.2 }); k.land(k.mix(p.far, p.mid, 0.5), [[340, 420], [520, 420], [640, 470], [760, 430], [960, 400]], true); k.rect(k.mix(p.far, p.mid, 0.6), 420, 470, 460, 130); k.wash(560, 800, k.mix(wt, p.sky[3], 0.3), wt, k.dark(wt, 0.4));
        // Walls of the gorge, nearer and higher on each side in turn.
        const green = (n, x0, x1, y0, y1, keep, lo, hi) => { for (let i = 0; i < n; i++) { const x = rnd(x0, x1), y = rnd(y0, y1); if (keep(x, y)) k.disc([k.dark(p.c, 0.35), k.dark(p.c, 0.5), k.dark(p.a, 0.55)][i % 3], x, y, rnd(lo, hi), rnd(lo, hi) * 0.75); } };
        cliff(k, k.mix(rock, p.far, 0.45), [[430, 590], [420, 330], [470, 300], [520, 370], [556, 400], [580, 480], [620, 530], [640, 590]], { y0: 300, y1: 590, gap: 36 }); cliff(k, k.mix(rock, p.far, 0.3), [[1080, 604], [1080, 150], [1000, 180], [930, 210], [880, 290], [820, 340], [780, 430], [730, 480], [700, 560], [672, 604]], { y0: 220, y1: 600, gap: 40 });
        green(50, 690, 1000, 320, 600, (x, y) => y > 900 - x * 0.62 + 90, 10, 22); green(26, 430, 620, 420, 590, (x, y) => y > x * 0.8 + 60, 8, 18);
        cliff(k, k.mix(rock, p.far, 0.1), [[0, 650], [0, 190], [130, 210], [230, 270], [300, 260], [370, 350], [400, 440], [452, 480], [476, 560], [520, 640]], { y0: 220, y1: 650 }); green(90, 0, 500, 300, 640, (x, y) => y > 330 + x * 0.5 && rnd() < 0.8, 12, 28);
        cliff(k, rock, [[1280, 690], [1280, 60], [1180, 80], [1120, 160], [1050, 190], [1010, 300], [960, 350], [930, 470], [880, 520], [850, 610], [800, 690]], { y0: 100, y1: 690 }); green(120, 830, 1290, 200, 690, (x, y) => y > 1190 - x * 0.72 && rnd() < 0.7, 14, 34);
        // A path cut into the cliff, and the small stone monastery church above the water.
        k.curve(k.light(rock, 0.45), 6, [1280, 560], [1120, 580], [980, 596], [866, 600]); for (let x = 880; x < 1280; x += 26) k.rect(p.ink, x, 592 - (x - 866) * 0.095 - 14, 2.5, 18);
        at(k, 792, 604, 0.86, () => { const s = k.mix(p.a, p.pale, 0.5), r = k.mix(p.b, p.near, 0.15); k.poly(k.mix(rock, p.near, 0.3), [-130, 30], [-110, -4], [110, -8], [190, 30]); k.rect(s, -80, -76, 160, 76); k.rect(k.dark(s, 0.25), 40, -76, 40, 76); for (let v = -66; v < 0; v += 13) k.rect(k.alpha(p.b, 0.35), -80, v, 160, 3); k.poly(r, [-90, -74], [-66, -98], [66, -98], [90, -74]); arcs(k, pane(k, s), -70, 70, 3, -58, 14, 36); k.rect(s, -30, -150, 60, 56); k.rect(k.dark(s, 0.25), 12, -150, 18, 56); arcs(k, pane(k, s), -26, 26, 3, -142, 9, 36); k.poly(r, [-38, -148], [0, -184], [38, -148]); cross(k, 0, -182, 24); });
        k.reflect(640, () => { k.poly(rock, [800, 640], [930, 470], [1050, 190], [1280, 60], [1280, 640]); k.poly(rock, [0, 640], [0, 190], [300, 260], [476, 560], [520, 640]); }, 0.2);
        for (let i = 0; i < 120; i++) { const y = 610 + 185 * rnd() ** 1.3; k.rect(k.alpha(i % 4 ? p.pale : p.a, 0.28), rnd(0, 1280), y, rnd(10, 30) * (1 + (y - 600) / 90), 2); }
        cliff(k, k.dark(rock, 0.2), [[0, 640], [120, 650], [240, 700], [300, 760], [330, 800], [0, 800]], { y0: 660, gap: 40 }); k.pines(k.dark(p.c, 0.68), -10, 170, 780, 130, 240, 48); cliff(k, k.dark(rock, 0.2), [[1280, 670], [1150, 690], [1040, 740], [990, 800], [1280, 800]], { y0: 690, gap: 40 }); k.pines(k.dark(p.c, 0.68), 1130, 1290, 790, 120, 230, 48);
        for (const [x, y, s, t] of [[600, 712, 1.5, p.b], [440, 670, 0.9, p.a], [720, 652, 0.65, p.b]]) at(k, x, y, s, () => { k.blob(t, [-78, -8], [-40, 12], [40, 12], [78, -8], [0, 1], [-78, -8]); k.line(k.alpha(p.pale, 0.6), 2, [-60, -2], [60, -2]); k.rect(p.ink, -10, -32, 20, 34, 8); k.disc(k.light(p.a, 0.4), 0, -40, 8); k.line(p.pale, 3.5, [-46, -34], [46, -8]); k.rect(k.alpha(p.pale, 0.45), -90, 13, 180, 2.5, 1); });
        birds(k, p.ink, [560, 250, 13], [596, 230, 10], [530, 226, 9]);
      } },
    ] },
  });
}
