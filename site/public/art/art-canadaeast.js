// Quebec, the Atlantic provinces and Nunavut.
{
  // A filled shape: [x, y] is a straight edge, [cx, cy, x, y] a curved one.
  const shape = (k, color, [x, y], ...parts) => { const { c } = k; c.fillStyle = color; c.beginPath(); c.moveTo(x, y); for (const s of parts) s.length === 2 ? c.lineTo(...s) : c.quadraticCurveTo(...s); c.closePath(); c.fill(); };
  // A steep hipped roof whose ridge is `ridge` of its width, with the right side in shade.
  const hip = (k, color, x, w, base, h, ridge = 0.5) => { const i = w * (1 - ridge) / 2; k.poly(color, [x, base], [x + i, base - h], [x + w - i, base - h], [x + w, base]); k.poly(k.dark(color, 0.3), [x + w * 0.68, base], [x + w - i - w * ridge * 0.3, base - h], [x + w - i, base - h], [x + w, base]); };
  // A wall with even rows of windows, glowing at night.
  const wall = (k, color, x, y, w, h, cols, rows, pane = [7, 11]) => {
    k.rect(color, x, y, w, h); k.rect(k.dark(color, 0.2), x + w * 0.68, y, w * 0.32, h);
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) k.rect(k.lit && k.rnd() < 0.6 ? k.p.glow : k.dark(color, 0.6), x + w * (i + 0.5) / cols - pane[0] / 2, y + h * (r + 0.5) / rows - pane[1] / 2, ...pane);
  };
  // A house with its gable to the viewer.
  const house = (k, color, x, base, w, h, roof = k.p.ink) => { wall(k, color, x, base - h, w, h, 2, h > 60 ? 2 : 1, [w * 0.16, w * 0.2]); k.poly(color, [x, base - h + 1], [x + w / 2, base - h - w * 0.5], [x + w, base - h + 1]); k.line(roof, w * 0.09, [x - w * 0.05, base - h + 2], [x + w / 2, base - h - w * 0.52], [x + w * 1.05, base - h + 2]); };
  const birds = (k, color, ...at) => { for (const [x, y, s] of at) k.curve(color, s * 0.13, [x - s, y - s * 0.25], [x - s * 0.45, y - s * 0.5], [x, y], [x + s * 0.45, y - s * 0.5], [x + s, y - s * 0.25]); };
  const person = (k, color, x, base, h) => { k.disc(color, x, base - h * 0.88, h * 0.12); k.rect(color, x - h * 0.14, base - h * 0.74, h * 0.28, h * 0.42, h * 0.1); k.line(color, h * 0.1, [x - h * 0.06, base - h * 0.35], [x - h * 0.09, base]); k.line(color, h * 0.1, [x + h * 0.06, base - h * 0.35], [x + h * 0.1, base]); };
  // A fishing boat facing right, `s` long.
  const boat = (k, color, x, y, s) => { shape(k, color, [x, y - s * 0.16], [x + s * 0.6, y - s * 0.14, x + s, y - s * 0.28], [x + s * 0.95, y - s * 0.05, x + s * 0.82, y], [x + s * 0.06, y]); k.rect(k.p.pale, x + s * 0.44, y - s * 0.4, s * 0.24, s * 0.25, 2); k.rect(k.p.ink, x + s * 0.57, y - s * 0.35, s * 0.09, s * 0.09); k.rect(k.p.ink, x + s * 0.42, y - s * 0.43, s * 0.3, s * 0.04); k.line(k.p.ink, s * 0.02, [x + s * 0.5, y - s * 0.42], [x + s * 0.5, y - s * 0.72]); k.rect(k.alpha(k.p.pale, 0.35), x - s * 0.1, y, s * 1.1, 3); if (k.lit) k.glow(k.p.glow, x + s * 0.6, y - s * 0.3, s * 0.4, 0.5); };
  // A lighthouse lantern sitting on y, `w` wide.
  const lantern = (k, color, x, y, w) => { const d = k.dark(color, 0.3); k.rect(d, x - w * 0.72, y - w * 0.12, w * 1.44, w * 0.14); for (let i = -3; i <= 3; i++) k.line(d, w * 0.04, [x + i * w * 0.22, y - w * 0.1], [x + i * w * 0.22, y - w * 0.36]); k.line(d, w * 0.05, [x - w * 0.68, y - w * 0.36], [x + w * 0.68, y - w * 0.36]); k.rect(k.lit ? k.p.glow : k.p.pale, x - w * 0.38, y - w * 0.85, w * 0.76, w * 0.75); for (const i of [-0.38, -0.13, 0.12, 0.36]) k.rect(color, x + i * w - w * 0.02, y - w * 0.85, w * 0.05, w * 0.75); k.poly(color, [x - w * 0.54, y - w * 0.83], [x, y - w * 1.4], [x + w * 0.54, y - w * 0.83]); k.disc(color, x, y - w * 1.42, w * 0.09); if (k.lit) k.glow(k.p.glow, x, y - w * 0.5, w * 3, 0.6); };
  // A winding road through the points, widening from w0 to w1.
  const road = (k, color, pts, w0, w1) => {
    const at = pts.map((q, i) => i && i < pts.length - 1 ? pts[i + 1].map((v, j) => (v - pts[i - 1][j]) / 2) : [0, 0]), way = [];
    for (let i = 0; i < pts.length - 1; i++) for (let t = 0; t < 1; t += 0.05) way.push([0, 1].map(j => (2 * t ** 3 - 3 * t * t + 1) * pts[i][j] + (t ** 3 - 2 * t * t + t) * at[i][j] + (3 * t * t - 2 * t ** 3) * pts[i + 1][j] + (t ** 3 - t * t) * at[i + 1][j]));
    const wide = i => w0 + (w1 - w0) * (i / way.length) ** 1.8;
    for (const [tint, s] of [[k.dark(color, 0.55), 1.35], [color, 1]]) way.forEach((q, i) => i && k.line(tint, wide(i) * s, way[i - 1], q));
    way.forEach((q, i) => i % 4 === 1 && k.line(k.dark(color, 0.6), wide(i) * 0.09, way[i - 1], q));
  };
  const lupins = (k, x0, x1, base) => { const { p, rnd } = k; for (let x = x0; x < x1; x += rnd(13, 26)) { const y = base + rnd(-14, 34), h = rnd(50, 96), color = [p.a, p.b, p.c, p.pale][Math.floor(rnd(0, 4))]; k.line(k.dark(p.near, 0.2), 4, [x, y + 60], [x, y - h * 0.5]); for (let i = 0; i < 6; i++) k.disc(i % 2 ? color : k.dark(color, 0.18), x, y - h * 0.35 - i * h * 0.12, 9 - i * 1.3, 7); } };

  art.add('canada', {
    quebec: { name: 'Quebec', base: 320, scheme: 'analogous', scenes: [
      { name: 'Montreal skyline', sun: [590, 90], draw(k) {
        const { p } = k, t = p.a;
        k.land(p.far, [[0, 420], [150, 385], [330, 345], [500, 385], [700, 460], [980, 490], [1280, 470]], true); // Mount Royal and its cross
        k.line(p.pale, 4, [330, 370], [330, 326]); k.line(p.pale, 4, [319, 338], [341, 338]);
        k.city(p.mid, -10, 1290, 480, 590, { base: 680 });
        k.building(p.near, 60, 430, 84, 680); k.rect(p.near, 82, 412, 40, 20); // Place Ville Marie
        k.building(p.near, 190, 420, 74, 680); k.poly(p.b, [186, 421], [227, 366], [268, 421]); // 1000 De La Gauchetiere
        k.building(p.near, 300, 440, 58, 680); k.poly(p.near, [300, 441], [358, 404], [358, 441]); k.line(p.near, 4, [354, 410], [354, 362]);
        k.city(p.near, 960, 1290, 500, 590, { base: 680 });
        // The stadium, with the tower leaning over it and holding up its roof.
        const shell = k.mix(p.pale, p.c, 0.3);
        k.dome(k.dark(shell, 0.25), 600, 690, 350, 150); k.dome(shell, 585, 690, 330, 146);
        for (let i = -6; i <= 6; i++) shape(k, k.dark(shell, 0.42), [585 + i * 25, 552 + i * i * 0.4], [585 + i * 44, 575 + i * i, 585 + i * 51, 690], [585 + i * 51 + 9, 690], [585 + i * 44 + 6, 575 + i * i, 585 + i * 25 + 4, 552 + i * i * 0.4]);
        k.disc(k.dark(shell, 0.5), 585, 556, 172, 26); k.disc(p.pale, 585, 552, 152, 20);
        for (let i = -5; i <= 5; i++) k.line(k.alpha(p.pale, 0.75), 2, [668, 118], [585 + i * 27, 552 - Math.sqrt(25 - i * i) * 1.5]);
        shape(k, t, [640, 92], [648, 66, 706, 58], [850, 235, 1030, 690], [812, 690], [812, 350, 648, 134]);
        shape(k, k.dark(t, 0.38), [706, 58], [850, 235, 1030, 690], [935, 690], [830, 300, 690, 88]);
        shape(k, k.light(t, 0.45), [640, 92], [646, 72, 690, 62], [702, 84], [660, 98, 644, 116]);
        for (let i = 0; i < 4; i++) k.poly(k.lit ? p.glow : p.ink, [650 + i * 12, 94 - i * 5], [659 + i * 12, 90 - i * 5], [663 + i * 12, 100 - i * 5], [654 + i * 12, 105 - i * 5]);
        if (k.lit) k.glow(p.glow, 672, 92, 80, 0.5);
        k.land(k.dark(p.near, 0.25), [[0, 672], [400, 688], [900, 684], [1280, 668]], true);
        for (let i = 0; i < 26; i++) k.tree(k.mix([p.a, p.b, p.c][i % 3], p.near, 0.35), i * 52 + k.rnd(-14, 14), 790 + k.rnd(-16, 24), k.rnd(70, 112));
      } },
      { name: 'Ch\u00e2teau Frontenac', sun: [570, 90], draw(k) {
        const { p, rnd } = k, brick = k.mix(p.a, p.pale, 0.5), roof = k.dark(p.c, 0.12);
        k.land(p.far, [[0, 420], [260, 370], [520, 410], [860, 360], [1280, 400]], true);
        k.land(p.mid, [[0, 560], [160, 520], [380, 490], [470, 480], [1010, 480], [1280, 540]]); // the cape
        for (const [x, w, y, r] of [[480, 130, 372, 84], [880, 110, 366, 88], [780, 110, 340, 96], [590, 70, 326, 110]]) { wall(k, brick, x, y, w, 520 - y, Math.round(w / 20), 6); hip(k, roof, x - 5, w + 10, y, r, 0.6); for (let i = 1; i < 4; i++) house(k, brick, x + w * i / 4 - 7, y - 4, 14, 14, roof); }
        const turret = (x, y, r, h) => { wall(k, k.light(brick, 0.2), x - r, y, r * 2, 520 - y, 2, 7, [6, 10]); hip(k, roof, x - r - 4, r * 2 + 8, y, h, 0.03); k.line(roof, 3, [x, y - h], [x, y - h - 16]); };
        wall(k, brick, 652, 214, 128, 306, 6, 12); // the great tower
        hip(k, roof, 644, 144, 216, 122, 0.52); for (const x of [672, 706, 740]) house(k, brick, x - 9, 210, 20, 22, roof);
        for (const x of [686, 746]) k.line(roof, 4, [x, 96], [x, 66]);
        turret(658, 226, 14, 74); turret(776, 226, 14, 74); turret(486, 380, 20, 84); turret(988, 372, 22, 92); turret(872, 344, 17, 80);
        k.rect(p.pale, 400, 514, 660, 7); for (let x = 404; x < 1060; x += 15) k.rect(p.pale, x, 500, 3, 16); k.rect(p.pale, 400, 498, 660, 3); // the boardwalk
        k.poly(p.near, [0, 590], [200, 560], [380, 522], [1080, 522], [1280, 590], [1280, 720], [0, 720]);
        for (let i = 0; i < 16; i++) k.poly(k.mix(p.near, p.mid, 0.5), [i * 82 - 20, 720], [i * 82 + rnd(0, 30), 540 + Math.abs(i - 8) * 8], [i * 82 + rnd(36, 56), 720]);
        for (let x = -8; x < 1280;) { const w = rnd(50, 76); house(k, k.mix([p.a, p.pale, p.b, p.c][Math.floor(rnd(0, 4))], p.near, 0.22), x, 726, w, rnd(50, 84), p.ink); x += w + rnd(0, 6); }
        k.water(722);
      } },
      { name: 'Perc\u00e9 Rock', sun: [905, 110], draw(k) {
        const { p, rnd, c } = k, r = p.a;
        k.land(p.far, [[0, 500], [120, 440], [260, 480], [420, 560]], true); k.land(p.far, [[960, 560], [1120, 505], [1280, 490]], true);
        k.water(556);
        const rock = () => shape(k, r, [470, 604], [500, 470, 512, 330], [538, 210], [566, 150], [640, 158], [700, 182], [770, 192], [834, 214], [868, 246], [880, 330], [884, 604], [824, 604], [822, 500], [812, 424, 782, 420], [744, 424, 738, 510], [730, 604]);
        const long = () => { c.translate(-156, 0); c.scale(1.3, 1); }; // the rock is far longer than it is tall
        k.reflect(604, () => { long(); rock(); }, 0.3);
        c.save(); long(); rock(); shape(k, k.dark(r, 0.12), [908, 604], [916, 400], [928, 318], [950, 300], [968, 340], [976, 470], [992, 604]);
        c.save(); c.beginPath(); c.rect(460, 100, 540, 504); c.clip();
        shape(k, k.light(r, 0.35), [470, 604], [500, 470, 512, 330], [538, 210], [566, 150], [578, 260], [560, 420], [548, 604]); // the sunlit prow
        for (const [x, y, w] of [[610, 164, 22], [668, 178, 16], [712, 190, 14], [842, 226, 18]]) k.poly(k.dark(r, 0.28), [x, y], [x + w, y + 90], [x + w * 0.6, 420], [x + w * 1.6, 604], [x - w, 604], [x - w * 0.4, 330]);
        shape(k, k.dark(r, 0.5), [782, 420], [812, 424, 822, 500], [824, 604], [806, 604], [806, 480, 776, 421]);
        k.poly(k.dark(r, 0.4), [950, 300], [968, 340], [976, 470], [992, 604], [956, 604], [950, 420]);
        for (let i = 0; i < 6; i++) k.line(k.alpha(k.dark(r, 0.6), 0.3), 3, [590, 230 + i * 58], [660, 236 + i * 58], [724, 230 + i * 58]);
        c.restore();
        k.blob(p.near, [566, 153], [600, 143], [680, 164], [770, 180], [846, 212], [866, 240], [820, 220], [740, 200], [640, 170], [566, 158]);
        k.rect(k.alpha(p.pale, 0.55), 462, 601, 286, 5, 3); k.rect(k.alpha(p.pale, 0.55), 816, 601, 190, 5, 3); c.restore();
        birds(k, p.pale, [610, 90, 26], [676, 122, 18], [730, 84, 22], [800, 146, 16], [1090, 210, 24], [1160, 170, 18]);
        boat(k, p.b, 190, 690, 170);
        k.land(p.ink, [[760, 800], [900, 756], [1060, 740], [1180, 700], [1280, 690]], true);
        for (const [x, y, s] of [[1070, 744, 1], [1150, 716, 1.25], [1226, 700, 1.1]]) { k.blob(p.pale, [x - 34 * s, y], [x - 12 * s, y - 34 * s], [x + 12 * s, y - 40 * s], [x + 16 * s, y - 8 * s], [x - 34 * s, y]); k.curve(p.pale, 15 * s, [x + 6 * s, y - 28 * s], [x + 14 * s, y - 50 * s], [x + 10 * s, y - 62 * s]); k.disc(p.b, x + 11 * s, y - 64 * s, 8 * s); k.poly(p.pale, [x + 16 * s, y - 68 * s], [x + 36 * s, y - 60 * s], [x + 16 * s, y - 59 * s]); k.poly(p.ink, [x - 40 * s, y + 2], [x - 20 * s, y - 14 * s], [x - 14 * s, y]); } // gannets
      } },
    ] },

    newbrunswick: { name: 'New Brunswick', base: 176, scheme: 'complementary', scenes: [
      { name: 'Saint John skyline', sun: [590, 100], draw(k) {
        const { p, rnd } = k, brick = p.b;
        k.land(p.far, [[0, 470], [240, 420], [520, 400], [840, 350], [1100, 400], [1280, 380]], true);
        k.city(p.mid, -10, 1290, 420, 540, { base: 690, gap: [620, 780] });
        k.building(k.light(p.mid, 0.15), 836, 300, 104, 690, 0.5); k.building(k.light(p.mid, 0.05), 940, 336, 60, 690, 0.5); // Brunswick Square
        k.building(p.near, 400, 392, 92, 690); k.rect(p.near, 418, 376, 40, 18);
        // Trinity Church on the hill.
        const s = k.mix(p.a, p.pale, 0.35), roof = k.dark(p.c, 0.3);
        k.poly(roof, [720, 420], [742, 340], [880, 340], [904, 420]); wall(k, k.dark(s, 0.12), 724, 418, 176, 110, 6, 1, [12, 50]);
        wall(k, s, 656, 262, 74, 270, 2, 3, [12, 40]); k.disc(p.pale, 693, 282, 15); k.line(p.ink, 3, [693, 282], [693, 272]); k.line(p.ink, 3, [693, 282], [701, 285]);
        hip(k, p.a, 654, 78, 262, 186, 0.02); for (const x of [660, 726]) hip(k, p.a, x - 9, 18, 264, 52, 0.05); k.line(p.pale, 4, [693, 78], [693, 48]); k.line(p.pale, 4, [684, 60], [702, 60]);
        // Brick streets stepping down to the harbour.
        for (const [y, n] of [[540, 0.35], [616, 0.18], [700, 0]]) for (let x = -20; x < 1290;) { const w = rnd(46, 80), h = rnd(70, 104), color = k.mix([brick, p.a, k.dark(brick, 0.2), p.c][Math.floor(rnd(0, 4))], p.near, 0.15 + n); wall(k, color, x, y - h, w, h + 40, 3, 4, [7, 12]); k.rect(k.dark(color, 0.35), x - 2, y - h - 6, w + 4, 8); if (rnd() < 0.4) k.rect(k.dark(color, 0.3), x + w * 0.7, y - h - 22, 9, 18); x += w + 3; }
        k.water(706);
        // A wharf at low tide, and a tug.
        k.rect(k.dark(p.near, 0.5), 0, 690, 390, 16); for (let x = 12; x < 390; x += 34) { k.rect(k.dark(p.near, 0.5), x, 700, 11, 70); k.rect(k.mix(p.near, p.c, 0.35), x, 738, 11, 32); }
        shape(k, p.ink, [600, 734], [720, 740, 806, 716], [796, 768], [616, 768]); k.rect(p.b, 604, 742, 194, 7); k.rect(p.pale, 680, 690, 82, 44, 4); k.rect(p.pale, 700, 664, 46, 30, 4); k.rect(p.ink, 706, 671, 34, 11); k.rect(p.a, 654, 676, 22, 60); k.rect(p.ink, 654, 676, 22, 10); if (k.lit) k.glow(p.glow, 724, 676, 70, 0.5);
      } },
      { name: 'Hopewell Rocks', sun: [905, 100], draw(k) {
        const { p, rnd, c } = k, r = p.b;
        k.land(p.far, [[0, 440], [300, 400], [640, 430], [1000, 410], [1280, 430]], true);
        k.wash(500, 560, k.light(p.water, 0.15), p.water);
        const sand = k.mix(p.far, p.a, 0.4); k.wash(556, 800, k.light(sand, 0.25), k.dark(sand, 0.4));
        for (let i = 0; i < 16; i++) k.disc(k.alpha(k.light(p.water, 0.5), 0.5), rnd(0, 1280), rnd(575, 780), rnd(40, 130), rnd(3, 8));
        // Each flowerpot: wide shoulders, a waist worn by the tide, trees on top.
        const pot = (x, top, base, w, foot, tone, tree) => {
          const h = base - top, body = [[x - w * 0.5, top + h * 0.05], [x - w * 0.36, top - h * 0.03], [x + w * 0.3, top - h * 0.04], [x + w * 0.5, top + h * 0.06], [x + w * 0.56, top + h * 0.3, x + w * 0.42, top + h * 0.48], [x + foot * 0.5, top + h * 0.68, x + foot * 0.46, top + h * 0.82], [x + foot * 0.5, top + h * 0.93, x + foot * 0.72, base], [x - foot * 0.72, base], [x - foot * 0.46, top + h * 0.93, x - foot * 0.5, top + h * 0.8], [x - foot * 0.52, top + h * 0.66, x - w * 0.46, top + h * 0.44], [x - w * 0.58, top + h * 0.24, x - w * 0.5, top + h * 0.05]];
          k.disc(k.alpha(p.ink, 0.35), x + foot * 0.4, base + 3, foot * 1.4, 13);
          k.pines(k.dark(p.c, 0.3), x - w * 0.36, x + w * 0.4, top + h * 0.02, tree * 0.6, tree, w * 0.14);
          shape(k, tone, ...body); c.save(); c.clip();
          shape(k, k.dark(tone, 0.36), [x + w * 0.16, top - h * 0.06], [x + w * 0.28, top + h * 0.3, x + foot * 0.12, top + h * 0.6], [x - foot * 0.05, top + h * 0.8, x + foot * 0.2, base], [x + w, base], [x + w, top - h * 0.1]);
          for (let i = 1; i < 9; i++) k.curve(k.alpha(k.dark(tone, 0.65), 0.4), 3, [x - w * 0.6, top + h * i * 0.1], [x - w * 0.1, top + h * i * 0.1 + 12], [x + w * 0.2, top + h * i * 0.1 + 3], [x + w * 0.6, top + h * i * 0.1 + 16]);
          k.rect(k.alpha(p.near, 0.4), x - w, top + h * 0.8, w * 2, h * 0.2); c.restore();
        };
        // The cliff they broke away from.
        shape(k, k.dark(r, 0.25), [1290, 150], [1090, 176], [1060, 300, 1080, 420], [1040, 520, 1030, 640], [1290, 660]); shape(k, k.dark(r, 0.5), [1290, 200], [1180, 230], [1150, 420, 1170, 650], [1290, 660]);
        k.pines(k.dark(p.c, 0.3), 1096, 1290, 182, 60, 120, 22);
        pot(280, 390, 600, 150, 74, k.mix(r, p.far, 0.35), 74);
        pot(936, 270, 636, 190, 92, k.mix(r, p.a, 0.4), 90);
        pot(690, 150, 676, 268, 126, p.a, 112);
        person(k, p.ink, 556, 690, 54); person(k, p.ink, 526, 692, 40); person(k, p.ink, 826, 676, 48);
        k.land(k.dark(p.near, 0.4), [[0, 742], [180, 730], [360, 770], [560, 800]], true); birds(k, p.pale, [600, 400, 18], [470, 440, 14]);
      } },
      { name: 'Hartland covered bridge', sun: [800, 100], draw(k) {
        const { p, rnd } = k, w = p.b;
        k.land(p.far, [[0, 370], [240, 330], [560, 290], [860, 330], [1280, 270]], true);
        k.land(p.mid, [[0, 420], [300, 380], [700, 410], [1280, 350]], true);
        for (let i = 0; i < 150; i++) k.disc(k.mix([p.a, p.b, p.c, p.near, p.mid][i % 5], p.mid, 0.45), rnd(0, 1290), rnd(415, 490), rnd(14, 28), rnd(14, 30));
        k.water(500);
        // The long side runs away to the right; everything shrinks toward (1420, 432).
        const to = (x, y) => [x, y + (432 - y) * (x - 760) / 660], strip = (color, y0, y1, x0 = 760, x1 = 1290) => k.poly(color, to(x0, y0), to(x1, y0), to(x1, y1), to(x0, y1));
        for (let i = 0; i < 6; i++) { const x = 1420 - 600 / (1 + i * 0.36), s = (1420 - x) / 660, [, y] = to(x, 470); k.poly(k.mix(p.pale, p.near, 0.35), [x - 26 * s, y - 4], [x + 26 * s, y - 4], [x + 36 * s, 470 + 170 * s], [x - 40 * s, 470 + 170 * s]); k.rect(k.alpha(p.pale, 0.4), x - 50 * s, 470 + 168 * s, 100 * s, 4); }
        strip(k.dark(w, 0.2), 210, 482); strip(k.dark(p.near, 0.45), 470, 494);
        for (let i = 0; i < 46; i++) { const x = 1420 - 660 / (1 + i * 0.09); k.line(k.alpha(p.ink, 0.35), 2, to(x, 214), to(x, 470)); }
        for (let i = 0; i < 9; i++) { const x = 1420 - 610 / (1 + i * 0.3), v = 34 * (1420 - x) / 660; strip(k.lit ? p.glow : k.dark(w, 0.7), 270, 318, x, x + v); }
        k.poly(k.dark(p.c, 0.45), [670, 96], to(1290, 96), to(1290, 226), to(776, 226)); k.poly(k.dark(p.c, 0.25), [670, 96], to(1290, 96), to(1290, 108), [674, 110]);
        // The way in.
        k.poly(w, [566, 220], [670, 104], [764, 220], [764, 486], [566, 486]); for (let x = 580; x < 764; x += 14) k.line(k.alpha(p.ink, 0.22), 2, [x, 220 - Math.max(0, 100 - Math.abs(x - 668) * 1.08)], [x, 486]);
        shape(k, p.ink, [604, 486], [604, 286], [612, 252, 667, 250], [722, 252, 730, 286], [730, 486]); if (k.lit) { k.glow(p.glow, 667, 350, 110, 0.55); }
        shape(k, k.alpha(p.glow, 0.5), [640, 486], [650, 400], [684, 400], [696, 486]);
        k.line(p.pale, 9, [604, 486], [604, 286], [618, 258], [667, 250], [716, 258], [730, 286], [730, 486]); k.line(p.pale, 13, [552, 236], [670, 100], [778, 236]);
        // The near bank and the road up to it.
        k.land(k.dark(p.near, 0.12), [[0, 520], [200, 506], [420, 484], [780, 484], [800, 560], [880, 640], [1010, 740], [1080, 800]]);
        shape(k, k.mix(p.near, p.pale, 0.45), [606, 486], [560, 600, 250, 800], [640, 800], [740, 620, 728, 486]);
        for (const [x, y, h] of [[60, 640, 190], [180, 590, 150], [330, 560, 120], [470, 530, 100], [30, 790, 230], [830, 780, 120]]) k.tree([p.a, p.b, p.c][h % 3], x, y, h);
        for (let i = 0; i < 9; i++) k.rect(p.pale, 706 + i * 26, 560 + i * 26, 8, 44); k.line(p.pale, 5, [710, 572], [918, 780]);
      } },
    ] },

    novascotia: { name: 'Nova Scotia', base: 212, scheme: 'complementary', scenes: [
      { name: 'Halifax skyline', sun: [585, 105], draw(k) {
        const { p } = k, white = p.pale, x = 690, shade = k.dark(p.pale, 0.3);
        k.land(p.far, [[0, 450], [400, 430], [800, 440], [1280, 420]], true);
        k.rect(p.water, 0, 470, 1280, 140);
        for (const u of [110, 330]) { k.rect(p.a, u, 372, 7, 120); k.rect(p.a, u + 18, 372, 7, 120); k.rect(p.a, u, 384, 25, 5); k.rect(p.a, u, 412, 25, 5); } // the Macdonald Bridge
        k.rect(p.a, 0, 452, 520, 6); k.curve(p.a, 3, [342, 374], [390, 440], [440, 456]); for (const [a, b] of [[-90, 122], [122, 342]]) k.curve(p.a, 3, [a, 374], [(a * 3 + b) / 4, 440], [(a + b) / 2, 458], [(a + b * 3) / 4, 440], [b, 374]);
        k.city(p.mid, 400, 1290, 380, 500, { base: 620 });
        for (const u of [930, 1040]) { k.building(k.light(p.mid, 0.2), u, 320, 84, 620, 0.5); k.building(k.light(p.mid, 0.2), u + 14, 296, 56, 330, 0.5); } // Purdy's Wharf
        k.building(p.near, 1150, 356, 90, 620, 0.5); k.building(p.near, 440, 410, 80, 620, 0.5); k.building(p.near, 846, 390, 74, 620, 0.5); k.city(p.near, -10, 420, 520, 580, { base: 640 });
        // The Old Town Clock.
        const roof = k.dark(p.c, 0.35);
        hip(k, roof, 566, 248, 474, 42, 0.7); wall(k, white, 578, 472, 224, 118, 6, 1, [16, 44]); for (let i = 0; i < 7; i++) k.rect(shade, 580 + i * 35.5, 472, 6, 118); k.rect(shade, 570, 468, 240, 8);
        const tier = (y, h, w) => { k.rect(white, x - w / 2, y, w, h); k.rect(shade, x + w * 0.22, y, w * 0.28, h); k.rect(k.dark(p.pale, 0.12), x - w / 2, y, w * 0.2, h); k.rect(p.b, x - w / 2 - 7, y - 6, w + 14, 8, 2); };
        tier(336, 104, 124); for (let i = 0; i < 5; i++) { k.rect(k.lit ? p.glow : roof, x - 53 + i * 23, 358, 13, 66, 6); }
        tier(210, 126, 100); k.disc(roof, x, 270, 41); k.disc(k.lit ? p.glow : k.light(white, 0.5), x, 270, 35); for (let i = 0; i < 12; i++) k.disc(p.ink, x + Math.cos(i * Math.PI / 6) * 28, 270 + Math.sin(i * Math.PI / 6) * 28, 2.2); k.line(p.ink, 5, [x, 270], [x - 15, 256]); k.line(p.ink, 4, [x, 270], [x + 16, 247]);
        tier(144, 66, 76); for (let i = 0; i < 4; i++) k.rect(roof, x - 31 + i * 17, 156, 10, 42, 5);
        k.dome(p.b, x, 140, 42, 44); k.dome(k.dark(p.b, 0.3), x + 18, 140, 24, 36); k.line(p.b, 5, [x, 98], [x, 56]); k.disc(p.b, x, 70, 7); if (k.lit) k.glow(p.glow, x, 270, 120, 0.4);
        // Citadel Hill.
        k.land(k.dark(p.near, 0.05), [[0, 640], [300, 606], [560, 588], [820, 588], [1100, 616], [1280, 650]], true);
        k.land(k.dark(p.near, 0.3), [[0, 700], [420, 690], [900, 740], [1280, 700]], true);
        k.poly(k.mix(p.near, p.pale, 0.5), [672, 590], [708, 590], [790, 800], [590, 800]); for (let i = 0; i < 12; i++) k.rect(k.alpha(p.ink, 0.35), 671 - i * 7, 602 + i * 17, 38 + i * 14.4, 4);
        for (const [u, y, h] of [[90, 690, 130], [220, 670, 100], [1080, 690, 120], [1210, 716, 150], [960, 660, 90]]) k.tree(k.mix(p.a, p.near, 0.4), u, y, h);
      } },
      { name: "Peggy's Cove", sun: [860, 110], draw(k) {
        const { p, rnd } = k, x = 690, g = k.mix(p.far, p.pale, 0.25);
        k.water(500); k.blob(p.far, [-10, 512], [60, 474], [220, 462], [330, 490], [400, 512], [-10, 512]);
        k.poly(p.pale, [x - 38, 170], [x + 38, 170], [x + 66, 520], [x - 66, 520]); k.poly(k.dark(p.pale, 0.12), [x - 38, 170], [x - 22, 170], [x - 40, 520], [x - 66, 520]); k.poly(k.dark(p.pale, 0.32), [x + 16, 170], [x + 38, 170], [x + 66, 520], [x + 28, 520]);
        for (const y of [250, 350]) { k.rect(p.b, x - 14, y - 4, 24, 36); k.rect(k.lit ? p.glow : p.ink, x - 9, y, 14, 28); }
        k.poly(p.b, [x - 24, 520], [x - 24, 452], [x - 2, 436], [x + 20, 452], [x + 20, 520]);
        k.poly(p.b, [x - 50, 158], [x + 50, 158], [x + 40, 182], [x - 40, 182]); lantern(k, p.b, x, 160, 66);
        // Waves breaking on round granite.
        const stone = (color, u, y, w, h) => { shape(k, color, [u - w, y], [u - w * 0.95, y - h * 0.9, u - w * 0.3, y - h], [u + w * 0.7, y - h * 1.05, u + w, y]); shape(k, k.dark(color, 0.3), [u + w * 0.1, y], [u + w * 0.55, y - h * 0.3, u + w * 0.35, y - h * 0.99], [u + w * 0.8, y - h * 0.8, u + w, y]); };
        k.land(k.dark(g, 0.15), [[300, 660], [420, 590], [540, 522], [700, 500], [900, 512], [1090, 556], [1290, 590]], true);
        for (const [u, y, w, h] of [[560, 580, 110, 62], [800, 570, 130, 62], [1010, 610, 150, 76], [1230, 650, 140, 90], [430, 660, 110, 66]]) stone(g, u, y, w, h);
        k.land(k.dark(g, 0.3), [[250, 740], [380, 660], [620, 610], [860, 606], [1290, 670]], true);
        for (const [u, y, w, h] of [[640, 690, 160, 92], [900, 712, 170, 96], [1160, 760, 190, 116], [440, 760, 140, 84]]) stone(k.mix(g, p.near, 0.3), u, y, w, h);
        for (const [u, y, s] of [[270, 716, 1], [330, 660, 0.8], [210, 770, 1.2]]) for (let i = 0; i < 20; i++) k.disc(k.alpha(p.pale, 0.5), u + rnd(-70, 60) * s, y - rnd(0, 74) * s * rnd(), rnd(5, 17), rnd(4, 13));
        k.land(p.ink, [[540, 800], [760, 764], [1000, 790], [1290, 770]], true); person(k, p.ink, 880, 616, 50); person(k, p.ink, 910, 616, 44);
        birds(k, p.pale, [590, 130, 20], [560, 210, 14], [800, 240, 18]); boat(k, p.b, 90, 590, 90);
      } },
      { name: 'Cabot Trail, Cape Breton', sun: [585, 105], draw(k) {
        const { p, rnd, c } = k, slope = k.light(p.mid, 0.12);
        k.water(480);
        k.land(k.light(p.far, 0.15), [[60, 480], [180, 410], [330, 360], [560, 330], [900, 300]], true); k.water(484);
        k.land(k.light(p.far, 0.02), [[330, 560], [400, 450], [480, 380], [600, 260], [720, 230], [900, 220]]); k.water(566);
        const edge = [[330, 800], [420, 690], [476, 600], [520, 500], [580, 360], [650, 236], [716, 152], [780, 126], [920, 134], [1080, 104], [1290, 116]];
        k.c.save(); k.land(slope, edge); c.clip();
        for (const [x, y, w] of [[716, 152, 90], [860, 136, 120], [1070, 110, 130]]) k.poly(k.dark(slope, 0.22), [x, y], [x + w, y + 190], [x + w * 0.7, 420], [x + w * 2, 800], [x + w * 0.3, 800], [x + w * 0.1, 380]);
        // Autumn woods in drifts, thicker and larger toward us; bare rock along the sea.
        for (let y = 200; y < 830; y += 13) { const s = 0.35 + (y - 200) / 460, tone = Math.min(0.62, 0.2 + y / 1500); for (let x = 1300 - rnd(0, 40); x > 560 - (y - 380) * 0.36; x -= rnd(20, 40) * s) { const drift = Math.sin(x / 95 + y / 70) + Math.sin(x / 47 - y / 120) + rnd(-0.6, 0.6); if (drift > -0.9 && y > 235 + 42 * Math.sin(x / 74)) k.disc(k.mix(slope, k.dark([p.near, p.a, p.b][drift > 0.9 ? 2 : drift > 0 ? 1 : 0], rnd(0, 0.3)), tone), x, y + rnd(-6, 6), 20 * s, 17 * s); } }
        k.poly(k.light(p.far, 0.3), [716, 152], [728, 200], [668, 300], [640, 400], [570, 520], [560, 600], [480, 700], [450, 800], [320, 800], [420, 690], [476, 600], [520, 500], [580, 360], [650, 236]);
        for (const [x, y] of [[664, 226], [592, 350], [540, 480], [478, 610]]) k.poly(k.mix(p.far, p.mid, 0.6), [x, y], [x + 26, y + 60], [x - 6, y + 150], [x - 34, y + 230], [x - 40, y + 150]);
        c.restore();
        road(k, k.dark(p.pale, 0.12), [[772, 128], [850, 168], [930, 216], [820, 262], [690, 312], [760, 380], [930, 440], [800, 530], [640, 620], [760, 720], [1010, 810]], 9, 74);
        k.rect(p.b, 738, 278, 40, 14, 4); k.rect(p.pale, 746, 268, 23, 12, 4); for (const u of [747, 769]) k.disc(p.ink, u, 293, 4);
        // A whale's tail in the gulf.
        shape(k, p.ink, [166, 730], [176, 670, 150, 636], [110, 640, 82, 606], [140, 600, 172, 632], [206, 600, 264, 606], [234, 640, 194, 636], [176, 670, 200, 730]); k.disc(k.alpha(p.pale, 0.5), 182, 730, 70, 6); birds(k, p.pale, [330, 560, 16], [390, 590, 12]);
      } },
    ] },

    princeedwardisland: { name: 'Prince Edward Island', base: 10, scheme: 'triadic', scenes: [
      { name: 'Charlottetown skyline', sun: [860, 110], draw(k) {
        const { p, rnd } = k, s = k.mix(p.a, p.pale, 0.45), roof = k.dark(p.a, 0.3);
        k.land(p.far, [[0, 480], [300, 450], [700, 470], [1280, 440]], true);
        k.city(p.mid, -10, 1290, 480, 560, { base: 690, gap: [560, 820] });
        for (const [x, y] of [[250, 400], [1130, 370]]) { k.rect(k.light(p.mid, 0.2), x, y, 34, 240); hip(k, p.c, x - 3, 40, y, 100, 0.02); }
        for (let i = 0; i < 46; i++) k.disc(k.mix(p.near, p.b, (i % 3) * 0.12), i * 29, rnd(552, 580), rnd(24, 40), rnd(26, 40));
        // St. Dunstan's Basilica: twin spires and a rose window.
        k.poly(k.dark(s, 0.2), [610, 600], [610, 330], [692, 226], [774, 330], [774, 600]); k.poly(s, [622, 600], [622, 336], [692, 244], [762, 336], [762, 600]);
        k.disc(roof, 692, 366, 36); k.disc(k.lit ? p.glow : p.pale, 692, 366, 30); for (let i = 0; i < 8; i++) k.line(roof, 3, [692, 366], [692 + Math.cos(i * Math.PI / 4) * 32, 366 + Math.sin(i * Math.PI / 4) * 32]);
        for (const x of [662, 692, 722]) shape(k, k.dark(s, 0.65), [x - 10, 520], [x - 10, 450], [x - 8, 432, x, 424], [x + 8, 432, x + 10, 450], [x + 10, 520]);
        for (const x of [604, 780]) {
          wall(k, s, x - 29, 232, 58, 368, 1, 4, [14, 48]); k.rect(k.dark(s, 0.3), x - 33, 318, 66, 6); k.rect(k.dark(s, 0.3), x - 33, 228, 66, 7);
          hip(k, p.a, x - 30, 60, 230, 158, 0.02); for (const u of [-27, 27]) hip(k, p.a, x + u - 7, 14, 230, 44, 0.05); k.line(p.pale, 4, [x, 76], [x, 44]); k.line(p.pale, 4, [x - 9, 56], [x + 9, 56]);
        }
        // The wharf shops.
        k.rect(k.dark(p.near, 0.3), 0, 600, 1280, 110);
        for (let x = -12, i = 0; x < 1280; i++) { const w = rnd(74, 104); house(k, [p.a, p.pale, p.b, p.c, k.mix(p.b, p.pale, 0.5)][i % 5], x, 706, w, rnd(56, 92), k.dark(p.near, 0.5)); x += w + rnd(2, 10); }
        k.water(716); k.rect(k.dark(p.near, 0.5), 0, 704, 1280, 13);
        for (const [x, y, h] of [[170, 762, 190], [1010, 770, 230], [420, 748, 130]]) { k.line(p.ink, 4, [x, y], [x, y - h]); k.poly(p.pale, [x + 5, y - 18], [x + 5, y - h + 4], [x + h * 0.4, y - 18]); k.poly(k.dark(p.pale, 0.2), [x - 5, y - 18], [x - 5, y - h * 0.85], [x - h * 0.24, y - 18]); shape(k, p.a, [x - h * 0.34, y - 10], [x + h * 0.46, y - 10], [x + h * 0.36, y + 14, x + h * 0.26, y + 14], [x - h * 0.22, y + 14]); }
      } },
      { name: 'Red cliffs of Cape Tryon', sun: [900, 110], draw(k) {
        const { p, rnd, c } = k, r = p.a, x = 690;
        k.water(520);
        k.land(k.mix(r, p.far, 0.55), [[-10, 470], [120, 462], [230, 474], [262, 560]]); k.water(556);
        k.poly(p.pale, [x - 36, 170], [x + 36, 170], [x + 56, 376], [x - 56, 376]); k.poly(k.dark(p.pale, 0.28), [x + 10, 170], [x + 36, 170], [x + 56, 376], [x + 18, 376]);
        k.poly(r, [x - 48, 156], [x + 48, 156], [x + 38, 178], [x - 38, 178]); lantern(k, r, x, 158, 62);
        for (const y of [214, 282]) { k.poly(r, [x - 28, y], [x - 14, y - 12], [x, y]); k.rect(r, x - 26, y, 24, 32); k.rect(k.lit ? p.glow : p.ink, x - 22, y + 3, 16, 26); } k.rect(r, x - 26, 336, 24, 40);
        // The cliff: bands of red stone, worn into buttresses.
        const face = [[452, 800], [440, 640], [470, 560], [462, 470], [500, 420], [496, 384], [560, 366], [760, 364], [940, 376], [1100, 358], [1290, 366]];
        c.save(); k.land(r, face); c.clip();
        for (let i = 0; i < 9; i++) k.curve(k.alpha(i % 2 ? p.pale : p.ink, 0.2), rnd(6, 16), ...Array.from({ length: 9 }, (_, j) => [430 + j * 110, 420 + i * 42 + rnd(-7, 7) + j * 3]));
        for (const [u, w] of [[520, 40], [640, 62], [800, 50], [930, 74], [1090, 60], [1230, 60]]) k.poly(k.dark(r, 0.35), [u, 384], [u + w * 0.5, 470], [u + w * 0.35, 560], [u + w, 720], [u + w * 0.8, 800], [u - w * 0.2, 800], [u + w * 0.1, 600], [u - w * 0.1, 480]);
        c.restore();
        shape(k, k.mix(p.near, p.b, 0.35), [484, 392], [530, 360, 620, 366], [900, 372, 1100, 350], [1290, 352], [1290, 396], [1100, 384, 960, 408], [860, 384, 760, 402], [640, 384, 560, 404], [520, 396, 484, 392]);
        k.land(k.mix(r, p.pale, 0.35), [[270, 800], [360, 742], [470, 700], [620, 716], [800, 760], [900, 800]], true); // the beach
        k.land(p.near, [[640, 800], [860, 726], [1080, 690], [1290, 664]], true); lupins(k, 800, 1290, 740);
        birds(k, p.pale, [590, 150, 20], [560, 230, 14], [820, 200, 18]); boat(k, p.c, 130, 650, 120);
      } },
      { name: 'Confederation Bridge', sun: [600, 110], draw(k) {
        const { p, rnd } = k, face = p.pale, under = k.dark(p.pale, 0.42), hor = 440;
        k.land(k.light(p.far, 0.1), [[-10, 424], [180, 414], [360, 426], [560, hor]], true); k.water(hor);
        // Spans shrink with distance z. Each is deep at its piers and thin in the middle.
        const px = z => 130 + 1130 / z - 46 * Math.sin(z * 0.62), deck = z => hor - 345 / z, foot = z => hor + 235 / z, depth = z => { const u = Math.abs(2 * (((z - 1) / 0.62 % 1 + 1) % 1) - 1); return (20 + 74 * u ** 1.8) / z; };
        for (let i = 13; i >= 0; i--) {
          const z = 1 + i * 0.62, x = px(z), w = 27 / z, y = foot(z), t = Math.min(0.6, i * 0.06), light = k.mix(face, p.far, t), shade = k.mix(under, p.far, t);
          k.poly(light, [x - w, deck(z)], [x + w, deck(z)], [x + w * 1.3, y], [x - w * 1.3, y]); k.poly(shade, [x + w * 0.2, deck(z)], [x + w, deck(z)], [x + w * 1.3, y], [x + w * 0.3, y]);
          k.poly(light, [x - w * 1.4, y - 78 / z], [x + w * 1.4, y - 78 / z], [x + w * 2.7, y], [x - w * 2.7, y]); k.poly(shade, [x + w * 0.3, y - 78 / z], [x + w * 1.4, y - 78 / z], [x + w * 2.7, y], [x + w * 0.5, y]); // the ice shield
          k.rect(k.alpha(p.pale, 0.45), x - w * 3.4, y - 2 / z, w * 6.8, 6 / z, 3);
        }
        const zs = Array.from({ length: 260 }, (_, i) => 0.62 + i * 0.034), top = zs.map(z => [px(z), deck(z)]);
        k.poly(face, ...top, ...zs.map(z => [px(z), deck(z) + depth(z)]).reverse());
        k.poly(k.alpha(p.ink, 0.28), ...zs.map(z => [px(z), deck(z) + depth(z) * 0.62]), ...zs.map(z => [px(z), deck(z) + depth(z)]).reverse());
        k.poly(p.a, ...zs.map(z => [px(z), deck(z) - 11 / z]), ...zs.map(z => [px(z), deck(z) + 3 / z]).reverse());
        for (const [z, color, l] of [[1.44, p.b, 92], [2.05, p.c, 44], [2.7, p.b, 80]]) { const x = px(z), y = deck(z) - 10 / z; k.poly(color, [x, y], [x, y - 40 / z], [x + l / z, y - 40 / z - 17 / z], [x + l / z, y - 17 / z]); }
        if (k.lit) for (let i = 0; i < 22; i++) { const z = 0.9 + i * 0.31, x = px(z), y = deck(z) - 62 / z; k.line(under, 3 / z, [x, y], [x, deck(z)]); k.disc(p.glow, x, y, 5 / z + 1); k.glow(p.glow, x, y, 46 / z, 0.6); }
        // The island's red shore.
        k.land(k.dark(p.a, 0.15), [[0, 640], [120, 632], [240, 660], [330, 710], [470, 742], [640, 800]]); k.poly(k.dark(p.a, 0.4), [0, 690], [130, 672], [230, 700], [310, 760], [470, 780], [560, 800], [0, 800]);
        k.land(p.near, [[0, 628], [130, 620], [236, 648], [220, 690], [120, 740], [160, 800]], true); lupins(k, 0, 190, 720); birds(k, p.pale, [760, 100, 18], [720, 136, 13]);
        boat(k, p.a, 600, 730, 130);
      } },
    ] },

    newfoundland: { name: 'Newfoundland and Labrador', base: 315, scheme: 'square', scenes: [
      { name: "St. John's and Signal Hill", sun: [590, 90], draw(k) {
        const { p, rnd } = k, s = p.a, hill = k.light(p.far, 0.02);
        k.rect(k.light(p.water, 0.12), 0, 452, 1280, 200);
        k.land(k.light(p.far, 0.1), [[1010, 480], [1050, 410], [1110, 350], [1200, 310], [1290, 290]]); // the far side of the Narrows
        k.rect(p.pale, 1064, 372, 16, 34); k.rect(p.b, 1062, 362, 20, 11);
        k.land(hill, [[-10, 450], [160, 410], [330, 356], [480, 316], [580, 246], [660, 222], [780, 220], [838, 262], [880, 340], [930, 400], [962, 480]]);
        for (const [x, y, w] of [[600, 238, 60], [790, 226, 50], [440, 330, 60]]) k.poly(k.dark(hill, 0.3), [x, y], [x + w, y + 90], [x + w * 0.7, y + 150], [x + w * 2.4, 500], [x + w * 0.4, 500], [x + w * 0.2, y + 110]);
        // Cabot Tower.
        wall(k, s, 640, 136, 98, 92, 3, 2, [13, 20]); for (let i = 0; i < 6; i++) k.rect(s, 638 + i * 18, 126, 11, 12); k.rect(k.dark(s, 0.3), 636, 136, 106, 5);
        wall(k, k.light(s, 0.25), 730, 84, 42, 144, 1, 3, [12, 20]); for (let i = 0; i < 4; i++) k.rect(k.light(s, 0.25), 727 + i * 13, 72, 8, 14); k.rect(k.dark(s, 0.3), 726, 84, 50, 5); k.line(p.pale, 3, [751, 74], [751, 40]);
        if (k.lit) k.glow(p.glow, 700, 170, 130, 0.35);
        for (let i = 0; i < 40; i++) { const x = rnd(0, 900), w = rnd(22, 36), y = rnd(462, 520); house(k, k.mix([p.a, p.b, p.c, p.pale][i % 4], hill, 0.35), x, y, w, rnd(18, 28), p.near); }
        k.rect(p.water, 0, 520, 1280, 160); boat(k, p.b, 1010, 560, 150);
        // Jellybean Row, climbing the street.
        k.land(k.mix(p.near, p.pale, 0.25), [[0, 742], [1280, 690]]); 
        for (let i = 0; i < 13; i++) {
          const x = i * 100 - 8, base = 752 - i * 4.2, h = 196 + (i * 37 % 4) * 9, y = base - h, color = [p.a, p.c, p.b, k.mix(p.c, p.pale, 0.55), k.dark(p.a, 0.25), p.pale, k.mix(p.b, p.a, 0.5)][i % 7], trim = i % 7 === 5 ? p.b : p.pale, pane = () => (k.lit && rnd() < 0.65 ? p.glow : p.ink);
          k.rect(color, x, y, 100, h); for (let v = y + 12; v < base; v += 9) k.rect(k.alpha(p.ink, 0.1), x, v, 100, 2);
          k.poly(k.dark(color, 0.45), [x, y], [x + 8, y - 26], [x + 92, y - 26], [x + 100, y]); k.rect(trim, x - 1, y - 3, 102, 9); k.rect(trim, x, y, 4, h);
          for (const [u, v] of [[16, 26], [60, 26], [60, 108]]) { k.rect(trim, x + u - 4, y + v - 4, 32, 52); k.rect(pane(), x + u, y + v, 24, 44); k.rect(trim, x + u, y + v + 20, 24, 4); }
          k.rect(trim, x + 12, base - 88, 34, 88); k.rect(k.dark([p.b, p.pale, p.c, p.a][i % 4], 0.15), x + 17, base - 70, 24, 70); k.rect(pane(), x + 17, base - 84, 24, 10);
          k.rect(k.dark(p.near, 0.2), x + 8, base - 6, 42, 14);
        }
      } },
      { name: 'Icebergs at Twillingate', sun: [880, 110], draw(k) {
        const { p, rnd } = k, ice = p.pale, blue = k.mix(p.pale, p.water, 0.38), deep = k.mix(p.pale, p.water, 0.62);
        k.land(p.far, [[1000, 560], [1100, 500], [1190, 470], [1290, 460]], true); k.water(540);
        k.poly(k.mix(ice, p.far, 0.4), [60, 552], [90, 500], [150, 470], [190, 490], [240, 456], [290, 516], [330, 552]); k.poly(k.mix(deep, p.far, 0.4), [240, 456], [290, 516], [330, 552], [250, 552]);
        const berg = () => { k.poly(ice, [452, 600], [474, 500], [520, 440], [548, 350], [600, 300], [628, 190], [668, 128], [690, 62], [726, 140], [752, 218], [792, 262], [812, 350], [868, 380], [916, 300], [958, 352], [990, 470], [1030, 540], [1050, 600]); };
        k.reflect(600, berg, 0.4); k.rect(k.alpha(p.pale, 0.25), 430, 600, 650, 44, 20); berg();
        k.poly(blue, [690, 62], [726, 140], [752, 218], [792, 262], [812, 350], [868, 380], [880, 600], [700, 600], [724, 440], [682, 320], [704, 200]);
        k.poly(deep, [752, 218], [792, 262], [812, 350], [868, 380], [872, 470], [812, 500], [776, 400]); k.poly(blue, [916, 300], [958, 352], [990, 470], [1030, 540], [1050, 600], [950, 600], [930, 440]);
        k.poly(blue, [548, 350], [600, 300], [628, 190], [636, 330], [590, 430], [598, 600], [540, 600], [556, 460]); k.poly(deep, [474, 500], [520, 440], [532, 520], [512, 600], [452, 600]);
        k.c.save(); shape(k, deep, [828, 600], [820, 470, 876, 462], [930, 468, 924, 600]); shape(k, p.water, [846, 600], [840, 490, 880, 484], [914, 490, 910, 600]); k.c.restore(); // a sea cave
        k.rect(k.alpha(p.pale, 0.7), 440, 597, 624, 6, 3); for (let i = 0; i < 12; i++) { const x = rnd(300, 1150), y = rnd(622, 690), w = rnd(12, 40); k.poly(ice, [x - w, y], [x - w * 0.3, y - w * 0.5], [x + w * 0.6, y - w * 0.3], [x + w, y]); }
        boat(k, p.b, 250, 690, 150);
        // Puffins on the rocks.
        k.land(p.ink, [[660, 800], [790, 770], [900, 742], [1040, 728], [1180, 700], [1290, 690]], true);
        for (const [x, y, s, f] of [[930, 744, 1, -1], [1050, 732, 1.2, 1], [1190, 708, 1.35, -1]]) {
          k.line(p.b, 6 * s, [x - 7 * s, y - 10], [x - 8 * s, y + 3]); k.line(p.b, 6 * s, [x + 7 * s, y - 10], [x + 8 * s, y + 3]);
          k.disc(p.near, x, y - 42 * s, 27 * s, 37 * s); k.disc(p.pale, x + f * 8 * s, y - 38 * s, 19 * s, 31 * s); k.disc(p.near, x + f * 3 * s, y - 86 * s, 20 * s, 19 * s); k.disc(p.pale, x + f * 9 * s, y - 86 * s, 13 * s, 13 * s); k.disc(p.ink, x + f * 9 * s, y - 89 * s, 3 * s);
          k.poly(p.b, [x + f * 18 * s, y - 99 * s], [x + f * 42 * s, y - 82 * s], [x + f * 18 * s, y - 74 * s]); k.poly(p.a, [x + f * 18 * s, y - 99 * s], [x + f * 26 * s, y - 94 * s], [x + f * 26 * s, y - 77 * s], [x + f * 18 * s, y - 74 * s]);
        }
        birds(k, p.pale, [580, 170, 18], [800, 170, 15]);
      } },
      { name: 'Western Brook Pond, Gros Morne', sun: [590, 90], draw(k) {
        const { p, rnd, c } = k;
        // Cliffs on both sides, nearer ones taller and stronger.
        const cliff = (color, pts, cracks) => { c.save(); k.land(color, pts); c.clip(); k.wash(100, 660, k.alpha(p.pale, 0.16), k.alpha(p.ink, 0.12)); for (const [x, y, w] of cracks) { k.poly(k.dark(color, 0.3), [x, y], [x + w, y + 60], [x + w * 0.6, y + 170], [x + w * 1.3, 640], [x - w * 0.3, 640], [x + w * 0.1, y + 150]); } c.restore(); };
        k.land(k.light(p.far, 0.25), [[380, 420], [470, 392], [560, 410], [660, 386], [760, 420]], true);
        cliff(k.light(p.far, 0.12), [[300, 340], [420, 346], [470, 372], [500, 470], [530, 620]], [[430, 352, 20]]); cliff(k.light(p.far, 0.12), [[580, 620], [610, 470], [630, 330], [672, 262], [760, 250], [900, 256]], [[660, 280, 22], [720, 256, 20]]);
        cliff(k.mix(p.far, p.a, 0.3), [[-10, 320], [180, 312], [320, 336], [366, 380], [396, 500], [440, 620]], [[60, 320, 40], [190, 314, 36], [310, 340, 30]]);
        cliff(k.mix(p.far, p.a, 0.5), [[650, 620], [690, 500], [704, 340], [728, 200], [770, 140], [900, 118], [1080, 126], [1290, 96]], [[752, 160, 30], [900, 120, 46], [1010, 124, 40], [1140, 118, 56]]);
        shape(k, p.pale, [846, 126], [862, 124], [866, 300, 872, 420], [886, 600], [846, 600], [856, 420, 850, 300]); k.disc(k.alpha(p.pale, 0.35), 866, 600, 50, 20); // the falls
        for (const [x0, x1, y] of [[-10, 440, 622], [650, 1290, 622]]) k.pines(k.dark(p.near, 0.2), x0, x1, y, 24, 58, 16);
        k.water(616);
        k.poly(p.b, [506, 700], [664, 700], [640, 724], [524, 724]); k.rect(p.pale, 530, 672, 104, 29, 4); k.rect(p.pale, 550, 652, 52, 22, 4); for (let x = 538; x < 626; x += 16) k.rect(p.ink, x, 680, 10, 10); k.rect(k.alpha(p.pale, 0.5), 470, 723, 210, 4); if (k.lit) k.glow(p.glow, 580, 682, 80, 0.5);
        // A moose on the near shore.
        k.land(p.ink, [[800, 800], [930, 766], [1100, 744], [1290, 738]], true); k.pine(p.ink, 1240, 760, 260); k.pine(p.ink, 1180, 766, 180);
        const m = k.dark(p.near, 0.35), x = 1010, y = 752; for (const u of [-46, -30, 26, 42]) k.line(m, 9, [x + u, y - 60], [x + u + 2, y + 6]); k.blob(m, [x - 60, y - 60], [x - 62, y - 106], [x - 10, y - 116], [x + 40, y - 108], [x + 60, y - 84], [x + 44, y - 54], [x - 20, y - 48], [x - 60, y - 60]);
        k.blob(m, [x - 40, y - 112], [x - 84, y - 128], [x - 112, y - 96], [x - 98, y - 84], [x - 74, y - 96], [x - 40, y - 70], [x - 40, y - 112]); for (const f of [-1, 1]) shape(k, k.light(p.a, 0.1), [x - 72, y - 120], [x - 72 + f * 40, y - 126, x - 72 + f * 44, y - 164], [x - 72 + f * 30, y - 146], [x - 72 + f * 22, y - 166], [x - 72 + f * 14, y - 142]);
      } },
    ] },

    nunavut: { name: 'Nunavut', base: 265, scheme: 'complementary', scenes: [
      { name: 'Iqaluit skyline', sun: [580, 100], draw(k) {
        const { p, rnd } = k, snow = p.pale, shade = k.mix(p.pale, p.far, 0.4), x = 690;
        k.land(k.light(p.far, 0.2), [[0, 420], [200, 372], [420, 400], [700, 350], [960, 380], [1280, 330]], true);
        k.land(k.mix(p.far, p.pale, 0.4), [[0, 500], [300, 450], [640, 470], [980, 430], [1280, 450]], true);
        const cabin = (color, u, y, w, h) => { for (let i = 0; i < 4; i++) k.rect(p.ink, u + 4 + i * (w - 13) / 3, y - 4, 5, 14); wall(k, color, u, y - h, w, h, Math.round(w / 26), 1, [12, 14]); k.poly(snow, [u - 5, y - h + 2], [u + w * 0.12, y - h - 20], [u + w * 0.88, y - h - 20], [u + w + 5, y - h + 2]); };
        for (let i = 0; i < 20; i++) cabin(k.mix([p.a, p.b, p.c][i % 3], p.far, 0.2), i * 66 - 10, 500 + (i * 29 % 40) - i, rnd(46, 60), rnd(24, 34));
        // St. Jude's Cathedral, shaped like an igloo.
        const dome = (u, base, rx, ry) => { k.dome(snow, u, base, rx, ry); const { c } = k; c.save(); c.beginPath(); c.ellipse(u, base, rx, ry, 0, Math.PI, 0); c.clip(); shape(k, shade, [u + rx * 0.1, base - ry], [u + rx * 0.75, base - ry * 0.7, u + rx * 0.6, base], [u + rx, base], [u + rx, base - ry]); for (let j = 1; j < 7; j++) { const v = Math.sin(j * 0.225), r = Math.cos(j * 0.225) * rx; k.ring(k.alpha(p.mid, 0.45), 3, u, base - ry * v, r, r * 0.07, 0, Math.PI); for (let i = 0; i < 9; i++) { const q = -Math.cos((i + (j % 2) / 2) * Math.PI / 9), n = Math.sin((j - 1) * 0.225), m = Math.cos((j - 1) * 0.225) * rx; k.line(k.alpha(p.mid, 0.4), 2.5, [u + q * r, base - ry * v + r * 0.07 * Math.sqrt(1 - q * q)], [u + q * m, base - ry * n + m * 0.07 * Math.sqrt(1 - q * q)]); } } c.restore(); };
        dome(x, 580, 236, 372);
        k.poly(p.b, [x - 30, 224], [x + 30, 224], [x + 3, 92], [x - 3, 92]); k.poly(k.dark(p.b, 0.3), [x + 6, 224], [x + 30, 224], [x + 3, 92], [x, 92]); k.line(p.a, 7, [x, 104], [x, 42]); k.line(p.a, 7, [x - 17, 62], [x + 17, 62]);
        for (const [i, y] of [[-0.62, 420], [-0.3, 408], [0.04, 404], [0.38, 410], [0.68, 424]]) shape(k, k.lit ? p.glow : p.mid, [x + i * 220 - 13, y + 42], [x + i * 220 - 13, y - 6, x + i * 220, y - 8], [x + i * 220 + 13, y - 6, x + i * 220 + 13, y + 42]);
        k.dome(shade, x - 20, 588, 76, 104); k.dome(p.b, x - 20, 588, 54, 78); k.dome(k.lit ? p.glow : p.ink, x - 20, 588, 40, 62); if (k.lit) k.glow(p.glow, x - 20, 560, 130, 0.45);
        k.land(k.mix(p.pale, p.far, 0.16), [[0, 560], [240, 586], [620, 582], [960, 590], [1280, 560]], true);
        for (const [u, y, w, color] of [[60, 660, 130, p.b], [240, 640, 110, p.a], [990, 650, 130, p.a], [1150, 676, 140, p.c]]) cabin(color, u, y, w, 62);
        k.land(k.mix(p.pale, p.far, 0.38), [[0, 690], [300, 660], [700, 720], [1280, 690]], true); k.land(k.mix(p.pale, p.far, 0.6), [[0, 790], [400, 752], [900, 780], [1280, 740]], true);
        // A dog team.
        for (let i = 0; i < 6; i++) { const u = 330 + i * 54, y = 728 + (i % 2) * 6; k.disc(p.ink, u, y - 18, 16, 7); k.disc(p.ink, u - 18, y - 26, 7, 6); k.poly(p.ink, [u - 20, y - 30], [u - 16, y - 40], [u - 12, y - 30]); k.curve(p.ink, 4, [u + 14, y - 20], [u + 24, y - 28], [u + 20, y - 36]); for (const [a, b] of [[-10, -17], [-8, -3], [10, 4], [11, 18]]) k.line(p.ink, 3.5, [u + a, y - 14], [u + b, y]); }
        k.line(p.ink, 2, [330, 712], [690, 712]); k.line(p.ink, 6, [670, 726], [690, 736], [830, 736]); k.rect(p.b, 696, 706, 96, 24, 5); person(k, p.ink, 812, 734, 78);
      } },
      { name: 'Inuksuk under the aurora', sun: false, draw(k) {
        const { p, rnd, c } = k, x = 690, on = k.lit ? 1.5 : 0.9;
        // Curtains of light, brightest at their lower edge.
        [[p.c, 210, 50, 190], [k.light(p.c, 0.5), 300, 36, 230], [p.glow, 385, 26, 170]].forEach(([color, y, wave, tall], n) => { for (let u = -10; u < 1290; u += 6) { const v = y + Math.sin(u / 170 + n * 2) * wave + Math.sin(u / 61 + n) * wave * 0.3, h = tall * (0.7 + 0.3 * Math.sin(u / 23 + n * 3)), a = (0.1 + 0.3 * Math.min(1, Math.max(0, (u - 440) / 200)) * (1 + 0.3 * Math.sin(u / 90))) * on, g = c.createLinearGradient(0, v - h, 0, v + 22); g.addColorStop(0, k.alpha(color, 0)); g.addColorStop(0.85, k.alpha(color, a.toFixed(3))); g.addColorStop(1, k.alpha(color, 0)); c.fillStyle = g; c.fillRect(u, v - h, 6, h + 22); } });
        k.land(k.light(p.far, 0.05), [[0, 500], [170, 452], [330, 480], [520, 430], [820, 470], [1010, 420], [1280, 470]]); k.land(k.mix(p.far, p.pale, 0.35), [[0, 540], [300, 520], [700, 540], [1280, 505]], true);
        k.wash(560, 800, k.light(p.water, 0.3), p.water);
        k.land(k.mix(p.near, p.pale, 0.2), [[0, 690], [240, 640], [480, 598], [700, 584], [920, 600], [1280, 670]], true);
        const stone = (color, ...pts) => { k.poly(color, ...pts); c.save(); c.clip(); const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys); k.poly(k.dark(color, 0.38), [l, b], [l, b - (b - t) * 0.26], [l + (r - l) * 0.7, b - (b - t) * 0.34], [l + (r - l) * 0.8, t], [r, t], [r, b]); k.poly(k.light(color, 0.4), [l, t], [r, t], [r, t + (b - t) * 0.1], [l, t + (b - t) * 0.16]); c.restore(); };
        const s = p.a, d = k.mix(p.a, p.far, 0.28);
        stone(d, [592, 600], [584, 520], [598, 484], [664, 480], [672, 540], [668, 600]); stone(s, [714, 600], [708, 530], [720, 482], [786, 484], [796, 546], [790, 600]);
        stone(s, [600, 484], [594, 420], [608, 384], [660, 382], [668, 440], [664, 484]); stone(d, [716, 486], [712, 424], [722, 384], [776, 386], [784, 440], [780, 486]);
        stone(s, [574, 386], [570, 350], [592, 334], [788, 330], [808, 352], [800, 388]);
        stone(d, [616, 334], [610, 276], [628, 262], [688, 262], [692, 334]); stone(s, [696, 332], [694, 264], [752, 262], [768, 284], [762, 332]);
        stone(k.light(s, 0.15), [520, 258], [514, 218], [540, 202], [830, 196], [858, 214], [850, 254], [700, 266]);
        stone(d, [640, 200], [644, 174], [734, 172], [742, 198]); stone(s, [634, 174], [628, 122], [650, 84], [716, 80], [746, 112], [740, 172]);
        for (let i = 0; i < 26; i++) { const u = rnd(0, 1280), w = rnd(16, 60), y = rnd(664, 790); k.blob(k.mix(p.near, p.far, rnd(0, 0.5)), [u - w, y], [u - w * 0.7, y - w * 0.4], [u + w * 0.4, y - w * 0.5], [u + w, y], [u - w, y]); }
        k.land(k.mix(p.pale, p.far, 0.35), [[0, 760], [260, 728], [620, 772], [980, 740], [1280, 756]], true);
        // Caribou crossing the ridge.
        for (const [u, y, z] of [[190, 736, 1], [330, 742, 0.8], [1090, 744, 1.15]]) { const m = p.ink; for (const a of [-26, -18, 20, 28]) k.line(m, 5 * z, [u + a * z, y - 30 * z], [u + (a + 2) * z, y]); k.blob(m, [u - 34 * z, y - 30 * z], [u - 36 * z, y - 58 * z], [u + 30 * z, y - 58 * z], [u + 38 * z, y - 42 * z], [u + 20 * z, y - 28 * z], [u - 34 * z, y - 30 * z]); k.line(m, 13 * z, [u + 28 * z, y - 48 * z], [u + 46 * z, y - 66 * z], [u + 60 * z, y - 60 * z]); for (const e of [0, 9]) { k.curve(m, 4 * z, [u + (44 + e) * z, y - 70 * z], [u + (26 + e) * z, y - 92 * z], [u + (44 + e) * z, y - 116 * z]); k.line(m, 3 * z, [u + (34 + e) * z, y - 94 * z], [u + (50 + e) * z, y - 102 * z]); } }
      } },
      { name: 'Mount Thor and narwhals', sun: [860, 105], draw(k) {
        const { p, rnd, c } = k, rock = k.mix(p.c, p.pale, 0.3), dark = k.dark(rock, 0.4);
        k.land(k.light(p.far, 0.15), [[0, 420], [110, 350], [230, 390], [350, 330], [470, 420], [600, 460], [900, 400], [1050, 280], [1150, 330], [1290, 230]]);
        for (const [x, y, w] of [[110, 350, 50], [350, 330, 55], [1050, 280, 70]]) k.poly(p.pale, [x, y], [x + w, y + w * 0.5], [x + w * 0.3, y + w * 0.7], [x - w * 0.1, y + w * 0.45], [x - w * 0.7, y + w * 0.7]);
        // One sheer, overhanging face; a long ramp behind it.
        c.save(); shape(k, dark, [400, 600], [540, 500, 606, 450], [640, 330, 622, 220], [604, 130, 640, 82], [668, 50], [712, 74], [760, 140], [830, 200], [890, 290], [990, 370], [1090, 470], [1180, 600]); c.clip();
        shape(k, rock, [400, 600], [540, 500, 606, 450], [640, 330, 622, 220], [604, 130, 640, 82], [668, 50], [690, 140], [720, 270], [742, 400], [780, 600]);
        for (const [x, y] of [[640, 130], [662, 190], [688, 260]]) k.curve(k.alpha(dark, 0.7), 5, [x, y], [x + 10, y + 90], [x + 2, y + 190], [x + 20, y + 270]);
        k.poly(p.pale, [668, 50], [712, 74], [760, 140], [830, 200], [890, 290], [820, 250], [790, 262], [748, 176], [722, 172], [690, 110]);
        for (const x of [830, 940, 1040]) k.poly(k.alpha(p.pale, 0.55), [x, 300 + (x - 830) * 0.6], [x + 26, 380 + (x - 830) * 0.6], [x + 80, 600], [x + 50, 600]);
        shape(k, k.mix(rock, p.far, 0.45), [380, 610], [560, 470, 640, 450], [720, 470, 830, 610]); c.restore();
        k.land(k.mix(p.mid, p.pale, 0.15), [[-10, 520], [160, 540], [330, 590], [420, 620]], true); k.land(k.mix(p.mid, p.pale, 0.15), [[860, 620], [1010, 570], [1160, 530], [1290, 510]], true);
        k.water(596); for (const [x, y, w] of [[120, 640, 90], [470, 622, 60], [1180, 640, 80], [880, 626, 46]]) { k.poly(p.pale, [x - w, y], [x - w * 0.8, y - w * 0.16], [x + w * 0.7, y - w * 0.2], [x + w, y]); k.poly(k.mix(p.pale, p.water, 0.5), [x - w, y], [x + w, y], [x + w * 0.8, y + 8], [x - w * 0.8, y + 8]); }
        // Narwhals surfacing.
        const whale = (x, y, s, f) => { const q = (u, v) => [x + f * u * s, y - v * s], skin = k.mix(p.far, p.pale, 0.45); k.line(k.dark(p.pale, 0.1), 7 * s, q(104, 44), q(170, 80)); k.line(p.pale, 5 * s, q(104, 45), q(236, 116)); shape(k, skin, q(-120, -4), [...q(-60, 46), ...q(30, 58)], [...q(84, 66), ...q(108, 46)], [...q(116, 26), ...q(88, -4)]); shape(k, k.dark(skin, 0.45), q(-120, -4), [...q(-60, 46), ...q(30, 58)], [...q(70, 64), ...q(92, 58)], [...q(30, 36), ...q(-120, -4)]); for (let i = 0; i < 18; i++) k.disc(k.dark(skin, 0.5), ...q(rnd(-50, 74), rnd(8, 36)), rnd(2, 5) * s); k.disc(p.ink, ...q(90, 34), 3.4 * s); k.rect(k.alpha(p.pale, 0.65), x - 134 * s, y + 1, 262 * s, 5 * s, 3); };
        whale(1140, 668, 0.75, -1); whale(330, 700, 1, 1); whale(640, 768, 1.3, 1);
        shape(k, k.light(p.far, 0.15), [104, 774], [112, 742, 98, 720], [66, 722, 48, 692], [92, 690, 108, 714], [128, 688, 172, 694], [152, 722, 120, 720], [112, 742, 128, 774]); k.rect(k.alpha(p.pale, 0.55), 66, 772, 100, 5, 3);
      } },
    ] },
  });
}
