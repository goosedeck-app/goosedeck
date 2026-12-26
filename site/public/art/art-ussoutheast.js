(() => {
  // --- Shared pieces -----------------------------------------------------
  // Draws in its own coordinates: (0, 0) lands on (x, y), `s` sizes it, `flip` turns it around.
  const at = (k, x, y, s, draw, flip) => { k.c.save(); k.c.translate(x, y); k.c.scale(flip ? -s : s, s); draw(); k.c.restore(); };
  const inside = (k, pts, draw) => { k.c.save(); k.c.beginPath(); pts.forEach(q => k.c.lineTo(...q)); k.c.closePath(); k.c.clip(); draw(); k.c.restore(); };
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const columns = (k, color, x0, x1, top, base, n, w) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0 - w) * i / (n - 1); k.rect(color, x, top, w, base - top); k.rect(k.dark(color, 0.3), x + w * 0.65, top, w * 0.35, base - top); } };
  const grass = (k, color, x0, x1, y, low, high, step = 9) => { for (let x = x0; x < x1; x += k.rnd(step * 0.5, step * 1.5)) { const h = k.rnd(low, high), b = y(x); k.curve(color, 2.4, [x, b + 6], [x + h * 0.06, b - h * 0.6], [x + h * k.rnd(0.05, 0.4), b - h]); } };
  const woods = (k, colors, x0, x1, y, r0, r1, n) => { for (let i = 0; i < n; i++) { const x = k.rnd(x0, x1), r = k.rnd(r0, r1); k.disc(colors[i % colors.length], x, y(x) + k.rnd(-r * 0.5, r), r, r * 0.9); } };
  // A wooded slope seen from across a valley: rounded crowns in rows, darker toward the bottom, a few turned bright.
  const forest = (k, main, bright, x0, x1, top, y1) => {
    for (let row = 0, y = -4; y < y1; row++, y += 25) for (let x = x0 + (row % 2) * 19; x < x1; x += 38) {
      const u = x + k.rnd(-15, 15), v = top(x) + y + k.rnd(-10, 10), q = k.rnd(20, 38); if (v > y1) continue;
      const z = k.dark(k.rnd() < 0.16 ? bright[Math.floor(k.rnd(0, bright.length))] : k.mix(main, k.p.near, k.rnd(0.3, 0.7)), Math.min(0.55, row * 0.026));
      k.disc(k.dark(z, 0.13), u, v, q, q * 0.9); k.disc(z, u - q * 0.14, v - q * 0.16, q * 0.78, q * 0.62);
    }
  };
  // A domed capitol: `y` is where the drum meets the roof.
  const capitol = (k, x, y, s, wall, gold) => at(k, x, y, s, () => {
    const shade = k.dark(wall, 0.35), deep = k.dark(gold, 0.35);
    k.rect(wall, -78, -30, 156, 32); k.rect(shade, 30, -30, 48, 32);
    k.rect(shade, -58, -98, 116, 70); columns(k, wall, -60, 60, -96, -30, 9, 8); k.rect(wall, -66, -104, 132, 10);
    k.rect(wall, -52, -126, 104, 24); k.rect(shade, 20, -126, 32, 24);
    k.dome(gold, 0, -124, 54, 84);
    k.c.save(); k.c.beginPath(); k.c.ellipse(0, -124, 54, 84, 0, Math.PI, 0); k.c.clip(); k.c.fillStyle = deep; k.c.beginPath(); k.c.ellipse(44, -124, 34, 96, 0, 0, 7); k.c.fill(); k.c.restore();
    for (const r of [36, 14]) k.ring(k.alpha(k.p.pale, 0.55), 2, 0, -124, r, 84, Math.PI, 0);
    k.rect(wall, -13, -236, 26, 32); k.rect(shade, 4, -236, 9, 32); k.dome(gold, 0, -235, 15, 17); k.rect(gold, -2, -276, 4, 28);
    if (k.lit) { k.glow(k.p.glow, 0, -150, 110, 0.3); for (let i = 0; i < 8; i++) k.rect(k.alpha(k.p.glow, 0.7), -49 + i * 13.3, -84, 4, 40); }
  });
  const horse = (k, x, y, s, color, patch, flip) => at(k, x, y, s, () => {
    const d = k.dark(color, 0.45);
    k.poly(d, [-34, -66], [-22, -66], [-24, -34], [-18, -2], [-29, -2], [-33, -34]); k.poly(d, [32, -66], [50, -62], [40, -34], [30, -2], [19, -2], [28, -36]);
    k.blob(d, [54, -96], [72, -88], [76, -52], [68, -24], [62, -46], [58, -76], [54, -90], [54, -96]);
    k.blob(color, [-52, -144], [-58, -150], [-61, -143], [-70, -137], [-86, -117], [-93, -108], [-89, -101], [-80, -101], [-68, -110], [-58, -108], [-54, -94], [-50, -80], [-45, -62], [-46, -34], [-46, -9], [-51, 0], [-36, 0], [-36, -10], [-35, -34], [-29, -57], [0, -51], [28, -59], [37, -46], [42, -32], [40, -8], [36, 0], [51, 0], [50, -10], [53, -34], [55, -52], [62, -74], [59, -92], [44, -101], [18, -97], [-14, -100], [-28, -112], [-40, -132], [-52, -144]);
    if (patch) { k.blob(patch, [-20, -99], [-32, -84], [-24, -66], [-6, -58], [4, -72], [2, -90], [-10, -99], [-20, -99]); k.blob(patch, [36, -99], [24, -84], [34, -68], [50, -64], [60, -80], [54, -96], [44, -101], [36, -99]); }
    k.blob(d, [-55, -148], [-42, -136], [-26, -114], [-14, -101], [-22, -92], [-34, -102], [-46, -118], [-54, -136], [-55, -148]); k.disc(k.p.ink, -70, -127, 2.2);
  }, flip);
  // A live oak limb with hanging moss.
  const limb = (k, color, w, pts, moss) => { for (let i = 0; i < 3; i++) k.curve(color, w * (1 - i * 0.28), ...pts.slice(0, pts.length - 2 + i)); if (moss) for (const [x, y] of pts.slice(1)) for (let j = 0; j < 4; j++) { const u = x + k.rnd(-34, 34), h = k.rnd(24, 74); k.curve(moss, 3.5, [u, y], [u + 5, y + h * 0.5], [u - 2, y + h]); } };
  const gull = (k, color, x, y, s) => k.curve(color, 3, [x - s, y - s * 0.3], [x - s * 0.5, y - s * 0.6], [x, y], [x + s * 0.5, y - s * 0.6], [x + s, y - s * 0.3]);
  const sail = (k, color, x, y, s) => { k.poly(color, [x - 4 * s, y - 14 * s], [x + 4 * s, y - 130 * s], [x + 62 * s, y - 16 * s]); k.poly(k.dark(color, 0.25), [x - 10 * s, y - 14 * s], [x - 2 * s, y - 108 * s], [x - 62 * s, y - 12 * s]); k.line(k.p.ink, 3 * s, [x, y], [x + 2 * s, y - 136 * s]); k.poly(k.p.ink, [x - 76 * s, y - 9 * s], [x + 66 * s, y - 9 * s], [x + 50 * s, y + 10 * s], [x - 50 * s, y + 10 * s]); };
  // A long steel truss between two points on the level.
  const truss = (k, color, x0, x1, top, base, n, w = 4) => { const d = (x1 - x0) / n; k.line(color, w * 1.4, [x0, base], [x1, base]); k.line(color, w * 1.2, [x0 + d, top], [x1 - d, top]); k.line(color, w, [x0, base], [x0 + d, top]); k.line(color, w, [x1, base], [x1 - d, top]); for (let i = 1; i < n; i++) { const x = x0 + d * i; k.line(color, w * 0.7, [x, top], [x, base]); if (i < n - 1) k.line(color, w * 0.6, i < n / 2 ? [x, top] : [x, base], i < n / 2 ? [x + d, base] : [x + d, top]); } };

  art.add('usa', {
    maryland: { name: 'Maryland', base: 230, scheme: 'complementary', scenes: [
      { name: 'Baltimore skyline', sun: [640, 90], draw(k) {
        const { p } = k, y = 650;
        k.city(p.far, -10, 1290, 400, 560, { base: y }); k.city(p.mid, -10, 1290, 380, 560, { base: y, gap: [845, 1290] });
        // The old clock tower with its battlements.
        const s = p.b; k.building(k.dark(s, 0.15), 296, 372, 48, y, 0.2); k.rect(s, 288, 358, 64, 24); for (let i = 0; i < 5; i++) k.rect(s, 288 + i * 13.5, 346, 9, 14); k.disc(p.pale, 320, 412, 17); k.line(p.ink, 2.5, [320, 401], [320, 412], [328, 416]);
        // The art deco tower with its gilded roof, and the five-sided trade center.
        k.building(p.c, 862, 250, 86, y); k.building(p.c, 876, 180, 58, 252); k.poly(p.a, [874, 181], [886, 128], [924, 128], [936, 181]); k.rect(p.a, 902, 92, 6, 38);
        k.rect(k.light(p.mid, 0.45), 972, 230, 46, y - 230); k.rect(k.light(p.mid, 0.2), 1018, 230, 40, y - 230); for (let v = 246; v < y - 20; v += 16) k.rect(k.alpha(p.ink, 0.35), 972, v, 86, 6);
        // The aquarium's glass pyramids.
        k.rect(p.near, 1070, 560, 220, 90); k.poly(p.a, [1066, 562], [1150, 440], [1190, 562]); k.poly(k.dark(p.a, 0.3), [1150, 440], [1190, 562], [1226, 562]); k.poly(p.b, [1196, 562], [1262, 470], [1330, 562]); for (const t of [0.35, 0.68]) k.line(p.pale, 2, [1150 - 84 * t, 440 + 122 * t], [1150 + 76 * t, 440 + 122 * t]);
        k.water(y);
        // The tall ship.
        const rope = k.alpha(p.pale, 0.55), mast = p.pale;
        for (const [x, top, w] of [[590, 200, 0.85], [692, 158, 1], [786, 222, 0.75]]) {
          for (const e of [-1, 1]) { k.line(rope, 1.6, [x, top + 60], [x + e * 46, y - 10]); k.line(rope, 1.6, [x, top + 180], [x + e * 34, y - 10]); }
          k.line(mast, 7, [x, y - 10], [x, top + 130]); k.line(mast, 4, [x, top + 130], [x, top]);
          [[70, 30], [150, 44], [250, 56]].forEach(([d, h]) => { k.line(mast, 4, [x - h * w, top + d], [x + h * w, top + d]); k.rect(p.a, x - h * w * 0.9, top + d + 2, h * w * 1.8, 9, 4); });
        }
        k.line(rope, 1.8, [590, 200], [692, 330], [692, 158], [786, 330], [786, 222], [858, 620]); k.line(rope, 1.8, [590, 205], [462, 596]); k.line(mast, 6, [540, 622], [456, 594]);
        k.poly(p.ink, [512, 612], [870, 606], [856, 690], [836, 704], [560, 704], [534, 680]); k.poly(p.pale, [523, 634], [866, 629], [862, 652], [530, 656]); for (let x = 546; x < 850; x += 25) k.rect(p.ink, x, 638, 11, 11);
        k.reflect(704, () => { k.rect(p.ink, 556, 620, 284, 84); }, 0.35);
      } },
      { name: 'Chesapeake Bay lighthouse', sun: [800, 90], draw(k) {
        const { p, rnd } = k, x = 680, y = 470;
        k.land(p.far, [[0, 440], [240, 424], [560, 446], [900, 428], [1280, 442]], true); k.water(y);
        // Iron legs, then a six-sided cottage with the light on its roof.
        const iron = p.c, w = p.pale, sh = k.dark(p.pale, 0.3);
        for (const [a, b] of [[-88, -112], [-34, -42], [34, 42], [88, 112]]) k.line(iron, 9, [x + a, 376], [x + b, 612]);
        for (const [a, b] of [[-98, -40], [-40, 40], [40, 98]]) { k.line(iron, 3.5, [x + a, 400], [x + b, 540]); k.line(iron, 3.5, [x + b, 400], [x + a, 540]); }
        k.line(iron, 5, [x - 104, 540], [x + 104, 540]);
        k.rect(k.dark(iron, 0.2), x - 128, 366, 256, 13); k.line(w, 3, [x - 126, 340], [x + 126, 340]); 
        k.poly(w, [x - 92, 262], [x + 42, 262], [x + 42, 366], [x - 92, 366]); k.poly(sh, [x + 42, 262], [x + 92, 262], [x + 92, 366], [x + 42, 366]); k.poly(k.dark(w, 0.14), [x - 92, 262], [x - 44, 262], [x - 44, 366], [x - 92, 366]);
        for (const u of [-76, -26, 8, 58]) { k.rect(k.lit ? p.glow : p.near, x + u, 286, 20, 38); k.line(w, 2, [x + u, 305], [x + u + 20, 305]); }
        for (let u = -126; u <= 126; u += 18) k.line(w, 2.5, [x + u, 340], [x + u, 366]);
        k.poly(p.b, [x - 116, 266], [x - 34, 172], [x + 34, 172], [x + 116, 266]); k.poly(k.dark(p.b, 0.3), [x + 48, 266], [x + 16, 172], [x + 34, 172], [x + 116, 266]);
        k.poly(w, [x - 24, 252], [x - 24, 216], [x, 194], [x + 24, 216], [x + 24, 252]); k.rect(k.lit ? p.glow : p.near, x - 9, 218, 18, 26);
        k.rect(w, x - 25, 142, 50, 32); k.rect(sh, x + 8, 142, 17, 32); k.rect(p.b, x - 34, 136, 68, 7); k.rect(k.lit ? p.glow : p.a, x - 18, 106, 36, 30); for (const u of [-18, -6, 6, 18]) k.line(p.ink, 2.5, [x + u, 106], [x + u, 136]); k.poly(p.b, [x - 25, 107], [x, 76], [x + 25, 107]); k.disc(p.b, x, 72, 5);
        if (k.lit) k.glow(p.glow, x, 120, 150, 0.6);
        for (let i = 0; i < 26; i++) k.disc(k.mix(p.near, p.ink, rnd(0, 0.6)), x + rnd(-150, 150), 622 + rnd(-12, 12), rnd(14, 30), rnd(9, 17));
        sail(k, p.a, 250, 610, 1.15); sail(k, p.pale, 1080, 512, 0.6); 
        for (const q of [[930, 210, 17], [985, 178, 13], [1050, 226, 15]]) gull(k, p.pale, ...q);
        k.curve(k.alpha(p.pale, 0.4), 3, [120, 640], [260, 630], [400, 642]);
      } },
      { name: 'Assateague wild horses', sun: [590, 100], draw(k) {
        const { p } = k;
        k.water(352); for (const [y, a] of [[398, 0.5], [436, 0.7], [468, 0.95]]) k.curve(k.alpha(p.pale, a), 7, ...range(12, i => [i * 120 - 20, y + (i % 2 ? 9 : -5)]));
        const sand = k.mix(p.pale, p.a, 0.45);
        k.land(k.dark(sand, 0.12), [[0, 470], [300, 486], [640, 476], [960, 492], [1280, 468]], true);
        horse(k, 1090, 520, 1.15, p.b, null, true); horse(k, 300, 540, 0.95, p.c, p.pale);
        k.land(sand, [[0, 600], [220, 566], [460, 540], [740, 498], [1000, 540], [1280, 600]], true);
        horse(k, 730, 518, 2.15, p.b, p.pale);
        k.land(k.dark(sand, 0.3), [[0, 660], [300, 690], [620, 640], [940, 700], [1280, 640]], true);
        grass(k, k.dark(p.c, 0.25), 0, 330, x => 690 - x * 0.02, 50, 120); grass(k, k.dark(p.c, 0.25), 930, 1280, x => 700 - (x - 930) * 0.12, 60, 140); grass(k, p.near, 0, 1280, x => 806, 26, 86, 13);
      } },
    ] },

    virginia: { name: 'Virginia', base: 300, scheme: 'analogous', scenes: [
      { name: 'Richmond skyline', sun: [800, 90], draw(k) {
        const { p, rnd } = k, y = 600;
        k.city(p.far, -10, 1290, 370, 500, { base: y }); k.city(p.mid, -10, 1290, 360, 520, { base: y, gap: [730, 850] });
        // The ribbed Federal Reserve tower on its narrow foot.
        const f = p.c; k.rect(f, 742, 150, 96, 350); k.rect(k.dark(f, 0.25), 806, 150, 32, 350); for (let x = 747; x < 836; x += 9) k.rect(k.alpha(p.pale, 0.6), x, 158, 3, 334); k.poly(k.dark(f, 0.3), [742, 500], [838, 500], [818, 540], [818, y], [762, y], [762, 540]);
        k.building(k.light(p.mid, 0.25), 900, 220, 92, y); k.building(k.light(p.mid, 0.1), 1050, 280, 80, y);
        // The old railway station with its clock tower.
        const w = p.pale, b = p.a, r = p.b;
        k.poly(r, [664, 452], [700, 352], [930, 352], [966, 452]); k.poly(k.dark(r, 0.3), [890, 452], [890, 352], [930, 352], [966, 452]); for (const x of [730, 800, 870]) { k.poly(w, [x - 17, 430], [x - 17, 398], [x, 376], [x + 17, 398], [x + 17, 430]); k.rect(k.lit ? p.glow : p.near, x - 7, 402, 14, 22); }
        k.rect(b, 672, 450, 286, 150); k.rect(w, 666, 446, 298, 9); for (let x = 690; x < 940; x += 42) { k.rect(k.lit ? p.glow : p.near, x, 496, 24, 60); k.dome(k.lit ? p.glow : p.near, x + 12, 497, 12); }
        k.rect(b, 606, 214, 66, 386); k.rect(k.dark(b, 0.3), 650, 214, 22, 386); k.rect(w, 598, 262, 82, 9); k.rect(w, 598, 208, 82, 10); k.rect(w, 602, 330, 74, 6);
        k.poly(r, [598, 209], [630, 104], [648, 104], [680, 209]); k.poly(k.dark(r, 0.3), [656, 209], [643, 104], [648, 104], [680, 209]); k.rect(w, 637, 74, 4, 32);
        k.disc(w, 639, 239, 19); k.line(p.ink, 3, [639, 226], [639, 239], [648, 243]); for (const v of [286, 346]) for (const x of [616, 640]) k.rect(k.lit ? p.glow : p.near, x, v, 12, 32);
        // The James River over its rocks.
        k.rect(k.dark(p.near, 0.2), 0, 600, 1280, 30); woods(k, [p.near, k.dark(p.near, 0.2)], 0, 1280, () => 606, 14, 26, 90); k.water(624);
        for (let i = 0; i < 34; i++) { const v = rnd(650, 790), t = (v - 640) / 150, x = rnd(0, 1280), q = 22 + 60 * t; k.disc(k.alpha(p.pale, 0.65), x + 4, v + q * 0.2, q * 1.25, q * 0.2); k.dome(p.near, x, v + q * 0.2, q, q * 0.5); k.dome(k.light(p.near, 0.2), x - q * 0.15, v + q * 0.02, q * 0.65, q * 0.26); }
      } },
      { name: 'Monticello', sun: [820, 90], draw(k) {
        const { p, rnd } = k, x = 670, y = 430, w = p.pale, b = p.b, s = k.dark(p.pale, 0.28);
        k.land(p.far, [[0, 380], [240, 330], [480, 372], [800, 320], [1050, 366], [1280, 320]], true);
        woods(k, [p.mid, k.dark(p.mid, 0.15)], 0, 1280, () => 412, 34, 62, 60);
        k.land(k.mix(p.near, p.c, 0.35), [[0, 452], [400, 424], [900, 424], [1280, 452]], true);
        // Wings, dome, then the columned porch in front.
        k.rect(b, x - 178, 292, 356, y - 292); k.rect(k.dark(b, 0.3), x + 110, 292, 68, y - 292); k.rect(w, x - 186, 280, 372, 14); for (let u = -180; u < 180; u += 11) k.rect(w, x + u, 262, 4, 20); k.rect(w, x - 186, 257, 372, 6);
        for (const u of [-156, -112, 88, 134]) { k.rect(w, x + u - 4, 316, 30, 76); k.rect(k.lit ? p.glow : p.near, x + u, 320, 22, 68); k.line(w, 2, [x + u, 354], [x + u + 22, 354]); }
        k.rect(w, x - 76, 194, 152, 68); k.rect(s, x + 34, 194, 42, 68); for (const u of [-52, 52]) k.disc(k.lit ? p.glow : p.near, x + u, 222, 12);
        k.rect(w, x - 84, 186, 168, 10); k.rect(w, x - 74, 172, 148, 15); k.dome(w, x, 174, 70, 62); k.c.save(); k.c.beginPath(); k.c.ellipse(x, 174, 70, 62, 0, Math.PI, 0); k.c.clip(); k.disc(s, x + 58, 170, 40, 74); k.c.restore(); k.ring(s, 2, x, 174, 32, 62, Math.PI, 0); k.disc(s, x, 112, 14, 6);
        k.rect(k.dark(b, 0.35), x - 78, 296, 156, y - 296); k.rect(k.lit ? p.glow : p.near, x - 15, 332, 30, 90); columns(k, w, x - 80, x + 80, 294, 424, 4, 17);
        k.rect(w, x - 92, 280, 184, 16); k.poly(w, [x - 98, 281], [x, 226], [x + 98, 281]); k.poly(s, [x - 66, 276], [x, 238], [x + 66, 276]); for (let i = 0; i < 4; i++) k.rect(i % 2 ? s : w, x - 90 - i * 8, 422 + i * 6, 180 + i * 16, 7);
        if (k.lit) k.glow(p.glow, x, 350, 170, 0.35);
        k.tree(k.dark(p.c, 0.35), 150, 520, 200); k.tree(k.dark(p.c, 0.25), 1010, 470, 200); k.tree(k.dark(p.c, 0.4), 1180, 520, 270);
        // The fish pond and the flower walk.
        k.disc(k.light(p.near, 0.35), x, 568, 260, 50); k.disc(p.water, x, 566, 246, 43); k.c.save(); k.c.beginPath(); k.c.ellipse(x, 566, 246, 43, 0, 0, 7); k.c.clip(); k.c.globalAlpha = 0.45; k.rect(w, x - 84, 520, 168, 34); k.disc(w, x, 556, 66, 42); k.c.restore();
        k.land(k.dark(p.near, 0.2), [[0, 660], [320, 640], [900, 640], [1280, 660]], true);
        for (let v = 668; v < 830; v += 26) for (let u = rnd(-20, 10); u < 1290; u += rnd(20, 34)) { const q = 6 + (v - 660) / 13; k.line(p.c, 3, [u, v], [u, v + q * 2]); k.blob([p.a, p.b, p.pale][Math.floor(rnd(0, 3))], [u - q * 0.7, v - q], [u - q * 0.8, v + q * 0.6], [u, v + q], [u + q * 0.8, v + q * 0.6], [u + q * 0.7, v - q], [u, v - q * 0.3], [u - q * 0.7, v - q]); }
      } },
      { name: 'Natural Bridge', sun: [700, 270], draw(k) {
        const { p, c, rnd } = k, rock = k.mix(p.a, p.b, 0.45);
        k.land(p.far, [[0, 420], [260, 360], [560, 410], [760, 380], [1000, 410], [1280, 380]], true); k.pines(p.mid, 0, 1280, 520, 60, 120, 24);
        const outer = [[-10, 480], [150, 440], [300, 372], [420, 330], [520, 250], [556, 120], [610, 82], [760, 66], [900, 78], [1050, 52], [1290, 60], [1290, 810], [-10, 810]];
        const hole = [[560, 720], [592, 560], [584, 420], [604, 290], [640, 214], [700, 178], [762, 186], [812, 236], [838, 330], [832, 470], [856, 600], [880, 720]];
        const cut = () => { c.beginPath(); for (const s of [outer, hole]) { s.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); } };
        cut(); c.fillStyle = rock; c.fill('evenodd');
        c.save(); cut(); c.clip('evenodd');
        for (let i = 0; i < 19; i++) { const y = 90 + i * 38; k.curve(k.alpha(i % 3 ? k.dark(rock, 0.5) : p.pale, i % 3 ? 0.4 : 0.35), rnd(3, 11), ...range(14, j => [j * 100 - 10, y + rnd(-10, 10) - (j > 5 ? 10 : 0)])); }
        for (let i = 0; i < 46; i++) { const x = rnd(-10, 1290), y = rnd(120, 700); k.poly(k.alpha(k.dark(rock, 0.6), 0.3), [x, y], [x + rnd(14, 34), y + 8], [x + rnd(4, 26), y + rnd(50, 130)]); }
        k.poly(k.alpha(p.ink, 0.45), [838, 330], [812, 236], [762, 186], [700, 178], [790, 160], [866, 230], [896, 340], [890, 480], [930, 720], [880, 720], [856, 600], [832, 470]); k.poly(k.alpha(p.pale, 0.3), [560, 720], [592, 560], [584, 420], [604, 290], [640, 214], [612, 222], [574, 300], [556, 430], [562, 560], [524, 720]);
        c.restore();
        woods(k, [p.c, k.dark(p.c, 0.25), k.dark(p.c, 0.4)], 560, 1290, () => 66, 15, 30, 64); woods(k, [k.dark(p.c, 0.3), k.dark(p.c, 0.45)], -10, 500, x => 480 - x * 0.35 + (x < 200 ? -20 : 10), 18, 34, 60);
        k.land(p.near, [[0, 690], [300, 660], [620, 640], [860, 646], [1280, 680]], true); k.blob(p.water, [690, 640], [650, 670], [700, 700], [560, 740], [420, 810], [980, 810], [860, 740], [800, 700], [780, 660], [740, 640], [690, 640]);
        for (let i = 0; i < 16; i++) k.rect(k.alpha(p.pale, 0.5), rnd(620, 780), rnd(664, 796), rnd(18, 60), 2.4);
        k.pines(p.ink, -10, 330, 806, 120, 250, 60); k.pines(p.ink, 1030, 1290, 806, 130, 260, 60);
      } },
    ] },

    westvirginia: { name: 'West Virginia', base: 190, scheme: 'complementary', scenes: [
      { name: 'Charleston skyline', sun: [800, 100], draw(k) {
        const { p } = k, x = 680, y = 590;
        k.land(p.far, [[0, 370], [200, 316], [430, 356], [700, 290], [940, 340], [1280, 280]], true); k.city(p.mid, 880, 1290, 380, 480, { base: y }); k.city(p.mid, -10, 380, 420, 520, { base: y });
        k.land(p.mid, [[0, 500], [240, 440], [520, 470], [860, 440], [1280, 490]], true);
        capitol(k, x, 372, 1.12, p.pale, p.a);
        // The long limestone front and its porch.
        const w = p.pale, s = k.dark(w, 0.3);
        k.rect(w, x - 270, 408, 540, y - 408); k.rect(s, x + 180, 408, 90, y - 408); k.rect(w, x - 278, 398, 556, 13); for (let u = -252; u < 250; u += 30) if (Math.abs(u + 8) > 100) for (const v of [432, 492]) k.rect(k.lit ? k.alpha(p.glow, 0.8) : p.mid, x + u, v, 15, 40);
        k.rect(s, x - 100, 412, 200, y - 412); columns(k, w, x - 104, x + 104, 414, 572, 8, 14); k.rect(w, x - 112, 398, 224, 18); k.poly(w, [x - 120, 400], [x, 350], [x + 120, 400]); k.poly(s, [x - 84, 394], [x, 360], [x + 84, 394]);
        for (let i = 0; i < 5; i++) k.rect(i % 2 ? s : w, x - 112 - i * 12, 568 + i * 8, 224 + i * 24, 9);
        k.land(k.dark(p.c, 0.45), [[0, 606], [400, 602], [900, 602], [1280, 608]]); woods(k, [k.dark(p.b, 0.15), k.dark(p.a, 0.3), k.dark(p.c, 0.3)], -10, 430, () => 580, 22, 38, 34); woods(k, [k.dark(p.b, 0.15), k.dark(p.a, 0.3), k.dark(p.c, 0.3)], 930, 1290, () => 580, 22, 38, 34);
        k.rect(k.light(p.near, 0.25), 0, 634, 1280, 12); k.water(646);
        k.reflect(646, () => { k.rect(w, x - 270, 500, 540, 130); k.dome(p.a, x, 545, 60, 40); }, 0.3);
        k.poly(p.ink, [170, 716], [470, 716], [450, 744], [190, 744]); k.rect(p.b, 210, 690, 90, 27); k.rect(p.pale, 222, 668, 60, 24); k.rect(p.a, 236, 640, 14, 30); for (let u = 312; u < 450; u += 34) k.dome(p.near, u + 14, 717, 17, 15); // a coal barge's towboat
      } },
      { name: 'New River Gorge Bridge', sun: [650, 105], draw(k) {
        const { p, rnd } = k, deck = 232, red = p.a;
        k.land(p.far, [[0, 330], [240, 300], [500, 330], [780, 296], [1040, 330], [1280, 290]], true);
        k.land(p.mid, [[0, 420], [300, 380], [640, 440], [840, 545], [900, 545], [1100, 440], [1280, 380]], true);
        // One great steel arch, wall to wall.
        const lo = x => 560 - 296 * (1 - ((x - 900) / 370) ** 2), hi = x => 512 - 268 * (1 - ((x - 900) / 370) ** 2);
        const xs = range(27, i => 530 + i * 28.46);
        for (const x of range(11, i => 552 + i * 70)) k.line(k.dark(red, 0.15), 8, [x, deck], [x, Math.max(deck, hi(x))]);
        k.curve(red, 11, ...xs.map(x => [x, lo(x)])); k.curve(red, 9, ...xs.map(x => [x, hi(x)])); xs.forEach((x, i) => { k.line(red, 4, [x, lo(x)], [x, hi(x)]); if (i < 26) k.line(red, 3.5, i < 13 ? [x, lo(x)] : [x, hi(x)], i < 13 ? [xs[i + 1], hi(xs[i + 1])] : [xs[i + 1], lo(xs[i + 1])]); });
        k.rect(k.light(red, 0.35), 470, deck - 14, 820, 9); k.rect(k.dark(red, 0.2), 470, deck - 5, 820, 13);
        for (const [x, z] of [[620, p.pale], [760, p.b], [1010, p.pale]]) { k.rect(z, x, deck - 27, 34, 13, 3); k.rect(z, x + 7, deck - 36, 18, 11, 3); }
        // The gorge walls close in on both sides.
        k.poly(k.light(p.water, 0.12), [862, 545], [880, 545], [886, 580], [930, 640], [1000, 720], [1060, 810], [640, 810], [760, 690], [850, 620], [866, 580]); for (let i = 0; i < 38; i++) { const v = rnd(590, 796), t = (v - 560) / 240; k.rect(k.alpha(p.pale, 0.7), 850 - 150 * t + rnd(0, 250 * t), v, rnd(14, 56) * t + 6, 4, 2); }
        const wall = x => x < 440 ? 350 - x * 0.02 : x < 500 ? 341 - (x - 440) * 1.6 : 245 + (x - 500) * 1.95, side = x => 760 - (x - 960) * 1.15;
        k.land(k.dark(p.near, 0.3), range(41, i => [i * 20 - 10, wall(i * 20 - 10)])); k.land(k.dark(p.near, 0.3), range(18, i => [960 + i * 20, side(960 + i * 20)]));
        forest(k, p.b, [p.a, p.c], -10, 780, wall, 830); forest(k, p.b, [p.a, p.c], 975, 1310, side, 830);
        k.rect(k.light(p.near, 0.4), 478, deck - 6, 62, 40);
        
        k.rect(p.a, 770, 716, 104, 24, 12); for (const x of [790, 814, 838, 860]) { k.rect(p.b, x - 7, 700, 14, 20, 5); k.disc(p.pale, x, 694, 7); }
      } },
      { name: 'Seneca Rocks', sun: [585, 86], draw(k) {
        const { p, rnd } = k, r = p.a;
        k.land(p.far, [[0, 380], [260, 320], [520, 350], [860, 300], [1280, 330]], true);
        k.land(p.mid, [[0, 520], [200, 460], [420, 390], [560, 340], [900, 330], [1080, 420], [1280, 480]], true);
        // Two blades of stone with a notch between them.
        const fin = [[572, 470], [584, 300], [604, 262], [612, 190], [634, 158], [642, 112], [662, 86], [676, 104], [688, 98], [704, 132], [716, 182], [728, 196], [738, 160], [756, 116], [772, 92], [786, 100], [798, 74], [818, 104], [836, 150], [860, 176], [880, 238], [912, 268], [936, 330], [968, 470]];
        k.poly(r, ...fin);
        inside(k, fin, () => { for (let i = 0; i < 30; i++) { const x = 580 + i * 13, t = rnd(90, 260); k.poly(k.alpha(i % 3 ? k.dark(r, 0.6) : p.pale, i % 3 ? 0.5 : 0.45), [x, t], [x + rnd(5, 13), t + 40], [x + rnd(6, 22), 480], [x - 3, 480]); } k.poly(k.alpha(p.ink, 0.4), [716, 182], [704, 132], [688, 98], [694, 230], [672, 480], [740, 480], [728, 196]); k.poly(k.alpha(p.ink, 0.35), [818, 104], [968, 470], [860, 470], [836, 260]); });
        const fall = [p.b, k.dark(p.b, 0.25), p.c, k.dark(p.a, 0.25), k.dark(p.c, 0.3)];
        woods(k, fall, -10, 1290, x => 500 - 96 * Math.exp(-(((x - 760) / 260) ** 2)), 17, 32, 150); woods(k, fall.map(z => k.dark(z, 0.2)), -10, 1290, x => 562 - 60 * Math.exp(-(((x - 760) / 300) ** 2)), 20, 36, 130);
        k.pines(k.dark(p.near, 0.2), -10, 1290, 622, 50, 96, 34);
        k.land(k.mix(p.near, p.a, 0.3), [[0, 616], [400, 604], [900, 612], [1280, 600]], true);
        // A barn, a fence and the river meadow.
        k.poly(p.b, [180, 660], [180, 584], [212, 548], [256, 528], [300, 548], [332, 584], [332, 660]); k.rect(k.dark(p.b, 0.3), 332, 584, 120, 76); k.poly(p.pale, [256, 520], [390, 520], [464, 588], [334, 588], [302, 545]); k.rect(p.pale, 232, 606, 48, 54); k.line(p.b, 4, [234, 608], [278, 658]); k.line(p.b, 4, [278, 608], [234, 658]);
        k.land(k.dark(p.near, 0.25), [[0, 700], [420, 676], [860, 712], [1280, 680]], true); for (let x = -20; x < 1290; x += 76) k.rect(p.pale, x, 700, 9, 62); for (const v of [712, 736]) k.line(p.pale, 6, [-10, v], [1290, v]);
        grass(k, p.ink, 0, 1280, () => 804, 20, 50, 12);
      } },
    ] },

    northcarolina: { name: 'North Carolina', base: 225, scheme: 'square', scenes: [
      { name: 'Charlotte skyline', sun: [588, 90], draw(k) {
        const { p, rnd } = k, y = 650, x = 676;
        k.city(p.far, -10, 1290, 420, 560, { base: y }); k.city(p.mid, 180, 1180, 370, 540, { base: y, gap: [590, 850] });
        // The tower that widens as it rises.
        const h = p.c; k.poly(h, [546, y], [546, 380], [534, 300], [540, 258], [604, 238], [610, 300], [600, 380], [600, y]); k.poly(k.dark(h, 0.3), [582, y], [582, 380], [588, 244], [604, 238], [610, 300], [600, 380], [600, y]); for (let u = 552; u < 598; u += 10) k.line(k.alpha(p.pale, 0.45), 2, [u, y], [u, 262]);
        // The crowned tower.
        const b = p.a, d = k.dark(b, 0.3);
        for (const [w, t] of [[104, 330], [90, 230], [74, 168]]) { k.rect(b, x - w / 2, t, w, y - t); k.rect(d, x + w * 0.18, t, w * 0.32, y - t); }
        k.windows(x - 45, 236, 90, 410, 0.5); for (let u = -40; u <= 40; u += 16) k.line(k.alpha(p.pale, 0.4), 2, [x + u, 240], [x + u, y]);
        for (const [u, t] of [[-35, 126], [-25, 108], [-15, 90], [-5, 70], [5, 70], [15, 90], [25, 108], [35, 126]]) k.rect(p.pale, x + u - 3, t, 6, 172 - t); k.rect(p.pale, x - 39, 164, 78, 7); if (k.lit) k.glow(p.glow, x, 130, 90, 0.6);
        // The tower with a handle at the top.
        const g = k.light(p.b, 0.15); k.rect(g, 764, 212, 84, y - 212); k.poly(g, [764, 214], [764, 164], [848, 128], [848, 214], [834, 214], [834, 150], [778, 176], [778, 214]); k.rect(k.dark(g, 0.3), 820, 214, 28, y - 214); k.windows(764, 214, 84, y - 214, 0.45);
        k.building(p.mid, 890, 300, 76, y); k.building(k.light(p.mid, 0.15), 1000, 350, 90, y);
        // Treetops, and a train on its viaduct.
        k.rect(k.dark(p.near, 0.2), 0, 640, 1280, 50); woods(k, [p.near, k.dark(p.near, 0.2), k.dark(p.c, 0.5)], -10, 1290, () => 640, 22, 42, 120);
        k.rect(k.light(p.near, 0.3), 0, 684, 1280, 16); k.rect(k.dark(p.near, 0.3), 0, 700, 1280, 100); for (let u = 40; u < 1290; u += 150) k.rect(k.light(p.near, 0.2), u, 700, 26, 100);
        for (const u of [330, 536]) { k.rect(p.pale, u, 634, 200, 48, 9); k.rect(p.b, u, 668, 200, 8); for (let i = 0; i < 6; i++) k.rect(k.lit ? p.glow : p.ink, u + 12 + i * 31, 644, 22, 18, 3); }
        woods(k, [k.dark(p.near, 0.45), p.ink], -10, 1290, () => 800, 24, 48, 70);
      } },
      { name: 'Cape Hatteras Lighthouse', sun: [810, 110], draw(k) {
        const { p, c } = k, x = 670, dark = k.dark(p.near, 0.4);
        k.water(476); for (const v of [540, 572]) k.curve(k.alpha(p.pale, 0.75), 7, ...range(12, i => [i * 120 - 20, v + (i % 2 ? 7 : -6)]));
        const sand = k.mix(p.pale, p.a, 0.35); k.land(k.dark(sand, 0.15), [[0, 566], [300, 600], [660, 574], [980, 606], [1280, 570]], true);
        // The keeper's house.
        k.rect(p.pale, 880, 536, 170, 80); k.rect(k.dark(p.pale, 0.25), 1010, 536, 40, 80); k.poly(p.b, [864, 538], [900, 484], [1030, 484], [1066, 538]); for (const u of [900, 944, 982]) k.rect(k.lit ? p.glow : p.near, u, 556, 18, 32); k.rect(p.b, 956, 462, 16, 28);
        // Candy stripes winding up the tower.
        const body = [[x - 56, 600], [x - 32, 160], [x + 32, 160], [x + 56, 600]];
        k.poly(p.pale, ...body); inside(k, body, () => { for (let i = 0; i < 5; i++) { const y = 96 + i * 130; k.poly(dark, [x - 70, y + 92], [x + 70, y], [x + 70, y + 66], [x - 70, y + 158]); } k.poly(k.alpha(p.ink, 0.28), [x + 14, 160], [x + 32, 160], [x + 56, 600], [x + 22, 600]); });
        k.poly(p.b, [x - 76, 632], [x - 64, 566], [x + 64, 566], [x + 76, 632]); k.poly(k.dark(p.b, 0.3), [x + 28, 632], [x + 24, 566], [x + 64, 566], [x + 76, 632]); k.rect(p.pale, x - 68, 560, 136, 9); k.rect(p.ink, x - 13, 588, 26, 44);
        k.poly(p.c, [x - 32, 162], [x - 48, 140], [x + 48, 140], [x + 32, 162]); k.line(p.c, 4, [x - 47, 126], [x + 47, 126]); for (let u = -46; u <= 46; u += 11.5) k.line(p.c, 2.5, [x + u, 126], [x + u, 140]);
        k.rect(k.lit ? p.glow : p.a, x - 21, 92, 42, 48); for (const u of [-21, -7, 7, 21]) k.line(p.c, 3, [x + u, 92], [x + u, 140]); k.dome(p.c, x, 94, 28, 26); k.rect(p.c, x - 2, 50, 4, 20);
        if (k.lit) { k.glow(p.glow, x, 116, 150, 0.7); k.poly(k.alpha(p.glow, 0.2), [x, 112], [1290, 20], [1290, 190]); }
        k.land(sand, [[0, 680], [240, 620], [520, 636], [760, 622], [1040, 660], [1280, 612]], true); k.land(k.dark(sand, 0.3), [[0, 740], [360, 710], [760, 764], [1280, 704]], true);
        grass(k, k.dark(p.c, 0.35), 0, 380, q => 730 - q * 0.05, 50, 130); grass(k, k.dark(p.c, 0.35), 900, 1280, q => 760 - (q - 900) * 0.14, 50, 130); grass(k, p.ink, 0, 1280, () => 806, 20, 64, 14);
        for (const [u, v] of [[230, 660], [310, 646]]) for (let i = 0; i < 9; i++) k.line(k.dark(p.near, 0.1), 5, [u - 90 + i * 40, v + 40 - i * 2], [u - 86 + i * 40, v + 78 - i * 2]);
      } },
      { name: 'First flight at Kitty Hawk', sun: [600, 80], draw(k) {
        const { p, rnd } = k, sand = k.mix(p.pale, p.a, 0.4), w = p.pale, s = p.b;
        k.rect(p.water, 0, 440, 1280, 60); k.rect(k.alpha(p.pale, 0.5), 0, 440, 1280, 3);
        k.land(k.dark(sand, 0.35), [[0, 440], [200, 400], [420, 470], [700, 484], [900, 440], [1080, 330], [1180, 316], [1280, 360]], true);
        k.land(k.dark(sand, 0.12), [[0, 520], [300, 500], [700, 512], [1000, 486], [1280, 520]], true);
        // The Flyer: two long wings, struts and wires, elevator ahead, rudder behind.
        at(k, 762, 236, 0.96, () => {
          const wing = (y, shade) => { k.poly(w, [-160, y + 4], [-140, y - 13], [146, y - 25], [168, y - 10], [150, y + 1], [-150, y + 15]); k.poly(shade, [-160, y + 4], [-150, y + 15], [150, y + 1], [168, y - 10], [150, y - 6], [-150, y + 6]); };
          k.poly(s, [120, -38], [172, -52], [172, 6], [120, 14]); k.line(p.ink, 3, [40, -30], [172, -50]); k.line(p.ink, 3, [40, 28], [172, 4]);
          wing(44, k.dark(w, 0.35));
          k.line(p.ink, 6, [-14, 32], [30, 28]); k.disc(p.ink, -22, 27, 9); k.rect(k.dark(s, 0.2), 38, 14, 34, 24, 3);
          for (let i = 0; i < 8; i++) { const u = -138 + i * 40; k.line(s, 4, [u, -32 - i * 1.6], [u, 46 - i * 1.6]); if (i < 7) { k.line(k.alpha(p.pale, 0.55), 1.3, [u, -32 - i * 1.6], [u + 40, 44 - i * 1.6]); k.line(k.alpha(p.pale, 0.55), 1.3, [u, 44 - i * 1.6], [u + 40, -33 - i * 1.6]); } }
          wing(-38, k.dark(w, 0.25));
          for (const u of [-52, 78]) { k.disc(k.alpha(p.pale, 0.35), u, 2, 9, 40); k.line(s, 6, [u - 3, -38], [u + 3, 42]); }
          for (const u of [-34, 40]) k.curve(s, 5, [u + 60, 66 - u * 0.05], [u - 20, 74], [u - 110, 62], [u - 150, 40]);
          for (const v of [26, 46]) k.poly(w, [-226, v + 6], [-216, v - 6], [-100, v - 14], [-92, v - 4], [-104, v + 2], [-218, v + 13]); for (const u of [-206, -110]) k.line(s, 3.5, [u, 26], [u, 46]);
        });
        k.disc(k.alpha(p.ink, 0.28), 720, 560, 190, 14); k.line(p.ink, 6, [820, 566], [1290, 602]); // its shadow and the launching rail
        const man = (x, y, q, run) => at(k, x, y, q, () => { k.line(p.ink, 9, [0, -52], [run ? -20 : -7, -26], [run ? -34 : -8, 0]); k.line(p.ink, 9, [0, -52], [run ? 16 : 7, -28], [run ? 20 : 8, 0]); k.line(p.ink, 17, [0, -56], [run ? -5 : 0, -88]); k.line(p.ink, 7, [-3, -88], [run ? -30 : -15, -72], [run ? -42 : -16, -54]); k.line(p.ink, 7, [-3, -88], [run ? 20 : 15, -68], [run ? 26 : 16, -50]); k.disc(p.a, run ? -8 : 0, -108, 10); k.rect(p.ink, run ? -20 : -12, -119, 24, 7, 3); });
        man(960, 590, 1.05, true); man(250, 560, 0.7); man(300, 566, 0.7);
        k.rect(k.dark(s, 0.3), 90, 480, 110, 66); k.poly(k.light(s, 0.25), [78, 484], [112, 448], [190, 448], [212, 484]);
        k.land(sand, [[0, 650], [320, 610], [700, 656], [1000, 640], [1280, 676]], true); for (let i = 0; i < 7; i++) k.curve(k.alpha(k.dark(sand, 0.5), 0.35), 3, ...range(9, j => [j * 165 - 10, 680 + i * 18 + rnd(-8, 8)]));
        grass(k, k.dark(p.c, 0.4), 0, 260, () => 730, 50, 120); grass(k, k.dark(p.c, 0.4), 1060, 1280, () => 740, 50, 130); grass(k, p.ink, 0, 1280, () => 808, 16, 50, 15);
      } },
    ] },

    southcarolina: { name: 'South Carolina', base: 240, scheme: 'triadic', scenes: [
      { name: 'Charleston skyline', sun: [800, 110], draw(k) {
        const { p } = k, x = 660, w = p.pale, s = k.dark(w, 0.3), y = 660;
        woods(k, [p.far], -10, 1290, () => 500, 30, 60, 60); k.city(p.far, -10, 1290, 440, 520, { base: y }); k.city(p.mid, -10, 1290, 460, 540, { base: y });
        // A second steeple in the distance, then St. Michael's.
        k.rect(p.c, 992, 350, 46, 300); k.rect(p.c, 998, 300, 34, 52); k.poly(p.c, [996, 302], [1015, 190], [1034, 302]);
        k.rect(w, x - 50, 372, 100, 288); k.rect(s, x + 16, 372, 34, 288); k.rect(w, x - 58, 364, 116, 11); k.disc(p.ink, x - 8, 408, 21); k.disc(p.a, x - 8, 408, 17); k.line(p.ink, 3, [x - 8, 395], [x - 8, 408], [x + 1, 412]);
        for (const [q, t, b] of [[41, 288, 364], [32, 220, 282], [23, 168, 214]]) { k.rect(w, x - q, t, q * 2, b - t + 2); k.rect(s, x + q * 0.35, t, q * 0.65, b - t + 2); k.rect(w, x - q - 6, t - 7, q * 2 + 12, 9); for (const u of [-0.55, 0.1]) { k.rect(k.lit ? p.glow : p.near, x + q * u - q * 0.02, t + 17, q * 0.38, b - t - 24); k.dome(k.lit ? p.glow : p.near, x + q * u + q * 0.17, t + 18, q * 0.19); } }
        k.poly(w, [x - 21, 163], [x, 62], [x + 21, 163]); k.poly(s, [x + 6, 163], [x, 62], [x + 21, 163]); k.disc(p.a, x, 58, 6); k.line(p.a, 3, [x, 58], [x, 38]);
        // The painted row houses.
        const paint = [p.a, p.b, k.light(p.c, 0.3), p.pale, p.c, k.light(p.b, 0.35), k.dark(p.a, 0.15), k.light(p.a, 0.4)];
        for (let i = 0, u = -30; u < 1290; i++) {
          const wd = 104 + (i * 37 % 40), t = 484 + (i * 53 % 44), z = paint[i % 8];
          if (i % 3 === 0) k.poly(k.dark(z, 0.35), [u, t + 1], [u + wd / 2, t - 42], [u + wd, t + 1]); else if (i % 3 === 1) k.poly(k.dark(p.near, 0.1), [u - 3, t + 1], [u + 14, t - 30], [u + wd - 14, t - 30], [u + wd + 3, t + 1]); else k.rect(k.light(z, 0.3), u, t - 9, wd, 11);
          k.rect(k.dark(p.near, 0.3), u + wd * 0.74, t - 54, 13, 44); k.rect(z, u, t, wd - 2, y + 30 - t); k.rect(k.dark(z, 0.35), u + wd - 9, t, 7, y + 30 - t);
          for (const v of [t + 18, t + 70]) for (const m of [0.14, 0.42, 0.7]) { k.rect(k.dark(z, 0.55), u + wd * m - 5, v, 26, 34); k.rect(k.lit && (i + m * 10) % 2 < 1.3 ? p.glow : p.ink, u + wd * m + 1, v, 14, 34); }
          k.rect(k.dark(z, 0.6), u + wd * 0.42 - 2, t + 124, 21, 80); u += wd;
        }
        k.rect(k.light(p.near, 0.3), 0, 686, 1280, 10); k.rect(p.near, 0, 696, 1280, 34); for (let u = 0; u < 1290; u += 32) k.line(p.pale, 3, [u, 668], [u, 688]); k.line(p.pale, 3, [0, 668], [1280, 668]);
        k.water(728); for (const [u, h] of [[90, 190], [420, 170], [880, 180], [1190, 210]]) k.palm(k.dark(p.c, 0.25), u, 692, h, 0.04);
      } },
      { name: 'Ravenel Bridge', sun: [800, 100], draw(k) {
        const { p, rnd } = k, deck = 430;
        k.land(p.far, [[0, 540], [300, 520], [700, 536], [1280, 516]], true); k.water(548);
        // Two diamond towers holding a fan of cables.
        const tower = (x, top, s, z) => {
          for (let i = 1; i <= 13; i++) for (const e of [-1, 1]) k.line(k.alpha(p.pale, 0.75), 2 * s, [x + e * 5 * s, top + 24 * s + i * 7 * s], [x + e * (40 + i * 24.5) * s, deck + 2]);
          const knee = deck + 24 * s;
          for (const e of [-1, 1]) { k.line(e < 0 ? z : k.dark(z, 0.3), 19 * s, [x + e * 7 * s, top + 110 * s], [x + e * 62 * s, knee], [x + e * 34 * s, 590]); }
          k.poly(z, [x - 15 * s, top + 130 * s], [x - 11 * s, top], [x + 11 * s, top], [x + 15 * s, top + 130 * s]); k.poly(k.dark(z, 0.3), [x + 4 * s, top + 130 * s], [x + 3 * s, top], [x + 11 * s, top], [x + 15 * s, top + 130 * s]);
          k.rect(k.light(p.near, 0.2), x - 70 * s, 584, 140 * s, 22, 6); if (k.lit) k.glow(p.b, x, top, 34, 0.9);
        };
        tower(1130, 160, 0.8, k.dark(p.a, 0.12)); tower(690, 62, 1.12, p.a);
        k.poly(k.light(p.near, 0.45), [-10, 474], [330, deck], [1290, deck], [1290, deck + 9], [330, deck + 9], [-10, 484]); k.poly(k.dark(p.near, 0.1), [-10, 484], [330, deck + 9], [1290, deck + 9], [1290, deck + 22], [330, deck + 22], [-10, 498]);
        for (const u of [40, 150, 250]) k.rect(p.near, u, 470 - u * 0.12, 15, 110);
        if (k.lit) for (let u = 20; u < 1280; u += 42) k.disc(p.glow, u, u < 330 ? 472 - u * 0.128 : deck - 3, 3);
        k.reflect(604, () => { k.poly(p.a, [620, 604], [682, 250], [698, 250], [760, 604]); }, 0.2);
        // A shrimp boat, and the marsh in front.
        k.poly(p.ink, [330, 640], [520, 632], [500, 676], [356, 676]); k.rect(p.pale, 356, 600, 58, 38, 3); k.rect(p.b, 350, 592, 70, 10); k.rect(k.lit ? p.glow : p.ink, 366, 608, 36, 13); k.line(p.pale, 4, [440, 636], [440, 520]); k.line(p.pale, 3, [440, 610], [522, 536]); k.line(p.pale, 3, [440, 610], [366, 540]); k.poly(k.alpha(p.b, 0.6), [440, 540], [520, 540], [470, 626]);
        k.land(p.near, [[0, 720], [260, 746], [520, 786], [700, 810]], true); k.land(p.near, [[720, 810], [900, 760], [1100, 726], [1280, 706]], true);
        grass(k, k.dark(p.c, 0.2), 0, 560, x => 730 + x * 0.12, 40, 100, 7); grass(k, k.dark(p.c, 0.2), 840, 1280, x => 780 - (x - 840) * 0.14, 50, 120, 7);
      } },
      { name: 'Angel Oak', sun: [600, 90], draw(k) {
        const { p, rnd } = k, bark = k.dark(p.a, 0.6), moss = k.alpha(k.light(p.c, 0.35), 0.6);
        woods(k, [p.far], -10, 1290, () => 470, 40, 80, 60); woods(k, [p.mid], -10, 1290, () => 530, 34, 60, 80);
        k.rect(p.mid, 0, 530, 1280, 80); k.land(k.mix(p.near, p.c, 0.3), [[0, 590], [420, 566], [880, 566], [1280, 594]], true);
        const leaf = [k.dark(p.c, 0.3), k.dark(p.c, 0.15), k.dark(p.c, 0.42)], crown = x => x < 520 ? 372 + 0.0006 * (520 - x) ** 2 : x < 580 ? 372 - (x - 520) * 2.6 : 160 + 0.00048 * (x - 780) ** 2;
        woods(k, [k.dark(p.c, 0.5)], 120, 1290, x => crown(x) + 76, 40, 66, 110); woods(k, leaf, 120, 1290, x => crown(x) + 24, 32, 60, 170);
        // Limbs wider than the tree is tall, resting on the ground.
        const B = [[[700, 470], [610, 400], [500, 420], [380, 500], [240, 520], [110, 470]], [[720, 480], [560, 470], [440, 560], [300, 610], [170, 590], [60, 540]], [[740, 470], [860, 390], [990, 420], [1090, 500], [1200, 500], [1290, 440]], [[750, 480], [900, 480], [1010, 570], [1130, 606], [1220, 570], [1290, 540]], [[715, 470], [660, 350], [630, 310], [610, 280], [600, 250], [590, 230]], [[730, 470], [730, 330], [760, 280], [755, 240], [770, 210], [770, 190]], [[745, 470], [820, 340], [900, 290], [980, 280], [1040, 260], [1080, 250]]];
        B.forEach((b, i) => limb(k, i % 2 ? bark : k.light(bark, 0.12), i < 4 ? 42 : 34, b, i < 4 ? moss : null));
        k.poly(bark, [640, 640], [676, 560], [676, 440], [790, 440], [796, 560], [840, 640]); k.poly(k.dark(bark, 0.35), [752, 640], [750, 440], [790, 440], [796, 560], [840, 640]); for (const u of [694, 716, 738]) k.curve(k.dark(bark, 0.4), 4, [u, 460], [u - 6, 540], [u - 14, 630]);
        woods(k, leaf.map(z => k.light(z, 0.18)), 590, 1200, x => crown(x) + 6, 22, 42, 60);
        for (let i = 0; i < 40; i++) { const x = rnd(560, 1240), y = crown(x) + rnd(20, 90), h = rnd(30, 80); k.curve(moss, 3.5, [x, y], [x + 5, y + h / 2], [x - 2, y + h]); }
        k.disc(k.alpha(p.ink, 0.35), 720, 652, 420, 24);
        k.line(p.ink, 11, [470, 680], [470, 650]); k.line(p.b, 17, [470, 650], [470, 626]); k.disc(p.a, 470, 606, 11); k.line(p.ink, 9, [506, 680], [506, 662]); k.line(p.pale, 13, [506, 660], [506, 644]); k.disc(p.a, 506, 628, 9);
        k.land(p.near, [[0, 720], [400, 694], [860, 720], [1280, 700]], true); for (let i = 0; i < 90; i++) k.disc(k.alpha(i % 2 ? p.a : p.b, 0.8), rnd(0, 1280), rnd(716, 800), rnd(3, 7), 3); grass(k, p.ink, 0, 1280, () => 806, 14, 46, 13);
      } },
    ] },

    georgia: { name: 'Georgia', base: 32, scheme: 'complementary', scenes: [
      { name: 'Atlanta skyline', sun: [590, 95], draw(k) {
        const { p, rnd } = k, y = 560, x = 670;
        k.city(p.far, -10, 1290, 380, 490, { base: y }); k.city(p.mid, 120, 1200, 330, 490, { base: y, gap: [600, 850] });
        // The tallest tower: a shaft turned on its corner under an open gilded spire.
        const t = p.c, d = k.dark(t, 0.3); k.rect(t, x - 44, 212, 50, y - 212); k.rect(d, x + 6, 212, 38, y - 212); k.windows(x - 44, 214, 88, y - 220, 0.45);
        for (const u of [-36, -26, -16, -6]) k.line(k.alpha(p.pale, 0.4), 2, [x + u, 220], [x + u, y]);
        k.poly(k.alpha(p.a, 0.55), [x - 40, 212], [x, 96], [x + 40, 212]); for (let i = 0; i < 9; i++) { const q = 1 - i / 9.5; k.line(p.a, 3.5, [x - 40 * q, 212 - 116 * (1 - q)], [x + 40 * q, 212 - 116 * (1 - q)]); } for (const u of [-40, -14, 14, 40]) k.line(p.a, 4, [x + u, 212], [x, 96]); k.line(p.a, 6, [x, 100], [x, 44]); if (k.lit) k.glow(p.glow, x, 160, 90, 0.65);
        // The round glass hotel.
        const g = k.light(p.b, 0.1); k.rect(g, 770, 196, 70, y - 196); k.rect(k.dark(g, 0.3), 816, 196, 24, y - 196); k.rect(k.light(g, 0.4), 780, 196, 12, y - 196); k.rect(k.dark(g, 0.4), 764, 184, 82, 16, 5); k.rect(g, 780, 168, 50, 18, 5); k.rect(p.pale, 803, 136, 3, 34); for (let v = 212; v < y; v += 15) k.rect(k.alpha(p.ink, 0.25), 770, v, 70, 4);
        k.building(p.b, 566, 290, 60, y); k.poly(p.b, [566, 291], [596, 252], [626, 291]); k.building(k.light(p.mid, 0.2), 880, 250, 80, y); k.building(p.c, 1000, 300, 74, y); k.building(k.light(p.mid, 0.1), 420, 370, 76, y);
        // Freeway lanes running straight into downtown.
        woods(k, [p.near, k.dark(p.near, 0.2), k.dark(p.c, 0.45)], -10, 1290, () => 560, 18, 34, 90); k.rect(k.dark(p.near, 0.2), 0, 574, 1280, 226);
        const L = (u, v) => [670 + u * ((v - 556) / 244), v]; k.poly(k.dark(p.near, 0.55), L(-640, 562), L(640, 562), L(640, 800), L(-640, 800)); k.poly(k.light(p.near, 0.3), L(-16, 562), L(16, 562), L(16, 800), L(-16, 800));
        for (const u of [-620, -430, -230, 230, 430, 620]) for (let v = 574; v < 800; v += 6 + (v - 560) * 0.3) k.poly(k.alpha(p.pale, 0.75), L(u - 5, v), L(u + 5, v), L(u + 5, v + 3 + (v - 560) * 0.12), L(u - 5, v + 3 + (v - 560) * 0.12));
        for (let i = 0; i < 24; i++) { const e = i % 2 ? 1 : -1, v = 584 + (i * 37 % 200), q = (v - 556) / 244, [a] = L(e * [120, 330, 525][i % 3], v), z = [p.a, p.b, p.pale, p.c][i % 4]; k.rect(z, a - 44 * q, v - 34 * q, 88 * q, 34 * q, 7 * q); k.rect(k.dark(z, 0.5), a - 30 * q, v - 58 * q, 60 * q, 27 * q, 8 * q); for (const o of [-34, 24]) k.rect(e > 0 ? p.b : p.glow, a + o * q, v - 24 * q, 11 * q, 8 * q); if (k.lit && e < 0) k.glow(p.glow, a, v - 18 * q, 80 * q, 0.5); }
        woods(k, [k.dark(p.near, 0.4), p.ink], -30, 130, q => 640 + q * 0.6, 34, 60, 40); woods(k, [k.dark(p.near, 0.4), p.ink], 1180, 1310, q => 720 - (q - 1180) * 0.6, 34, 60, 36);
      } },
      { name: 'Forsyth Park, Savannah', sun: [800, 100], draw(k) {
        const { p, rnd } = k, x = 680, w = p.pale, s = k.dark(w, 0.3), moss = k.alpha(k.light(p.c, 0.3), 0.7), wet = k.alpha(p.pale, 0.6);
        woods(k, [p.far], -10, 1290, () => 440, 50, 90, 60); woods(k, [p.mid], -10, 1290, q => 540 - Math.abs(q - x) * 0.08, 40, 70, 80);
        k.rect(p.mid, 0, 530, 1280, 70); k.land(k.mix(p.near, p.c, 0.35), [[0, 590], [1280, 590]]); k.poly(k.mix(p.near, p.pale, 0.42), [600, 580], [760, 580], [1130, 810], [230, 810]);
        // The iron fountain: a figure over two basins, spraying into a wide pool.
        k.disc(s, x, 640, 292, 48); k.disc(w, x, 630, 292, 48); k.disc(p.water, x, 628, 270, 40);
        k.poly(w, [x - 34, 636], [x - 20, 540], [x - 26, 470], [x + 26, 470], [x + 20, 540], [x + 34, 636]); k.poly(s, [x + 8, 636], [x + 6, 470], [x + 26, 470], [x + 20, 540], [x + 34, 636]);
        for (const e of [-1, 1]) for (const [a, h] of [[230, 470], [150, 520]]) { k.curve(wet, 5, [x + e * a, 624], [x + e * (a - 30), h], [x + e * (a - 100), h - 6], [x + e * (a - 138), 610]); k.disc(w, x + e * a, 622, 13, 9); k.poly(w, [x + e * a - 8, 620], [x + e * a, 588], [x + e * a + 8, 620]); }
        const basin = (y, r) => { k.c.fillStyle = w; k.c.beginPath(); k.c.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI); k.c.fill(); k.c.fillStyle = s; k.c.beginPath(); k.c.moveTo(x + r * 0.35, y); k.c.lineTo(x + r, y); k.c.quadraticCurveTo(x + r * 0.9, y + r * 0.36, x + r * 0.2, y + r * 0.42); k.c.fill(); k.rect(w, x - r - 5, y - 8, r * 2 + 10, 11, 5); for (let u = -r; u <= r; u += 13) k.line(wet, 3, [x + u, y + 2], [x + u * 1.06, y + 42 + rnd(0, 46)]); };
        k.poly(w, [x - 15, 440], [x - 10, 330], [x + 10, 330], [x + 15, 440]); basin(430, 122); k.rect(w, x - 9, 250, 18, 80); basin(304, 70);
        k.poly(w, [x - 17, 296], [x - 10, 236], [x - 14, 196], [x + 14, 196], [x + 11, 236], [x + 19, 296]); k.poly(s, [x + 4, 296], [x + 3, 196], [x + 14, 196], [x + 11, 236], [x + 19, 296]); k.disc(w, x, 180, 11); k.line(w, 7, [x + 12, 202], [x + 32, 176], [x + 26, 140]); k.line(w, 7, [x - 12, 202], [x - 28, 226], [x - 18, 246]); k.line(w, 5, [x + 26, 146], [x + 26, 122]);
        for (const e of [-1, 1]) { k.curve(wet, 4, [x + 26, 120], [x + 26 + e * 24, 96], [x + 26 + e * 44, 150], [x + 26 + e * 52, 300]); k.curve(wet, 3, [x + 26, 120], [x + 26 + e * 10, 78], [x + 26 + e * 22, 110], [x + 26 + e * 28, 296]); }
        if (k.lit) k.glow(p.glow, x, 380, 260, 0.4);
        // Live oaks and moss make the frame.
        const bark = k.dark(p.near, 0.3), leaf = [k.dark(p.c, 0.35), k.dark(p.c, 0.5), k.dark(p.c, 0.22)];
        woods(k, leaf, -30, 330, q => 390 + q * 0.12, 36, 62, 56); woods(k, leaf, 960, 1310, q => 250 - (q - 960) * 0.3, 40, 72, 70);
        limb(k, bark, 40, [[60, 780], [90, 600], [160, 500], [260, 450], [340, 460], [410, 440]], moss); limb(k, bark, 52, [[1210, 790], [1190, 560], [1130, 420], [1040, 340], [960, 330], [890, 360]], moss); limb(k, bark, 30, [[1190, 560], [1220, 400], [1260, 300], [1290, 240]], moss); k.poly(bark, [20, 810], [44, 700], [84, 600], [112, 610], [98, 720], [120, 810]); k.poly(bark, [1150, 810], [1180, 640], [1180, 520], [1218, 540], [1236, 660], [1280, 810]);
        for (let i = 0; i < 50; i++) { const r = i % 2, q = r ? rnd(960, 1290) : rnd(-10, 370), v = r ? rnd(230, 330) : rnd(400, 480), h = rnd(40, 110); k.curve(moss, 4, [q, v], [q + 6, v + h / 2], [q - 2, v + h]); }
        woods(k, [p.b, k.light(p.b, 0.25), p.a, k.dark(p.c, 0.35), k.dark(p.c, 0.35)], 120, 430, q => 760 + (430 - q) * 0.02, 10, 20, 90); woods(k, [p.b, k.light(p.b, 0.25), p.a, k.dark(p.c, 0.35), k.dark(p.c, 0.35)], 930, 1160, () => 760, 10, 20, 70); // azaleas
      } },
      { name: 'Amicalola Falls', sun: [585, 85], draw(k) {
        const { p, rnd } = k, wet = k.dark(p.pale, 0.3);
        k.land(p.far, [[0, 360], [220, 310], [440, 340], [640, 250], [1000, 240], [1280, 260]], true);
        const hill = x => x < 470 ? 420 - x * 0.12 : x < 640 ? 364 - (x - 470) * 1.45 : 117 - (x - 640) * 0.05 + Math.max(0, x - 1000) * 0.3;
        k.land(k.dark(p.near, 0.2), range(66, i => [i * 20 - 10, hill(i * 20 - 10) + 14]));
        forest(k, p.c, [p.a, p.b], -10, 1300, hill, 700);
        // Water stepping down seven hundred feet of rock.
        const S = [[690, 112, 30], [693, 176, 44], [688, 246, 58], [694, 322, 76], [690, 406, 96], [696, 500, 122], [700, 656, 170]], edge = e => S.map(([x, y, w], i) => [x + e * (w / 2 + 16 + (i % 2) * 8), y - 8]);
        k.poly(k.dark(p.near, 0.5), ...edge(-1), ...edge(1).reverse());
        for (let i = 0; i < 6; i++) { const [x, y, w] = S[i], [u, v, z] = S[i + 1], n = 6 + i * 2; k.poly(p.pale, [x - w / 2, y], [x + w / 2, y], [u + z / 2 - 5, v], [u - z / 2 + 5, v]); for (let j = 0; j < n; j++) { const t = (j + rnd(0.2, 0.8)) / n; k.line(k.alpha(wet, 0.75), rnd(2, 4), [x - w / 2 + w * t, y + rnd(4, 22)], [u - z / 2 + z * t, v - rnd(6, 26)]); } if (i) for (let j = 0; j < 5; j++) k.disc(p.pale, x - w / 2 + w * j / 4, y + 1, w * 0.13, 6); }
        for (let i = 1; i < 6; i++) { const [x, y, w] = S[i], e = i % 2 ? -1 : 1; k.dome(k.dark(p.near, 0.2), x + e * w * 0.38, y + 10, w * 0.15, 13); }
        for (const e of [-1, 1]) for (const [x, y] of edge(e).slice(0, 6)) for (let j = 0; j < 4; j++) k.disc(k.dark(k.mix(p.c, p.near, rnd(0.35, 0.65)), y / 1500), x + e * rnd(2, 16), y + j * 24 + rnd(-6, 6), rnd(13, 23), rnd(12, 19));
        // The footbridge across the falls.
        k.rect(p.a, 560, 462, 290, 11); k.rect(p.a, 560, 430, 290, 6); for (let x = 562; x < 850; x += 24) k.rect(p.a, x, 430, 5, 36); for (const x of [600, 800]) k.rect(k.dark(p.a, 0.35), x, 473, 10, 60); for (const [x, z] of [[650, p.b], [676, p.c]]) { k.rect(z, x - 7, 424, 14, 36, 6); k.disc(p.pale, x, 415, 8); }
        k.water(640, k.mix(p.water, p.c, 0.3)); for (let i = 0; i < 16; i++) k.disc(k.alpha(p.pale, 0.2), 704 + rnd(-120, 120), 642 + rnd(-14, 14), rnd(30, 70), rnd(12, 26));
        for (let i = 0; i < 26; i++) { const x = i < 13 ? rnd(-20, 470) : rnd(920, 1290), y = rnd(660, 800), r = rnd(30, 70); k.dome(k.dark(p.near, 0.35), x, y + r * 0.4, r, r * 0.7); k.dome(k.light(p.near, 0.1), x - r * 0.15, y + r * 0.1, r * 0.66, r * 0.4); }
        k.pines(p.ink, -20, 260, 810, 180, 330, 70); k.pines(p.ink, 1110, 1290, 810, 180, 340, 66);
      } },
    ] },

    florida: { name: 'Florida', base: 195, scheme: 'split', scenes: [
      { name: 'Miami skyline', sun: [768, 82], draw(k) {
        const { p, rnd } = k, y = 540;
        k.city(p.far, -10, 1290, 340, 470, { base: y }); k.city(k.light(p.mid, 0.15), 60, 1240, 320, 480, { base: y, gap: [560, 860] });
        // The three-tiered round tower, banded with light.
        const t = p.pale, d = k.dark(t, 0.3); for (const [x, top, w] of [[630, 300, 124], [630, 196, 106], [630, 112, 84]]) { k.rect(t, x, top, w, y - top, 6); k.rect(d, x + w * 0.7, top, w * 0.3, y - top, 6); for (let v = top + 14; v < y; v += 15) k.rect(k.lit ? k.alpha(p.a, 0.9) : k.alpha(p.near, 0.55), x, v, w, 6); } if (k.lit) k.glow(p.a, 680, 220, 170, 0.35);
        // The tower wearing its frame on the outside.
        const m = p.b; k.rect(k.dark(m, 0.35), 780, 146, 74, y - 146, 10); for (const [a, b] of [[780, 854], [854, 780]]) k.curve(k.light(m, 0.45), 7, [a, y], [a, 430], [(a + b) / 2, 340], [a, 250], [a, 150]); k.curve(k.light(m, 0.45), 6, [780, 250], [817, 170], [854, 250]); k.line(k.light(m, 0.45), 7, [817, 340], [817, 146]); k.rect(k.light(m, 0.45), 778, 142, 78, 8, 4);
        k.building(p.c, 540, 270, 76, y); k.building(p.c, 556, 232, 46, 272); k.building(p.a, 890, 230, 76, y); k.building(k.light(p.c, 0.3), 1010, 290, 90, y); k.building(p.a, 420, 390, 70, y);
        k.palm && range(26, i => k.palm(k.dark(p.c, 0.4), i * 52 - 10, y + 6, rnd(44, 66), 0.05)); k.water(y);
        sail(k, p.pale, 330, 600, 0.55); sail(k, p.a, 930, 590, 0.42);
        // The beach, with a painted lifeguard stand.
        const sand = k.mix(p.pale, p.a, 0.35); k.curve(p.pale, 12, [-10, 690], [300, 660], [640, 690], [980, 660], [1290, 690]); k.land(sand, [[-10, 696], [300, 668], [640, 698], [980, 668], [1290, 698]], true);
        for (const x of [600, 650, 700, 750]) k.line(p.pale, 7, [x, 660], [x + (x - 675) * 0.12, 744]); k.poly(p.pale, [752, 664], [768, 664], [846, 748], [826, 748]); k.rect(p.pale, 582, 656, 188, 9); k.rect(p.b, 610, 584, 130, 72); for (let x = 618; x < 740; x += 26) k.rect(k.light(p.b, 0.5), x, 584, 12, 72); k.rect(p.ink, 652, 598, 46, 32); k.poly(p.c, [592, 586], [614, 552], [736, 552], [760, 586]); k.line(p.pale, 4, [588, 634], [588, 658]); k.line(p.pale, 4, [588, 634], [612, 634]); k.line(p.pale, 4, [740, 634], [766, 634], [766, 658]);
        for (const [x, z] of [[300, p.b], [990, p.c]]) { k.line(p.pale, 5, [x, 770], [x + 14, 690]); k.dome(z, x + 14, 704, 62, 34); k.dome(p.pale, x + 14, 704, 24, 34); k.rect(z, x + 50, 766, 74, 9, 4); }
        k.palm(k.dark(p.c, 0.3), 90, 810, 420, 0.1); k.palm(k.dark(p.c, 0.4), 30, 810, 300, -0.06); k.palm(k.dark(p.c, 0.3), 1170, 810, 440, -0.06); k.palm(k.dark(p.c, 0.4), 1250, 810, 320, 0.02);
      } },
      { name: 'Cape Canaveral launch', sun: false, draw(k) {
        const { p, rnd } = k, x = 680, y = 610;
        k.land(p.far, [[0, 580], [400, 572], [900, 580], [1280, 570]], true);
        k.glow(p.glow, x, 330, 330, 0.55);
        // Smoke rolling out from the pad.
        for (let i = 0; i < 90; i++) { const u = rnd(-1, 1), r = rnd(34, 78) * (1.15 - Math.abs(u) * 0.55); k.disc(k.mix(p.pale, i % 3 ? p.a : p.far, rnd(0.05, 0.45)), x + u * 430, y - r * 0.5 + rnd(-30, 16) * (1 - Math.abs(u)), r, r * 0.7); }
        // The service tower.
        const g = p.c; k.line(g, 7, [838, y], [838, 252]); k.line(g, 7, [886, y], [886, 252]); for (let v = 260; v < 600; v += 34) { k.line(g, 4, [838, v], [886, v]); k.line(g, 3, [838, v], [886, v + 34]); k.line(g, 3, [886, v], [838, v + 34]); } k.line(g, 6, [862, 252], [862, 170]); for (const v of [300, 390]) k.line(g, 8, [838, v], [786, v + 10]);
        for (const u of [470, 960]) { k.line(k.dark(g, 0.2), 5, [u, y], [u, 330]); k.line(p.pale, 5, [u, 330], [u, 290]); }
        // Flame and plume, then the rocket on top of it.
        k.blob(k.mix(p.pale, p.a, 0.3), [x - 24, 330], [x - 44, 430], [x - 60, 540], [x - 130, 640], [x + 130, 640], [x + 60, 540], [x + 44, 430], [x + 24, 330], [x - 24, 330]);
        k.blob(p.b, [x - 26, 322], [x - 36, 390], [x - 20, 470], [x, 560], [x + 20, 470], [x + 36, 390], [x + 26, 322], [x - 26, 322]); k.blob(p.glow, [x - 17, 322], [x - 22, 370], [x - 10, 430], [x, 484], [x + 10, 430], [x + 22, 370], [x + 17, 322], [x - 17, 322]);
        const w = p.pale, s = k.dark(w, 0.3);
        for (const e of [-1, 1]) { const b = x + e * 33; k.rect(e < 0 ? w : s, b - 11, 156, 22, 160, 3); k.blob(e < 0 ? w : s, [b - 11, 160], [b - 9, 134], [b, 114], [b + 9, 134], [b + 11, 160], [b - 11, 160]); k.rect(p.b, b - 11, 180, 22, 9); k.poly(p.ink, [b - 9, 314], [b + 9, 314], [b + 13, 330], [b - 13, 330]); }
        k.rect(p.a, x - 21, 120, 42, 196); k.rect(k.dark(p.a, 0.3), x + 7, 120, 14, 196); k.poly(w, [x - 21, 122], [x - 15, 90], [x + 15, 90], [x + 21, 122]); k.poly(w, [x - 15, 92], [x - 5, 62], [x + 5, 62], [x + 15, 92]); k.poly(s, [x + 5, 122], [x + 3, 62], [x + 5, 62], [x + 21, 122]); k.rect(w, x - 2.5, 34, 5, 30); k.rect(p.ink, x - 21, 226, 42, 6); k.poly(p.ink, [x - 18, 314], [x + 18, 314], [x + 22, 332], [x - 22, 332]);
        k.glow(p.glow, x, 360, 120, 0.7);
        // The lagoon, its reflection and its birds.
        k.rect(p.near, 0, y - 6, 1280, 26); for (let i = 0; i < 40; i++) k.dome(p.near, rnd(0, 1280), y + 2, rnd(18, 46), rnd(8, 24)); k.water(626); k.reflect(626, () => { k.disc(p.pale, x, 596, 300, 26); k.poly(p.glow, [x - 24, 330], [x + 24, 330], [x + 60, 626], [x - 60, 626]); }, 0.5);
        for (const [u, v, q] of [[250, 690, 1], [300, 702, 0.8], [1010, 680, 0.9]]) at(k, u, v, q, () => { k.line(p.b, 3, [-4, 0], [-4, 38]); k.line(p.b, 3, [5, 0], [5, 38]); k.blob(p.pale, [-34, -4], [-16, -18], [12, -18], [26, -6], [10, 6], [-14, 6], [-34, -4]); k.curve(p.pale, 7, [18, -10], [34, -26], [18, -44], [32, -56]); k.line(p.b, 4, [34, -56], [54, -46]); });
        grass(k, p.ink, 0, 460, () => 806, 40, 110, 8); grass(k, p.ink, 820, 1280, () => 806, 40, 120, 8); k.palm(k.dark(p.c, 0.45), 120, 810, 340, 0.08); k.palm(k.dark(p.c, 0.45), 1200, 810, 380, -0.06);
      } },
      { name: 'The Everglades', sun: [800, 120], draw(k) {
        const { p, rnd } = k, w = p.pale, s = k.dark(w, 0.25);
        // Cypress domes on a flat horizon, and a river of grass.
        k.land(p.far, [[0, 440], [140, 420], [320, 350], [470, 340], [600, 424], [860, 436], [1000, 380], [1130, 372], [1280, 430]], true); woods(k, [p.far, k.dark(p.far, 0.1)], 150, 580, x => 440 - 90 * Math.sin(Math.PI * (x - 150) / 430), 18, 30, 40);
        k.land(p.mid, [[0, 466], [600, 460], [1280, 466]]); grass(k, p.mid, 0, 1280, () => 470, 12, 34, 7); k.water(500);
        grass(k, k.dark(p.c, 0.3), 0, 420, () => 540, 24, 60, 8); grass(k, k.dark(p.c, 0.3), 900, 1280, () => 544, 30, 80, 8); k.rect(k.dark(p.c, 0.45), 0, 536, 400, 8, 4); k.rect(k.dark(p.c, 0.45), 910, 540, 380, 8, 4);
        // A great egret, wading.
        at(k, 690, 640, 1.12, () => {
          const g = k.dark(p.a, 0.45); k.line(g, 8, [-6, -190], [-14, -90], [-4, 4]); k.line(g, 8, [24, -186], [34, -96], [26, 8]); k.disc(g, -14, -92, 6); k.disc(g, 34, -98, 6);
          k.blob(w, [-66, -290], [-74, -256], [-52, -212], [-6, -180], [48, -178], [100, -150], [150, -112], [138, -152], [108, -214], [58, -268], [0, -304], [-40, -310], [-66, -290]);
          k.blob(s, [-20, -270], [10, -222], [60, -196], [150, -112], [138, -152], [108, -214], [60, -254], [10, -276], [-20, -270]); for (const [a, b] of [[40, -206], [68, -186], [96, -164]]) k.curve(w, 3, [a - 30, b - 34], [a + 10, b - 14], [a + 34, b + 14]);
          k.curve(w, 32, [-34, -268], [-60, -318], [-44, -360]); k.curve(w, 24, [-46, -340], [-20, -384], [-4, -420], [-28, -456]); k.curve(w, 20, [-10, -400], [-2, -440], [-22, -464], [-40, -462]);
          k.disc(w, -36, -462, 21, 15); k.poly(p.a, [-50, -472], [-132, -452], [-50, -452]); k.poly(k.dark(p.a, 0.3), [-50, -460], [-132, -452], [-50, -451]); k.disc(p.ink, -44, -466, 3.5);
        });
        for (const [x, r] of [[684, 40], [720, 32]]) k.ring(k.alpha(w, 0.6), 2.5, x, 648, r, r * 0.22);
        // An alligator drifting by.
        const g = k.dark(p.c, 0.35); k.blob(g, [150, 706], [230, 700], [262, 684], [284, 682], [300, 694], [360, 690], [450, 684], [540, 690], [640, 704], [760, 716], [640, 722], [300, 722], [170, 718], [150, 706]); for (let i = 0; i < 18; i++) k.poly(g, [330 + i * 20, 696 + Math.max(0, i - 8) * 1.4], [340 + i * 20, 680 + Math.max(0, i - 8) * 2.6], [350 + i * 20, 696 + Math.max(0, i - 8) * 1.4]); k.disc(p.a, 274, 690, 5); k.rect(k.alpha(w, 0.35), 200, 721, 470, 3, 1);
        for (const [x, y, r] of [[840, 700, 34], [920, 730, 46], [1060, 700, 38], [90, 760, 44], [430, 764, 40]]) { k.disc(k.dark(p.c, 0.2), x, y, r, r * 0.24); k.poly(p.water, [x, y], [x + r, y - 4], [x + r, y + 5]); } k.blob(p.b, [902, 726], [896, 704], [912, 712], [920, 696], [928, 712], [944, 704], [938, 726], [902, 726]);
        grass(k, p.ink, 0, 1280, () => 808, 20, 60, 9); grass(k, p.ink, 1030, 1280, () => 806, 90, 200, 8);
      } },
    ] },

    alabama: { name: 'Alabama', base: 238, scheme: 'complementary', scenes: [
      { name: 'Birmingham skyline', sun: [810, 110], draw(k) {
        const { p, rnd } = k, x = 670, y = 610;
        k.land(p.far, [[0, 420], [300, 386], [620, 410], [940, 370], [1280, 400]], true);
        k.city(p.mid, -10, 1290, 440, 550, { base: y }); k.city(k.light(p.mid, 0.12), 160, 560, 400, 540, { base: y }); k.city(k.light(p.mid, 0.12), 780, 1200, 380, 540, { base: y }); k.building(p.c, 880, 330, 78, y); k.building(p.c, 1010, 366, 88, y); k.poly(p.c, [1010, 367], [1054, 330], [1098, 367]); k.building(p.b, 330, 392, 74, y);
        k.rect(k.dark(p.near, 0.2), 0, 610, 1280, 190); woods(k, [p.near, k.dark(p.near, 0.2), k.dark(p.c, 0.45)], -10, 1290, () => 610, 24, 44, 110);
        // Red Mountain, with the iron man on his stone tower.
        k.land(k.dark(p.near, 0.25), [[-10, 740], [240, 690], [470, 610], [670, 574], [880, 610], [1080, 690], [1290, 740]], true);
        const st = k.mix(p.pale, p.b, 0.3), sh = k.dark(st, 0.35); k.poly(st, [x - 33, 610], [x - 24, 296], [x + 24, 296], [x + 33, 610]); k.poly(sh, [x + 10, 610], [x + 8, 296], [x + 24, 296], [x + 33, 610]); for (let i = 0; i < 40; i++) k.rect(k.alpha(sh, 0.6), x - 26 + rnd(0, 34), rnd(310, 590), 11, 4); for (const v of [350, 430, 510]) k.rect(k.lit ? p.glow : p.near, x - 9, v, 10, 26);
        k.rect(st, x - 46, 282, 92, 15); k.rect(sh, x + 14, 282, 32, 15); k.line(p.pale, 3, [x - 46, 266], [x + 46, 266]); for (let u = -46; u <= 46; u += 11.5) k.line(p.pale, 2, [x + u, 266], [x + u, 282]); k.poly(p.b, [x - 86, 612], [x - 72, 570], [x + 72, 570], [x + 86, 612]); k.rect(st, x - 74, 608, 148, 30);
        const f = p.a, fd = k.dark(f, 0.35); at(k, x, 268, 1, () => {
          k.poly(fd, [22, 0], [22, -52], [54, -52], [54, 0]); k.rect(f, 15, -61, 46, 11, 2); // block and anvil
          k.line(f, 16, [-9, -74], [-14, -38], [-13, -2]); k.line(fd, 15, [8, -74], [12, -38], [9, -2]);
          k.poly(f, [-20, -84], [20, -84], [24, -52], [-25, -52]); k.poly(fd, [6, -84], [20, -84], [24, -52], [8, -52]); k.poly(f, [-26, -134], [24, -134], [18, -82], [-18, -82]); k.poly(fd, [8, -134], [24, -134], [18, -82], [6, -82]);
          k.line(f, 12, [22, -128], [40, -102], [38, -72]); k.line(f, 6, [38, -72], [38, -58]); k.rect(f, 28, -72, 22, 11, 2);
          k.line(f, 13, [-22, -128], [-46, -152], [-42, -188]); k.poly(p.pale, [-46, -190], [-42, -238], [-37, -190]); if (k.lit) k.glow(p.glow, -42, -212, 40, 0.8);
          k.rect(f, -7, -146, 13, 14); k.disc(f, -1, -156, 13, 15); k.blob(f, [-12, -156], [-12, -138], [-2, -130], [8, -140], [10, -156], [-12, -156]);
        });
        if (k.lit) k.glow(p.glow, x, 250, 190, 0.3);
        k.pines(p.ink, -10, 420, 806, 90, 200, 44); k.pines(p.ink, 880, 1290, 806, 90, 210, 44); woods(k, [p.ink], 380, 940, () => 796, 20, 36, 40); k.curve(k.light(p.near, 0.45), 14, [640, 640], [560, 672], [700, 706], [640, 770], [660, 810]);
      } },
      { name: 'Rockets in Huntsville', sun: [590, 90], draw(k) {
        const { p, rnd } = k, x = 700, y = 640, w = p.pale, s = k.dark(w, 0.28), d = k.dark(p.near, 0.4);
        k.land(p.far, [[0, 440], [280, 386], [620, 430], [960, 380], [1280, 420]], true); woods(k, [p.mid, k.dark(p.mid, 0.2)], -10, 1290, () => 560, 30, 56, 90);
        // Museum halls.
        k.rect(k.light(p.mid, 0.3), 790, 520, 500, 120); k.poly(p.c, [780, 522], [1300, 460], [1300, 522]); for (let u = 810; u < 1280; u += 44) k.rect(k.lit ? p.glow : p.near, u, 546, 32, 66);
        // The moon rocket, stage by stage.
        const stage = (r, a, b) => { k.rect(w, x - r, a, r * 2, b - a); k.rect(s, x + r * 0.35, a, r * 0.65, b - a); };
        stage(46, 372, 590); k.poly(w, [x - 46, 374], [x - 46, 366], [x + 46, 366], [x + 46, 374]); stage(46, 262, 368); k.poly(w, [x - 46, 264], [x - 30, 238], [x + 30, 238], [x + 46, 264]); k.poly(s, [x + 16, 264], [x + 11, 238], [x + 30, 238], [x + 46, 264]); stage(30, 172, 240); k.poly(w, [x - 30, 173], [x - 17, 134], [x + 17, 134], [x + 30, 173]); k.poly(s, [x + 10, 173], [x + 6, 134], [x + 17, 134], [x + 30, 173]); stage(17, 114, 135); k.poly(p.b, [x - 17, 115], [x - 4, 84], [x + 4, 84], [x + 17, 115]); k.line(p.b, 5, [x, 86], [x, 44]); 
        for (const [u, a, h, r] of [[-46, 374, 46, 46], [0, 420, 50, 46], [-46, 500, 60, 46], [0, 330, 34, 46], [-46, 280, 24, 46], [-30, 206, 26, 30], [0, 180, 26, 30]]) k.rect(d, x + u, a, r, h); k.rect(d, x - 46, 362, 92, 8);
        for (const e of [-1, 1]) { k.poly(e < 0 ? w : s, [x + e * 44, 540], [x + e * 80, 606], [x + e * 80, 622], [x + e * 44, 600]); }
        for (const u of [-34, 0, 34]) k.poly(p.ink, [x + u - 10, 590], [x + u + 10, 590], [x + u + 17, 624], [x + u - 17, 624]);
        // Its red gantry.
        const g = p.b; for (const u of [596, 634]) k.line(g, 6, [u, y], [u, 214]); for (let v = 220; v < 630; v += 36) { k.line(g, 4, [596, v], [634, v]); k.line(g, 3, [596, v + 36], [634, v]); } for (const v of [256, 366, 486]) k.line(g, 8, [634, v], [656, v]); k.line(g, 6, [580, 214], [680, 214]); k.line(g, 4, [615, 214], [615, 176]); if (k.lit) { k.glow(p.glow, x, 330, 280, 0.35); k.glow(p.b, 615, 176, 26, 0.9); }
        // Smaller rockets in the garden.
        for (const [u, top, r, z] of [[440, 390, 15, p.a], [330, 440, 12, p.pale], [210, 410, 17, p.c], [930, 350, 17, p.a], [1060, 420, 13, p.pale], [1170, 380, 16, p.b]]) { k.poly(z, [u - r, y], [u - r, top + 50], [u, top], [u + r, top + 50], [u + r, y]); k.poly(k.dark(z, 0.35), [u + r * 0.3, y], [u + r * 0.3, top + 20], [u + r, top + 50], [u + r, y]); k.rect(d, u - r, top + 90, r * 2, 14); for (const e of [-1, 1]) k.poly(k.dark(z, 0.2), [u + e * r, y - 60], [u + e * r * 2.3, y - 6], [u + e * r, y - 6]); }
        k.land(k.light(p.near, 0.2), [[0, y], [1280, y]]); k.disc(k.light(p.near, 0.5), x - 20, 664, 190, 20); k.land(k.dark(p.near, 0.15), [[0, 700], [420, 684], [900, 716], [1280, 690]], true); k.poly(k.light(p.near, 0.45), [650, 680], [730, 680], [900, 810], [520, 810]);
        for (const [u, h] of [[560, 40], [585, 27], [812, 44]]) { k.line(p.ink, h * 0.3, [u, 750], [u, 750 - h * 0.7]); k.disc(p.a, u, 750 - h, h * 0.16); } woods(k, [k.dark(p.near, 0.45), p.ink], -10, 420, q => 790 - (400 - q) * 0.08, 24, 44, 46); woods(k, [k.dark(p.near, 0.45), p.ink], 980, 1290, q => 800 - (q - 980) * 0.12, 24, 44, 40);
      } },
      { name: 'USS Alabama, Mobile Bay', sun: [800, 70], draw(k) {
        const { p } = k, h = k.mix(p.far, p.pale, 0.55), s = k.dark(h, 0.4), m = k.dark(h, 0.16), y = 610;
        k.land(p.far, [[0, 510], [300, 494], [700, 506], [1280, 490]], true); k.city(p.mid, 20, 330, 430, 480, { base: 520 }); k.water(520);
        // Superstructure: bridge tower, funnel, masts and rangefinders.
        k.rect(m, 520, 430, 480, 70); k.rect(s, 880, 430, 120, 70); k.rect(h, 590, 366, 300, 68); k.rect(s, 800, 366, 90, 68);
        k.poly(h, [630, 370], [640, 210], [716, 210], [730, 370]); k.poly(s, [690, 370], [688, 210], [716, 210], [730, 370]); for (const [v, a, b] of [[336, 612, 746], [292, 618, 738], [250, 624, 732]]) { k.rect(h, a, v, b - a, 14); k.rect(p.ink, a + 8, v + 14, b - a - 16, 6); }
        k.rect(h, 646, 172, 62, 40, 4); k.rect(s, 626, 160, 104, 16, 6); k.line(h, 7, [678, 162], [678, 66]); k.line(h, 4, [642, 104], [714, 104]); k.line(h, 3, [654, 82], [702, 82]); k.rect(h, 658, 126, 40, 20, 3);
        k.poly(m, [766, 370], [774, 236], [836, 236], [848, 370]); k.poly(s, [812, 370], [810, 236], [836, 236], [848, 370]); k.rect(p.ink, 770, 226, 70, 14, 4); k.line(h, 6, [880, 370], [880, 170]); k.line(h, 4, [852, 200], [908, 200]); k.rect(h, 858, 300, 48, 24, 4); 
        for (const u of [560, 612, 900, 950]) { k.rect(h, u, 410, 40, 26, 6); k.line(s, 4, [u + 6, 418], [u - 22, 404]); }
        // Great gun turrets, fore and aft.
        const gun = (x, v, e) => { for (const o of [0, 9, 18]) k.line(o ? s : h, 8, [x, v - 26 + o], [x + e * 158, v - 56 + o]); k.poly(h, [x - e * 66, v], [x - e * 66, v - 40], [x + e * 26, v - 44], [x + e * 50, v - 22], [x + e * 50, v]); k.poly(s, [x - e * 66, v], [x - e * 66, v - 12], [x + e * 50, v - 10], [x + e * 50, v]); k.rect(s, x - 44, v - 1, 88, 30); };
        gun(476, 440, -1); gun(330, 496, -1); gun(1080, 486, 1);
        k.poly(m, [70, 484], [240, 500], [1000, 504], [1290, 500], [1290, y], [170, y], [120, 560]); k.poly(s, [140, 580], [1290, 566], [1290, y], [170, y]); k.rect(p.b, 164, y - 12, 1130, 14); for (let u = 230; u < 1290; u += 40) k.disc(p.ink, u, 534, 4); k.line(k.alpha(p.pale, 0.6), 2.5, [92, 486], [678, 74], [880, 176], [1290, 480]); if (k.lit) for (let u = 560; u < 980; u += 34) k.rect(p.glow, u, 452, 10, 12);
        k.water(y); k.reflect(y, () => { k.rect(h, 160, 500, 1130, 110); k.rect(h, 590, 370, 260, 130); }, 0.12);
        // A pier with pelicans.
        for (let u = -20; u < 1290; u += 118) { k.rect(k.dark(p.near, 0.2), u, 690, 24, 110); k.rect(k.light(p.near, 0.4), u, 686, 24, 8); } k.rect(k.light(p.near, 0.15), 0, 740, 1280, 16); k.rect(k.dark(p.near, 0.25), 0, 756, 1280, 50);
        for (const [u, f] of [[228, false], [936, true]]) at(k, u, 688, 1, () => { k.blob(p.pale, [-26, -8], [-30, -34], [-10, -52], [14, -46], [38, -14], [46, 2], [20, -4], [-6, 0], [-26, -8]); k.blob(k.dark(p.pale, 0.4), [-4, -40], [16, -40], [40, -12], [46, 2], [16, -12], [-4, -40]); k.curve(p.pale, 11, [-16, -38], [-32, -56], [-14, -76], [-20, -88]); k.disc(p.pale, -20, -88, 10); k.poly(p.a, [-26, -92], [-70, -64], [-60, -56], [-24, -76]); k.disc(p.ink, -23, -91, 2); }, f);
      } },
    ] },

    mississippi: { name: 'Mississippi', base: 285, scheme: 'complementary', scenes: [
      { name: 'Jackson skyline', sun: [810, 85], draw(k) {
        const { p, rnd } = k, y = 600, w = p.pale;
        k.city(p.far, -10, 1290, 400, 500, { base: y }); k.city(p.mid, -10, 1290, 400, 520, { base: y, gap: [560, 850] });
        // The art deco tower, stepping up to its crown.
        const t = p.b, d = k.dark(t, 0.3); for (const [q, v] of [[58, 330], [48, 220], [37, 168], [25, 128]]) { k.rect(t, 612 - q, v, q * 2, y - v); k.rect(d, 612 + q * 0.4, v, q * 0.6, y - v); } for (let u = -40; u <= 36; u += 13) k.line(k.alpha(p.pale, 0.5), 3, [612 + u, Math.abs(u) > 34 ? 226 : Math.abs(u) > 24 ? 174 : 134], [612 + u, y]); k.windows(566, 226, 92, 370, 0.4); k.poly(k.light(t, 0.35), [587, 129], [612, 96], [637, 129]); k.line(k.light(t, 0.35), 4, [612, 98], [612, 56]);
        // The capitol and its eagle.
        const x = 768; capitol(k, x, 426, 0.88, w, p.a); k.poly(p.a, [x - 24, 176], [x - 5, 184], [x, 170], [x + 5, 184], [x + 24, 176], [x + 8, 194], [x - 8, 194]);
        k.rect(w, x - 190, 446, 380, y - 446); k.rect(k.dark(w, 0.3), x + 120, 446, 70, y - 446); k.rect(w, x - 196, 436, 392, 12); for (const e of [-1, 1]) k.dome(k.dark(w, 0.15), x + e * 160, 438, 34, 28); for (let u = -176; u < 180; u += 28) if (Math.abs(u + 7) > 80) for (const v of [466, 524]) k.rect(k.lit ? p.glow : p.near, x + u, v, 13, 34);
        k.rect(k.dark(w, 0.4), x - 74, 446, 148, y - 446); columns(k, w, x - 78, x + 78, 446, y, 6, 12); k.poly(w, [x - 90, 448], [x, 404], [x + 90, 448]); k.poly(k.dark(w, 0.3), [x - 60, 442], [x, 413], [x + 60, 442]);
        k.building(p.c, 1000, 340, 84, y); k.building(k.light(p.mid, 0.2), 1110, 300, 74, y); k.building(p.c, 400, 390, 80, y);
        k.rect(p.near, 0, 600, 1280, 40); woods(k, [k.dark(p.c, 0.4), k.dark(p.c, 0.25), p.near], -10, 1290, () => 610, 20, 38, 100); k.land(k.mix(p.near, p.c, 0.25), [[0, 632], [1280, 632]]);
        // Magnolias, up close.
        const leaf = (a, b, r, len) => at(k, a, b, 1, () => { k.c.rotate(r); k.blob(k.dark(p.c, 0.45), [0, 0], [len * 0.3, -len * 0.2], [len * 0.75, -len * 0.17], [len, 0], [len * 0.75, len * 0.17], [len * 0.3, len * 0.2], [0, 0]); k.blob(k.dark(p.c, 0.2), [0, 0], [len * 0.3, -len * 0.2], [len * 0.75, -len * 0.17], [len, 0], [0, 0]); k.line(k.light(p.c, 0.3), 2.5, [4, 0], [len * 0.94, 0]); });
        for (let i = 0; i < 46; i++) leaf(i * 29 - 20, 760 + rnd(-24, 40), rnd(-2.9, -0.2), rnd(90, 150));
        for (const [a, b, q] of [[210, 700, 1.2], [560, 742, 0.85], [930, 736, 0.95], [1170, 690, 1.15]]) at(k, a, b, q, () => { for (const [r, l, z] of [[-3.0, 104, 0.16], [-0.14, 104, 0.2], [-2.45, 100, 0.08], [-0.7, 100, 0.12], [-1.95, 92, 0.03], [-1.2, 92, 0.06], [2.7, 80, 0.1], [0.45, 80, 0.14], [1.57, 56, 0.05]]) { k.c.save(); k.c.rotate(r); k.blob(k.dark(w, z), [0, -10], [l * 0.4, -l * 0.36], [l * 0.85, -l * 0.28], [l, 0], [l * 0.85, l * 0.28], [l * 0.4, l * 0.36], [0, 10], [0, -10]); k.line(k.alpha(k.dark(w, 0.5), 0.35), 2, [20, 0], [l * 0.8, 0]); k.c.restore(); } k.disc(p.a, 0, -4, 17, 22); for (let i = 0; i < 14; i++) k.disc(p.b, rnd(-13, 13), rnd(-22, 12), 3); });
      } },
      { name: 'Riverboat at Natchez', sun: [820, 90], draw(k) {
        const { p, rnd } = k, w = p.pale, s = k.dark(w, 0.28), y = 610;
        k.land(p.far, [[0, 440], [300, 420], [620, 450], [1280, 430]], true); woods(k, [p.mid, k.dark(p.mid, 0.2)], -10, 1290, () => 512, 24, 44, 100); k.water(530);
        // Smoke, then two tall crowned stacks.
        for (const [a, b, r] of [[628, 84, 13], [662, 66, 19], [712, 54, 25], [776, 48, 31]]) k.disc(k.alpha(w, 0.4), a, b, r * 1.5, r * 0.8);
        for (const x of [584, 652]) { k.rect(k.dark(p.c, 0.3), x, 126, 24, 230); k.rect(k.light(p.c, 0.3), x + 3, 126, 5, 230); k.poly(p.a, [x - 1, 140], [x - 12, 106], [x - 4, 114], [x + 2, 102], [x + 12, 112], [x + 22, 102], [x + 28, 114], [x + 36, 106], [x + 25, 140]); k.rect(p.a, x - 3, 210, 30, 7); } k.line(p.a, 4, [608, 176], [652, 176]);
        // Three decks of white rail and posts.
        for (const [a, b, v, h] of [[380, 960, 508, 74], [420, 940, 424, 76], [470, 900, 346, 70]]) {
          k.rect(k.dark(w, 0.45), a + 18, v, b - a - 36, h); for (let u = a + 34; u < b - 40; u += 40) k.rect(k.lit ? p.glow : p.near, u, v + 16, 22, 40);
          k.rect(w, a - 8, v - 10, b - a + 16, 13); k.rect(p.b, a - 8, v + 2, b - a + 16, 4); for (let u = a; u <= b; u += 29) { k.rect(w, u - 2.5, v, 5, h); k.curve(w, 3.5, [u, v + 16], [u + 4, v + 6], [u + 14, v + 5], [u + 25, v + 6], [u + 29, v + 16]); } k.rect(w, a, v + h - 30, b - a, 4); for (let u = a; u < b; u += 9.7) k.rect(w, u, v + h - 28, 2, 28);
        }
        k.rect(w, 730, 258, 104, 80); k.rect(s, 800, 258, 34, 80); for (const u of [742, 772, 804]) k.rect(k.lit ? p.glow : p.near, u, 274, 22, 28); k.poly(p.b, [718, 260], [744, 234], [820, 234], [846, 260]); k.dome(p.a, 782, 236, 17, 20); k.line(p.a, 3, [782, 220], [782, 194]);
        k.poly(p.b, [320, 580], [990, 580], [980, y + 8], [360, y + 8]); k.rect(w, 322, 576, 668, 9);
        k.line(w, 6, [400, 580], [330, 440]); k.line(w, 3, [330, 440], [584, 250]); k.line(p.near, 8, [330, 560], [210, 590]);
        // The great red paddlewheel.
        const cx = 1052, cy = 520; k.disc(k.alpha(p.ink, 0.4), cx, cy, 98); for (const r of [98, 66]) k.ring(p.b, 9, cx, cy, r); for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; k.line(p.b, 5, [cx, cy], [cx + Math.cos(a) * 104, cy + Math.sin(a) * 104]); at(k, cx, cy, 1, () => { k.c.rotate(a); k.rect(k.light(p.b, 0.25), 84, -7, 24, 14); }); } k.disc(w, cx, cy, 14); k.poly(w, [940, 516], [1060, 510], [1060, 526], [940, 580]);
        k.water(612); for (let i = 0; i < 26; i++) k.disc(k.alpha(w, 0.35), rnd(960, 1200), rnd(608, 630), rnd(14, 38), rnd(6, 14)); k.reflect(616, () => { k.rect(w, 380, 420, 580, 170); k.rect(p.b, 340, 580, 650, 34); }, 0.25);
        // Cotton along the bank.
        k.land(k.dark(p.near, 0.3), [[-10, 716], [360, 744], [760, 736], [1290, 700]], true); for (let i = 0; i < 74; i++) { const x = i * 17.6 + rnd(-6, 6), h = rnd(40, 96), v = 812; k.line(k.dark(p.a, 0.5), 3, [x, v], [x + 3, v - h]); for (let j = 0; j < 3; j++) { const a = x + rnd(-13, 13), b = v - h * (0.5 + j * 0.27), r = rnd(5, 9); for (const [o, q] of [[-0.7, 0], [0.7, 0], [0, -0.8]]) k.disc(w, a + o * r, b + q * r, r); } }
      } },
      { name: 'Windsor Ruins', sun: [720, 104], draw(k) {
        const { p, rnd } = k, w = k.mix(p.pale, p.a, 0.25), s = k.dark(w, 0.42);
        woods(k, [p.far], -10, 1290, () => 450, 50, 90, 60); woods(k, [p.mid, k.dark(p.mid, 0.15)], -10, 1290, () => 540, 40, 70, 90);
        k.rect(p.mid, 0, 540, 1280, 70); k.land(k.mix(p.near, p.c, 0.35), [[0, 590], [500, 572], [1280, 590]], true);
        // Tall fluted columns with iron capitals, all that the fire left.
        const col = (x, top, base, r, z = w, broken) => { const h = base - top, d = k.dark(z, 0.42), q = h * 0.2;
          k.rect(z, x - r * 1.45, base - q, r * 2.9, q); k.rect(d, x + r * 0.6, base - q, r * 0.85, q); k.rect(z, x - r * 1.65, base - q - r * 0.3, r * 3.3, r * 0.4); for (let i = 0; i < 9; i++) k.rect(k.alpha(d, 0.6), x - r * 1.3 + rnd(0, r * 1.7), base - rnd(8, q - 8), r * 0.5, 4);
          const c0 = top + (broken ? 0 : r * 2.1); k.poly(z, [x - r, base - q], [x - r * 0.86, c0], ...(broken ? [[x - r * 0.3, c0 - r], [x, c0 + r * 0.3], [x + r * 0.5, c0 - r * 0.5]] : []), [x + r * 0.86, c0], [x + r, base - q]); k.poly(d, [x + r * 0.35, base - q], [x + r * 0.3, c0 + 4], [x + r * 0.86, c0], [x + r, base - q]); for (const o of [-0.55, -0.15, 0.2]) k.line(k.alpha(d, 0.75), r * 0.09, [x + r * o, base - q - 6], [x + r * o * 0.9, c0 + 8]);
          if (!broken) { k.poly(z, [x - r * 0.86, c0], [x - r * 1.15, top + r * 1.1], [x - r * 1.6, top + r * 0.35], [x + r * 1.6, top + r * 0.35], [x + r * 1.15, top + r * 1.1], [x + r * 0.86, c0]); k.poly(d, [x + r * 0.3, c0], [x + r * 0.5, top + r * 0.35], [x + r * 1.6, top + r * 0.35], [x + r * 1.15, top + r * 1.1], [x + r * 0.86, c0]); for (const o of [-0.8, -0.27, 0.27, 0.8]) { k.ring(d, r * 0.12, x + r * o, top + r * 1.45, r * 0.27, r * 0.45, Math.PI, 0); k.ring(d, r * 0.12, x + r * o * 1.15, top + r * 0.85, r * 0.27, r * 0.35, Math.PI, 0); } k.rect(z, x - r * 1.75, top, r * 3.5, r * 0.4); } };
        const back = k.mix(w, p.far, 0.5); for (const [x, t] of [[470, 330], [556, 250], [738, 236], [905, 226], [1000, 236], [1100, 240]]) col(x, t, 590, 15, back); k.rect(back, 893, 214, 220, 15);
        for (const [x, t, b, r, z] of [[642, 86, 650, 29], [798, 112, 632, 26], [950, 90, 654, 29], [1130, 76, 676, 33]]) col(x, t, b, r, w, z); col(300, 420, 636, 26, w, true); col(120, 470, 660, 29, w, true); k.rect(w, 926, 62, 252, 28); k.rect(s, 926, 80, 252, 9); k.poly(w, [926, 64], [960, 48], [1010, 58], [1060, 44], [1110, 58], [1150, 46], [1178, 64]);
        if (k.lit) k.glow(p.glow, 700, 500, 300, 0.25);
        // Vines, fallen stone, and a deer passing through.
        for (const [x, v] of [[642, 560], [1130, 470], [300, 500], [950, 600]]) for (let i = 0; i < 22; i++) k.disc(k.dark(p.c, i % 2 ? 0.2 : 0.4), x - 20 + rnd(-14, 34) * (i / 22), v + i * 6 + rnd(-8, 8), rnd(6, 12)); for (let i = 0; i < 16; i++) { const x = rnd(40, 1240), v = rnd(660, 700), q = rnd(12, 30); k.poly(i % 2 ? w : k.dark(w, 0.2), [x - q, v], [x - q * 0.7, v - q * 0.7], [x + q * 0.6, v - q * 0.8], [x + q, v]); }
        at(k, 470, 690, 1, () => { const z = p.b, d = k.dark(z, 0.35); k.line(d, 7, [-30, -60], [-28, -30], [-33, 0]); k.line(d, 7, [32, -60], [40, -32], [34, 0]); k.blob(z, [-44, -84], [-20, -94], [26, -92], [48, -84], [48, -62], [26, -52], [-26, -50], [-44, -62], [-44, -84]); k.line(z, 8, [-38, -60], [-38, -30], [-41, 0]); k.line(z, 8, [40, -64], [48, -32], [43, 0]); k.poly(z, [-46, -70], [-72, -122], [-56, -130], [-24, -90]); k.poly(z, [-60, -138], [-92, -118], [-90, -110], [-62, -114]); k.poly(z, [-60, -134], [-46, -148], [-52, -128]); k.poly(p.pale, [46, -86], [58, -76], [50, -62]); k.curve(p.pale, 3.5, [-62, -136], [-58, -166], [-76, -182]); k.curve(p.pale, 3.5, [-60, -136], [-44, -160], [-46, -186]); k.line(p.pale, 3, [-60, -160], [-70, -166]); k.line(p.pale, 3, [-48, -158], [-36, -170]); });
        k.land(k.dark(p.near, 0.3), [[0, 730], [420, 706], [860, 740], [1280, 716]], true); grass(k, k.dark(p.near, 0.4), 0, 1280, () => 740, 20, 56, 8); grass(k, p.ink, 0, 1280, () => 806, 26, 76, 9);
      } },
    ] },

    tennessee: { name: 'Tennessee', base: 245, scheme: 'analogous', scenes: [
      { name: 'Nashville skyline', sun: [800, 90], draw(k) {
        const { p } = k, y = 580, x = 680;
        k.city(p.far, -10, 1290, 390, 500, { base: y }); k.city(p.mid, -10, 1290, 370, 510, { base: y, gap: [600, 760] });
        // The tower with two pointed spires.
        const t = p.b, d = k.dark(t, 0.32), l = k.light(t, 0.4);
        k.rect(t, x - 70, 290, 140, y - 290); k.rect(d, x + 34, 290, 36, y - 290); k.poly(t, [x - 62, 292], [x - 62, 196], [x - 50, 168], [x + 50, 168], [x + 62, 196], [x + 62, 292]); k.poly(d, [x + 30, 292], [x + 30, 168], [x + 50, 168], [x + 62, 196], [x + 62, 292]);
        k.poly(l, [x - 34, y], [x - 34, 230], [x - 20, 196], [x + 20, 196], [x + 34, 230], [x + 34, y]); for (let u = -26; u <= 26; u += 13) k.line(k.alpha(p.near, 0.5), 3, [x + u, 216], [x + u, y]); for (let v = 250; v < y; v += 28) k.line(k.alpha(p.near, 0.35), 3, [x - 34, v], [x + 34, v]);
        for (const e of [-1, 1]) { k.poly(e < 0 ? t : d, [x + e * 62, 200], [x + e * 52, 110], [x + e * 47, 40], [x + e * 42, 110], [x + e * 20, 170], [x + e * 20, 200]); if (k.lit) k.glow(p.glow, x + e * 47, 60, 30, 0.7); } k.poly(l, [x - 20, 170], [x, 146], [x + 20, 170]); k.windows(x - 68, 300, 34, 270, 0.5); k.windows(x + 36, 300, 32, 270, 0.4);
        k.building(p.a, 546, 330, 60, y); k.building(p.c, 786, 270, 66, y); k.poly(p.c, [786, 271], [819, 236], [852, 271]); k.building(k.light(p.mid, 0.25), 880, 320, 84, y); k.building(p.a, 1010, 280, 72, y); k.building(k.light(p.mid, 0.2), 400, 390, 80, y);
        // Brick riverfront warehouses, then the river and the old truss bridge.
        for (let i = 0; i < 15; i++) { const u = i * 88 - 20, v = 520 + (i * 29 % 26), z = k.mix(p.near, [p.a, p.b, p.c][i % 3], 0.4); k.rect(z, u, v, 86, 620 - v); k.rect(k.light(z, 0.3), u - 2, v - 6, 90, 8); for (let q = 10; q < 74; q += 19) for (const m of [16, 50]) k.rect(k.lit && (i + q + m) % 3 ? p.glow : p.ink, u + q, v + m, 10, 20); }
        k.water(616); const br = k.light(p.a, 0.1); truss(k, br, -60, 330, 626, 700, 6, 6); truss(k, br, 330, 950, 590, 700, 10, 7); truss(k, br, 950, 1340, 626, 700, 6, 6); k.rect(k.dark(br, 0.35), 0, 698, 1280, 15); if (k.lit) for (let u = 20; u < 1280; u += 48) k.disc(p.glow, u, 690, 4);
        for (const u of [330, 950]) { k.poly(k.light(p.near, 0.4), [u - 24, 712], [u + 24, 712], [u + 34, 810], [u - 34, 810]); k.poly(k.dark(p.near, 0.1), [u + 6, 712], [u + 24, 712], [u + 34, 810], [u + 8, 810]); }
      } },
      { name: 'Great Smoky Mountains', sun: [585, 76], draw(k) {
        const { p, rnd } = k;
        // Ridge behind ridge, with mist lying between.
        const R = [[230, 60, p.far, 0.22], [300, 46, p.far, 0], [366, 44, k.mix(p.far, p.mid, 0.6), 0], [430, 40, p.mid, 0], [500, 34, k.mix(p.mid, p.near, 0.6), 0]];
        R.forEach(([y, h, z, f], i) => { const pts = range(17, j => { const x = j * 84 - 30; return [x, y + (x < 520 ? 74 - i * 16 : 0) - h * (Math.sin(j * 0.9 + i * 1.8) + 0.6 * Math.sin(j * 1.9 + i)) * (x < 520 ? 0.45 : 1) - (i === 0 ? 92 * Math.exp(-(((x - 700) / 130) ** 2)) : 0)]; }); k.land(f ? k.light(z, f) : z, pts, true); for (let j = 0; j < 7; j++) k.disc(k.alpha(p.pale, 0.09), rnd(0, 1280), y + 74, rnd(130, 270), rnd(10, 22)); });
        const fall = [p.a, p.b, p.c, k.dark(p.a, 0.25), k.dark(p.b, 0.25), k.dark(p.c, 0.3)]; woods(k, fall, -10, 1290, () => 580, 22, 42, 130); k.pines(k.dark(p.near, 0.25), -10, 1290, 630, 60, 120, 60);
        k.land(k.mix(p.near, p.a, 0.35), [[0, 624], [420, 610], [900, 622], [1280, 606]], true);
        // A log cabin with its chimney smoking.
        const lg = k.mix(p.a, p.pale, 0.2), ld = k.dark(p.a, 0.5); k.poly(k.light(p.near, 0.45), [868, 676], [874, 520], [882, 500], [912, 500], [918, 520], [926, 676]); for (let i = 0; i < 22; i++) k.rect(k.alpha(p.ink, 0.4), 878 + rnd(0, 34), rnd(512, 664), 13, 5, 2); k.rect(lg, 916, 578, 216, 98); for (let v = 578; v < 676; v += 16) k.rect(ld, 916, v + 11, 216, 4); k.rect(p.ink, 1000, 606, 38, 70); k.rect(k.lit ? p.glow : p.ink, 1066, 606, 34, 30); k.poly(k.dark(p.near, 0.2), [896, 584], [936, 516], [1112, 516], [1154, 584]); for (let u = 0; u < 7; u++) k.line(k.light(p.near, 0.2), 2.5, [946 + u * 26, 520], [918 + u * 34, 580]); [[898, 480, 10], [908, 456, 15], [926, 424, 21], [952, 390, 27]].forEach(([a, b, r]) => k.disc(k.alpha(p.pale, 0.3), a, b, r * 1.2, r * 0.8)); if (k.lit) k.glow(p.glow, 1083, 620, 70, 0.6);
        // A mother bear and her cub.
        const bear = (x, y, s, f) => at(k, x, y, s, () => { const z = p.ink, l = k.light(p.ink, 0.16); k.poly(l, [-22, -34], [-6, -34], [-8, 0], [-24, 0]); k.poly(l, [38, -36], [56, -36], [52, 0], [36, 0]); k.blob(z, [-94, -52], [-88, -64], [-70, -76], [-62, -80], [-44, -82], [-20, -88], [10, -86], [44, -88], [70, -72], [76, -44], [74, -20], [76, 0], [54, 0], [54, -22], [42, -36], [10, -30], [-22, -32], [-28, -16], [-28, 0], [-50, 0], [-48, -24], [-52, -44], [-68, -46], [-84, -44], [-94, -46], [-94, -52]); k.disc(z, -60, -80, 8); k.disc(z, -46, -82, 8); k.disc(p.a, -90, -53, 8, 6); k.disc(z, -96, -55, 3.5); k.disc(p.pale, -75, -65, 2.2); }, f);
        k.land(k.dark(k.mix(p.near, p.a, 0.2), 0.1), [[0, 704], [380, 684], [820, 706], [1280, 690]], true); const lit = k.light(k.mix(p.near, p.a, 0.5), 0.25); k.disc(lit, 560, 740, 330, 34); bear(620, 744, 1.55); bear(400, 748, 0.8);
        for (let u = -10, i = 0; u < 1290; u += 66, i++) if (u < 300 || u > 800) { const v = 770; k.line(k.light(p.near, 0.35), 9, [u, v + (i % 2 ? 0 : 14)], [u + 72, v + (i % 2 ? 14 : 0)]); k.line(k.light(p.near, 0.2), 9, [u, v - 18 + (i % 2 ? 0 : 14)], [u + 72, v - 18 + (i % 2 ? 14 : 0)]); }
        grass(k, k.dark(p.near, 0.5), 0, 1280, () => 806, 16, 48, 10); k.pine(p.ink, 70, 806, 330); k.pine(p.ink, 160, 812, 230); k.pine(p.ink, 1230, 806, 300);
      } },
      { name: 'Memphis bridge', sun: [810, 90], draw(k) {
        const { p, rnd } = k, deck = 440, a = p.a, lt = k.light(a, 0.3);
        k.city(p.far, 850, 1290, 380, 460, { base: 560 }); k.land(p.far, [[0, 520], [420, 508], [1280, 520]], true);
        // The steel pyramid on the shore.
        k.poly(k.light(p.c, 0.2), [900, 560], [1050, 330], [1100, 560]); k.poly(k.dark(p.c, 0.2), [1050, 330], [1100, 560], [1210, 560]); for (const t of [0.25, 0.5, 0.75]) { k.line(k.alpha(p.pale, 0.5), 2.5, [1050 - 150 * t, 330 + 230 * t], [1050 + 50 * t, 330 + 230 * t], [1050 + 160 * t, 330 + 230 * t]); }
        woods(k, [p.near, k.dark(p.near, 0.2)], 820, 1290, () => 566, 14, 26, 50); woods(k, [p.mid], -10, 300, () => 524, 14, 24, 30); k.water(556);
        // Two arches side by side, like a great letter M.
        const arch = (x0, x1, top) => { const n = 14, X = i => x0 + (x1 - x0) * i / n, up = i => deck - (deck - top) * (1 - (2 * i / n - 1) ** 2), low = i => deck - (deck - top - 48) * (1 - (2 * i / n - 1) ** 2) * 1; for (let i = 1; i < n; i++) { k.line(k.alpha(lt, 0.9), 3, [X(i), low(i)], [X(i), deck]); k.line(a, 4, [X(i), up(i)], [X(i), low(i)]); if (i < n - 1) k.line(a, 3.5, i < n / 2 ? [X(i), low(i)] : [X(i), up(i)], i < n / 2 ? [X(i + 1), up(i + 1)] : [X(i + 1), low(i + 1)]); } k.curve(a, 13, ...range(n + 1, i => [X(i), up(i)])); k.curve(k.dark(a, 0.2), 9, ...range(n + 1, i => [X(i), low(i)])); if (k.lit) for (let i = 0; i <= n * 2; i++) { const u = i / 2; k.disc(p.glow, X(u), up(u), 4.5); } };
        arch(340, 790, 176); arch(790, 1240, 176);
        k.rect(lt, -10, deck - 4, 1300, 8); k.rect(k.dark(a, 0.3), -10, deck + 4, 1300, 16); for (const u of [110, 340, 790, 1240]) { k.poly(k.light(p.near, 0.45), [u - 20, deck + 20], [u + 20, deck + 20], [u + 28, 600], [u - 28, 600]); k.poly(k.dark(p.near, 0.1), [u + 5, deck + 20], [u + 20, deck + 20], [u + 28, 600], [u + 7, 600]); }
        // A tow pushing barges upriver.
        for (const u of [330, 478, 626]) { k.poly(p.ink, [u, 676], [u + 144, 676], [u + 138, 704], [u + 6, 704]); k.dome(k.mix(p.near, p.b, 0.5), u + 72, 677, 60, 15); } k.poly(p.ink, [776, 668], [900, 668], [890, 706], [778, 706]); k.rect(p.pale, 790, 632, 82, 37); k.rect(p.pale, 802, 602, 48, 32); k.rect(p.b, 796, 596, 60, 8); k.rect(k.lit ? p.glow : p.ink, 808, 610, 36, 12); for (let u = 798; u < 866; u += 17) k.rect(k.lit ? p.glow : p.ink, u, 642, 9, 12); k.rect(p.b, 858, 606, 9, 28); for (let i = 0; i < 9; i++) k.disc(k.alpha(p.pale, 0.4), 900 + i * 16, 704, 16 - i, 5);
        k.land(k.dark(p.near, 0.35), [[0, 740], [300, 756], [640, 790], [900, 776], [1280, 736]], true); grass(k, p.ink, 0, 1280, x => 770 + 30 * Math.sin(Math.PI * x / 1280), 24, 84, 8); k.tree(k.dark(p.c, 0.45), 110, 790, 240); k.tree(k.dark(p.c, 0.45), 1190, 790, 260);
      } },
    ] },
  });
})();
