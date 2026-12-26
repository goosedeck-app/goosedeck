// Western and northern Canada: British Columbia, the prairies, Yukon and the Northwest Territories.
(() => {
  // A closed, rounded shape. The points pull the outline toward them; repeat a point to make a corner.
  const form = (k, color, ...pts) => {
    const { c } = k, n = pts.length, mid = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
    c.fillStyle = color; c.beginPath(); c.moveTo(...mid(0));
    for (let i = 1; i <= n; i++) c.quadraticCurveTo(...pts[i % n], ...mid(i));
    c.closePath(); c.fill();
  };
  // Draws only inside a polygon.
  const inside = (k, pts, draw) => { const { c } = k; c.save(); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip(); draw(); c.restore(); };
  // A hanging cable from one point to another, with hangers down to the deck.
  const cable = (k, color, width, [x0, y0], [x1, y1], sag, deck, step = 22) => {
    const y = t => y0 + (y1 - y0) * t + sag * 4 * t * (1 - t), n = Math.max(2, Math.round(Math.abs(x1 - x0) / step));
    const pts = Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y(i / n)]);
    if (deck) for (const [x, v] of pts) if (v < deck(x)) k.line(k.alpha(color, 0.6), 1.5, [x, v], [x, deck(x)]);
    k.line(color, width, ...pts);
  };
  // A curtain of northern lights along a wave. It stays faint behind the clock.
  const aurora = (k, color, x0, x1, y, tall, sway, turn = 0) => {
    for (let x = x0; x < x1; x += 7) {
      const foot = y + Math.sin(x / 120 + turn) * sway + Math.sin(x / 47 + turn) * sway * 0.3, high = tall * (0.75 + 0.25 * Math.sin(x / 31 + turn) + k.rnd(-0.08, 0.08));
      const a = (k.lit ? 0.62 : 0.4) * Math.min(1, Math.max(0.12, (x - 430) / 150)) * Math.min(1, (x1 - x) / 120), g = k.c.createLinearGradient(0, foot - high, 0, foot + 14);
      g.addColorStop(0, k.alpha(color, 0)); g.addColorStop(0.8, k.alpha(color, a.toFixed(3))); g.addColorStop(1, k.alpha(color, 0));
      k.c.fillStyle = g; k.c.fillRect(x, foot - high, 7.5, high + 14);
    }
  };

  art.add('canada', {
    britishcolumbia: { name: 'British Columbia', base: 190, scheme: 'complementary', scenes: [
      { name: 'Vancouver skyline', sun: [590, 110], draw(k) {
        const { p } = k, x = 700;
        for (const [u, top, half] of [[60, 380, 210], [250, 345, 200], [440, 330, 190], [900, 270, 260], [1130, 220, 280]]) k.peak(p.far, u, top, half, 640, 0.34);
        k.city(p.mid, -10, 1290, 430, 590, { gap: [x - 60, x + 60] });
        k.city(p.near, 770, 1290, 300, 520); k.city(p.near, -10, 340, 470, 610);
        k.building(p.c, 800, 170, 66); k.poly(p.c, [800, 171], [866, 130], [866, 171]); // Shangri-La
        // Harbour Centre: ribbed block, stalk, saucer, mast.
        k.rect(p.a, x - 46, 270, 92, 440); k.rect(k.dark(p.a, 0.3), x + 18, 270, 28, 440);
        for (let u = x - 36; u < x + 42; u += 12) k.rect(k.dark(p.a, 0.42), u, 284, 5, 420);
        k.rect(k.dark(p.a, 0.2), x - 17, 222, 34, 50);
        k.poly(p.pale, [x - 66, 196], [x + 66, 196], [x + 30, 232], [x - 30, 232]); k.rect(p.b, x - 66, 186, 132, 12, 5); k.poly(p.a, [x - 48, 187], [x - 24, 166], [x + 24, 166], [x + 48, 187]);
        k.poly(p.pale, [x - 9, 168], [x - 2, 44], [x + 2, 44], [x + 9, 168]);
        if (k.lit) { k.glow(p.glow, x, 200, 100, 0.45); for (let u = x - 54; u < x + 56; u += 11) k.rect(p.glow, u, 201, 6, 5); }
        k.water(706);
        // Canada Place: a long white pier with five sails.
        for (let i = 0; i < 5; i++) {
          const u = 330 + i * 98, m = u + 52;
          const sail = (color, from, to) => { const { c } = k; c.fillStyle = color; c.beginPath(); c.moveTo(from, 646); c.quadraticCurveTo((from + m) / 2 + (m - from) * 0.22, 590, m, 452); c.quadraticCurveTo((to + m) / 2 - (to - m) * 0.22, 590, to, 646); c.closePath(); c.fill(); };
          sail(p.pale, u - 8, u + 112); sail(k.mix(p.pale, p.mid, 0.38), m, u + 112);
        }
        k.poly(k.light(p.near, 0.3), [270, 646], [856, 646], [840, 680], [290, 680]); k.poly(p.pale, [250, 676], [872, 676], [846, 718], [282, 718]);
        for (let u = 300; u < 836; u += 20) k.rect(k.lit ? p.glow : p.near, u, 655, 12, 13);
        k.reflect(718, () => { for (let i = 0; i < 5; i++) k.poly(p.pale, [322 + i * 98, 690], [382 + i * 98, 560], [440 + i * 98, 690]); }, 0.25);
      } },
      { name: 'Lions Gate Bridge', sun: [900, 100], draw(k) {
        const { p } = k, deck = x => 560 - x * 0.1;
        for (const [u, top, half] of [[90, 370, 260], [330, 350, 240], [560, 325, 230], [1000, 230, 300], [1230, 280, 260]]) k.peak(p.far, u, top, half, 660, 0.3);
        k.land(p.mid, [[0, 560], [200, 530], [420, 556], [700, 540], [1000, 500], [1280, 470]], true);
        k.water(612);
        const main = k.light(p.a, 0.1), side = k.dark(p.a, 0.32);
        // The far tower, small with distance.
        const far = k.mix(p.a, p.far, 0.35);
        for (const u of [205, 238]) k.poly(far, [u - 6, 640], [u - 4, 345], [u + 4, 345], [u + 6, 640]);
        for (const v of [350, 420, 490, 580]) k.rect(far, 203, v, 38, 7);
        k.rect(k.light(p.near, 0.2), 190, 632, 63, 15, 4);
        cable(k, far, 3, [0, 480], [205, 346], 14, deck); cable(k, side, 4, [238, 346], [742, 74], 150, null); cable(k, side, 4, [742, 74], [1290, 400], 45, null);
        k.poly(side, [0, deck(0)], [1280, deck(1280)], [1280, deck(1280) + 26], [0, deck(0) + 12]); k.line(p.pale, 3, [0, deck(0)], [1280, deck(1280)]);
        // The near tower.
        for (const [u, color] of [[742, side], [652, main]]) { k.poly(color, [u - 17, 690], [u - 10, 66], [u + 10, 66], [u + 17, 690]); k.poly(k.dark(color, 0.3), [u + 5, 690], [u + 3, 66], [u + 10, 66], [u + 17, 690]); k.rect(p.pale, u - 14, 58, 28, 10); k.poly(color, [u - 8, 58], [u, 34], [u + 8, 58]); }
        for (const v of [88, 190, 300]) { k.rect(main, 655, v, 86, 20); k.poly(main, [662, v + 19], [684, v + 19], [662, v + 44]); k.poly(main, [732, v + 19], [710, v + 19], [732, v + 44]); }
        for (const [v, h] of [[410, 60], [520, 130]]) { k.line(main, 7, [664, v], [732, v + h]); k.line(main, 7, [732, v], [664, v + h]); }
        k.poly(main, [0, deck(0)], [1280, deck(1280)], [1280, deck(1280) + 24], [0, deck(0) + 11]); k.line(p.pale, 3, [0, deck(0)], [1280, deck(1280)]);
        cable(k, main, 6, [220, 346], [652, 70], 150, deck); cable(k, main, 6, [652, 70], [1290, 420], 45, deck);
        if (k.lit) for (let x = 20; x < 1280; x += 42) k.glow(p.glow, x, deck(x) - 8, 15, 0.9);
        k.rect(k.light(p.near, 0.25), 612, 672, 180, 40, 6);
        k.land(p.near, [[860, 800], [930, 640], [1060, 590], [1280, 560]], true); k.pines(p.near, 930, 1290, 650, 120, 210, 34); k.pines(p.ink, 880, 1290, 790, 110, 210, 40);
      } },
      { name: 'Orcas in the Salish Sea', sun: false, draw(k) {
        const { p, rnd } = k;
        k.glow(p.glow, 694, 215, 330, 0.4); k.disc(p.a, 716, 218, 188); k.disc(k.light(p.a, 0.35), 716, 218, 160);
        for (const [u, top, half] of [[90, 400, 230], [330, 420, 220], [1010, 360, 280], [1230, 330, 250]]) k.peak(p.far, u, top, half, 580, 0.25);
        k.land(p.mid, [[0, 500], [160, 470], [330, 520], [470, 556], [760, 560], [900, 520], [1090, 480], [1280, 505]], true); k.pines(p.mid, 0, 330, 516, 40, 70, 20); k.pines(p.mid, 960, 1280, 520, 40, 76, 20);
        k.water(552);
        // The leaping whale: black back, white belly, eye patch and saddle.
        const black = p.ink;
        form(k, black, [858, 268], [842, 212], [784, 158], [712, 134], [690, 134], [664, 84], [630, 40], [630, 40], [634, 92], [628, 146], [588, 184], [560, 250], [520, 268], [496, 306], [496, 306], [544, 304], [572, 306], [596, 348], [604, 352], [604, 352], [606, 306], [592, 274], [628, 238], [690, 244], [768, 294], [830, 304]);
        form(k, p.pale, [854, 280], [820, 272], [770, 258], [700, 224], [650, 222], [606, 246], [600, 256], [636, 238], [690, 244], [766, 292], [832, 303]);
        form(k, p.pale, [768, 196], [790, 194], [818, 214], [822, 226], [800, 224], [776, 212]); form(k, k.mix(black, p.pale, 0.5), [634, 150], [668, 146], [650, 166], [612, 188], [606, 178]);
        k.disc(p.pale, 829, 240, 3);
        form(k, k.mix(black, p.pale, 0.12), [742, 250], [776, 262], [768, 314], [728, 362], [712, 356], [722, 304]);
        for (let i = 0; i < 26; i++) k.disc(k.alpha(p.pale, rnd(0.4, 0.9).toFixed(2)), rnd(500, 640), rnd(350, 545), rnd(2, 6));
        // Where it left the water, and the rest of the family.
        for (let i = 0; i < 9; i++) form(k, k.alpha(p.pale, 0.75), [500 + i * 17, 590], [494 + i * 16 + rnd(-12, 12), 470 + rnd(0, 60) + Math.abs(i - 4) * 10], [518 + i * 17, 590]);
        k.disc(k.alpha(p.pale, 0.8), 570, 590, 120, 13);
        for (const [x, y, s] of [[250, 650, 1.1], [1010, 690, 1.6], [390, 740, 1.7]]) { form(k, black, [x - 95 * s, y], [x - 60 * s, y - 20 * s], [x - 8 * s, y - 26 * s], [x - 8 * s, y - 78 * s], [x - 18 * s, y - 108 * s], [x - 18 * s, y - 108 * s], [x + 16 * s, y - 72 * s], [x + 30 * s, y - 24 * s], [x + 76 * s, y - 12 * s], [x + 96 * s, y]); k.disc(k.alpha(p.pale, 0.5), x, y, 108 * s, 5 * s); }
      } },
    ] },

    alberta: { name: 'Alberta', base: 345, scheme: 'triadic', scenes: [
      { name: 'Calgary skyline', sun: [560, 110], draw(k) {
        const { p, c } = k, x = 634;
        for (let i = 0; i < 9; i++) k.peak(p.far, i * 160 + (i % 2) * 30, 400 + (i * 47) % 70, 150, 640, 0.4);
        k.city(p.mid, -10, 1290, 400, 570, { gap: [x - 40, x + 40] });
        k.city(p.near, 850, 1290, 250, 480); k.city(p.near, -10, 400, 440, 590);
        // The Bow: a curved tower wrapped in big steel triangles.
        const bow = [[716, 712], [716, 168], [740, 150], [790, 142], [836, 156], [836, 712]];
        k.poly(p.c, ...bow); inside(k, bow, () => {
          k.rect(k.dark(p.c, 0.28), 790, 130, 60, 600); k.windows(716, 160, 120, 550, 0.4);
          for (let y = 110; y < 712; y += 92) { k.line(k.light(p.c, 0.6), 4, [716, y], [776, y + 92], [836, y]); k.line(k.light(p.c, 0.6), 4, [716, y + 92], [776, y], [836, y + 92]); }
        });
        // Calgary Tower.
        k.poly(p.pale, [x - 21, 712], [x - 12, 230], [x + 12, 230], [x + 21, 712]); k.poly(k.mix(p.pale, p.near, 0.45), [x + 5, 712], [x + 3, 230], [x + 12, 230], [x + 21, 712]);
        k.poly(p.a, [x - 13, 238], [x - 46, 208], [x + 46, 208], [x + 13, 238]); k.rect(k.lit ? p.glow : p.pale, x - 48, 192, 96, 17, 3); k.rect(p.b, x - 50, 178, 100, 15, 4);
        k.poly(p.b, [x - 40, 179], [x - 25, 158], [x + 25, 158], [x + 40, 179]); k.rect(p.a, x - 22, 142, 44, 17); k.poly(p.b, [x - 16, 143], [x - 7, 120], [x + 7, 120], [x + 16, 143]); k.rect(p.pale, x - 2.5, 46, 5, 76);
        if (k.lit) k.glow(p.glow, x, 195, 95, 0.45);
        // The Saddledome.
        const rim = (y, sag) => Array.from({ length: 21 }, (_, i) => [370 + i * 23, y + sag * (1 - ((i - 10) / 10) ** 2)]);
        k.poly(k.dark(p.a, 0.4), ...rim(540, 82), [798, 724], [402, 724]);
        inside(k, [...rim(540, 82), [798, 724], [402, 724]], () => { for (let i = 0; i < 24; i++) k.line(k.light(p.a, 0.1), 5, [378 + i * 19.3, 530], [405 + i * 17, 730]); });
        k.poly(p.pale, ...rim(536, 28), ...rim(536, 84).reverse()); k.poly(k.mix(p.pale, p.mid, 0.4), ...rim(536, 28), ...rim(536, 50).reverse());
        c.lineJoin = 'round'; k.line(p.b, 9, ...rim(538, 86));
        k.land(p.ink, [[0, 722], [400, 712], [800, 716], [1280, 706]], true); for (let i = 0; i < 26; i++) { const u = i * 52 + k.rnd(-12, 12); k.tree(i % 3 ? k.dark(p.near, 0.2) : k.dark(p.a, 0.45), u, 772, k.rnd(48, 82)); }
        k.land(p.ink, [[0, 768], [1280, 762]]);
      } },
      { name: 'Moraine Lake', sun: [575, 105], draw(k) {
        const { p, rnd } = k, rock = k.light(p.far, 0.12);
        const range = () => {
          for (const [x, top, half, color] of [[60, 350, 180, p.far], [230, 330, 170, p.far], [400, 318, 170, p.far], [1210, 150, 210, p.far], [1040, 90, 220, rock], [545, 300, 150, rock], [870, 130, 190, p.far], [712, 62, 190, rock]]) {
            k.peak(color, x, top, half, 570, 0.3);
            for (let i = 0; i < 4; i++) { const t = 0.42 + i * 0.13; k.line(k.alpha(p.pale, 0.55), 4, [x - half * t * 0.8, top + (570 - top) * t], [x - half * t * 0.25, top + (570 - top) * (t + 0.035)]); }
          }
          for (let i = 0; i < 9; i++) k.poly(k.light(p.mid, 0.15), [i * 150 - 40, 582], [i * 150 + 55, 480 + (i * 37) % 40], [i * 150 + 150, 582]);
        };
        range();
        k.pines(p.near, -10, 1290, 588, 34, 74, 17);
        const lake = k.light(p.water, 0.28); k.water(584, lake); k.reflect(584, range, 0.3);
        // A canoe out on the water.
        form(k, p.b, [470, 652], [470, 652], [500, 676], [640, 676], [670, 652], [670, 652], [630, 662], [510, 662]); for (const x of [530, 604]) { k.rect(p.ink, x - 9, 630, 18, 32, 8); k.disc(p.pale, x, 622, 9); k.line(p.a, 4, [x + 14, 618], [x + 30, 684]); }
        // The rockpile and its trees.
        k.land(p.near, [[760, 800], [850, 720], [960, 676], [1090, 640], [1280, 610]], true);
        for (let i = 0; i < 46; i++) { const x = rnd(820, 1290), y = 772 - (x - 820) * 0.3 + i * 3.2, s = rnd(18, 46); k.poly(k.light(p.near, 0.2), [x - s, y + s * 0.5], [x - s * 0.6, y - s * 0.4], [x + s * 0.3, y - s * 0.6], [x + s, y + s * 0.5]); k.poly(k.dark(p.near, 0.4), [x + s * 0.1, y + s * 0.5], [x + s * 0.3, y - s * 0.6], [x + s, y + s * 0.5]); }
        k.land(p.ink, [[0, 730], [150, 742], [330, 800]], true); for (const [x, h] of [[30, 330], [110, 260], [185, 190], [1215, 250], [1265, 330]]) k.pine(p.ink, x, x < 600 ? 770 : 720, h);
      } },
      { name: 'Drumheller hoodoos', sun: [900, 110], draw(k) {
        const { p, rnd } = k;
        // Striped badlands hills, one layer of rock inside another.
        const hills = (tones, y, rise, turn) => tones.forEach((color, i) => k.land(color, Array.from({ length: 33 }, (_, j) => [j * 40, y + i * 24 - rise * Math.abs(Math.sin(j * 0.52 + turn)) * (1 - i * 0.07)])));
        hills([p.far, k.light(p.far, 0.25), p.far, k.dark(p.far, 0.15), k.light(p.far, 0.15), p.far, k.dark(p.far, 0.2)], 460, 110, 0.4);
        hills([p.mid, k.light(p.mid, 0.3), k.mix(p.mid, p.b, 0.4), p.mid, k.light(p.mid, 0.2), k.mix(p.mid, p.b, 0.4), p.mid], 590, 100, 1.7);
        k.land(k.dark(p.a, 0.4), [[0, 690], [300, 660], [640, 690], [980, 650], [1280, 680]], true);
        const hoodoo = (x, top, w, base, flip = 1) => {
          const h = base - top, at = (s, t) => [x + w * s, top + h * t];
          const side = [[0.38, 0], [0.25, 0.16], [0.31, 0.3], [0.4, 0.45], [0.46, 0.65], [0.68, 0.86], [1.05, 1]], stem = [...side.map(([s, t]) => at(-s, t)), ...side.map(([s, t]) => at(s, t)).reverse()];
          k.poly(p.a, ...stem); inside(k, stem, () => {
            for (const [t, d] of [[0.2, 0.03], [0.36, 0.05], [0.52, 0.025], [0.66, 0.06], [0.82, 0.04]]) k.rect(k.mix(p.a, p.pale, 0.5), x - w * 1.2, top + h * t, w * 2.4, h * d);
            k.poly(k.alpha(p.ink, 0.35), at(0.06, 0), at(0.02, 0.2), at(0.14, 0.45), at(0.12, 0.7), at(0.3, 1), at(1.4, 1), at(1.4, 0));
          });
          const v = 0.62 * w / h, cap = (q, y) => at(q * flip, y * v); // a flat slab of hard rock
          k.poly(p.b, cap(-0.62, 0.02), cap(-0.5, -0.24), cap(-0.12, -0.36), cap(0.34, -0.3), cap(0.74, -0.08), cap(0.66, 0.14), cap(0.2, 0.26), cap(-0.46, 0.22)); k.poly(k.dark(p.b, 0.42), cap(-0.62, 0.02), cap(-0.1, 0.06), cap(0.74, -0.08), cap(0.66, 0.14), cap(0.2, 0.26), cap(-0.46, 0.22)); k.poly(k.light(p.b, 0.35), cap(-0.5, -0.24), cap(-0.12, -0.36), cap(0.34, -0.3), cap(-0.06, -0.2));
        };
        hoodoo(430, 440, 74, 705, -1); hoodoo(1050, 210, 150, 705, -1); hoodoo(556, 318, 104, 718); hoodoo(710, 96, 172, 738); hoodoo(868, 400, 84, 722, -1); hoodoo(180, 390, 128, 735); hoodoo(1215, 450, 96, 730);
        k.land(k.dark(p.near, 0.2), [[0, 735], [260, 712], [640, 740], [1000, 716], [1280, 736]], true);
        for (let i = 0; i < 30; i++) { const x = rnd(0, 1280), y = rnd(745, 800); for (const d of [-9, -4, 0, 5, 10]) k.line(k.mix(p.near, p.a, 0.45), 2.5, [x, y], [x + d, y - rnd(14, 26)]); }
      } },
    ] },

    saskatchewan: { name: 'Saskatchewan', base: 54, scheme: 'split', scenes: [
      { name: 'Saskatoon skyline', sun: [560, 100], draw(k) {
        const { p, c } = k, x = 700, wall = p.a, roof = p.c;
        k.city(p.far, -10, 1290, 400, 540, { base: 640 }); k.city(p.mid, 870, 1290, 340, 510, { base: 640 }); k.city(p.mid, -10, 480, 420, 540, { base: 640 });
        // The Bessborough: a castle of a hotel with steep copper roofs.
        const block = (u, w, top, peak, base = 640) => { k.building(wall, u, top, w, base, 0.45); k.poly(roof, [u - 5, top + 2], [u + w * 0.2, peak], [u + w * 0.8, peak], [u + w + 5, top + 2]); k.poly(k.dark(roof, 0.3), [u + w * 0.66, top + 2], [u + w * 0.62, peak], [u + w * 0.8, peak], [u + w + 5, top + 2]); if (!k.lit) for (let v = top + 14; v < base - 60; v += 20) for (let q = u + 9; q < u + w - 10; q += 16) k.rect(k.dark(wall, 0.45), q, v, 6, 10); };
        const turret = (u, top, r, tip) => { k.rect(wall, u - r, top, r * 2, 300); k.rect(k.dark(wall, 0.25), u + r * 0.3, top, r * 0.7, 300); k.poly(roof, [u - r - 4, top + 1], [u, tip], [u + r + 4, top + 1]); k.line(p.pale, 2, [u, tip], [u, tip - 16]); };
        block(532, 336, 420, 350); block(572, 256, 350, 278); block(x - 62, 124, 232, 122);
        for (const [u, top, r, tip] of [[572, 330, 17, 262], [828, 330, 17, 262], [x - 60, 222, 15, 150], [x + 60, 222, 15, 150]]) turret(u, top, r, tip);
        for (const u of [x - 28, x, x + 28]) { k.rect(wall, u - 8, 194, 16, 38); k.poly(p.pale, [u - 11, 196], [u, 178], [u + 11, 196]); k.rect(k.lit ? p.glow : p.ink, u - 3.5, 202, 7, 18); }
        k.rect(k.dark(wall, 0.2), x - 34, 96, 13, 40); k.line(p.pale, 3, [x, 122], [x, 62]); k.disc(p.pale, x, 62, 4);
        if (k.lit) k.glow(p.glow, x, 240, 170, 0.22);
        k.land(k.dark(p.near, 0.1), [[0, 600], [300, 622], [640, 612], [960, 620], [1280, 590]], true); for (let i = 0; i < 34; i++) k.tree([k.dark(p.b, 0.25), k.dark(p.a, 0.4), p.near][i % 3], i * 40 + k.rnd(-14, 14), 642, k.rnd(44, 76));
        k.water(642);
        // The Broadway Bridge, climbing from one bank to the other.
        const deck = u => 650 - u * 0.05, stone = k.light(p.near, 0.42);
        c.save(); c.beginPath(); c.moveTo(-10, deck(0)); c.lineTo(1290, deck(1290)); c.lineTo(1290, 800); c.lineTo(-10, 800); c.closePath();
        for (let i = 0; i < 5; i++) { const u = 128 + i * 256; c.moveTo(u + 112, 770); c.ellipse(u, 770, 112, 766 - deck(u) - 26, 0, 0, Math.PI, true); c.closePath(); }
        c.clip('evenodd'); k.rect(stone, 0, 560, 1280, 206); for (let i = 0; i < 6; i++) k.rect(k.dark(stone, 0.3), i * 256 + 4, 560, 12, 206); c.restore();
        k.poly(p.pale, [0, deck(0) - 8], [1280, deck(1280) - 8], [1280, deck(1280) + 3], [0, deck(0) + 3]);
        for (let u = 30; u < 1280; u += 64) { k.line(p.pale, 3, [u, deck(u) - 6], [u, deck(u) - 40]); if (k.lit) k.glow(p.glow, u, deck(u) - 42, 22, 0.9); k.disc(k.lit ? p.glow : p.pale, u, deck(u) - 42, 5); }
      } },
      { name: 'Grain elevators', sun: [572, 120], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[0, 560], [400, 548], [800, 556], [1280, 540]], true); k.land(k.mix(p.far, p.a, 0.45), [[0, 584], [500, 574], [1280, 580]], true);
        const elevator = (x, top, w, base, color, cap) => {
          const h = base - top, s = k.dark(color, 0.34), y = t => top + h * t;
          k.poly(k.dark(color, 0.15), [x - w * 1.02, base], [x - w * 1.02, y(0.8)], [x - w * 0.5, y(0.72)], [x - w * 0.5, base]); k.rect(p.ink, x - w * 0.92, y(0.86), w * 0.3, h * 0.14); // the truck shed
          k.poly(color, [x - w / 2, base], [x - w / 2, y(0.31)], [x - w * 0.27, y(0.22)], [x + w * 0.27, y(0.22)], [x + w / 2, y(0.31)], [x + w / 2, base]);
          k.poly(s, [x + w * 0.2, base], [x + w * 0.2, y(0.22)], [x + w * 0.27, y(0.22)], [x + w / 2, y(0.31)], [x + w / 2, base]);
          k.poly(cap, [x - w * 0.56, y(0.325)], [x - w * 0.27, y(0.205)], [x + w * 0.27, y(0.205)], [x + w * 0.56, y(0.325)], [x + w * 0.48, y(0.325)], [x + w * 0.25, y(0.23)], [x - w * 0.25, y(0.23)], [x - w * 0.48, y(0.325)]);
          k.rect(color, x - w * 0.27, y(0.06), w * 0.54, h * 0.17); k.rect(s, x + w * 0.1, y(0.06), w * 0.17, h * 0.17); k.poly(color, [x - w * 0.27, y(0.065)], [x, y(0)], [x + w * 0.27, y(0.065)]);
          k.line(cap, w * 0.05, [x - w * 0.32, y(0.07)], [x, y(-0.005)], [x + w * 0.32, y(0.07)]); k.rect(k.lit ? p.glow : p.ink, x - w * 0.13, y(0.1), w * 0.14, h * 0.045);
          for (let v = 0.38; v < 0.98; v += 0.05) k.rect(k.alpha(p.ink, 0.13), x - w / 2, y(v), w, 2);
        };
        elevator(1130, 300, 110, 640, p.b, p.pale); elevator(990, 210, 140, 652, p.pale, p.b); elevator(300, 372, 92, 640, p.c, p.pale); elevator(716, 66, 184, 668, p.a, p.pale);
        // Hopper cars waiting on the siding.
        for (let i = 0; i < 4; i++) { const x = 20 + i * 142; k.poly(i % 2 ? p.a : p.c, [x, 610], [x + 130, 610], [x + 130, 646], [x + 108, 668], [x + 72, 668], [x + 65, 652], [x + 58, 668], [x + 22, 668], [x, 646]); for (let u = x + 14; u < x + 128; u += 17) k.rect(k.alpha(p.ink, 0.25), u, 612, 3, 34); for (const u of [x + 20, x + 38, x + 92, x + 110]) k.disc(p.ink, u, 672, 8); }
        k.rect(p.near, 0, 664, 1280, 40); k.rect(k.light(p.near, 0.6), 0, 678, 1280, 4); for (let u = 0; u < 1280; u += 22) k.rect(p.ink, u, 682, 12, 5);
        // Ripe wheat up close.
        k.land(k.dark(p.a, 0.28), [[0, 712], [320, 700], [760, 716], [1280, 698]], true);
        for (let i = 0; i < 210; i++) { const x = rnd(-5, 1285), y = rnd(700, 770), lean = rnd(2, 14), color = [p.a, k.light(p.a, 0.35), k.dark(p.a, 0.15)][i % 3]; k.line(color, 2.5, [x, 806], [x + lean, y]); k.c.save(); k.c.translate(x + lean, y - 10); k.c.rotate(0.22); k.disc(color, 0, 0, 5, 17); k.c.restore(); }
      } },
      { name: 'Grasslands bison', sun: false, draw(k) {
        const { p, rnd } = k;
        k.glow(p.glow, 690, 250, 420, 0.5); k.disc(k.mix(p.a, p.pale, 0.35), 694, 200, 160);
        k.land(p.far, [[0, 400], [90, 372], [250, 368], [290, 410], [430, 420], [560, 400], [860, 396], [930, 340], [1130, 334], [1180, 390], [1280, 396]]); k.land(k.dark(p.far, 0.18), [[0, 440], [250, 430], [520, 452], [900, 420], [1280, 446]], true);
        k.land(p.mid, [[0, 540], [240, 500], [470, 440], [640, 424], [830, 430], [1040, 480], [1280, 510]], true);
        // The bull: a high shaggy hump, low heavy head, small hindquarters.
        const hide = k.dark(p.b, 0.42), mane = k.dark(p.b, 0.72);
        for (const [x, y] of [[596, 440], [752, 442]]) k.poly(k.dark(hide, 0.55), [x - 22, 330], [x + 26, 330], [x + 10, y - 8], [x + 12, y], [x - 12, y], [x - 8, y - 40]);
        form(k, hide, [548, 262], [556, 214], [600, 196], [650, 180], [690, 128], [742, 106], [786, 132], [800, 200], [780, 320], [720, 366], [650, 346], [612, 340], [596, 372], [592, 446], [592, 446], [562, 446], [562, 446], [564, 380], [546, 320]);
        k.curve(mane, 6, [552, 232], [532, 270], [540, 330]); k.disc(mane, 540, 338, 7, 14);
        form(k, mane, [668, 176], [694, 124], [744, 100], [790, 124], [820, 178], [848, 226], [846, 282], [828, 318], [806, 322], [796, 372], [782, 372], [768, 334], [742, 372], [736, 450], [736, 450], [704, 450], [704, 450], [704, 380], [682, 330], [664, 250]);
        form(k, k.dark(mane, 0.5), [796, 206], [836, 210], [852, 262], [846, 304], [822, 316], [802, 290]);
        k.curve(p.pale, 9, [800, 204], [780, 190], [784, 160]); k.curve(p.pale, 9, [832, 208], [856, 198], [854, 166]); k.disc(p.pale, 822, 244, 3.5);
        // The herd on the far slope, then tall grass.
        for (const [x, y, s] of [[130, 530, 1], [270, 508, 0.8], [1000, 484, 0.9], [1130, 506, 1.2]]) { form(k, mane, [x - 44 * s, y - 28 * s], [x - 36 * s, y - 46 * s], [x, y - 54 * s], [x + 20 * s, y - 74 * s], [x + 42 * s, y - 58 * s], [x + 62 * s, y - 34 * s], [x + 56 * s, y - 14 * s], [x + 34 * s, y - 18 * s], [x - 20 * s, y - 16 * s]); for (const u of [-34, -22, 16, 28]) k.rect(mane, x + u * s, y - 26 * s, 6 * s, 28 * s); }
        k.land(p.near, [[0, 610], [320, 570], [700, 620], [1000, 590], [1280, 620]], true); k.land(p.ink, [[0, 730], [400, 700], [860, 740], [1280, 706]], true);
        for (let i = 0; i < 260; i++) { const x = rnd(-5, 1285), low = i % 2, y = low ? rnd(735, 800) : rnd(610, 680), h = low ? rnd(50, 105) : rnd(24, 48); k.curve(low ? k.mix(p.near, p.a, rnd(0.2, 0.75)) : k.mix(p.near, p.a, 0.25), low ? 3 : 2, [x, y], [x + 3, y - h * 0.6], [x + rnd(6, 24), y - h]); }
      } },
    ] },

    manitoba: { name: 'Manitoba', base: 268, scheme: 'complementary', scenes: [
      { name: 'Winnipeg skyline', sun: [690, 90], draw(k) {
        const { p, c } = k, mast = [598, 96];
        k.city(p.far, -10, 1290, 430, 560, { base: 650 }); k.city(p.mid, -10, 500, 380, 560, { base: 650 }); k.city(p.mid, 1080, 1290, 400, 560, { base: 650 });
        // The Museum for Human Rights: stone roots, a cloud of glass, and the Tower of Hope.
        const glass = k.light(p.a, 0.25), shade = k.dark(p.a, 0.22), t = 800;
        k.poly(k.dark(p.near, 0.1), [640, 660], [700, 560], [1090, 540], [1190, 660]);
        k.poly(p.pale, [t - 30, 430], [t - 20, 170], [t - 3, 52], [t + 3, 52], [t + 20, 170], [t + 30, 430]); k.poly(k.mix(p.pale, p.mid, 0.45), [t + 4, 430], [t + 3, 52], [t + 20, 170], [t + 30, 430]); for (let y = 130; y < 330; y += 22) k.line(k.alpha(p.mid, 0.6), 2, [t - 22, y], [t + 22, y]);
        const wing = (color, u, y, w, h) => { c.fillStyle = color; c.beginPath(); c.moveTo(u, y + h); c.bezierCurveTo(u - w * 0.08, y + h * 0.4, u + w * 0.2, y, u + w * 0.55, y); c.bezierCurveTo(u + w * 0.9, y + h * 0.1, u + w * 1.05, y + h * 0.6, u + w, y + h); c.closePath(); c.fill(); };
        for (const [color, u, y, w, h] of [[shade, 760, 292, 270, 330], [glass, 700, 330, 250, 300], [k.dark(p.a, 0.36), 860, 370, 230, 260], [p.a, 676, 420, 230, 220], [glass, 800, 440, 260, 200]]) {
          wing(color, u, y, w, h); for (let i = 1; i < 9; i++) k.curve(k.alpha(p.ink, 0.2), 2, [u + w * i / 9, y + h], [u + w * (0.08 + i * 0.1), y + h * 0.5], [u + w * (0.3 + i * 0.05), y + h * (0.06 + Math.abs(i - 5) * 0.015)]);
        }
        if (k.lit) { k.glow(p.glow, t, 90, 90, 0.7); k.glow(p.glow, 870, 480, 230, 0.35); }
        form(k, k.light(p.near, 0.18), [600, 664], [640, 610], [760, 590], [900, 616], [1060, 590], [1200, 620], [1240, 664]);
        k.pines(p.near, -10, 520, 660, 34, 66, 24); k.land(p.near, [[0, 654], [600, 658], [1280, 648]], true);
        k.water(676);
        // Esplanade Riel: one leaning mast, a fan of cables, a walkway over the river.
        const deck = x => 640 - Math.sin(Math.PI * x / 1280) * 26;
        for (let i = 0; i < 11; i++) { const y = mast[1] + 26 + i * 15; k.line(k.alpha(p.pale, 0.75), 2, [mast[0], y], [540 - (10 - i) * 42, deck(300)]); k.line(k.alpha(p.pale, 0.75), 2, [mast[0], y], [690 + (10 - i) * 48, deck(900)]); }
        k.poly(p.pale, [580, 740], [mast[0] - 4, mast[1]], [mast[0] + 4, mast[1]], [634, 740]); k.poly(k.mix(p.pale, p.mid, 0.45), [608, 740], [mast[0] + 1, mast[1]], [mast[0] + 4, mast[1]], [634, 740]);
        k.line(p.b, 17, ...Array.from({ length: 33 }, (_, i) => [i * 40, deck(i * 40) + 9])); k.line(p.pale, 4, ...Array.from({ length: 33 }, (_, i) => [i * 40, deck(i * 40)]));
        form(k, p.b, [530, 632], [540, 584], [610, 574], [682, 584], [694, 632], [610, 660]); k.rect(k.lit ? p.glow : p.pale, 546, 596, 130, 17, 5);
        for (const x of [180, 980]) k.poly(k.dark(p.b, 0.4), [x - 14, deck(x) + 16], [x + 14, deck(x) + 16], [x + 9, 736], [x - 9, 736]);
      } },
      { name: 'Polar bears at Churchill', sun: [590, 105], draw(k) {
        const { p, rnd } = k, ice = k.mix(p.pale, p.far, 0.3);
        k.land(k.mix(p.far, p.pale, 0.2), [[0, 452], [300, 440], [700, 456], [1280, 436]], true); k.water(462);
        for (let i = 0; i < 24; i++) { const x = rnd(-20, 1280), y = rnd(476, 600), w = rnd(40, 110) * (y / 520); k.poly(k.dark(ice, 0.35), [x, y], [x + w, y], [x + w * 0.9, y + 14], [x + w * 0.1, y + 14]); k.poly(ice, [x, y], [x + w * 0.2, y - 9], [x + w * 0.85, y - 8], [x + w, y], [x + w * 0.5, y + 6]); }
        // Bare rock under wind-packed snow.
        k.land(p.near, [[300, 800], [390, 560], [470, 486], [660, 462], [850, 470], [960, 540], [1110, 590], [1280, 600]]); k.land(k.dark(p.near, 0.3), [[560, 800], [600, 600], [720, 540], [860, 560], [940, 680], [1010, 800]]);
        form(k, ice, [430, 520], [480, 474], [660, 452], [850, 458], [950, 520], [880, 506], [800, 520], [700, 500], [600, 524], [520, 506]);
        const fur = p.pale, back = k.mix(p.pale, p.mid, 0.45), soft = k.mix(p.pale, p.mid, 0.2);
        form(k, back, [560, 330], [610, 330], [604, 400], [614, 466], [620, 476], [566, 478], [570, 410]); form(k, back, [700, 320], [752, 320], [752, 400], [770, 462], [776, 474], [724, 476], [716, 400]);
        form(k, fur, [492, 270], [504, 212], [556, 184], [630, 190], [690, 196], [734, 176], [768, 146], [778, 132], [792, 140], [812, 148], [838, 172], [870, 186], [872, 204], [846, 214], [812, 214], [784, 246], [764, 300], [734, 340], [722, 400], [724, 462], [742, 480], [742, 484], [676, 484], [676, 484], [672, 400], [654, 352], [600, 356], [562, 372], [544, 410], [548, 464], [562, 480], [562, 484], [498, 484], [498, 484], [500, 400], [484, 330]);
        form(k, soft, [600, 356], [654, 352], [700, 356], [742, 324], [772, 270], [770, 316], [734, 352], [700, 376], [660, 366]); form(k, soft, [500, 400], [520, 350], [556, 330], [590, 350], [548, 400], [546, 470], [520, 484], [498, 484]);
        k.disc(back, 783, 146, 8, 9); k.disc(p.ink, 868, 192, 8, 7); k.disc(p.ink, 824, 172, 4.5); k.line(p.ink, 3, [862, 207], [838, 208]);
        // Her cub, tagging along behind.
        k.land(ice, [[0, 640], [160, 610], [340, 640], [520, 690], [760, 720], [1000, 690], [1280, 710]], true); k.land(p.pale, [[0, 730], [260, 700], [600, 750], [940, 730], [1280, 760]], true);
        const at = (...pts) => pts.map(([x, y]) => [x * 0.42 + 60, y * 0.42 + 420]);
        form(k, k.dark(back, 0.15), ...at([560, 330], [610, 330], [604, 400], [620, 476], [566, 478])); form(k, k.dark(back, 0.15), ...at([700, 320], [752, 320], [752, 400], [776, 474], [724, 476]));
        form(k, fur, ...at([492, 290], [510, 220], [580, 190], [680, 200], [724, 170], [756, 130], [780, 112], [800, 126], [838, 160], [868, 184], [866, 208], [812, 222], [776, 260], [756, 330], [724, 400], [730, 484], [730, 484], [672, 484], [672, 484], [668, 380], [560, 380], [552, 484], [552, 484], [496, 484], [496, 484], [496, 400]));
        k.disc(p.ink, 424, 501, 4); k.disc(p.ink, 404, 491, 2.5);
        for (let i = 0; i < 40; i++) { const x = rnd(0, 1280); k.line(p.near, 2, [x, 806], [x + rnd(-8, 12), rnd(740, 775)]); }
      } },
      { name: 'Sunflower fields', sun: [1080, 130], draw(k) {
        const { p, rnd, c } = k, leaf = k.light(p.near, 0.24);
        const flower = (x, y, r, tilt = 0, detail = true) => {
          c.save(); c.translate(x, y); c.rotate(tilt); c.scale(0.94, 1);
          const n = detail ? 21 : 12;
          for (const [turn, reach, color] of [[0.15, 1, k.dark(p.a, 0.28)], [0, 0.94, p.a]]) for (let i = 0; i < n; i++) { c.save(); c.rotate((i + turn * 3.3) / n * Math.PI * 2); c.fillStyle = i % 3 ? color : k.light(color, 0.25); c.beginPath(); c.moveTo(r * 0.4, -r * 0.11); c.quadraticCurveTo(r * 0.72, -r * 0.2, r * reach, 0); c.quadraticCurveTo(r * 0.72, r * 0.2, r * 0.4, r * 0.11); c.fill(); c.restore(); }
          k.disc(k.dark(p.b, 0.55), 0, 0, r * 0.48); k.disc(k.dark(p.b, 0.78), 0, 0, r * 0.27);
          if (detail) for (let i = 1; i < 150; i++) { const a = i * 2.39996, d = Math.sqrt(i / 150) * r * 0.45; k.disc(k.mix(p.b, p.a, i / 220), Math.cos(a) * d, Math.sin(a) * d, r * 0.017); }
          c.restore();
        };
        const plant = (x, y, r, foot, tilt) => {
          k.curve(leaf, r * 0.13, [x, y], [x + r * 0.12, (y + foot) / 2], [x - r * 0.05, foot]);
          for (const [side, t] of [[-1, 0.42], [1, 0.58], [-1, 0.8]]) { const v = y + (foot - y) * t, u = x + r * 0.06; form(k, side > 0 ? k.dark(leaf, 0.3) : k.light(leaf, 0.08), [u, v], [u, v], [u + side * r * 0.4, v - r * 0.42], [u + side * r * 1.12, v - r * 0.16], [u + side * r * 1.2, v], [u + side * r * 0.6, v + r * 0.16]); }
          flower(x, y, r, tilt);
        };
        k.land(p.far, [[0, 456], [400, 440], [800, 450], [1280, 430]], true);
        // A barn and silo on the horizon.
        k.rect(p.pale, 1040, 350, 34, 110); k.dome(p.b, 1057, 351, 17, 16); k.poly(p.b, [930, 460], [930, 390], [946, 352], [980, 332], [1014, 352], [1030, 390], [1030, 460]); k.rect(p.pale, 962, 410, 36, 50); k.pines(p.mid, 1090, 1290, 456, 40, 76, 20); k.pines(p.mid, 0, 330, 462, 30, 60, 20);
        k.land(p.mid, [[0, 466], [1280, 452]]);
        for (let row = 0; row < 9; row++) { const y = 474 + row * row * 3.6, r = 6 + row * 3.6; k.rect(k.mix(p.mid, p.near, row / 9), 0, y + r, k.W, 60); for (let x = (row % 2) * r; x < 1290; x += r * 2.3) { const u = x + rnd(-2, 2), v = y + rnd(-3, 3); if (row > 4) flower(u, v, r, rnd(-0.3, 0.3), false); else { k.disc(row % 2 ? p.a : k.dark(p.a, 0.12), u, v, r); k.disc(k.dark(p.b, 0.6), u, v, r * 0.45); } } }
        k.land(k.dark(p.near, 0.35), [[0, 740], [400, 726], [900, 742], [1280, 724]], true);
        plant(130, 560, 96, 810, 0.1); plant(1160, 520, 112, 810, -0.1); plant(400, 500, 104, 810, 0.05); plant(960, 610, 88, 810, 0.2); plant(694, 184, 146, 810, 0.04); k.land(p.ink, [[0, 788], [600, 776], [1280, 790]], true);
      } },
    ] },

    yukon: { name: 'Yukon', base: 8, scheme: 'analogous', scenes: [
      { name: 'SS Klondike, Whitehorse', sun: [800, 105], draw(k) {
        const { p } = k, w = p.pale, s = k.mix(p.pale, p.mid, 0.4), win = k.lit ? p.glow : p.near;
        k.land(p.far, [[0, 400], [220, 330], [420, 372], [640, 320], [900, 300], [1090, 250], [1280, 300]], true); k.land(p.mid, [[0, 470], [300, 440], [620, 470], [960, 420], [1280, 440]], true);
        k.city(k.light(p.mid, 0.12), 1000, 1290, 470, 530, { base: 600 }); k.city(k.light(p.mid, 0.12), -10, 170, 490, 540, { base: 600 }); k.pines(p.near, -10, 1290, 610, 50, 110, 30); k.land(p.near, [[0, 604], [1280, 596]]);
        // The sternwheel.
        const wheel = [262, 558]; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, u = Math.cos(a), v = Math.sin(a); k.line(p.b, 6, wheel, [wheel[0] + u * 88, wheel[1] + v * 88]); k.line(p.b, 15, [wheel[0] + u * 78 - v * 15, wheel[1] + v * 78 + u * 15], [wheel[0] + u * 78 + v * 15, wheel[1] + v * 78 - u * 15]); }
        k.ring(k.dark(p.b, 0.35), 7, ...wheel, 62); k.disc(p.pale, ...wheel, 13);
        // Three decks, a pilothouse and one tall stack.
        const deck = (x, y, wide, high, posts) => { k.rect(s, x, y, wide, high); for (let u = x + posts / 2 - 8.5; u < x + wide - 20; u += posts) k.rect(win, u, y + high * 0.26, 17, high * 0.36, 2); for (let u = x; u <= x + wide; u += posts) k.rect(w, u - 2.5, y, 5, high); k.rect(w, x - 4, y + high * 0.74, wide + 8, 4); k.rect(w, x - 14, y - 9, wide + 28, 13, 3); k.rect(p.b, x - 14, y + 3, wide + 28, 4); };
        k.poly(w, [286, 590], [1010, 590], [1064, 574], [1020, 648], [310, 648]); k.poly(p.b, [303, 628], [1034, 628], [1020, 648], [310, 648]);
        k.rect(k.dark(p.c, 0.1), 632, 92, 40, 240); k.rect(k.dark(p.c, 0.4), 658, 92, 14, 240); k.rect(p.a, 626, 84, 52, 16, 3); k.rect(p.pale, 632, 122, 40, 10);
        deck(330, 500, 610, 90, 44); deck(350, 408, 560, 84, 40); deck(500, 328, 330, 74, 33);
        k.rect(w, 716, 226, 96, 96); k.rect(s, 782, 226, 30, 96); k.rect(win, 726, 240, 24, 36); k.rect(win, 755, 240, 24, 36); k.rect(win, 786, 240, 20, 36); k.poly(p.b, [702, 228], [724, 200], [804, 200], [826, 228]); k.line(p.pale, 3, [764, 200], [764, 158]);
        for (const x of [420, 470]) k.rect(p.a, x, 372, 12, 30);
        k.line(p.pale, 6, [968, 588], [968, 380]); k.line(p.a, 4, [968, 556], [1056, 440]); k.line(p.pale, 2, [968, 384], [1056, 440]); k.line(p.pale, 2, [968, 384], [824, 226]);
        if (k.lit) { k.glow(p.glow, 764, 258, 100, 0.4); k.glow(p.glow, 620, 480, 320, 0.2); }
        // Her cradle on the riverbank, and the Yukon River.
        for (let x = 340; x < 1010; x += 60) k.rect(p.ink, x, 646, 26, 26); k.land(k.dark(p.near, 0.25), [[0, 660], [400, 668], [900, 664], [1280, 640]], true); k.water(712);
        for (let i = 0; i < 46; i++) { const x = k.rnd(-5, 1285), y = 716 + k.rnd(-8, 8), h = k.rnd(24, 58); k.line(k.dark(p.near, 0.4), 3, [x, y], [x + 3, y - h]); for (let j = 0; j < 5; j++) k.disc(p.a, x + 3 + (j % 2 ? 3 : -3), y - h + j * 5, 3 + j * 0.6); } // fireweed
      } },
      { name: 'Kluane icefields', sun: [570, 100], draw(k) {
        const { p, c } = k, rock = k.light(p.far, 0.1);
        for (const [x, top, half, base, color, snow] of [[90, 370, 220, 640, p.far, 0.6], [300, 340, 210, 640, p.far, 0.6], [1180, 170, 260, 640, p.far, 0.55], [960, 120, 260, 640, rock, 0.5], [500, 300, 180, 640, rock, 0.6], [716, 52, 270, 640, rock, 0.55]]) k.peak(color, x, top, half, base, snow);
        // A river of ice, striped with rock, winding down from the summit.
        const mid = t => 716 - Math.sin(t * 3) * 60, half = t => 120 + 620 * t ** 0.9, y = t => 410 + 400 * t ** 1.15, T = Array.from({ length: 41 }, (_, i) => i / 40), edge = s => T.map(t => [mid(t) + half(t) * s, y(t)]);
        k.land(p.mid, [[0, 520], [170, 470], [360, 520], [540, 500], [720, 420], [900, 480], [1080, 440], [1280, 480]]);
        form(k, p.pale, [600, 440], [640, 390], [690, 290], [740, 290], [776, 380], [790, 440]);
        k.poly(p.pale, ...edge(-1), ...edge(1).reverse());
        k.poly(k.mix(p.pale, p.water, 0.3), ...edge(0.35), ...edge(1).reverse());
        for (const [s, wide] of [[-0.9, 0.05], [-0.42, 0.012], [0.3, 0.018], [0.88, 0.05]]) k.poly(k.mix(p.water, p.pale, 0.35), ...edge(s - wide), ...edge(s + wide).reverse());
        for (let i = 0; i < 90; i++) { // crevasses, in loose clusters
          const t = 0.12 + 0.86 * (i / 90) + k.rnd(-0.03, 0.03), s = [-0.62, -0.3, -0.12, 0.42][Math.floor(i / 3) % 4] + k.rnd(-0.07, 0.07), x = mid(t) + half(t) * s, w = half(t) * k.rnd(0.03, 0.11), v = y(t);
          k.curve(k.mix(p.water, p.pale, 0.45), 1 + t * 3.5, [x - w, v - w * 0.12], [x, v + w * 0.18], [x + w, v + k.rnd(-0.1, 0.1) * w]);
        }
        k.land(p.near, [[0, 560], [130, 590], [240, 660], [300, 720], [330, 800]]); k.poly(k.dark(p.near, 0.35), [0, 640], [130, 660], [240, 800], [0, 800]);
        k.land(p.near, [[1010, 800], [1060, 700], [1120, 610], [1200, 540], [1280, 500]]); k.poly(k.dark(p.near, 0.35), [1150, 800], [1190, 660], [1280, 590], [1280, 800]);
        // Dall sheep keeping watch.
        for (const [x, y, d, z] of [[120, 596, 1, 1.1], [1150, 582, -1, 1.3]]) { c.save(); c.translate(x, y); c.scale(d * z, z); form(k, p.pale, [-34, -34], [-20, -50], [20, -50], [34, -72], [54, -74], [66, -58], [48, -50], [36, -26], [-26, -24]); for (const u of [-28, -18, 16, 26]) k.rect(p.pale, u, -34, 6, 36); k.ring(p.a, 6, 38, -66, 11, 11, -2.4, 2); c.restore(); }
      } },
      { name: 'Caribou at Tombstone', sun: [806, 110], draw(k) {
        const { p, rnd } = k;
        // Black granite teeth.
        const teeth = (color, y, list) => list.forEach(([x, top, w]) => { k.poly(color, [x - w, y], [x - w * 0.5, top + (y - top) * 0.45], [x - w * 0.2, top + (y - top) * 0.3], [x, top], [x + w * 0.22, top + (y - top) * 0.2], [x + w * 0.4, top + (y - top) * 0.5], [x + w, y]); k.poly(k.dark(color, 0.3), [x, top], [x + w * 0.22, top + (y - top) * 0.2], [x + w * 0.4, top + (y - top) * 0.5], [x + w, y], [x + w * 0.05, y], [x - w * 0.05, top + (y - top) * 0.5]); k.poly(k.alpha(p.pale, 0.7), [x - w * 0.42, top + (y - top) * 0.56], [x - w * 0.18, top + (y - top) * 0.42], [x - w * 0.26, top + (y - top) * 0.75]); });
        teeth(p.far, 580, [[80, 370, 170], [260, 330, 170], [450, 350, 160], [900, 190, 210], [1240, 210, 190], [1080, 110, 200]]);
        k.land(p.mid, [[0, 520], [240, 480], [470, 500], [760, 450], [1000, 480], [1280, 440]], true); k.land(k.mix(p.mid, p.b, 0.4), [[0, 580], [300, 540], [620, 480], [860, 470], [1100, 540], [1280, 570]], true);
        // A bull caribou: sweeping antlers, white mane.
        const hide = k.dark(p.b, 0.08), dark = k.dark(p.b, 0.5), bone = p.pale;
        const antler = (dx, color, w) => {
          k.curve(color, w, [618 + dx, 172], [664 + dx, 150], [700 + dx, 108], [688 + dx, 62], [650 + dx, 34]);
          for (const [a, b, e] of [[[689, 86], [716, 74], [724, 48]], [[676, 54], [690, 36], [686, 20]], [[694, 116], [724, 114], [738, 96]], [[640, 160], [620, 140], [584, 136]], [[655, 38], [636, 36], [620, 44]]]) k.curve(color, w * 0.75, [a[0] + dx, a[1]], [b[0] + dx, b[1]], [e[0] + dx, e[1]]);
        };
        antler(26, k.mix(bone, p.mid, 0.4), 8);
        for (const [x, y] of [[690, 478], [806, 474]]) k.poly(dark, [x - 14, 330], [x + 16, 330], [x + 8, 400], [x + 7, y], [x - 7, y], [x - 5, 400]);
        form(k, hide, [560, 214], [566, 198], [596, 180], [622, 166], [640, 176], [664, 214], [700, 226], [770, 220], [826, 228], [850, 262], [842, 320], [838, 370], [844, 410], [840, 480], [840, 480], [822, 480], [822, 480], [820, 410], [800, 350], [740, 344], [686, 346], [676, 400], [672, 484], [672, 484], [652, 484], [652, 484], [654, 400], [642, 320], [630, 262], [608, 226], [576, 228]);
        form(k, bone, [622, 216], [650, 212], [684, 236], [694, 280], [676, 336], [656, 352], [640, 320], [626, 262]); form(k, bone, [826, 238], [848, 246], [854, 274], [838, 278]); form(k, bone, [558, 220], [562, 206], [580, 206], [584, 224], [572, 230]); k.disc(p.ink, 561, 211, 5); k.disc(p.ink, 602, 192, 4); form(k, dark, [632, 176], [664, 164], [672, 172], [644, 190]);
        antler(0, bone, 10);
        // Others crossing the valley, then autumn tundra.
        for (const [x, y, z] of [[170, 566, 0.9], [330, 546, 0.7], [1040, 530, 0.8], [1180, 560, 1]]) { form(k, dark, [x - 60 * z, y - 72 * z], [x - 40 * z, y - 84 * z], [x - 22 * z, y - 66 * z], [x + 40 * z, y - 66 * z], [x + 46 * z, y - 36 * z], [x - 20 * z, y - 34 * z], [x - 36 * z, y - 62 * z]); for (const u of [-20, -10, 28, 38]) k.rect(dark, x + u * z, y - 44 * z, 5 * z, 46 * z); k.curve(bone, 4 * z, [x - 40 * z, y - 82 * z], [x - 8 * z, y - 100 * z], [x - 26 * z, y - 134 * z]); }
        k.land(p.near, [[0, 640], [280, 610], [660, 630], [980, 600], [1280, 640]], true);
        for (let i = 0; i < 190; i++) { const y = 625 + i * 0.95, r = rnd(12, 24) * (0.6 + i / 190); k.dome([k.dark(p.b, 0.3), k.dark(p.a, 0.3), p.near, k.dark(p.c, 0.3), k.dark(p.b, 0.1)][i % 5], rnd(-10, 1290), y, r * 1.5, r); }
        k.land(p.ink, [[0, 770], [360, 786], [800, 772], [1280, 780]], true);
      } },
    ] },

    northwestterritories: { name: 'Northwest Territories', base: 212, scheme: 'square', scenes: [
      { name: 'Yellowknife skyline', sun: false, draw(k) {
        const { p, rnd, c } = k;
        aurora(k, p.c, 330, 1290, 230, 230, 26, 2); aurora(k, p.a, 380, 1290, 300, 250, 34, 0.4);
        k.land(p.far, [[0, 470], [300, 452], [700, 460], [1280, 446]], true); k.pines(p.far, 0, 1280, 470, 20, 44, 16);
        for (const [x, top, w, color] of [[470, 420, 60, p.mid], [540, 372, 66, p.c], [616, 318, 62, p.a], [690, 348, 84, p.mid], [784, 300, 58, p.b], [850, 384, 80, p.mid], [940, 410, 58, p.c], [380, 446, 80, p.mid], [1010, 436, 90, p.mid]]) { k.building(k.mix(color, p.mid, 0.3), x, top, w, 580, 0.5); k.rect(k.mix(color, p.mid, 0.3), x + w * 0.3, top - 12, w * 0.35, 13); if (!k.lit) for (let y = top + 14; y < 560; y += 17) k.rect(k.alpha(p.pale, 0.45), x + 6, y, w - 12, 5); }
        // Smooth, ancient rock with small trees.
        form(k, p.near, [-60, 640], [-20, 520], [160, 500], [330, 530], [520, 500], [700, 530], [900, 500], [1090, 480], [1300, 520], [1340, 650]); form(k, k.light(p.near, 0.14), [180, 540], [320, 536], [500, 516], [620, 548], [400, 566]); form(k, k.light(p.near, 0.14), [880, 530], [1060, 498], [1200, 524], [1060, 546]); k.pines(k.dark(p.near, 0.3), -10, 1290, 566, 24, 60, 36);
        k.water(600);
        // A float plane coming in over the bay.
        c.save(); c.translate(692, 190); c.rotate(-0.08);
        k.line(p.pale, 4, [-26, 14], [-38, 50]); k.line(p.pale, 4, [34, 14], [30, 50]); k.line(p.pale, 3, [-38, 50], [34, 14]); form(k, p.b, [-86, 48], [-70, 60], [60, 62], [92, 46], [86, 42], [40, 46], [-60, 46]);
        form(k, p.pale, [-138, -16], [-132, -24], [-60, -22], [-24, -34], [36, -34], [58, -16], [96, -10], [104, 4], [94, 16], [30, 22], [-40, 16]); k.poly(p.b, [-140, -14], [-146, -62], [-122, -62], [-92, -18]); k.rect(p.b, -134, -8, 220, 7, 3); k.poly(p.b, [-52, -40], [66, -40], [60, -28], [-46, -28]);
        for (const x of [-18, 8]) k.rect(k.lit ? p.glow : p.near, x, -26, 19, 14, 3); k.poly(k.lit ? p.glow : p.near, [34, -26], [44, -26], [56, -12], [34, -12]); k.disc(k.alpha(p.pale, 0.55), 107, 3, 4, 38); c.restore();
        // Houseboats.
        [[70, 690, 1.1, p.b], [300, 668, 0.9, p.a], [500, 712, 1.25, p.c], [770, 676, 1, p.b], [1000, 706, 1.25, p.a]].forEach(([x, y, z, color]) => {
          const wide = 150 * z, high = 60 * z; k.rect(p.ink, x - 14, y, wide + 28, 12 * z, 3); k.rect(color, x, y - high, wide, high); k.rect(k.dark(color, 0.3), x + wide * 0.7, y - high, wide * 0.3, high); k.poly(k.dark(color, 0.55), [x - 9, y - high], [x + wide * 0.2, y - high * 1.65], [x + wide * 0.8, y - high * 1.65], [x + wide + 9, y - high]); k.rect(p.ink, x + wide * 0.62, y - high * 2, 8 * z, high * 0.5);
          for (const u of [0.12, 0.44]) k.rect(k.lit ? p.glow : p.pale, x + wide * u, y - high * 0.74, 24 * z, 20 * z); k.rect(p.pale, x + wide * 0.78, y - high * 0.72, 17 * z, high * 0.72); if (k.lit) { k.glow(p.glow, x + wide * 0.35, y - high * 0.5, 90 * z, 0.3); k.rect(k.alpha(p.glow, 0.3), x + wide * 0.12, y + 16, 24 * z, 40); k.rect(k.alpha(p.glow, 0.3), x + wide * 0.44, y + 16, 24 * z, 40); }
        });
      } },
      { name: 'Virginia Falls', sun: [600, 105], draw(k) {
        const { p, rnd } = k;
        for (const [x, top, half] of [[110, 325, 260], [950, 210, 280], [1200, 170, 260]]) k.peak(p.far, x, top, half, 520, 0.18);
        k.land(p.mid, [[0, 380], [300, 350], [560, 330], [860, 330], [1280, 330]], true); k.pines(p.mid, 0, 1280, 372, 30, 64, 18);
        // Two great curtains of water, split by a tooth of rock.
        const fall = (x0, x1, lip, slope, foot) => { for (let x = x0; x < x1; x += 9) k.rect([p.pale, k.mix(p.pale, p.water, 0.25), k.mix(p.pale, p.water, 0.48), k.mix(p.pale, p.far, 0.18)][Math.floor(rnd(0, 4))], x, lip + (x - x0) * slope + rnd(-3, 3), 10, foot - lip); };
        k.land(p.near, [[0, 372], [420, 352], [1280, 346]]); fall(350, 690, 350, -0.05, 690); fall(700, 960, 322, 0.12, 700);
        const rock = [[572, 720], [592, 560], [586, 500], [618, 420], [614, 340], [642, 296], [646, 214], [672, 186], [680, 118], [706, 84], [734, 108], [742, 168], [770, 204], [768, 280], [800, 330], [798, 420], [828, 480], [826, 580], [856, 720]];
        k.poly(k.light(p.c, 0.12), ...rock); inside(k, rock, () => { k.poly(k.dark(p.c, 0.42), [716, 90], [706, 220], [728, 330], [708, 470], [736, 720], [860, 720], [860, 90]); for (const [x, y, w, h] of [[684, 130, 9, 90], [655, 230, 10, 150], [690, 300, 9, 130], [628, 380, 11, 170], [672, 480, 12, 180], [610, 560, 12, 150]]) k.poly(k.dark(p.c, 0.3), [x, y], [x + w, y + h * 0.4], [x + w * 0.4, y + h], [x - w * 0.6, y + h * 0.5]); for (const [x, y, w, h] of [[744, 190, 9, 110], [772, 340, 10, 150], [742, 440, 9, 150], [806, 500, 11, 170]]) k.poly(k.dark(p.c, 0.62), [x, y], [x + w, y + h * 0.4], [x + w * 0.4, y + h], [x - w * 0.6, y + h * 0.5]); });
        for (const [x, y, h] of [[706, 92, 44], [660, 206, 50], [756, 204, 54], [630, 334, 56], [784, 324, 56], [604, 480, 58], [812, 462, 54]]) k.pine(k.dark(p.near, 0.1), x, y, h);
        // Canyon walls.
        for (const [pts, face] of [[[[0, 350], [330, 336], [366, 380], [340, 470], [392, 570], [360, 720], [0, 720]], [[0, 350], [330, 336], [350, 372], [0, 400]]], [[[1280, 330], [950, 336], [926, 400], [960, 500], [912, 600], [950, 720], [1280, 720]], [[1280, 330], [950, 336], [938, 374], [1280, 384]]]]) { k.poly(p.near, ...pts); inside(k, pts, () => { for (let i = 0; i < 6; i++) k.rect(k.alpha(p.ink, 0.22), 0, 430 + i * 50, 1280, 14); }); k.poly(k.light(p.near, 0.22), ...face); }
        k.pines(k.dark(p.near, 0.35), -10, 330, 356, 50, 100, 26); k.pines(k.dark(p.near, 0.35), 960, 1290, 346, 50, 110, 26);
        k.water(684); for (let i = 0; i < 34; i++) k.disc(k.alpha(p.pale, 0.13), rnd(330, 980), rnd(640, 716), rnd(50, 120), rnd(22, 52));
        for (let i = 0; i < 40; i++) { const x = rnd(200, 1080), y = rnd(716, 800); k.line(k.alpha(p.pale, 0.55), 3, [x, y], [x + rnd(20, 70), y + rnd(-2, 4)]); }
        k.land(p.ink, [[0, 700], [150, 730], [300, 800]], true); for (const [x, h] of [[30, 260], [100, 190], [165, 130]]) k.pine(p.ink, x, 746 + x * 0.12, h);
      } },
      { name: 'Igloo Church, Inuvik', sun: [800, 110], draw(k) {
        const { p, c } = k, x = 690, snow = p.pale, shade = k.mix(p.pale, p.mid, 0.42), seam = k.alpha(p.mid, 0.6);
        k.land(p.far, [[0, 520], [320, 490], [700, 510], [1280, 476]], true); k.pines(p.mid, -10, 1290, 560, 50, 110, 22); k.land(k.mix(p.pale, p.far, 0.4), [[0, 556], [600, 562], [1280, 550]], true);
        // Inuvik's bright row houses, up on stilts.
        [40, 180, 320, 990, 1130].forEach((u, i) => { const color = [p.b, p.a, p.c][i % 3]; for (const v of [8, 56, 100]) k.rect(p.ink, u + v, 590, 7, 28); k.rect(color, u, 510, 116, 84); k.rect(k.dark(color, 0.3), u + 80, 510, 36, 84); k.poly(k.light(p.near, 0.2), [u - 8, 512], [u + 20, 466], [u + 96, 466], [u + 124, 512]); k.poly(snow, [u + 2, 495], [u + 20, 464], [u + 96, 464], [u + 114, 495]); for (const v of [14, 48]) k.rect(k.lit ? p.glow : p.pale, u + v, 532, 20, 24); });
        // The church: a round white wall, a dome laid like snow blocks, a small belfry.
        const R = 226, base = 470, H = 226;
        k.rect(snow, x - R, base - 2, R * 2, 172); k.rect(shade, x + R * 0.45, base - 2, R * 0.55, 172);
        for (const y of [512, 556, 600]) k.line(seam, 2.5, [x - R, y], [x + R, y]); for (let row = 0; row < 4; row++) for (let i = -4; i < 5; i++) { const a = (i + (row % 2) / 2) * 0.36; if (Math.abs(a) < 1.5) k.line(seam, 2.5, [x + Math.sin(a) * R, 470 + row * 43], [x + Math.sin(a) * R, 512 + row * 43]); }
        for (let i = -4; i <= 4; i++) { const u = x + Math.sin(i * 0.36) * R * 0.98, w = 26 * Math.cos(i * 0.33); if (i) { k.rect(k.lit ? p.glow : p.c, u - w / 2, 528, w, 56); k.dome(k.lit ? p.glow : p.c, u, 529, w / 2, 14); } }
        k.dome(snow, x, base, R + 8, H); c.save(); c.beginPath(); c.ellipse(x, base, R + 8, H, 0, Math.PI, 0); c.clip(); c.fillStyle = shade; c.beginPath(); c.ellipse(x - 90, base, R + 40, H + 26, 0, 0, 7); c.rect(x + R + 60, 200, -2 * R - 120, 300); c.fill('evenodd');
        const ring = i => { const a = i * 0.235; return [base - Math.sin(a) * H, Math.cos(a) * (R + 8)]; };
        for (let i = 1; i < 6; i++) { const [y, r] = ring(i); k.ring(seam, 2.5, x, y, r, r * 0.05, 0, Math.PI); }
        for (let i = 0; i < 6; i++) { const [y0, r0] = ring(i), [y1, r1] = ring(i + 1); for (let j = -4; j < 5; j++) { const a = (j + (i % 2) / 2) * 0.36, s = Math.sin(a); if (Math.abs(a) < 1.5) k.line(seam, 2.5, [x + s * r0, y0 + Math.cos(a) * r0 * 0.05], [x + s * r1, y1 + Math.cos(a) * r1 * 0.05]); } }
        c.restore(); k.rect(p.b, x - R - 12, base - 4, R * 2 + 24, 11, 5);
        k.rect(p.b, x - 42, 206, 84, 46, 4); k.rect(k.dark(p.b, 0.3), x + 16, 206, 26, 46, 4); for (const u of [-32, -10, 12]) k.rect(k.lit ? p.glow : snow, x + u, 214, 16, 26, 3); k.dome(snow, x, 208, 50, 48); k.dome(shade, x + 22, 208, 27, 36);
        k.line(p.a, 8, [x, 162], [x, 66]); k.line(p.a, 8, [x - 25, 96], [x + 25, 96]);
        if (k.lit) { k.glow(p.glow, x, 226, 110, 0.4); k.glow(p.glow, x, 560, 280, 0.25); }
        // The door, the steps and deep snow.
        k.poly(p.b, [x - 66, 520], [x, 470], [x + 66, 520]); k.rect(snow, x - 54, 518, 108, 124); k.rect(k.dark(p.b, 0.2), x - 34, 540, 68, 102, 6); k.rect(k.lit ? p.glow : p.a, x - 24, 552, 21, 40); k.rect(k.lit ? p.glow : p.a, x + 3, 552, 21, 40);
        for (let i = 0; i < 4; i++) k.rect(i % 2 ? shade : k.light(p.mid, 0.3), x - 66 - i * 10, 638 + i * 10, 132 + i * 20, 11);
        k.land(k.mix(p.pale, p.far, 0.22), [[0, 632], [260, 612], [470, 650], [610, 690], [790, 690], [920, 646], [1100, 620], [1280, 640]], true); k.land(snow, [[0, 730], [260, 690], [560, 742], [860, 736], [1100, 690], [1280, 716]], true);
        for (const [u, h] of [[60, 190], [130, 130], [1190, 170], [1250, 220]]) { k.pine(p.near, u, 744, h); }
      } },
    ] },
  });
})();
