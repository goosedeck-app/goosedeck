{
  // Shared shapes for these ten states.
  const at = (k, x, y, sx, sy, f) => { k.c.save(); k.c.translate(x, y); k.c.scale(sx, sy); f(); k.c.restore(); };
  // A tower of centered tiers, widest first: [half width, top].
  const tiers = (k, color, x, base, list, much = 0.35) => list.forEach(([w, top], i) => { const b = i ? list[i - 1][1] : base; k.rect(color, x - w, top, w * 2, b - top + 1); k.rect(k.dark(color, 0.25), x + w * 0.3, top, w * 0.7, b - top + 1); k.windows(x - w, top, w * 2, b - top, much); });
  // A triangle roof or spire with its right side in shade.
  const cone = (k, color, x, base, half, top) => { k.poly(color, [x - half, base], [x, top], [x + half, base]); k.poly(k.dark(color, 0.3), [x + half * 0.25, base], [x, top], [x + half, base]); };
  const person = (k, x, base, h, shirt) => { k.rect(k.p.ink, x - h * 0.11, base - h * 0.48, h * 0.22, h * 0.48); k.rect(shirt, x - h * 0.15, base - h * 0.82, h * 0.3, h * 0.42, h * 0.08); k.disc(k.p.pale, x, base - h * 0.91, h * 0.1); };
  const leaves = (k, colors, n, x0, x1, y0, y1, r0, r1) => { for (let i = 0; i < n; i++) { const r = k.rnd(r0, r1); k.disc(colors[i % colors.length], k.rnd(x0, x1), k.rnd(y0, y1), r, r * 0.9); } };
  const horse = (k, x, y, s, coat, silks) => at(k, x, y, s, s, () => {
    const dk = k.dark(coat, 0.4);
    k.line(dk, 9, [40, 8], [70, 34], [104, 30]); k.line(dk, 9, [-46, 6], [-62, 38], [-100, 44]);
    k.curve(dk, 11, [-64, -14], [-92, -30], [-112, -22], [-134, -4]);
    k.disc(coat, 0, -2, 60, 23); k.disc(coat, 40, -6, 27, 27); k.disc(coat, -42, -6, 29, 27);
    k.poly(coat, [30, -26], [80, -66], [100, -50], [64, 6]); k.poly(coat, [78, -66], [90, -74], [130, -46], [126, -34], [112, -34], [92, -44]); k.poly(coat, [80, -64], [84, -82], [92, -70]);
    k.line(dk, 7, [34, -30], [78, -68]);
    k.line(coat, 13, [-48, 6], [-74, 24]); k.line(coat, 8, [-74, 24], [-94, 16], [-124, 26]); k.line(coat, 13, [48, 6], [86, 10]); k.line(coat, 8, [86, 10], [112, -2], [136, 10]);
    k.line(k.p.pale, 9, [2, -26], [22, -34], [10, -12]); k.poly(silks, [-14, -40], [20, -66], [40, -58], [44, -44], [10, -34]); k.line(silks, 8, [32, -56], [54, -42]); k.disc(k.p.pale, 42, -68, 10); k.dome(silks, 42, -69, 12, 11);
  });
  const cow = (k, x, y, s, flip) => at(k, x, y, s * (flip ? -1 : 1), s, () => {
    const { p } = k, w = p.pale;
    for (const u of [-58, -40, 40, 56]) k.rect(u === -40 || u === 40 ? k.dark(w, 0.35) : w, u - 6, 20, 12, 62); for (const u of [-58, -40, 40, 56]) k.rect(p.ink, u - 6, 76, 12, 7);
    k.curve(w, 4, [-70, -26], [-84, -10], [-80, 34]); k.rect(w, -72, -36, 140, 66, 20); k.disc(p.b, -26, 32, 15, 9);
    k.poly(w, [50, -34], [84, -62], [104, -42], [66, 12]); k.poly(w, [78, -66], [104, -64], [128, -30], [118, -20], [92, -32]); k.disc(p.b, 121, -26, 9, 7); k.poly(p.ink, [80, -62], [62, -66], [72, -50]); k.disc(p.ink, 100, -50, 3.5);
    k.blob(p.ink, [-60, -36], [-20, -40], [-14, -10], [-36, 10], [-62, -4], [-60, -36]); k.blob(p.ink, [12, -36], [44, -36], [40, -8], [20, 4], [6, -14], [12, -36]); k.poly(p.ink, [80, -66], [98, -65], [94, -40], [84, -46]);
  });

  art.add('usa', {
    ohio: { name: 'Ohio', base: 350, scheme: 'split', scenes: [
      { name: 'Cleveland skyline', sun: [690, 90], draw(k) {
        const { p } = k;
        k.city(p.far, -10, 1290, 430, 570); k.city(p.mid, -10, 1290, 440, 610, { gap: [560, 830] });
        tiers(k, k.dark(p.c, 0.1), 700, 690, [[36, 300]]); // 200 Public Square, with its sloped top
        k.poly(p.c, [664, 301], [690, 270], [736, 270], [736, 301]);
        // Key Tower: a tall shaft, a pyramid and a mast.
        tiers(k, p.b, 785, 690, [[44, 190], [36, 168]]); cone(k, p.pale, 785, 168, 36, 96); k.rect(p.pale, 783.5, 50, 3, 50);
        for (const x of [757, 771, 785]) k.rect(k.dark(p.b, 0.3), x, 200, 3, 480);
        // Terminal Tower: a stone shaft, setbacks, a columned drum and a cone.
        tiers(k, p.a, 605, 690, [[74, 520], [50, 470], [35, 270], [28, 236], [21, 206]]); cone(k, p.a, 605, 206, 21, 140); k.rect(p.pale, 603.5, 112, 3, 32);
        for (let x = 590; x < 622; x += 7) k.rect(k.dark(p.a, 0.5), x, 212, 3, 22); k.rect(p.pale, 567, 268, 76, 4); k.rect(p.pale, 574, 234, 62, 4);
        if (k.lit) { k.glow(p.glow, 605, 210, 80, 0.4); k.glow(p.glow, 785, 130, 80, 0.35); }
        k.city(p.near, -10, 1290, 560, 650, { base: 690, gap: [150, 450] }); k.rect(p.ink, 0, 684, 1280, 30);
        // The Rock and Roll Hall of Fame on the lakefront.
        k.building(p.pale, 300, 520, 46, 690, 0.1); k.rect(p.pale, 366, 620, 74, 70); k.disc(k.dark(p.pale, 0.2), 403, 620, 37, 9);
        k.poly(k.light(p.water, 0.35), [140, 690], [292, 548], [400, 690]); k.poly(k.dark(p.water, 0.1), [292, 548], [400, 690], [318, 690]);
        for (let i = 1; i < 6; i++) { const t = i / 6; k.line(k.alpha(p.pale, 0.7), 2, [140 + 152 * t, 690 - 142 * t], [140 + 178 * t, 690]); k.line(k.alpha(p.pale, 0.7), 2, [292 - 152 * t, 548 + 142 * t], [292 + 26 * t, 548 + 142 * t]); }
        k.water();
        k.poly(p.pale, [930, 748], [930, 640], [990, 742]); k.poly(p.b, [924, 748], [924, 660], [886, 742]); k.poly(p.ink, [880, 752], [1000, 752], [980, 770], [900, 770]);
      } },
      { name: 'Cedar Point', sun: [1090, 120], draw(k) {
        const { p } = k, base = 668;
        k.wash(560, 800, p.water, k.dark(p.water, 0.3)); k.land(p.mid, [[0, 600], [300, 588], [700, 596], [1280, 584]], true);
        leaves(k, [p.mid, k.dark(p.mid, 0.15)], 60, 0, 1280, 596, 640, 16, 34);
        // The giant wheel.
        k.poly(p.mid, [1050, 470], [1062, 470], [1104, base], [1090, base]); k.poly(p.mid, [1050, 470], [1062, 470], [1020, base], [1006, base]);
        for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, x = 1056 + 128 * Math.cos(a), y = 470 + 128 * Math.sin(a); k.line(k.alpha(p.pale, 0.6), 2, [1056, 470], [x, y]); k.disc([p.a, p.b, p.c][i % 3], x, y + 6, 11); } k.ring(p.pale, 5, 1056, 470, 128); k.ring(p.pale, 2, 1056, 470, 108);
        // The top-hat tower, straight up and straight down.
        for (let y = 110; y < base; y += 34) { k.line(p.c, 2.5, [800, y], [826, y + 34]); k.line(p.c, 2.5, [826, y], [800, y + 34]); }
        k.line(p.c, 4, [800, 96], [800, base]); k.line(p.c, 4, [826, 96], [826, base]); k.ring(p.b, 8, 813, 92, 30, 44, Math.PI, 0); k.line(p.b, 8, [783, 92], [783, base]); k.line(p.b, 8, [843, 92], [843, base]);
        // The lift hill, the drop and the hills after it, all on one track.
        const y = x => x < 610 ? 660 - 570 * Math.pow((x - 250) / 360, 1.12) : x < 740 ? 90 + 540 * (0.5 - 0.5 * Math.cos(Math.PI * (x - 610) / 130)) : x < 900 ? 630 - 250 * Math.sin(Math.PI * (x - 740) / 160) ** 2 : 630 - 130 * Math.sin(Math.PI * (x - 900) / 190) ** 2;
        for (let x = 274; x < 1280; x += 24) { const t = y(x); if (t > 640) continue; k.line(p.pale, 3, [x, t], [x, base]); for (let v = Math.ceil(t / 48) * 48; v < base - 24; v += 48) if (y(x + 24) < v) k.line(k.alpha(p.pale, 0.5), 2, [x, v], [x + 24, v + 48]); }
        const run = []; for (let x = 250; x <= 1290; x += 6) run.push([x, y(x)]); k.line(k.dark(p.a, 0.4), 13, ...run); k.line(p.a, 7, ...run);
        for (let i = 0; i < 6; i++) { const x = 614 + i * 10 + i * i * 0.6, v = y(x), a = Math.atan2(y(x + 4) - y(x - 4), 8); k.c.save(); k.c.translate(x, v); k.c.rotate(a); k.rect(p.b, -8, -17, 17, 13, 3); k.disc(p.pale, 0, -20, 4); k.c.restore(); }
        k.rect(p.near, 0, base - 8, 1280, 30); for (const [x, w, q] of [[60, 120, p.a], [200, 90, p.b], [900, 110, p.a], [1160, 100, p.c]]) { k.rect(p.pale, x, base - 34, w, 40); k.poly(q, [x - 10, base - 32], [x + w / 2, base - 72], [x + w + 10, base - 32]); }
        k.land(k.mix(p.pale, p.a, 0.3), [[0, 700], [340, 684], [820, 702], [1280, 682]], true); k.land(p.water, [[0, 768], [300, 748], [760, 772], [1280, 744]], true); k.curve(p.pale, 5, [0, 768], [300, 748], [760, 772], [1280, 744]);
        [[120, p.b], [420, p.a], [960, p.c]].forEach(([x, q]) => { k.line(p.ink, 4, [x, 738], [x + 8, 680]); k.dome(q, x + 9, 690, 44, 26); k.dome(p.pale, x + 9, 690, 16, 26); });
        if (k.lit) { run.forEach(([x, v], i) => { if (i % 4 === 0) k.disc(p.glow, x, v, 2.5); }); k.glow(p.glow, 1056, 470, 190, 0.3); }
      } },
      { name: 'Hocking Hills', sun: false, draw(k) {
        const { p, rnd } = k, rock = p.a, shade = k.dark(p.a, 0.62);
        k.pines(p.far, 520, 1290, 250, 90, 190, 34); k.pines(p.mid, -10, 1290, 340, 60, 110, 30);
        const rim = [[0, 372], [180, 352], [360, 330], [500, 262], [600, 216], [690, 226], [800, 206], [960, 232], [1120, 210], [1280, 224]];
        k.land(rock, rim); k.line(k.light(rock, 0.4), 7, ...rim);
        for (let i = 0; i < 26; i++) { const x = rnd(-60, 1240), y = rnd(x < 520 ? 400 : 290, 600); k.curve(k.alpha(k.dark(rock, 0.4), 0.55), rnd(2, 6), [x, y], [x + 70, y + rnd(-8, 8)], [x + 170, y + 5]); }
        // The great hollow under the ledge.
        k.blob(shade, [90, 690], [110, 540], [260, 420], [470, 350], [700, 318], [930, 338], [1110, 400], [1220, 540], [1240, 690], [90, 690]);
        k.blob(k.mix(shade, p.ink, 0.45), [200, 690], [230, 580], [400, 480], [700, 420], [960, 470], [1110, 570], [1140, 690], [200, 690]);
        for (let i = 0; i < 5; i++) k.curve(k.alpha(rock, 0.3), 4, [250 - i * 16, 560 - i * 28], [450, 450 - i * 22], [700, 400 - i * 16], [960, 440 - i * 18], [1100, 540 - i * 26]);
        k.poly(k.alpha(p.pale, 0.35), [672, 226], [712, 226], [742, 650], [650, 650]); k.poly(p.pale, [680, 224], [703, 224], [716, 650], [672, 650]); for (let i = 0; i < 7; i++) k.line(k.alpha(p.water, 0.5), 2, [683 + i * 3, 236 + i * 9], [676 + i * 6, 640]);
        k.land(k.dark(rock, 0.42), [[0, 640], [240, 660], [520, 650], [900, 656], [1280, 630]], true); k.disc(p.water, 690, 682, 250, 32); k.disc(k.light(p.water, 0.35), 692, 668, 90, 13); for (let i = 0; i < 9; i++) k.disc(k.alpha(p.pale, 0.2), rnd(640, 750), rnd(636, 668), rnd(20, 44), rnd(10, 20));
        person(k, 890, 690, 62, p.b); person(k, 926, 692, 46, p.c);
        k.land(p.ink, [[0, 742], [300, 768], [700, 752], [1280, 736]], true); for (const [x, h] of [[40, 560], [150, 400], [1220, 640], [1130, 420]]) k.pine(p.ink, x, 780, h * 0.8);
        for (let i = 0; i < 26; i++) { const x = rnd(220, 1080), y = rnd(764, 790); for (const a of [-1, -0.5, 0, 0.5, 1]) k.curve(k.dark(p.b, 0.25), 3, [x, y], [x + a * 14, y - 22], [x + a * 32, y - 16]); }
      } },
    ] },

    michigan: { name: 'Michigan', base: 215, scheme: 'complementary', scenes: [
      { name: 'Detroit skyline', sun: [600, 100], draw(k) {
        const { p } = k;
        // The Ambassador Bridge, downriver.
        for (const x of [90, 330]) { k.rect(p.mid, x - 9, 400, 6, 312); k.rect(p.mid, x + 5, 400, 6, 312); for (let y = 410; y < 600; y += 40) k.rect(p.mid, x - 6, y, 14, 5); }
        k.curve(p.mid, 4, [90, 402], [210, 640], [330, 402]); k.line(p.mid, 4, [90, 402], [-10, 560]); k.line(p.mid, 4, [330, 402], [450, 620]); k.rect(p.mid, -10, 604, 480, 8); for (let x = 106; x < 330; x += 16) k.line(p.mid, 1.5, [x, 604], [x, 402 + 119 * (1 - ((x - 210) / 120) ** 2)]);
        k.city(p.far, 380, 1290, 420, 560); k.city(p.mid, 410, 1290, 430, 600, { gap: [500, 850] });
        // Ally Detroit Center with its steep gables, and the Penobscot's stepped top and ball.
        tiers(k, p.c, 508, 712, [[38, 372]]); k.poly(p.c, [470, 373], [470, 350], [489, 318], [508, 350], [527, 318], [546, 350], [546, 373]);
        tiers(k, k.light(p.mid, 0.25), 960, 712, [[44, 430], [34, 400], [24, 372], [14, 350]]); k.rect(p.pale, 958.5, 300, 3, 50); k.disc(p.b, 960, 298, 8);
        // The Renaissance Center: four round towers around a taller one.
        const drum = (x, top, w, color) => { k.rect(color, x - w, top, w * 2, 712 - top); k.rect(k.light(color, 0.3), x - w * 0.7, top, w * 0.3, 712 - top); k.rect(k.dark(color, 0.2), x + w * 0.2, top, w * 0.8, 712 - top); k.rect(k.dark(color, 0.42), x + w * 0.62, top, w * 0.38, 712 - top); k.windows(x - w, top, w * 2, 712 - top, 0.4); k.rect(k.dark(color, 0.5), x - w, top + 12, w * 2, 7); k.disc(k.light(color, 0.35), x, top, w, 5); };
        const back = k.dark(p.a, 0.22); drum(628, 262, 32, back); drum(772, 262, 32, back); drum(700, 108, 41, p.a); drum(592, 278, 34, p.a); drum(808, 278, 34, p.a);
        k.rect(p.pale, 672, 92, 56, 16, 4); k.rect(k.dark(p.a, 0.5), 540, 640, 320, 72); k.rect(p.pale, 540, 636, 320, 6); k.windows(540, 646, 320, 60, 0.7);
        if (k.lit) k.glow(p.glow, 700, 100, 100, 0.45);
        k.water(); k.reflect(712, () => { k.rect(p.a, 659, 560, 82, 152); k.rect(p.a, 558, 620, 68, 92); k.rect(p.a, 774, 620, 68, 92); }, 0.3);
        // A lake freighter: long hull, house at the stern.
        k.poly(p.ink, [880, 736], [1262, 736], [1250, 766], [896, 766]); k.rect(p.b, 884, 733, 376, 7); k.rect(p.pale, 1192, 700, 56, 34, 2); k.rect(p.b, 1222, 680, 14, 22); k.rect(p.pale, 896, 710, 34, 24, 2); for (let x = 950; x < 1180; x += 26) k.rect(k.dark(p.pale, 0.4), x, 727, 18, 7);
      } },
      { name: 'Mackinac Bridge', sun: [800, 110], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[560, 640], [800, 596], [1040, 606], [1280, 580]], true); k.water(630);
        // One line of road, coming nearer to the left; the towers shrink with it.
        const road = x => 596 - (x - 0) * 0.058, steel = p.pale, sh = k.dark(p.pale, 0.35), hang = (x0, y0, x1, y1, sag, w) => { const q = []; for (let i = 0; i <= 40; i++) { const t = i / 40; q.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t)]); } q.forEach(([x, y], i) => i % 2 && k.line(k.alpha(p.pale, 0.6), 1.5, [x, y], [x, road(x)])); k.line(p.pale, w, ...q); };
        hang(668, 84, 300, road(300) - 4, 60, 6); hang(676, 84, 1100, 252, 205, 5); hang(1100, 252, 1285, 500, 26, 4);
        const tower = (x, top, s) => {
          const foot = road(x) + 84 * s + 20;
          for (const u of [-1, 1]) { k.poly(steel, [x + u * 24 * s - 8 * s, top], [x + u * 24 * s + 8 * s, top], [x + u * 34 * s + 10 * s, foot], [x + u * 34 * s - 10 * s, foot]); k.poly(sh, [x + u * 24 * s + 2 * s, top], [x + u * 24 * s + 8 * s, top], [x + u * 34 * s + 10 * s, foot], [x + u * 34 * s + 3 * s, foot]); }
          const n = 4, gap = (road(x) - top) / n; for (let i = 0; i < n; i++) { const y = top + i * gap + 4 * s, w = (24 + 2.5 * i) * s; k.rect(steel, x - w, y, w * 2, 16 * s); for (let u = -w + 9 * s; u < w - 8 * s; u += 11 * s) k.rect(sh, x + u, y + 4 * s, 5 * s, 8 * s); }
          for (const u of [-1, 1]) k.rect(steel, x + u * 24 * s - 11 * s, top - 6 * s, 22 * s, 9 * s); k.rect(p.near, x - 62 * s, foot, 124 * s, 40 * s); k.rect(k.light(p.near, 0.25), x - 62 * s, foot, 124 * s, 7 * s);
          if (k.lit) k.glow(p.b, x, top - 8, 26 * s, 0.9);
        };
        tower(1100, 252, 0.55);
        for (let x = -10; x < 1290; x += 26) { const a = road(x), b = road(x + 26), h = 26 - x * 0.011; k.line(p.b, 3, [x, a + 4], [x + 26, b + h]); k.line(p.b, 3, [x, a + h], [x + 26, b + 4]); } k.line(p.a, 11, [-10, road(-10)], [1290, road(1290)]); k.line(p.b, 5, [-10, road(-10) + 27], [1290, road(1290) + 12]);
        for (const [x, w] of [[300, 40], [130, 46], [-10, 50]]) { k.poly(p.near, [x - w * 0.6, road(x) + 26], [x + w * 0.6, road(x) + 26], [x + w, 690], [x - w, 690]); k.poly(k.light(p.near, 0.2), [x - w * 0.6, road(x) + 26], [x, road(x) + 26], [x - w * 0.2, 690], [x - w, 690]); }
        tower(672, 84, 1);
        for (let x = 20; x < 1280; x += 74) if (k.lit) k.disc(p.glow, x, road(x) - 8, 3.5 - x * 0.0015);
        k.land(p.ink, [[0, 742], [160, 736], [420, 770], [640, 800]], true); k.pines(p.ink, -10, 420, 768, 60, 190, 44);
        k.land(p.ink, [[900, 800], [1060, 768], [1280, 748]], true); for (let i = 0; i < 12; i++) k.disc(k.light(p.near, 0.15), rnd(440, 940), rnd(780, 800), rnd(14, 40), rnd(7, 14));
      } },
      { name: 'Pictured Rocks', sun: [584, 96], draw(k) {
        const { p, rnd, c } = k, top = [[470, 372], [560, 330], [600, 300], [616, 182], [650, 160], [668, 200], [700, 214], [716, 150], [762, 136], [786, 190], [800, 262], [900, 244], [1060, 206], [1290, 168]];
        k.land(p.far, [[-10, 520], [180, 486], [380, 470], [560, 480]], true); k.pines(p.far, 60, 520, 492, 20, 40, 14);
        k.pines(p.near, 820, 1290, 252, 60, 130, 22); k.pines(p.near, 470, 604, 350, 40, 70, 16);
        k.c.save(); c.beginPath(); top.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineTo(1290, 660); c.lineTo(500, 660); c.closePath(); c.clip();
        k.rect(p.a, 440, 100, 850, 600); for (let y = 160; y < 660; y += rnd(22, 40)) k.poly(k.alpha([p.pale, k.dark(p.a, 0.3), p.b][Math.floor(rnd(0, 3))], 0.35), [440, y + 60], [1290, y - 10], [1290, y + 10], [440, y + 72]);
        for (let i = 0; i < 75; i++) { const x = rnd(560, 1290), w = rnd(5, 20), y = rnd(290, 420); k.poly(k.alpha([p.b, p.c, p.pale, k.dark(p.b, 0.4), k.dark(p.a, 0.5)][i % 5], 0.6), [x, y], [x + w, y - 5], [x + w * 0.7, rnd(500, 660)], [x + w * 0.2, rnd(480, 640)]); }
        for (const [x, y0] of [[610, 260], [790, 250], [960, 230], [1140, 200]]) k.poly(k.alpha(p.ink, 0.35), [x, y0], [x + 40, y0], [x + 20, 660], [x - 14, 660]);
        k.c.restore();
        k.line(k.light(p.a, 0.6), 5, ...top.slice(2)); k.blob(p.ink, [830, 660], [836, 560], [880, 500], [934, 540], [950, 660]); k.blob(p.ink, [1100, 660], [1106, 590], [1140, 552], [1180, 590], [1190, 660]);
        k.pine(p.near, 744, 146, 60); k.pine(p.near, 640, 172, 46);
        k.water(640, k.light(p.water, 0.12)); for (let i = 0; i < 34; i++) { const y = rnd(646, 740), x = rnd(480 + (y - 640) * 1.5, 1200); k.rect(k.alpha(p.a, 0.4), x, y, rnd(60, 190), 4, 2); }
        // Two kayakers.
        for (const [x, y, s, q] of [[330, 716, 1, p.b], [540, 746, 1.25, p.a]]) at(k, x, y, s, s, () => { k.blob(q, [-86, -8], [-30, 12], [30, 12], [86, -8], [30, -6], [-30, -6], [-86, -8]); k.rect(p.ink, -11, -40, 22, 36, 8); k.disc(p.pale, 0, -50, 9); k.line(p.pale, 4, [-52, -6], [50, -44]); });
      } },
    ] },

    indiana: { name: 'Indiana', base: 30, scheme: 'triadic', scenes: [
      { name: 'Indianapolis skyline', sun: [698, 100], draw(k) {
        const { p } = k;
        k.city(p.far, -10, 1290, 400, 560, { base: 650 }); k.city(p.mid, -10, 1290, 400, 580, { base: 650, gap: [540, 840] });
        tiers(k, k.light(p.mid, 0.2), 890, 650, [[46, 330]]); tiers(k, p.c, 505, 650, [[34, 390], [26, 368]]);
        // Salesforce Tower: a square shaft, a stepped pyramid and two masts.
        tiers(k, p.b, 770, 650, [[52, 236], [44, 212], [35, 190], [26, 170], [17, 152]]); k.rect(p.pale, 757, 46, 4, 124); k.rect(p.pale, 779, 78, 4, 92); for (const x of [738, 754, 770]) k.rect(k.dark(p.b, 0.35), x, 246, 4, 404);
        k.city(p.near, -10, 470, 480, 590, { base: 650 }); k.city(p.near, 850, 1290, 450, 580, { base: 650 });
        // The Soldiers and Sailors Monument on its circle.
        const m = p.pale, d = k.dark(m, 0.35), x = 630;
        k.poly(m, [x - 20, 600], [x - 13, 226], [x + 13, 226], [x + 20, 600]); k.poly(d, [x + 5, 600], [x + 4, 226], [x + 13, 226], [x + 20, 600]);
        k.rect(m, x - 26, 212, 52, 15); k.rect(m, x - 16, 184, 32, 28); k.dome(m, x, 184, 16, 14); for (const y of [330, 470]) { k.rect(p.a, x - 23, y, 46, 12); k.rect(p.a, x - 28, y + 12, 56, 6); }
        k.poly(p.a, [x - 9, 170], [x - 4, 128], [x + 4, 128], [x + 9, 170]); k.disc(p.a, x, 121, 7); k.line(p.a, 4, [x + 3, 136], [x + 15, 104]); k.line(p.a, 4, [x - 3, 136], [x - 12, 152]); // Victory
        k.rect(m, x - 62, 560, 124, 60); k.rect(d, x + 20, 560, 42, 60); k.rect(p.a, x - 70, 552, 140, 10); k.rect(k.dark(m, 0.6), x - 14, 580, 28, 40, 6);
        if (k.lit) { k.glow(p.glow, x, 250, 150, 0.35); k.glow(p.glow, 770, 180, 80, 0.4); }
        k.rect(p.near, 0, 640, 1280, 160); for (const u of [70, 190, 320, 960, 1080, 1200]) k.tree(k.dark(p.a, 0.35), u, 660, 90);
        k.disc(k.light(p.near, 0.2), x, 690, 620, 60); k.disc(k.light(p.near, 0.4), x, 672, 330, 40); for (let i = 0; i < 6; i++) k.rect(k.mix(m, p.near, 0.15 + i * 0.09), x - 80 - i * 18, 618 + i * 9, 160 + i * 36, 10);
        for (const u of [-1, 1]) { k.disc(p.water, x + u * 250, 684, 110, 18); k.disc(k.light(p.water, 0.3), x + u * 250, 681, 92, 12); for (const a of [-60, -30, 0, 30, 60]) k.curve(k.alpha(p.pale, 0.85), 4, [x + u * 250, 676], [x + u * 250 + a * 0.6, 580], [x + u * 250 + a, 678]); }
        k.rect(p.ink, 0, 752, 1280, 48); for (let i = 0; i < 9; i++) person(k, 60 + i * 146, 756 + (i % 3) * 8, 54, [p.a, p.b, p.c][i % 3]);
      } },
      { name: 'Indianapolis Motor Speedway', sun: [800, 90], draw(k) {
        const { p, rnd } = k, x = 675;
        leaves(k, [p.far], 50, 0, 1280, 440, 500, 24, 50);
        // The grandstands and their crowd.
        for (const [x0, x1] of [[-10, 540], [820, 1290]]) { k.rect(p.mid, x0, 420, x1 - x0, 190); k.poly(p.near, [x0, 420], [x1, 420], [x1, 402], [x0, 390]); for (let y = 440; y < 600; y += 15) for (let u = x0 + 8; u < x1 - 6; u += 13) k.disc(k.alpha([p.a, p.b, p.c, p.pale][Math.floor(rnd(0, 4))], 0.75), u + rnd(-3, 3), y, 4); for (let u = x0 + 60; u < x1; u += 120) k.rect(p.near, u, 400, 7, 210); }
        // The Pagoda: stacked glass floors with wide decks.
        k.rect(p.pale, x - 34, 150, 68, 460); k.rect(k.dark(p.pale, 0.3), x + 8, 150, 26, 460);
        [[560, 118], [500, 104], [440, 92], [380, 110], [326, 96], [272, 82], [218, 68], [166, 54]].forEach(([y, w], i) => { const glass = k.lit ? k.mix(p.glow, p.a, 0.4) : k.dark(p.water, 0.2); k.rect(glass, x - w * 0.76, y - 36, w * 1.52, 40); k.rect(k.alpha(p.ink, 0.35), x + w * 0.2, y - 36, w * 0.56, 40); for (let u = -w * 0.76; u < w * 0.76; u += 14) k.rect(p.ink, x + u, y - 36, 2.5, 40); k.poly(i % 2 ? p.a : p.pale, [x - w, y - 38], [x - w * 0.7, y - 50], [x + w * 0.7, y - 50], [x + w, y - 38]); k.rect(k.dark(p.a, 0.35), x - w, y - 38, w * 2, 4); k.rect(p.pale, x - w * 0.95, y + 2, w * 1.9, 5); });
        k.poly(p.b, [x - 40, 118], [x, 88], [x + 40, 118]); k.rect(p.pale, x - 2, 48, 4, 44); if (k.lit) k.glow(p.glow, x, 230, 200, 0.35);
        k.rect(p.pale, 0, 600, 1280, 22); k.rect(p.b, 0, 606, 1280, 6); k.wash(622, 800, k.dark(p.far, 0.55), p.ink);
        k.poly(k.dark(p.b, 0.1), [560, 622], [640, 622], [560, 800], [400, 800]); for (let i = 1; i < 9; i++) { const y = 622 + i * i * 2.2; k.line(p.pale, 1.5, [560 - (y - 622) * 0.9, y], [640 - (y - 622) * 0.45, y]); }
        k.poly(p.pale, [0, 640], [1280, 640], [1280, 644], [0, 644]);
        // Two open-wheel cars, low and long.
        for (const [u, y, s, q, r] of [[240, 676, 0.72, p.c, p.pale], [800, 742, 1.2, p.a, p.b]]) at(k, u, y, s, s, () => { for (let i = 0; i < 6; i++) k.rect(k.alpha(p.pale, 0.35), -330 - i * 14, -34 + i * 8, 150, 2.5); k.disc(k.alpha(p.ink, 0.7), 0, 26, 190, 8); k.poly(q, [-150, -8], [-120, -34], [-50, -48], [-26, -26], [24, -26], [70, -14], [178, 6], [178, 14], [-150, 16]); k.poly(r, [-140, 0], [60, -4], [170, 10], [-140, 10]); k.poly(q, [-172, -60], [-124, -60], [-120, -48], [-172, -48]); k.line(q, 6, [-148, -48], [-138, -10]); k.rect(r, -176, -66, 8, 28); k.rect(r, 150, 12, 56, 7); k.disc(p.pale, -8, -32, 13); k.rect(p.ink, -4, -36, 11, 7); k.line(p.ink, 4, [-24, -26], [10, -46], [34, -24]); for (const v of [-116, 112]) { k.disc(p.ink, v, 2, 29); k.disc(k.dark(p.pale, 0.3), v, 2, 13); k.disc(p.ink, v, 2, 5); } });
      } },
      { name: 'Parke County covered bridge', sun: [800, 90], draw(k) {
        const { p, rnd } = k, fall = [p.b, k.dark(p.a, 0.35), k.dark(p.b, 0.2), k.dark(p.b, 0.4), p.c];
        k.land(p.far, [[0, 400], [300, 340], [640, 380], [960, 320], [1280, 360]], true); leaves(k, fall.map(q => k.mix(q, p.far, 0.45)), 90, 0, 1280, 400, 500, 28, 54);
        leaves(k, fall, 60, 930, 1290, 290, 530, 26, 50); leaves(k, fall, 60, -10, 470, 400, 580, 26, 50); k.rect(p.ink, 1180, 480, 16, 160); k.rect(p.ink, 120, 540, 16, 120);
        k.land(k.dark(p.c, 0.45), [[0, 590], [300, 570], [520, 590], [1280, 560]], true);
        k.poly(p.water, [560, 800], [700, 600], [1040, 560], [1130, 560], [1100, 660], [1240, 800]); for (let i = 0; i < 40; i++) k.rect(k.alpha(p.pale, 0.3), rnd(720, 1080), rnd(620, 796), rnd(16, 50), 2);
        // Stone footings, the long side, the roof, then the portal.
        const red = p.a, wall = k.dark(p.a, 0.4); k.poly(k.light(p.near, 0.25), [560, 580], [860, 580], [880, 720], [540, 720]); for (let y = 604; y < 716; y += 24) k.line(p.near, 2.5, [552, y], [870, y]); k.poly(p.near, [1080, 520], [1170, 510], [1180, 610], [1076, 620]);
        k.poly(wall, [815, 330], [1140, 380], [1140, 520], [815, 590]); for (let i = 1; i < 22; i++) { const t = i / 22, x = 815 + 325 * t; k.line(k.dark(wall, 0.3), 2, [x, 330 + 50 * t], [x, 590 - 70 * t]); }
        k.poly(k.dark(p.pale, 0.2), [680, 150], [1060, 290], [1160, 384], [850, 336]); for (let i = 1; i < 14; i++) { const t = i / 14; k.line(k.alpha(p.ink, 0.35), 2, [680 + 380 * t, 150 + 140 * t], [850 + 310 * t, 336 + 48 * t]); }
        k.poly(red, [545, 590], [545, 322], [680, 160], [815, 322], [815, 590]); for (let x = 562; x < 815; x += 17) k.line(k.dark(red, 0.22), 2, [x, x < 680 ? 322 - (x - 545) * 1.2 : 322 - (815 - x) * 1.2], [x, 590]);
        k.line(p.pale, 15, [522, 344], [680, 154], [838, 344]);
        k.c.fillStyle = p.ink; k.c.beginPath(); k.c.moveTo(588, 596); k.c.lineTo(588, 420); k.c.ellipse(680, 420, 92, 62, 0, Math.PI, 0); k.c.lineTo(772, 596); k.c.fill(); k.ring(p.pale, 9, 680, 420, 96, 66, Math.PI, 0); k.line(p.pale, 9, [584, 420], [584, 590]); k.line(p.pale, 9, [776, 420], [776, 590]);
        k.poly(k.lit ? p.glow : k.light(p.far, 0.4), [654, 560], [654, 486], [680, 470], [706, 486], [706, 560]); k.poly(k.dark(p.pale, 0.5), [588, 596], [654, 560], [706, 560], [772, 596]); k.rect(p.pale, 636, 268, 88, 34, 3);
        if (k.lit) k.glow(p.glow, 680, 510, 110, 0.5);
        k.poly(k.mix(p.a, p.near, 0.55), [588, 592], [772, 592], [640, 800], [160, 800]); k.poly(k.mix(p.a, p.near, 0.35), [650, 592], [700, 592], [440, 800], [340, 800]);
        k.land(k.dark(p.c, 0.6), [[0, 650], [200, 660], [430, 640], [560, 612], [300, 760], [170, 800]]); for (let i = 0; i < 9; i++) { const x = 40 + i * 58, y = 720 - i * 15; k.rect(p.pale, x, y - 34 + i * 2, 7, 44 - i * 3); if (i < 8) for (const v of [-28, -12]) k.line(p.pale, 4, [x + 3, y + v + i * 2], [x + 61, y - 15 + v + i * 2 + 2]); }
      } },
    ] },

    illinois: { name: 'Illinois', base: 245, scheme: 'complementary', scenes: [
      { name: 'Chicago skyline', sun: [692, 110], draw(k) {
        const { p } = k;
        k.city(p.far, -10, 1290, 400, 560); k.city(p.mid, -10, 1290, 380, 590, { gap: [555, 850] });
        // Willis Tower: bundled tubes that stop at different heights, and twin antennas.
        const w = p.a; tiers(k, w, 612, 712, [[54, 392]]); k.building(w, 558, 316, 36, 393); k.building(w, 594, 128, 38, 393); k.building(w, 631, 212, 35, 393);
        for (const y of [150, 232, 330, 452, 600]) k.rect(k.dark(w, 0.55), y < 212 ? 594 : y < 316 ? 594 : 558, y, y < 212 ? 37 : y < 316 ? 72 : 108, 9);
        for (const x of [594, 631]) k.rect(k.dark(w, 0.35), x - 1, 316, 3, 396); for (const x of [603, 621]) { k.rect(p.pale, x - 3, 100, 6, 28); k.rect(p.pale, x - 1.5, x < 610 ? 44 : 50, 3, 58); }
        // Aon Center, Trump Tower's steps and spire, and 875 North Michigan with its braces.
        k.building(p.pale, 684, 236, 46, 712); for (let x = 690; x < 728; x += 7) k.rect(k.alpha(p.ink, 0.2), x, 240, 2, 470);
        tiers(k, k.light(p.c, 0.25), 760, 712, [[32, 370], [25, 300], [18, 232]]); k.rect(p.pale, 758.5, 150, 3, 84);
        const h = p.b, X = 826; k.poly(h, [X - 46, 712], [X - 27, 236], [X + 27, 236], [X + 46, 712]); k.poly(k.dark(h, 0.28), [X + 14, 712], [X + 8, 236], [X + 27, 236], [X + 46, 712]); const half = y => 27 + 19 * (y - 236) / 476; for (let i = 0, y = 246; i < 5; i++, y += 88) { const z = y + 88; k.line(p.ink, 3.5, [X - half(y), y], [X + half(z), z]); k.line(p.ink, 3.5, [X + half(y), y], [X - half(z), z]); k.line(p.ink, 3, [X - half(z), z], [X + half(z), z]); } for (const x of [X - 13, X + 13]) { k.rect(p.pale, x - 2, 140, 4, 98); k.rect(p.b, x - 3, 196, 6, 40); }
        k.city(p.near, -10, 560, 450, 620); k.city(p.near, 880, 1290, 420, 600); k.city(p.near, 555, 890, 590, 660);
        if (k.lit) { k.glow(p.glow, 612, 128, 90, 0.4); k.glow(p.b, 603, 46, 18, 0.9); k.glow(p.b, 621, 52, 18, 0.9); k.glow(p.glow, X, 240, 70, 0.4); }
        leaves(k, [p.near, k.dark(p.near, 0.3)], 70, 0, 1280, 694, 708, 10, 20); k.water();
        k.reflect(712, () => { k.rect(p.a, 558, 560, 108, 152); k.rect(p.pale, 684, 580, 46, 132); k.rect(p.b, 782, 570, 88, 142); }, 0.28);
        for (const [x, y, s] of [[240, 760, 1], [380, 740, 0.6], [1050, 764, 1.1]]) at(k, x, y, s, s, () => { k.poly(p.pale, [2, -8], [2, -100], [48, -12]); k.poly(p.a, [-3, -8], [-3, -84], [-34, -12]); k.poly(p.ink, [-44, -4], [54, -4], [38, 12], [-32, 12]); });
      } },
      { name: 'Cloud Gate', sun: [790, 100], draw(k) {
        const { p, c, rnd } = k;
        k.city(p.far, -10, 1290, 330, 520, { base: 610 }); k.city(p.mid, -10, 460, 390, 540, { base: 610 }); k.city(p.mid, 920, 1290, 300, 520, { base: 610 });
        leaves(k, [p.near, k.dark(p.near, 0.2)], 60, -10, 1290, 570, 600, 24, 44); k.wash(600, 800, k.light(p.far, 0.3), k.dark(p.far, 0.2));
        for (let i = -12; i <= 12; i++) k.line(k.alpha(p.ink, 0.18), 2, [690 + i * 60, 600], [690 + i * 190, 800]); for (const y of [622, 654, 700, 762]) k.rect(k.alpha(p.ink, 0.18), 0, y, 1280, 2);
        // The mirrored bean: one steel shell with an arch beneath it, the city bent across it.
        const bean = () => { c.beginPath(); c.moveTo(372, 520); c.bezierCurveTo(360, 330, 500, 170, 700, 168); c.bezierCurveTo(900, 168, 1030, 320, 1012, 520); c.bezierCurveTo(1004, 650, 880, 668, 838, 610); c.bezierCurveTo(800, 540, 590, 540, 548, 610); c.bezierCurveTo(500, 668, 382, 650, 372, 520); c.closePath(); };
        k.disc(k.alpha(p.ink, 0.45), 460, 646, 120, 18); k.disc(k.alpha(p.ink, 0.45), 926, 646, 120, 18);
        c.save(); c.translate(-83, 84); c.scale(1.12, 0.87); c.save(); bean(); c.clip(); k.wash(160, 660, p.pale, k.light(p.sky[3], 0.3), k.light(p.sky[2], 0.2), p.far); 
        const bend = x => 430 + 60 * ((x - 692) / 320) ** 2; for (let x = 385; x < 1005; x += rnd(18, 32)) { const t = 1 - Math.abs(x - 692) / 330, h = rnd(40, 175) * (0.35 + t * 0.65), w = rnd(16, 28); k.poly(k.mix([p.mid, p.near, p.b, p.a, p.mid][Math.floor(rnd(0, 5))], p.pale, 0.25), [x, bend(x)], [x + (692 - x) * 0.07, bend(x) - h], [x + w + (692 - x) * 0.07, bend(x) - h], [x + w, bend(x)]); }
        const floor = [[360, 520]]; for (let x = 372; x < 1020; x += 40) floor.push([x, bend(x) - 2]); floor.push([1030, 700], [360, 700]); k.poly(k.mix(p.pale, p.far, 0.4), ...floor); for (let i = 0; i < 26; i++) { const x = 420 + i * 22; k.rect(p.ink, x, bend(x) + 6, 5, 16, 2); }
        for (const v of [70, 44, 20]) { c.lineWidth = v; c.strokeStyle = k.alpha(p.far, 0.3); bean(); c.stroke(); } k.c.globalAlpha = 0.85; k.curve(p.pale, 16, [470, 330], [540, 226], [690, 204], [780, 214]); c.restore();
        c.lineWidth = 5; c.strokeStyle = p.pale; bean(); c.stroke(); c.restore();
        [[330, 700, 92, p.b], [388, 706, 70, p.a], [640, 646, 58, p.c], [690, 650, 62, p.a], [1080, 716, 100, p.b], [1130, 720, 66, p.c], [210, 660, 60, p.a], [880, 730, 104, p.a]].forEach(([x, y, h, q]) => person(k, x, y, h, q));
        if (k.lit) k.glow(p.glow, 692, 250, 260, 0.25);
      } },
      { name: 'Garden of the Gods', sun: [706, 112], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[0, 420], [260, 380], [560, 410], [900, 360], [1280, 400]], true); k.land(p.mid, [[0, 490], [320, 450], [700, 480], [1000, 430], [1280, 470]], true); leaves(k, [p.near, k.dark(p.near, 0.25)], 130, -10, 1290, 520, 640, 26, 50);
        // Camel Rock: a head on a curved neck, then the hump, on a stack of worn ledges.
        const r = p.a, d = k.dark(r, 0.35);
        const camel = [[560, 640], [596, 520], [606, 420], [590, 330], [566, 292], [540, 276], [536, 246], [556, 226], [592, 208], [628, 206], [650, 226], [656, 262], [664, 318], [690, 346], [720, 316], [738, 262], [776, 218], [822, 214], [850, 256], [866, 330], [890, 420], [930, 520], [960, 640]];
        k.blob(r, ...camel); k.blob(d, [640, 640], [660, 500], [672, 400], [690, 346], [740, 380], [800, 300], [838, 232], [866, 330], [890, 420], [930, 520], [960, 640], [640, 640]);
        k.blob(k.light(r, 0.35), [556, 238], [592, 212], [628, 210], [644, 228], [610, 226], [576, 240], [556, 238]); k.blob(k.light(r, 0.35), [744, 262], [778, 222], [820, 218], [836, 236], [800, 236], [764, 260], [744, 262]); k.disc(d, 594, 240, 7, 5); k.line(d, 4, [542, 268], [572, 268]);
        for (const [y, x0, x1] of [[400, 612, 868], [450, 608, 884], [500, 606, 906], [556, 592, 930]]) k.curve(k.dark(r, 0.5), 5, [x0, y], [(x0 + x1) / 2, y + 16], [x1, y - 6]);
        // Rock terraces around it.
        for (const [x, y, w, q] of [[1090, 420, 170, k.dark(r, 0.15)], [250, 540, 230, k.dark(r, 0.15)], [1010, 560, 200, r]]) { k.blob(q, [x - w, 800], [x - w * 0.9, y + 60], [x - w * 0.5, y + 6], [x, y], [x + w * 0.6, y + 14], [x + w, y + 80], [x + w * 1.1, 800]); for (let i = 1; i < 5; i++) k.curve(k.dark(r, 0.5), 5, [x - w * 0.86, y + i * 48 + 20], [x, y + i * 48], [x + w * 0.95, y + i * 48 + 26]); }
        k.pines(p.near, 1000, 1180, 430, 60, 110, 40);
        k.blob(k.light(r, 0.2), [-20, 800], [-20, 690], [200, 650], [480, 664], [760, 640], [1040, 660], [1300, 640], [1300, 800]); for (let i = 0; i < 4; i++) k.curve(k.alpha(k.dark(r, 0.5), 0.7), 5, [-10, 716 + i * 24], [420, 690 + i * 28], [860, 706 + i * 26], [1290, 684 + i * 30]);
        person(k, 330, 672, 74, p.b); person(k, 366, 674, 54, p.c); k.pine(p.ink, 1190, 770, 330); k.pine(p.ink, 1100, 780, 210); k.pine(p.ink, 60, 780, 240);
      } },
    ] },

    wisconsin: { name: 'Wisconsin', base: 185, scheme: 'complementary', scenes: [
      { name: 'Milwaukee skyline', sun: false, draw(k) {
        const { p } = k, x = 762, B = 640;
        k.city(p.far, -10, 1290, 400, 540, { base: B }); k.city(p.mid, -10, 1290, 430, 580, { base: B, gap: [1010, 1160] });
        k.building(k.light(p.mid, 0.35), 230, 350, 84, B); for (let y = 360; y < B; y += 26) k.rect(k.alpha(p.ink, 0.25), 230, y, 84, 3); // U.S. Bank Center
        k.poly(p.c, [1030, B], [1030, 372], [1080, 340], [1146, 356], [1146, B]); k.poly(k.dark(p.c, 0.3), [1100, B], [1100, 345], [1146, 356], [1146, B]); k.windows(1030, 376, 116, 260); // Northwestern Mutual
        k.city(p.near, -10, 420, 520, 600, { base: B }); k.city(p.near, 1080, 1290, 500, 590, { base: B });
        // The art museum: a glass prow under a great pair of white wings.
        k.line(p.pale, 9, [x, 420], [x + 74, 60]); for (let i = 0; i < 10; i++) k.line(k.alpha(p.pale, 0.5), 2, [x + 74 - i * 4, 62 + i * 19], [x + 440 - i * 26, 600]);
        k.rect(p.pale, -10, 596, 1300, 16); k.poly(k.dark(p.pale, 0.2), [x - 230, 560], [x + 230, 560], [x + 270, 640], [x - 270, 640]); for (let u = -220; u < 230; u += 30) { k.dome(k.lit ? p.glow : p.near, x + u, 632, 11, 44); }
        k.poly(k.lit ? k.mix(p.glow, p.a, 0.3) : k.light(p.water, 0.3), [x - 122, 560], [x, 370], [x + 122, 560]); for (let i = -5; i <= 5; i++) k.line(p.pale, 4, [x, 374], [x + i * 24, 560]); k.poly(k.alpha(p.ink, 0.25), [x, 370], [x + 122, 560], [x + 20, 560]);
        for (const u of [-1, 1]) for (let i = 0; i < 26; i++) { const t = i / 25, sx = x + u * 5, sy = 226 + 205 * t, len = 232 * (1 - t) ** 0.75 + 26; k.curve(k.dark(p.pale, (u < 0 ? 0 : 0.16) + (i % 2) * 0.12), 6, [sx, sy], [sx + u * len * 0.45, sy - 66 * (1 - t) - 12], [sx + u * len * 0.8, sy - 44 * (1 - t) - 6], [sx + u * len, sy + 12 * (1 - t)]); }
        k.line(p.a, 8, [x, 216], [x, 440]);
        if (k.lit) k.glow(p.glow, x, 430, 220, 0.4);
        k.rect(p.near, 0, B, 1280, 26); k.water(B + 24);
        k.poly(p.b, [180, 734], [330, 734], [312, 762], [200, 762]); k.poly(p.pale, [250, 728], [250, 600], [326, 722]); k.poly(p.a, [243, 728], [243, 624], [190, 722]);
      } },
      { name: 'Wisconsin Dells', sun: [572, 90], draw(k) {
        const { p, rnd } = k, r = p.a, d = k.dark(r, 0.35);
        k.pines(p.far, 0, 800, 456, 60, 100, 20); k.land(p.far, [[0, 450], [260, 420], [560, 440], [900, 400], [1280, 420]], true);
        k.land(k.dark(r, 0.3), [[-10, 510], [120, 500], [300, 520], [430, 530], [470, 640], [500, 800]]); for (let y = 530; y < 660; y += 22) k.line(k.dark(r, 0.5), 5, [-10, y], [440 + (y - 530) * 0.2, y + 4]); k.pines(p.near, -10, 420, 522, 70, 150, 34);
        k.water(650);
        const slab = (x0, x1, y, h, q) => { k.rect(q, x0, y, x1 - x0, h, h * 0.4); k.rect(k.dark(q, 0.3), x0 + (x1 - x0) * 0.62, y, (x1 - x0) * 0.38, h, [0, h * 0.4, h * 0.4, 0]); };
        // The cliff on the right.
        k.pines(p.near, 950, 1290, 206, 90, 190, 34);
        for (let i = 0, y = 192; y < 650; i++, y += 34) { const q = i % 3 ? r : k.light(r, 0.18), x = 866 + (i > 1 ? 26 : 0) + rnd(0, 16); k.rect(q, x, y, 1310 - x, 35, 14); k.rect(k.alpha(k.dark(r, 0.5), 0.6), x + 12, y + 31, 1310 - x, 4); } for (const u of [990, 1130, 1230]) k.poly(k.dark(r, 0.4), [u, 230], [u + 26, 230], [u + 14, 662], [u - 12, 662]);
        // Stand Rock: a thin pillar under a wide flat cap.
        for (let i = 0; i < 13; i++) { const y = 262 + i * 31, w = [92, 66, 50, 44, 42, 46, 50, 54, 62, 70, 80, 92, 108][i]; slab(680 - w + rnd(-4, 4), 680 + w + rnd(-4, 4), y, 36, i % 3 ? r : k.light(r, 0.18)); }
        slab(566, 794, 228, 36, r); slab(554, 806, 196, 36, k.light(r, 0.22)); k.pine(p.near, 612, 200, 70); k.pine(p.near, 640, 200, 44);
        // The famous leaping dog.
        at(k, 836, 150, 0.8, 0.8, () => { const q = p.pale; k.disc(q, 0, 0, 34, 12); k.disc(q, 24, -2, 14, 14); k.poly(q, [24, -10], [46, -28], [68, -18], [66, -10], [48, -8], [34, 8]); k.poly(q, [42, -26], [40, -42], [52, -28]); k.line(q, 7, [26, 6], [52, 10], [66, 4]); k.line(q, 7, [-26, 4], [-50, 14], [-66, 10]); k.curve(q, 7, [-30, -4], [-52, -16], [-70, -10]); });
        k.reflect(662, () => { k.rect(r, 600, 500, 160, 162); k.rect(r, 880, 400, 400, 262); }, 0.3);
        k.poly(p.b, [180, 720], [470, 720], [440, 756], [204, 756]); k.rect(p.pale, 220, 690, 200, 30); k.rect(p.b, 206, 662, 230, 9, 3); for (let x = 226; x < 400; x += 38) { k.rect(p.pale, x, 668, 4, 24); k.disc(p.ink, x + 20, 686, 8); }
      } },
      { name: 'Dairy farm', sun: [574, 96], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[0, 440], [280, 380], [600, 430], [940, 370], [1280, 420]], true); k.land(p.mid, [[0, 520], [340, 470], [700, 510], [1280, 460]], true); leaves(k, [p.near, k.dark(p.near, 0.2)], 34, 950, 1290, 430, 490, 26, 46); leaves(k, [p.near, k.dark(p.near, 0.2)], 20, -10, 260, 480, 510, 22, 40);
        for (let i = 0; i < 9; i++) k.curve(k.alpha(p.pale, 0.16), 6, [-10, 530 + i * 9], [300, 484 + i * 11], [560, 520 + i * 10]);
        // Two silos beside a gambrel-roofed barn.
        const base = 610, silo = (x, top, w, q) => { k.rect(q, x - w, top, w * 2, base - top); k.rect(k.dark(q, 0.3), x + w * 0.2, top, w * 0.8, base - top); for (let y = top + 16; y < base; y += 24) k.rect(k.alpha(p.ink, 0.2), x - w, y, w * 2, 3); k.dome(p.pale, x, top + 1, w + 3, w); k.dome(k.dark(p.pale, 0.35), x + w * 0.5, top + 1, w * 0.5 + 3, w * 0.86); };
        silo(824, 150, 36, k.light(p.mid, 0.4)); silo(900, 230, 32, k.light(p.mid, 0.3));
        const red = p.a, side = k.dark(p.a, 0.35), roof = k.dark(p.pale, 0.12);
        k.poly(side, [500, 400], [500, base], [280, base - 10], [280, 416]); k.poly(k.dark(roof, 0.35), [650, 172], [570, 250], [510, 404], [264, 420], [306, 312], [372, 304]); k.poly(k.dark(roof, 0.2), [650, 172], [570, 250], [306, 312], [372, 304]);
        k.poly(red, [510, base], [510, 390], [570, 250], [650, 176], [730, 250], [790, 390], [790, base]); for (let x = 526; x < 790; x += 18) k.line(k.dark(red, 0.2), 2, [x, x < 570 || x > 730 ? 372 : 262], [x, base]);
        k.line(p.pale, 14, [500, 404], [566, 246], [650, 168], [734, 246], [800, 404]);
        k.rect(p.pale, 590, 470, 120, 140); k.rect(k.dark(red, 0.25), 599, 479, 102, 131); for (const u of [599, 650]) { k.line(p.pale, 6, [u + 2, 481], [u + 49, 608]); k.line(p.pale, 6, [u + 49, 481], [u + 2, 608]); } k.rect(p.pale, 646, 470, 8, 140); k.rect(p.pale, 616, 280, 68, 80); k.rect(k.lit ? p.glow : p.ink, 624, 288, 52, 64); k.rect(p.pale, 647, 284, 6, 70); for (const u of [534, 734]) { k.rect(p.pale, u, 500, 32, 40); k.rect(k.lit ? p.glow : p.ink, u + 5, 505, 22, 30); }
        for (let x = 306; x < 480; x += 44) { k.rect(p.pale, x, 480, 26, 34); k.rect(k.lit ? p.glow : p.ink, x + 4, 484, 18, 26); } if (k.lit) k.glow(p.glow, 650, 320, 120, 0.5);
        k.land(k.light(p.near, 0.12), [[0, 604], [360, 596], [820, 612], [1280, 588]], true); k.land(p.near, [[0, 690], [420, 664], [860, 690], [1280, 660]], true);
        for (let x = 10; x < 1290; x += 88) { k.rect(p.pale, x, 612, 9, 56); } for (const y of [622, 644]) k.rect(p.pale, 0, y, 1280, 7);
        cow(k, 250, 676, 1, false); cow(k, 1050, 672, 1.08, true); cow(k, 640, 700, 0.9, true); for (let i = 0; i < 110; i++) { const x = rnd(0, 1280), y = rnd(766, 800); k.line(k.light(p.near, 0.25), 2.5, [x, y], [x + rnd(-6, 6), y - rnd(8, 20)]); }
      } },
    ] },

    minnesota: { name: 'Minnesota', base: 265, scheme: 'analogous', scenes: [
      { name: 'Minneapolis skyline', sun: [572, 90], draw(k) {
        const { p, c, rnd } = k, B = 600;
        k.city(p.far, 60, 1220, 390, 520, { base: B }); k.city(p.mid, -10, 1290, 400, 560, { base: B, gap: [555, 850] });
        // Wells Fargo Center, IDS Center and Capella Tower with its halo.
        tiers(k, p.a, 602, B, [[44, 330], [37, 236], [28, 190], [19, 164]]); for (const x of [576, 592, 608, 624]) k.rect(k.light(p.a, 0.4), x - 2, 244, 4, 350);
        k.building(p.b, 664, 162, 74, B); k.rect(p.b, 656, 186, 90, B - 186); k.rect(k.dark(p.b, 0.28), 712, 162, 26, B - 162); k.rect(k.dark(p.b, 0.4), 738, 186, 8, B - 186); k.windows(656, 190, 90, B - 190, 0.4); k.rect(p.pale, 664, 162, 74, 5); for (const x of [676, 722]) k.rect(p.pale, x, 118, 2.5, 44);
        const q = k.light(p.c, 0.2); tiers(k, q, 802, B, [[42, 240], [38, 186]]); k.ring(p.pale, 7, 802, 182, 42, 13); for (let i = 0; i < 9; i++) k.rect(p.pale, 762 + i * 10, 168, 3, 22); k.ring(p.pale, 5, 802, 166, 42, 13);
        k.city(p.near, -10, 540, 470, 560, { base: B }); k.city(p.near, 860, 1290, 460, 560, { base: B }); if (k.lit) { k.glow(p.glow, 802, 172, 80, 0.5); k.glow(p.glow, 602, 190, 80, 0.4); }
        leaves(k, [p.near, k.dark(p.near, 0.25)], 70, -10, 1290, 580, 606, 16, 30);
        k.water(606);
        // The Stone Arch Bridge curving toward us.
        const s = k.mix(p.pale, p.near, 0.42), y = x => 606 + 40 * ((x - 400) / 880) ** 2 + 6; c.fillStyle = s; c.beginPath(); c.moveTo(-10, y(-10)); for (let x = 0; x <= 1290; x += 30) c.lineTo(x, y(x)); c.lineTo(1290, 790); c.lineTo(-10, 716); 
        c.closePath(); c.fill();
        for (let x = -30, w = 74; x < 1290; w *= 1.06, x += w + 12) { const m = x + w / 2, t = y(m) + 24, f = 724 + m * 0.055; k.dome(k.dark(p.water, 0.35), m, t + w * 0.5, w / 2, w * 0.5); k.rect(k.dark(p.water, 0.35), x, t + w * 0.5 - 1, w, f - t - w * 0.5 + 40); k.ring(k.light(s, 0.35), 4, m, t + w * 0.5, w / 2, w * 0.5, Math.PI, 0); }
        const top = []; for (let x = -10; x <= 1290; x += 26) top.push([x, y(x)]); k.line(k.light(s, 0.5), 9, ...top); k.land(k.dark(p.water, 0.35), [[0, 730], [640, 756], [1280, 792]]); for (let i = 0; i < 40; i++) k.rect(k.alpha(p.pale, 0.3), rnd(0, 1200), rnd(752, 798), rnd(20, 60), 2);
        for (let x = 40; x < 1280; x += 110) { k.rect(p.ink, x, y(x) - 34, 4, 34); k.disc(k.lit ? p.glow : p.pale, x + 2, y(x) - 36, 6); if (k.lit) k.glow(p.glow, x + 2, y(x) - 36, 30, 0.6); }
      } },
      { name: 'Split Rock Lighthouse', sun: [590, 90], draw(k) {
        const { p, rnd } = k, r = p.c, x = 712;
        k.land(p.far, [[-10, 560], [200, 530], [460, 560], [700, 548]], true); k.water(572);
        k.pines(p.mid, 860, 1290, 330, 90, 170, 26);
        k.land(k.dark(r, 0.12), [[590, 800], [606, 640], [596, 540], [622, 450], [612, 380], [640, 338], [760, 330], [900, 322], [1060, 306], [1290, 286]]);
        for (let i = 0; i < 24; i++) { const u = 640 + i * 28, t = 344 - i * 2, w = rnd(12, 26); k.poly([k.light(r, 0.25), k.dark(r, 0.35), k.dark(r, 0.5), r][i % 4], [u, t + rnd(0, 30)], [u + w, t + rnd(0, 40)], [u + w + rnd(-14, 20), rnd(560, 700)], [u - rnd(0, 24), rnd(600, 720)]); }
        k.poly(k.light(r, 0.35), [612, 380], [640, 338], [664, 340], [648, 460], [626, 560], [596, 540], [622, 450]); k.line(k.light(r, 0.5), 7, [640, 336], [760, 328], [900, 320], [1060, 304], [1290, 284]);
        // The keeper's houses, the fog building and the eight-sided brick tower.
        for (const [u, w, y] of [[960, 86, 316], [1090, 86, 304]]) { k.rect(p.a, u, y - 74, w, 78); k.rect(k.dark(p.a, 0.3), u + w * 0.6, y - 74, w * 0.4, 78); k.poly(p.b, [u - 8, y - 72], [u + w / 2, y - 116], [u + w + 8, y - 72]); k.rect(k.lit ? p.glow : p.ink, u + 14, y - 54, 14, 22); k.rect(k.lit ? p.glow : p.ink, u + 56, y - 54, 14, 22); }
        k.rect(p.a, 790, 262, 88, 66); k.rect(k.dark(p.a, 0.3), 846, 262, 32, 66); k.poly(p.b, [782, 264], [806, 232], [862, 232], [886, 264]); k.rect(k.lit ? p.glow : p.ink, 806, 282, 16, 24);
        k.poly(p.a, [x - 40, 334], [x - 32, 176], [x + 32, 176], [x + 40, 334]); k.poly(k.light(p.a, 0.35), [x - 40, 334], [x - 32, 176], [x - 14, 176], [x - 17, 334]); k.poly(k.dark(p.a, 0.35), [x + 17, 334], [x + 14, 176], [x + 32, 176], [x + 40, 334]); k.rect(p.pale, x - 38, 166, 76, 11); k.rect(p.ink, x - 44, 160, 88, 7); for (let u = -42; u <= 42; u += 12) k.rect(p.pale, x + u, 142, 2.5, 18); k.rect(p.pale, x - 43, 140, 87, 3.5);
        k.rect(k.lit ? p.glow : p.pale, x - 22, 112, 44, 48); for (let u = -22; u <= 22; u += 11) k.rect(p.ink, x + u - 1, 112, 2.5, 48); k.poly(p.b, [x - 30, 114], [x - 16, 88], [x + 16, 88], [x + 30, 114]); k.disc(p.b, x, 84, 7); k.rect(k.lit ? p.glow : p.ink, x - 7, 210, 14, 26, 6); k.rect(p.ink, x - 9, 292, 18, 42, 8);
        if (k.lit) { k.glow(p.glow, x, 134, 130, 0.8); k.poly(k.alpha(p.glow, 0.16), [x + 20, 134], [1290, 40], [1290, 190]); }
        for (let i = 0; i < 24; i++) k.pine(p.near, rnd(860, 1290), rnd(330, 400), rnd(50, 110)); for (let i = 0; i < 26; i++) k.disc(k.alpha(p.pale, 0.35), rnd(560, 1280), rnd(690, 716), rnd(20, 50), rnd(5, 12)); k.wash(724, 800, p.water, k.dark(p.water, 0.45));
        for (let i = 0; i < 26; i++) { const u = rnd(560, 1290); k.disc(i % 2 ? k.dark(r, 0.5) : k.dark(r, 0.3), u, rnd(708, 730), rnd(20, 46), rnd(12, 24)); }
        k.land(p.ink, [[-10, 720], [160, 700], [330, 752], [560, 800]], true); k.pine(p.ink, 60, 740, 330); k.pine(p.ink, 160, 750, 230); k.pine(p.ink, 240, 760, 150); k.poly(p.ink, [380, 660], [470, 660], [458, 674], [394, 674]); k.poly(p.pale, [424, 656], [424, 580], [464, 652]);
      } },
      { name: 'Paul Bunyan and Babe', sun: false, draw(k) {
        const { p, rnd } = k, B = 706;
        k.land(p.far, [[0, 420], [300, 380], [700, 410], [1280, 370]], true); k.water(470); k.pines(p.mid, -10, 1290, 604, 120, 230, 40); k.land(p.mid, [[0, 594], [400, 580], [900, 590], [1280, 570]], true); k.land(p.near, [[0, 670], [500, 654], [1280, 676]], true);
        // Paul: a blocky giant in a checked shirt, hands at his sides.
        const x = 675, shirt = p.b, d = k.dark(p.b, 0.4); k.poly(k.dark(p.c, 0.45), [x - 78, 460], [x + 78, 460], [x + 86, B - 26], [x + 10, B - 26], [x, 540], [x - 10, B - 26], [x - 86, B - 26]); for (const u of [-52, 52]) { k.rect(p.ink, x + u - 42, B - 60, 84, 60, 12); k.rect(p.pale, x + u - 40, B - 66, 80, 10, 4); }
        k.c.save(); k.c.beginPath(); k.c.roundRect(x - 92, 236, 184, 246, 34); k.c.roundRect(x - 134, 244, 48, 220, 22); k.c.roundRect(x + 86, 244, 48, 220, 22); k.c.clip(); k.rect(shirt, x - 140, 230, 280, 260); for (let u = -134; u < 140; u += 40) k.rect(k.alpha(p.ink, 0.45), x + u, 230, 17, 260); for (let y = 244; y < 490; y += 40) k.rect(k.alpha(p.ink, 0.45), x - 140, y, 280, 17); k.rect(k.alpha(p.ink, 0.25), x + 40, 230, 100, 260); k.c.restore();
        k.line(p.ink, 4, [x - 90, 290], [x - 90, 462]); k.line(p.ink, 4, [x + 90, 290], [x + 90, 462]); for (const u of [-110, 110]) k.disc(p.pale, x + u, 474, 24, 26); k.rect(p.ink, x - 92, 462, 184, 20); k.rect(p.a, x - 16, 458, 32, 28, 4);
        const skin = k.mix(p.pale, p.a, 0.25); k.rect(skin, x - 30, 206, 60, 44); k.rect(skin, x - 58, 96, 116, 124, 30); k.disc(skin, x - 60, 160, 11, 17); k.disc(skin, x + 60, 160, 11, 17); k.poly(k.alpha(p.ink, 0.15), [x + 26, 96], [x + 58, 116], [x + 58, 200], [x + 26, 220]);
        k.rect(p.b, x - 62, 66, 124, 50, 24); k.rect(k.dark(p.b, 0.35), x - 66, 98, 132, 18, 8); k.disc(p.pale, x, 62, 15); for (const u of [-25, 25]) { k.disc(p.pale, x + u, 146, 12, 9); k.disc(p.ink, x + u, 146, 6); k.line(p.ink, 6, [x + u - 14, 130], [x + u + 14, 130]); } k.poly(k.dark(skin, 0.2), [x - 4, 146], [x + 5, 146], [x + 13, 174], [x - 11, 174]);
        k.blob(p.ink, [x, 180], [x - 30, 172], [x - 60, 206], [x - 26, 200], [x, 192], [x + 26, 200], [x + 60, 206], [x + 30, 172], [x, 180]); k.curve(k.dark(p.b, 0.2), 4, [x - 14, 205], [x, 211], [x + 14, 205]);
        // Babe, the great ox.
        const o = p.a, od = k.dark(p.a, 0.3), X = 990; k.rect(od, X - 90, 580, 44, B - 580); k.rect(od, X + 130, 580, 44, B - 580); k.rect(o, X - 150, 400, 350, 200, 80); k.rect(k.dark(o, 0.15), X - 130, 520, 320, 80, 40); k.rect(o, X - 140, 560, 50, B - 560); k.rect(o, X + 90, 560, 52, B - 560); for (const u of [-140, -90, 90, 130]) k.rect(p.ink, X + u, B - 18, 50, 18, 5); k.curve(o, 12, [X + 194, 450], [X + 230, 500], [X + 216, 590]); k.disc(p.ink, X + 216, 600, 12, 24);
        const hx = X - 130; k.curve(p.pale, 20, [hx - 50, 390], [hx - 120, 370], [hx - 124, 306]); k.curve(p.pale, 20, [hx + 50, 390], [hx + 120, 370], [hx + 124, 306]); k.disc(od, hx - 76, 416, 30, 14); k.disc(od, hx + 76, 416, 30, 14); k.poly(o, [hx - 64, 370], [hx + 64, 370], [hx + 50, 510], [hx - 50, 510]); k.rect(o, hx - 64, 356, 128, 60, 26); k.rect(p.pale, hx - 56, 484, 112, 62, 28); k.disc(p.ink, hx - 24, 512, 8, 10); k.disc(p.ink, hx + 24, 512, 8, 10); for (const u of [-34, 34]) { k.disc(p.pale, hx + u, 426, 14); k.disc(p.ink, hx + u, 428, 8); }
        k.rect(k.dark(p.pale, 0.35), 530, B - 6, 700, 26, 4); k.rect(k.dark(p.pale, 0.55), 510, B + 18, 740, 20, 4); k.land(p.ink, [[0, 744], [640, 738], [1280, 748]], true);
        person(k, 400, 754, 84, p.a); person(k, 446, 756, 58, p.b); k.pine(p.near, 120, 750, 380); k.pine(k.dark(p.near, 0.2), 240, 756, 270); k.pine(k.dark(p.near, 0.3), 30, 760, 290);
      } },
    ] },

    iowa: { name: 'Iowa', base: 60, scheme: 'square', scenes: [
      { name: 'Des Moines skyline', sun: [820, 110], draw(k) {
        const { p } = k, B = 620, x = 690, s = p.pale, d = k.dark(p.pale, 0.3), gold = p.a;
        k.city(p.far, -10, 1290, 400, 540, { base: B }); k.city(p.mid, -10, 1290, 430, 570, { base: B, gap: [240, 460] });
        // 801 Grand with its peaked copper roof, and the Ruan Center.
        tiers(k, k.light(p.b, 0.15), 390, B, [[42, 366], [34, 350]]); cone(k, p.c, 390, 350, 34, 306); k.building(k.dark(p.c, 0.3), 270, 420, 66, B);
        k.land(p.near, [[0, 640], [300, 610], [690, 590], [1080, 606], [1280, 632]], true); leaves(k, [k.dark(p.b, 0.35), k.dark(p.b, 0.5)], 46, -10, 380, 590, 640, 22, 42); leaves(k, [k.dark(p.b, 0.35), k.dark(p.b, 0.5)], 46, 1000, 1290, 580, 636, 22, 42);
        // The State Capitol: wings, columns, four small domes and the great gold one.
        k.rect(s, x - 260, 440, 520, 160); k.rect(d, x + 130, 440, 130, 160); k.rect(d, x - 266, 432, 532, 11); for (let u = -244; u < 250; u += 27) if (Math.abs(u) > 90) for (const y of [462, 516]) k.rect(k.lit ? p.glow : k.dark(s, 0.65), x + u, y, 12, 32, [6, 6, 0, 0]);
        for (const u of [-206, 206]) { k.rect(s, x + u - 34, 372, 68, 64); k.rect(d, x + u + 10, 372, 24, 64); k.rect(d, x + u - 40, 366, 80, 8); k.dome(gold, x + u, 368, 32, 44); k.dome(k.dark(gold, 0.3), x + u + 15, 368, 17, 38); k.rect(s, x + u - 7, 308, 14, 20); cone(k, gold, x + u, 310, 9, 284); }
        k.rect(s, x - 96, 400, 192, 200); k.poly(s, [x - 108, 404], [x, 356], [x + 108, 404]); k.poly(d, [x - 80, 398], [x, 364], [x + 80, 398]); for (let u = -84; u <= 84; u += 24) { k.rect(k.dark(s, 0.6), x + u + 4, 418, 16, 134); } k.rect(s, x + 84, 404, 12, 190); k.rect(k.dark(s, 0.15), x - 112, 552, 224, 14);
        k.rect(s, x - 74, 318, 148, 54); k.rect(d, x + 30, 318, 44, 54); k.rect(d, x - 80, 312, 160, 8); k.rect(s, x - 62, 244, 124, 70); for (let u = -56; u < 56; u += 15) k.rect(k.lit ? p.glow : k.dark(s, 0.6), x + u, 256, 7, 50); k.rect(k.alpha(p.ink, 0.25), x + 26, 244, 36, 70); k.rect(s, x - 70, 236, 140, 10);
        k.dome(gold, x, 238, 60, 104); k.dome(k.dark(gold, 0.3), x + 30, 238, 30, 88); for (const u of [-38, -14, 12]) k.curve(k.light(gold, 0.5), 3, [x + u, 236], [x + u * 0.9, 180], [x + u * 0.25, 138]); k.rect(s, x - 13, 104, 26, 34); k.rect(k.dark(s, 0.6), x - 4, 110, 8, 24); k.dome(gold, x, 106, 16, 16); k.rect(gold, x - 1.5, 60, 3, 34); if (k.lit) k.glow(p.glow, x, 190, 170, 0.5);
        k.land(k.light(p.near, 0.12), [[0, 700], [400, 640], [690, 626], [980, 640], [1280, 690]], true); for (let i = 0; i < 9; i++) { const w = 90 + i * 20; k.rect(i % 2 ? s : d, x - w, 566 + i * 13, w * 2, 13); } k.poly(k.dark(s, 0.15), [x - 250, 683], [x + 250, 683], [x + 460, 800], [x - 460, 800]);
        for (const u of [90, 250, 1130, 1240]) k.tree(k.dark(p.b, 0.3), u, 760, 150); for (const [u, h, q] of [[520, 62, p.c], [566, 58, p.b], [800, 70, p.a], [838, 44, p.c]]) person(k, u, 752, h, q); for (const u of [330, 1050]) { k.rect(p.ink, u - 3, 610, 6, 130); k.disc(k.lit ? p.glow : s, u, 606, 12); if (k.lit) k.glow(p.glow, u, 606, 70, 0.6); }
      } },
      { name: 'High Trestle Trail Bridge', sun: [1060, 120], draw(k) {
        const { p, rnd } = k, X = 716, Y = 372;
        k.land(p.far, [[0, 440], [260, 384], [520, 402], [700, 384], [960, 396], [1280, 360]], true); k.land(p.mid, [[0, 520], [300, 470], [620, 440], [900, 462], [1280, 440]], true); leaves(k, [p.near, k.dark(p.near, 0.25), k.dark(p.b, 0.35)], 150, -10, 1290, 530, 780, 26, 60);
        k.poly(p.water, [1290, 520], [1040, 500], [900, 470], [820, 456], [980, 520], [1080, 600], [1290, 690]); for (let i = 0; i < 16; i++) k.rect(k.alpha(p.pale, 0.4), rnd(1080, 1260), rnd(540, 640), rnd(20, 50), 2);
        // The deck runs away from us, through steel squares that turn a little at each step.
        k.poly(k.mix(p.pale, p.near, 0.45), [X - 10, Y + 14], [X + 10, Y + 14], [X + 400, 800], [X - 400, 800]); for (let i = 1; i < 22; i++) { const t = (i / 22) ** 2.2, y = Y + 14 + 414 * t; k.line(k.alpha(p.ink, 0.35), 1 + t * 4, [X - 10 - 390 * t, y], [X + 10 + 390 * t, y]); }
        for (const u of [-1, 1]) { for (let j = 0; j < 5; j++) k.line(j ? k.dark(p.pale, 0.3) : p.pale, j ? 3 : 7, [X + u * 10, Y + 6 + j * 1.5], [X + u * 440, 590 + j * 46]); for (let i = 1; i < 12; i++) { const t = (i / 12) ** 2, a = X + u * (10 + 430 * t); k.line(p.ink, 2 + t * 6, [a, Y + 5 + 212 * t], [a - u * 40 * t, Y + 14 + 414 * t]); } }
        for (let i = 0; i < 11; i++) { const h = 20 + 118 * (i / 10) ** 1.6, a = (10 - i) * 0.1 - 0.12, cy = Y - h * 0.62, q = k.mix(p.c, p.a, i / 10); k.c.save(); k.c.translate(X, cy); k.c.rotate(a); k.c.lineJoin = 'miter'; k.c.strokeStyle = k.dark(q, 0.45); k.c.lineWidth = 3 + i * 1.7; k.c.strokeRect(-h + i * 0.5, -h + i * 0.5, h * 2, h * 2); k.c.strokeStyle = q; k.c.lineWidth = 2 + i * 1.3; k.c.strokeRect(-h, -h, h * 2, h * 2); k.c.restore(); for (const u of [-1, 1]) k.line(k.dark(q, 0.4), 2 + i * 0.7, [X + u * h * 0.8, cy + h], [X + u * h * 0.72, Y + 14 + h * 0.8]); }
        if (k.lit) { k.glow(p.c, X, 280, 260, 0.45); k.glow(p.glow, X, Y, 90, 0.6); }
        // Two riders heading across.
        for (const [x, y, s, q] of [[620, 640, 1, p.b], [742, 566, 0.62, p.c]]) at(k, x, y, s, s, () => { k.disc(p.ink, 0, 34, 7, 32); k.rect(p.ink, -14, -28, 28, 46, 10); k.rect(q, -22, -70, 44, 56, 16); k.disc(p.pale, 0, -84, 13); k.dome(q, 0, -84, 17, 16); k.line(p.ink, 5, [-14, 8], [-8, 42]); k.line(p.ink, 5, [14, 8], [8, 34]); k.line(p.ink, 5, [-28, -26], [28, -26]); });
      } },
      { name: 'Iowa cornfields', sun: [830, 250], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[0, 410], [260, 350], [560, 400], [860, 340], [1280, 390]], true);
        const mill = (x, base, h, s, a0) => { k.poly(p.pale, [x - 9 * s, base], [x - 4 * s, base - h], [x + 4 * s, base - h], [x + 9 * s, base]); k.poly(k.dark(p.pale, 0.3), [x + 2 * s, base], [x + s, base - h], [x + 4 * s, base - h], [x + 9 * s, base]); for (let i = 0; i < 3; i++) at(k, x, base - h, s, s, () => { k.c.rotate(a0 + i * Math.PI * 2 / 3); k.poly(i === 1 ? k.dark(p.pale, 0.15) : p.pale, [-4, 0], [-11, -26], [-3, -132], [2, -132], [5, 0]); }); k.disc(p.a, x, base - h, 9 * s); if (k.lit) k.glow(p.c, x, base - h - 6, 22 * s, 0.9); };
        mill(1010, 380, 150, 0.52, 0.5); mill(1170, 390, 180, 0.6, 1.1); mill(420, 390, 76, 0.3, 0.2);
        k.land(k.dark(p.b, 0.3), [[0, 470], [300, 420], [620, 460], [940, 400], [1280, 440]], true); mill(680, 470, 310, 1, 0.35);
        // Rows of corn following the hills.
        const hill = (color, y, q, x0, lean) => { k.land(color, y, true); k.c.save(); k.c.clip(); for (let i = -16; i < 34; i++) k.curve(q, 7, [x0 + i * 26, 380], [x0 + i * 46 + lean, 560], [x0 + i * 90 + lean * 2, 820]); k.c.restore(); };
        hill(k.dark(p.a, 0.12), [[-10, 560], [240, 480], [560, 500], [860, 560], [1290, 640]], k.alpha(p.ink, 0.28), 240, -60); hill(p.a, [[-10, 700], [420, 640], [800, 540], [1100, 470], [1290, 480]], k.alpha(k.dark(p.a, 0.7), 0.6), 760, 40);
        // The farmstead in the fold of the hills.
        leaves(k, [k.dark(p.b, 0.5), k.dark(p.b, 0.38)], 18, 330, 640, 462, 494, 18, 34); k.rect(p.c, 470, 440, 84, 66); k.rect(k.dark(p.c, 0.3), 530, 440, 24, 66); k.poly(k.dark(p.pale, 0.1), [462, 444], [478, 412], [512, 394], [546, 412], [562, 444]); k.rect(p.pale, 498, 470, 26, 36); k.rect(p.pale, 572, 412, 24, 94); k.dome(k.dark(p.pale, 0.25), 584, 413, 13, 14); k.rect(p.pale, 384, 462, 56, 44); k.poly(p.c, [376, 464], [412, 432], [448, 464]); for (const x of [394, 418]) k.rect(k.lit ? p.glow : p.ink, x, 474, 12, 16);
        // Tall stalks up close.
        k.land(k.dark(p.b, 0.6), [[0, 768], [640, 780], [1280, 764]], true);
        for (let i = 0; i < 25; i++) { const x = -6 + i * 54, h = rnd(150, 200) - 50 * Math.sin(Math.PI * i / 24), y = 806, g = i % 2 ? k.dark(p.b, 0.15) : k.dark(p.b, 0.35); k.line(g, 7, [x, y], [x, y - h]); for (const [v, u] of [[0.25, 1], [0.42, -1], [0.58, 1], [0.74, -1]]) k.blob(g, [x, y - h * v], [x + u * 26, y - h * v - 40], [x + u * 56, y - h * v - 4], [x + u * 26, y - h * v - 22], [x, y - h * v + 9], [x, y - h * v]); if (i % 2) { k.disc(p.a, x + 11, y - h * 0.62, 9, 24); k.poly(g, [x, y - h * 0.42], [x + 24, y - h * 0.62], [x + 12, y - h * 0.4]); } for (const a of [-14, -5, 5, 14]) k.line(p.a, 3, [x, y - h], [x + a, y - h - 24]); }
      } },
    ] },

    missouri: { name: 'Missouri', base: 320, scheme: 'analogous', scenes: [
      { name: 'St. Louis skyline', sun: [716, 230], draw(k) {
        const { p, c } = k, B = 656, X = 716;
        k.city(p.far, -10, 1290, 430, 560, { base: B }); k.city(p.mid, -10, 1290, 420, 590, { base: B, gap: [610, 830] });
        tiers(k, p.c, 560, B, [[38, 390], [30, 366]]); k.poly(p.c, [530, 367], [560, 338], [590, 367]); tiers(k, k.light(p.mid, 0.25), 868, B, [[42, 400]]); k.dome(k.light(p.mid, 0.25), 868, 401, 42, 30);
        k.city(p.near, -10, 480, 520, 610, { base: B }); k.city(p.near, 950, 1290, 510, 610, { base: B });
        // The Old Courthouse, framed by the Arch.
        const s = k.dark(p.pale, 0.12), d = k.dark(p.pale, 0.4), g = p.b; k.rect(s, X - 120, 580, 240, 76); k.rect(d, X + 60, 580, 60, 76); k.rect(d, X - 126, 573, 252, 9); k.poly(s, [X - 54, 576], [X, 548], [X + 54, 576]); for (let u = -48; u < 50; u += 19) k.rect(k.dark(s, 0.6), X + u, 586, 9, 62); k.rect(s, X - 40, 512, 80, 46); k.rect(s, X - 33, 474, 66, 42); for (let u = -30; u < 32; u += 12) k.rect(k.lit ? p.glow : k.dark(s, 0.6), X + u, 482, 6, 28); k.dome(g, X, 476, 34, 52); k.dome(k.dark(g, 0.3), X + 17, 476, 17, 44); k.rect(s, X - 7, 408, 14, 20); cone(k, g, X, 410, 9, 384);
        leaves(k, [p.near, k.dark(p.near, 0.25)], 80, -10, 1290, 640, 664, 14, 26); k.rect(k.dark(p.near, 0.2), 0, B, 1280, 34);
        // The Gateway Arch: a weighted catenary, thick at the feet and thin at the top.
        const n = 60, C = 2.6, top = 70, base = 676, half = 292, out = [], inn = [], mid = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, v = (Math.cosh(C * t) - 1) / (Math.cosh(C) - 1), x = X + half * t, y = top + (base - top) * v, dx = half, dy = (base - top) * Math.sinh(C * t) * C / (Math.cosh(C) - 1), L = Math.hypot(dx, dy), w = 9 + 13 * v; out.push([x + dy / L * w, y - dx / L * w]); inn.push([x - dy / L * w, y + dx / L * w]); mid.push([x + dy / L * w * 0.1, y - dx / L * w * 0.1]); }
        k.poly(p.pale, ...out, ...inn.slice().reverse()); k.poly(k.dark(p.pale, 0.35), ...mid, ...inn.slice().reverse()); k.rect(k.dark(p.near, 0.2), 0, 664, 1280, 26); if (k.lit) for (const u of [-1, 1]) k.glow(p.glow, X + u * half, 640, 120, 0.4);
        k.rect(k.dark(p.pale, 0.55), 0, 690, 1280, 8); k.water(698); k.reflect(690, () => k.poly(p.pale, ...out, ...inn.slice().reverse()), 0.35);
        // A tow pushing barges.
        for (let i = 0; i < 4; i++) { k.poly(k.dark(p.b, i % 2 ? 0.35 : 0.2), [170 + i * 108, 742], [274 + i * 108, 742], [274 + i * 108, 764], [174 + i * 108, 764]); k.dome(k.dark(p.pale, 0.3), 222 + i * 108, 743, 40, 11); } k.rect(p.ink, 606, 742, 104, 24, 4); k.rect(p.pale, 626, 716, 70, 27); k.rect(p.pale, 636, 694, 44, 23); k.rect(p.b, 630, 689, 56, 6); for (const u of [642, 658]) k.rect(k.lit ? p.glow : p.ink, u, 700, 11, 9);
      } },
      { name: 'Mississippi riverboat', sun: [790, 130], draw(k) {
        const { p, rnd } = k, w = p.pale, d = k.dark(p.pale, 0.3);
        k.land(p.far, [[0, 460], [160, 400], [420, 372], [640, 420], [900, 380], [1120, 340], [1290, 360]], true); k.land(k.dark(p.a, 0.4), [[-10, 480], [60, 420], [230, 408], [300, 480], [430, 560], [560, 600]]); leaves(k, [p.mid, k.dark(p.mid, 0.25)], 90, -10, 1290, 560, 604, 26, 46); leaves(k, [p.mid, k.dark(p.mid, 0.25)], 22, 0, 230, 396, 416, 14, 28);
        k.water(610); for (const [x, y] of [[606, 80], [560, 58], [520, 40]]) k.disc(k.alpha(p.pale, 0.12), x + 10, y, 46, 18);
        // Tall crowned chimneys, pilot house, three decks and the red wheel.
        for (const x of [622, 690]) { k.rect(p.ink, x - 10, 130, 20, 320); k.rect(k.light(p.ink, 0.25), x - 7, 130, 5, 320); k.poly(p.b, [x - 11, 142], [x - 22, 112], [x - 12, 122], [x - 7, 104], [x, 120], [x + 7, 104], [x + 12, 122], [x + 22, 112], [x + 11, 142]); k.rect(p.b, x - 12, 210, 24, 7); } k.line(p.ink, 4, [622, 230], [690, 230]); k.rect(p.a, 648, 222, 16, 16);
        k.rect(w, 740, 294, 90, 84); k.rect(k.lit ? p.glow : k.dark(p.water, 0.2), 750, 306, 70, 38); for (const x of [772, 796]) k.rect(w, x, 304, 4, 44); k.poly(p.b, [728, 296], [750, 272], [820, 272], [842, 296]); k.dome(p.a, 785, 273, 16, 18); k.rect(p.a, 783.5, 236, 3, 24);
        k.disc(k.dark(p.b, 0.35), 1106, 612, 104); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.line(p.b, 8, [1106, 612], [1106 + 98 * Math.cos(a), 612 + 98 * Math.sin(a)]); } k.ring(p.b, 13, 1106, 612, 98); k.ring(p.b, 7, 1106, 612, 58); k.disc(p.pale, 1106, 612, 13);
        [[600, 1000, 384], [500, 1030, 456], [380, 1040, 540]].forEach(([x0, x1, y], j) => { const h = [70, 82, 124][j]; k.rect(d, x0 + 18, y, x1 - x0 - 30, h); for (let x = x0 + 34; x < x1 - 34; x += 36) { k.rect(k.lit ? p.glow : k.dark(p.water, 0.3), x, y + 18, 17, h - 40, [8, 8, 0, 0]); } for (let x = x0 + 4; x < x1; x += 36) k.rect(w, x, y, 5, h); for (let x = x0; x < x1 - 4; x += 12) k.rect(w, x + 2, y + h - 22, 2.5, 20); k.rect(w, x0, y + h - 24, x1 - x0, 4); k.rect(w, x0 - 14, y - 8, x1 - x0 + 26, 13); k.rect(p.b, x0 - 14, y + 4, x1 - x0 + 26, 4); for (let x = x0 + 9; x < x1 - 20; x += 36) k.ring(w, 3, x + 15, y + 8, 15, 9, 0, Math.PI); });
        k.poly(w, [330, 652], [1060, 652], [1050, 694], [372, 694]); k.rect(p.b, 350, 676, 702, 18); k.line(p.ink, 5, [420, 540], [326, 470]); k.line(p.ink, 2, [326, 470], [350, 650]); k.line(p.ink, 2, [326, 470], [500, 452]); k.poly(p.b, [1050, 660], [1106, 606], [1110, 618], [1060, 680]);
        k.wash(694, 712, k.alpha(p.water, 0.9), k.alpha(p.water, 0.2)); for (let i = 0; i < 40; i++) k.disc(k.alpha(p.pale, 0.28), rnd(1040, 1280), rnd(688, 716), rnd(14, 40), rnd(4, 10)); for (let i = 0; i < 36; i++) k.rect(k.alpha(i % 2 ? p.pale : p.b, 0.35), rnd(370, 1000), rnd(704, 780), rnd(30, 90), 3, 1); if (k.lit) k.glow(p.glow, 760, 500, 330, 0.22);
      } },
      { name: 'Alley Spring Mill', sun: [572, 80], draw(k) {
        const { p, rnd } = k, r = p.b, d = k.dark(p.b, 0.35), roof = k.dark(p.pale, 0.15), B = 560;
        k.land(p.far, [[-10, 400], [220, 330], [520, 300], [760, 240], [1000, 190], [1290, 170]], true); k.land(k.mix(p.a, p.mid, 0.55), [[840, 560], [870, 330], [960, 300], [1060, 260], [1290, 240]]); for (let i = 0; i < 22; i++) { const x = rnd(870, 1240), y = rnd(320, 540); k.line(k.alpha(p.ink, 0.35), rnd(3, 7), [x, y], [x + rnd(40, 100), y + rnd(-6, 6)]); }
        k.pines(p.mid, 860, 1290, 262, 90, 170, 30); leaves(k, [k.dark(p.a, 0.3), k.dark(p.a, 0.45), p.mid, k.dark(p.mid, 0.2)], 120, -10, 560, 370, 560, 30, 56); leaves(k, [k.dark(p.a, 0.45), k.dark(p.mid, 0.2)], 26, 900, 1290, 500, 570, 26, 46);
        k.land(p.near, [[-10, 580], [400, 552], [900, 560], [1290, 580]], true); k.water(620, k.light(p.water, 0.14)); k.disc(k.light(p.water, 0.35), 520, 720, 330, 46); k.disc(k.light(p.water, 0.55), 520, 716, 190, 24);
        k.rect(k.dark(p.pale, 0.5), 520, B - 4, 370, 66); for (let i = 0; i < 26; i++) k.rect(k.dark(p.pale, rnd(0.3, 0.6)), 524 + (i % 13) * 28, B + (i > 12 ? 30 : 0), 24, 26, 6);
        // The tall red mill, three floors under a steep gable.
        k.rect(d, 780, 316, 106, B - 316); k.poly(k.dark(roof, 0.25), [690, 126], [800, 150], [902, 322], [812, 322]); for (let i = 1; i < 7; i++) k.line(k.alpha(p.ink, 0.25), 2, [690 + i * 16, 128 + i * 3.4], [812 + i * 13, 320]);
        k.poly(r, [574, B], [574, 306], [688, 138], [802, 306], [802, B]); for (let y = 160; y < B; y += 13) { const e = y < 306 ? (306 - y) * 0.68 : 0; k.line(k.dark(r, 0.16), 2, [574 + e, y], [802 - e, y]); } k.line(p.pale, 14, [556, 326], [688, 130], [820, 326]); k.rect(p.pale, 570, 306, 8, B - 306); k.rect(p.pale, 796, 306, 8, B - 306);
        const win = (x, y, w = 34, h = 54) => { k.rect(p.pale, x - w / 2 - 5, y - 5, w + 10, h + 10); k.rect(k.lit ? p.glow : p.ink, x - w / 2, y, w, h); k.rect(p.pale, x - 2, y, 4, h); k.rect(p.pale, x - w / 2, y + h / 2 - 2, w, 4); }; win(688, 206); for (const x of [620, 688, 756]) win(x, 326); for (const x of [620, 756]) win(x, 440); for (const x of [830, 864]) { k.rect(k.lit ? p.glow : p.ink, x - 9, 350, 18, 44); k.rect(k.lit ? p.glow : p.ink, x - 9, 460, 18, 44); } k.rect(p.pale, 658, 434, 60, B - 434); k.rect(k.dark(r, 0.4), 665, 441, 46, B - 441); k.poly(roof, [600, 424], [630, 402], [746, 402], [776, 424]);
        if (k.lit) k.glow(p.glow, 688, 340, 220, 0.3);
        // The dam, its spill and a footbridge.
        k.rect(p.pale, 890, 584, 220, 74); for (let i = 0; i < 20; i++) k.rect(k.alpha(p.water, 0.5), 896 + i * 11, 586, 4, 72); for (let i = 0; i < 12; i++) k.disc(k.alpha(p.pale, 0.3), rnd(890, 1110), rnd(652, 668), rnd(20, 40), 9); k.line(p.ink, 9, [880, 560], [1290, 552]); k.line(p.ink, 5, [880, 520], [1290, 512]); for (let x = 890; x < 1290; x += 44) k.line(p.ink, 4, [x, 560], [x, 518]);
        k.reflect(626, () => { k.poly(r, [574, 626], [574, 470], [802, 470], [802, 626]); }, 0.25); k.land(p.ink, [[-10, 726], [180, 740], [420, 786], [520, 800]], true); k.pine(p.ink, 70, 750, 330); k.pine(p.ink, 170, 760, 200); k.land(p.ink, [[860, 800], [1060, 768], [1290, 740]], true); k.pine(p.ink, 1210, 770, 250);
      } },
    ] },

    kentucky: { name: 'Kentucky', base: 172, scheme: 'square', scenes: [
      { name: 'Louisville skyline', sun: [572, 100], draw(k) {
        const { p, rnd } = k, B = 640;
        k.city(p.far, -10, 1290, 400, 540, { base: B }); k.city(p.mid, -10, 1290, 410, 570, { base: B, gap: [580, 860] });
        // 400 West Market and its lit dome; the Humana Building's stepped pink stone.
        const s = p.pale; tiers(k, s, 690, B, [[56, 196], [46, 176]]); for (const u of [-42, -25, -8, 9, 26]) k.rect(k.dark(s, 0.4), 690 + u, 210, 8, 430); k.rect(p.a, 634, 192, 112, 6); k.dome(p.a, 690, 178, 44, 62); k.dome(k.dark(p.a, 0.3), 712, 178, 22, 52); for (const u of [-26, -4]) k.curve(k.light(p.a, 0.5), 3, [690 + u, 176], [690 + u * 0.9, 144], [690 + u * 0.3, 119]); k.rect(s, 687, 88, 6, 32);
        const h = p.b; k.building(h, 772, 300, 84, B); k.rect(h, 784, 262, 60, 40); k.poly(h, [784, 263], [800, 236], [828, 236], [844, 263]); k.rect(k.dark(h, 0.45), 800, 276, 28, 66); k.dome(k.dark(h, 0.45), 814, 277, 14, 14); for (let y = 360; y < B; y += 20) k.rect(k.dark(h, 0.3), 782, y, 64, 5);
        tiers(k, p.c, 585, B, [[38, 336]]); k.building(k.light(p.mid, 0.25), 900, 360, 64, B); k.city(p.near, -10, 540, 480, 590, { base: B }); k.city(p.near, 960, 1290, 460, 590, { base: B }); if (k.lit) k.glow(p.glow, 690, 150, 120, 0.6);
        leaves(k, [p.near, k.dark(p.near, 0.25)], 70, -10, 1290, 626, 650, 14, 28); k.water(650);
        // The Big Four Bridge, a steel truss across the Ohio.
        const st = k.light(p.b, 0.15), sd = k.dark(p.b, 0.35), deck = 664; for (const x of [40, 460, 880, 1300]) { k.poly(k.dark(p.pale, 0.3), [x - 20, deck], [x + 20, deck], [x + 30, 800], [x - 30, 800]); k.poly(k.dark(p.pale, 0.55), [x + 6, deck], [x + 20, deck], [x + 30, 800], [x + 8, 800]); }
        for (const x0 of [-380, 40, 460, 880]) { const n = 10, w = 42, t = i => deck - [0, 74, 96, 108, 114, 116, 114, 108, 96, 74, 0][i]; for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w; k.line(st, 8, [a, t(i)], [b, t(i + 1)]); if (i) k.line(st, 4, [a, t(i)], [a, deck]); if (i > 0 && i < n - 1) k.line(sd, 4, i < n / 2 ? [a, t(i)] : [a, deck], i < n / 2 ? [b, deck] : [b, t(i + 1)]); } }
        k.rect(st, 0, deck - 4, 1280, 13); k.rect(sd, 0, deck + 9, 1280, 5); if (k.lit) for (let x = 0; x < 1280; x += 42) k.disc(p.glow, x + 4, deck - 14, 4);
        for (let i = 0; i < 40; i++) k.rect(k.alpha(i % 2 ? p.a : p.pale, 0.28), rnd(600, 860), rnd(700, 796), rnd(20, 60), 3);
      } },
      { name: 'Churchill Downs', sun: [700, 100], draw(k) {
        const { p, rnd } = k, w = p.pale, d = k.dark(p.pale, 0.25), g = k.dark(p.far, 0.35), B = 596;
        leaves(k, [p.far, k.dark(p.far, 0.15)], 40, -10, 1290, 430, 520, 30, 60);
        // The grandstand: a long roof, two decks of fans, arched ground floor.
        k.poly(g, [60, 400], [140, 336], [1240, 336], [1300, 400]); k.rect(w, 40, 398, 1250, 10); k.rect(d, 60, 408, 1230, 190); for (const y of [420, 484]) { k.rect(k.dark(p.near, 0.2), 60, y, 1230, 40); for (let i = 0; i < 190; i++) k.disc([p.a, p.b, p.c, w][i % 4], rnd(66, 1280), y + rnd(8, 36), 4.5); k.rect(w, 50, y + 40, 1240, 12); } for (let x = 70; x < 1290; x += 60) { k.rect(w, x, 408, 8, 130); k.dome(k.lit ? p.glow : k.dark(p.near, 0.2), x + 34, 562, 18, 16); k.rect(k.lit ? p.glow : k.dark(p.near, 0.2), x + 16, 561, 36, 35); }
        k.poly(w, [606, 344], [700, 268], [794, 344]); k.poly(g, [630, 338], [700, 282], [770, 338]); k.disc(w, 700, 320, 13);
        // The Twin Spires.
        for (const x of [606, 794]) { k.rect(w, x - 40, 268, 80, 132); k.rect(d, x + 14, 268, 26, 132); k.rect(w, x - 48, 262, 96, 10); for (const u of [-26, 0, 26]) { k.rect(k.lit ? p.glow : g, x + u - 8, 298, 16, 60); k.dome(k.lit ? p.glow : g, x + u, 299, 8, 10); } k.rect(w, x - 30, 216, 60, 48); k.rect(d, x + 11, 216, 19, 48); for (const u of [-16, 2]) { k.rect(g, x + u, 230, 13, 34); k.dome(g, x + u + 6.5, 231, 6.5, 8); } k.rect(w, x - 36, 210, 72, 8); k.poly(p.a, [x - 32, 211], [x - 8, 150], [x, 72], [x + 8, 150], [x + 32, 211]); k.poly(k.dark(p.a, 0.35), [x + 10, 211], [x + 3, 150], [x, 72], [x + 8, 150], [x + 32, 211]); k.rect(w, x - 1.5, 44, 3, 32); k.disc(w, x, 74, 4.5); if (k.lit) k.glow(p.glow, x, 230, 110, 0.4); }
        k.rect(k.dark(p.a, 0.35), 0, B, 1280, 34); for (let x = 0; x < 1280; x += 22) k.disc([p.b, k.light(p.b, 0.4)][x / 22 % 2], x + 8, B + 6, 10, 8); k.wash(624, 800, k.mix(p.pale, p.near, 0.45), k.mix(p.pale, p.near, 0.7)); k.rect(w, 0, 622, 1280, 7); for (let x = 20; x < 1280; x += 96) k.rect(w, x, 622, 6, 22);
        for (let i = 0; i < 40; i++) k.rect(k.alpha(p.ink, 0.14), rnd(0, 1200), rnd(660, 796), rnd(40, 160), 3); for (const [x, y, s, q, j] of [[330, 684, 0.8, k.dark(p.b, 0.35), p.a], [560, 706, 0.92, k.dark(p.pale, 0.4), p.c], [850, 716, 1.1, p.ink, p.b]]) { k.disc(k.alpha(p.ink, 0.35), x, y + 50 * s, 130 * s, 8 * s); for (let i = 0; i < 8; i++) k.disc(k.alpha(p.pale, 0.22), x - rnd(90, 200) * s, y + rnd(20, 50) * s, rnd(10, 26), rnd(6, 14)); horse(k, x, y, s, q, j); }
      } },
      { name: 'Natural Bridge', sun: [566, 104], draw(k) {
        const { p, rnd, c } = k, r = p.b, d = k.dark(p.b, 0.4), L = k.light(p.b, 0.35);
        k.land(p.far, [[0, 450], [240, 400], [520, 440], [820, 380], [1280, 420]], true); k.land(p.mid, [[0, 540], [330, 490], [700, 520], [1010, 480], [1280, 510]], true); leaves(k, [k.dark(p.a, 0.35), k.dark(p.a, 0.5), p.mid], 90, 330, 1060, 530, 640, 26, 48);
        k.pines(k.dark(p.a, 0.5), 640, 1290, 206, 60, 130, 30); k.pines(k.dark(p.a, 0.5), 120, 520, 318, 40, 70, 26);
        // One great span of sandstone, light on top and dark beneath.
        const span = () => { c.beginPath(); [[-10, 372], [150, 330], [330, 306], [520, 256], [600, 206], [760, 190], [960, 196], [1120, 214], [1290, 208], [1290, 800], [1080, 800], [1062, 640], [1040, 520]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.bezierCurveTo(1000, 390, 860, 330, 700, 336); c.bezierCurveTo(520, 344, 400, 430, 372, 560); c.lineTo(340, 800); c.lineTo(-10, 800); c.closePath(); };
        c.fillStyle = r; span(); c.fill(); c.save(); span(); c.clip(); for (let i = 0; i < 9; i++) k.curve(k.alpha(i % 2 ? d : L, 0.5), rnd(5, 13), [-10, 410 + i * 40], [300, 350 + i * 38], [560, 270 + i * 26], [860, 226 + i * 28], [1290, 240 + i * 44]); c.lineWidth = 70; c.strokeStyle = k.alpha(d, 0.75); c.beginPath(); c.moveTo(1080, 800); c.lineTo(1040, 520); c.bezierCurveTo(1000, 390, 860, 330, 700, 336); c.bezierCurveTo(520, 344, 400, 430, 372, 560); c.lineTo(340, 800); c.stroke(); for (let i = 0; i < 16; i++) { const x = i % 2 ? rnd(20, 330) : rnd(1080, 1270), y = rnd(400, 640); k.line(k.alpha(d, 0.7), 4, [x, y], [x + rnd(-10, 10), y + rnd(50, 120)]); } c.restore();
        k.line(L, 8, [-10, 372], [150, 330], [330, 306], [520, 256], [600, 206], [760, 190], [960, 196], [1120, 214], [1290, 208]); person(k, 690, 196, 48, p.c); person(k, 722, 194, 40, p.a);
        k.land(k.dark(p.a, 0.62), [[-10, 690], [300, 660], [700, 690], [1290, 650]], true); k.poly(k.mix(p.pale, p.near, 0.4), [640, 676], [700, 682], [880, 800], [560, 800]); leaves(k, [k.dark(p.a, 0.5), k.dark(p.a, 0.68)], 40, -10, 480, 700, 790, 24, 46); leaves(k, [k.dark(p.a, 0.5), k.dark(p.a, 0.68)], 40, 940, 1290, 690, 790, 24, 46); for (let i = 0; i < 22; i++) { const x = i % 2 ? rnd(20, 500) : rnd(930, 1260), y = rnd(690, 780); for (let j = 0; j < 6; j++) k.disc(j ? p.pale : p.b, x + (j ? 9 * Math.cos(j * 1.257) : 0), y + (j ? 9 * Math.sin(j * 1.257) : 0), 5.5); }
        person(k, 700, 742, 78, p.b); person(k, 746, 746, 60, p.a); k.pine(p.ink, 60, 790, 330); k.pine(p.ink, 1230, 790, 280);
      } },
    ] },

    arkansas: { name: 'Arkansas', base: 22, scheme: 'complementary', scenes: [
      { name: 'Little Rock skyline', sun: [572, 100], draw(k) {
        const { p, rnd } = k, B = 640;
        k.land(p.far, [[0, 520], [160, 440], [300, 390], [430, 450], [640, 520], [1280, 500]], true); k.city(p.mid, 330, 1290, 430, 570, { base: B, gap: [600, 850] });
        // Simmons Tower's folded glass, the Regions Center and the Stephens Building.
        const g = p.a; k.poly(g, [640, B], [640, 150], [668, 120], [712, 120], [738, 150], [738, B]); k.poly(k.light(g, 0.3), [640, B], [640, 150], [668, 120], [672, 120], [672, B]); k.poly(k.dark(g, 0.35), [708, B], [708, 120], [712, 120], [738, 150], [738, B]); for (let y = 160; y < B; y += 22) k.rect(k.alpha(p.ink, 0.2), 640, y, 98, 4); k.windows(640, 156, 98, B - 160, 0.45);
        k.building(p.pale, 764, 262, 70, B); for (const x of [776, 792, 808]) k.rect(k.dark(p.pale, 0.35), x, 270, 6, 370); tiers(k, p.b, 594, B, [[38, 330], [30, 306]]); k.poly(p.b, [564, 307], [594, 276], [624, 307]); k.building(p.c, 880, 370, 70, B);
        k.city(p.near, 400, 1290, 510, 600, { base: B }); leaves(k, [k.dark(p.a, 0.45), k.dark(p.a, 0.58)], 100, -10, 1290, 616, 650, 18, 34); if (k.lit) k.glow(p.glow, 690, 140, 110, 0.45); k.water(650);
        // The Broadway Bridge: two leaning basket-handle arches.
        const deck = 668, w = p.pale; for (const x of [60, 500, 940, 1380]) k.poly(k.dark(w, 0.4), [x - 22, deck], [x + 22, deck], [x + 14, 770], [x - 14, 770]);
        for (const x of [500, 940]) { const y = u => deck - 196 * (1 - u * u); for (const [o, q, s] of [[16, k.dark(w, 0.35), 8], [0, w, 12]]) { const pts = []; for (let i = -20; i <= 20; i++) { const u = i / 20; pts.push([x + 220 * u + o * (1 - Math.abs(u)), y(u) - o * 0.6 * (1 - Math.abs(u))]); } for (let i = 3; i < 38; i += 3) k.line(k.alpha(q, 0.7), 2, pts[i], [pts[i][0], deck]); k.line(q, s, ...pts); } if (k.lit) k.glow(p.b, x, deck - 100, 230, 0.3); }
        k.rect(w, 0, deck - 6, 1280, 14); k.rect(k.dark(w, 0.45), 0, deck + 8, 1280, 6); for (let x = 30; x < 1280; x += 74) k.rect([p.b, p.c, p.ink][x % 3], x, deck - 16, 24, 10, 4); for (let i = 0; i < 40; i++) k.rect(k.alpha(i % 2 ? p.a : w, 0.3), rnd(560, 860), rnd(700, 796), rnd(20, 60), 3);
      } },
      { name: 'Hawksbill Crag', sun: [580, 110], draw(k) {
        const { p, rnd } = k, r = p.pale, a = k.mix(p.pale, p.b, 0.3), d = k.dark(a, 0.45);
        k.land(p.far, [[0, 420], [240, 366], [500, 400], [800, 350], [1280, 380]], true); k.land(p.mid, [[0, 500], [300, 440], [620, 500], [1280, 450]], true); k.land(p.near, [[0, 570], [200, 520], [520, 590], [900, 560], [1280, 560]], true); leaves(k, [k.dark(p.a, 0.3), k.dark(p.a, 0.42), k.dark(p.a, 0.55), k.dark(p.b, 0.25)], 210, -10, 1290, 610, 790, 28, 54); k.curve(k.light(p.water, 0.4), 9, [0, 640], [160, 610], [240, 580], [340, 566]);
        for (const [x, h] of [[930, 150], [990, 190], [1080, 170], [1160, 210], [1250, 180]]) k.tree(k.dark(p.a, x % 4 ? 0.3 : 0.42), x, 236, h);
        // The beak of rock, thin at the tip and undercut all the way back.
        const top = [[566, 262], [600, 246], [700, 240], [800, 244], [900, 230], [1040, 226], [1290, 216]]; k.poly(a, ...top, [1290, 800], [1010, 800], [980, 700], [990, 600], [940, 520], [900, 470], [860, 400], [770, 350], [690, 326], [610, 306], [572, 288]);
        k.poly(d, [572, 288], [700, 300], [840, 326], [960, 400], [1040, 520], [1080, 660], [1110, 800], [1010, 800], [980, 700], [990, 600], [940, 520], [900, 470], [860, 400], [770, 350], [690, 326], [610, 306]); k.poly(r, ...top, [1290, 246], [1040, 256], [900, 258], [800, 268], [690, 264], [590, 270], [566, 274]);
        for (let i = 0; i < 9; i++) k.line(k.alpha(d, 0.7), 4, [780 + i * 36, 288 + i * 34], [1000 + i * 24, 284 + i * 44], [1290, 270 + i * 50]); for (const x of [900, 1030, 1160, 1230]) k.line(k.alpha(d, 0.8), 6, [x, 262], [x + 14, 330], [x + 4, 420]);
        person(k, 640, 248, 74, p.b); k.rect(p.c, 648, 192, 15, 30, 5); person(k, 690, 246, 56, p.a);
        k.pine(k.dark(p.a, 0.5), 820, 248, 96); leaves(k, [k.dark(p.a, 0.4)], 10, 940, 1290, 222, 236, 14, 26); k.pine(p.ink, 70, 800, 330); k.pine(p.ink, 180, 806, 230); k.pine(p.ink, 0, 806, 240); for (const [x, y, s] of [[380, 420, 1], [450, 392, 0.7]]) k.curve(p.ink, 5 * s, [x - 40 * s, y - 10 * s], [x - 16 * s, y - 16 * s], [x, y], [x + 16 * s, y - 16 * s], [x + 40 * s, y - 10 * s]);
      } },
      { name: 'Thorncrown Chapel', sun: false, draw(k) {
        const { p, rnd } = k, X = 690, B = 640, wood = p.pale;
        leaves(k, [p.far, k.mix(p.far, p.a, 0.2)], 70, -10, 1290, 350, 560, 40, 76); for (let i = 0; i < 26; i++) { const x = i * 52 + rnd(-14, 14); if (Math.abs(x - X) > 190) k.rect(p.mid, x, 200 + rnd(0, 140), rnd(9, 18), 460); } leaves(k, [k.dark(p.a, 0.35), k.dark(p.a, 0.5), p.mid], 90, -10, 450, 320, 440, 30, 60); leaves(k, [k.dark(p.a, 0.35), k.dark(p.a, 0.5), p.mid], 90, 930, 1290, 130, 400, 30, 66); k.land(p.near, [[0, 640], [400, 610], [900, 610], [1290, 640]], true);
        // A tall glass hall: crossed timbers repeat behind each other toward the far wall.
        k.poly(k.lit ? k.mix(p.glow, p.a, 0.35) : k.light(p.sky[3], 0.25), [540, B], [540, 236], [X, 92], [840, 236], [840, B]);
        for (let j = 0; j < 5; j++) { const s = 0.36 + j * 0.16, cy = 470, q = k.mix(k.dark(wood, 0.72), k.dark(wood, 0.3), j / 4), f = (x, y) => [X + (x - X) * s, cy + (y - cy) * s], lw = 2 + j * 1.2; for (const u of [-1, 1]) { const e = X + u * 146; k.line(q, lw * 1.5, f(e, B), f(e, 236), f(X, 96)); k.line(q, lw, f(e, 330), f(X - u * 70, 164)); k.line(q, lw, f(e, 240), f(X - u * 108, 204)); k.line(q, lw, f(e, 420), f(X, 236), f(X, 96)); } k.line(q, lw, f(X - 146, 300), f(X + 146, 300)); }
        k.poly(k.dark(wood, 0.5), [X - 40, 566], [X + 40, 566], [X + 150, B], [X - 150, B]); for (let i = 0; i < 4; i++) for (const u of [-1, 1]) k.rect(p.ink, X + u * (54 + i * 24) - 14 - i * 3, 572 + i * 15, 28 + i * 6, 10);
        for (const u of [-1, 1]) { k.line(wood, 13, [X + u * 150, B], [X + u * 150, 236]); for (const y of [330, 430, 530]) k.line(wood, 5, [X + u * 150, y], [X + u * 96, y]); k.line(wood, 5, [X + u * 96, 188], [X + u * 96, B]); } k.line(wood, 6, [540, 330], [840, 330]); k.line(k.dark(p.b, 0.15), 24, [500, 256], [X, 80], [880, 256]); k.line(k.light(p.b, 0.35), 6, [496, 246], [X, 68], [884, 246]);
        for (const [x, w] of [[512, 60], [868, 60]]) { k.rect(k.dark(wood, 0.45), x - w / 2, 560, w, 84); for (let i = 0; i < 9; i++) k.rect(k.dark(wood, 0.25 + (i % 3) * 0.15), x - w / 2 + 2 + (i % 3) * 19, 564 + Math.floor(i / 3) * 26, 17, 22, 5); } if (k.lit) { k.glow(p.glow, X, 380, 330, 0.4); for (const x of [560, 820]) k.glow(p.glow, x, 430, 60, 0.6); }
        k.land(k.dark(p.near, 0.25), [[0, 700], [400, 660], [1290, 690]], true); k.poly(k.mix(wood, p.near, 0.3), [590, B], [790, B], [930, 800], [450, 800]); for (let i = 1; i < 6; i++) { const t = (i / 6) ** 1.4; k.line(k.alpha(p.ink, 0.3), 3, [590 - 140 * t, B + 160 * t], [790 + 140 * t, B + 160 * t]); } k.poly(k.alpha(p.ink, 0.2), [590, B], [604, B], [490, 800], [450, 800]);
        leaves(k, [k.dark(p.a, 0.5), k.dark(p.a, 0.62), k.dark(p.b, 0.4)], 44, -10, 420, 710, 800, 26, 50); leaves(k, [k.dark(p.a, 0.5), k.dark(p.a, 0.62), k.dark(p.b, 0.4)], 44, 960, 1290, 700, 800, 26, 50); for (const [x, w] of [[90, 34], [270, 22], [1120, 30], [1240, 40]]) k.rect(p.ink, x, 0 + (x < 540 ? 330 : 0), w, 800); leaves(k, [k.dark(p.a, 0.55), k.dark(p.a, 0.68)], 20, -10, 400, 330, 390, 34, 60); leaves(k, [k.dark(p.a, 0.55), k.dark(p.a, 0.68)], 24, 1040, 1290, -10, 90, 40, 76); person(k, 640, 730, 76, p.b); person(k, 684, 732, 66, p.c);
      } },
    ] },
  });
}
