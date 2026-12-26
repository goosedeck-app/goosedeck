art.add('canada', {
  ontario: { name: 'Ontario', base: 235, scheme: 'complementary', scenes: [
    { name: 'Toronto skyline', sun: [800, 130], draw(k) {
      const { p, rnd } = k, x = 640;
      k.city(p.far, -10, 1290, 440, 590);
      k.city(p.mid, -10, 1290, 400, 600, { gap: [x - 70, x + 70] });
      k.dome(k.dark(p.b, 0.15), 505, 712, 92, 88); // the stadium's roof
      for (const r of [70, 46, 22]) k.ring(k.light(p.b, 0.35), 3, 505, 712, r, 88, Math.PI, 0);
      k.city(p.near, 700, 1290, 340, 560); k.city(p.near, -10, 410, 470, 620);
      const t = p.a, d = k.dark(p.a, 0.35);
      k.poly(t, [x - 24, 712], [x - 7, 430], [x - 6, 220], [x + 6, 220], [x + 7, 430], [x + 24, 712]);
      k.poly(d, [x + 3, 712], [x + 2, 220], [x + 6, 220], [x + 7, 430], [x + 24, 712]);
      k.poly(t, [x - 10, 236], [x - 34, 214], [x - 34, 200], [x - 20, 186], [x + 20, 186], [x + 34, 200], [x + 34, 214], [x + 10, 236]);
      k.rect(p.pale, x - 34, 203, 68, 5); k.rect(p.b, x - 34, 209, 68, 5);
      k.rect(t, x - 5, 130, 10, 58); k.rect(p.pale, x - 9, 124, 18, 12); k.rect(t, x - 1.5, 48, 3, 78);
      if (k.lit) { k.glow(p.glow, x, 206, 90, 0.45); k.glow(p.b, x, 50, 20, 0.9); }
      k.water();
      k.reflect(712, () => k.poly(t, [x - 24, 712], [x - 7, 560], [x + 7, 560], [x + 24, 712]), 0.35);
    } },
    { name: 'Niagara Falls', sun: [790, 100], draw(k) {
      const { p, rnd, c } = k;
      k.land(p.far, [[0, 330], [180, 300], [420, 322], [700, 290], [980, 316], [1280, 292]], true);
      k.pines(p.mid, 0, 1280, 330, 26, 54, 20);
      k.rect(p.water, 0, 318, 1280, 30);
      // The horseshoe: a curved lip with water pouring from it.
      const lip = x => 330 + 70 * Math.sin(Math.PI * (x - 130) / 1020);
      for (let x = 130; x < 1150; x += 9) {
        const y = lip(x), shade = [p.pale, k.mix(p.pale, p.water, 0.3), k.mix(p.pale, p.water, 0.55), k.mix(p.pale, p.a, 0.18)][Math.floor(rnd(0, 4))];
        k.rect(shade, x, y, 10, 640 - y);
      }
      k.curve(k.light(p.water, 0.55), 9, ...Array.from({ length: 21 }, (_, i) => [130 + i * 51, lip(130 + i * 51)]));
      k.poly(p.near, [0, 330], [150, 322], [128, 420], [168, 520], [120, 712], [0, 712]); k.poly(p.near, [1280, 322], [1140, 322], [1160, 430], [1112, 540], [1170, 712], [1280, 712]);
      k.poly(k.light(p.near, 0.15), [0, 330], [150, 322], [140, 372], [0, 384]); k.poly(k.light(p.near, 0.15), [1280, 322], [1140, 322], [1150, 372], [1280, 384]);
      k.water(620);
      for (let i = 0; i < 26; i++) k.disc(k.alpha(p.pale, 0.13), rnd(150, 1130), rnd(590, 660), rnd(50, 120), rnd(24, 56));
      [p.b, p.a, p.c].forEach((color, i) => k.ring(k.alpha(color, 0.5), 9, 690, 610, 300 - i * 10, 400 - i * 10, Math.PI * 1.02, Math.PI * 1.62)); // a rainbow in the mist
      // The tour boat.
      k.poly(p.ink, [580, 690], [724, 690], [702, 724], [600, 724]); k.rect(p.pale, 606, 664, 90, 27, 3); k.rect(p.b, 616, 648, 66, 17, 3); for (let x = 614; x < 690; x += 14) k.rect(p.ink, x, 672, 8, 8);
    } },
    { name: 'Autumn in Algonquin', sun: [770, 150], draw(k) {
      const { p, rnd } = k;
      k.land(p.far, [[0, 330], [200, 262], [430, 320], [640, 222], [860, 300], [1080, 240], [1280, 310]], true);
      k.land(p.mid, [[0, 430], [260, 350], [520, 410], [800, 330], [1040, 400], [1280, 350]], true);
      for (let i = 0; i < 230; i++) { const x = rnd(-10, 1290), y = rnd(430, 575); k.disc([p.a, p.b, p.c, k.dark(p.a, 0.2), k.dark(p.b, 0.25)][i % 5], x, y, rnd(16, 34), rnd(18, 40)); }
      k.pines(p.near, -10, 1290, 602, 70, 150, 60);
      k.water(596);
      k.reflect(596, () => { for (let i = 0; i < 60; i++) k.disc([p.a, p.b, p.c][i % 3], i * 22, 560, 22, 30); }, 0.3);
      // A canoe and paddler.
      k.blob(p.b, [560, 676], [600, 712], [690, 716], [780, 712], [820, 674], [780, 690], [690, 696], [600, 690], [560, 676]);
      k.rect(p.ink, 668, 640, 24, 50, 9); k.disc(p.a, 680, 626, 13); k.line(p.pale, 5, [708, 622], [742, 716]);
      k.land(p.ink, [[0, 770], [260, 744], [520, 786], [760, 800]], true); k.pine(p.ink, 90, 770, 360); k.pine(p.ink, 200, 772, 250); k.pine(p.ink, 20, 780, 280);
    } },
  ] },
});
