// The Great Plains, the Rockies and the Gulf: ten states.
{
  // --- Shared pieces -------------------------------------------------------
  // Draws in small coordinates around a point. Flip turns it to face the other way.
  const at = ({ c }, x, y, s, draw, flip) => { c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); draw(); c.restore(); };
  const within = ({ c }, pts, draw) => { c.save(); c.beginPath(); pts.forEach(q => c.lineTo(...q)); c.closePath(); c.clip(); draw(); c.restore(); };
  // Rock in level bands of color.
  const strata = (k, pts, colors, low = 14, high = 34, tilt = 0) => within(k, pts, () => {
    const ys = pts.map(q => q[1]), end = Math.max(...ys);
    for (let y = Math.min(...ys) - Math.abs(tilt), i = 0; y < end; i++) { k.poly(colors[i % colors.length], ...Array.from({ length: 28 }, (_, j) => [j * 48, y + tilt * j / 27 + k.rnd(-3, 3)]), [1300, 900], [0, 900]); y += k.rnd(low, high); }
  });
  // Dark clefts that start anywhere on a cliff and widen downward.
  const clefts = (k, x0, x1, y0, y1, n) => { for (let i = 0; i < n; i++) { const x = k.rnd(x0, x1), y = k.rnd(y0, y0 + (y1 - y0) * 0.55), h = k.rnd(0.25, 0.6) * (y1 - y0), w = k.rnd(5, 15); k.poly(k.alpha(k.p.ink, 0.26), [x, y], [x + w * 0.7, y + h * 0.5], [x + w, y + h], [x - w * 0.5, y + h], [x - w * 0.2, y + h * 0.45]); } };
  // Breaks straight edges into rough ones.
  const rough = (k, pts, jitter, step = 24) => pts.flatMap(([x, y], i) => {
    const [u, v] = pts[i + 1] ?? [x, y], n = Math.max(1, Math.round(Math.hypot(u - x, v - y) / step));
    return Array.from({ length: n }, (_, j) => [x + (u - x) * j / n + (j ? k.rnd(-jitter, jitter) : 0), y + (v - y) * j / n + (j ? k.rnd(-jitter, jitter) : 0)]);
  });
  // Field rows running to a point on the horizon.
  const rows = (k, vx, y, colors, wide = 150) => { for (let i = -14; i < 14; i++) k.poly(colors[(i + 14) % colors.length], [vx + i * wide * 0.16, y], [vx + (i + 1) * wide * 0.16, y], [vx + (i + 1) * wide * 1.6, 800], [vx + i * wide * 1.6, 800]); };
  const grass = (k, colors, y0, y1, n, high) => { for (let i = 0; i < n; i++) { const t = i / n, x = k.rnd(0, 1280), y = y0 + (y1 - y0) * t, h = high * (0.45 + t * 0.7); k.curve(colors[i % colors.length], 2 + t * 2, [x, y], [x + 2, y - h * 0.6], [x + k.rnd(4, 20), y - h]); } };
  const bison = (k, color, x, y, s, flip) => at(k, x, y, s, () => {
    const d = k.dark(color, 0.45);
    for (const u of [-37, -24, 12, 24]) k.poly(u === -24 || u === 12 ? d : k.dark(color, 0.25), [u - 5, -30], [u + 6, -30], [u + 3, 0], [u - 3, 0]);
    k.curve(d, 2.5, [-47, -46], [-54, -36], [-52, -22]);
    k.blob(color, [-46, -34], [-50, -50], [-38, -60], [-16, -60], [2, -76], [20, -84], [34, -72], [40, -50], [30, -24], [6, -20], [-22, -26], [-40, -20], [-46, -34]);
    k.blob(d, [4, -72], [18, -86], [34, -76], [44, -64], [56, -54], [62, -36], [58, -26], [50, -24], [46, -8], [38, -22], [28, -16], [16, -20], [8, -44], [4, -72]);
    k.curve(k.p.pale, 3.5, [32, -73], [40, -76], [41, -85]); k.disc(k.p.pale, 50, -48, 1.6);
  }, flip);
  const pump = (k, color, x, base, h, r) => {
    for (const s of [-1, 1]) k.line(color, 4, [x + s * h * 0.13, base], [x + s * 4, base - h]);
    for (let i = 0; i < 5; i++) { const t = i / 5, w = h * 0.13 * (1 - t) + 4 * t, u = h * 0.13 * (0.8 - t) + 4 * (t + 0.2); k.line(color, 2, [x - w, base - h * t], [x + u, base - h * (t + 0.2)]); k.line(color, 2, [x + w, base - h * t], [x - u, base - h * (t + 0.2)]); }
    k.poly(color, [x, base - h - 3], [x + r * 1.1, base - h - 3], [x + r * 1.8, base - h - r * 0.4], [x + r * 1.8, base - h + r * 0.4], [x + r * 1.1, base - h + 3], [x, base - h + 3]);
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; k.poly(i % 2 ? color : k.dark(color, 0.2), [x + Math.cos(a) * r * 0.25, base - h + Math.sin(a) * r * 0.25], [x + Math.cos(a - 0.16) * r, base - h + Math.sin(a - 0.16) * r], [x + Math.cos(a + 0.16) * r, base - h + Math.sin(a + 0.16) * r]); }
    k.disc(k.p.ink, x, base - h, r * 0.14);
  };
  // A crane in flight, neck out in front and legs behind.
  const crane = (k, x, y, s, up = 1, flip) => at(k, x, y, s, () => {
    const { p } = k, t = k.mix(p.pale, p.far, 0.2), d = k.dark(t, 0.45);
    k.poly(d, [-8, -2], [10, -44 * up], [38, -72 * up], [52, -78 * up], [46, -64 * up], [50, -58 * up], [40, -34 * up], [22, 2]);
    k.line(p.ink, 2.4, [26, 3], [76, 10]);
    k.curve(t, 5, [-14, 0], [-40, 1], [-62, -5]); k.disc(t, -64, -6, 5, 4); k.disc(p.b, -65, -9, 4, 2.5); k.poly(p.pale, [-67, -8], [-84, -4], [-67, -3]);
    k.disc(t, 4, 1, 27, 9);
    k.poly(t, [-14, 0], [-26, -44 * up], [-8, -82 * up], [-4, -100 * up], [2, -84 * up], [8, -92 * up], [9, -76 * up], [16, -80 * up], [18, -40 * up], [24, 2]);
    k.poly(d, [-8, -82 * up], [-4, -100 * up], [2, -84 * up], [8, -92 * up], [9, -76 * up], [16, -80 * up], [17, -62 * up], [-17, -66 * up]);
  }, flip);
  const cactus = (k, color, x, y, s) => at(k, x, y, s, () => { for (const [u, v, r] of [[0, -14, 14], [-15, -34, 12], [13, -36, 13], [-4, -52, 12], [-28, -50, 9], [26, -56, 10], [6, -72, 9]]) { k.disc(color, u, v, r * 0.8, r * 1.1); k.disc(k.p.b, u + 2, v - r * 1.1, 3); } });

  art.add('usa', {
    northdakota: { name: 'North Dakota', base: 50, scheme: 'split', scenes: [
      { name: 'Bismarck skyline', sun: [812, 104], draw(k) {
        const { p } = k, d = k.dark(p.a, 0.3), y = 590;
        k.land(p.far, [[0, 520], [300, 486], [640, 510], [960, 478], [1280, 508]], true);
        k.city(p.mid, -10, 1290, 500, 560, { base: y, gap: [330, 800] });
        // The capitol: a tall plain slab with the legislature's low round hall beside it.
        k.rect(p.a, 400, 470, 220, y - 470); k.rect(k.light(p.a, 0.35), 400, 470, 220, 8);
        k.rect(p.a, 336, 492, 90, y - 492, 40); k.rect(p.a, 336, 540, 90, y - 540); for (let x = 352; x < 600; x += 19) k.rect(d, x, 506, 8, 66);
        k.rect(p.a, 604, 150, 146, y - 150); k.rect(p.a, 622, 126, 110, 26); k.rect(p.a, 640, 112, 74, 16);
        k.rect(d, 716, 150, 34, y - 150); k.rect(d, 708, 126, 24, 24);
        for (let x = 618; x < 706; x += 15) { k.rect(k.dark(p.a, 0.5), x, 166, 7, y - 196); if (k.lit) for (let v = 172; v < y - 40; v += 14) if (k.rnd() < 0.6) k.rect(p.glow, x + 1, v, 5, 8); }
        k.rect(p.a, 750, 520, 74, y - 520); k.rect(d, 790, 520, 34, y - 520);
        k.rect(p.ink, 652, y - 34, 34, 34); if (k.lit) k.glow(p.glow, 669, y - 10, 70, 0.6);
        // The long lawn, with trees either side.
        k.land(p.near, [[0, y], [1280, y]]); k.poly(k.light(p.near, 0.12), [500, y], [840, y], [1180, 800], [160, 800]);
        k.poly(p.pale, [656, y], [682, y], [748, 800], [590, 800]); k.poly(k.dark(p.pale, 0.2), [672, y], [682, y], [748, 800], [690, 800]);
        for (let i = 0; i < 6; i++) { const t = (i / 5) ** 1.5; for (const s of [-1, 1]) k.tree([p.b, k.dark(p.b, 0.2)][i % 2], 669 + s * (200 + t * 350), y + 14 + t * 190, 60 + t * 130); }
      } },
      { name: 'Theodore Roosevelt National Park', sun: [800, 90], draw(k) {
        const { p } = k;
        k.land(p.far, rough(k, [[0, 400], [110, 372], [240, 376], [330, 420], [470, 366], [560, 364], [900, 390], [1010, 330], [1130, 326], [1280, 390]], 4));
        const hill = (pts, dim) => { const q = rough(k, pts, 3, 20); strata(k, q, [p.a, k.light(p.a, 0.3), k.dark(p.a, 0.18), p.a, k.light(p.a, 0.6), k.mix(p.a, p.near, 0.45)].map(x => k.mix(x, p.mid, dim)), 14, 34); within(k, q, () => { for (let i = 0; i < 26; i++) { const x = k.rnd(-40, 1300); k.poly(k.alpha(p.ink, 0.22), [x, 380], [x + k.rnd(30, 70), 720], [x - 20, 720]); } }); };
        hill([[-20, 720], [-20, 470], [70, 432], [170, 436], [260, 530], [340, 500], [430, 470], [500, 560], [560, 720]], 0.5);
        hill([[860, 720], [930, 540], [1000, 470], [1090, 462], [1150, 520], [1220, 440], [1300, 430], [1300, 720]], 0.45);
        // A bluff with a bison on top.
        hill([[380, 760], [450, 600], [520, 430], [556, 330], [600, 316], [790, 318], [832, 338], [870, 450], [940, 610], [1010, 760]], 0.1);
        k.poly(k.mix(p.near, p.b, 0.35), [540, 336], [566, 318], [800, 314], [842, 338], [800, 332], [690, 338], [600, 330]);
        bison(k, p.a, 690, 324, 2.05);
        k.land(p.near, [[0, 700], [200, 660], [470, 716], [760, 690], [1040, 720], [1280, 670]], true);
        k.curve(k.light(p.water, 0.3), 22, [-20, 770], [240, 740], [520, 776], [820, 744], [1300, 778]);
        for (let i = 0; i < 34; i++) { const x = k.rnd(0, 1280); k.disc(i % 3 ? p.ink : k.light(p.near, 0.2), x, k.rnd(690, 730), k.rnd(12, 28), k.rnd(8, 18)); }
        bison(k, p.ink, 250, 712, 0.75, true); bison(k, p.ink, 350, 728, 0.6);
      } },
      { name: 'Geese in Flight sculpture', sun: false, draw(k) {
        const { p } = k, x = 706, y = 212, eye = (r, h) => [[-r, 0], [-r * 0.6, -h * 0.72], [0, -h * 1.18], [r * 0.6, -h * 0.72], [r, 0], [r * 0.6, h * 0.72], [0, h * 1.18], [-r * 0.6, h * 0.72], [-r, 0]].map(([u, v]) => [x + u, y + v]);
        k.land(p.far, [[0, 470], [240, 440], [560, 462], [900, 430], [1280, 460]], true);
        k.land(p.mid, [[0, 540], [300, 520], [690, 440], [1000, 512], [1280, 530]], true);
        for (const s of [-1, 1]) k.line(k.dark(p.a, 0.35), 9, [x + s * 90, 470], [x + s * 74, 290]);
        k.glow(p.glow, x, y, 200, 0.35);
        for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; k.line(k.dark(p.a, 0.12), 4, [x + Math.cos(a) * 46, y + Math.sin(a) * 40], [x + Math.cos(a) * 118, y + Math.sin(a) * 100]); }
        k.disc(p.a, x, y, 46, 42); k.disc(k.light(p.a, 0.4), x, y, 32, 29);
        k.curve(p.a, 15, ...eye(148, 122)); k.curve(k.light(p.a, 0.45), 4, ...eye(148, 122));
        // Geese crossing the sun.
        const goose = (u, v, s) => at(k, u, v, s, () => { k.curve(p.ink, 6, [-10, 0], [-34, -4], [-50, -12]); k.disc(p.ink, -52, -13, 6, 4.5); k.disc(p.ink, 6, 0, 24, 8); k.poly(p.ink, [-10, 0], [6, -46], [34, -62], [18, -8]); k.poly(p.ink, [0, 2], [14, 34], [38, 46], [20, 0]); k.poly(p.ink, [24, -4], [42, -6], [40, 6]); });
        goose(690, 200, 0.9); goose(762, 170, 0.55); goose(752, 248, 0.6); goose(660, 262, 0.5);
        // The highway, fields and bales.
        k.land(k.mix(p.near, p.b, 0.35), [[0, 590], [380, 556], [760, 580], [1280, 556]], true);
        k.land(p.near, [[0, 660], [420, 620], [860, 640], [1280, 610]], true);
        k.blob(p.ink, [640, 470], [560, 520], [700, 570], [560, 640], [240, 800], [240, 801], [660, 801], [660, 800], [720, 650], [760, 570], [610, 520], [660, 470]);
        k.curve(p.glow, 4, [648, 474], [584, 520], [730, 570], [640, 650], [450, 800]);
        for (const [u, v, r] of [[130, 640, 30], [270, 618, 22], [880, 640, 26], [1010, 700, 44], [1180, 650, 32]]) { k.disc(k.alpha(p.ink, 0.5), u + 14, v + r * 0.9, r * 1.5, r * 0.25); k.rect(k.dark(p.b, 0.2), u, v - r, r * 1.1, r * 2, 6); k.disc(p.b, u, v, r * 0.9, r); k.ring(k.dark(p.b, 0.35), 2.5, u, v, r * 0.55, r * 0.6); k.ring(k.dark(p.b, 0.35), 2.5, u, v, r * 0.2, r * 0.25); }
      } },
    ] },

    southdakota: { name: 'South Dakota', base: 265, scheme: 'complementary', scenes: [
      { name: 'Sioux Falls skyline', sun: [806, 96], draw(k) {
        const { p } = k, d = k.dark(p.a, 0.3);
        k.city(p.far, -10, 1290, 400, 470, { base: 520 }); k.city(p.mid, -10, 1290, 420, 500, { base: 520, gap: [560, 790] });
        // The cathedral's twin spires.
        for (const x of [620, 716]) { k.rect(p.a, x - 25, 236, 50, 290); k.rect(d, x + 7, 236, 18, 290); k.poly(p.b, [x - 28, 238], [x, 84], [x + 28, 238]); k.poly(k.dark(p.b, 0.3), [x, 84], [x + 28, 238], [x + 6, 238]); for (const u of [-22, 20]) k.poly(p.a, [x + u - 5, 240], [x + u + 1, 204], [x + u + 7, 240]); k.rect(p.pale, x - 1.5, 62, 3, 26); k.rect(p.pale, x - 7, 69, 14, 3); k.rect(k.lit ? p.glow : p.ink, x - 11, 262, 13, 42, 6); k.rect(p.ink, x - 11, 330, 13, 34, 6); }
        k.poly(p.a, [640, 340], [668, 296], [696, 340], [696, 526], [640, 526]); k.disc(d, 668, 372, 20); k.disc(k.lit ? p.glow : p.ink, 668, 372, 14); k.rect(p.ink, 654, 452, 28, 80, 14);
        for (let i = 0; i < 40; i++) k.disc(i % 2 ? p.near : k.dark(p.near, 0.3), i * 33, k.rnd(512, 530), k.rnd(20, 34), k.rnd(16, 30));
        // Pink quartzite steps with the river falling over them.
        k.land(p.near, [[0, 530], [1280, 530]]);
        const steps = [[540, 604, 430, 860], [600, 676, 360, 930], [672, 752, 250, 800]];
        steps.forEach(([y, y2, x0, x1], n) => {
          for (let x = -20; x < 1290;) { const w = k.rnd(50, 120), h = k.rnd(-12, 14); k.poly(k.mix(p.b, p.near, 0.15 + k.rnd(0, 0.35)), [x, y + h], [x + w, y + h - 5], [x + w + 4, y2 + 14], [x - 4, y2 + 14]); k.poly(k.light(p.b, 0.3), [x, y + h], [x + w, y + h - 5], [x + w - 8, y + h + 7], [x + 6, y + h + 9]); x += w; }
          for (let x = x0; x < x1; x += 11) k.rect([p.pale, k.mix(p.pale, p.water, 0.3), k.mix(p.pale, p.water, 0.5)][Math.floor(k.rnd(0, 3))], x, y + 2, 12, y2 - y + k.rnd(4, 16));
          for (let x = x0 - 20; x < x1 + 20; x += 34) k.disc(k.alpha(p.pale, 0.5), x, y2 + 8, k.rnd(20, 42), k.rnd(7, 13));
        });
        k.water(756);
      } },
      { name: 'Mount Rushmore', sun: false, draw(k) {
        const { p } = k, rock = k.mix(p.pale, p.far, 0.5), lit = k.light(rock, 0.6), mid = k.dark(rock, 0.1), deep = k.dark(rock, 0.42);
        k.land(p.far, [[0, 440], [200, 380], [420, 420], [1280, 380]], true);
        k.c.save(); k.c.translate(26, 0);
        k.poly(rock, ...rough(k, [[300, 640], [400, 420], [470, 300], [506, 190], [530, 128], [590, 84], [680, 74], [770, 92], [860, 70], [960, 96], [1050, 180], [1140, 260], [1290, 330], [1290, 660]], 5, 30));
        for (let i = 0; i < 24; i++) { const x = k.rnd(470, 1240), y = k.rnd(300, 420); k.line(k.alpha(p.ink, 0.2), 3, [x, y], [x + k.rnd(-14, 14), y + k.rnd(50, 140)]); }
        // Each head: hair, a face half in shadow, brow, nose and chin.
        const head = (x, y, s, turn, more) => at(k, x, y, s, () => {
          k.blob(mid, [-58, 20], [-62, -40], [-44, -84], [0, -98], [44, -84], [62, -40], [58, 20], [50, 66], [-50, 66], [-58, 20]);
          k.blob(lit, [-42, 0], [-44, -48], [-24, -72], [10, -74], [40, -56], [44, 0], [38, 52], [18, 86], [-14, 88], [-36, 56], [-42, 0]);
          k.poly(mid, [10, -66], [42, -46], [44, 0], [38, 50], [16, 86], [6, 86], [14, 40], [10, 10]);
          for (const u of [-22, 22]) { k.blob(deep, [u - 16, -16], [u - 10, -27], [u + 10, -27], [u + 16, -16], [u + 8, -9], [u - 8, -9], [u - 16, -16]); k.disc(u < 0 ? lit : mid, u, -14, 8, 4); }
          k.poly(k.light(lit, 0.4), [-6, -26], [4, -26], [8, 20], [-12, 20]); k.poly(deep, [4, -26], [16, 20], [6, 25], [-10, 23], [6, 17]);
          k.rect(deep, -17, 44, 36, 6, 3);
          more?.();
        }, turn);
        head(900, 246, 0.86, true, () => { k.blob(mid, [-44, 16], [-34, 40], [0, 54], [34, 40], [46, 12], [44, 70], [18, 104], [-18, 104], [-44, 70], [-44, 16]); k.rect(deep, -16, 50, 34, 5, 3); }); // bearded
        head(796, 230, 0.84, true, () => { k.blob(mid, [-30, 44], [-14, 28], [0, 32], [14, 28], [30, 44], [12, 42], [0, 40], [-12, 42], [-30, 44]); for (const u of [-22, 22]) k.ring(deep, 3, u, -14, 17, 14); });
        head(692, 204, 0.9);
        head(576, 196, 1.02, false, () => { for (const s of [-1, 1]) k.blob(mid, [s * 42, -40], [s * 68, -20], [s * 66, 40], [s * 44, 64], [s * 40, 10], [s * 42, -40]); });
        k.poly(mid, [512, 256], [560, 286], [600, 284], [646, 262], [672, 420], [500, 420]); k.poly(deep, [590, 288], [646, 262], [672, 420], [600, 420]); k.poly(lit, [562, 286], [592, 286], [588, 410], [556, 410]); // the first one's coat
        k.poly(rock, [644, 296], [740, 292], [840, 316], [970, 330], [1040, 430], [650, 430]);
        // Broken stone below, then the pines.
        k.poly(k.mix(rock, p.pale, 0.35), ...rough(k, [[330, 660], [520, 400], [650, 386], [820, 404], [960, 392], [1190, 660]], 8));
        for (let i = 0; i < 150; i++) { const x = k.rnd(470, 1060), y = k.rnd(410, 600), r = k.rnd(6, 20); k.poly([k.mix(rock, p.ink, 0.25), lit, rock][i % 3], [x - r, y + r * 0.6], [x - r * 0.4, y - r * 0.6], [x + r * 0.7, y - r * 0.4], [x + r, y + r * 0.6]); }
        k.c.restore();
        k.pines(p.mid, -10, 1290, 610, 60, 120, 30); k.land(p.mid, [[0, 588], [1280, 588]]);
        k.pines(k.mix(p.near, p.mid, 0.3), -10, 1290, 700, 90, 170, 40); k.land(k.mix(p.near, p.mid, 0.3), [[0, 674], [1280, 674]]);
        k.pines(p.ink, -10, 1290, 806, 90, 190, 58);
      } },
      { name: 'The Badlands', sun: [598, 112], draw(k) {
        const { p } = k;
        const ridge = (tops, base, dim, sway) => {
          const pts = [[-40, base]]; tops.forEach(([x, y], i) => { pts.push([x - 9, y + 12], [x, y], [x + 8, y + 9]); const n = tops[i + 1]; if (n) pts.push([(x + n[0]) / 2 + k.rnd(-10, 10), Math.max(y, n[1]) + sway * k.rnd(0.6, 1.1)]); }); pts.push([1320, base]);
          strata(k, rough(k, pts, 3, 26), [p.a, k.light(p.a, 0.2), k.mix(p.a, p.near, 0.35), p.a, k.light(p.a, 0.5), k.dark(p.a, 0.15), k.mix(p.a, p.near, 0.25)].map(x => k.mix(x, p.far, dim)), 12, 30);
          within(k, pts, () => tops.forEach(([x, y]) => { k.poly(k.alpha(p.ink, 0.3), [x, y], [x + sway * 0.75, base], [x + sway * 0.1, base], [x + 8, y + 80]); k.poly(k.alpha(p.ink, 0.14), [x - 14, y + 60], [x - sway * 0.35, base], [x - sway * 0.6, base]); }));
        };
        k.land(p.far, rough(k, [[0, 380], [200, 340], [420, 366], [900, 330], [1280, 360]], 7));
        ridge([[-20, 430], [70, 400], [160, 420], [250, 372], [340, 410], [430, 350], [520, 330], [900, 320], [990, 280], [1080, 310], [1170, 262], [1270, 300]], 640, 0.55, 80);
        ridge([[380, 540], [450, 470], [520, 380], [576, 290], [636, 206], [700, 118], [752, 176], [810, 238], [872, 340], [950, 420], [1040, 500]], 700, 0.08, 74);
        ridge([[-30, 520], [50, 480], [130, 540], [230, 590], [330, 640], [900, 640], [1010, 590], [1100, 520], [1190, 470], [1290, 440]], 760, 0, 60);
        // Prairie, a road and a bighorn sheep.
        k.land(p.near, [[0, 700], [300, 676], [640, 690], [980, 676], [1280, 704]], true);
        grass(k, [k.light(p.near, 0.2), k.dark(p.near, 0.3), k.mix(p.near, p.a, 0.4)], 700, 806, 260, 32);
        at(k, 420, 742, 1.5, () => { const d = p.ink; for (const u of [-28, -18, 14, 24]) k.rect(d, u, -26, 5, 28); k.blob(d, [-32, -30], [-34, -48], [-10, -52], [18, -52], [28, -70], [40, -80], [52, -68], [58, -58], [48, -56], [40, -54], [34, -30], [10, -20], [-20, -22], [-32, -30]); k.disc(p.pale, -31, -40, 5, 8); k.ring(p.a, 6, 37, -66, 11, 12, -2.6, 2.2); });
      } },
    ] },

    nebraska: { name: 'Nebraska', base: 40, scheme: 'analogous', scenes: [
      { name: 'Omaha skyline', sun: [806, 100], draw(k) {
        const { p } = k, y = 640;
        k.city(p.far, -10, 1290, 440, 560, { base: y }); k.city(p.mid, -10, 1290, 430, 590, { base: y, gap: [620, 850] });
        // The bank tower with its stepped top, and the older insurance tower.
        k.building(p.a, 640, 116, 92, y, 0.45); k.building(p.a, 654, 92, 64, 120, 0); k.building(k.dark(p.a, 0.12), 622, 210, 30, y); k.building(k.dark(p.a, 0.12), 730, 170, 28, y);
        for (let x = 652; x < 698; x += 11) k.rect(k.dark(p.a, 0.35), x, 128, 3, y - 128);
        k.building(p.b, 778, 262, 70, y, 0.4); k.rect(p.pale, 778, 262, 70, 9); for (let v = 288; v < y; v += 13) k.rect(k.dark(p.b, 0.35), 778, v, 46, 4);
        k.building(p.c, 884, 380, 110, y, 0.5); k.building(p.near, 480, 410, 74, y); k.building(p.near, 1050, 440, 80, y);
        for (let i = 0; i < 46; i++) k.disc(i % 2 ? p.near : k.dark(p.near, 0.25), i * 29, k.rnd(630, 644), 26, k.rnd(16, 30));
        k.water(648);
        // The winding footbridge across the Missouri.
        const deck = x => 640 + 34 * Math.sin(x / 1280 * Math.PI * 2 + 0.4);
        for (const [x, lean] of [[330, -16], [950, 16]]) {
          for (let u = -270; u <= 270; u += 30) if (u) k.line(k.alpha(p.pale, 0.7), 1.6, [x + lean, 366 + Math.abs(u) * 0.1], [x + u, deck(x + u)]);
          k.poly(p.pale, [x - 11, 760], [x + lean - 5, 350], [x + lean + 5, 350], [x + 11, 760]); k.poly(k.dark(p.pale, 0.35), [x + 2, 760], [x + lean + 1, 350], [x + lean + 5, 350], [x + 11, 760]); k.disc(k.alpha(p.pale, 0.35), x, 762, 40, 6);
          if (k.lit) k.glow(p.glow, x + lean, 352, 50, 0.8);
        }
        const path = Array.from({ length: 33 }, (_, i) => [i * 40, deck(i * 40)]);
        k.curve(p.ink, 15, ...path.map(([a, b]) => [a, b + 6])); k.curve(p.a, 6, ...path);
        if (k.lit) for (let x = 20; x < 1280; x += 40) k.disc(p.glow, x, deck(x) - 5, 3);
      } },
      { name: 'Chimney Rock', sun: [804, 120], draw(k) {
        const { p } = k, x = 676;
        k.land(p.far, [[0, 470], [90, 430], [230, 430], [300, 480], [470, 500], [900, 480], [1010, 404], [1190, 400], [1280, 450]]);
        const rock = rough(k, [[330, 650], [440, 560], [560, 440], [618, 352], [650, 316], [656, 230], [662, 150], [668, 86], [684, 82], [692, 150], [698, 240], [706, 316], [742, 356], [800, 440], [930, 560], [1050, 650]], 2.5, 26);
        strata(k, rock, [p.a, k.dark(p.a, 0.1), p.a, k.light(p.a, 0.35), k.dark(p.a, 0.2)], 16, 38);
        within(k, rock, () => { k.poly(k.alpha(p.ink, 0.32), [680, 80], [720, 80], [1080, 660], [760, 660], [700, 400], [686, 318]); for (let i = 0; i < 12; i++) { const u = 450 + i * 40; k.poly(k.alpha(p.ink, 0.13), [x + (u - x) * 0.3, 390], [u + 14, 660], [u - 14, 660]); } });
        k.land(p.mid, [[0, 610], [260, 580], [600, 612], [940, 586], [1280, 612]], true);
        k.land(k.mix(p.near, p.a, 0.25), [[0, 660], [420, 646], [800, 676], [1280, 644]], true);
        k.poly(k.alpha(p.pale, 0.35), [0, 742], [560, 700], [1280, 716], [1280, 730], [560, 712], [0, 772]);
        // Covered wagons on the trail.
        const wagon = (u, v, s) => at(k, u, v, s, () => {
          for (const q of [-150, -100]) { for (const l of [-24, -16, 16, 24]) k.rect(p.ink, q + l, -26, 5, 28); k.blob(p.ink, [q + 30, -34], [q + 28, -50], [q, -52], [q - 24, -56], [q - 40, -52], [q - 48, -40], [q - 40, -34], [q - 26, -28], [q, -22], [q + 30, -34]); k.curve(p.pale, 2.5, [q - 36, -54], [q - 44, -62], [q - 40, -70]); } // the oxen
          k.line(p.ink, 4, [-150, -36], [-40, -24]);
          k.blob(p.pale, [-56, -44], [-70, -108], [-30, -100], [0, -98], [34, -102], [66, -110], [56, -44], [-56, -44]); for (const q of [-26, 0, 26]) k.line(k.dark(p.pale, 0.3), 2.5, [q, -99], [q * 0.92, -44]);
          k.poly(p.b, [-58, -46], [58, -46], [50, -22], [-50, -22]);
          for (const [q, r] of [[-34, 18], [34, 22]]) { k.ring(p.ink, 5, q, -r, r); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; k.line(p.ink, 2.5, [q - Math.cos(a) * r, -r - Math.sin(a) * r], [q + Math.cos(a) * r, -r + Math.sin(a) * r]); } }
        });
        wagon(1060, 716, 0.62); wagon(420, 736, 1.1);
        k.land(p.near, [[0, 770], [300, 752], [700, 780], [1280, 748]], true); grass(k, [p.ink, k.light(p.near, 0.2)], 764, 812, 130, 34);
      } },
      { name: 'Sandhill cranes on the Platte', sun: [700, 420], draw(k) {
        const { p } = k;
        k.land(p.far, [[0, 500], [260, 476], [600, 492], [960, 470], [1280, 490]], true);
        for (let i = 0; i < 60; i++) k.disc(i % 2 ? p.mid : k.dark(p.mid, 0.2), i * 22, k.rnd(500, 516), k.rnd(14, 34), k.rnd(16, 42));
        k.water(524, k.mix(p.water, p.sky[3], 0.35)); k.poly(k.alpha(p.glow, 0.3), [670, 524], [730, 524], [790, 800], [610, 800]);
        for (const [x, y, w] of [[180, 566, 260], [980, 584, 330], [500, 634, 210], [1180, 676, 260], [90, 700, 250]]) { k.disc(k.mix(p.near, p.b, 0.3), x, y + 5, w, 11 + (y - 540) * 0.05); k.disc(k.light(p.near, 0.3), x, y, w * 0.95, 7); }
        crane(k, 690, 208, 1.55, 1); crane(k, 800, 96, 0.8, 1); crane(k, 590, 330, 0.8, -0.8); crane(k, 830, 318, 0.95, 0.8); crane(k, 930, 176, 0.75, -0.8); crane(k, 1040, 268, 0.85, 1); crane(k, 1090, 110, 0.6, 1); crane(k, 580, 82, 0.5, 1);
        // Cranes resting on the sandbars.
        const g = k.mix(p.pale, p.far, 0.2);
        const stand = (x, y, s, eat, flip) => at(k, x, y, s, () => {
          for (const u of [-5, 7]) k.line(p.ink, 3, [u, -56], [u + 3, -26], [u, 2]);
          k.blob(k.dark(g, 0.12), [-22, -64], [-16, -84], [6, -90], [30, -78], [50, -54], [36, -52], [10, -50], [-14, -54], [-22, -64]); k.blob(k.dark(g, 0.4), [10, -78], [34, -72], [54, -46], [36, -52], [10, -78]);
          const neck = eat ? [[-14, -72], [-36, -74], [-44, -44], [-50, -18]] : [[-14, -72], [-28, -88], [-20, -112], [-28, -134]], [hx, hy] = neck[3];
          k.curve(k.dark(g, 0.12), 6, ...neck); k.disc(g, hx - 1, hy, 7, 5.5); k.disc(p.b, hx - 1, hy - 4, 6, 3); k.poly(p.ink, [hx - 5, hy - 3], eat ? [hx - 13, hy + 20] : [hx - 27, hy + 3], [hx - 4, hy + 4]);
        }, flip);
        stand(330, 640, 0.75); stand(420, 646, 0.8, true); stand(1010, 604, 0.7, false, true); stand(1110, 600, 0.65, true); stand(890, 602, 0.6);
        stand(180, 726, 1.35, false, true); stand(1140, 706, 1.2);
        k.land(p.ink, [[0, 780], [300, 764], [700, 790], [1280, 760]], true); grass(k, [p.ink, k.dark(p.near, 0.3)], 776, 815, 190, 70);
      } },
    ] },

    kansas: { name: 'Kansas', base: 245, scheme: 'complementary', scenes: [
      { name: 'Wichita skyline', sun: [806, 110], draw(k) {
        const { p } = k, x = 672, d = k.dark(p.a, 0.35), y = 660;
        k.city(p.far, -10, 1290, 480, 590, { base: y }); k.city(p.mid, -10, 1290, 470, 610, { base: y, gap: [560, 790] });
        k.building(p.b, 884, 350, 92, y, 0.5); k.poly(p.b, [884, 352], [976, 352], [976, 290]); k.poly(k.dark(p.b, 0.22), [945, 352], [976, 352], [976, 290], [945, 311]); // the tower with the slanted roof
        k.building(p.c, 1010, 420, 100, y, 0.5); k.building(p.near, 420, 460, 80, y); k.building(p.near, 1150, 440, 60, y);
        for (let i = 0; i < 46; i++) k.disc(i % 2 ? p.near : k.dark(p.near, 0.25), i * 29, k.rnd(652, 664), 28, k.rnd(14, 28));
        k.water(668);
        // The Keeper of the Plains: a figure with arms raised, on a tall stone base.
        k.poly(p.near, [470, 712], [540, 640], [800, 640], [880, 712]); for (let i = 0; i < 26; i++) k.disc([p.mid, p.far, k.dark(p.near, 0.3)][i % 3], k.rnd(490, 860), k.rnd(672, 712), k.rnd(14, 30), k.rnd(8, 17));
        k.poly(k.mix(p.pale, p.c, 0.45), [x - 50, 662], [x - 36, 420], [x + 36, 420], [x + 50, 662]); k.poly(k.mix(p.near, p.c, 0.45), [x + 8, 662], [x + 6, 420], [x + 36, 420], [x + 50, 662]);
        for (let v = 446; v < 660; v += 26) k.rect(k.alpha(p.ink, 0.2), x - 46, v, 92, 3);
        for (const s of [-1, 1]) { k.poly(s < 0 ? p.a : d, [x + s * 18, 262], [x + s * 44, 210], [x + s * 50, 128], [x + s * 60, 104], [x + s * 66, 130], [x + s * 66, 214], [x + s * 34, 300]); for (const q of [220, 238, 256]) k.poly(s < 0 ? k.dark(p.a, 0.15) : k.dark(p.a, 0.5), [x + s * (64 - (q - 220) * 0.6), q - 12], [x + s * (72 - (q - 220) * 0.6), q + 32], [x + s * (48 - (q - 220) * 0.6), q + 12]); }
        k.poly(p.a, [x - 26, 256], [x + 26, 256], [x + 34, 330], [x + 42, 422], [x - 42, 422], [x - 34, 330]); k.poly(d, [x + 4, 256], [x + 26, 256], [x + 34, 330], [x + 42, 422], [x + 8, 422]);
        for (let i = -3; i <= 3; i++) k.poly(i > 0 ? d : k.light(p.a, 0.3), [x + i * 6 - 5, 214], [x + i * 13 - 5, 156 + Math.abs(i) * 9], [x + i * 13 + 4, 152 + Math.abs(i) * 9], [x + i * 6 + 5, 214]);
        k.rect(p.a, x - 17, 196, 34, 50, 13); k.poly(d, [x + 2, 200], [x + 17, 206], [x + 17, 238], [x + 6, 246], [x + 2, 246]); k.rect(p.b, x - 19, 200, 38, 9, 3); k.rect(p.a, x - 10, 240, 20, 20);
        k.poly(k.light(p.a, 0.4), [x - 16, 268], [x + 16, 268], [x, 340]); for (const v of [366, 384]) k.rect(p.b, x - 37, v, 74, 6);
        for (const u of [-150, -100, 104, 154]) { k.glow(p.glow, x + u, 632, k.lit ? 80 : 30, 0.7); k.rect(p.ink, x + u - 14, 646, 28, 14, 4); k.poly(p.glow, [x + u - 9, 646], [x + u - 4, 622], [x + u + 1, 632], [x + u + 6, 612], [x + u + 10, 646]); }
      } },
      { name: 'Monument Rocks', sun: [806, 96], draw(k) {
        const { p } = k, tones = [p.a, k.light(p.a, 0.25), p.a, k.dark(p.a, 0.12), k.light(p.a, 0.4)];
        k.land(p.far, [[0, 500], [300, 486], [700, 498], [1280, 480]], true); k.land(p.mid, [[0, 560], [500, 548], [1280, 556]], true);
        const slab = (pts, dim = 0) => { const q = rough(k, pts, 4, 22); strata(k, q, tones.map(x => k.mix(x, p.far, dim)), 9, 24); within(k, q, () => { const xs = pts.map(o => o[0]), a = Math.min(...xs), b = Math.max(...xs); clefts(k, a, b, Math.min(...pts.map(o => o[1])), 640, 9); k.rect(k.alpha(p.ink, 0.2), b - (b - a) * 0.22, 0, b - a, 800); }); };
        slab([[60, 620], [74, 430], [100, 392], [160, 380], [190, 420], [204, 620]], 0.45); slab([[236, 624], [246, 470], [290, 440], [330, 470], [344, 624]], 0.45);
        slab([[960, 630], [970, 380], [1000, 330], [1060, 340], [1090, 400], [1130, 392], [1170, 440], [1190, 630]], 0.3);
        // The big wall with a window worn through it.
        k.c.save(); k.c.beginPath(); k.c.rect(0, 0, 1280, 800); [[664, 356], [648, 300], [664, 256], [694, 240], [724, 262], [736, 310], [728, 356]].forEach((q, i) => (i ? k.c.lineTo(...q) : k.c.moveTo(...q))); k.c.closePath(); k.c.clip('evenodd');
        slab([[452, 650], [470, 470], [496, 350], [540, 318], [556, 220], [580, 150], [630, 128], [690, 140], [740, 118], [790, 150], [816, 230], [830, 330], [856, 480], [880, 650]]);
        k.c.restore();
        k.poly(k.dark(p.a, 0.45), [724, 262], [736, 310], [728, 356], [708, 356], [716, 308], [708, 252]);
        k.land(k.mix(p.near, p.a, 0.35), [[0, 640], [330, 616], [660, 642], [1000, 620], [1280, 640]], true);
        k.poly(k.alpha(p.ink, 0.35), [452, 642], [880, 640], [700, 700], [220, 716]);
        for (let i = 0; i < 26; i++) { const u = k.rnd(400, 950), r = k.rnd(5, 16); k.disc(i % 2 ? k.light(p.a, 0.2) : k.dark(p.a, 0.3), u, k.rnd(638, 668), r, r * 0.6); }
        k.land(p.near, [[0, 716], [400, 700], [840, 730], [1280, 700]], true); grass(k, [k.light(p.near, 0.2), p.ink, k.mix(p.near, p.a, 0.5)], 712, 812, 280, 40);
        // A pronghorn looking up.
        at(k, 1040, 728, 1.25, () => { for (const u of [-26, -18, 14, 22]) k.rect(p.ink, u, -34, 4, 36); k.blob(p.b, [-32, -38], [-34, -56], [-8, -60], [16, -60], [26, -82], [32, -96], [44, -96], [58, -86], [46, -82], [40, -70], [32, -42], [10, -32], [-20, -34], [-32, -38]); k.disc(p.pale, -30, -48, 6, 9); k.line(p.pale, 4, [20, -52], [34, -60]); k.curve(p.ink, 4, [34, -96], [32, -112], [40, -120]); }, true);
      } },
      { name: 'Sunflower country', sun: false, draw(k) {
        const { p } = k, leaf = k.mix(p.near, p.c, 0.45);
        k.land(p.far, [[0, 470], [330, 440], [700, 462], [1280, 436]], true);
        k.land(p.mid, [[0, 520], [400, 500], [900, 516], [1280, 496]], true);
        // The farm: a barn, a silo and a wind pump.
        k.rect(p.pale, 1046, 366, 42, 150); k.dome(k.dark(p.pale, 0.2), 1067, 368, 21, 24); k.rect(k.dark(p.pale, 0.25), 1072, 366, 16, 150);
        k.poly(p.b, [900, 520], [900, 436], [924, 392], [970, 366], [1016, 392], [1040, 436], [1040, 520]); k.line(p.pale, 5, [894, 440], [922, 392], [970, 364], [1018, 392], [1046, 440]); k.rect(p.pale, 946, 456, 48, 64); k.rect(k.dark(p.b, 0.3), 951, 461, 38, 59); k.line(p.pale, 4, [951, 461], [989, 518]); k.line(p.pale, 4, [989, 461], [951, 518]); k.rect(k.lit ? p.glow : p.ink, 960, 402, 20, 22);
        pump(k, p.pale, 300, 516, 168, 32);
        rows(k, 640, 510, [k.mix(p.near, p.a, 0.55), p.near], 190);
        const flower = (x, y, r, stem, tilt = 1) => {
          if (stem) { k.curve(k.dark(leaf, 0.2), r * 0.17, [x, y], [x + r * 0.2, (y + stem) / 2], [x - 6, stem]); for (const [v, s] of [[0.4, 1], [0.62, -1], [0.82, 1]]) { const w = y + (stem - y) * v; k.blob(s > 0 ? leaf : k.dark(leaf, 0.25), [x + r * 0.08, w], [x + s * r * 0.6, w - r * 0.6], [x + s * r * 1.35, w - r * 0.15], [x + s * r * 0.7, w + r * 0.2], [x + r * 0.08, w]); } }
          for (const [n, l, color, off] of [[16, 1.04, k.dark(p.a, 0.22), 0.2], [16, 0.96, p.a, 0]].slice(r < 26 ? 1 : 0)) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + off, q = (u, g) => [x + Math.cos(a + g) * u * r, y + Math.sin(a + g) * u * r * tilt]; k.poly(color, q(0.4, -0.2), q(0.78, -0.17), q(l, 0), q(0.78, 0.17), q(0.4, 0.2)); }
          k.disc(p.ink, x, y, r * 0.5, r * 0.5 * tilt); k.disc(k.mix(p.ink, p.b, 0.45), x, y, r * 0.39, r * 0.39 * tilt); if (r > 26) k.disc(k.mix(p.ink, p.b, 0.15), x, y, r * 0.2, r * 0.2 * tilt);
        };
        for (let row = 0; row < 6; row++) { const t = row / 5, y = 536 + t * t * 160, r = 9 + t * 34; for (let x = k.rnd(-r, r); x < 1300; x += r * 2.3) flower(x, y + k.rnd(-r * 0.3, r * 0.3), r, r > 16 ? y + r * 3 : 0, 0.85); }
        flower(690, 204, 124, 820); flower(150, 640, 88, 830); flower(424, 706, 76, 850); flower(960, 660, 90, 840); flower(1196, 720, 100, 860);
      } },
    ] },

    oklahoma: { name: 'Oklahoma', base: 250, scheme: 'triadic', scenes: [
      { name: 'Oklahoma City skyline', sun: [900, 120], draw(k) {
        const { p } = k, y = 640;
        k.city(p.far, -10, 1290, 440, 560, { base: y }); k.city(p.mid, -10, 1290, 420, 590, { base: y, gap: [560, 860] });
        // The glass tower that stands over everything else, tapering to an open crown.
        k.poly(p.a, [606, y], [606, 150], [616, 74], [676, 62], [690, 150], [690, y]); k.poly(k.dark(p.a, 0.3), [656, y], [656, 66], [676, 62], [690, 150], [690, y]); k.poly(k.light(p.a, 0.5), [614, 96], [618, 74], [654, 67], [654, 90]);
        for (let v = 120; v < y; v += 22) k.rect(k.alpha(p.ink, 0.16), 606, v, 84, 3); k.windows(606, 130, 84, y - 130, 0.45); if (k.lit) k.glow(p.glow, 650, 76, 60, 0.6);
        // The old bank with its stepped top and beacon.
        k.building(p.pale, 744, 330, 92, y, 0.4); k.building(p.pale, 756, 284, 68, 334, 0.3); k.building(p.pale, 770, 250, 40, 286, 0); k.poly(p.b, [774, 250], [790, 214], [806, 250]); k.rect(p.pale, 788.5, 186, 3, 30); if (k.lit) k.glow(p.glow, 790, 188, 30, 0.9);
        k.building(p.b, 520, 350, 76, y, 0.4); k.building(p.b, 880, 370, 84, y, 0.4); k.building(p.near, 990, 420, 90, y); k.building(p.near, 420, 450, 80, y);
        for (let i = 0; i < 46; i++) k.disc(i % 2 ? p.near : k.dark(p.near, 0.25), i * 29, k.rnd(632, 646), 28, k.rnd(16, 32));
        k.land(p.near, [[0, 640], [1280, 640]]);
        // The footbridge with a bird's forked tail for a mast, over the highway.
        k.poly(p.ink, [0, 800], [0, 748], [1280, 748], [1280, 800]); for (let x = 20; x < 1280; x += 90) k.rect(p.glow, x, 774, 44, 4); k.rect(k.dark(p.near, 0.4), 0, 740, 1280, 9);
        const m = 330, tail = s => [[m - s * 6, 700], [m + s * 20, 600], [m + s * 34, 480], [m + s * 84, 340]];
        for (const s of [-1, 1]) for (let i = 1; i < 9; i++) k.line(k.alpha(p.pale, 0.75), 1.8, [m + s * (28 + i * 6), 540 - i * 23], [m + s * (40 + i * 40), 690]);
        for (const s of [-1, 1]) { k.blob(s < 0 ? p.pale : k.dark(p.pale, 0.2), [m - 14, 744], [m + s * 2, 600], [m + s * 22, 480], [m + s * 92, 326], [m + s * 58, 480], [m + s * 34, 600], [m + 14, 744]); }
        k.rect(p.ink, 0, 694, 700, 16); k.rect(p.pale, 0, 690, 700, 6); for (let x = 60; x < 700; x += 210) k.rect(k.dark(p.pale, 0.4), x, 708, 13, 40); k.poly(k.dark(p.near, 0.4), [690, 690], [760, 748], [640, 748]);
        for (const [x, color] of [[540, p.b], [820, p.a], [1080, p.c]]) { k.rect(color, x, 752, 74, 18, 6); k.rect(color, x + 16, 740, 40, 16, 6); k.rect(p.pale, x + 21, 743, 30, 9, 3); for (const u of [16, 58]) k.disc(k.dark(p.ink, 0.5), x + u, 770, 8); if (k.lit) k.glow(p.glow, x + 78, 760, 34, 0.8); }
      } },
      { name: 'Blue Whale of Catoosa', sun: [738, 86], draw(k) {
        const { p } = k, b = p.a, d = k.dark(p.a, 0.28);
        for (let i = 0; i < 50; i++) k.disc(i % 2 ? p.far : k.mix(p.far, p.mid, 0.5), i * 27, k.rnd(410, 440), k.rnd(28, 56), k.rnd(40, 80));
        k.rect(p.mid, 0, 440, 1280, 120); for (let i = 0; i < 40; i++) k.disc(i % 2 ? p.mid : k.dark(p.mid, 0.25), i * 34, k.rnd(500, 520), k.rnd(24, 44), k.rnd(24, 44));
        k.rect(p.near, 0, 530, 1280, 40);
        k.water(560);
        // The whale: a big smiling head, a long back and a tail in the air.
        const body = [[150, 640], [120, 560], [150, 440], [250, 372], [380, 366], [520, 420], [620, 456], [690, 420], [716, 340], [722, 250], [770, 250], [790, 350], [770, 470], [700, 580], [600, 640], [150, 640]];
        k.blob(d, [740, 268], [690, 190], [610, 152], [556, 164], [600, 210], [650, 262], [740, 290], [830, 262], [880, 206], [906, 150], [850, 146], [790, 186], [740, 268]);
        k.blob(b, [742, 262], [690, 178], [616, 146], [560, 162], [606, 200], [656, 250], [742, 280], [820, 250], [868, 200], [900, 148], [846, 142], [788, 180], [742, 262]);
        k.blob(b, ...body);
        k.c.save(); k.c.beginPath(); body.forEach(q => k.c.lineTo(...q)); k.c.clip(); k.blob(d, [780, 250], [770, 350], [750, 440], [680, 540], [560, 600], [360, 620], [360, 660], [820, 660], [820, 250], [780, 250]); k.c.restore();
        k.blob(p.ink, [122, 560], [220, 556], [330, 536], [392, 486], [380, 560], [300, 606], [132, 606], [122, 560]); k.blob(p.pale, [128, 562], [220, 562], [326, 542], [376, 508], [330, 560], [220, 578], [130, 578], [128, 562]);
        k.disc(p.pale, 300, 452, 21, 25); k.disc(p.ink, 294, 455, 11, 15); k.disc(p.pale, 291, 449, 4); k.curve(p.ink, 5, [272, 420], [300, 410], [326, 424]);
        k.poly(p.b, [214, 384], [222, 316], [306, 304], [324, 366]); k.blob(p.b, [186, 398], [250, 372], [350, 356], [352, 372], [250, 394], [186, 398]); k.poly(k.dark(p.b, 0.35), [216, 368], [321, 350], [324, 366], [214, 384]); // its little hat
        k.blob(d, [470, 560], [540, 550], [620, 600], [640, 650], [560, 640], [490, 610], [470, 560]);
        k.rect(k.alpha(p.pale, 0.55), 110, 634, 560, 5, 3); k.reflect(640, () => k.blob(b, ...body), 0.22);
        // The dock, lily pads and cattails.
        k.poly(k.mix(p.near, p.b, 0.4), [900, 640], [1280, 610], [1280, 652], [900, 662]); for (let x = 920; x < 1280; x += 62) { k.rect(p.ink, x, 646, 9, 60); k.line(k.alpha(p.ink, 0.5), 2.5, [x + 30, 636 - (x - 900) * 0.07], [x + 30, 660]); }
        for (const [x, y, r] of [[760, 720, 36], [840, 748, 46], [690, 760, 40], [400, 740, 42], [300, 764, 34]]) { k.disc(k.mix(p.near, p.c, 0.5), x, y, r, r * 0.3); k.poly(p.water, [x, y], [x + r, y - 7], [x + r, y + 5]); } k.disc(p.b, 836, 738, 12, 9); k.disc(p.pale, 836, 735, 6, 5);
        for (let i = 0; i < 12; i++) { const x = i < 7 ? k.rnd(10, 130) : k.rnd(1120, 1270), h = k.rnd(120, 210); k.curve(p.ink, 4, [x, 804], [x + 4, 804 - h * 0.6], [x + 8, 800 - h]); k.rect(k.dark(p.b, 0.3), x + 3, 790 - h, 10, 38, 5); }
      } },
      { name: 'Scissortail on the prairie', sun: [600, 96], draw(k) {
        const { p } = k;
        k.land(p.far, [[0, 440], [250, 392], [520, 430], [820, 386], [1100, 424], [1280, 396]], true);
        k.land(p.mid, [[0, 520], [300, 476], [640, 516], [960, 470], [1280, 510]], true);
        for (const [x, y, s, f] of [[930, 520, 0.6], [1010, 528, 0.7, true], [1120, 522, 0.55], [330, 520, 0.6, true], [240, 528, 0.7]]) bison(k, k.dark(p.near, 0.35), x, y, s, f);
        k.land(k.mix(p.mid, p.a, 0.3), [[0, 560], [420, 530], [860, 556], [1280, 528]], true); grass(k, [k.mix(p.near, p.a, 0.4), p.near, p.mid], 556, 680, 420, 46);
        // Fence wires, posts, and the state bird on the near one.
        for (const v of [0, 74]) for (const [x0, y0, x1, y1] of [[-20, 420, 700, 346], [700, 346, 1300, 444]]) { k.curve(p.ink, 3.5, [x0, y0 + v], [(x0 + x1) / 2, (y0 + y1) / 2 + v + 16], [x1, y1 + v]); for (let t = 0.06; t < 1; t += 0.1) { const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + v + 32 * t * (1 - t); k.line(p.ink, 2.5, [x - 5, y - 6], [x + 5, y + 6]); k.line(p.ink, 2.5, [x + 5, y - 6], [x - 5, y + 6]); } }
        for (const [x, y, w] of [[110, 392, 22], [1180, 404, 22]]) { k.rect(k.dark(p.near, 0.3), x, y, w, 420, 4); }
        k.poly(k.mix(p.near, p.b, 0.4), [676, 304], [690, 294], [716, 296], [726, 306], [732, 800], [670, 800]); k.poly(k.dark(p.near, 0.3), [706, 296], [716, 296], [726, 306], [732, 800], [708, 800]); k.line(p.ink, 2.5, [688, 330], [692, 470]); 
        const wing = k.dark(p.a, 0.5);
        for (const [pts, color] of [[[[664, 236], [600, 330], [548, 430], [520, 512], [540, 512], [584, 430], [640, 336], [684, 256]], p.pale], [[[672, 240], [634, 340], [606, 440], [600, 530], [620, 528], [634, 440], [666, 344], [696, 256]], wing]]) k.poly(color, ...pts);
        k.line(p.ink, 4.5, [696, 270], [694, 298]); k.line(p.ink, 4.5, [712, 266], [712, 298]);
        k.blob(p.pale, [656, 250], [668, 200], [706, 142], [730, 116], [758, 106], [784, 122], [784, 150], [776, 190], [750, 240], [706, 272], [670, 274], [656, 250]);
        k.blob(p.b, [716, 266], [744, 218], [772, 196], [762, 226], [738, 256], [716, 268], [716, 266]);
        k.blob(wing, [648, 276], [660, 224], [694, 170], [722, 166], [732, 192], [716, 234], [684, 266], [640, 300], [648, 276]); k.curve(k.light(wing, 0.5), 3, [664, 262], [692, 226], [718, 186]);
        k.poly(p.ink, [780, 124], [814, 134], [780, 141]); k.disc(p.ink, 764, 126, 5.5); k.disc(p.pale, 765.5, 124, 1.8);
        k.land(p.near, [[0, 716], [320, 700], [760, 722], [1280, 696]], true); grass(k, [p.a, k.light(p.near, 0.15), p.ink, k.dark(p.b, 0.2), p.near], 716, 822, 340, 96);
        for (let i = 0; i < 26; i++) { const x = k.rnd(0, 1280), y = k.rnd(690, 770); for (let a = 0; a < 6; a++) k.disc(p.b, x + Math.cos(a) * 9, y + Math.sin(a) * 7, 6, 5); k.disc(p.glow, x, y, 5, 4); }
      } },
    ] },

    texas: { name: 'Texas', base: 230, scheme: 'complementary', scenes: [
      { name: 'Dallas skyline', sun: [905, 110], draw(k) {
        const { p } = k, y = 650, x = 640;
        k.city(p.far, -10, 1290, 430, 570, { base: y }); k.city(p.mid, 440, 1290, 380, 560, { base: y, gap: [590, 850] });
        // The tallest tower, edged in light.
        k.building(p.c, 730, 130, 100, y, 0.35); k.building(p.c, 746, 104, 68, 134, 0); k.building(p.c, 712, 190, 20, y, 0.2); k.building(p.c, 830, 190, 18, y, 0.2);
        k.line(p.glow, 3.5, [712, y], [712, 190], [730, 190], [730, 130], [746, 130], [746, 104], [814, 104], [814, 130], [830, 130], [830, 190], [848, 190], [848, y]);
        // The glass prism.
        k.poly(p.b, [880, y], [880, 330], [924, 226], [974, 330], [974, y]); k.poly(k.dark(p.b, 0.3), [924, 226], [974, 330], [974, y], [936, y], [936, 420]); k.windows(884, 340, 86, y - 340, 0.35);
        k.building(p.near, 1010, 340, 76, y); k.poly(p.near, [1010, 342], [1048, 296], [1086, 342]); k.building(p.near, 1120, 400, 90, y);
        // The ball on its three columns.
        for (const u of [-20, 14]) { k.rect(p.a, x + u, 190, 9, y - 190); k.rect(k.dark(p.a, 0.35), x + u + 6, 190, 3, y - 190); } k.rect(k.dark(p.a, 0.15), x - 5, 190, 12, y - 190); for (const v of [330, 470]) k.rect(k.dark(p.a, 0.3), x - 20, v, 43, 6);
        k.disc(p.a, x + 2, 172, 54); k.c.save(); k.c.beginPath(); k.c.arc(x + 2, 172, 54, 0, 7); k.c.clip(); k.disc(k.dark(p.a, 0.3), x + 60, 192, 54, 70); for (let i = -4; i < 5; i++) { k.line(k.alpha(p.ink, 0.4), 2, [x + i * 24 - 60, 112], [x + i * 24 + 60, 232]); k.line(k.alpha(p.ink, 0.4), 2, [x + i * 24 + 60, 112], [x + i * 24 - 60, 232]); } k.rect(k.dark(p.a, 0.5), x - 60, 168, 124, 9); k.c.restore();
        if (k.lit) { k.glow(p.glow, x + 2, 172, 100, 0.45); for (let i = 0; i < 34; i++) { const a = k.rnd(0, 7), r = Math.sqrt(k.rnd()) * 48; k.disc(p.glow, x + 2 + Math.cos(a) * r, 172 + Math.sin(a) * r, 2.6); } }
        for (let i = 0; i < 46; i++) k.disc(i % 2 ? p.near : k.dark(p.near, 0.25), i * 29, k.rnd(642, 656), 28, k.rnd(14, 28));
        // The white arch bridge, and the river plain.
        const arch = t => [70 + 330 * t, 676 - 340 * Math.sin(Math.PI * t) ** 0.8];
        for (let i = 1; i < 24; i++) k.line(k.alpha(p.pale, 0.6), 1.5, arch(i / 24), [235 + (i - 12) * 34, 672]);
        k.curve(p.pale, 12, ...Array.from({ length: 21 }, (_, i) => arch(i / 20))); k.curve(k.dark(p.pale, 0.3), 3.5, ...Array.from({ length: 21 }, (_, i) => arch(i / 20).map((v, j) => v + (j ? 5 : 0))));
        k.land(p.near, [[0, 690], [1280, 690]]); k.rect(p.ink, 0, 676, 700, 13); k.rect(p.pale, 0, 670, 700, 6); for (let u = 30; u < 700; u += 95) k.rect(k.dark(p.near, 0.4), u, 688, 13, 40); k.poly(p.near, [660, 664], [860, 690], [620, 716]);
        k.blob(k.light(p.water, 0.25), [1290, 706], [900, 712], [560, 734], [420, 760], [300, 801], [300, 802], [900, 802], [900, 801], [820, 768], [940, 744], [1290, 730], [1290, 706]);
        grass(k, [k.light(p.near, 0.2), p.ink], 716, 808, 130, 24);
      } },
      { name: 'The Alamo', sun: [800, 90], draw(k) {
        const { p } = k, w = p.a, d = k.dark(p.a, 0.28), l = k.light(p.a, 0.4), y = 640, x = 690;
        k.land(p.far, [[0, 480], [300, 460], [640, 474], [1280, 450]], true);
        for (let i = 0; i < 30; i++) k.disc(i % 2 ? p.mid : k.dark(p.mid, 0.2), i * 45, k.rnd(510, 540), k.rnd(40, 70), k.rnd(40, 80));
        k.rect(d, 0, 500, 1280, 150); k.rect(w, 0, 494, 1280, 12); for (let u = 40; u < 460; u += 92) { k.rect(k.dark(p.a, 0.6), u, 560, 44, 90, 22); k.ring(w, 5, u + 22, 582, 25, 25, Math.PI, 0); }
        // The church front, with its famous curved top.
        const front = [[500, y], [500, 322], [576, 322], [584, 308], [592, 268], [616, 240], [644, 226], [660, 206], [690, 196], [720, 206], [736, 226], [764, 240], [788, 268], [796, 308], [804, 322], [880, 322], [880, y]];
        k.poly(k.dark(p.a, 0.42), [880, 338], [930, 356], [930, y], [880, y]);
        k.poly(w, ...front); k.line(l, 9, ...front.slice(1, -1)); within(k, front, () => { for (let v = 340; v < y; v += 25) for (let u = 500 + (v % 2) * 24; u < 880; u += 52) if (k.rnd() < 0.55) k.rect(k.alpha(p.ink, 0.09), u, v, 48, 21, 3); });
        k.rect(l, 500, 424, 380, 9); k.rect(d, 500, 433, 380, 5);
        for (const u of [572, 772]) { k.rect(l, u - 6, 346, 48, 62, 4); k.rect(k.lit ? p.glow : p.ink, u, 352, 36, 50, 3); }
        k.rect(l, 670, 272, 40, 58, 20); k.rect(k.lit ? p.glow : p.ink, 675, 277, 30, 48, 15);
        for (const u of [548, 606, 762, 820]) { k.rect(l, u, 438, 14, y - 438); k.rect(d, u + 10, 438, 5, y - 438); k.rect(l, u - 5, 438, 24, 9); k.rect(l, u - 5, y - 24, 24, 24); }
        for (const u of [571, 785]) for (const v of [464, 552]) k.rect(k.dark(p.a, 0.5), u, v, 26, 58, 13);
        k.rect(l, 642, 470, 96, y - 470, 46); k.rect(k.dark(p.a, 0.65), 653, 482, 74, y - 482, 36); k.rect(k.mix(p.near, p.b, 0.4), 659, 530, 62, y - 530); k.rect(p.ink, 688, 530, 4, y - 530); if (k.lit) k.glow(p.glow, x, 560, 130, 0.45);
        // The plaza, a live oak and prickly pears.
        k.land(k.mix(p.near, p.a, 0.3), [[0, y], [1280, y]]); k.poly(k.mix(p.near, p.pale, 0.5), [640, y], [740, y], [900, 800], [480, 800]); for (const v of [668, 706, 756]) k.rect(k.alpha(p.ink, 0.2), 480, v, 420, 3);
        k.poly(p.near, [0, 668], [520, 668], [380, 800], [0, 800]); k.poly(p.near, [860, 668], [1280, 668], [1280, 800], [1000, 800]);
        k.curve(p.ink, 30, [1090, 740], [1084, 620], [1060, 540]); k.curve(p.ink, 18, [1084, 620], [1140, 560], [1190, 520]); for (let i = 0; i < 26; i++) k.disc([p.c, k.dark(p.c, 0.25), k.dark(p.c, 0.45)][i % 3], 1090 + k.rnd(-150, 160), 480 + k.rnd(-70, 60), k.rnd(44, 74), k.rnd(28, 46));
        cactus(k, k.dark(p.c, 0.3), 110, 766, 1.5); cactus(k, k.dark(p.c, 0.3), 330, 756, 1); cactus(k, k.dark(p.c, 0.3), 960, 780, 1.1);
      } },
      { name: 'Santa Elena Canyon, Big Bend', sun: [690, 130], draw(k) {
        const { p } = k;
        k.land(p.far, [[560, 420], [640, 350], [720, 372], [820, 330]], true);
        // The left wall stays plain, because the clock sits on it.
        const left = rough(k, [[-20, 700], [-20, 30], [330, 22], [470, 40], [560, 34], [596, 70], [588, 150], [612, 240], [604, 360], [640, 470], [652, 640], [660, 700]], 4, 34);
        k.poly(p.mid, ...left); within(k, left, () => { for (let v = 330; v < 700; v += k.rnd(24, 54)) k.poly(k.alpha(p.ink, 0.16), [0, v - 40], [680, v], [680, v + k.rnd(8, 18)], [0, v - 34]); k.poly(k.alpha(p.pale, 0.2), [560, 30], [600, 60], [592, 150], [616, 240], [608, 360], [644, 470], [664, 700], [610, 700], [590, 480], [566, 350], [572, 240], [550, 140]); });
        const right = rough(k, [[720, 700], [730, 560], [744, 440], [738, 330], [760, 230], [752, 130], [772, 60], [830, 30], [980, 44], [1120, 22], [1300, 34], [1300, 700]], 4, 34);
        strata(k, right, [p.a, k.dark(p.a, 0.12), p.a, p.b, k.dark(p.a, 0.2), k.light(p.a, 0.25)], 20, 52, -90);
        within(k, right, () => { clefts(k, 790, 1280, 30, 700, 22); k.poly(k.alpha(p.ink, 0.35), [700, 720], [728, 560], [742, 440], [736, 330], [758, 230], [750, 130], [768, 60], [790, 60], [776, 140], [786, 230], [764, 330], [774, 440], [762, 720]); });
        // The Rio Grande coming out of the gap.
        k.land(k.mix(p.near, p.a, 0.3), [[0, 660], [300, 640], [640, 668], [760, 668], [1000, 640], [1280, 660]], true);
        k.blob(k.light(p.water, 0.3), [664, 600], [650, 660], [560, 700], [260, 801], [260, 802], [1100, 802], [1100, 801], [820, 700], [724, 660], [722, 600]);
        k.poly(k.alpha(p.glow, 0.35), [682, 600], [704, 600], [744, 800], [640, 800]); for (let i = 0; i < 40; i++) { const v = k.rnd(680, 796), t = (v - 660) / 140; k.rect(k.alpha(p.pale, 0.35), 692 + k.rnd(-280, 260) * t, v, 20 + 40 * t, 2); }
        for (let i = 0; i < 44; i++) { const x = i % 2 ? k.rnd(0, 480) : k.rnd(860, 1280); k.disc([k.dark(p.c, 0.3), p.near, k.dark(p.near, 0.4)][i % 3], x, k.rnd(664, 700), k.rnd(16, 40), k.rnd(12, 26)); }
        k.blob(p.b, [620, 734], [650, 756], [700, 760], [752, 756], [784, 732], [750, 746], [700, 748], [650, 746], [620, 734]); for (const u of [670, 728]) { k.rect(p.ink, u - 9, 716, 18, 32, 8); k.disc(p.a, u, 706, 9); } k.line(p.pale, 4, [648, 764], [688, 706]);
        cactus(k, p.ink, 120, 806, 1.7); cactus(k, p.ink, 1180, 806, 1.5); for (const x of [250, 1040]) for (let i = 0; i < 9; i++) k.curve(k.dark(p.near, 0.5), 5, [x, 806], [x + (i - 4) * 7, 740], [x + (i - 4) * 22, 690 + Math.abs(i - 4) * 10]);
      } },
    ] },

    louisiana: { name: 'Louisiana', base: 295, scheme: 'triadic', scenes: [
      { name: 'New Orleans skyline', sun: [800, 86], draw(k) {
        const { p } = k, y = 640, w = k.mix(p.pale, p.a, 0.35), d = k.dark(w, 0.25), roof = k.dark(p.b, 0.3), hole = k.lit ? p.glow : p.ink;
        k.city(p.far, -10, 1290, 400, 560, { base: y }); k.building(p.mid, 420, 330, 84, y); k.building(p.mid, 930, 316, 96, y); k.building(p.mid, 1050, 380, 70, y); 
        k.poly(k.dark(p.a, 0.2), [296, y], [276, 520], [536, 520], [516, y]); k.poly(p.a, [276, 522], [306, 484], [350, 462], [462, 462], [506, 484], [536, 522]); for (let x = 300; x < 530; x += 24) k.rect(k.alpha(p.ink, 0.25), x, 526, 5, y - 526); // the great dome
        // The cathedral on the square: three steeples, the middle one tallest.
        const steeple = (x, top, s, base) => { k.rect(w, x - 30 * s, base - 70, 60 * s, 74); k.rect(d, x + 8 * s, base - 70, 22 * s, 74); k.poly(roof, [x - 34 * s, base - 66], [x - 14 * s, base - 66 - 44 * s], [x, top], [x + 14 * s, base - 66 - 44 * s], [x + 34 * s, base - 66]); k.poly(k.dark(roof, 0.4), [x, top], [x + 14 * s, base - 66 - 44 * s], [x + 34 * s, base - 66], [x + 6 * s, base - 66]); k.rect(p.pale, x - 1.5, top - 26, 3, 30); k.rect(p.pale, x - 7, top - 18, 14, 3); k.rect(hole, x - 10 * s, base - 54, 20 * s, 38, 9 * s); };
        steeple(690, 82, 1.15, 326); steeple(570, 196, 0.95, 394); steeple(810, 196, 0.95, 394);
        k.rect(w, 536, 390, 308, y - 390); k.rect(d, 780, 390, 64, y - 390); k.poly(w, [620, 392], [650, 326], [730, 326], [760, 392]); k.rect(k.light(w, 0.5), 528, 388, 324, 9); k.rect(k.light(w, 0.5), 532, 500, 316, 8); k.disc(roof, 690, 360, 19); k.disc(p.glow, 690, 360, 14); k.line(p.ink, 2.5, [690, 360], [690, 350]); k.line(p.ink, 2.5, [690, 360], [698, 362]);
        for (const x of [548, 604, 656, 716, 768, 824]) { k.rect(k.light(w, 0.5), x, 398, 9, 102); k.rect(k.light(w, 0.5), x, 508, 9, y - 508); } for (const x of [572, 626, 678, 736, 790]) { k.rect(hole, x, 420, 24, 60, 12); if (x !== 678) k.rect(p.ink, x, 534, 24, 64, 12); } k.rect(p.ink, 668, 536, 44, y - 536, 20);
        // Balconied houses on both sides of the square.
        for (const [x, color] of [[-20, p.b], [1030, p.c]]) { k.rect(color, x, 420, 270, y - 420); k.poly(k.dark(color, 0.45), [x - 14, 424], [x + 24, 378], [x + 246, 378], [x + 284, 424]); for (const v of [436, 536]) { for (let u = x + 26; u < x + 250; u += 58) { k.rect(k.dark(color, 0.45), u - 9, v + 10, 42, 70); k.rect(hole, u, v + 10, 24, 70); } k.rect(p.ink, x - 10, v + 82, 290, 6); k.rect(p.ink, x - 10, v + 54, 290, 3); for (let u = x - 8; u < x + 280; u += 9) k.rect(p.ink, u, v + 55, 2.5, 28); for (let u = x - 10; u < x + 281; u += 72) k.rect(p.ink, u, v - 12, 5, 100); } }
        k.land(k.mix(p.near, p.pale, 0.25), [[0, y], [1280, y]]);
        // The garden: lawn, path, iron fence, palms and lamps.
        k.poly(p.near, [0, 676], [610, 676], [500, 800], [0, 800]); k.poly(p.near, [770, 676], [1280, 676], [1280, 800], [880, 800]);
        for (let i = 0; i < 34; i++) k.disc([p.b, p.a, p.c][i % 3], i % 2 ? k.rnd(20, 570) : k.rnd(810, 1270), k.rnd(684, 700), 14, 9);
        k.palm(k.dark(p.c, 0.2), 300, 716, 200); k.palm(k.dark(p.c, 0.2), 930, 724, 260, -0.12);
        for (const x of [590, 790]) { k.rect(p.ink, x - 3, 590, 6, 150); k.rect(p.ink, x - 9, 730, 18, 14); k.poly(p.glow, [x - 8, 562], [x + 8, 562], [x + 5, 590], [x - 5, 590]); k.poly(p.ink, [x - 11, 563], [x, 548], [x + 11, 563]); if (k.lit) k.glow(p.glow, x, 576, 70, 0.7); }
        for (const [a, b] of [[0, 520], [860, 1280]]) { for (let x = a; x < b; x += 15) k.poly(p.ink, [x - 2.5, 800], [x - 2.5, 738], [x, 728], [x + 2.5, 738], [x + 2.5, 800]); k.rect(p.ink, a, 746, b - a, 5); k.rect(p.ink, a, 784, b - a, 5); }
      } },
      { name: 'Cypress bayou', sun: [596, 352], draw(k) {
        const { p } = k;
        const cypress = (x, base, w, top, color) => { const d = k.dark(color, 0.3); k.poly(color, [x - w * 1.5, base], [x - w * 0.8, base - w * 1.6], [x - w * 0.42, base - w * 4], [x - w * 0.26, top], [x + w * 0.26, top], [x + w * 0.42, base - w * 4], [x + w * 0.8, base - w * 1.6], [x + w * 1.5, base], [x + w * 0.75, base - w * 0.25], [x + w * 0.4, base], [x, base - w * 0.3], [x - w * 0.5, base], [x - w * 0.8, base - w * 0.25]); k.poly(d, [x + w * 0.05, top], [x + w * 0.26, top], [x + w * 0.42, base - w * 4], [x + w * 0.8, base - w * 1.6], [x + w * 1.5, base], [x + w * 0.75, base - w * 0.25], [x + w * 0.3, base - w * 1.5]); };
        const moss = (x, y, h, color) => { for (let i = 0; i < 5; i++) { const u = x + (i - 2) * 7, l = h * (1 - Math.abs(i - 2) * 0.22) * k.rnd(0.8, 1.1); k.poly(color, [u - 6, y], [u + 6, y], [u + 2, y + l], [u - 1, y + l * 0.96]); } };
        for (let i = 0; i < 44; i++) k.disc(i % 2 ? p.far : k.mix(p.far, p.mid, 0.4), i * 30, k.rnd(420, 460), k.rnd(30, 56), k.rnd(40, 80)); k.rect(p.far, 0, 450, 1280, 130);
        for (const x of [60, 190, 330, 480, 900, 1010]) { cypress(x, 584, 15, 320 + (x * 7 % 50), p.mid); for (let i = 0; i < 6; i++) k.disc(p.mid, x + k.rnd(-54, 54), 350 + k.rnd(-26, 30) + (x * 7 % 50), k.rnd(24, 44), k.rnd(12, 22)); }
        k.water(578); k.poly(k.alpha(p.glow, 0.22), [576, 578], [616, 578], [660, 800], [532, 800]);
        // The big cypress, hung with moss.
        const t = k.mix(p.a, p.near, 0.12), limbs = [[[720, 250], [640, 190], [560, 176]], [[724, 200], [800, 130], [900, 120]], [[716, 320], [800, 270], [880, 262]], [[722, 150], [680, 90], [620, 66]]];
        for (const l of limbs) k.curve(t, 15, ...l);
        cypress(722, 690, 74, 60, t);
        for (let u = -3; u < 4; u++) k.curve(k.alpha(p.ink, 0.3), 3, [722 + u * 24, 676], [722 + u * 13, 560], [722 + u * 7, 380], [722 + u * 4, 90]);
        const leaves = [p.c, k.dark(p.c, 0.2), k.light(p.c, 0.2)];
        for (const [x, y, r] of [[722, 48, 84], [620, 66, 62], [572, 170, 50], [820, 118, 70], [900, 116, 74], [880, 258, 54], [660, 90, 50], [790, 60, 70]]) for (let i = 0; i < 6; i++) k.disc(leaves[i % 3], x + k.rnd(-r, r) * 0.8, y + k.rnd(-15, 12), k.rnd(r * 0.4, r * 0.75), k.rnd(12, 24));
        for (const [x, y, h] of [[560, 184, 110], [604, 190, 80], [800, 140, 96], [850, 132, 130], [920, 130, 110], [850, 276, 110], [900, 270, 84], [630, 84, 70], [668, 110, 60]]) moss(x, y, h, k.mix(p.pale, p.c, 0.4));
        cypress(1190, 760, 56, -10, p.near); for (const [x, y] of [[1130, 60], [1230, 40], [1060, 90]]) { for (let i = 0; i < 5; i++) k.disc(p.near, x + k.rnd(-50, 50), y + k.rnd(-18, 18), 56, 24); moss(x, y + 14, 130, p.near); } k.curve(p.near, 14, [1190, 160], [1130, 90], [1040, 90]);
        for (const [x, h] of [[590, 30], [620, 46], [850, 40], [884, 26], [560, 20]]) k.poly(k.dark(t, 0.2), [x - 11, 694], [x - 3, 694 - h], [x + 4, 694 - h], [x + 12, 694]);
        // An alligator, an egret and floating leaves.
        k.blob(p.ink, [120, 712], [170, 690], [236, 686], [252, 672], [270, 672], [282, 688], [350, 680], [440, 690], [560, 712], [350, 722], [120, 712]); for (let x = 300; x < 520; x += 17) k.poly(p.ink, [x - 9, 694 + Math.abs(x - 370) * 0.07], [x, 674 + Math.abs(x - 370) * 0.1], [x + 9, 694 + Math.abs(x - 370) * 0.07]); k.disc(p.glow, 260, 680, 4.5); k.rect(k.alpha(p.pale, 0.4), 100, 714, 480, 3, 2);
        for (const u of [0, 13]) k.line(p.ink, 3, [980 + u, 640], [980 + u, 690]); k.blob(p.pale, [950, 640], [954, 610], [980, 596], [1010, 606], [1034, 640], [1000, 650], [970, 652], [950, 640]); k.curve(p.pale, 8, [962, 620], [936, 600], [958, 570], [944, 548]); k.disc(p.pale, 942, 546, 9, 7); k.poly(p.glow, [936, 542], [908, 550], [936, 551]);
        for (let i = 0; i < 26; i++) { const x = k.rnd(0, 1280), y = k.rnd(730, 796); k.disc(i % 3 ? k.dark(p.c, 0.25) : p.c, x, y, k.rnd(16, 34), k.rnd(4, 9)); }
      } },
      { name: 'Mississippi steamboat', sun: [806, 110], draw(k) {
        const { p } = k, w = p.pale, d = k.dark(p.pale, 0.25), hole = k.lit ? p.glow : p.ink;
        k.land(p.far, [[0, 500], [400, 480], [900, 496], [1280, 476]], true); for (let i = 0; i < 48; i++) k.disc(i % 2 ? p.mid : k.dark(p.mid, 0.2), i * 28, k.rnd(520, 540), k.rnd(24, 44), k.rnd(20, 48)); k.rect(p.mid, 0, 530, 1280, 40);
        k.water(566);
        // Smoke first, then the boat: three decks, two tall stacks, a pilot house and the wheel at the back.
        for (let i = 0; i < 11; i++) k.disc(k.alpha(p.pale, 0.2 - i * 0.012), 640 + i * 44, 84 - i * 5 + k.rnd(-10, 10), 26 + i * 6, 16 + i * 4);
        const wx = 1010, wy = 580, r = 92; k.disc(k.dark(p.b, 0.55), wx, wy, r * 0.95); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.1; k.line(p.b, 8, [wx, wy], [wx + Math.cos(a) * r, wy + Math.sin(a) * r]); k.line(p.b, 12, [wx + Math.cos(a - 0.13) * r, wy + Math.sin(a - 0.13) * r], [wx + Math.cos(a + 0.13) * r, wy + Math.sin(a + 0.13) * r]); } k.ring(p.b, 8, wx, wy, r * 0.7); k.ring(k.light(p.b, 0.3), 5, wx, wy, r); k.disc(p.ink, wx, wy, 13);
        for (const x of [590, 652]) { k.rect(p.a, x - 12, 130, 24, 250); k.rect(k.dark(p.a, 0.4), x + 3, 130, 9, 250); for (let i = -2; i < 3; i++) k.poly(p.a, [x + i * 6 - 4, 134], [x + i * 11 - 5, 98], [x + i * 11 + 5, 98], [x + i * 6 + 4, 134]); k.rect(p.b, x - 15, 134, 30, 9); k.rect(p.b, x - 14, 250, 28, 6); } k.line(p.a, 4, [602, 200], [640, 200]);
        k.rect(w, 716, 250, 100, 82); k.rect(d, 784, 250, 32, 82); k.poly(p.b, [700, 252], [716, 232], [816, 232], [832, 252]); k.dome(p.a, 766, 233, 20, 22); k.rect(p.a, 764.5, 194, 3, 22); for (const x of [726, 756, 788]) k.rect(hole, x, 264, 22, 32, 2);
        k.line(p.ink, 3, [470, 330], [380, 250], [380, 600]); k.line(p.ink, 2, [380, 250], [250, 600]);
        [[430, 910, 332], [370, 950, 412], [310, 980, 496]].forEach(([a, b, y], i) => { k.rect(k.dark(w, 0.12), a + 26, y, b - a - 40, 84); for (let x = a + 44; x < b - 40; x += 34) k.rect(hole, x, y + 24, 16, 38, i ? 2 : 8); k.rect(w, a, y - 6, b - a, 12, 3); k.rect(p.b, a, y + 4, b - a, 4); for (let x = a + 6; x < b; x += 34) k.rect(w, x, y, 5, 84); k.rect(w, a, y + 54, b - a, 4); for (let x = a + 4; x < b; x += 8.5) k.rect(w, x, y + 56, 2.5, 26); for (let x = a + 6; x < b - 30; x += 34) k.ring(w, 3.5, x + 19, y + 6, 16, 11, 0, Math.PI); });
        k.poly(p.b, [240, 578], [1000, 578], [990, 626], [300, 626]); k.poly(p.ink, [262, 598], [996, 598], [990, 628], [300, 628]); k.rect(w, 236, 574, 760, 8, 3);
        for (let i = 0; i < 16; i++) k.disc(k.alpha(p.pale, 0.5), 1010 + k.rnd(-60, 170), 650 + k.rnd(-10, 14), k.rnd(18, 44), k.rnd(6, 13)); for (let i = 0; i < 8; i++) k.disc(k.alpha(p.pale, 0.35), 300 + i * 90, 632, 60, 5);
        for (let i = 0; i < 70; i++) { const v = k.rnd(640, 760), q = (v - 640) / 120; k.rect(k.alpha(p.pale, 0.34 - q * 0.22), k.rnd(300 + q * 60, 880 - q * 60), v, k.rnd(24, 90), 2.5); }
        k.land(p.near, [[0, 744], [280, 756], [620, 790], [900, 801]], true); grass(k, [p.near, p.ink, k.light(p.near, 0.15)], 770, 830, 90, 90); for (const x of [40, 86, 140]) k.rect(p.ink, x, 660 + x * 0.3, 20, 140, 5); k.curve(k.dark(p.pale, 0.3), 5, [50, 700], [72, 730], [96, 706], [122, 740], [150, 716]);
      } },
    ] },

    colorado: { name: 'Colorado', base: 330, scheme: 'square', scenes: [
      { name: 'Denver skyline', sun: [990, 120], draw(k) {
        const { p } = k, y = 640;
        for (const [x, t, h] of [[80, 380, 240], [280, 336, 260], [470, 316, 230], [1020, 250, 270], [1210, 300, 250], [880, 330, 220]]) k.peak(p.far, x, t, h, 600, 0.36);
        k.land(p.mid, [[0, 520], [180, 470], [420, 510], [700, 480], [980, 516], [1280, 470]], true);
        k.city(k.mix(p.mid, p.near, 0.4), 60, 1240, 440, 580, { base: y, gap: [560, 880] });
        // The tower with a curved top like an old cash register.
        const roof = c => { c.beginPath(); c.moveTo(620, y); c.lineTo(620, 176); c.bezierCurveTo(622, 108, 694, 108, 704, 164); c.lineTo(704, y); c.fill(); };
        k.rect(k.dark(p.a, 0.3), 690, 250, 46, y - 250); k.dome(k.dark(p.a, 0.3), 704, 252, 32, 46);
        k.c.fillStyle = p.a; roof(k.c); for (let x = 630; x < 700; x += 12) k.rect(k.dark(p.a, 0.32), x, 186, 5, y - 186); k.curve(k.light(p.a, 0.5), 7, [622, 172], [628, 132], [662, 118], [694, 132], [702, 166]); k.windows(616, 190, 90, y - 190, 0.4);
        // The tallest tower, and its neighbor with the notched top.
        k.building(p.pale, 764, 92, 78, y, 0.45); for (let v = 112; v < y; v += 17) k.rect(k.alpha(p.ink, 0.3), 764, v, 78, 6);
        k.building(p.c, 868, 190, 80, y, 0.45); k.building(p.c, 884, 164, 48, 194, 0);
        k.building(p.b, 540, 320, 66, y, 0.4); k.building(p.b, 966, 340, 76, y, 0.4); k.poly(p.b, [966, 342], [1042, 342], [1042, 300]);
        k.rect(p.a, 466, 410, 38, y - 410); k.rect(k.dark(p.a, 0.3), 490, 410, 14, y - 410); k.poly(k.dark(p.b, 0.2), [462, 412], [485, 350], [508, 412]); k.disc(p.glow, 482, 434, 11); // the old clock tower
        for (let i = 0; i < 50; i++) k.disc([p.near, k.dark(p.near, 0.3), k.mix(p.near, p.b, 0.4)][i % 3], i * 27, k.rnd(624, 652), k.rnd(24, 40), k.rnd(20, 40));
        // The park lake, with geese.
        k.land(p.near, [[0, 650], [1280, 650]]); k.water(690); k.reflect(690, () => { k.rect(p.a, 620, 540, 84, 150); k.rect(p.pale, 764, 530, 78, 160); k.rect(p.c, 868, 580, 80, 110); }, 0.3);
        k.land(k.dark(p.near, 0.35), [[0, 700], [140, 706], [330, 760], [420, 801]], true); k.tree(k.mix(p.near, p.b, 0.55), 90, 730, 210); k.pine(p.ink, 230, 766, 200); k.pine(p.ink, 14, 770, 170);
        for (const [x, v, s] of [[520, 744, 1], [600, 760, 1.2], [980, 750, 1.1]]) at(k, x, v, s, () => { k.blob(k.dark(p.pale, 0.35), [-24, -8], [-10, -18], [14, -14], [30, -18], [20, 0], [-16, 2], [-24, -8]); k.curve(p.ink, 5, [-18, -8], [-24, -22], [-22, -32]); k.disc(p.ink, -24, -33, 5, 4); });
      } },
      { name: 'Maroon Bells', sun: false, draw(k) {
        const { p } = k, y = 600;
        k.land(p.far, rough(k, [[0, 400], [140, 350], [280, 390], [420, 330], [900, 320], [1040, 270], [1160, 320], [1280, 290]], 8, 40));
        // Two bell-shaped peaks in tilted layers, with snow lying on the ledges.
        const bells = [[330, y], [460, 440], [530, 330], [574, 210], [596, 150], [622, 112], [652, 128], [676, 190], [700, 250], [722, 210], [744, 160], [776, 134], [806, 156], [834, 226], [880, 330], [980, 450], [1120, y]];
        const draw = () => {
          strata(k, rough(k, bells, 4, 26), [0.3, 0.45, 0.35, 0.55].map(t => k.mix(p.a, p.mid, t)), 12, 26, 60);
          within(k, bells, () => {
            for (let i = 0; i < 19; i++) { const v = 150 + i * 19; for (const [x, w] of [[614, 14 + i * 8], [774, 12 + i * 8]]) { const u = x + k.rnd(-w, w * 0.3), l = k.rnd(18, 34 + i * 4); k.poly(p.pale, [u - l, v - 3], [u + l, v + 4], [u + l * 0.6, v + 10], [u - l * 0.7, v + 5]); } }
            k.poly(p.pale, [596, 150], [622, 112], [652, 128], [658, 150], [632, 144], [616, 172], [604, 156]); k.poly(p.pale, [744, 160], [776, 134], [806, 156], [808, 178], [784, 160], [764, 186], [752, 168]);
            for (const [x, t, r] of [[622, 112, 704], [776, 134, 1060]]) k.poly(k.alpha(p.ink, 0.34), [x + 6, t], [x + 60, t], [r, y], [x + 60, y], [x + 36, 420], [x + 20, 260]);
          });
          k.poly(p.mid, ...rough(k, [[-20, y], [-20, 420], [150, 440], [300, 520], [430, 572], [530, y]], 6)); k.poly(p.mid, ...rough(k, [[890, y], [990, 556], [1080, 480], [1180, 410], [1300, 370], [1300, y]], 6));
          for (let i = 0; i < 80; i++) { const l = i % 2, x = l ? k.rnd(-10, 440) : k.rnd(880, 1290), v = k.rnd(l ? 470 + x * 0.18 : 590 - (x - 880) * 0.3, 594); k.disc([p.b, k.dark(p.b, 0.2), p.c][i % 3], x, v, k.rnd(13, 25), k.rnd(16, 30)); }
          k.pines(p.near, -10, 1290, y + 2, 34, 74, 26);
        };
        draw(); k.water(y); k.reflect(y, draw, 0.5);
        for (let i = 0; i < 26; i++) k.rect(k.alpha(p.pale, 0.22), k.rnd(0, 1200), k.rnd(610, 780), k.rnd(40, 160), 2);
        k.land(p.ink, [[0, 744], [200, 752], [420, 790], [560, 801]], true); k.land(p.ink, [[860, 801], [1040, 770], [1280, 742]], true); for (let i = 0; i < 18; i++) k.disc(i % 2 ? k.mix(p.ink, p.far, 0.4) : k.mix(p.ink, p.far, 0.2), i % 3 ? k.rnd(0, 420) : k.rnd(960, 1280), k.rnd(764, 800), k.rnd(16, 40), k.rnd(9, 20));
        for (const [x, h] of [[60, 420], [130, 340], [1210, 400]]) { k.poly(p.pale, [x - 9, 790], [x - 4, 790 - h], [x + 4, 790 - h], [x + 9, 790]); for (let v = 760; v > 800 - h; v -= 38) k.rect(p.ink, x - 7, v, k.rnd(6, 13), 4); for (let i = 0; i < 22; i++) k.disc([p.b, k.light(p.b, 0.25), k.dark(p.b, 0.2)][i % 3], x + k.rnd(-54, 54), 800 - h + k.rnd(-60, 110), k.rnd(12, 24), k.rnd(9, 18)); }
      } },
      { name: 'Cliff Palace, Mesa Verde', sun: false, draw(k) {
        const { p, c } = k, w = p.b, d = k.dark(p.b, 0.3), l = k.light(p.b, 0.35), hole = k.lit ? p.glow : p.ink;
        k.pines(p.near, -10, 1290, 40, 22, 46, 24);
        // The sandstone roof, and the deep shade of the alcove under it.
        k.land(k.mix(p.mid, p.a, 0.2), rough(k, [[0, 34], [400, 24], [800, 36], [1280, 26]], 3)); for (const [v, t] of [[70, 0.1], [300, 0.12]]) k.curve(k.alpha(p.ink, t), 9, [0, v + 60], [380, v], [820, v - 40], [1280, v + 30]);
        k.blob(k.mix(p.ink, p.near, 0.25), [-40, 700], [-20, 440], [160, 340], [420, 302], [560, 150], [720, 66], [900, 90], [1120, 210], [1320, 420], [1320, 700], [-40, 700]);
        k.curve(k.light(k.mix(p.mid, p.a, 0.2), 0.3), 8, [-30, 440], [160, 340], [420, 302], [560, 150], [720, 66], [900, 90], [1120, 210], [1320, 420]);
        k.blob(k.mix(p.ink, p.near, 0.6), [60, 700], [200, 470], [480, 400], [620, 230], [760, 160], [900, 190], [1080, 320], [1240, 700], [60, 700]);
        const house = (x, top, wide, base, color = w) => { const jag = [[x, base], [x, top + k.rnd(0, 8)], [x + wide * 0.3, top], [x + wide * 0.34, top + k.rnd(4, 14)], [x + wide * 0.7, top + 3], [x + wide, top + k.rnd(0, 9)], [x + wide, base]]; k.poly(color, ...jag); within(k, jag, () => { k.rect(k.dark(color, 0.3), x + wide * 0.72, 0, wide, 800); for (let v = top + 12; v < base; v += 13) for (let u = x + (v % 2 ? 0 : 9); u < x + wide; u += 24) if (k.rnd() < 0.4) k.rect(k.alpha(p.ink, 0.13), u, v, 21, 3); }); };
        const door = (x, y, a = 15, b = 24) => k.rect(hole, x, y, a, b, 2);
        house(120, 520, 90, 640); house(200, 470, 84, 640, d); house(290, 500, 110, 640); house(400, 430, 76, 640, d); house(850, 380, 100, 640, d); house(960, 440, 90, 640); house(1050, 500, 110, 640, d); house(520, 380, 96, 640, d);
        // The square tower, four floors high, and the round one.
        house(676, 176, 104, 640, l); for (const v of [206, 276, 346, 426]) { door(700, v); door(730, v + 4, 13, 20); }
        k.poly(w, [560, 640], [566, 268], [650, 268], [660, 640]); k.disc(k.dark(p.b, 0.5), 608, 268, 42, 9); k.poly(d, [626, 640], [624, 274], [650, 268], [660, 640]); for (let v = 290; v < 640; v += 15) for (let u = 564; u < 640; u += 25) if (k.rnd() < 0.45) k.rect(k.alpha(p.ink, 0.13), u, v, 21, 3); door(592, 310); door(588, 400); door(600, 480);
        house(778, 330, 84, 640); door(800, 356); door(800, 430); for (const [x, y] of [[146, 556], [226, 510], [226, 570], [320, 540], [360, 540], [424, 470], [424, 540], [540, 430], [884, 420], [884, 490], [990, 480], [1090, 540], [1130, 540], [990, 550]]) door(x, y);
        if (k.lit) for (const x of [380, 700, 940]) k.glow(p.glow, x, 600, 170, 0.35);
        // Terraces, round rooms sunk in the floor, and ladders.
        for (const [y, color] of [[600, w], [668, k.dark(p.b, 0.14)], [736, k.dark(p.b, 0.32)]]) { k.land(color, rough(k, [[-10, y + 20], [260, y], [640, y + 8], [1000, y - 4], [1290, y + 22]], 3, 50)); for (let i = 0; i < 90; i++) k.rect(k.alpha(p.ink, 0.12), k.rnd(0, 1270), y + k.rnd(24, 64), k.rnd(16, 30), 4); }
        for (const [x, y, r] of [[330, 648, 62], [560, 700, 74], [860, 650, 66], [1060, 716, 76]]) { k.disc(l, x, y, r, r * 0.33); k.disc(p.ink, x, y + 2, r * 0.84, r * 0.25); if (k.lit) k.glow(p.glow, x, y, r, 0.6); for (const s of [-9, 9]) k.line(p.pale, 4.5, [x + s, y + 12], [x + s + 22, y - 70]); for (let i = 0; i < 5; i++) k.line(p.pale, 3.5, [x - 9 + i * 5, y - i * 15], [x + 11 + i * 5, y - i * 15]); }
        k.land(p.ink, [[0, 770], [250, 792], [420, 801]], true); k.pine(p.ink, 70, 800, 250); k.pine(p.ink, 170, 806, 170); k.pine(p.ink, 1220, 806, 260);
      } },
    ] },

    wyoming: { name: 'Wyoming', base: 45, scheme: 'square', scenes: [
      { name: 'Cheyenne skyline', sun: [806, 104], draw(k) {
        const { p } = k, x = 680, y = 610, w = k.mix(p.pale, p.a, 0.2), d = k.dark(w, 0.28), hole = k.lit ? p.glow : k.dark(w, 0.6);
        k.land(p.far, rough(k, [[0, 450], [180, 400], [360, 436], [560, 410], [900, 430], [1080, 390], [1280, 430]], 5, 40)); k.city(p.mid, -10, 1290, 480, 560, { base: y, gap: [440, 920] });
        // The capitol and its gold dome.
        k.rect(w, 450, 460, 460, y - 460); k.rect(k.light(w, 0.6), 442, 454, 476, 10); k.rect(d, 830, 464, 80, y - 464); for (let u = 466; u < 900; u += 31) if (u < 590 || u > 760) for (const v of [482, 540]) k.rect(hole, u, v, 15, 34, 2);
        k.rect(k.light(w, 0.3), 592, 440, 176, y - 440); k.poly(k.light(w, 0.5), [580, 442], [680, 396], [780, 442]); k.poly(d, [612, 436], [680, 405], [748, 436]); for (let u = 602; u < 764; u += 25) { k.rect(k.dark(w, 0.45), u + 11, 456, 14, y - 480); k.rect(k.light(w, 0.6), u, 452, 11, y - 470); } k.rect(k.light(w, 0.5), 580, y - 24, 200, 24);
        k.rect(w, 612, 356, 136, 50); k.rect(k.light(w, 0.6), 606, 350, 148, 8); k.rect(w, 626, 262, 108, 92); k.rect(d, 702, 262, 32, 92); for (let u = 632; u < 730; u += 17) { k.rect(hole, u + 4, 280, 8, 54, 4); } k.rect(k.light(w, 0.6), 618, 256, 124, 9);
        k.dome(p.a, x, 258, 56, 88); k.c.save(); k.c.beginPath(); k.c.ellipse(x, 258, 56, 88, 0, Math.PI, 0); k.c.clip(); k.rect(k.dark(p.a, 0.3), x + 18, 160, 50, 100); for (const u of [-36, -14, 10, 34]) k.curve(k.alpha(p.ink, 0.3), 2.5, [x + u, 258], [x + u * 0.85, 210], [x + u * 0.2, 170]); k.c.restore();
        k.rect(w, x - 14, 136, 28, 38); k.rect(hole, x - 6, 144, 12, 24, 5); k.dome(p.a, x, 138, 17, 22); k.rect(p.a, x - 1.5, 92, 3, 28); if (k.lit) k.glow(p.glow, x, 210, 130, 0.35);
        // The railway station's clock tower.
        k.rect(p.b, 180, 500, 250, y - 480); k.poly(k.dark(p.b, 0.4), [166, 504], [200, 462], [410, 462], [444, 504]); for (let u = 196; u < 420; u += 46) k.rect(hole, u, 534, 28, 60, 14); k.rect(p.b, 260, 360, 66, 260); k.rect(k.dark(p.b, 0.3), 304, 360, 22, 260); k.poly(k.dark(p.b, 0.4), [250, 364], [293, 306], [336, 364]); k.disc(p.pale, 288, 398, 17); k.line(p.ink, 3, [288, 398], [288, 386]); k.line(p.ink, 3, [288, 398], [297, 401]);
        for (let i = 0; i < 34; i++) { const u = i * 39; k.disc(i % 2 ? p.near : k.dark(p.near, 0.25), u, k.rnd(610, 622), 28, k.rnd(18, 32)); } k.land(p.near, [[0, 620], [1280, 620]]);
        // A steam train passing.
        k.rect(k.dark(p.near, 0.45), 0, 728, 1280, 22); for (let u = 0; u < 1280; u += 26) k.rect(p.ink, u, 736, 16, 9); k.rect(p.pale, 0, 730, 1280, 4);
        for (const [u, color] of [[-60, p.c], [150, p.a], [360, p.b]]) { k.rect(color, u, 652, 196, 62, 6); k.rect(k.dark(color, 0.4), u - 4, 642, 204, 14, 5); for (let v = u + 16; v < u + 180; v += 29) k.rect(k.lit ? p.glow : p.pale, v, 664, 18, 22, 3); k.rect(p.ink, u + 196, 704, 14, 6); for (const v of [26, 54, 142, 170]) { k.disc(p.ink, u + v, 718, 12); k.disc(p.far, u + v, 718, 5); } }
        const e = k.mix(p.ink, p.near, 0.2); k.rect(e, 570, 664, 100, 50, 4); k.poly(e, [684, 714], [684, 640], [676, 632], [764, 632], [758, 640], [758, 714]); k.rect(hole, 700, 646, 40, 26, 3); k.rect(e, 750, 658, 196, 44, 20); k.rect(p.a, 800, 658, 6, 44); k.rect(p.a, 870, 658, 6, 44); k.poly(e, [902, 660], [898, 620], [890, 612], [934, 612], [926, 620], [922, 660]); k.dome(p.a, 840, 660, 15, 22); k.poly(p.b, [944, 700], [994, 730], [940, 730]); k.rect(p.b, 752, 700, 196, 8); k.disc(p.glow, 948, 672, 8); if (k.lit) k.glow(p.glow, 956, 672, 90, 0.7);
        for (const [u, r] of [[594, 13], [646, 13], [716, 23], [770, 23], [824, 23], [880, 14], [920, 14]]) { k.disc(p.ink, u, 730 - r, r); k.ring(p.b, 3, u, 730 - r, r - 4); } k.line(p.pale, 5, [716, 712], [824, 712]);
        for (let i = 0; i < 9; i++) k.disc(k.alpha(p.pale, 0.42 - i * 0.03), 908 - i * 34, 596 - i * 5 + k.rnd(-6, 6), 20 + i * 5, 13 + i * 3);
        grass(k, [k.light(p.near, 0.2), p.ink], 768, 812, 150, 30);
      } },
      { name: 'Devils Tower', sun: [836, 104], draw(k) {
        const { p } = k, top = [[588, 104], [612, 90], [668, 84], [736, 88], [768, 102]];
        k.land(p.far, [[0, 480], [260, 440], [560, 470], [940, 430], [1280, 466]], true);
        const side = [[430, 610], [496, 500], [540, 390], [566, 260], [580, 140], ...top, [780, 140], [796, 260], [826, 390], [880, 500], [960, 610]];
        k.poly(p.a, ...side);
        // Stone columns, fanning out toward the foot.
        within(k, side, () => {
          const edge = (t, v) => { const q = (v - 90) / 520, a = 584 - 150 * Math.max(0, q) ** 2.3 - 18 * q, b = 776 + 180 * Math.max(0, q) ** 2.3 + 18 * q; return a + (b - a) * t; };
          for (let i = 0; i < 24; i++) { const t = i / 24, n = (i + k.rnd(0.35, 0.6)) / 24, pts = [70, 180, 290, 390, 480, 620]; k.poly(k.dark(p.a, 0.16 + t * 0.34), ...pts.map(v => [edge(t, v), v]), ...pts.slice().reverse().map(v => [edge(n, v), v])); if (t > 0.55) k.poly(k.alpha(p.ink, 0.22), ...pts.map(v => [edge(t, v), v]), ...pts.slice().reverse().map(v => [edge((i + 1.05) / 24, v), v])); }
          for (let i = 0; i < 26; i++) { const v = k.rnd(150, 470), u = edge(k.rnd(0, 0.95), v); k.rect(k.alpha(p.ink, 0.3), u, v, 14, 3); }
          k.poly(k.light(p.a, 0.4), [580, 116], [588, 104], [612, 90], [668, 84], [736, 88], [768, 102], [778, 114], [736, 100], [668, 96], [612, 102]);
        });
        const foot = rough(k, [[250, 650], [420, 580], [520, 486], [600, 462], [690, 476], [780, 458], [860, 492], [960, 580], [1130, 650]], 8); k.poly(k.mix(p.b, p.mid, 0.35), ...foot);
        within(k, foot, () => { for (let i = 0; i < 90; i++) { const x = k.rnd(440, 960), v = k.rnd(480, 610), r = k.rnd(6, 17); k.poly([k.dark(p.b, 0.3), k.light(p.b, 0.12)][i % 2], [x - r, v + r * 0.6], [x - r * 0.4, v - r * 0.6], [x + r * 0.6, v - r * 0.5], [x + r, v + r * 0.6]); } });
        k.pines(k.mix(p.mid, p.near, 0.5), 150, 1230, 630, 40, 84, 24); k.land(p.mid, [[0, 600], [240, 588], [600, 624], [1000, 600], [1280, 576]], true);
        k.pines(p.near, -10, 1290, 652, 50, 100, 34); k.land(k.mix(p.near, p.b, 0.4), [[0, 650], [400, 636], [800, 660], [1280, 634]], true);
        grass(k, [p.near, k.mix(p.near, p.a, 0.5)], 670, 806, 200, 26);
        // Prairie dogs keeping watch.
        const fur = k.mix(p.a, p.near, 0.2);
        for (const [x, y, s, f] of [[300, 742, 1.5], [430, 722, 1], [940, 740, 1.4, true], [1050, 716, 0.9]]) at(k, x, y, s, () => { k.disc(k.mix(p.near, p.pale, 0.35), 0, 4, 44, 12); k.disc(p.ink, 0, 2, 17, 5); k.blob(fur, [-13, 2], [-17, -18], [-8, -40], [-9, -56], [2, -64], [14, -58], [18, -50], [8, -44], [12, -20], [12, 2], [-13, 2]); k.disc(k.light(fur, 0.4), 4, -20, 6, 14); k.disc(p.ink, 7, -55, 2.2); k.disc(k.dark(fur, 0.3), -5, -60, 3.5); k.line(k.dark(fur, 0.3), 3.5, [2, -36], [13, -32]); }, f);
        k.land(p.ink, [[0, 780], [300, 792], [560, 801]], true); k.pine(p.ink, 60, 800, 330); k.pine(p.ink, 160, 806, 220); k.pine(p.ink, 1200, 806, 300);
      } },
      { name: 'Grand Teton and Mormon Row', sun: [822, 104], draw(k) {
        const { p } = k, y = 560;
        // Peaks go straight up from the flat valley, each with ragged snow.
        const mount = (x, t, a, b, color, snow = 0.5) => {
          const q = rough(k, [[x - a, y], [x - a * 0.52, t + (y - t) * 0.56], [x - a * 0.2, t + (y - t) * 0.26], [x - 8, t + 14], [x, t], [x + 12, t + 18], [x + b * 0.2, t + (y - t) * 0.22], [x + b * 0.45, t + (y - t) * 0.5], [x + b, y]], 5, 30);
          k.poly(color, ...q);
          within(k, q, () => { const h = y - t; k.poly(p.pale, [x - a, t - 10], [x + b, t - 10], [x + b * 0.4, t + h * snow * 0.9], [x + b * 0.22, t + h * snow * 0.6], [x + b * 0.12, t + h * snow * 1.15], [x, t + h * snow * 0.62], [x - a * 0.12, t + h * snow * 1.3], [x - a * 0.22, t + h * snow * 0.76], [x - a * 0.38, t + h * snow * 1.15], [x - a * 0.5, t + h * snow * 0.9]); for (let i = 0; i < 5; i++) { const u = x + k.rnd(-a * 0.6, b * 0.5); k.poly(k.alpha(p.pale, 0.85), [u, t + h * 0.56], [u + 9, t + h * 0.58], [u + k.rnd(-26, 26), t + h * k.rnd(0.7, 0.86)]); } k.poly(k.alpha(p.ink, 0.36), [x + 2, t], [x + b, t], [x + b, y], [x + b * 0.2, y], [x + b * 0.02, t + h * 0.62], [x + b * 0.16, t + h * 0.4]); });
        };
        mount(110, 380, 190, 180, p.far, 0.4); mount(300, 330, 200, 190, p.far, 0.45); mount(1180, 290, 210, 180, p.far); mount(1010, 230, 190, 180, p.far); mount(480, 306, 170, 150, p.far); mount(850, 200, 160, 170, p.far, 0.55); mount(590, 236, 140, 150, p.far, 0.5); mount(706, 78, 190, 190, k.mix(p.far, p.mid, 0.4), 0.55);
        k.pines(p.mid, -10, 1290, y + 8, 26, 50, 16); k.land(k.mix(p.near, p.a, 0.45), [[0, y], [1280, y]]);
        for (let i = 0; i < 12; i++) k.disc(i % 2 ? p.a : k.dark(p.a, 0.2), 960 + i * 28, 556 - k.rnd(0, 14), 26, 32);
        k.land(k.mix(p.near, p.a, 0.25), [[0, 640], [400, 620], [900, 640], [1280, 616]], true);
        // The old barn: a steep middle and two low sides.
        k.poly(k.dark(p.a, 0.3), [250, 694], [250, 590], [330, 562], [330, 694]); k.poly(k.dark(p.a, 0.3), [510, 694], [510, 562], [590, 590], [590, 694]);
        k.poly(p.a, [326, 694], [326, 512], [420, 412], [514, 512], [514, 694]); for (let x = 262; x < 590; x += 15) k.rect(k.alpha(p.ink, 0.17), x, x < 326 || x > 514 ? 596 : 520, 3, 180);
        k.line(p.pale, 9, [312, 526], [420, 408], [528, 526]); k.line(p.pale, 8, [238, 596], [326, 564]); k.line(p.pale, 8, [514, 564], [602, 596]); k.rect(k.lit ? p.glow : p.ink, 402, 484, 36, 40); k.rect(p.ink, 384, 584, 72, 110); k.line(k.light(p.a, 0.3), 5, [384, 584], [456, 584], [456, 694], [384, 694], [384, 584], [456, 694]); if (k.lit) k.glow(p.glow, 420, 504, 60, 0.6);
        k.land(p.near, [[0, 690], [300, 700], [700, 686], [1280, 706]], true); grass(k, [k.light(p.near, 0.2), p.ink, k.mix(p.near, p.a, 0.5)], 706, 812, 280, 34);
        // A log fence.
        for (let x = 640; x < 1300; x += 108) { k.line(p.ink, 9, [x - 16, 756], [x + 12, 664]); k.line(p.ink, 9, [x + 18, 756], [x - 10, 664]); } for (const v of [684, 710, 734]) k.line(k.mix(p.ink, p.far, 0.35), 8, [630, v], [1300, v + 6]);
      } },
    ] },

    montana: { name: 'Montana', base: 275, scheme: 'analogous', scenes: [
      { name: 'Billings skyline', sun: [806, 100], draw(k) {
        const { p } = k, y = 640;
        k.land(p.far, rough(k, [[0, 400], [160, 372], [340, 396], [560, 380], [900, 390], [1080, 362], [1280, 384]], 4, 40));
        // The Rimrocks: a long sandstone cliff above town.
        const rim = rough(k, [[-20, 580], [-20, 400], [120, 404], [150, 420], [330, 416], [356, 398], [560, 404], [850, 400], [880, 388], [1090, 392], [1110, 408], [1300, 396], [1300, 580]], 3, 30); strata(k, rim, [k.mix(p.a, p.far, 0.2), k.mix(p.a, p.mid, 0.5), k.mix(p.a, p.far, 0.45), k.mix(p.a, p.mid, 0.35)], 14, 34); within(k, rim, () => { for (let x = 0; x < 1280; x += k.rnd(18, 50)) k.poly(k.alpha(p.ink, 0.25), [x, 380], [x + k.rnd(5, 12), 380], [x + 4, 500]); });
        k.land(p.mid, [[0, 510], [200, 494], [500, 514], [900, 496], [1280, 508]], true);
        k.city(k.mix(p.mid, p.near, 0.5), -10, 1290, 520, 590, { base: y, gap: [540, 860] });
        // The tall brick hotel with ribbed sides, and the bank with its glass corner.
        k.building(p.b, 616, 140, 112, y, 0); k.rect(k.light(p.b, 0.4), 610, 134, 124, 12); k.rect(k.dark(p.b, 0.2), 636, 108, 66, 28); k.rect(p.pale, 668, 70, 3, 40); for (let x = 626; x < 722; x += 19) { k.rect(k.dark(p.b, 0.4), x, 160, 9, y - 200); if (k.lit) for (let v = 166; v < y - 46; v += 16) if (k.rnd() < 0.55) k.rect(p.glow, x + 1.5, v, 6, 9); } k.rect(k.light(p.b, 0.4), 604, y - 44, 136, 10);
        k.building(p.a, 766, 262, 110, y, 0.4); k.poly(k.light(p.a, 0.5), [766, y], [766, 300], [804, 262], [804, y]); for (let v = 290; v < y; v += 22) k.rect(k.alpha(p.ink, 0.25), 766, v, 110, 6);
        k.building(p.c, 500, 380, 92, y, 0.4); k.building(p.c, 906, 400, 92, y, 0.4); k.building(p.near, 1040, 470, 90, y); k.building(p.near, 380, 470, 84, y);
        for (let i = 0; i < 48; i++) k.disc([p.near, k.dark(p.near, 0.3), k.mix(p.near, p.a, 0.35)][i % 3], i * 28, k.rnd(628, 650), k.rnd(24, 38), k.rnd(20, 44));
        // The Yellowstone River, a gravel bar and mule deer.
        k.water(660); k.land(k.mix(p.near, p.pale, 0.25), [[0, 700], [220, 706], [460, 740], [620, 790], [660, 801]], true); k.land(p.near, [[0, 726], [200, 740], [400, 774], [520, 801]], true);
        for (let i = 0; i < 34; i++) k.disc(i % 2 ? k.mix(p.near, p.pale, 0.5) : k.dark(p.near, 0.2), k.rnd(60, 520), k.rnd(728, 770), k.rnd(6, 16), k.rnd(3, 8));
        for (const [x, v, s, f] of [[250, 740, 1.35], [380, 766, 1.05, true]]) at(k, x, v, s, () => { for (const u of [-26, -18, 14, 22]) k.rect(p.ink, u, -38, 4, 40); k.blob(p.ink, [-32, -42], [-34, -60], [-8, -62], [16, -64], [28, -88], [34, -102], [48, -98], [60, -88], [46, -84], [40, -70], [30, -44], [8, -36], [-20, -36], [-32, -42]); for (const q of [-1, 1]) { k.curve(p.ink, 3.5, [38, -100], [38 + q * 13, -112], [38 + q * 12, -134]); k.line(p.ink, 3, [38 + q * 12, -116], [38 + q * 22, -130]); } k.disc(p.pale, -31, -52, 4, 7); }, f);
        k.tree(k.mix(p.near, p.a, 0.5), 60, 770, 250);
      } },
      { name: 'Glacier National Park', sun: [810, 110], draw(k) {
        const { p } = k, y = 590;
        const horn = (x, t, a, b, color) => { const q = rough(k, [[x - a, y], [x - a * 0.6, t + (y - t) * 0.6], [x - a * 0.24, t + (y - t) * 0.24], [x, t], [x + b * 0.16, t + (y - t) * 0.12], [x + b * 0.36, t + (y - t) * 0.48], [x + b, y]], 5, 26); strata(k, q, [color, k.dark(color, 0.12), color, k.light(color, 0.14)], 14, 30, 26); within(k, q, () => { for (let i = 0; i < 13; i++) { const v = t + 14 + i * 21, w = 14 + i * 8, u = x + k.rnd(-w, w * 0.5), l = k.rnd(12, 24 + i * 4); k.poly(p.pale, [u - l, v - 4], [u + l, v + 2], [u + l * 0.4, v + 11], [u - l * 0.6, v + 5]); } k.poly(p.pale, [x - 40, t], [x + 40, t], [x + b * 0.2, t + 62], [x + 8, t + 44], [x - 8, t + 74], [x - 22, t + 48], [x - 50, t + 70]); k.poly(k.alpha(p.ink, 0.36), [x + 3, t], [x + b, t], [x + b, y], [x + b * 0.1, y], [x + b * 0.22, t + (y - t) * 0.5], [x + 14, t + (y - t) * 0.25]); }); };
        const range = () => {
          horn(210, 330, 230, 210, p.far); horn(440, 306, 180, 170, p.far); horn(1190, 210, 230, 200, p.far); horn(900, 236, 180, 180, p.far); horn(694, 92, 210, 220, k.mix(p.a, p.far, 0.35)); horn(1050, 300, 190, 180, p.mid);
          k.poly(p.mid, ...rough(k, [[-20, y], [-20, 400], [120, 420], [290, 500], [470, y]], 6)); k.poly(p.mid, ...rough(k, [[850, y], [1010, 520], [1150, 440], [1300, 400], [1300, y]], 6)); k.pines(p.near, -10, 1290, y + 2, 26, 56, 18);
        };
        range(); k.water(y - 2); k.reflect(y - 2, range, 0.35);
        // Wild Goose Island.
        k.reflect(662, () => k.pines(p.ink, 610, 770, 662, 50, 96, 22), 0.4); k.disc(k.mix(p.near, p.a, 0.3), 690, 662, 116, 13); k.disc(p.ink, 690, 668, 112, 9); k.pines(k.dark(p.near, 0.4), 604, 780, 660, 46, 92, 18); k.rect(k.alpha(p.pale, 0.5), 560, 676, 260, 2.5);
        // A mountain goat on a ledge.
        const ledge = rough(k, [[-20, 810], [-20, 690], [90, 700], [150, 676], [400, 684], [440, 720], [520, 744], [570, 810]], 4, 30); k.poly(p.near, ...ledge); within(k, ledge, () => { for (let i = 0; i < 9; i++) k.poly(k.alpha(p.ink, 0.35), [i * 66, 690], [i * 66 + 34, 730], [i * 66 + 20, 810], [i * 66 - 24, 810]); }); k.line(k.light(p.near, 0.35), 7, [150, 678], [270, 681], [400, 686]);
        at(k, 280, 684, 1.75, () => { for (const [u, s] of [[-30, 1], [-18, 0], [14, 1], [26, 0]]) { k.poly(s ? k.dark(p.pale, 0.25) : p.pale, [u - 6, -34], [u + 7, -34], [u + 3, 0], [u - 3, 0]); k.rect(p.ink, u - 4, -4, 8, 5); } k.blob(p.pale, [-38, -36], [-42, -58], [-26, -68], [4, -72], [22, -80], [34, -90], [48, -88], [62, -70], [58, -62], [50, -62], [48, -46], [42, -60], [36, -40], [24, -22], [6, -28], [-20, -24], [-38, -36]); k.blob(k.dark(p.pale, 0.22), [-38, -36], [-20, -40], [6, -42], [30, -40], [24, -22], [6, -28], [-20, -24], [-38, -36]); for (const u of [0, 6]) k.curve(p.ink, 3, [36 + u, -86], [36 + u, -100], [28 + u, -108]); k.disc(p.ink, 49, -76, 2.2); k.disc(p.ink, 60, -67, 3); });
        k.pine(p.ink, 1200, 810, 330); k.pine(p.ink, 1110, 812, 220); k.pine(p.ink, 1264, 812, 240); for (let i = 0; i < 24; i++) { const x = k.rnd(900, 1280), v = k.rnd(690, 780); k.curve(p.ink, 4, [x, 804], [x + 3, v + 30], [x + 5, v + 10]); k.blob(p.pale, [x - 5, v + 14], [x - 5, v], [x + 5, v - 24], [x + 15, v], [x + 15, v + 14], [x - 5, v + 14]); }
      } },
      { name: 'Fly fishing under the Big Sky', sun: false, draw(k) {
        const { p } = k, y = 560;
        for (const [x, t, h] of [[120, 400, 200], [330, 366, 230], [1010, 330, 240], [1210, 370, 200]]) k.peak(p.far, x, t, h, y, 0.32);
        k.land(p.mid, [[0, 490], [220, 450], [470, 500], [760, 470], [1040, 494], [1280, 446]], true); k.pines(k.mix(p.mid, p.near, 0.6), -10, 1290, y, 40, 90, 22); k.land(k.mix(p.near, p.a, 0.4), [[0, y - 8], [1280, y - 8]]);
        for (let i = 0; i < 16; i++) k.disc(i % 2 ? p.a : k.dark(p.a, 0.22), i < 8 ? i * 34 : 960 + (i - 8) * 44, 550 - k.rnd(0, 20), 30, 40);
        k.water(576); for (let i = 0; i < 15; i++) { const x = k.rnd(0, 1280), v = k.rnd(600, 720), r = k.rnd(18, 44); k.disc(k.dark(p.near, 0.2), x, v, r, r * 0.4); k.disc(k.light(p.near, 0.25), x - 3, v - r * 0.12, r * 0.8, r * 0.24); k.rect(k.alpha(p.pale, 0.55), x - r * 1.3, v + r * 0.3, r * 3, 3, 2); }
        // The angler, knee deep, with the line curling overhead.
        k.curve(p.pale, 4, [806, 86], [700, 40], [560, 60], [548, 116], [620, 134], [760, 120], [900, 150], [1060, 220], [1160, 330]); k.disc(p.b, 1162, 334, 7);
        const w = k.dark(p.b, 0.35), s = p.a, g = k.dark(p.a, 0.3);
        k.poly(w, [612, 690], [618, 520], [624, 440], [712, 440], [716, 520], [738, 690], [686, 690], [668, 540], [660, 690]); k.poly(k.dark(w, 0.35), [690, 440], [712, 440], [716, 520], [738, 690], [710, 690], [690, 540]);
        k.blob(s, [622, 460], [616, 360], [624, 300], [650, 280], [690, 280], [714, 300], [720, 370], [714, 460], [622, 460]); k.blob(p.b, [624, 440], [622, 360], [634, 300], [660, 290], [656, 440], [624, 440]); k.blob(k.dark(p.b, 0.2), [684, 440], [684, 290], [704, 296], [718, 360], [714, 440], [684, 440]); k.rect(p.ink, 620, 440, 96, 10);
        k.curve(g, 26, [632, 312], [606, 372], [650, 408]); k.curve(s, 27, [702, 310], [752, 290], [764, 236]); k.disc(k.light(p.a, 0.45), 766, 226, 13); k.disc(k.light(p.a, 0.45), 656, 410, 12);
        k.rect(k.light(p.a, 0.4), 656, 262, 28, 28); k.disc(k.light(p.a, 0.45), 672, 240, 25, 29); k.blob(p.b, [622, 236], [650, 222], [700, 220], [730, 236], [700, 240], [650, 240], [622, 236]); k.blob(p.b, [644, 232], [648, 194], [672, 200], [698, 194], [704, 232], [644, 232]); k.rect(k.dark(p.b, 0.5), 647, 219, 56, 7);
        k.line(p.pale, 6, [758, 258], [768, 214]); k.curve(p.pale, 4, [768, 214], [786, 150], [806, 86]); k.disc(p.ink, 761, 248, 8);
        for (const [x, r] of [[636, 46], [714, 50]]) { k.ring(k.alpha(p.pale, 0.7), 3, x, 690, r, 8); k.disc(k.alpha(p.pale, 0.35), x, 690, r * 0.7, 5); }
        k.reflect(692, () => k.poly(w, [612, 692], [624, 600], [716, 600], [738, 692]), 0.4);
        // A trout jumping, and the near bank.
        at(k, 960, 690, 1.15, () => { k.blob(k.light(p.a, 0.2), [-60, 6], [-40, -34], [0, -56], [40, -44], [58, -14], [30, -26], [0, -30], [-34, -8], [-60, 6]); k.poly(p.a, [-54, 0], [-84, 0], [-70, 14], [-66, 32], [-46, 6]); k.poly(k.dark(p.a, 0.3), [-10, -50], [4, -70], [18, -52]); k.curve(p.b, 5, [-42, -10], [0, -42], [46, -30]); k.disc(p.ink, 46, -30, 3); for (let i = 0; i < 9; i++) k.disc(p.pale, k.rnd(-90, 70), k.rnd(4, 40), k.rnd(2, 5)); k.ring(k.alpha(p.pale, 0.6), 3, -20, 46, 80, 11); });
        k.land(p.ink, [[0, 730], [170, 742], [360, 780], [470, 801]], true); grass(k, [p.ink, k.dark(p.near, 0.3)], 770, 830, 90, 80); k.pine(p.ink, 80, 750, 330); k.pine(p.ink, 190, 768, 220); k.pine(p.ink, 6, 760, 240);
      } },
    ] },
  });
}
