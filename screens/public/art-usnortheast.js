// Backgrounds for the northeastern states.
{
  // --- Shared shapes: every tall thing is lit from the left and shaded on the right.
  const taper = (k, color, x, top, wt, base, wb) => { k.poly(color, [x - wt / 2, top], [x + wt / 2, top], [x + wb / 2, base], [x - wb / 2, base]); k.poly(k.dark(color, 0.28), [x + wt * 0.14, top], [x + wt / 2, top], [x + wb / 2, base], [x + wb * 0.14, base]); };
  const spire = (k, color, x, top, w, base) => taper(k, color, x, top, 1, base, w);
  const block = (k, color, x, top, w, base, much = 0) => k.building(color, x - w / 2, top, w, base, much);
  const arch = (k, color, x, base, w, h) => { k.rect(color, x - w / 2, base - h + w / 2, w, h - w / 2); k.dome(color, x, base - h + w / 2 + 0.5, w / 2); };
  const grid = (k, color, x, y, w, h, nx, ny, ww, hh) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) k.rect(color, x + w * (i + 0.5) / nx - ww / 2, y + h * (j + 0.5) / ny - hh / 2, ww, hh); };
  const panes = k => (k.lit ? k.p.glow : k.p.ink);
  const clock = (k, x, y, r) => { k.disc(k.p.pale, x, y, r); k.ring(k.p.ink, r * 0.16, x, y, r); k.line(k.p.ink, r * 0.14, [x, y - r * 0.62], [x, y], [x + r * 0.42, y + r * 0.2]); if (k.lit) k.glow(k.p.glow, x, y, r * 3, 0.4); };
  const leaves = (k, x0, x1, y0, y1, n, colors, r = 26) => { for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * i / n; k.disc(colors[Math.floor(k.rnd(0, colors.length))], k.rnd(x0, x1), y, k.rnd(r * 0.6, r * 1.3), k.rnd(r * 0.7, r * 1.4)); } };
  const fall = k => [k.p.a, k.p.b, k.p.c, k.dark(k.p.a, 0.2), k.dark(k.p.b, 0.25), k.dark(k.p.c, 0.3)];
  const house = (k, color, roof, x, y, w, h, rise) => { k.rect(color, x, y - h, w, h); k.poly(roof, [x - 6, y - h], [x + w * 0.2, y - h - rise], [x + w * 0.8, y - h - rise], [x + w + 6, y - h]); grid(k, panes(k), x, y - h, w, h, Math.max(2, Math.round(w / 32)), Math.max(1, Math.round(h / 44)), 9, 15); };
  const sailboat = (k, x, y, s, color) => { k.poly(k.p.pale, [x + 0.04 * s, y - s * 1.25], [x + 0.04 * s, y - s * 0.1], [x + s * 0.48, y - s * 0.1]); k.poly(color, [x - 0.03 * s, y - s * 1.12], [x - 0.03 * s, y - s * 0.1], [x - s * 0.38, y - s * 0.1]); k.poly(k.p.ink, [x - s * 0.46, y - s * 0.06], [x + s * 0.54, y - s * 0.06], [x + s * 0.36, y + s * 0.1], [x - s * 0.34, y + s * 0.1]); };
  // A tower with a lamp on top, standing on `base`.
  const lighthouse = (k, x, top, base, wt, wb, color, cap) => {
    const { p } = k, h = wt * 0.95;
    taper(k, color, x, top + h * 1.7, wt, base, wb);
    k.rect(cap, x - wt * 0.78, top + h * 1.62, wt * 1.56, h * 0.18); k.rect(k.lit ? p.glow : p.pale, x - wt * 0.34, top + h * 0.75, wt * 0.68, h * 0.9);
    for (const i of [-0.34, 0, 0.34]) k.rect(cap, x + i * wt - 1.5, top + h * 0.75, 3, h * 0.9);
    k.poly(cap, [x - wt * 0.5, top + h * 0.78], [x - wt * 0.2, top + h * 0.35], [x + wt * 0.2, top + h * 0.35], [x + wt * 0.5, top + h * 0.78]); k.disc(cap, x, top + h * 0.26, wt * 0.1);
    for (let i = -3; i <= 3; i++) k.rect(cap, x + i * wt * 0.24 - 1, top + h * 1.34, 2, h * 0.3); k.rect(cap, x - wt * 0.78, top + h * 1.32, wt * 1.56, 2.5);
    if (k.lit) { k.poly(k.alpha(p.glow, 0.2), [x, top + h * 1.2], [1290, top - 70], [1290, top + 130]); k.glow(p.glow, x, top + h * 1.2, wt * 3, 0.7); }
  };
  // A square-rigged ship, bow to the right. (x, y) is the middle of the waterline.
  const ship = (k, x, y, s, hull) => {
    const { p } = k, at = (u, v) => [x + u * s, y - v * s], mast = (u, v) => k.line(k.dark(hull, 0.45), 0.018 * s, at(u, 0.2), at(u, v));
    const sail = (u, v0, v1, w0, w1) => { k.blob(p.pale, at(u - w1, v1), at(u - w1, v1), at(u + w1, v1), at(u + w1, v1), at(u + w0 * 1.2, (v0 + v1) / 2), at(u + w0, v0), at(u + w0, v0), at(u, v0 + 0.05), at(u - w0, v0), at(u - w0, v0), at(u - w0 * 0.82, (v0 + v1) / 2), at(u - w1, v1)); k.poly(k.mix(p.pale, p.mid, 0.3), at(u - w1, v1), at(u - w1 * 0.55, v1), at(u - w0 * 0.42, v0 + 0.035), at(u - w0, v0)); k.line(k.dark(hull, 0.45), 0.013 * s, at(u - w1 * 1.1, v1), at(u + w1 * 1.1, v1)); };
    k.line(k.dark(hull, 0.45), 0.016 * s, at(0.42, 0.2), at(0.78, 0.44)); // bowsprit
    for (const [u, v] of [[-0.33, 0.8], [0, 1.24], [0.33, 1.02]]) { mast(u, v); for (const d of [-0.1, 0.1]) k.line(k.alpha(p.pale, 0.35), 1.2, at(u, v), at(u + d, 0.2)); }
    k.line(k.alpha(p.pale, 0.45), 1.4, at(0.78, 0.44), at(0.33, 1.0), at(0, 1.2), at(-0.33, 0.8), at(-0.52, 0.36));
    k.poly(p.pale, at(-0.5, 0.44), at(-0.22, 0.78), at(-0.24, 0.36)); // lateen sail
    sail(0, 0.33, 0.72, 0.18, 0.15); sail(0, 0.76, 1.08, 0.145, 0.09); sail(0.33, 0.33, 0.64, 0.14, 0.12); sail(0.33, 0.68, 0.92, 0.115, 0.075);
    k.poly(hull, at(-0.56, 0.36), at(-0.3, 0.31), at(-0.26, 0.2), at(0.22, 0.17), at(0.26, 0.25), at(0.46, 0.27), at(0.6, 0.21), at(0.45, 0.02), at(0.38, -0.03), at(-0.42, -0.03), at(-0.5, 0.06));
    k.poly(k.dark(hull, 0.45), at(-0.51, 0.08), at(0.49, 0.07), at(0.38, -0.03), at(-0.42, -0.03));
    k.line(k.light(hull, 0.55), 0.014 * s, at(-0.54, 0.24), at(-0.27, 0.15), at(0.24, 0.125), at(0.55, 0.18)); for (let i = 0; i < 6; i++) k.rect(k.dark(hull, 0.6), x + (-0.2 + i * 0.09) * s, y - 0.12 * s, 0.026 * s, 0.026 * s);
    for (const u of [-0.48, -0.41, -0.34]) k.rect(panes(k), x + u * s, y - 0.31 * s, 0.03 * s, 0.035 * s);
  };
  const surf = (k, y, n, x0 = 0, x1 = 1280) => { for (let i = 0; i < n; i++) { const x = k.rnd(x0, x1); k.disc(k.alpha(k.p.pale, 0.5), x, y + k.rnd(-5, 9), k.rnd(18, 54), k.rnd(4, 11)); } };

  // Layered ledges on a rock face.
  const crag = (k, color, x0, x1, y0, y1, n) => { for (let i = 0; i < n; i++) { const x = k.rnd(x0, x1), y = k.rnd(y0, y1), w = k.rnd(60, 170), h = k.rnd(7, 18); k.poly(i % 2 ? k.dark(color, 0.3) : k.light(color, 0.13), [x, y], [x + w * 0.4, y - h * 0.9], [x + w, y - h * 0.6], [x + w * 0.8, y + h * 0.5], [x + w * 0.3, y + h]); } };

  art.add('usa', {
    maine: { name: 'Maine', base: 212, scheme: 'complementary', scenes: [
      { name: 'Portland skyline', sun: [806, 150], draw(k) {
        const { p } = k, x = 680;
        k.land(p.far, [[0, 520], [250, 470], [520, 500], [900, 440], [1280, 490]], true);
        k.city(p.far, 60, 560, 430, 520); k.city(p.mid, -10, 1290, 480, 590, { gap: [600, 760] });
        // The cathedral, and City Hall's clock tower.
        block(k, k.dark(p.b, 0.2), 390, 450, 34, 650); spire(k, k.light(p.c, 0.2), 390, 318, 36, 452); block(k, k.dark(p.b, 0.2), 430, 520, 90, 650);
        block(k, p.pale, 968, 400, 40, 640); clock(k, 968, 428, 13); k.dome(p.c, 968, 400, 18, 24); k.rect(p.pale, 966, 354, 4, 24);
        k.land(p.near, [[0, 640], [300, 610], [680, 560], [980, 600], [1280, 636]], true);
        // The Portland Observatory, a shingled eight-sided signal tower.
        taper(k, p.b, x, 190, 82, 606, 170); k.poly(k.light(p.b, 0.22), [x - 41, 190], [x - 18, 190], [x - 38, 606], [x - 85, 606]);
        for (let y = 215; y < 600; y += 20) k.line(k.alpha(p.ink, 0.16), 2, [x - 41 - (y - 190) * 0.106, y], [x + 41 + (y - 190) * 0.106, y]);
        for (const y of [250, 340, 430, 520]) k.rect(panes(k), x - 10, y, 17, 28); 
        k.rect(p.pale, x - 58, 180, 116, 12); for (let i = -5; i <= 5; i++) k.rect(p.pale, x + i * 11 - 1.5, 156, 3, 26); k.rect(p.pale, x - 58, 154, 116, 4);
        block(k, p.a, x, 118, 60, 182); grid(k, panes(k), x - 30, 124, 60, 50, 4, 1, 8, 30); k.dome(p.c, x, 119, 38, 30); k.rect(p.pale, x - 2, 58, 4, 34); if (k.lit) k.glow(p.glow, x, 145, 90, 0.5);
        // Brick warehouses on the wharf.
        for (let i = 0; i < 12; i++) house(k, [p.c, p.b, p.a][i % 3] && k.dark([p.c, p.b, p.a][i % 3], 0.3), p.ink, i * 110 - 18, 706, 98, 62 + (i * 37) % 34, 22);
        k.rect(p.ink, 0, 700, 1280, 14); k.water();
        k.poly(p.pale, [420, 736], [596, 726], [570, 764], [440, 764]); k.rect(p.b, 424, 744, 158, 6); k.rect(p.pale, 510, 698, 44, 34); k.rect(p.ink, 516, 704, 32, 13); k.line(p.ink, 3, [480, 734], [480, 676]);
      } },
      { name: 'Portland Head Light', sun: [816, 120], draw(k) {
        const { p, rnd } = k;
        k.rect(p.far, 0, 440, 1280, 12); k.water(446);
        sailboat(k, 200, 520, 60, p.a);
        k.land(k.dark(p.mid, 0.1), [[330, 800], [400, 640], [470, 560], [520, 492], [700, 470], [980, 446], [1280, 400]]);
        k.poly(k.mix(p.mid, p.a, 0.35), [500, 500], [560, 482], [700, 466], [980, 442], [1280, 392], [1280, 440], [980, 480], [640, 506]);
        crag(k, k.dark(p.mid, 0.1), 470, 1200, 530, 690, 44);
        // Keeper's house with its red roofs.
        k.poly(p.b, [790, 392], [830, 322], [1010, 322], [1050, 392]); k.rect(p.pale, 800, 388, 240, 78); grid(k, panes(k), 800, 388, 240, 78, 6, 1, 15, 30);
        k.poly(p.pale, [770, 470], [770, 384], [820, 316], [870, 384], [870, 470]); k.line(p.b, 11, [762, 392], [820, 314], [878, 392]); grid(k, panes(k), 770, 380, 100, 84, 2, 1, 16, 32); k.rect(p.c, 930, 296, 22, 32);
        lighthouse(k, 690, 66, 474, 66, 122, p.pale, p.b); for (const y of [230, 310, 390]) k.rect(panes(k), 680, y, 13, 24);
        k.land(k.dark(p.water, 0.2), Array.from({ length: 28 }, (_, i) => [i * 50 - 20, 706 + Math.sin(i * 0.8) * 10]), true); surf(k, 706, 34, 380, 1280); surf(k, 650, 5, 380, 430);
        for (const [x, y, w] of [[330, 776, 90], [560, 790, 130], [900, 796, 170], [1190, 780, 120]]) { k.poly(p.near, [x - w, 800], [x - w * 0.7, y - w * 0.2], [x - w * 0.1, y - w * 0.4], [x + w * 0.5, y - w * 0.22], [x + w, 800]); k.poly(k.light(p.near, 0.2), [x - w * 0.7, y - w * 0.2], [x - w * 0.1, y - w * 0.4], [x + w * 0.5, y - w * 0.22], [x, y - w * 0.16]); } surf(k, 786, 12);
      } },
      { name: 'Mount Katahdin', sun: [824, 84], draw(k) {
        const { p } = k;
        k.land(p.far, [[0, 440], [180, 380], [360, 400], [520, 350], [1280, 380]], true);
        // The long broken ridge: Hamlin Peak, Baxter Peak, the Knife Edge and Pamola.
        k.land(p.a, [[130, 560], [300, 430], [430, 340], [500, 300], [560, 250], [612, 218], [650, 156], [690, 122], [730, 150], [752, 146], [776, 172], [800, 164], [826, 196], [856, 184], [910, 250], [1000, 320], [1130, 420], [1280, 500]]);
        k.poly(k.dark(p.a, 0.42), [690, 122], [730, 150], [752, 146], [776, 172], [800, 164], [826, 196], [856, 184], [910, 250], [1000, 320], [1130, 420], [1280, 500], [1280, 600], [640, 600], [740, 430], [676, 300], [712, 210]);
        k.poly(k.dark(p.a, 0.25), [612, 218], [650, 330], [600, 420], [640, 600], [420, 600], [540, 420], [560, 330]);
        for (const [x, y, l] of [[690, 122, 110], [650, 160, 80], [752, 150, 90], [800, 168, 100], [856, 188, 70], [566, 252, 70], [612, 222, 60]]) k.poly(p.pale, [x, y], [x + 16, y + l * 0.4], [x + 8, y + l], [x - 4, y + l * 0.55], [x - 14, y + l * 0.35]);
        k.land(p.mid, [[0, 500], [240, 470], [560, 520], [860, 480], [1280, 510]], true);
        k.pines(k.dark(p.mid, 0.2), -10, 1290, 600, 60, 110, 24); k.pines(p.near, -10, 1290, 622, 40, 90, 22);
        k.water(612);
        k.reflect(612, () => k.land(p.a, [[250, 612], [500, 530], [690, 480], [860, 520], [1180, 612]], true), 0.16);
        // A moose wading.
        const m = k.dark(p.b, 0.3), x = 660, y = 640;
        k.blob(m, [x - 92, y + 14], [x - 76, y - 24], [x - 10, y - 24], [x + 44, y - 46], [x + 78, y - 16], [x + 66, y + 34], [x, y + 36], [x - 70, y + 36], [x - 92, y + 14]);
        for (const [a, b] of [[-78, 0], [-56, 6], [40, 0], [60, 8]]) k.line(m, 11, [x + a, y + 20], [x + a + b * 0.5, y + 96]);
        k.poly(m, [x + 46, y - 42], [x + 96, y - 62], [x + 122, y - 58], [x + 160, y - 26], [x + 158, y - 10], [x + 138, y - 10], [x + 108, y - 26], [x + 76, y + 12]); k.poly(m, [x + 104, y - 24], [x + 116, y - 22], [x + 108, y + 8]);
        for (const s of [-1, 1]) { const u = x + 104 + s * 8; k.poly(p.a, [u, y - 58], [u + s * 22, y - 72], [u + s * 60, y - 78], [u + s * 72, y - 108], [u + s * 58, y - 98], [u + s * 52, y - 118], [u + s * 40, y - 100], [u + s * 30, y - 116], [u + s * 24, y - 92]); }
        for (const a of [-76, -52, 42, 64]) k.disc(k.alpha(p.pale, 0.5), x + a, y + 97, 18, 3);
      } },
    ] },

    newhampshire: { name: 'New Hampshire', base: 330, scheme: 'analogous', scenes: [
      { name: 'Manchester skyline', sun: [806, 92], draw(k) {
        const { p } = k, brick = k.mix(p.b, p.c, 0.5);
        k.land(p.far, [[0, 420], [300, 370], [640, 410], [980, 350], [1280, 400]], true);
        k.city(p.far, 100, 1290, 390, 500, { base: 640 });
        block(k, k.light(p.mid, 0.15), 575, 236, 78, 640, 0.4); block(k, p.mid, 470, 330, 92, 640, 0.4); block(k, k.light(p.mid, 0.1), 880, 280, 96, 640, 0.4);
        // The Amoskeag mills: long brick walls, a bell tower and a smokestack.
        taper(k, p.b, 800, 176, 26, 640, 46); k.rect(p.pale, 785, 176, 30, 8); k.rect(k.dark(p.b, 0.3), 786, 196, 29, 7);
        k.rect(brick, 0, 470, 1280, 190); k.poly(k.dark(brick, 0.5), [0, 470], [0, 446], [1280, 446], [1280, 470]); k.rect(k.light(brick, 0.3), 0, 468, 1280, 5);
        for (let i = 0; i < 40; i++) for (const y of [490, 534, 578, 622]) { const on = k.lit && k.rnd() < 0.55; k.rect(on ? p.glow : k.dark(brick, 0.6), i * 32 + 9, y, 15, 27, 3); }
        for (const x of [240, 1080]) { block(k, brick, x, 400, 74, 660); k.poly(k.dark(brick, 0.5), [x - 44, 402], [x, 346], [x + 44, 402]); grid(k, panes(k), x - 37, 410, 74, 230, 2, 5, 13, 26); }
        const x = 690; block(k, k.light(brick, 0.12), x, 226, 92, 660); for (const y of [340, 400, 460, 520, 580]) for (const s of [-20, 20]) arch(k, panes(k), x + s, y + 34, 17, 34);
        k.rect(p.pale, x - 54, 220, 108, 11); clock(k, x, 274, 27); block(k, p.pale, x, 158, 62, 222); for (const s of [-16, 16]) arch(k, k.dark(brick, 0.5), x + s, 214, 17, 42); k.rect(p.pale, x - 38, 152, 76, 8); k.dome(p.a, x, 153, 31, 38); k.rect(p.a, x - 3, 78, 6, 42); k.disc(p.a, x, 80, 6);
        k.rect(p.near, 0, 652, 1280, 26); k.water(676);
        for (let i = 0; i < 60; i++) { const a = k.rnd(0, 1280), b = k.rnd(684, 790); k.disc(k.alpha(p.pale, 0.35), a, b, k.rnd(14, 46), 3); } for (const [a, b, r] of [[120, 770, 60], [300, 730, 34], [540, 780, 70], [840, 736, 40], [1080, 776, 66]]) { k.dome(p.near, a, b, r, r * 0.4); k.disc(k.alpha(p.pale, 0.5), a, b, r * 1.2, 4); }
      } },
      { name: 'Mount Washington Cog Railway', sun: [592, 104], draw(k) {
        const { p, rnd } = k, up = x => 604 - (x - 100) * 0.42;
        k.land(p.far, [[0, 440], [140, 390], [300, 420], [470, 360], [640, 410], [900, 380], [1280, 380]], true); k.land(p.mid, [[0, 520], [160, 470], [340, 500], [560, 440], [1280, 440]], true);
        k.land(k.dark(p.mid, 0.3), [[-10, up(-10) + 40], [300, up(300) + 30], [620, up(620) + 34], [900, up(900) + 26], [1100, up(1100) + 30], [1280, up(1280) + 16]]);
        for (let i = 0; i < 20; i++) { const x = rnd(420, 1270), y = up(x) + rnd(80, 330), w = rnd(40, 120); k.blob(k.alpha(p.pale, 0.6), [x, y], [x + w * 0.3, y - w * 0.26], [x + w, y - w * 0.44], [x + w * 1.25, y - w * 0.42], [x + w * 0.8, y - w * 0.16], [x + w * 0.3, y + 6], [x, y]); }
        k.land(p.near, [[0, 660], [260, 640], [560, 690], [900, 650], [1280, 700]], true); k.pines(p.ink, -10, 1290, 760, 70, 150, 34); k.rect(p.ink, 0, 750, 1280, 50);
        // The trestle.
        const wood = k.light(p.c, 0.25); for (let x = -20; x < 1290; x += 34) { k.line(k.dark(wood, 0.35), 6, [x, up(x)], [x - 4, up(x) + 52]); k.line(k.dark(wood, 0.35), 3, [x, up(x) + 6], [x + 32, up(x) + 38]); }
        k.line(wood, 9, [-20, up(-20)], [1300, up(1300)]); k.line(p.pale, 3, [-20, up(-20) - 6], [1300, up(1300) - 6]);
        const c = k.c, on = (x, f) => { c.save(); c.translate(x, up(x) - 8); c.rotate(-Math.atan(0.42)); f(); c.restore(); };
        // The coach in front, the little engine pushing from below.
        on(772, () => { k.rect(p.pale, -76, -96, 164, 82, 4); k.rect(p.a, -76, -44, 164, 30); k.poly(k.dark(p.a, 0.3), [-86, -94], [-74, -112], [86, -112], [98, -94]); for (let i = 0; i < 6; i++) k.rect(panes(k), -66 + i * 26, -84, 17, 32); k.rect(p.ink, -76, -15, 164, 7); for (const x of [-54, -28, 40, 66]) k.disc(p.ink, x, -7, 11); });
        on(596, () => { k.rect(p.ink, -56, -18, 118, 10); for (const x of [-36, 0, 40]) { k.disc(p.b, x, -9, 14); k.disc(p.ink, x, -9, 5); } k.poly(p.b, [-56, -18], [-56, -84], [-6, -84], [-6, -18]); k.rect(panes(k), -46, -74, 28, 26); k.rect(k.dark(p.b, 0.4), -64, -94, 66, 10); });
        k.poly(k.dark(p.c, 0.15), [572, 308], [664, 316], [664, 352], [572, 372]); k.disc(p.a, 664, 334, 19); k.poly(k.dark(p.b, 0.2), [630, 312], [626, 262], [618, 250], [654, 250], [646, 262], [646, 314]); k.dome(p.a, 604, 306, 9, 14);
        for (let i = 0; i < 13; i++) k.disc(k.alpha(p.pale, 0.62 - i * 0.04), 638 + i * 11 + rnd(-8, 8), 228 - i * 13, 15 + i * 3.6, 13 + i * 2.6);
      } },
      { name: 'Flume Gorge', sun: false, draw(k) {
        const { p, rnd } = k, x = 690;
        k.wash(0, 460, p.sky[2], k.light(p.sky[3], 0.4)); leaves(k, 520, 860, 60, 200, 60, [p.a, k.dark(p.a, 0.2), p.b], 24); 
        k.rect(k.dark(p.mid, 0.2), 500, 190, 440, 610);
        // Water dropping between the walls in steps.
        k.poly(p.pale, [652, 176], [730, 176], [744, 290], [716, 306], [764, 330], [770, 470], [720, 490], [800, 520], [830, 640], [560, 640], [596, 500], [640, 480], [628, 330], [662, 306]);
        for (let i = 0; i < 24; i++) { const u = rnd(650, 736), v = rnd(180, 560); k.line(k.alpha(p.water, 0.4), rnd(2, 5), [u, v], [u + (u - x) * 0.2, v + rnd(30, 80)]); }
        // The granite walls.
        const wall = (s, color, pts) => { k.poly(color, [x + s * 760, -5], ...pts.map(([u, v]) => [x + s * u, v]), [x + s * 760, 800]); };
        wall(-1, p.mid, [[96, -5], [80, 80], [92, 180], [50, 200], [58, 320], [84, 340], [76, 470], [120, 500], [130, 640], [200, 800]]); wall(1, k.dark(p.mid, 0.15), [[110, -5], [86, 60], [98, 160], [56, 190], [66, 330], [96, 350], [92, 460], [150, 500], [160, 650], [230, 800]]);
        wall(-1, p.near, [[196, -5], [170, 120], [190, 260], [150, 300], [160, 480], [196, 520], [210, 660], [300, 800]]); wall(1, k.dark(p.near, 0.2), [[220, -5], [180, 90], [200, 240], [160, 280], [176, 470], [220, 540], [240, 660], [330, 800]]);
        for (const [y, w] of [[120, 40], [260, 34], [390, 40], [520, 52]]) { k.poly(k.light(p.mid, 0.25), [x - 90, y], [x - 60, y + 14], [x - 62, y + 24], [x - 170, y - w * 0.3]); k.poly(k.light(p.mid, 0.15), [x + 92, y + 20], [x + 64, y + 32], [x + 70, y + 42], [x + 180, y + 6]); }
        for (const [u, w] of [[60, 90], [230, 70], [380, 80], [930, 60], [1060, 90], [1210, 80]]) { k.poly(k.alpha(p.ink, 0.22), [u, -5], [u + w, -5], [u + w * 0.7, 300], [u + w * 1.1, 800], [u + w * 0.2, 800], [u - w * 0.1, 360]); k.line(k.alpha(p.pale, 0.1), 3, [u, -5], [u - w * 0.1, 360], [u + w * 0.2, 800]); }
        for (const [v, h] of [[380, 0], [560, 20], [700, 10]]) for (const [a, b] of [[-10, 470 - (v - 380) * 0.3], [890 + (v - 380) * 0.25, 1290]]) { k.curve(k.alpha(p.ink, 0.4), 5, [a, v - 20], [(a + b) / 2, v + h], [b, v]); }
        leaves(k, 590, 630, 10, 90, 9, [p.a, p.b], 20); leaves(k, 770, 850, 10, 80, 12, [p.b, p.a], 22);
        // The boardwalk clinging to the left wall.
        const deck = [[250, 800], [440, 640], [556, 520], [622, 440]]; k.poly(k.light(p.c, 0.3), ...deck, [650, 440], [610, 530], [540, 660], [430, 800]);
        for (let i = 0; i < 15; i++) { const t = i / 15, a = 800 - 360 * t; k.line(k.dark(p.c, 0.4), 3, [250 + 372 * t ** 0.8, a], [430 + 220 * t ** 0.75, a]); }
        const rail = [[430, 800], [540, 660], [610, 530], [650, 440]]; for (const h of [1, 0.55]) k.line(p.a, 5, ...rail.map(([u, v]) => [u, v - (v - 300) * 0.24 * h])); for (const [u, v] of [[430, 800], [490, 724], [540, 660], [580, 588], [610, 530], [632, 482], [650, 440]]) k.line(p.a, 6, [u, v], [u, v - (v - 300) * 0.24]);
        k.poly(p.water, [560, 640], [830, 640], [960, 800], [440, 800]); k.poly(k.light(p.c, 0.3), [250, 800], [440, 640], [540, 660], [430, 800]); for (let i = 0; i < 5; i++) k.line(k.dark(p.c, 0.4), 3, [260 + i * 40, 792 - i * 34], [436 + i * 24, 792 - i * 30]); for (const h of [1, 0.55]) k.line(p.a, 6, ...rail.slice(0, 2).map(([u, v]) => [u, v - (v - 300) * 0.24 * h])); for (const [u, v] of [[430, 800], [490, 724], [540, 660]]) k.line(p.a, 7, [u, v], [u, v - (v - 300) * 0.24]);
        for (let i = 0; i < 26; i++) k.disc(k.alpha(p.pale, 0.45), rnd(560, 835), rnd(622, 656), rnd(18, 46), rnd(8, 20)); for (let i = 0; i < 18; i++) k.disc(k.alpha(p.pale, 0.35), rnd(590, 860), rnd(650, 790), rnd(20, 60), rnd(4, 12));
      } },
    ] },

    vermont: { name: 'Vermont', base: 190, scheme: 'complementary', scenes: [
      { name: 'Montpelier skyline', sun: [800, 104], draw(k) {
        const { p } = k, x = 690, d = k.dark(p.pale, 0.35);
        k.land(p.far, [[0, 380], [240, 330], [520, 350], [860, 290], [1280, 330]], true);
        k.land(p.mid, [[0, 470], [260, 360], [560, 330], [900, 350], [1280, 420]], true); leaves(k, -10, 1290, 430, 600, 210, fall(k).map(q => k.dark(q, 0.25)), 28);
        // State House: columns, drum, golden dome and the figure on top.
        k.rect(p.pale, 440, 470, 500, 150); k.rect(d, 440, 462, 500, 10); grid(k, panes(k), 440, 480, 170, 136, 4, 2, 18, 40); grid(k, panes(k), 770, 480, 170, 136, 4, 2, 18, 40);
        k.rect(k.light(d, 0.4), x - 62, 336, 124, 60); block(k, p.pale, x, 330, 140, 420); k.rect(d, x - 78, 324, 156, 9);
        k.rect(p.pale, x - 66, 250, 132, 76); for (let i = 0; i < 6; i++) arch(k, panes(k), x - 50 + i * 20, 316, 11, 48); k.rect(d, x + 40, 250, 26, 76); k.rect(p.pale, x - 74, 242, 148, 11);
        k.dome(p.a, x, 243, 64, 92); k.c.save(); k.c.beginPath(); k.c.rect(x + 12, 100, 90, 143); k.c.clip(); k.dome(k.dark(p.a, 0.25), x, 243, 64, 92); k.c.restore(); k.ring(k.light(p.a, 0.5), 3, x, 243, 30, 91, Math.PI, 4.71);
        block(k, p.pale, x, 118, 26, 156); k.dome(p.a, x, 119, 15, 13); k.poly(p.a, [x - 9, 108], [x - 4, 80], [x + 4, 80], [x + 9, 108]); k.disc(p.a, x, 74, 6);
        k.poly(d, [x - 128, 420], [x, 366], [x + 128, 420]); k.poly(p.pale, [x - 104, 414], [x, 374], [x + 104, 414]); k.rect(p.pale, x - 124, 418, 248, 18); k.rect(k.dark(p.mid, 0.4), x - 118, 436, 236, 184);
        for (let i = 0; i < 6; i++) k.rect(p.pale, x - 114 + i * 42.6, 436, 16, 184); for (let i = 0; i < 4; i++) k.rect(i % 2 ? d : p.pale, x - 132 - i * 8, 616 + i * 9, 264 + i * 16, 10);
        if (k.lit) { k.glow(p.glow, x, 210, 150, 0.35); k.glow(p.glow, x, 540, 170, 0.25); }
        // Main Street roofs and a steeple.
        spire(k, p.pale, 300, 370, 30, 500); block(k, p.pale, 300, 498, 36, 650); k.poly(p.near, [244, 580], [300, 530], [356, 580]); k.rect(p.pale, 254, 578, 92, 70); grid(k, panes(k), 254, 584, 92, 50, 3, 1, 13, 32);
        house(k, p.b, p.ink, 40, 660, 160, 90, 34); house(k, p.c, p.ink, 1010, 660, 150, 100, 36); house(k, p.b, p.ink, 1176, 660, 130, 80, 32);
        k.land(k.mix(p.near, p.mid, 0.6), [[0, 650], [420, 640], [960, 640], [1280, 650]]); k.poly(k.light(p.mid, 0.4), [x - 60, 650], [x + 60, 650], [x + 190, 800], [x - 190, 800]);
        for (const u of [130, 420, 960, 1150]) { k.rect(p.ink, u - 6, 650, 12, 100); leaves(k, u - 60, u + 60, 596, 690, 26, fall(k), 28); } k.rect(p.near, 0, 776, 1280, 24);
      } },
      { name: 'Covered bridge in autumn', sun: [604, 104], draw(k) {
        const { p, rnd } = k, red = p.b, dk = k.dark(p.b, 0.42);
        k.land(p.far, [[0, 330], [260, 300], [520, 330], [820, 210], [1080, 260], [1280, 230]], true); k.land(p.mid, [[0, 400], [320, 350], [640, 370], [960, 290], [1280, 320]], true);
        leaves(k, -10, 1290, 380, 580, 230, fall(k).map(q => k.dark(q, 0.3)), 32);
        k.water(600); k.land(p.near, [[-10, 560], [120, 566], [200, 610], [230, 680], [0, 730]]);
        // The long side wall runs away to the left; the portal faces us.
        k.poly(k.dark(p.c, 0.35), [560, 520], [560, 700], [610, 740], [880, 740], [900, 520]); for (let i = 0; i < 26; i++) k.rect(k.alpha(p.pale, 0.16), rnd(566, 850), rnd(530, 720), rnd(20, 42), 12, 4);
        k.poly(k.dark(p.c, 0.35), [120, 486], [200, 490], [214, 610], [112, 600]);
        k.poly(dk, [130, 388], [600, 300], [600, 520], [130, 484]); for (let i = 0; i < 17; i++) { const t = i / 17, u = 140 + 460 * t; k.line(k.alpha(p.ink, 0.35), 3, [u, 390 - 86 * t], [u, 486 + 34 * t]); }
        for (let i = 0; i < 6; i++) { const u = 170 + i * 70, t = (u - 130) / 470; k.poly(panes(k), [u, 408 - 82 * t], [u + 32, 402 - 82 * t], [u + 32, 432 - 74 * t], [u, 436 - 74 * t]); }
        k.poly(p.ink, [112, 394], [176, 344], [726, 150], [590, 318]); k.poly(k.light(p.near, 0.22), [150, 372], [178, 340], [726, 146], [660, 232]);
        k.poly(red, [600, 520], [600, 300], [726, 166], [852, 300], [852, 520]); for (let u = 616; u < 850; u += 17) k.line(k.alpha(p.ink, 0.2), 2.5, [u, 166 + Math.abs(u - 726) * 1.06], [u, 520]);
        k.line(p.pale, 13, [586, 316], [726, 158], [866, 316]); k.rect(p.pale, 596, 300, 10, 222); k.rect(p.pale, 846, 300, 10, 222); k.poly(p.pale, [702, 262], [702, 226], [726, 206], [750, 226], [750, 262]); k.rect(panes(k), 710, 230, 32, 26);
        k.poly(p.pale, [632, 524], [632, 370], [668, 332], [784, 332], [820, 370], [820, 524]); k.poly(p.ink, [642, 524], [642, 376], [674, 342], [778, 342], [810, 376], [810, 524]); k.poly(k.lit ? p.glow : p.sky[3], [696, 490], [696, 420], [712, 404], [744, 404], [756, 420], [756, 490]); if (k.lit) k.glow(p.glow, 726, 440, 130, 0.45);
        // The road in, stone walls, big near trees.
        k.poly(k.mix(p.pale, p.near, 0.3), [642, 524], [810, 524], [1040, 800], [600, 800], [610, 700]); k.land(p.near, [[840, 520], [960, 540], [1280, 500]]); k.poly(k.mix(p.pale, p.near, 0.3), [642, 522], [810, 522], [1120, 800], [700, 800]);
        k.poly(p.near, [590, 528], [644, 524], [712, 800], [520, 800], [590, 690]);
        k.rect(p.ink, 1106, 330, 30, 330); leaves(k, 960, 1290, 330, 520, 60, fall(k), 40); leaves(k, 1000, 1290, 640, 760, 30, [k.dark(p.a, 0.3), k.dark(p.b, 0.35)], 24);
        for (let i = 0; i < 16; i++) k.disc(k.alpha(p.pale, 0.35), rnd(150, 560), rnd(640, 790), rnd(20, 60), 4); for (const [u, v, r] of [[300, 720, 40], [430, 764, 54], [180, 776, 50]]) k.dome(p.near, u, v, r, r * 0.5);
      } },
      { name: 'Stowe village', sun: [800, 90], draw(k) {
        const { p } = k, x = 660;
        k.land(k.mix(p.far, p.pale, 0.45), [[0, 400], [160, 350], [330, 330], [470, 300], [560, 292], [640, 246], [720, 230], [780, 196], [830, 214], [900, 208], [980, 262], [1120, 320], [1280, 350]]);
        for (const [u, v, w] of [[590, 300, 9], [770, 220, 10], [830, 240, 13], [900, 230, 10], [970, 280, 11], [1040, 310, 9]]) k.curve(p.pale, w, [u, v], [u + 34, v + 70], [u + 6, v + 130], [u + 40, v + 230]);
        k.land(p.mid, [[0, 440], [300, 400], [700, 440], [1000, 400], [1280, 420]], true); k.pines(p.mid, -10, 1290, 470, 40, 80, 18); k.pines(p.near, -10, 1290, 560, 60, 120, 26);
        k.land(k.mix(p.pale, p.far, 0.22), [[0, 560], [320, 540], [700, 560], [1280, 530]], true);
        // The white church and its tall steeple.
        k.poly(k.dark(p.c, 0.2), [x - 8, 414], [x + 190, 414], [x + 216, 500], [x + 40, 500]); k.rect(k.dark(p.pale, 0.2), x + 60, 498, 150, 110); for (let i = 0; i < 4; i++) k.rect(panes(k), x + 78 + i * 33, 516, 15, 60);
        k.poly(p.pale, [x - 78, 610], [x - 78, 490], [x, 412], [x + 78, 490], [x + 78, 610]); k.line(k.dark(p.pale, 0.35), 5, [x - 84, 494], [x, 408], [x + 84, 494]); arch(k, p.b, x, 610, 36, 78); for (const s of [-48, 48]) k.rect(panes(k), x + s - 8, 522, 16, 54);
        block(k, p.pale, x, 300, 64, 440); clock(k, x, 346, 19); k.rect(p.pale, x - 40, 292, 80, 11); block(k, p.pale, x, 218, 50, 294); for (const s of [-12, 12]) arch(k, p.ink, x + s, 286, 15, 54); k.rect(p.pale, x - 32, 210, 64, 10); spire(k, p.pale, x, 62, 48, 212); k.rect(p.a, x - 1.5, 42, 3, 24); k.disc(p.a, x, 44, 5);
        // Village houses with snow on the roofs.
        for (const [u, w, h, q] of [[60, 130, 76, p.b], [250, 150, 86, p.a], [440, 110, 66, p.c], [930, 140, 80, p.b], [1110, 150, 84, p.a]]) { house(k, q, p.pale, u, 630, w, h, 46); k.rect(k.dark(q, 0.4), u + w * 0.68, 630 - h - 62, 14, 34); if (k.lit) k.glow(p.glow, u + w / 2, 600, 90, 0.35); }
        k.land(p.pale, [[0, 640], [260, 612], [640, 624], [940, 614], [1280, 640]], true); k.land(k.mix(p.pale, p.far, 0.3), [[0, 700], [300, 730], [700, 690], [1280, 740]], true);
        for (let u = -10; u < 1290; u += 62) k.rect(k.dark(p.c, 0.4), u, 690 + Math.sin(u / 200) * 8, 9, 62); for (const v of [704, 726]) k.curve(k.dark(p.c, 0.4), 6, ...Array.from({ length: 14 }, (_, i) => [i * 100 - 10, v + Math.sin(i / 2) * 8]));
        k.pine(p.near, 60, 790, 300); k.pine(p.near, 1220, 796, 330);
      } },
    ] },

    massachusetts: { name: 'Massachusetts', base: 345, scheme: 'square', scenes: [
      { name: 'Boston skyline', sun: [586, 96], draw(k) {
        const { p } = k;
        k.city(p.far, -10, 1290, 430, 560); k.city(p.mid, -10, 1290, 470, 590, { gap: [600, 850] });
        // Custom House Tower and the State House dome.
        block(k, p.a, 556, 330, 46, 640); k.windows(533, 390, 40, 220, 0.4); spire(k, p.c, 556, 256, 46, 332); clock(k, 556, 356, 13);
        k.rect(p.b, 290, 560, 150, 90); k.rect(p.pale, 336, 520, 58, 44); k.dome(p.a, 365, 522, 32, 42); k.rect(p.a, 363, 462, 4, 22); grid(k, panes(k), 290, 566, 150, 70, 7, 2, 10, 20);
        // 200 Clarendon: a thin sheet of glass with a groove down its edge.
        k.poly(k.light(p.far, 0.45), [632, 700], [632, 92], [700, 84], [700, 700]); k.poly(k.dark(p.far, 0.15), [700, 84], [722, 96], [722, 700], [700, 700]); k.rect(k.dark(p.far, 0.3), 664, 88, 5, 612); for (let y = 110; y < 640; y += 17) k.rect(k.alpha(p.water, 0.28), 632, y, 68, 2.5); k.windows(632, 110, 66, 540, 0.3); k.poly(k.alpha(p.pale, 0.3), [632, 260], [700, 170], [700, 300], [632, 390]);
        // The Prudential Tower.
        block(k, p.b, 797, 150, 82, 700); for (let u = 762; u < 838; u += 9) k.rect(k.alpha(p.ink, 0.25), u, 160, 2.5, 520); for (const y of [150, 292, 440]) k.rect(k.dark(p.b, 0.45), 756, y, 82, 11); k.windows(756, 164, 80, 480, 0.45); k.rect(p.b, 772, 136, 50, 15); k.rect(p.pale, 795, 62, 4, 76); k.disc(p.a, 797, 60, 4);
        // 111 Huntington's crown.
        block(k, p.c, 900, 270, 76, 700, 0.4); k.ring(p.c, 5, 900, 270, 34, 36, Math.PI, 0); for (const s of [-18, 0, 18]) k.rect(p.c, 898 + s, 240, 4, 32);
        // Back Bay brownstones and the riverbank trees.
        k.rect(k.dark(p.near, 0.3), 0, 622, 1280, 80);
        for (let i = 0; i < 21; i++) { const u = i * 62 - 8, h = 92 + (i * 29) % 26, q = k.dark([p.a, p.c, p.a][i % 3], 0.42); k.rect(q, u, 700 - h, 58, h); k.poly(p.ink, [u, 701 - h], [u + 9, 682 - h], [u + 49, 682 - h], [u + 58, 701 - h]); grid(k, panes(k), u, 704 - h, 58, h - 14, 3, 3, 8, 15); }
        leaves(k, -10, 1290, 686, 704, 60, [p.near, k.dark(p.near, 0.3)], 17); k.water();
        k.reflect(712, () => { k.rect(p.a, 632, 600, 90, 112); k.rect(p.b, 756, 600, 82, 112); }, 0.3);
        sailboat(k, 250, 766, 76, p.b); sailboat(k, 480, 742, 48, p.c); sailboat(k, 1010, 770, 84, p.b);
      } },
      { name: 'Mayflower II, Plymouth', sun: [806, 78], draw(k) {
        const { p } = k;
        k.land(p.far, [[0, 500], [300, 470], [700, 505], [1000, 460], [1280, 480]], true); k.land(p.mid, [[0, 560], [260, 540], [600, 570], [1000, 530], [1280, 540]], true);
        for (const [u, w] of [[60, 70], [170, 60], [280, 76], [1010, 70], [1120, 80]]) house(k, k.dark(p.pale, 0.2), p.near, u, 590, w, 34, 22); spire(k, p.pale, 400, 430, 20, 520); block(k, p.pale, 400, 518, 24, 590);
        k.water(582); k.reflect(674, () => k.poly(p.b, [400, 560], [960, 560], [880, 676], [470, 676]), 0.2);
        ship(k, 672, 664, 480, p.b); surf(k, 674, 12, 440, 900);
        // Plymouth's wharf.
        k.rect(k.dark(p.c, 0.45), 0, 736, 330, 14); for (let u = 10; u < 330; u += 44) k.rect(p.ink, u, 748, 13, 60); for (let u = 14; u < 330; u += 60) k.rect(k.dark(p.c, 0.45), u, 700, 8, 38); k.rect(k.dark(p.c, 0.45), 0, 698, 330, 6);
      } },
      { name: 'Whales off Cape Cod', sun: [600, 104], draw(k) {
        const { p, rnd } = k;
        k.land(k.light(p.a, 0.2), [[0, 448], [160, 420], [330, 440], [520, 424], [760, 446], [980, 420], [1280, 436]], true); k.land(p.mid, [[0, 452], [220, 440], [420, 454], [900, 446], [1280, 450]], true);
        lighthouse(k, 1010, 330, 436, 20, 28, p.pale, p.ink); house(k, p.pale, p.b, 1040, 440, 70, 26, 20);
        k.water(452);
        // A humpback leaping: dark back, pale grooved belly, long flipper.
        const back = k.lit ? k.mix(p.far, p.pale, 0.16) : k.mix(p.near, p.mid, 0.45), g = p.pale;
        k.blob(back, [520, 640], [510, 500], [540, 350], [600, 200], [672, 112], [738, 84], [776, 96], [772, 128], [752, 210], [742, 330], [752, 460], [790, 640], [520, 640]);
        k.blob(g, [776, 98], [774, 128], [752, 212], [742, 330], [752, 460], [792, 640], [700, 640], [664, 500], [662, 350], [684, 230], [724, 146], [776, 98]);
        for (let i = 1; i < 6; i++) k.curve(k.alpha(p.near, 0.6), 3.5, [768 - i * 3, 128 + i * 9], [750 - i * 13, 230], [741 - i * 13, 340], [748 - i * 14, 470], [780 - i * 15, 620]);
        k.curve(k.dark(back, 0.4), 4, [776, 98], [720, 140], [682, 188]); k.disc(p.pale, 664, 198, 6); k.disc(p.ink, 665, 198, 3); for (const [u, v] of [[700, 106], [676, 124], [654, 146], [724, 96]]) k.disc(k.light(back, 0.4), u, v, 5);
        k.blob(back, [672, 300], [640, 330], [560, 380], [490, 390], [440, 366], [452, 402], [520, 430], [610, 420], [676, 376], [672, 300]); k.curve(p.pale, 6, [450, 392], [520, 420], [606, 408], [664, 370]);
        k.blob(back, [740, 300], [790, 330], [840, 390], [858, 440], [820, 420], [770, 390], [738, 360], [740, 300]);
        k.blob(k.dark(back, 0.2), [534, 380], [500, 420], [516, 440], [528, 440], [534, 380]);
        for (let i = 0; i < 60; i++) { const u = rnd(430, 880), d = 1 - Math.abs(u - 655) / 240; k.disc(k.alpha(p.pale, 0.6), u, 640 - rnd(0, 90) * d, rnd(8, 30), rnd(6, 20)); } for (let i = 0; i < 44; i++) k.disc(p.pale, rnd(420, 900), rnd(440, 600), rnd(2, 5)); surf(k, 652, 26, 400, 920);
        // Another's tail, further off.
        k.poly(p.near, [206, 660], [224, 590], [150, 566], [120, 524], [180, 530], [238, 560], [296, 530], [356, 524], [326, 566], [252, 590], [270, 660]); surf(k, 662, 8, 180, 300);
        k.poly(p.near, [1096, 640], [1104, 600], [1060, 584], [1046, 560], [1090, 566], [1112, 580], [1134, 566], [1178, 560], [1164, 584], [1120, 600], [1128, 640]); surf(k, 642, 6, 1070, 1150);
        for (const [u, v, s] of [[820, 100, 15], [838, 140, 11], [815, 200, 13]]) k.curve(p.pale, 3.5, [u - s, v - s * 0.5], [u - s * 0.4, v - s * 0.7], [u, v], [u + s * 0.4, v - s * 0.7], [u + s, v - s * 0.5]);
      } },
    ] },

    rhodeisland: { name: 'Rhode Island', base: 275, scheme: 'analogous', scenes: [
      { name: 'Providence skyline', sun: [806, 110], draw(k) {
        const { p } = k, x = 680;
        k.land(p.far, [[0, 500], [280, 450], [620, 500], [1280, 470]], true); k.city(p.far, 420, 1290, 400, 520); k.city(p.mid, 460, 1290, 420, 570, { gap: [590, 860] }); k.city(p.mid, -10, 230, 520, 590);
        // The State House on its hill: marble dome and four small ones.
        k.rect(p.pale, 236, 520, 230, 80); grid(k, panes(k), 236, 526, 230, 70, 10, 2, 9, 20); for (const u of [286, 416]) { k.rect(p.pale, u - 14, 482, 28, 40); k.dome(p.pale, u, 484, 15, 20); } k.rect(k.dark(p.pale, 0.2), 316, 440, 70, 82); for (let i = 0; i < 6; i++) k.rect(p.pale, 318 + i * 12, 446, 5, 60); k.dome(p.pale, 351, 442, 36, 52); k.rect(p.pale, 346, 372, 10, 22); k.disc(p.a, 351, 368, 5);
        // The Industrial Trust tower, stepping up to its lantern.
        for (const [w, t] of [[190, 400], [146, 310], [108, 226], [78, 164], [50, 124]]) { block(k, p.a, x, t, w, 690, 0.35); k.rect(k.light(p.a, 0.4), x - w / 2, t, w, 5); } for (let u = x - 28; u < x + 34; u += 14) k.rect(k.alpha(p.ink, 0.3), u, 180, 5, 210); k.rect(p.b, x - 15, 92, 30, 33); k.poly(p.b, [x - 19, 94], [x, 62], [x + 19, 94]); k.rect(p.pale, x - 1.5, 40, 3, 26); if (k.lit) k.glow(p.glow, x, 100, 70, 0.8);
        block(k, k.light(p.c, 0.1), 812, 230, 74, 690, 0.4); block(k, p.b, 890, 300, 84, 690, 0.4); k.poly(p.b, [848, 301], [890, 262], [932, 301]); block(k, k.dark(p.c, 0.15), 556, 340, 70, 690, 0.4);
        // A stone footbridge over the river, and WaterFire's burning braziers.
        k.water(650); const st = k.mix(p.near, p.far, 0.45); k.poly(st, [0, 612], [320, 598], [660, 588], [1000, 598], [1280, 612], [1280, 692], [0, 692]); for (const u of [150, 410, 670, 930, 1190]) { k.dome(k.dark(p.water, 0.5), u, 693, 104, 74); k.ring(k.light(st, 0.35), 6, u, 693, 107, 77, Math.PI, 0); } k.curve(k.light(st, 0.4), 7, [0, 610], [320, 596], [660, 586], [1000, 596], [1280, 610]); k.water(690);
        for (const [u, v, s] of [[110, 728, 0.8], [290, 746, 1], [500, 766, 1.25], [860, 766, 1.25], [1060, 746, 1], [1210, 728, 0.8]]) { k.glow(p.glow, u, v - 20 * s, 95 * s, k.lit ? 0.75 : 0.35); k.poly(p.ink, [u - 18 * s, v - 10 * s], [u + 18 * s, v - 10 * s], [u + 9 * s, v + 6 * s], [u - 9 * s, v + 6 * s]); k.blob(p.a, [u - 15 * s, v - 10 * s], [u - 20 * s, v - 28 * s], [u - 4 * s, v - 40 * s], [u, v - 62 * s], [u + 10 * s, v - 38 * s], [u + 19 * s, v - 26 * s], [u + 15 * s, v - 10 * s], [u - 15 * s, v - 10 * s]); k.blob(p.glow, [u - 8 * s, v - 10 * s], [u - 9 * s, v - 24 * s], [u + 1 * s, v - 40 * s], [u + 10 * s, v - 22 * s], [u + 8 * s, v - 10 * s], [u - 8 * s, v - 10 * s]); k.rect(k.alpha(p.glow, 0.4), u - 12 * s, v + 9 * s, 24 * s, 3); k.rect(k.alpha(p.glow, 0.25), u - 8 * s, v + 17 * s, 16 * s, 3); }
      } },
      { name: 'Newport Pell Bridge', sun: [598, 92], draw(k) {
        const { p } = k, deck = u => 452 - 46 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u + 60) / 1960)));
        k.land(p.far, [[0, 540], [260, 516], [560, 540], [900, 510], [1280, 530]], true); k.water(552);
        const t0 = 700, t1 = 1236, cable = (u0, v0, u1, v1, sag) => { const f = s => [u0 + (u1 - u0) * s, v0 + (v1 - v0) * s + sag * 4 * s * (1 - s)]; for (let i = 1; i < 30; i++) { const [u, v] = f(i / 30); k.line(k.alpha(p.pale, 0.6), 1.6, [u, v], [u, deck(u)]); } k.line(p.pale, 5, ...Array.from({ length: 31 }, (_, i) => f(i / 30))); };
        for (const u of [60, 170, 280]) taper(k, k.dark(p.b, 0.25), u, deck(u), 12, 600, 26);
        cable(t0, 84, 250, deck(250), 62); cable(t0, 84, t1, 84, 280); cable(t1, 84, 1500, 330, 40);
        k.line(p.a, 13, ...Array.from({ length: 27 }, (_, i) => [i * 50 - 10, deck(i * 50 - 10) + 5])); k.line(k.dark(p.a, 0.4), 6, ...Array.from({ length: 27 }, (_, i) => [i * 50 - 10, deck(i * 50 - 10) + 15]));
        // Towers with pointed openings.
        for (const u of [t0, t1]) { k.poly(p.near, [u - 72, 640], [u - 58, 580], [u + 58, 580], [u + 72, 640]); for (const s of [-1, 1]) k.poly(s < 0 ? p.b : k.dark(p.b, 0.2), [u + s * 24, 76], [u + s * 40, 76], [u + s * 54, 584], [u + s * 32, 584]); for (const [v, h, w] of [[76, 24, 38], [220, 20, 42], [430, 24, 46]]) { k.rect(p.b, u - w, v, w * 2, h); k.poly(p.b, [u - w + 12, v + h - 1], [u - w + 12, v + h + 34], [u, v + h - 1]); k.poly(k.dark(p.b, 0.2), [u + w - 12, v + h - 1], [u + w - 12, v + h + 34], [u, v + h - 1]); } for (const s of [-1, 1]) { k.rect(p.pale, u + s * 32 - 3, 56, 6, 20); if (k.lit) k.glow(p.glow, u + s * 32, 56, 26, 0.9); } }
        if (k.lit) for (let u = 20; u < 1280; u += 46) k.disc(p.glow, u, deck(u) - 5, 3);
        for (const u of [t0, t1]) surf(k, 640, 6, u - 80, u + 80);
        sailboat(k, 470, 640, 90, p.c); sailboat(k, 900, 740, 210, p.c); sailboat(k, 240, 758, 250, p.b); surf(k, 782, 8, 120, 380); surf(k, 762, 7, 800, 1020);
      } },
      { name: 'The Breakers', sun: [802, 60], draw(k) {
        const { p, rnd } = k, st = p.pale, sh = k.dark(p.pale, 0.24), o = k.lit ? p.glow : k.dark(p.near, 0.2);
        k.land(p.far, [[0, 470], [280, 450], [560, 470], [1280, 450]], true); k.water(490); leaves(k, 300, 1290, 400, 450, 70, [p.mid, k.dark(p.mid, 0.2)], 34);
        k.rect(sh, 440, 330, 130, 130); k.rect(st, 432, 324, 138, 9); for (let i = 0; i < 3; i++) arch(k, o, 466 + i * 38, 440, 24, 80);
        // A palace in three stories: arcades in the middle, solid wings, tiled roofs.
        for (const u of [600, 700, 800, 900]) { k.rect(sh, u - 12, 112, 24, 60); k.rect(st, u - 16, 108, 32, 9); }
        k.poly(p.b, [560, 192], [610, 146], [960, 146], [1006, 192]); k.rect(st, 556, 190, 454, 280); k.rect(sh, 556, 186, 454, 8);
        k.rect(sh, 676, 200, 212, 270); for (const [v, h] of [[290, 78], [386, 82]]) { for (let i = 0; i < 5; i++) arch(k, o, 698 + i * 42, v, 30, h); k.rect(st, 672, v + 3, 220, 8); } for (let i = 0; i < 5; i++) k.rect(o, 690 + i * 42, 206 - 4, 16, 6);
        for (const u of [546, 884]) { k.poly(p.b, [u - 10, 184], [u + 30, 134], [u + 110, 134], [u + 148, 184]); k.poly(k.dark(p.b, 0.3), [u + 80, 134], [u + 110, 134], [u + 148, 184], [u + 104, 184]); k.rect(st, u, 182, 138, 288); k.rect(sh, u + 112, 190, 26, 280); k.rect(sh, u - 8, 180, 154, 9); for (const v of [284, 384]) k.rect(sh, u, v, 138, 6); grid(k, o, u, 192, 116, 90, 3, 1, 17, 44); for (let i = 0; i < 3; i++) arch(k, o, u + 20 + i * 38, 372, 20, 66); for (let i = 0; i < 3; i++) arch(k, o, u + 20 + i * 38, 462, 22, 62); }
        for (let i = 0; i < 5; i++) arch(k, o, 698 + i * 42, 462, 30, 66); if (k.lit) k.glow(p.glow, 780, 380, 210, 0.25);
        k.rect(st, 410, 466, 700, 12); for (let u = 414; u < 1108; u += 14) k.rect(st, u, 452, 5, 16); k.rect(st, 410, 448, 700, 5);
        // The lawn, the Cliff Walk and the sea.
        k.land(k.mix(p.mid, p.c, 0.3), [[200, 560], [320, 500], [460, 476], [900, 474], [1280, 480]]);
        k.poly(p.near, [170, 720], [214, 600], [300, 544], [420, 560], [560, 536], [760, 562], [960, 540], [1280, 556], [1280, 740], [1040, 706], [860, 732], [640, 700], [420, 734]); crag(k, p.near, 270, 1200, 590, 690, 44); k.land(k.dark(p.water, 0.2), Array.from({ length: 28 }, (_, i) => [i * 50 - 20, 706 + Math.sin(i * 0.8) * 8]), true);
        k.curve(k.light(p.near, 0.55), 6, [290, 548], [420, 556], [560, 532], [760, 558], [960, 536], [1280, 552]); surf(k, 716, 34, 170, 1280); surf(k, 756, 14); sailboat(k, 90, 660, 60, p.b);
      } },
    ] },

    connecticut: { name: 'Connecticut', base: 310, scheme: 'square', scenes: [
      { name: 'Hartford skyline', sun: [590, 96], draw(k) {
        const { p } = k, x = 690;
        k.land(p.far, [[0, 500], [300, 470], [700, 510], [1280, 460]], true); k.city(p.far, -10, 1290, 430, 530); k.city(p.mid, 420, 1290, 440, 570, { gap: [560, 900] });
        // The Capitol: marble gothic with a gilded dome.
        const u = 300; k.rect(p.pale, u - 120, 530, 240, 110); grid(k, panes(k), u - 120, 540, 240, 90, 11, 2, 9, 24); for (const s of [-1, 1]) { spire(k, p.pale, u + s * 108, 460, 24, 532); spire(k, p.pale, u + s * 44, 440, 20, 532); } k.poly(p.pale, [u - 44, 532], [u, 470], [u + 44, 532]); block(k, p.pale, u, 420, 58, 540); for (const s of [-15, 0, 15]) arch(k, p.near, u + s, 476, 9, 44); k.dome(p.a, u, 421, 32, 56); k.rect(p.a, u - 3, 340, 6, 28);
        block(k, k.light(p.mid, 0.2), 588, 250, 84, 660, 0.45); block(k, p.c, 800, 210, 80, 660, 0.4); k.poly(p.c, [760, 211], [778, 176], [822, 176], [840, 211]); block(k, k.dark(p.b, 0.15), 896, 300, 70, 660, 0.4); spire(k, k.dark(p.b, 0.15), 896, 240, 70, 302);
        // Travelers Tower.
        block(k, p.b, x, 420, 140, 680, 0.4); block(k, p.pale, x, 236, 74, 680); grid(k, panes(k), x - 37, 260, 50, 400, 3, 16, 7, 13); k.rect(p.pale, x - 43, 230, 86, 9); for (const s of [-22, 0, 22]) arch(k, p.near, x + s, 292, 13, 50); block(k, p.pale, x, 182, 58, 232); for (const s of [-15, 0, 15]) k.rect(p.near, x + s - 4, 192, 8, 34); taper(k, p.a, x, 104, 16, 184, 64); block(k, p.pale, x, 82, 16, 106); k.dome(p.a, x, 83, 11, 14); k.rect(p.a, x - 1.5, 48, 3, 24); if (k.lit) k.glow(p.glow, x, 90, 60, 0.8);
        // The Phoenix "boat building": two curved glass sides.
        k.blob(k.mix(p.c, p.pale, 0.3), [880, 470], [880, 470], [1000, 440], [1130, 470], [1130, 470], [1112, 670], [1112, 670], [900, 670], [900, 670], [880, 470]); for (let v = 484; v < 664; v += 18) k.curve(k.alpha(p.ink, 0.4), 4, [888, v], [1000, v - 10], [1122, v]);
        // The Bulkeley Bridge.
        k.water(660); const st = k.mix(p.near, p.a, 0.3); k.rect(st, 0, 622, 1280, 84); for (let i = 0; i < 8; i++) { const a = 80 + i * 164; k.dome(k.dark(p.water, 0.45), a, 707, 68, 66); k.ring(k.light(st, 0.3), 5, a, 707, 70, 68, Math.PI, 0); } k.rect(k.light(st, 0.35), 0, 618, 1280, 8); for (let i = 0; i < 16; i++) { k.rect(p.ink, 34 + i * 82, 590, 3, 30); k.disc(k.lit ? p.glow : p.pale, 35 + i * 82, 588, 5); if (k.lit) k.glow(p.glow, 35 + i * 82, 588, 26, 0.6); } k.water(704);
        // A rowing crew.
        k.poly(p.pale, [420, 762], [840, 756], [860, 760], [830, 770], [450, 772]); for (let i = 0; i < 4; i++) { const a = 500 + i * 80; k.line(p.b, 11, [a, 758], [a + 10, 736]); k.disc(p.a, a + 13, 726, 8); k.line(p.pale, 3, [a + 14, 748], [a - 34, 784]); }
      } },
      { name: 'Mystic drawbridge', sun: [600, 90], draw(k) {
        const { p } = k, H = [752, 566], P = [700, 296], L = [0.42, -0.907], go = ([a, b], t) => [a + L[0] * t, b + L[1] * t], st = p.a, sd = k.dark(p.a, 0.3);
        k.land(p.far, [[0, 480], [300, 440], [620, 470], [1000, 430], [1280, 450]], true); leaves(k, -10, 1290, 480, 540, 80, [p.mid, k.dark(p.mid, 0.2)], 30);
        // Village on both banks.
        spire(k, p.pale, 230, 320, 28, 450); block(k, p.pale, 230, 448, 34, 580); for (const [u, w, h, q] of [[-10, 96, 80, p.b], [96, 100, 96, p.pale], [262, 100, 88, p.c], [372, 90, 104, p.pale], [470, 80, 76, p.b], [1010, 90, 90, p.pale], [1106, 90, 76, p.b], [1200, 96, 100, p.pale]]) house(k, k.dark(q, 0.14), p.near, u, 612, w, h, 34);
        k.water(612); k.rect(k.dark(p.c, 0.45), 0, 600, 560, 16); for (let u = 10; u < 560; u += 50) k.rect(p.ink, u, 612, 10, 34); k.rect(k.dark(p.c, 0.45), 980, 600, 310, 16);
        // A schooner waiting to pass.
        k.line(p.near, 7, [930, 660], [930, 330]); k.line(p.near, 7, [1040, 660], [1040, 300]); k.poly(p.pale, [936, 350], [936, 620], [1024, 620], [1000, 392]); k.poly(p.pale, [1046, 320], [1046, 620], [1160, 620], [1120, 380]); k.poly(k.dark(p.pale, 0.2), [922, 350], [922, 610], [836, 640]); k.poly(p.b, [830, 646], [1170, 640], [1140, 692], [880, 692]); k.line(p.pale, 5, [834, 652], [1164, 648]);
        // Concrete pier, the frame, and the rocking beam with its great counterweight.
        k.poly(p.near, [540, 580], [780, 580], [796, 700], [524, 700]); k.rect(k.light(p.near, 0.3), 532, 566, 256, 18); k.rect(k.dark(p.c, 0.3), 0, 560, 560, 16); for (let u = 6; u < 560; u += 28) k.rect(st, u, 532, 4, 30); k.rect(st, 0, 530, 560, 5);
        const beam = (a, b, w, color) => k.line(color, w, a, b);
        for (const dx of [16, 0]) { const c = dx ? sd : st, m = ([a, b]) => [a + dx, b]; beam(m([626, 566]), m(P), 17, c); beam(m([774, 566]), m(P), 17, c); beam(m([656, 456]), m([744, 456]), 11, c); beam(m([656, 456]), m([770, 560]), 7, c); beam(m([744, 456]), m([632, 560]), 7, c); beam(m(go(P, -170)), m(go(P, 252)), 20, c); beam(m(go(P, 252)), m(go(H, 252)), 7, c); beam(m([P[0] + 34, P[1] - 14]), m(go(P, 120)), 6, c); }
        const [rx, ry] = go(P, -150); k.poly(p.b, [rx - 72, ry - 44], [rx + 34, ry - 2], [rx + 8, ry + 80], [rx - 98, ry + 36]); k.poly(k.dark(p.b, 0.3), [rx + 34, ry - 2], [rx + 56, ry - 6], [rx + 30, ry + 74], [rx + 8, ry + 80]); k.poly(k.light(p.b, 0.25), [rx - 72, ry - 44], [rx - 50, ry - 50], [rx + 56, ry - 6], [rx + 34, ry - 2]); k.disc(p.pale, P[0], P[1], 14); k.disc(p.ink, P[0], P[1], 6);
        // The raised roadway.
        beam(H, go(H, 330), 20, p.b); const n = ([a, b], d) => [a - L[1] * d, b + L[0] * d]; beam(n(H, 34), n(go(H, 330), 34), 8, st); for (let i = 0; i < 10; i++) beam(go(H, i * 33), n(go(H, i * 33 + (i % 2 ? 0 : 33)), 34), 5, st); if (k.lit) for (const q of [go(H, 335), go(P, 256)]) { k.glow(p.glow, ...q, 40, 0.9); k.disc(p.glow, ...q, 6); }
        k.water(694); surf(k, 696, 10, 500, 820);
        k.poly(p.b, [170, 742], [330, 738], [306, 770], [196, 770]); k.rect(p.pale, 170, 738, 160, 6); k.rect(p.pale, 226, 712, 50, 28);
      } },
      { name: 'Gillette Castle', sun: [808, 100], draw(k) {
        const { p, rnd } = k, st = k.light(p.a, 0.12), sd = k.dark(p.a, 0.35);
        k.land(p.far, [[0, 440], [280, 400], [600, 430], [1000, 340], [1280, 370]], true);
        k.land(p.mid, [[120, 640], [340, 480], [520, 380], [620, 344], [800, 340], [960, 372], [1120, 420], [1280, 440]], true);
        // Rough fieldstone, melting like a sandcastle.
        const tower = (u, t, w, b, teeth) => { const q = w / teeth; k.poly(st, [u - w / 2 - 8, b], [u - w / 2, t], ...Array.from({ length: teeth }, (_, i) => { const a = u - w / 2 + i * q, h = 12 + ((i * 7 + w) % 9); return [[a, t - h], [a + q * 0.52, t - h + 3], [a + q * 0.56, t + 3], [a + q, t]]; }).flat(), [u + w / 2 + 8, b]); k.poly(sd, [u + w * 0.2, t + 2], [u + w / 2, t], [u + w / 2 + 8, b], [u + w * 0.24, b]); };
        tower(870, 250, 120, 380, 6); tower(560, 268, 70, 390, 4); tower(800, 190, 90, 380, 5); tower(610, 206, 84, 380, 5); tower(700, 118, 116, 380, 6); tower(668, 262, 210, 384, 10); tower(764, 244, 60, 384, 3);
        k.rect(st, 652, 72, 20, 40); k.rect(sd, 664, 72, 8, 40);
        for (let i = 0; i < 90; i++) { const u = rnd(545, 900), v = rnd(280, 372); k.disc(k.alpha(i % 2 ? p.ink : p.pale, 0.2), u, v, rnd(4, 9), rnd(3, 6)); } for (let i = 0; i < 26; i++) k.disc(k.alpha(i % 2 ? p.ink : p.pale, 0.2), rnd(652, 716), rnd(130, 250), rnd(4, 8), rnd(3, 5));
        const o = panes(k); for (const [u, v] of [[680, 150], [716, 150], [680, 200], [716, 200], [600, 230], [624, 230], [786, 214], [812, 214], [850, 280], [884, 280], [556, 300]]) arch(k, o, u, v + 26, 14, 28); for (let i = 0; i < 6; i++) arch(k, o, 590 + i * 32, 342, 17, 44); if (k.lit) k.glow(p.glow, 700, 270, 190, 0.3);
        for (const [n, y0, y1, f] of [[110, 400, 480, 0.12], [130, 480, 560, 0.25], [150, 560, 650, 0.4]]) for (let i = 0; i < n; i++) { const y = rnd(y0, y1), left = 540 - (y - 370) * 1.75; k.disc(k.dark([p.b, p.c, p.a, p.mid][i % 4], f), rnd(Math.max(-10, left), 1290), y, rnd(18, 36), rnd(20, 40)); }
        leaves(k, -10, 330, 560, 640, 50, [k.dark(p.c, 0.4), p.mid], 28);
        // The Connecticut River and its little car ferry.
        k.water(652); k.reflect(652, () => { for (let i = 0; i < 24; i++) k.disc([p.a, p.b, p.c][i % 3], 330 + i * 42, 620, 34, 36); }, 0.25);
        k.poly(p.pale, [370, 716], [700, 716], [676, 744], [394, 744]); k.rect(p.b, 370, 710, 330, 9); k.line(p.pale, 6, [366, 712], [330, 696]); k.line(p.pale, 6, [704, 712], [740, 696]); k.rect(p.pale, 498, 640, 46, 72); k.rect(p.b, 490, 632, 62, 10); k.rect(panes(k), 504, 648, 34, 18); for (const [u, q] of [[404, p.a], [580, p.c]]) { k.rect(q, u, 692, 78, 16, 5); k.poly(q, [u + 14, 694], [u + 24, 678], [u + 54, 678], [u + 64, 694]); k.disc(p.ink, u + 18, 709, 7); k.disc(p.ink, u + 60, 709, 7); }
      } },
    ] },

    newyork: { name: 'New York', base: 242, scheme: 'complementary', scenes: [
      { name: 'Manhattan skyline', sun: [592, 92], draw(k) {
        const { p } = k, x = 700;
        k.city(p.far, -10, 1290, 340, 480); k.city(p.mid, -10, 1290, 390, 560, { gap: [625, 850] });
        // One World Trade Center: long triangles of glass.
        const w = 400; k.poly(p.c, [w - 40, 700], [w - 40, 640], [w - 26, 330], [w + 26, 330], [w + 40, 640], [w + 40, 700]); k.poly(k.light(p.c, 0.35), [w - 26, 330], [w + 14, 330], [w - 38, 660]); k.poly(k.dark(p.c, 0.3), [w + 26, 330], [w + 40, 640], [w + 40, 700], [w - 6, 700]); k.rect(p.pale, w - 2, 296, 4, 36);
        // The Empire State Building.
        for (const [a, t] of [[186, 520], [140, 440], [112, 250], [84, 206], [56, 180]]) block(k, p.a, x, t, a, 700); for (let i = -4; i <= 4; i++) k.rect(k.alpha(p.ink, 0.28), x + i * 11 - 2, 212 + (Math.abs(i) > 3 ? 44 : 0), 4, 440); k.windows(x - 52, 260, 100, 400, 0.4);
        block(k, p.a, x, 142, 28, 182); k.poly(p.a, [x - 22, 182], [x - 14, 150], [x + 14, 150], [x + 22, 182]); k.rect(k.lit ? p.glow : p.pale, x - 5, 146, 10, 32); k.dome(p.a, x, 143, 14, 16); taper(k, p.pale, x, 44, 2, 128, 8); if (k.lit) { k.glow(p.glow, x, 160, 80, 0.7); k.glow(p.b, x, 46, 18, 0.9); }
        // The Chrysler Building: stacked arches and a needle.
        const q = 806; block(k, p.b, q, 270, 66, 700, 0.4); block(k, p.b, q, 460, 104, 700, 0.35); for (const [s, a] of [[-1, 271], [1, 271]]) k.poly(p.pale, [q + s * 33, a], [q + s * 46, a - 4], [q + s * 33, a + 10]);
        for (let i = 0; i < 5; i++) { const r = 33 - i * 6, b = 272 - i * 22; k.dome(i % 2 ? k.dark(p.pale, 0.28) : p.pale, q, b, r, r * 1.45); for (const s of i < 4 ? [-0.5, 0, 0.5] : [0]) k.poly(k.lit ? p.glow : k.dark(p.b, 0.55), [q + s * r - 3.5, b - r * (s ? 0.62 : 0.95)], [q + s * r + 3.5, b - r * (s ? 0.62 : 0.95)], [q + s * r, b - r * (s ? 1.02 : 1.35)]); } spire(k, p.pale, q, 88, 14, 180); if (k.lit) k.glow(p.glow, q, 220, 70, 0.4);
        // 432 Park, the slanted Citigroup roof, the UN slab.
        block(k, k.light(p.far, 0.4), 906, 150, 34, 700); grid(k, k.dark(p.far, 0.3), 889, 156, 34, 520, 3, 26, 7, 11); block(k, p.c, 1000, 260, 74, 700, 0.4); k.poly(p.c, [963, 261], [963, 204], [1037, 261]); block(k, p.near, 1110, 470, 60, 700, 0.6);
        k.city(p.near, -10, 1290, 540, 630, { base: 700 }); k.water(690);
        // Brooklyn rooftops with their water tanks.
        k.rect(p.ink, 0, 758, 1280, 42); for (const [u, w2, t] of [[-10, 190, 726], [250, 210, 742], [560, 150, 730], [800, 230, 744], [1120, 170, 722]]) { k.rect(p.ink, u, t, w2, 80); k.windows(u, t + 14, w2, 60, 0.35); } for (const [u, b, s] of [[90, 726, 1.15], [640, 730, 1], [1200, 722, 1.2]]) { const wood = k.dark(p.a, 0.5); for (const d of [-22, -7, 7, 22]) k.rect(p.ink, u + d * s - 2, b - 34 * s, 4, 36 * s); k.rect(wood, u - 27 * s, b - 84 * s, 54 * s, 52 * s); k.rect(k.dark(wood, 0.35), u + 9 * s, b - 84 * s, 18 * s, 52 * s); k.poly(p.ink, [u - 31 * s, b - 83 * s], [u, b - 108 * s], [u + 31 * s, b - 83 * s]); }
      } },
      { name: 'Statue of Liberty', sun: [810, 110], draw(k) {
        const { p } = k, x = 690, g = p.a, d = k.dark(p.a, 0.3), e = k.dark(p.a, 0.16), l = k.light(p.a, 0.35);
        k.city(p.far, -10, 480, 500, 580, { base: 640, much: 0.4 }); block(k, p.far, 300, 440, 34, 640, 0.4); k.rect(p.far, 299, 410, 3, 32); k.city(p.far, 930, 1290, 530, 590, { base: 640 }); k.water(636);
        // The island, the star fort and the pedestal.
        k.poly(p.near, [340, 706], [380, 676], [1010, 676], [1050, 706]); leaves(k, 390, 1000, 664, 676, 50, [p.near, k.dark(p.near, 0.2)], 20); const st = k.dark(p.pale, 0.3);
        k.poly(st, [470, 676], [490, 634], [590, 646], [690, 628], [790, 646], [890, 634], [910, 676]); k.poly(k.dark(st, 0.25), [690, 628], [790, 646], [890, 634], [910, 676], [700, 676]);
        taper(k, st, x, 470, 108, 640, 152); k.rect(p.pale, x - 64, 460, 128, 14); k.rect(p.pale, x - 72, 558, 144, 10); k.rect(k.dark(st, 0.5), x - 38, 492, 76, 52); for (const s of [-29, -10, 10, 29]) k.rect(p.pale, x + s - 4, 492, 8, 52); k.rect(p.pale, x - 50, 440, 100, 21); if (k.lit) k.glow(p.glow, x, 420, 210, 0.3);
        // The robe, falling in folds.
        k.blob(g, [x - 40, 442], [x - 40, 442], [x - 46, 380], [x - 38, 300], [x - 34, 240], [x - 30, 206], [x - 6, 196], [x + 14, 198], [x + 34, 212], [x + 40, 260], [x + 38, 320], [x + 46, 390], [x + 42, 442], [x + 42, 442], [x - 40, 442]);
        k.blob(d, [x + 12, 442], [x + 12, 442], [x + 20, 360], [x + 14, 290], [x + 24, 210], [x + 34, 212], [x + 40, 260], [x + 38, 320], [x + 46, 390], [x + 42, 442], [x + 42, 442], [x + 12, 442]);
        for (const [a, b, c] of [[-24, -30, -22], [-10, -16, -6], [4, 0, 6]]) k.curve(e, 5, [x + a, 270], [x + b, 350], [x + c, 440]); k.curve(l, 5, [x - 30, 216], [x + 4, 262], [x + 38, 276]); k.curve(e, 6, [x - 30, 230], [x, 280], [x + 38, 296]);
        // The arm and torch.
        k.poly(g, [x - 32, 236], [x - 50, 164], [x - 48, 112], [x - 32, 112], [x - 30, 160], [x - 4, 206]); k.poly(e, [x - 39, 112], [x - 32, 112], [x - 30, 160], [x - 4, 206], [x - 14, 222], [x - 38, 160]); k.poly(g, [x - 50, 112], [x - 45, 88], [x - 35, 88], [x - 30, 112]); k.rect(l, x - 56, 82, 32, 7); k.blob(k.lit ? p.glow : p.pale, [x - 50, 82], [x - 52, 66], [x - 42, 56], [x - 38, 36], [x - 30, 58], [x - 28, 70], [x - 30, 82], [x - 50, 82]); if (k.lit) k.glow(p.glow, x - 40, 66, 85, 0.85);
        // The tablet, the head and seven rays.
        k.poly(l, [x + 26, 246], [x + 54, 232], [x + 66, 296], [x + 38, 310]); k.poly(d, [x + 54, 232], [x + 60, 234], [x + 72, 296], [x + 66, 296]); k.curve(g, 13, [x + 30, 224], [x + 42, 282], [x + 58, 298]);
        k.rect(e, x - 5, 178, 18, 26); k.disc(d, x + 7, 166, 19, 23); k.disc(g, x + 2, 168, 16, 21); for (let i = 0; i < 7; i++) { const a = Math.PI * (1.06 + i * 0.147); k.poly(l, [x + 4 + Math.cos(a - 0.12) * 17, 156 + Math.sin(a - 0.12) * 13], [x + 4 + Math.cos(a) * 44, 156 + Math.sin(a) * 42], [x + 4 + Math.cos(a + 0.12) * 17, 156 + Math.sin(a + 0.12) * 13]); } k.poly(l, [x - 17, 159], [x - 15, 144], [x + 23, 144], [x + 26, 159]);
        // The ferry.
        k.water(704); k.poly(p.b, [180, 742], [440, 742], [414, 776], [204, 776]); k.rect(p.pale, 196, 712, 226, 31); k.rect(p.pale, 220, 686, 176, 27); k.rect(p.b, 284, 660, 44, 27); for (let u = 206; u < 410; u += 22) k.rect(panes(k), u, 720, 13, 12); for (let u = 230; u < 386; u += 22) k.rect(panes(k), u, 693, 13, 11); surf(k, 778, 7, 150, 460);
      } },
      { name: 'Brooklyn Bridge', sun: false, draw(k) {
        const { p, c } = k, x = 690, st = p.a, sd = k.dark(p.a, 0.32);
        k.city(p.far, -10, 1290, 430, 560, { base: 700 }); k.city(p.mid, -10, 1290, 500, 610, { base: 700, gap: [540, 840] }); k.water(640);
        // Roadway decks on either side of the walkway.
        for (const s of [-1, 1]) { k.poly(p.near, [x + s * 60, 566], [x + s * 170, 566], [x + s * 760, 800], [x + s * 330, 800]); }
        // The granite tower with its two pointed arches.
        k.rect(st, x - 132, 96, 264, 500); k.rect(sd, x + 92, 96, 40, 500); k.rect(k.light(st, 0.35), x - 144, 80, 288, 18); k.rect(sd, x - 138, 98, 276, 7); k.rect(st, x - 126, 68, 252, 13);
        for (const s of [-1, 1]) { const u = x + s * 56, hole = (q, g) => { k.c.fillStyle = q; c.beginPath(); c.moveTo(u - 36 - g, 600); c.lineTo(u - 36 - g, 270); c.quadraticCurveTo(u - 34 - g, 196, u, 158 - g * 1.6); c.quadraticCurveTo(u + 34 + g, 196, u + 36 + g, 270); c.lineTo(u + 36 + g, 600); c.closePath(); c.fill(); }; hole(k.light(st, 0.28), 6); hole(p.sky[2], 0); c.save(); c.clip(); k.wash(150, 600, p.sky[1], p.sky[2], p.sky[3]); k.city(p.far, u - 60, u + 60, 420, 500, { base: 600 }); c.restore(); }
        for (let v = 122; v < 590; v += 24) for (const [a, b] of [[-132, -100], [-10, 10], [100, 132]]) k.line(k.alpha(p.ink, 0.16), 2, [x + a, v], [x + b, v]);
        // Main cables sweep toward us, with the web of stays.
        for (const s of [-1, 1]) { const top = [x + s * 118, 84], f = t => [top[0] + s * 640 * t, 84 + 560 * (1 - (1 - t) ** 2) * 0.98 + 60 * t]; for (let i = 1; i < 15; i++) { const [u, v] = f(i / 15); if (v < 760) k.line(k.alpha(p.pale, 0.42), 2, [u, v], [u, 566 + (Math.abs(u - x) - 60) * 0.4]); } for (let i = 1; i < 11; i++) k.line(k.alpha(p.pale, 0.42), 2, [x + s * 118, 100], [x + s * (120 + i * 52), 570 + i * 21]); k.line(p.pale, 7, ...Array.from({ length: 21 }, (_, i) => f(i / 20))); }
        // The boardwalk.
        k.poly(k.light(p.b, 0.12), [x - 50, 560], [x + 50, 560], [x + 330, 800], [x - 330, 800]); for (let i = 0; i < 17; i++) { const t = (i / 17) ** 1.8, v = 562 + 238 * t, h = 50 + 280 * (v - 560) / 240; k.line(k.dark(p.b, 0.45), 1.5 + t * 4, [x - h, v], [x + h, v]); } k.poly(p.pale, [x - 2, 562], [x + 2, 562], [x + 9, 800], [x - 9, 800]);
        for (const s of [-1, 1]) { for (const h of [0.34, 0.18]) k.line(p.ink, 5, [x + s * 50, 562 - 100 * h], [x + s * 330, 800 - 320 * h]); for (let i = 0; i < 9; i++) { const t = (i / 8) ** 1.7, u = x + s * (50 + 280 * t), v = 560 + 240 * t; k.line(p.ink, 3 + t * 5, [u, v], [u, v - 34 - 75 * t]); } for (const t of [0.12, 0.42]) { const u = x + s * (54 + 280 * t), v = 560 + 240 * t, h = 80 + 190 * t; k.line(p.ink, 4 + t * 6, [u, v], [u, v - h]); k.disc(k.lit ? p.glow : p.pale, u, v - h, 7 + t * 14); if (k.lit) k.glow(p.glow, u, v - h, 50 + t * 80, 0.7); } }
      } },
    ] },

    newjersey: { name: 'New Jersey', base: 18, scheme: 'complementary', scenes: [
      { name: 'Jersey City skyline', sun: [600, 90], draw(k) {
        const { p } = k;
        k.city(p.far, -10, 1290, 420, 540); k.city(p.mid, -10, 1290, 440, 580, { gap: [540, 860] });
        // Urby: three boxes, each slid off the one below.
        for (const [u, t, b] of [[574, 470, 690], [560, 350, 472], [582, 232, 352]]) { block(k, k.light(p.c, 0.2), u, t, 72, b); grid(k, panes(k), u - 36, t + 4, 72, b - t - 8, 5, Math.round((b - t) / 18), 7, 9); }
        // 30 Hudson: glass with a stepped, rounded crown.
        block(k, p.a, 690, 250, 98, 700); block(k, p.a, 690, 160, 80, 260); k.dome(p.a, 690, 162, 40, 52); k.poly(k.dark(p.a, 0.22), [706, 112], [730, 140], [730, 164], [706, 164]); for (const s of [-28, -14, 0, 14, 28]) k.rect(k.light(p.a, 0.45), 688 + s, 128 + Math.abs(s) * 0.7, 4, 540); k.windows(644, 180, 92, 500, 0.4); k.rect(p.pale, 688, 74, 4, 40);
        // 99 Hudson: the tallest, with a stepped top.
        block(k, p.pale, 798, 120, 60, 700); block(k, p.pale, 806, 72, 40, 130); block(k, p.pale, 798, 330, 80, 700); for (let v = 140; v < 690; v += 15) k.rect(k.alpha(p.ink, 0.3), 772, v, 52, 4); k.windows(770, 130, 54, 540, 0.45); if (k.lit) k.glow(p.glow, 806, 80, 60, 0.7);
        block(k, p.b, 900, 280, 80, 700, 0.45); block(k, p.b, 1010, 340, 90, 700, 0.45); block(k, p.c, 1120, 300, 76, 700, 0.45); block(k, p.b, 440, 400, 84, 700, 0.45); block(k, p.c, 330, 440, 78, 700, 0.45);
        // The waterfront and the great octagonal clock.
        for (let i = 0; i < 9; i++) house(k, k.dark(p.near, 0.05), p.ink, i * 150 - 20, 700, 130, 40, 10); leaves(k, -10, 1290, 690, 702, 50, [p.near, k.dark(p.near, 0.3)], 15); k.rect(p.ink, 0, 698, 1280, 16);
        const u = 240, v = 590, o = r => Array.from({ length: 8 }, (_, i) => [u + Math.cos((i + 0.5) * Math.PI / 4) * r, v + Math.sin((i + 0.5) * Math.PI / 4) * r]); for (const a of [-60, -20, 20, 60]) k.line(p.ink, 7, [u + a, 640], [u + a, 704]); k.line(p.ink, 4, [u - 60, 704], [u - 20, 660], [u + 20, 704], [u + 60, 660]); k.poly(p.b, ...o(94)); k.poly(p.pale, ...o(82)); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.line(p.ink, i % 3 ? 4 : 7, [u + Math.cos(a) * 58, v + Math.sin(a) * 58], [u + Math.cos(a) * 69, v + Math.sin(a) * 69]); } k.line(p.b, 8, [u, v], [u + 30, v - 26]); k.line(p.b, 6, [u, v], [u - 12, v - 56]); k.disc(p.ink, u, v, 7); if (k.lit) k.glow(p.glow, u, v, 150, 0.5);
        k.water(712); k.reflect(712, () => { k.rect(p.a, 641, 600, 98, 112); k.rect(p.pale, 758, 600, 80, 112); }, 0.3); sailboat(k, 960, 766, 64, p.b);
      } },
      { name: 'Atlantic City Steel Pier', sun: [596, 54], draw(k) {
        const { p, rnd } = k, x = 712, y = 246, R = 178;
        // Casino hotels up the beach.
        for (const [u, t, w, q] of [[40, 420, 96, p.mid], [140, 370, 84, p.far], [232, 340, 60, p.mid], [310, 440, 100, p.far], [412, 480, 80, p.mid]]) block(k, q, u, t, w, 610, 0.5); k.rect(k.light(p.mid, 0.4), 202, 346, 60, 6);
        k.water(560); k.land(k.mix(p.pale, p.far, 0.35), [[-10, 590], [300, 594], [520, 640], [760, 690], [1280, 720]], true); surf(k, 652, 10, 540, 640); surf(k, 694, 14, 700, 1000); surf(k, 716, 10, 980, 1280);
        // The pier on its piles, with rides.
        for (let u = 480; u < 1290; u += 34) k.rect(k.dark(p.c, 0.5), u, 540, 9, 100 + (u - 480) * 0.09); k.rect(p.near, 440, 520, 850, 26); k.rect(k.light(p.c, 0.4), 440, 514, 850, 8);
        k.poly(p.b, [900, 460], [980, 396], [1060, 460]); for (let i = 0; i < 4; i++) k.poly(p.pale, [980, 396], [912 + i * 40, 460], [932 + i * 40, 460]); k.rect(p.a, 980 - 2, 370, 4, 28); k.rect(k.dark(p.b, 0.35), 912, 460, 136, 56); for (const u of [930, 966, 1002, 1034]) k.rect(p.pale, u, 460, 6, 56);
        k.curve(p.a, 8, [1080, 512], [1120, 430], [1160, 330], [1200, 420], [1240, 480], [1290, 380]); for (const [u, v] of [[1110, 460], [1140, 380], [1168, 356], [1200, 420], [1240, 460], [1270, 420]]) k.line(k.alpha(p.pale, 0.7), 3, [u, v], [u, 514]);
        for (const [u, w, q] of [[470, 90, p.b], [838, 56, p.c]]) { k.rect(q, u, 466, w, 50); k.poly(p.pale, [u - 6, 470], [u + 8, 446], [u + w - 8, 446], [u + w + 6, 470]); }
        // The big wheel.
        for (const s of [-1, 1]) k.line(k.dark(p.b, 0.15), 13, [x, y], [x + s * 86, 516]); k.line(k.dark(p.b, 0.15), 8, [x - 48, 396], [x + 48, 396]);
        for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; k.line(k.alpha(p.pale, 0.75), 2.5, [x, y], [x + Math.cos(a) * R, y + Math.sin(a) * R]); } k.ring(p.a, 9, x, y, R); k.ring(p.a, 4, x, y, R - 22); k.ring(p.pale, 3, x, y, 74);
        for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, u = x + Math.cos(a) * R, v = y + Math.sin(a) * R; k.rect([p.b, p.pale, p.c][i % 3], u - 11, v + 2, 22, 20, 6); k.rect(p.ink, u - 7, v + 6, 14, 7); if (k.lit) k.disc(p.glow, u, v, 5); } k.disc(p.b, x, y, 20); k.disc(p.pale, x, y, 9); if (k.lit) k.glow(p.glow, x, y, 230, 0.35);
        // The boardwalk, a railing and a rolling chair.
        k.poly(k.light(p.c, 0.28), [0, 716], [1280, 756], [1280, 800], [0, 800]); for (let i = 0; i < 40; i++) k.line(k.alpha(p.ink, 0.35), 2.5, [i * 40 - 120, 800], [i * 34 - 20, 716 + (i * 34 - 20) * 0.031]); for (const d of [0, 20]) k.line(p.pale, 5, [0, 664 + d], [1280, 704 + d]); for (let u = 6; u < 1280; u += 74) k.rect(p.pale, u, 662 + u * 0.031, 7, 58);
        const h = 380; k.poly(p.b, [h - 46, 752], [h - 40, 712], [h + 40, 712], [h + 48, 752]); k.dome(p.a, h - 4, 690, 54, 34); for (const a of [-44, 36]) k.line(p.ink, 4, [h + a, 690], [h + a, 716]); for (const a of [-30, 32]) { k.ring(p.ink, 5, h + a, 760, 18); k.disc(p.ink, h + a, 760, 4); } k.disc(p.ink, h - 14, 700, 9); k.disc(p.ink, h + 14, 702, 8);
      } },
      { name: 'Cape May Victorians', sun: [576, 80], draw(k) {
        const { p, rnd } = k, trim = p.pale, o = panes(k);
        k.land(p.far, [[0, 470], [300, 450], [700, 470], [1280, 440]], true); leaves(k, -10, 1290, 420, 520, 80, [p.mid, k.dark(p.mid, 0.2)], 44);
        // A painted house: gabled front, corner turret, long porch with lacy trim.
        const vict = (x, w, top, q, roof, turret) => {
          const h = 640 - top, gx = x + w * 0.42, e = top + h * 0.3, porch = 640 - h * 0.27; k.rect(q, x, e, w, 640 - e); k.poly(roof, [x - 12, e], [x + 26, top + h * 0.12], [x + w - 26, top + h * 0.12], [x + w + 12, e]); k.rect(k.dark(q, 0.24), x + w * 0.72, e, w * 0.28, 640 - e); k.rect(k.dark(roof, 0.2), x + w * 0.76, top + h * 0.03, 18, h * 0.12);
          for (let i = 0; i < 9; i++) k.line(k.alpha(p.ink, 0.12), 2, [x, e + 14 + i * 16], [x + w, e + 14 + i * 16]);
          k.poly(q, [gx - w * 0.22, e + 4], [gx, top + h * 0.1], [gx + w * 0.22, e + 4]); k.line(trim, 8, [gx - w * 0.25, e + 6], [gx, top + h * 0.08], [gx + w * 0.25, e + 6]); arch(k, trim, gx, e - 4, 30, 44); arch(k, o, gx, e - 7, 20, 35);
          for (const u of [gx - w * 0.16, gx + w * 0.04, gx + w * 0.24]) { k.rect(trim, u - 4, e + h * 0.09, 32, h * 0.17); k.rect(o, u, e + h * 0.09 + 5, 24, h * 0.17 - 10); }
          if (turret) { const tx = x + (turret < 0 ? 26 : w - 26), r = w * 0.15; k.rect(q, tx - r, top + h * 0.17, r * 2, h * 0.83); k.rect(k.dark(q, 0.3), tx + r * 0.36, top + h * 0.17, r * 0.64, h * 0.83); k.poly(roof, [tx - r - 11, top + h * 0.18], [tx, top - h * 0.06], [tx + r + 11, top + h * 0.18]); k.poly(k.dark(roof, 0.3), [tx + r * 0.3, top + h * 0.18], [tx, top - h * 0.06], [tx + r + 11, top + h * 0.18]); k.rect(trim, tx - r - 11, top + h * 0.17, r * 2 + 22, 8); k.rect(trim, tx - 1.5, top - h * 0.11, 3, h * 0.06); k.disc(trim, tx, top - h * 0.11, 4); for (const v of [0.24, 0.43]) for (const s of [-0.62, 0, 0.62]) { k.rect(trim, tx + s * r - 10, top + h * v - 3, 20, h * 0.13 + 6); k.rect(o, tx + s * r - 7, top + h * v, 14, h * 0.13); } k.rect(trim, tx - r, top + h * 0.4, r * 2, 5); }
          k.poly(roof, [x - 26, porch + 10], [x - 6, porch - 14], [x + w + 6, porch - 14], [x + w + 26, porch + 10]); k.rect(k.dark(q, 0.5), x - 16, porch + 10, w + 32, 640 - porch - 10); k.rect(o, x + w * 0.2, porch + 34, 26, 40); k.rect(o, x + w * 0.66, porch + 34, 26, 40); k.rect(roof, x + w * 0.43, porch + 30, 30, 640 - porch - 30); k.rect(trim, x - 24, porch + 8, w + 48, 9);
          const n = Math.round(w / 48); for (let i = 0; i <= n; i++) { const u = x - 16 + (w + 32) * i / n; k.rect(trim, u - 4, porch + 10, 8, 640 - porch - 10); if (i < n) k.ring(trim, 5, u + (w + 32) / n / 2, porch + 16 + 14, (w + 32) / n / 2 - 2, 14, Math.PI, 0); } k.rect(trim, x - 18, 600, w + 36, 5); for (let u = x - 14; u < x + w + 16; u += 11) k.rect(trim, u, 602, 4, 36); if (k.lit) k.glow(p.glow, x + w / 2, porch + 60, w * 0.6, 0.3);
        };
        vict(40, 190, 360, p.c, k.dark(p.near, 0.2), -1); vict(300, 200, 340, k.light(p.a, 0.3), p.b, 1); vict(912, 220, 210, p.b, k.dark(p.near, 0.2), 1); vict(1180, 160, 330, p.a, p.near, 0); vict(570, 280, 112, p.a, k.mix(p.c, p.b, 0.5), 1);
        // Lawns, hydrangeas, a picket fence and the street.
        k.rect(k.mix(p.mid, p.near, 0.4), 0, 638, 1280, 90); for (let i = 0; i < 120; i++) k.disc([p.b, p.pale, p.c, p.near][i % 4], rnd(0, 1280), rnd(640, 672), rnd(8, 17)); for (let u = 4; u < 1280; u += 20) k.poly(trim, [u, 726], [u, 672], [u + 6, 662], [u + 12, 672], [u + 12, 726]); k.rect(trim, 0, 682, 1280, 5); k.rect(trim, 0, 708, 1280, 5);
        k.rect(k.light(p.near, 0.35), 0, 726, 1280, 18); k.rect(p.near, 0, 742, 1280, 58); for (const u of [270, 880]) { k.rect(p.ink, u - 4, 560, 8, 176); k.disc(k.lit ? p.glow : p.pale, u, 552, 15); k.poly(p.ink, [u - 14, 542], [u, 526], [u + 14, 542]); if (k.lit) k.glow(p.glow, u, 552, 90, 0.7); }
      } },
    ] },

    pennsylvania: { name: 'Pennsylvania', base: 272, scheme: 'complementary', scenes: [
      { name: 'Philadelphia skyline', sun: [606, 90], draw(k) {
        const { p } = k, x = 684, hall = p.pale;
        k.city(p.far, -10, 1290, 400, 520); k.city(p.mid, -10, 1290, 430, 560, { gap: [560, 850] });
        // Comcast Center and the Technology Center beside it.
        block(k, p.c, 576, 250, 66, 690, 0.4); k.rect(k.light(p.c, 0.4), 556, 250, 26, 60); block(k, k.light(p.mid, 0.3), 470, 300, 60, 690, 0.4); k.rect(k.lit ? p.glow : p.pale, 474, 256, 16, 46);
        // One Liberty Place's chevrons and needle, with Two behind.
        const L = (u, t, w, q) => { block(k, q, u, t + 100, w, 690, 0.4); for (const [a, b] of [[0, 0.5], [30, 0.36], [58, 0.22]]) { k.poly(q, [u - w * b, t + 102 - a], [u, t + 58 - a * 0.95], [u + w * b, t + 102 - a]); k.poly(k.dark(q, 0.25), [u, t + 58 - a * 0.95], [u + w * b, t + 102 - a], [u, t + 102 - a]); k.line(k.light(q, 0.5), 3.5, [u - w * b, t + 102 - a], [u, t + 58 - a * 0.95], [u + w * b, t + 102 - a]); } spire(k, k.light(q, 0.4), u, t - 50, 8, t + 6); };
        L(904, 220, 70, k.dark(p.b, 0.15)); L(804, 122, 80, p.b); block(k, p.c, 990, 330, 72, 690, 0.4); block(k, k.light(p.mid, 0.2), 1090, 370, 90, 690, 0.4);
        // City Hall: mansard wings and the tallest masonry tower, with its founder on top.
        k.rect(k.dark(hall, 0.12), x - 150, 560, 300, 130); k.poly(k.dark(p.a, 0.4), [x - 156, 562], [x - 140, 520], [x + 140, 520], [x + 156, 562]); grid(k, panes(k), x - 150, 568, 300, 110, 14, 3, 9, 22); block(k, hall, x, 300, 84, 690); for (const v of [330, 420, 500]) for (const s of [-22, 0, 22]) arch(k, k.dark(p.near, 0.2), x + s, v + 56, 13, 56); k.rect(k.dark(hall, 0.25), x - 48, 296, 96, 8);
        block(k, hall, x, 216, 76, 298); clock(k, x, 256, 27); k.rect(hall, x - 44, 208, 88, 9); block(k, hall, x, 166, 58, 210); for (const s of [-17, 0, 17]) arch(k, k.dark(p.near, 0.2), x + s, 206, 11, 34); k.dome(k.dark(p.a, 0.15), x, 168, 32, 54); block(k, hall, x, 98, 16, 124); k.poly(p.a, [x - 9, 99], [x - 6, 66], [x - 9, 60], [x + 7, 60], [x + 9, 99]); k.disc(p.a, x, 54, 6); k.rect(p.a, x - 11, 47, 22, 3.5); k.line(p.a, 4, [x + 5, 66], [x + 15, 78]);
        k.city(p.near, -10, 1290, 570, 640, { base: 690 }); leaves(k, -10, 1290, 650, 690, 90, [p.near, k.dark(p.near, 0.25)], 24);
        // Boathouse Row, outlined in lights.
        k.rect(p.ink, 0, 716, 1280, 12); for (let i = 0; i < 10; i++) { const u = i * 128 + 8, w = 112, t = 660 - (i * 17) % 20, q = k.dark([p.a, p.pale, p.c][i % 3], 0.3), g = i % 3 === 1; k.rect(q, u, t, w, 58); const roof = g ? [[u - 5, t], [u + 20, t - 28], [u + w - 20, t - 28], [u + w + 5, t]] : [[u - 5, t], [u + w / 2, t - 42], [u + w + 5, t]]; k.poly(p.ink, ...roof); if (i % 4 === 2) spire(k, p.ink, u + 16, t - 62, 26, t); grid(k, panes(k), u, t + 2, w, 24, 4, 1, 12, 14); arch(k, p.ink, u + w / 2, 717, 34, 28); if (k.lit) for (const pts of [roof, [[u, 716], [u, t], [u + w, t], [u + w, 716]]]) k.line(k.alpha(p.glow, 0.85), 2.5, ...pts); }
        k.water(726); k.reflect(726, () => { for (let i = 0; i < 10; i++) k.rect(p.a, i * 128 + 8, 668, 112, 58); }, 0.25); k.poly(p.pale, [330, 772], [600, 768], [612, 772], [596, 780], [350, 781]); k.line(p.b, 10, [450, 768], [458, 748]); k.disc(p.a, 461, 739, 7); k.line(p.pale, 3, [462, 758], [420, 794]);
      } },
      { name: 'Independence Hall', sun: [806, 100], draw(k) {
        const { p } = k, x = 690, br = p.b, bd = k.dark(p.b, 0.3), t = p.pale, td = k.dark(p.pale, 0.25), o = panes(k);
        k.city(p.far, -10, 1290, 400, 520, { base: 640 }); leaves(k, -10, 1290, 470, 600, 120, [p.mid, k.dark(p.mid, 0.2), p.far], 40);
        // The steeple: brick tower, clock, belfry, lantern and spire.
        block(k, br, x, 300, 110, 480); for (const s of [-28, 28]) arch(k, t, x + s, 400, 24, 60), arch(k, o, x + s, 397, 16, 52); k.rect(t, x - 64, 292, 128, 12); k.rect(t, x - 58, 340 - 6, 116, 6);
        block(k, t, x, 222, 84, 294); clock(k, x, 260, 27); k.rect(t, x - 50, 214, 100, 11); for (const s of [-46, 46]) { k.rect(t, x + s - 4, 268, 8, 26); k.disc(t, x + s, 264, 6); }
        block(k, t, x, 150, 60, 216); for (const s of [-16, 16]) arch(k, p.near, x + s, 210, 18, 48); k.rect(t, x - 38, 143, 76, 9); k.dome(td, x, 145, 27, 24); block(k, t, x, 98, 26, 130); k.rect(p.near, x - 6, 104, 10, 20); k.rect(t, x - 17, 94, 34, 6); spire(k, t, x, 46, 20, 96); k.disc(p.a, x, 46, 5); if (k.lit) { k.glow(p.glow, x, 180, 100, 0.4); }
        // The brick hall and its white trim.
        k.poly(k.dark(p.near, 0.15), [440, 446], [482, 398], [898, 398], [940, 446]); k.rect(t, 486, 390, 408, 5); for (let u = 490; u < 894; u += 13) k.rect(t, u, 392, 4, 14); for (const u of [462, 898]) { k.rect(br, u - 10, 356, 44, 94); k.rect(bd, u + 14, 356, 20, 94); k.rect(t, u - 14, 352, 52, 7); }
        k.rect(br, 446, 446, 488, 206); k.rect(bd, 850, 446, 84, 206); k.rect(t, 438, 440, 504, 10); k.rect(t, 446, 548, 488, 6);
        for (let i = 0; i < 9; i++) { const u = 474 + i * 54; for (const [v, h] of [[464, 66], [572, 70]]) if (i !== 4 || v < 500) { k.rect(t, u - 17, v - 4, 34, h + 8); k.rect(o, u - 13, v, 26, h); k.rect(t, u - 1.5, v, 3, h); k.rect(t, u - 13, v + h / 2, 26, 3); } } k.rect(t, x - 28, 560, 56, 92); k.poly(t, [x - 34, 562], [x, 540], [x + 34, 562]); k.rect(p.near, x - 17, 576, 34, 76);
        // Arcades to the side halls.
        for (const s of [-1, 1]) { const u = x + s * 298; k.rect(br, u - 54, 560, 108, 92); k.poly(k.dark(p.near, 0.15), [u - 58, 562], [u - 50, 536], [u + 50, 536], [u + 58, 562]); for (const d of [-34, 0, 34]) arch(k, p.near, u + d, 652, 25, 66), k.ring(t, 3, u + d, 598, 14, 14, Math.PI, 0); const w = x + s * 440; k.rect(s < 0 ? br : bd, w - 88, 500, 176, 152); k.poly(k.dark(p.near, 0.15), [w - 96, 502], [w - 70, 452], [w + 70, 452], [w + 96, 502]); k.rect(t, w - 94, 498, 188, 8); for (let i = 0; i < 4; i++) for (const v of [520, 590]) { k.rect(t, w - 76 + i * 42, v - 3, 26, 46); k.rect(o, w - 73 + i * 42, v, 20, 40); } }
        // The lawn, brick path and shade trees.
        k.land(k.mix(p.mid, p.near, 0.3), [[0, 650], [1280, 650]]); k.poly(k.light(p.b, 0.3), [x - 30, 652], [x + 30, 652], [x + 220, 800], [x - 220, 800]); for (let i = 1; i < 9; i++) { const v = 652 + 148 * (i / 9) ** 1.6, h = 30 + 190 * (v - 652) / 148; k.line(k.alpha(p.ink, 0.25), 2, [x - h, v], [x + h, v]); }
        for (const u of [60, 1250]) { k.rect(p.ink, u - 12, 560, 24, 200); leaves(k, u - 130, u + 130, 420, 620, 60, [p.near, k.dark(p.near, 0.25), k.light(p.near, 0.12)], 46); } for (const s of [-1, 1]) for (const [d, v, h] of [[80, 690, 80], [190, 770, 130]]) { const u = x + s * d; k.rect(p.ink, u - 3, v - h, 6, h); k.disc(k.lit ? p.glow : p.pale, u, v - h, h * 0.1); if (k.lit) k.glow(p.glow, u, v - h, h * 0.8, 0.7); }
      } },
      { name: 'Fallingwater', sun: false, draw(k) {
        const { p, rnd } = k, t = p.pale, td = k.dark(p.pale, 0.34), s0 = k.dark(p.a, 0.35), o = k.lit ? p.glow : k.dark(p.near, 0.3);
        k.land(p.far, [[0, 250], [300, 300], [560, 190], [900, 110], [1280, 90]], true);
        for (let i = 0; i < 26; i++) { const u = rnd(-10, 1290), h = rnd(8, 18); if (u > 900 || u < 520) k.rect(k.dark(p.mid, 0.25), u, u < 540 ? 340 : 90, h, 400); } leaves(k, 860, 1290, 60, 300, 70, [p.mid, k.dark(p.mid, 0.25), k.dark(p.b, 0.35)], 50); leaves(k, -10, 560, 320, 500, 80, [p.mid, k.dark(p.mid, 0.25), k.dark(p.b, 0.4)], 46); k.rect(k.dark(p.mid, 0.4), 0, 460, 1280, 140);
        // The stone chimney core.
        const stone = (u, v, w, h) => { k.rect(s0, u, v, w, h); for (let y = v + 5; y < v + h; y += 13) for (let a = u; a < u + w - 6;) { const b = Math.min(rnd(16, 44), u + w - a); k.rect(k.light(s0, rnd(0.04, 0.34)), a + 1.5, y, b - 3, 7); a += b; } k.rect(k.alpha(p.ink, 0.28), u + w * 0.74, v, w * 0.26, h); };
        stone(690, 82, 84, 440); stone(800, 150, 110, 370); stone(620, 270, 34, 250);
        // Glass, then slabs of terrace sliding past each other.
        const glass = (u, v, w, h) => { k.rect(o, u, v, w, h); for (let a = u; a <= u + w; a += 20) k.rect(k.dark(p.b, 0.3), a, v, 3, h); k.rect(k.dark(p.b, 0.3), u, v + h / 2, w, 3); }, slab = (u, v, w, h) => { k.rect(t, u, v, w, h, 5); k.rect(td, u + 4, v + h - 3, w - 8, 11); k.rect(k.light(p.pale, 0.6), u, v, w, 4, 2); };
        glass(600, 142, 92, 52); slab(560, 126, 150, 15); slab(556, 192, 250, 36); glass(640, 236, 190, 58); slab(770, 214, 250, 30); glass(900, 244, 110, 60); slab(588, 292, 400, 42); 
        k.rect(k.dark(p.near, 0.25), 520, 342, 400, 60); glass(540, 342, 330, 62); slab(388, 402, 520, 56); stone(760, 342, 60, 190); k.rect(k.dark(p.near, 0.35), 470, 466, 400, 70); for (const u of [540, 640, 740]) k.poly(td, [u, 466], [u + 26, 466], [u + 50, 540], [u + 34, 540]); if (k.lit) { k.glow(p.glow, 700, 370, 220, 0.4); k.glow(p.glow, 730, 265, 130, 0.35); }
        // Rock ledges and the two falls.
        k.poly(p.near, [240, 560], [420, 528], [900, 524], [1280, 470], [1280, 800], [0, 800], [0, 600]); k.poly(k.light(p.near, 0.2), [330, 552], [420, 528], [880, 524], [900, 552]); k.poly(p.water, [420, 534], [800, 530], [800, 556], [400, 560]);
        const drop = (x0, x1, y0, y1) => { k.poly(k.dark(p.near, 0.35), [x0 - 20, y0], [x1 + 24, y0], [x1 + 10, y1], [x0 - 8, y1]); for (let u = x0; u < x1; u += rnd(8, 15)) k.rect(k.mix(p.pale, p.water, rnd(0, 0.5)), u, y0, rnd(8, 15), y1 - y0 + rnd(-6, 8)); }; drop(410, 780, 554, 640); k.poly(p.near, [300, 690], [360, 636], [840, 632], [960, 700]); k.poly(p.water, [390, 640], [800, 636], [770, 672], [350, 676]); drop(350, 690, 668, 734); k.water(732);
        for (let i = 0; i < 28; i++) k.disc(k.alpha(p.pale, 0.4), rnd(340, 720), rnd(730, 748), rnd(14, 40), rnd(4, 10)); for (let i = 0; i < 12; i++) k.disc(k.alpha(p.pale, 0.4), rnd(400, 780), 642, rnd(14, 34), 6); for (const [u, v, w] of [[90, 780, 120], [980, 770, 150], [1180, 740, 130], [780, 790, 60]]) { k.dome(k.dark(p.near, 0.25), u, v + 24, w, w * 0.45); } leaves(k, 1000, 1290, 540, 680, 40, [k.dark(p.b, 0.4), k.dark(p.mid, 0.3), p.mid], 34); leaves(k, -10, 200, 560, 690, 34, [k.dark(p.b, 0.4), k.dark(p.mid, 0.3), p.mid], 34);
      } },
    ] },

    delaware: { name: 'Delaware', base: 236, scheme: 'mono', scenes: [
      { name: 'Wilmington skyline', sun: [596, 96], draw(k) {
        const { p } = k;
        k.land(p.far, [[0, 520], [320, 480], [700, 510], [1280, 470]], true); k.city(p.far, -10, 1290, 440, 550); k.city(p.mid, -10, 1290, 480, 590, { gap: [540, 860] });
        // The downtown towers: stepped, slab and grid.
        block(k, p.a, 690, 190, 96, 690, 0.4); block(k, p.a, 690, 150, 64, 200); k.poly(p.a, [658, 151], [690, 106], [722, 151]); k.poly(k.dark(p.a, 0.25), [690, 106], [722, 151], [690, 151]); k.rect(p.pale, 688, 62, 4, 46); for (const s of [-34, -17, 0, 17]) k.rect(k.alpha(p.ink, 0.25), 686 + s, 200, 6, 480);
        block(k, p.pale, 806, 226, 84, 690); grid(k, panes(k), 766, 240, 80, 430, 6, 24, 8, 9); block(k, p.b, 580, 280, 78, 690, 0.4); k.rect(k.light(p.b, 0.4), 541, 280, 78, 8); block(k, p.c, 910, 310, 96, 690, 0.45); block(k, p.b, 1030, 380, 90, 690, 0.4); block(k, p.c, 460, 390, 90, 690, 0.4); block(k, p.a, 340, 440, 80, 690, 0.4);
        // The station's clock tower and brick riverfront.
        block(k, k.dark(p.c, 0.2), 214, 500, 44, 690); clock(k, 214, 528, 14); spire(k, p.ink, 214, 446, 56, 502); for (let i = 0; i < 11; i++) house(k, k.dark([p.c, p.b, p.a][i % 3], 0.38), p.ink, i * 122 - 20, 692, 112, 54 + (i * 23) % 22, 18); k.rect(k.light(p.near, 0.3), 0, 686, 1280, 10); k.rect(p.ink, 0, 694, 1280, 14); k.water(706);
        // The Kalmar Nyckel, the state's tall ship.
        sailboat(k, 1010, 762, 74, p.b); k.reflect(706, () => { k.rect(p.a, 642, 600, 96, 106); k.rect(p.pale, 764, 600, 84, 106); }, 0.25);
        ship(k, 470, 766, 330, p.b); surf(k, 770, 10, 300, 660);
      } },
      { name: 'Rehoboth Beach', sun: [826, 82], draw(k) {
        const { p, rnd } = k, sand = k.light(p.a, 0.45);
        k.water(410); for (const [v, n] of [[470, 10], [520, 14], [566, 20]]) surf(k, v, n); for (const [u, v] of [[330, 450], [420, 456], [980, 448]]) { k.blob(p.near, [u - 34, v], [u - 18, v - 18], [u + 4, v - 22], [u + 24, v - 14], [u + 38, v + 2], [u + 38, v + 2], [u - 34, v]); k.poly(p.near, [u - 2, v - 18], [u - 6, v - 34], [u + 12, v - 18]); }
        k.land(k.dark(sand, 0.18), [[0, 600], [340, 578], [760, 606], [1280, 574]], true); k.land(sand, [[0, 628], [340, 606], [760, 632], [1280, 600]], true);
        // The lifeguard's stand.
        const x = 690; k.line(k.dark(p.pale, 0.3), 13, [x - 34, 330], [x - 62, 676]); k.line(k.dark(p.pale, 0.3), 13, [x + 54, 330], [x + 84, 676]); k.line(p.pale, 15, [x - 56, 330], [x - 100, 700]); k.line(p.pale, 15, [x + 34, 330], [x + 72, 700]); for (let i = 0; i < 6; i++) { const v = 390 + i * 54, d = (v - 330) * 0.11; k.line(p.pale, 11, [x - 58 - d, v], [x + 36 + d, v]); } k.line(p.pale, 7, [x - 62, 380], [x + 66, 640]);
        k.rect(p.pale, x - 76, 316, 140, 16, 3); k.rect(p.b, x - 66, 226, 118, 92, 6); k.rect(k.dark(p.b, 0.25), x + 18, 226, 34, 92, 6); for (const v of [250, 278]) k.rect(p.pale, x - 66, v, 118, 7); k.rect(p.pale, x - 78, 274, 14, 58); k.rect(p.pale, x + 52, 274, 14, 58);
        // Its umbrella.
        const parasol = (u, v, r, q, tilt, foot) => { const c = k.c; k.line(p.ink, r * 0.06, [u, v], foot); c.save(); c.translate(u, v); c.rotate(tilt); for (const [i, f] of [1, 0.66, 0.3].entries()) k.dome(i % 2 ? p.pale : q, 0, 0, r * f, r * 0.62); k.rect(p.pale, -r, -2, r * 2, r * 0.07); k.rect(p.ink, -2, -r * 0.72, 4, r * 0.12); c.restore(); }; parasol(x + 4, 162, 118, p.c, 0.1, [x - 6, 320]); k.line(p.b, 7, [x + 88, 640], [x + 62, 480]); k.disc(p.b, x + 76, 560, 9, 30);
        // Beach umbrellas, chairs, dune grass and the boardwalk fence.
        parasol(200, 600, 100, p.b, -0.16, [222, 730]); parasol(440, 636, 82, p.c, 0.14, [428, 740]); parasol(960, 612, 96, p.b, 0.12, [946, 738]); parasol(1160, 640, 80, p.c, -0.12, [1172, 736]); for (const [u, v, q] of [[290, 744, p.c], [510, 750, p.b], [1040, 748, p.c]]) { k.line(q, 11, [u - 34, v - 44], [u - 8, v], [u + 40, v - 4]); k.line(p.ink, 4, [u - 20, v + 14], [u + 6, v - 14]); k.line(p.ink, 4, [u + 32, v + 14], [u + 22, v - 4]); }
        k.disc(p.b, 610, 752, 20); k.poly(p.pale, [604, 733], [618, 734], [614, 771], [602, 770]); k.land(k.dark(sand, 0.3), [[0, 760], [140, 744], [300, 790], [420, 800]], true); k.land(k.dark(sand, 0.3), [[880, 800], [1040, 780], [1280, 736]], true); for (let i = 0; i < 90; i++) { const u = i % 2 ? rnd(0, 240) : rnd(1040, 1280), v = 790; k.curve(k.dark(p.mid, 0.3), 3, [u, v], [u + 4, v - 40], [u + rnd(8, 34), v - rnd(50, 100)]); }
        for (const [u, v, s] of [[576, 84, 15], [562, 124, 11]]) k.curve(p.pale, 4, [u - s, v - s * 0.5], [u - s * 0.4, v - s * 0.7], [u, v], [u + s * 0.4, v - s * 0.7], [u + s, v - s * 0.5]);
      } },
      { name: 'Harbor of Refuge Light', sun: [592, 108], draw(k) {
        const { p, rnd } = k, x = 700;
        k.land(p.far, [[0, 472], [240, 456], [460, 470], [1280, 462]], true); k.water(470); const swell = (v, q, a, ph) => k.land(q, Array.from({ length: 28 }, (_, i) => [i * 50 - 20, v + Math.sin(i * 0.9 + ph) * a]), true);
        swell(540, k.dark(p.water, 0.12), 9, 0);
        // The stone breakwater.
        for (let r = 0; r < 4; r++) for (let u = 150 + r * -24; u < 1290; u += rnd(44, 70)) { const v = 556 + r * 25, w = rnd(50, 76), q = [p.near, k.light(p.near, 0.16), k.light(p.near, 0.3)][Math.floor(rnd(0, 3))]; k.poly(q, [u, v + 30], [u + 5, v + rnd(0, 6)], [u + w - 8, v + rnd(-3, 5)], [u + w, v + 30]); k.poly(k.dark(q, 0.4), [u + w * 0.7, v + 2], [u + w - 8, v + 2], [u + w, v + 30], [u + w * 0.74, v + 30]); }
        // Iron caisson and the white cone above it.
        taper(k, k.dark(p.c, 0.45), x, 470, 210, 620, 190); k.rect(p.pale, x - 118, 458, 236, 14); for (let i = -7; i <= 7; i++) k.rect(p.pale, x + i * 16 - 1.5, 430, 3, 30); k.rect(p.pale, x - 118, 428, 236, 4); for (const v of [500, 540]) k.rect(k.alpha(p.ink, 0.4), x - 103, v, 206, 4);
        lighthouse(k, x, 62, 460, 82, 172, p.pale, k.dark(p.c, 0.45)); for (const v of [280, 370]) k.rect(k.alpha(p.ink, 0.18), x - 41 - (v - 194) * 0.17, v, 82 + (v - 194) * 0.34, 3); for (const [v, d] of [[220, -20], [220, 16], [310, -26], [310, 20], [400, -32], [400, 24]]) { k.rect(k.dark(p.c, 0.45), x + d - 9, v - 3, 20, 34); k.rect(panes(k), x + d - 6, v, 14, 28); }
        // Waves breaking.
        swell(660, k.mix(p.water, p.pale, 0.1), 12, 1); for (let i = 0; i < 46; i++) { const u = rnd(120, 560); k.disc(k.alpha(p.pale, 0.55), u, 640 - rnd(0, 120) * Math.max(0, 1 - Math.abs(u - 380) / 150), rnd(10, 30), rnd(8, 24)); } for (let i = 0; i < 36; i++) k.disc(p.pale, rnd(270, 510), rnd(440, 600), rnd(2, 5)); surf(k, 654, 40);
        swell(716, k.dark(p.water, 0.25), 14, 2.4); surf(k, 716, 16); swell(764, k.dark(p.water, 0.45), 10, 4); surf(k, 768, 10);
        for (const [u, v, s] of [[590, 190, 15], [824, 300, 15], [812, 190, 11]]) k.curve(p.pale, 4, [u - s, v - s * 0.5], [u - s * 0.4, v - s * 0.7], [u, v], [u + s * 0.4, v - s * 0.7], [u + s, v - s * 0.5]);
      } },
    ] },
  });
}
