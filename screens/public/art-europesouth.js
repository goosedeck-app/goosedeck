// Backgrounds for the countries of southern Europe.
{
  // --- Shared shapes: `x` is the middle, `top` and `base` are heights on the page, light comes from the left.
  const clip = ({ c }, path, f) => { c.save(); c.beginPath(); path(c); c.clip(); f(); c.restore(); };
  const at = ({ c }, x, y, s, f, turn = 0) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); f(); c.restore(); };
  const row = (n, x0, x1, f) => { for (let i = 0; i < n; i++) f(x0 + (x1 - x0) * (i + 0.5) / n, i); };
  const panes = k => (k.lit ? k.p.glow : k.p.ink);
  const stone = (k, t = 0.25) => k.mix(k.mix(k.p.pale, k.p.a, t), k.p.ink, k.lit ? 0.2 : 0.04); // dimmer after dark, so lit windows show
  const skin = k => k.dark(k.mix(k.p.pale, k.p.a, 0.45), 0.25);
  const shaft = (k, color, x, top, w, base) => { k.rect(color, x - w / 2, top, w, base - top); k.rect(k.dark(color, 0.24), x + w * 0.18, top, w * 0.32, base - top); };
  const taper = (k, color, x, top, wt, base, wb) => { k.poly(color, [x - wt / 2, top], [x + wt / 2, top], [x + wb / 2, base], [x - wb / 2, base]); k.poly(k.dark(color, 0.26), [x + wt * 0.14, top], [x + wt / 2, top], [x + wb / 2, base], [x + wb * 0.14, base]); };
  const cone = (k, color, x, top, w, base) => taper(k, color, x, top, 1, base, w);
  const arch = (k, color, x, base, w, h) => { k.rect(color, x - w / 2, base - h + w / 2, w, h - w / 2); k.dome(color, x, base - h + w / 2 + 0.5, w / 2); };
  const ogive = (k, color, x, base, w, h) => { const { c } = k; c.fillStyle = color; c.beginPath(); c.moveTo(x - w / 2, base); c.lineTo(x - w / 2, base - h * 0.55); c.quadraticCurveTo(x - w * 0.42, base - h * 0.85, x, base - h); c.quadraticCurveTo(x + w * 0.42, base - h * 0.85, x + w / 2, base - h * 0.55); c.lineTo(x + w / 2, base); c.fill(); };
  const cupola = (k, color, x, y, rx, ry, ribs = 0) => {
    k.dome(color, x, y, rx, ry); clip(k, c => c.rect(x + rx * 0.25, y - ry, rx, ry), () => k.dome(k.dark(color, 0.24), x, y, rx, ry));
    for (let i = 1; i <= ribs; i++) { const r = rx * i / (ribs + 1); k.ring(k.light(color, 0.35), Math.max(1, rx * 0.025), x, y, r, ry, Math.PI, Math.PI * 2); }
  };
  // The little windowed turret on top of a dome, standing on y.
  const lantern = (k, color, roof, x, y, w) => { shaft(k, color, x, y - w * 1.2, w, y + 2); row(3, x - w * 0.42, x + w * 0.42, u => k.rect(panes(k), u - w * 0.08, y - w, w * 0.16, w * 0.75)); k.rect(color, x - w * 0.62, y - w * 1.3, w * 1.24, w * 0.16); k.dome(roof, x, y - w * 1.28, w * 0.5, w * 0.6); k.rect(roof, x - w * 0.05, y - w * 2.5, w * 0.1, w * 0.7); k.disc(roof, x, y - w * 2.1, w * 0.12); };
  const crenel = (k, color, x0, x1, y, w = 10, h = 10) => { const n = Math.max(2, Math.round((x1 - x0) / w / 2)), s = (x1 - x0 - w) / (n - 1); for (let i = 0; i < n; i++) k.rect(color, x0 + i * s, y - h, w, h + 1); };
  const clock = (k, x, y, r) => { k.disc(k.p.pale, x, y, r); k.ring(k.p.ink, r * 0.16, x, y, r); k.line(k.p.ink, r * 0.14, [x, y - r * 0.62], [x, y], [x + r * 0.42, y + r * 0.2]); };
  const home = (k, wall, roof, x, y, w, h) => { k.rect(wall, x, y - h, w, h); k.rect(k.dark(wall, 0.2), x + w * 0.7, y - h, w * 0.3, h); if (roof) k.poly(roof, [x - 2, y - h + 1], [x + w * 0.18, y - h * 1.3], [x + w * 0.82, y - h * 1.3], [x + w + 2, y - h + 1]); row(Math.max(2, Math.round(w / 17)), x + 2, x + w - 2, u => { const on = k.rnd(); k.rect(k.lit && on < 0.55 ? k.p.glow : k.dark(wall, 0.55), u - 2.5, y - h * 0.78, 5, h * 0.26); }); };
  // A hillside packed with houses, from the line top(x) down to y = bottom.
  const homes = (k, x0, x1, top, bottom, walls, roofs, w = 44, step = 28) => { for (let d = 0; d < 420; d += step) for (let x = x0 - k.rnd(0, w * 0.6); x < x1;) { const u = k.rnd(w * 0.7, w * 1.3), y = top(x + u / 2) + d + k.rnd(-6, 6); if (y < bottom) home(k, walls[Math.floor(k.rnd(0, walls.length))], roofs && roofs[Math.floor(k.rnd(0, roofs.length))], x, y + step, u, step * k.rnd(1.2, 1.6)); x += u; } };
  const cypress = (k, color, x, base, h) => { k.rect(k.p.ink, x - h * 0.02, base - h * 0.1, h * 0.04, h * 0.1); k.blob(color, [x, base - h], [x - h * 0.09, base - h * 0.55], [x - h * 0.1, base - h * 0.15], [x, base - h * 0.05], [x + h * 0.1, base - h * 0.15], [x + h * 0.09, base - h * 0.55], [x, base - h]); };
  // The flat-topped stone pine.
  const umbrella = (k, color, x, base, h) => { k.curve(k.p.ink, h * 0.045, [x, base], [x + h * 0.02, base - h * 0.4], [x - h * 0.01, base - h * 0.8]); for (const s of [-1, 1]) k.line(k.p.ink, h * 0.025, [x, base - h * 0.58], [x + s * h * 0.2, base - h * 0.78]); for (const [dx, dy, r] of [[-0.24, 0.8, 0.16], [0.24, 0.81, 0.16], [0, 0.86, 0.24]]) { k.disc(color, x + dx * h, base - dy * h, r * h, r * h * 0.5); k.disc(k.light(color, 0.14), x + dx * h - r * h * 0.2, base - dy * h - r * h * 0.16, r * h * 0.6, r * h * 0.22); } };
  const gulls = (k, ...pts) => pts.forEach(([x, y, s]) => k.curve(k.p.pale, s * 0.14, [x - s, y - s * 0.2], [x - s * 0.5, y - s * 0.5], [x, y], [x + s * 0.5, y - s * 0.5], [x + s, y - s * 0.2]));
  const surf = (k, y, n, x0 = 0, x1 = 1280) => { for (let i = 0; i < n; i++) k.disc(k.alpha(k.p.pale, 0.5), k.rnd(x0, x1), y + k.rnd(-5, 9), k.rnd(18, 54), k.rnd(3, 9)); };
  // Cracks and ledges scattered over a rock face.
  const crag = (k, color, x0, x1, y0, y1, n, s = 1) => { for (let i = 0; i < n; i++) { const x = k.rnd(x0, x1), y = k.rnd(y0, y1), w = k.rnd(30, 90) * s, h = k.rnd(6, 16) * s; k.poly(i % 2 ? k.dark(color, 0.22) : k.light(color, 0.14), [x, y], [x + w * 0.4, y - h], [x + w, y - h * 0.6], [x + w * 0.8, y + h * 0.5], [x + w * 0.3, y + h]); } };
  const person = (k, color, x, y, h) => { k.rect(k.p.ink, x - h * 0.1, y - h * 0.45, h * 0.2, h * 0.45); k.rect(color, x - h * 0.14, y - h * 0.8, h * 0.28, h * 0.42, h * 0.06); k.disc(skin(k), x, y - h * 0.9, h * 0.11); };
  // A painted, double-ended fishing boat, bow to the right (`way` -1 turns it). x, y is the middle of the waterline.
  const luzzu = (k, x, y, s, colors, way = 1) => at(k, x, y, 1, () => {
    const { c, p } = k; c.scale(s * way, s);
    k.rect(k.mix(p.pale, p.a, 0.2), -0.42, -0.5, 0.42, 0.32); k.rect(colors[0], -0.48, -0.56, 0.54, 0.08); k.rect(panes(k), -0.35, -0.43, 0.1, 0.14); k.rect(panes(k), -0.18, -0.43, 0.1, 0.14); k.line(p.ink, 0.025, [0.2, -0.2], [0.2, -0.95]); k.line(p.ink, 0.012, [0.2, -0.95], [0.96, -0.5]); k.line(p.ink, 0.012, [0.2, -0.95], [-0.96, -0.42]);
    const sheer = d => [[-1, -0.44 + d], [-0.6, -0.24 + d], [0, -0.17 + d], [0.6, -0.27 + d], [1.02, -0.56 + d]];
    clip(k, c => { c.moveTo(-1, -0.46); c.quadraticCurveTo(0, 0.1, 1.02, -0.58); c.quadraticCurveTo(0.96, -0.1, 0.78, 0.12); c.lineTo(-0.8, 0.12); c.quadraticCurveTo(-0.96, -0.1, -1, -0.46); }, () => { k.rect(colors[0], -1.1, -0.7, 2.3, 1); [1, 2, 3].forEach(i => k.curve(colors[i % colors.length], 0.085, ...sheer(0.03 + i * 0.085))); k.rect(k.dark(colors[1], 0.35), -1.1, 0.04, 2.3, 0.1); });
    k.line(p.ink, 0.04, [1.02, -0.68], [0.98, -0.4]); k.line(p.ink, 0.04, [-1, -0.54], [-0.98, -0.34]);
    k.disc(p.pale, 0.76, -0.3, 0.09, 0.055); k.disc(p.ink, 0.77, -0.3, 0.04); k.curve(p.ink, 0.022, [0.66, -0.32], [0.75, -0.4], [0.87, -0.35]); // the lucky eye
  });
  // A slim tower with ringed balconies and a pointed cap.
  const minaret = (k, color, cap, x, top, w, base, rings = 2) => { const h = base - top; cone(k, cap, x, top, w * 1.05, top + h * 0.17); k.rect(cap, x - 1, top - h * 0.03, 2, h * 0.05); shaft(k, color, x, top + h * 0.165, w * 0.82, base); shaft(k, color, x, top + h * 0.5, w, base); for (let i = 0; i < rings; i++) { const y = top + h * (0.27 + i * 0.19); taper(k, color, x, y, w * 1.9, y + h * 0.035, w * 0.9); k.rect(k.light(color, 0.3), x - w * 0.95, y - h * 0.012, w * 1.9, h * 0.014); } };
  // An Ottoman mosque seen from the front: a great dome on stepped half domes. s is half its width, y its base.
  const mosque = (k, color, roof, x, y, s) => {
    for (const d of [-1, 1]) { k.rect(d < 0 ? color : k.dark(color, 0.12), x + d * s * 0.5 - s * 0.5, y - s * 0.52, s, s * 0.52); for (const u of [0.86, 0.6]) cupola(k, roof, x + d * s * u, y - s * 0.52, s * 0.13, s * 0.12); shaft(k, color, x + d * s * 0.55, y - s * 0.98, s * 0.13, y - s * 0.5); cupola(k, roof, x + d * s * 0.55, y - s * 0.98, s * 0.08, s * 0.1); }
    k.rect(color, x - s * 0.62, y - s * 0.7, s * 1.24, s * 0.3); for (const d of [-1, 1]) cupola(k, roof, x + d * s * 0.42, y - s * 0.68, s * 0.24, s * 0.2);
    cupola(k, k.light(roof, 0.12), x, y - s * 0.7, s * 0.42, s * 0.3); shaft(k, color, x, y - s * 1.06, s * 0.82, y - s * 0.92);
    row(11, x - s * 0.4, x + s * 0.4, u => arch(k, panes(k), u, y - s * 0.94, s * 0.035, s * 0.09)); cupola(k, roof, x, y - s * 1.05, s * 0.43, s * 0.4, 3); k.rect(k.p.a, x - s * 0.012, y - s * 1.62, s * 0.024, s * 0.18); k.disc(k.p.a, x, y - s * 1.55, s * 0.025);
    row(9, x - s * 0.36, x + s * 0.36, u => arch(k, panes(k), u, y - s * 0.72 + s * 0.12, s * 0.04, s * 0.09)); row(13, x - s, x + s, u => { arch(k, k.dark(color, 0.5), u, y, s * 0.1, s * 0.24); arch(k, panes(k), u, y - s * 0.32, s * 0.04, s * 0.11); }); k.rect(k.light(color, 0.3), x - s, y - s * 0.53, s * 2, s * 0.02);
  };
  // Michelangelo's dome, its drum standing on y; r is half the drum's width.
  const peters = (k, x, y, r) => {
    const st = stone(k, 0.12), lead = k.mix(k.p.mid, k.p.pale, 0.42);
    shaft(k, st, x, y - r * 0.85, r * 2, y); row(8, x - r, x + r, u => { k.rect(panes(k), u - r * 0.05, y - r * 0.62, r * 0.1, r * 0.34); k.poly(k.light(st, 0.5), [u - r * 0.09, y - r * 0.64], [u, y - r * 0.72], [u + r * 0.09, y - r * 0.64]); }); row(9, x - r * 1.12, x + r * 1.12, (u, i) => { for (const d of [-0.035, 0.035]) k.rect(i > 5 ? k.dark(st, 0.12) : k.light(st, 0.5), u + d * r - r * 0.024, y - r * 0.74, r * 0.048, r * 0.7); });
    k.rect(k.light(st, 0.5), x - r * 1.1, y - r * 0.86, r * 2.2, r * 0.13); shaft(k, st, x, y - r * 1.05, r * 1.94, y - r * 0.85); cupola(k, lead, x, y - r * 1.04, r * 0.97, r * 1.22, 4);
    for (const [v, n, q] of [[1.35, 6, 0.8], [1.68, 5, 0.66], [1.95, 4, 0.48]]) row(n, x - r * q, x + r * q, u => k.disc(panes(k), u, y - r * v, r * 0.028, r * 0.04));
    lantern(k, st, lead, x, y - r * 2.22, r * 0.3); k.rect(k.p.a, x - r * 0.08, y - r * 2.94, r * 0.16, r * 0.03); if (k.lit) k.glow(k.p.glow, x, y - r * 2.4, r * 0.9, 0.35);
  };

  art.add('europe', {
    portugal: { name: 'Portugal', base: 215, scheme: 'complementary', scenes: [
      { name: 'Lisbon skyline', sun: [812, 120], draw(k) {
        const { p } = k, st = stone(k, 0.2), sh = k.dark(st, 0.45), red = k.mix(p.b, p.a, 0.4), x = 668;
        k.land(p.far, [[0, 560], [220, 500], [460, 560], [760, 590], [1000, 560], [1280, 500]], true);
        // Alfama's roofs with the castle of São Jorge above them.
        k.land(p.mid, [[-10, 470], [120, 440], [240, 440], [400, 560], [560, 680], [620, 712]], true); k.rect(k.dark(st, 0.25), 60, 406, 210, 50); crenel(k, k.dark(st, 0.25), 60, 270, 406, 9, 9); for (const u of [64, 136, 206, 268]) { shaft(k, k.dark(st, 0.18), u, 380, 30, 460); crenel(k, k.dark(st, 0.18), u - 15, u + 15, 380, 7, 8); }
        homes(k, -10, 560, u => 455 + Math.max(0, u - 250) * 0.72 + Math.max(0, 90 - u) * 0.2, 690, [p.pale, stone(k, 0.4), k.mix(p.pale, p.c, 0.35), k.mix(p.pale, p.b, 0.5)], [red, k.dark(red, 0.2)], 40, 26);
        // The red suspension bridge and, on the far bank, the statue on its tall arched pedestal.
        k.land(p.mid, [[960, 712], [1080, 610], [1280, 560]], true); for (const u of [1150, 1176]) shaft(k, p.pale, u, 408, 10, 600); k.rect(p.pale, 1142, 400, 42, 14); k.rect(p.pale, 1158, 352, 10, 50); k.rect(p.pale, 1140, 362, 46, 7); k.disc(p.pale, 1163, 346, 6);
        const cable = u => (u < 330 ? 352 + (330 - u) * 0.62 : u > 1010 ? 352 + (u - 1010) * 0.62 : 352 + 214 * (1 - ((u - 670) / 340) ** 2));
        for (let u = 10; u < 1280; u += 20) if (cable(u) < 584) k.line(k.alpha(red, 0.75), 1.6, [u, cable(u)], [u, 584]);
        k.line(red, 5, ...Array.from({ length: 65 }, (_, i) => [i * 20, Math.min(584, cable(i * 20))])); k.rect(red, 0, 582, 1280, 9); k.rect(k.dark(red, 0.3), 0, 598, 1280, 5); for (let u = 0; u < 1280; u += 16) k.line(k.dark(red, 0.2), 2, [u, 600], [u + 8, 588], [u + 16, 600]);
        for (const u of [330, 1010]) { for (const d of [-15, 15]) shaft(k, red, u + d, 344, 9, 706); for (let y = 356; y < 690; y += 56) k.line(red, 4, [u - 15, y], [u + 15, y + 50]), k.line(red, 4, [u + 15, y], [u - 15, y + 50]); k.rect(p.pale, u - 30, 690, 60, 30); }
        k.water();
        // Belém Tower: the tall keep, and the low bastion pushing out into the river.
        const turret = (u, y, s) => { k.poly(sh, [u - 11 * s, y], [u + 11 * s, y], [u + 3 * s, y + 20 * s], [u - 3 * s, y + 20 * s]); shaft(k, st, u, y - 30 * s, 22 * s, y + 1); k.rect(panes(k), u - 2 * s, y - 23 * s, 4 * s, 13 * s); k.rect(k.light(st, 0.5), u - 13 * s, y - 33 * s, 26 * s, 5 * s); cupola(k, k.light(st, 0.3), u, y - 32 * s, 12 * s, 17 * s, 2); k.disc(st, u, y - 52 * s, 3 * s); };
        shaft(k, st, x, 208, 96, 330); crenel(k, st, x - 48, x + 48, 208, 13, 12); for (const d of [-48, 48]) turret(x + d, 214, 0.8); row(2, x - 40, x + 40, u => arch(k, panes(k), u, 276, 16, 36));
        shaft(k, st, x, 296, 150, 712); k.rect(k.light(st, 0.5), x - 80, 292, 160, 8); crenel(k, st, x - 78, x + 78, 294, 15, 15); for (const d of [-75, 75]) turret(x + d, 306, 1.05);
        for (const u of [-34, 34]) for (const d of [-9, 9]) arch(k, panes(k), x + u + d, 370, 13, 40); k.rect(sh, x - 75, 388, 150, 5);
        k.rect(k.light(st, 0.4), x - 66, 470, 132, 26); row(7, x - 62, x + 62, u => arch(k, sh, u, 468, 13, 42)); k.poly(k.light(st, 0.3), [x - 70, 428], [x - 60, 416], [x + 60, 416], [x + 70, 428]); row(9, x - 62, x + 62, u => k.disc(sh, u, 482, 4)); k.poly(sh, [x - 66, 496], [x + 66, 496], [x + 56, 508], [x - 56, 508]); row(2, x - 60, x + 60, u => arch(k, panes(k), u, 560, 16, 34));
        k.poly(st, [560, 604], [900, 604], [930, 640], [930, 742], [560, 742]); k.poly(k.dark(st, 0.24), [818, 604], [900, 604], [930, 640], [930, 742], [818, 742]); for (const y of [606, 690]) k.line(k.light(st, 0.5), 6, [560, y], [925, y]);
        row(12, 560, 910, u => { k.rect(k.light(st, 0.25), u - 11, 578, 22, 28, 5); k.line(sh, 3, [u, 583], [u, 601]); k.line(sh, 3, [u - 6, 590], [u + 6, 590]); }); row(6, 580, 900, u => arch(k, sh, u, 674, 20, 30)); for (const u of [562, 818, 926]) turret(u, 622, 1.15);
        if (k.lit) k.glow(p.glow, x, 450, 130, 0.35); k.reflect(740, () => { k.rect(st, 562, 620, 366, 122); }, 0.2); luzzu(k, 300, 752, 62, [p.pale, p.b, p.c], 1);
      } },
      { name: 'Dom Luís Bridge in Porto', sun: [590, 104], draw(k) {
        const { p } = k, iron = k.mix(p.far, p.pale, 0.45), dk = k.dark(iron, 0.35), x = 680, walls = [p.a, p.b, p.pale, stone(k, 0.5), k.mix(p.c, p.pale, 0.3), k.light(p.b, 0.4)], red = k.dark(p.b, 0.25);
        k.land(p.far, [[0, 470], [300, 420], [620, 500], [900, 430], [1280, 400]], true); homes(k, 430, 960, () => 520, 640, [k.mix(p.far, p.pale, 0.2), k.mix(p.far, p.a, 0.3)], [k.mix(p.far, p.b, 0.5)], 34, 22);
        // The Clérigos tower over the old town, and the round church of Serra do Pilar across the river.
        shaft(k, stone(k, 0.35), 180, 330, 34, 500); shaft(k, stone(k, 0.35), 180, 288, 26, 334); cone(k, stone(k, 0.35), 180, 240, 20, 290); k.rect(p.pale, 160, 330, 40, 5); clock(k, 180, 354, 9); arch(k, p.ink, 180, 420, 12, 32); arch(k, p.ink, 180, 322, 9, 22);
        k.land(p.near, [[0, 430], [170, 440], [330, 560], [400, 712]], true); homes(k, -10, 372, u => 440 + Math.max(0, u - 160) * 0.55, 705, walls, [red, k.dark(red, 0.2)], 40, 34);
        k.land(k.dark(p.mid, 0.15), [[940, 712], [1000, 500], [1060, 416], [1280, 396]]); crag(k, k.dark(p.mid, 0.15), 1000, 1200, 470, 690, 16); k.rect(p.pale, 1040, 372, 240, 46); row(9, 1046, 1276, u => k.rect(p.ink, u - 4, 382, 8, 16)); shaft(k, p.pale, 1130, 330, 100, 374); cupola(k, red, 1130, 331, 52, 40, 2); lantern(k, p.pale, red, 1130, 294, 14);
        k.water(700);
        // Two decks and one great iron arch, wider apart where it meets the banks.
        const out = u => 404 + 250 * ((u - x) / 330) ** 2, inn = u => 430 + 224 * ((u - x) / 284) ** 2, N = 24;
        k.line(iron, 9, ...Array.from({ length: N + 1 }, (_, i) => x - 330 + 660 * i / N).map(u => [u, out(u)])); k.line(iron, 9, ...Array.from({ length: N + 1 }, (_, i) => x - 284 + 568 * i / N).map(u => [u, inn(u)]));
        for (let i = 0; i < N; i++) { const a = x - 330 + 660 * i / N, b = x - 284 + 568 * i / N, a1 = a + 660 / N, b1 = b + 568 / N; k.line(iron, 3, [a, out(a)], [b, inn(b)], [a1, out(a1)]); k.line(dk, 3, [b, inn(b)], [b1, inn(b1)]); }
        for (const u of [-246, -164, 164, 246]) { const v = x + u; for (const d of [-7, 7]) k.line(iron, 4, [v + d, 392], [v + d, out(v)]); for (let y = 400; y < out(v) - 16; y += 22) k.line(iron, 2, [v - 7, y], [v + 7, y + 18]); }
        for (const u of [-216, -144, -72, 0, 72, 144, 216]) k.line(iron, 4, [x + u, inn(x + u)], [x + u, 628]);
        k.rect(iron, 0, 372, 1280, 8); k.rect(iron, 0, 394, 1280, 5); for (let u = 0; u < 1280; u += 20) k.line(iron, 2.5, [u, 396], [u + 10, 378], [u + 20, 396]); for (let u = 5; u < 1280; u += 10) k.rect(iron, u, 362, 1.5, 10); k.rect(iron, 0, 360, 1280, 2.5);
        for (const u of [330, 1030]) { taper(k, stone(k, 0.4), u, 398, 40, 716, 66); for (let y = 440; y < 700; y += 26) k.line(k.dark(stone(k, 0.4), 0.3), 2, [u - 22 - (y - 398) * 0.03, y], [u + 22 + (y - 398) * 0.03, y]); }
        for (const u of [296, 960]) { k.rect(stone(k, 0.4), u, 648, 104, 68); k.rect(k.light(stone(k, 0.4), 0.3), u, 648, 104, 6); }
        k.rect(dk, 330, 626, 700, 12); k.rect(iron, 330, 612, 700, 3); for (let u = 334; u < 1030; u += 10) k.rect(iron, u, 612, 1.5, 15);
        k.rect(p.a, 700, 334, 96, 26, 5); k.rect(p.pale, 700, 350, 96, 4); row(6, 704, 792, u => k.rect(panes(k), u - 5, 339, 10, 9)); // the metro
        // A rabelo boat with its square sail and port barrels.
        k.line(p.ink, 6, [560, 748], [560, 560]); k.poly(p.pale, [486, 580], [634, 572], [644, 690], [560, 704], [492, 694]); k.poly(k.dark(p.pale, 0.15), [596, 574], [634, 572], [644, 690], [600, 698]); k.line(p.ink, 5, [478, 581], [642, 571]);
        k.poly(p.ink, [396, 716], [450, 744], [660, 744], [744, 704], [700, 772], [450, 772]); k.curve(p.b, 5, [404, 726], [470, 754], [660, 752], [734, 716]); for (let i = 0; i < 6; i++) { const u = 478 + i * 28; k.rect(k.light(p.b, 0.1), u, 720, 25, 26, 8); k.rect(p.ink, u + 5, 720, 2.5, 26); k.rect(p.ink, u + 17, 720, 2.5, 26); } k.line(p.ink, 5, [430, 730], [340, 780]);
      } },
      { name: 'Benagil sea cave', sun: false, draw(k) {
        const { p, rnd } = k, rock = k.mix(p.a, p.c, 0.12), x = 690, eye = c => c.ellipse(x, 118, 178, 82, -0.06, 0, 7);
        k.rect(k.dark(rock, 0.62), 0, 0, 1280, 800);
        // Bands of sandstone, ringed around the hole in the roof.
        for (let i = 26; i > 0; i--) { const t = i / 26, wob = Math.sin(i * 1.9) * 9; k.disc(k.mix(k.light(rock, 0.2), k.dark(rock, 0.68), Math.min(1, t * 1.05 + (i % 3) * 0.05)), x + wob, 118 + t * 150, 178 + t * 740 + wob, 82 + t * 640); }
        for (let i = 0; i < 60; i++) { const a = rnd(0, 6.3), r = rnd(1.5, 4.4); k.disc(k.alpha(p.ink, 0.12), x + Math.cos(a) * 178 * r, 150 + Math.sin(a) * 100 * r, rnd(10, 40), rnd(4, 10)); }
        clip(k, eye, () => { k.wash(20, 210, p.sky[2], k.light(p.sky[3], 0.35)); k.cloud(k.alpha(p.pale, 0.55), x + 40, 130, 46); }); k.ring(k.light(rock, 0.5), 7, x, 118, 178, 82, 0.2, 2.9); for (let i = 0; i < 16; i++) k.disc(k.dark(p.near, 0.1), x - 160 + i * 21, 118 - 82 * Math.sqrt(Math.max(0, 1 - ((i * 21 - 160) / 178) ** 2)), 14, 9);
        // Two archways to the open sea.
        const door = (a, b, top) => { const path = d => c => { c.moveTo(a - d, 690); c.bezierCurveTo(a - d, top - d + 40, a + (b - a) * 0.2, top - d, (a + b) / 2, top - d); c.bezierCurveTo(b - (b - a) * 0.15, top - d, b + d, top - d + 60, b + d, 690); }; clip(k, path(16), () => k.rect(k.light(rock, 0.3), a - 30, 200, b - a + 60, 520)); clip(k, path(0), () => { k.wash(300, 560, p.sky[2], k.light(p.sky[3], 0.2)); k.wash(548, 700, k.light(p.water, 0.18), k.light(p.water, 0.5)); for (let i = 0; i < 50; i++) k.rect(k.alpha(p.pale, 0.45), rnd(a, b), rnd(554, 680), rnd(14, 50), 2); }); };
        door(318, 548, 392); door(636, 1010, 352); clip(k, c => c.rect(636, 300, 374, 400), () => { k.poly(k.dark(rock, 0.2), [880, 640], [890, 540], [905, 500], [930, 488], [946, 540], [966, 640]); k.poly(k.dark(rock, 0.4), [925, 490], [946, 540], [966, 640], [930, 640]); });
        k.poly(k.alpha(p.glow, 0.17), [x - 165, 140], [x + 165, 140], [x + 280, 740], [x - 200, 740]);
        // The hidden beach.
        const sand = k.mix(p.pale, p.a, 0.32); k.land(k.light(p.water, 0.6), [[0, 672], [300, 668], [640, 652], [980, 660], [1280, 690]], true); k.land(p.pale, [[0, 690], [320, 690], [660, 672], [1000, 682], [1280, 704]], true); k.land(k.dark(sand, 0.3), [[0, 700], [320, 700], [660, 682], [1000, 692], [1280, 714]], true); k.disc(sand, x + 34, 738, 300, 42);
        for (let i = 0; i < 46; i++) k.disc(k.alpha(p.ink, 0.13), rnd(0, 1280), rnd(716, 796), rnd(6, 16), 2.4);
        at(k, 486, 722, 1, () => { k.blob(p.b, [-92, -8], [-30, -22], [40, -22], [96, -10], [40, 8], [-40, 8], [-92, -8]); k.disc(p.ink, -14, -15, 16, 5); k.disc(p.ink, 34, -15, 16, 5); k.line(p.pale, 4, [-60, -30], [70, 0]); }, -0.05);
        person(k, p.b, 772, 740, 60); person(k, p.c, 806, 742, 52); k.poly(k.dark(rock, 0.72), [0, 800], [0, 560], [90, 620], [130, 720], [240, 760], [300, 800]); k.poly(k.dark(rock, 0.72), [1280, 800], [1280, 540], [1190, 610], [1150, 720], [1040, 764], [980, 800]);
      } },
    ] },

    spain: { name: 'Spain', base: 255, scheme: 'complementary', scenes: [
      { name: 'Madrid skyline', sun: [820, 116], draw(k) {
        const { p } = k, st = stone(k, 0.14), sh = k.dark(st, 0.45), slate = k.mix(p.near, p.mid, 0.6), x = 690;
        k.land(p.far, [[0, 520], [200, 450], [420, 490], [700, 430], [980, 480], [1280, 420]], true); k.city(p.far, -10, 1290, 470, 560);
        // The four towers at the north end of town.
        k.building(k.light(p.mid, 0.12), 930, 250, 54, 700, 0.5); k.rect(p.sky[2], 940, 262, 34, 26); k.building(p.mid, 1010, 266, 50, 700, 0.5); k.dome(p.mid, 1035, 268, 25, 16); k.building(k.light(p.mid, 0.2), 1084, 244, 50, 700, 0.5); k.poly(k.light(p.mid, 0.2), [1084, 246], [1110, 218], [1134, 246]); k.building(p.mid, 1156, 280, 52, 700, 0.5); k.poly(p.mid, [1156, 282], [1208, 262], [1208, 282]);
        // The stepped telephone building with its clock.
        const t = k.light(p.c, 0.35); for (const [w, y] of [[190, 470], [136, 410], [80, 366], [44, 326]]) k.building(t, 400 - w / 2, y, w, 700, 0.35); cone(k, t, 400, 284, 34, 328); clock(k, 400, 350, 13); if (k.lit) k.glow(p.b, 400, 350, 50, 0.5);
        k.city(p.near, -10, 300, 460, 590, { base: 700 }); k.city(p.near, 1000, 1290, 450, 590, { base: 700 });
        // The Metrópolis building: two wings meeting in a round, columned corner.
        const wing = (s, u, top, low) => { const e = x + s * u, a = x + s * 76, col = s < 0 ? st : k.dark(st, 0.2); k.poly(col, [a, 330], [e, top], [e, low], [a, 716]); k.poly(slate, [a, 332], [e, top + 2], [e - s * 14, top - 40], [a, 276]);
          for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const q = (i + 0.5) / 5, v = a + (e - a) * q, y0 = 330 + (top - 330) * q, h = (716 + (low - 716) * q) - y0; k.rect(panes(k), v - 8, y0 + h * (0.09 + j * 0.23), 16, h * 0.13); k.rect(k.light(col, 0.5), v - 11, y0 + h * (0.22 + j * 0.23), 22, 4); } for (const q of [0, 0.25, 0.7]) k.line(k.light(col, 0.5), 6, [a, 330 + 386 * q], [e, top + (low - top) * q]); for (let i = 0; i < 3; i++) { const v = a + (e - a) * (i + 0.5) / 3; k.dome(slate, v, 316 + (top - 330) * (i + 0.5) / 3, 15, 18); k.rect(panes(k), v - 6, 304 + (top - 330) * (i + 0.5) / 3, 12, 16); } };
        wing(-1, 240, 384, 706); wing(1, 210, 384, 706);
        shaft(k, st, x, 326, 160, 716); k.rect(k.light(st, 0.5), x - 88, 320, 176, 12); k.rect(k.light(st, 0.5), x - 86, 420, 172, 10); k.rect(k.light(st, 0.5), x - 86, 586, 172, 10); row(3, x - 66, x + 66, u => { for (const [y, h] of [[410, 60], [506, 56], [576, 46], [690, 76]]) arch(k, panes(k), u, y, 26, h); });
        for (const d of [-74, -26, 26, 74]) { k.rect(k.light(st, 0.5), x + d - 6, 432, 12, 154); k.rect(p.a, x + d - 9, 430, 18, 8); k.rect(k.light(st, 0.5), x + d - 5, 334, 10, 84); k.disc(p.pale, x + d, 304, 6, 9); k.rect(p.pale, x + d - 5, 308, 10, 14); }
        shaft(k, st, x, 268, 112, 322); row(5, x - 52, x + 52, u => { arch(k, panes(k), u, 316, 12, 34); }); k.rect(k.light(st, 0.5), x - 62, 262, 124, 9); cupola(k, slate, x, 263, 56, 76, 3); for (const d of [-36, -12, 12, 36]) k.disc(p.a, x + d, 240, 6, 8); k.rect(p.a, x - 30, 206, 60, 4); shaft(k, p.a, x, 168, 26, 192); k.rect(p.a, x - 18, 164, 36, 6);
        k.poly(p.pale, [x - 7, 166], [x - 5, 128], [x + 5, 128], [x + 8, 166]); k.disc(p.pale, x, 121, 6); k.line(p.pale, 4, [x + 3, 134], [x + 20, 112]); for (const s of [-1, 1]) k.blob(p.pale, [x, 146], [x + s * 18, 112], [x + s * 44, 98], [x + s * 38, 124], [x + s * 18, 146], [x, 150], [x, 146]);
        if (k.lit) { k.glow(p.glow, x, 250, 150, 0.35); k.glow(p.glow, x, 520, 160, 0.2); }
        // Gran Vía with plane trees, lamps and a bus.
        k.rect(p.near, 0, 700, 1280, 100); k.rect(k.light(p.near, 0.12), 0, 700, 1280, 20); for (let i = 0; i < 9; i++) k.rect(p.pale, 60 + i * 150, 768, 70, 5);
        for (const u of [50, 170, 290, 1060, 1180]) k.tree(k.mix(p.mid, p.near, 0.3), u, 714, 110); for (const u of [430, 950]) { k.rect(p.ink, u - 2, 610, 4, 104); k.line(p.ink, 4, [u - 20, 620], [u + 20, 620]); for (const d of [-20, 20]) { k.disc(k.lit ? p.glow : p.pale, u + d, 612, 8); if (k.lit) k.glow(p.glow, u + d, 612, 34, 0.6); } }
        k.rect(p.c, 170, 690, 190, 64, 8); k.rect(p.pale, 170, 728, 190, 7); row(6, 178, 340, u => k.rect(panes(k), u - 11, 700, 22, 22, 2)); for (const u of [210, 320]) k.disc(p.ink, u, 755, 12);
      } },
      { name: 'Sagrada Família in Barcelona', sun: [860, 108], draw(k) {
        const { p, rnd, c } = k, st = stone(k, 0.42), x = 690;
        k.land(p.far, [[0, 500], [240, 420], [500, 470], [860, 400], [1280, 470]], true); k.city(p.far, -10, 1290, 520, 600); k.city(p.mid, -10, 1290, 560, 630, { gap: [500, 880] });
        // A bell tower shaped like a tall seed, with slits all the way up.
        const spindle = (color, u, top, w, base, tip) => {
          const h = base - top, path = c => { c.moveTo(u - w / 2, base); c.bezierCurveTo(u - w / 2, base - h * 0.45, u - w * 0.3, top + h * 0.2, u, top); c.bezierCurveTo(u + w * 0.3, top + h * 0.2, u + w / 2, base - h * 0.45, u + w / 2, base); };
          clip(k, path, () => { k.rect(color, u - w, top, w * 2, h); k.rect(k.dark(color, 0.3), u + w * 0.14, top, w, h); for (let y = top + h * 0.2; y < base; y += 13) for (let i = -2; i <= 2; i++) k.rect(k.dark(color, 0.55), u + i * w * 0.2 - w * 0.045, y, w * 0.09, 8); });
          if (tip) { k.disc(tip, u, top + 4, w * 0.13); k.disc(p.pale, u, top + 4, w * 0.06); k.rect(tip, u - w * 0.05, top + 6, w * 0.1, 22); for (const s of [-1, 1]) k.disc(tip, u + s * w * 0.13, top - 4, w * 0.055); k.disc(tip, u, top - 9, w * 0.06); }
        };
        const back = k.dark(st, 0.28);
        for (const d of [-62, 62]) spindle(back, x + d, 196, 60, 640, p.a);
        spindle(k.dark(st, 0.2), x, 112, 96, 640); k.rect(p.pale, x - 5, 66, 10, 52); k.rect(p.pale, x - 19, 80, 38, 10); if (k.lit) k.glow(p.glow, x, 86, 90, 0.7); // the tallest tower and its cross
        for (const d of [-26, 30]) spindle(k.dark(st, 0.1), x + d, 236, 46, 640, p.a);
        k.rect(back, 500, 520, 380, 150); for (let i = 0; i < 9; i++) { const u = 512 + i * 44; k.poly(back, [u - 22, 524], [u, 480], [u + 22, 524]); k.disc([p.a, p.b, p.c][i % 3], u, 478, 7); ogive(k, panes(k), u, 610, 18, 74); }
        spindle(st, x - 104, 296, 58, 690, p.b); spindle(st, x + 104, 296, 58, 690, p.b); spindle(st, x - 42, 254, 62, 690, p.b); spindle(st, x + 42, 254, 62, 690, p.b);
        // Three steep gables over the doors, dripping with carving.
        for (const [d, w, y] of [[-104, 96, 530], [104, 96, 530], [0, 132, 440]]) { ogive(k, k.light(st, 0.18), x + d, 700, w, 700 - y); for (let i = 0; i < 26; i++) { const v = rnd(y + 50, 690), q = Math.min(1, (v - y) / 110); k.disc(i % 2 ? k.dark(st, 0.22) : k.light(st, 0.4), x + d + rnd(-w, w) * 0.42 * q, v, rnd(3, 8), rnd(4, 10)); } ogive(k, k.dark(st, 0.62), x + d, 700, w * 0.52, (700 - y) * 0.44); ogive(k, panes(k), x + d, 700, w * 0.3, (700 - y) * 0.28); }
        cypress(k, k.mix(p.c, p.near, 0.4), x, 446, 74); for (let i = 0; i < 9; i++) k.disc(p.pale, x + rnd(-6, 6), rnd(384, 434), 2.6); // the tree with its doves
        // The park and pond across the street.
        k.rect(p.near, 0, 696, 1280, 104); for (let i = 0; i < 30; i++) { const u = i * 46 - 10; if (u < 480 || u > 890) k.disc([k.mix(p.mid, p.near, 0.4), k.mix(p.c, p.near, 0.5)][i % 2], u, 676 + rnd(-16, 10), rnd(34, 50), rnd(30, 46)); } for (const u of [70, 250, 420, 960, 1120, 1240]) k.palm(k.mix(p.c, p.near, 0.3), u, 720, rnd(120, 170), rnd(-0.1, 0.12));
        k.disc(k.dark(p.water, 0.2), x, 762, 420, 36); k.disc(p.water, x, 758, 408, 31); clip(k, c => c.ellipse(x, 758, 408, 31, 0, 0, 7), () => { for (const d of [-104, -42, 42, 104]) k.poly(k.alpha(st, 0.35), [x + d - 26, 727], [x + d + 26, 727], [x + d, 800]); for (let i = 0; i < 40; i++) k.rect(k.alpha(p.pale, 0.35), rnd(280, 1100), rnd(730, 786), rnd(20, 60), 1.8); });
      } },
      { name: 'Windmills of La Mancha', sun: [560, 128], draw(k) {
        const { p, rnd } = k, ridge = u => 560 - 60 * Math.sin((u - 60) / 1180 * Math.PI) - (u > 700 ? (u - 700) * 0.1 : 0) + 8 * Math.sin(u / 70);
        k.land(p.far, [[0, 560], [260, 540], [600, 556], [960, 530], [1280, 550]], true); k.land(k.mix(p.far, p.a, 0.3), [[0, 590], [1280, 580]]);
        const hill = k.mix(p.mid, p.a, 0.28); k.land(hill, Array.from({ length: 34 }, (_, i) => [i * 40 - 10, ridge(i * 40)]), true);
        // The old castle at the end of the ridge.
        const st = k.dark(stone(k, 0.45), 0.15); k.rect(st, 1050, 414, 190, 90); crenel(k, st, 1050, 1240, 414, 10, 10); for (const [u, y] of [[1056, 380], [1140, 356], [1236, 388]]) { shaft(k, st, u, y, 44, 520); crenel(k, st, u - 22, u + 22, y, 9, 9); k.rect(p.ink, u - 3, y + 26, 6, 18); }
        const mill = (u, y, s, turn) => {
          taper(k, p.pale, u, y - 1.7 * s, 0.86 * s, y, s); k.rect(k.alpha(p.c, 0.8), u - 0.5 * s, y - 0.16 * s, s, 0.16 * s); arch(k, p.ink, u - 0.1 * s, y, 0.22 * s, 0.44 * s); for (const d of [-0.24, 0.02, 0.26]) k.rect(panes(k), u + d * s - 0.04 * s, y - 1.56 * s, 0.09 * s, 0.1 * s); k.rect(panes(k), u - 0.05 * s, y - 0.95 * s, 0.1 * s, 0.13 * s);
          k.line(k.dark(p.near, 0.2), 0.05 * s, [u + 0.3 * s, y - 2 * s], [u + 0.95 * s, y]); cone(k, k.dark(p.near, 0.15), u, y - 2.35 * s, 1.06 * s, y - 1.68 * s);
          at(k, u - 0.12 * s, y - 1.88 * s, s, () => { for (let i = 0; i < 4; i++) at(k, 0, 0, 1, () => { k.rect(k.dark(p.c, 0.3), -0.028, -1.5, 0.056, 1.5); k.rect(k.alpha(p.pale, 0.55), -0.19, -1.46, 0.38, 1.1); for (let v = 0; v < 8; v++) k.rect(k.dark(p.c, 0.3), -0.2, -1.47 + v * 0.156, 0.4, 0.022); for (const d of [-0.2, 0.18]) k.rect(k.dark(p.c, 0.3), d, -1.47, 0.022, 1.12); }, i * Math.PI / 2); k.disc(p.ink, 0, 0, 0.09); }, turn);
        };
        mill(150, ridge(150) + 6, 46, 0.5); mill(330, ridge(330) + 6, 62, 0.25); mill(500, ridge(500) + 6, 50, 0.7); mill(940, ridge(940) + 8, 74, 0.35); mill(706, ridge(706) + 22, 126, 0.42);
        for (let i = 0; i < 60; i++) { const u = rnd(-10, 1290); k.disc(k.mix(hill, p.near, rnd(0.2, 0.7)), u, ridge(u) + rnd(16, 90), rnd(8, 22), rnd(4, 9)); } crag(k, hill, 0, 1280, 550, 640, 24, 0.7); k.curve(k.light(hill, 0.4), 9, [706, 536], [600, 566], [760, 590], [600, 630], [720, 660]);
        // Rows of saffron flowers on the plain.
        k.land(p.near, [[0, 660], [400, 644], [900, 652], [1280, 640]], true); for (let i = -16; i <= 16; i++) { const g = k.alpha(k.dark(p.near, 0.5), 0.8); k.line(g, 5, [690 + i * 34, 652], [690 + i * 130, 800]); } for (let r = 0; r < 9; r++) { const y = 662 + r * r * 1.75, s = 3 + r * 1.15; for (let i = -18; i <= 18; i++) { const u = 690 + (i + 0.5) * (34 + (y - 652) * 0.65) + rnd(-3, 3); if (u > -20 && u < 1300) { k.poly(k.light(p.c, 0.25), [u, y + s], [u - s, y - s], [u - s * 0.35, y - s * 0.4], [u, y - s * 1.35], [u + s * 0.35, y - s * 0.4], [u + s, y - s]); k.rect(p.a, u - s * 0.12, y - s * 1.2, s * 0.24, s * 0.8); } } }
      } },
    ] },

    andorra: { name: 'Andorra', base: 60, scheme: 'split', scenes: [
      { name: 'Andorra la Vella skyline', sun: [600, 110], draw(k) {
        const { p, rnd } = k, st = stone(k, 0.3), glass = k.light(p.far, 0.35), x = 690;
        k.peak(p.far, 660, 236, 420, 640, 0.3); k.peak(k.light(p.far, 0.1), 1010, 190, 420, 640, 0.34); k.peak(p.far, 260, 316, 380, 640, 0.24);
        k.land(p.mid, [[0, 330], [120, 380], [260, 470], [420, 560], [560, 640], [640, 700]], true); k.land(k.dark(p.mid, 0.15), [[760, 700], [860, 600], [980, 470], [1120, 380], [1280, 280]], true);
        k.pines(k.dark(p.mid, 0.3), 0, 420, 560, 40, 80, 24); k.pines(k.dark(p.mid, 0.38), 960, 1290, 540, 50, 90, 24); for (let i = 0; i < 26; i++) { const l = i % 2, u = l ? rnd(-10, 380) : rnd(1000, 1290); k.pine(k.dark(p.mid, 0.25), u, l ? 420 + u * 0.36 : 560 - (u - 900) * 0.5, rnd(34, 60)); }
        homes(k, -10, 560, u => 560 + u * 0.03, 700, [st, k.dark(st, 0.2), k.mix(p.pale, p.b, 0.35), p.pale], [p.near, k.dark(p.near, 0.2)], 58, 36); homes(k, 850, 1290, u => 580 - (u - 850) * 0.06, 700, [st, k.dark(st, 0.2), k.mix(p.pale, p.b, 0.35), p.pale], [p.near, k.dark(p.near, 0.2)], 58, 36);
        // Sant Esteve's stone bell tower.
        shaft(k, st, 470, 420, 56, 680); for (const y of [478, 540]) row(2, 446, 494, u => arch(k, panes(k), u, y, 13, 34)); k.rect(k.light(st, 0.4), 438, 416, 64, 7); cone(k, p.near, 470, 356, 68, 418); k.poly(st, [498, 690], [498, 600], [560, 556], [622, 600], [622, 690]); k.poly(p.near, [490, 606], [560, 550], [630, 606], [622, 614], [560, 566], [498, 614]); k.disc(panes(k), 560, 604, 12); arch(k, p.ink, 560, 690, 26, 50);
        // Caldea: a needle of mirrored glass with smaller shards around its foot.
        const shard = (u, top, w, base, lean) => { const a = [u + lean, top], l = u - w / 2, r = u + w / 2, m = u + w * 0.08; k.poly(glass, a, [l, base], [m, base]); k.poly(k.mix(glass, p.near, 0.5), a, [m, base], [r, base]); k.poly(k.light(glass, 0.5), a, [l + w * 0.12, base], [l + w * 0.26, base]); for (let i = 1; i < 14; i++) { const t = (i / 14) ** 0.8, y = top + (base - top) * t; k.line(k.alpha(p.ink, 0.28), 1.6, [a[0] + (l - a[0]) * t, y], [a[0] + (m - a[0]) * t, y + 5], [a[0] + (r - a[0]) * t, y - 7]); } k.line(k.light(glass, 0.7), 2.5, a, [m, base]); };
        shard(x - 78, 430, 96, 690, 12); shard(x + 88, 400, 100, 690, -14); shard(x, 150, 134, 690, 6); shard(x + 50, 520, 100, 696, 6); shard(x - 44, 544, 96, 696, -4); if (k.lit) { k.glow(p.glow, x, 600, 190, 0.45); k.glow(p.glow, x + 6, 154, 60, 0.7); }
        k.rect(st, 560, 678, 290, 24); row(12, 566, 844, u => k.rect(panes(k), u - 7, 683, 14, 12));
        // The river between its stone banks.
        k.rect(k.dark(st, 0.4), 0, 698, 1280, 30); for (let u = 0; u < 1280; u += 40) k.rect(k.dark(st, 0.52), u, 712, 36, 2); k.water(726); for (let i = 0; i < 16; i++) k.disc(k.alpha(p.pale, 0.4), rnd(0, 1280), rnd(740, 794), rnd(20, 60), 3); for (const [u, r] of [[120, 30], [420, 22], [900, 34], [1130, 24]]) k.dome(k.dark(st, 0.5), u, 772, r, r * 0.6);
      } },
      { name: 'Santa Coloma church', sun: [822, 118], draw(k) {
        const { p, rnd } = k, st = stone(k, 0.4), dk = k.dark(st, 0.4), slate = k.dark(p.near, 0.1), x = 668;
        k.peak(p.far, 420, 268, 460, 660, 0.2); k.peak(k.light(p.far, 0.12), 960, 210, 480, 660, 0.26); k.land(p.mid, [[0, 420], [200, 470], [460, 560], [700, 580], [940, 520], [1280, 380]], true);
        for (let i = 0; i < 70; i++) { const u = rnd(-10, 1290), top = 470 + Math.abs(u - 660) * -0.12 + 70; k.pine(k.dark(p.mid, rnd(0.1, 0.35)), u, top + rnd(0, 70), rnd(50, 100)); }
        k.land(k.mix(p.mid, p.c, 0.35), [[0, 640], [320, 620], [700, 630], [1280, 600]], true); for (const [u, h] of [[70, 220], [130, 260], [196, 230], [1090, 240], [1150, 280], [1216, 240]]) { k.rect(p.ink, u - 3, 600, 6, 60); k.blob(k.dark(p.a, u % 4 * 0.05), [u, 650 - h], [u - 26, 620 - h * 0.5], [u - 20, 630], [u + 20, 630], [u + 26, 620 - h * 0.5], [u, 650 - h]); }
        const courses = (x0, x1, y0, y1) => { for (let y = y0; y < y1; y += 15) for (let u = x0 + rnd(0, 20); u < x1 - 14; u += rnd(20, 34)) k.rect(rnd() < 0.5 ? k.alpha(p.ink, 0.12) : k.alpha(p.pale, 0.2), u, y, Math.min(rnd(10, 20), x1 - u), 7, 2); };
        // The low nave with its porch, and the small apse at the far end.
        k.rect(k.dark(st, 0.18), 690, 520, 260, 150); courses(740, 944, 530, 660); k.poly(slate, [676, 526], [716, 440], [926, 440], [968, 526]); for (let i = 1; i < 5; i++) k.line(k.alpha(p.pale, 0.14), 2, [676 + 40 - i * 8, 440 + i * 17], [926 + i * 8, 440 + i * 17]); k.rect(k.dark(st, 0.25), 950, 566, 66, 104); k.poly(slate, [944, 570], [952, 526], [1024, 570]); arch(k, panes(k), 976, 630, 10, 28);
        for (const u of [800, 870]) arch(k, panes(k), u, 600, 12, 40); k.poly(slate, [752, 590], [762, 560], [920, 560], [932, 590]); k.rect(p.ink, 762, 590, 158, 80); for (const u of [762, 812, 864, 914]) k.rect(st, u - 5, 590, 12, 80);
        // The round bell tower: four rings of paired arches under a stone cone.
        shaft(k, st, x, 210, 108, 674); clip(k, c => c.rect(x - 54, 210, 72, 464), () => courses(x - 54, x + 20, 218, 664));
        for (let j = 0; j < 4; j++) { const y = 296 + j * 84; for (const [d, s] of [[-34, 0.7], [0, 1], [34, 0.7]]) { arch(k, k.light(st, 0.3), x + d, y, 30 * s + 4, 48); for (const q of [-1, 1]) arch(k, j < 3 ? panes(k) : p.ink, x + d + q * 7 * s, y, 11 * s, 40); k.rect(p.pale, x + d - 1.6, y - 32, 3.2, 32); } k.rect(k.light(st, 0.35), x - 55, y + 12, 110, 5); row(9, x - 52, x + 52, u => k.dome(dk, u, y + 26, 5, 6)); }
        k.rect(k.light(st, 0.35), x - 62, 204, 124, 9); cone(k, slate, x, 128, 132, 207); k.rect(slate, x - 1.5, 106, 3, 26); if (k.lit) k.glow(p.glow, x, 270, 120, 0.3);
        k.land(k.dark(k.mix(p.near, p.mid, 0.6), 0.1), [[0, 670], [340, 660], [760, 668], [1280, 656]], true); k.poly(k.light(p.mid, 0.4), [820, 668], [860, 668], [780, 800], [560, 800]); for (let u = 10; u < 1290; u += 34) if (u < 560 || u > 850) k.disc(k.dark(st, rnd(0.15, 0.45)), u, 716 + rnd(-4, 4), 22, 13);
        for (let i = 0; i < 90; i++) { const u = rnd(0, 1280), y = rnd(736, 796); k.disc([p.a, p.b, p.pale][i % 3], u, y, 3.4); k.rect(p.ink, u - 0.7, y + 3, 1.4, 9); }
      } },
      { name: 'Skiing in the Pyrenees', sun: [590, 116], draw(k) {
        const { p, rnd } = k, snow = k.mix(p.pale, p.far, 0.12), blue = k.mix(p.pale, p.far, 0.4);
        k.peak(p.far, 200, 330, 330, 660, 0.55); k.peak(p.far, 760, 236, 400, 660, 0.6); k.peak(k.light(p.far, 0.1), 1090, 190, 380, 660, 0.62); k.peak(p.mid, 480, 366, 300, 660, 0.5);
        k.land(blue, [[0, 520], [240, 480], [520, 540], [800, 470], [1040, 420], [1280, 380]], true); k.land(snow, [[0, 600], [280, 560], [560, 620], [880, 560], [1280, 450]], true);
        for (let i = 0; i < 46; i++) { const u = rnd(-10, 1290); if (u < 420 || u > 900) { const h = rnd(50, 110), y = (u < 420 ? 640 : 590 - (u - 900) * 0.22) + rnd(-20, 40); k.pine(k.mix(p.near, p.mid, 0.4), u, y, h); k.poly(p.pale, [u - h * 0.09, y - h * 0.82], [u, y - h], [u + h * 0.05, y - h * 0.86], [u - h * 0.02, y - h * 0.78]); } }
        // The chairlift climbing to the right.
        const rope = u => 380 - (u - 60) * 0.2, pole = (u, y) => { taper(k, p.near, u, rope(u), 12, y, 24); k.rect(p.near, u - 46, rope(u) - 4, 92, 9); for (const d of [-40, -20, 20, 40]) k.disc(p.ink, u + d, rope(u) + 5, 5); }; pole(380, 640); pole(1010, 560);
        k.line(p.ink, 4, [-10, rope(-10)], [1290, rope(1290)]);
        const chair = (u, s, colors) => { const y = rope(u); at(k, u, y, s, () => { k.line(p.ink, 5, [0, 0], [0, 66], [-66, 84], [-66, 150]); k.line(p.ink, 5, [0, 66], [66, 84], [66, 150]); k.rect(p.c, -70, 104, 140, 34, 6); k.rect(p.ink, -70, 144, 140, 9, 4);
          colors.forEach((q, i) => { const v = -40 + i * 80 / Math.max(1, colors.length - 1); k.rect(q, v - 16, 92, 32, 56, 10); k.disc(skin(k), v, 80, 12); k.dome(k.dark(q, 0.3), v, 78, 14, 14); k.rect(p.ink, v - 11, 76, 22, 6, 3); for (const d of [-8, 8]) { k.line(k.dark(q, 0.45), 11, [v + d, 146], [v + d + 4, 188]); k.rect(p.ink, v + d - 3, 186, 15, 11, 3); } k.line(p.b, 5, [v - 26, 202], [v + 34, 196], [v + 42, 190]); }); k.line(p.ink, 4, [-66, 120], [-60, 156], [60, 156], [66, 120]); }); };
        chair(140, 0.45, [p.a, p.b]); chair(890, 0.6, [p.b, p.c]); chair(690, 1.05, [p.a, p.b, p.c]);
        // A fresh run with skiers and their tracks.
        k.land(p.pale, [[0, 720], [240, 690], [620, 650], [900, 640], [1280, 560]], true); k.land(blue, [[0, 790], [400, 760], [800, 772], [1280, 730]], true); for (const d of [0, 12]) k.curve(k.alpha(p.far, 0.6), 3, [1000 + d, 636], [900 + d, 664], [1010 + d, 690], [860 + d, 716], [740 + d, 730], [560 + d, 742]);
        const skier = (u, y, s, q) => at(k, u, y, s, () => { k.line(p.ink, 5, [-54, 4], [46, 16], [56, 10]); k.line(k.dark(q, 0.5), 13, [0, 6], [14, -18], [-6, -34]); k.line(q, 20, [-6, -38], [10, -66]); k.disc(skin(k), 18, -84, 10); k.dome(p.b, 18, -85, 12, 12); k.line(q, 8, [8, -62], [30, -46], [38, -52]); k.line(p.ink, 3, [38, -56], [14, 0]); }, -0.1);
        skier(520, 738, 1, p.a); skier(330, 700, 0.6, p.c); skier(1040, 640, 0.55, p.b); for (let i = 0; i < 14; i++) k.disc(k.alpha(p.pale, 0.7), 566 + i * 7, 742 - rnd(0, 20), rnd(4, 12)); k.pine(p.near, 70, 800, 210); k.pine(p.near, 1200, 790, 260);
      } },
    ] },
    italy: { name: 'Italy', base: 45, scheme: 'triadic', scenes: [
      { name: 'Rome skyline', sun: [800, 118], draw(k) {
        const { p } = k, st = stone(k, 0.36), dk = k.dark(st, 0.62), x = 690, R = 370, brick = k.mix(p.a, p.b, 0.35);
        k.land(p.far, [[0, 500], [240, 440], [520, 480], [860, 430], [1280, 490]], true);
        // Rooftops, church domes and St Peter's on the skyline.
        homes(k, -10, 1290, () => 520, 640, [k.mix(p.far, p.a, 0.35), k.mix(p.far, p.pale, 0.35), k.mix(p.far, p.b, 0.3)], [k.mix(p.far, p.b, 0.55)], 46, 28); peters(k, 190, 500, 40); k.rect(stone(k, 0.12), 110, 498, 160, 60);
        for (const [u, y, r] of [[60, 500, 22], [330, 510, 20], [1120, 480, 30], [1220, 510, 20]]) { shaft(k, k.dark(st, 0.15), u, y - r, r * 1.8, y + 50); cupola(k, k.mix(p.mid, p.pale, 0.3), u, y - r + 1, r, r * 1.15, 2); lantern(k, st, p.mid, u, y - r * 2.1, r * 0.3); }
        k.land(k.mix(p.mid, p.near, 0.4), [[0, 610], [300, 600], [980, 600], [1280, 590]], true); for (const [u, h] of [[40, 200], [150, 170], [1190, 210], [1262, 180]]) umbrella(k, k.mix(p.mid, p.near, 0.35), u, 660, h);
        // The Colosseum: a point on the wall is an angle round the ring and a height.
        const at2 = (t, h) => [x + R * Math.sin(t), 618 + 44 * Math.cos(t) - h * (1 + 0.16 * Math.cos(t))], strip = (a, b, h0, h1, color) => { const n = 24, q = Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); k.poly(color, ...q.map(t => at2(t, h0)), ...q.reverse().map(t => at2(t, h1))); };
        const cut = 0.42, end = Math.PI / 2, step = Math.PI / 27;
        const bays = (a, b, h, tall, square, color = dk) => { for (let t = a + step / 2; t < b; t += step) { const [u, y] = at2(t, h), w = R * Math.cos(t) * step * (square ? 0.3 : 0.58); if (w > 2) square ? k.rect(color, u - w / 2, y - tall, w, tall) : arch(k, color, u, y, w, tall); } };
        // Far inside wall first, then the low broken ring, then the tall outer wall.
        k.poly(k.dark(st, 0.34), [x + 60, 640], [x + 60, 400], [x + 150, 392], [x + 236, 402], [x + 300, 424], [x + 340, 452], [x + 356, 640]); for (let i = 0; i < 8; i++) for (const y of [458, 510]) arch(k, dk, x + 170 + i * 23, y + i * 1.6, 13, 34);
        strip(cut - 0.1, end, 0, 148, k.dark(st, 0.14)); for (const h of [6, 78]) bays(cut, end, h, 52); for (const h of [68, 140]) strip(cut, end, h, h + 7, k.light(st, 0.2)); k.poly(k.dark(st, 0.14), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const [u, y] = at2(cut + i * 0.13, 146 + (i % 2) * 12); return [u, y]; }), at2(cut + 0.95, 130), at2(cut, 130));
        strip(-end, cut, 0, 274, st); strip(0.2, cut, 0, 274, k.dark(st, 0.1)); k.poly(k.dark(st, 0.26), at2(cut, 274), at2(cut + 0.05, 250), at2(cut + 0.1, 190), at2(cut + 0.17, 140), at2(cut + 0.22, 0), at2(cut, 0)); // the sloping brick buttress
        for (const h of [6, 78, 150]) { bays(-end, cut, h, 52); for (let t = -end; t <= cut; t += step) { const [u, y] = at2(t, h), w = Math.max(1, 6 * Math.cos(t)); k.rect(k.light(st, 0.32), u - w / 2, y - 60, w, 60); } } for (const h of [68, 140, 212, 266]) strip(-end, cut, h, h + 8, k.light(st, 0.4)); bays(-end, cut, 230, 18, true);
        if (k.lit) { k.glow(p.glow, x - 80, 520, 260, 0.28); for (const h of [6, 78, 150]) for (let t = -end + step / 2; t < cut; t += step) { const [u, y] = at2(t, h), w = R * Math.cos(t) * step * 0.4; if (w > 3) arch(k, k.alpha(p.glow, 0.7), u, y, w, 32); } }
        // The old paved way, broken columns, a pine and a scooter.
        k.land(k.mix(p.near, p.mid, 0.3), [[0, 660], [320, 664], [690, 680], [1040, 664], [1280, 654]], true); k.poly(k.dark(stone(k, 0.2), 0.35), [640, 676], [760, 676], [980, 800], [440, 800]); clip(k, c => { c.moveTo(640, 676); c.lineTo(760, 676); c.lineTo(980, 800); c.lineTo(440, 800); }, () => { for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) { const y = 684 + i * i * 3.6 + i * 3, w = 18 + i * 9; k.disc(k.dark(stone(k, 0.2), 0.52), 698 + (j - 4 + (i % 2) * 0.5) * w * 1.05, y, w * 0.45, 2.5 + i * 1.2); } });
        for (const [u, h] of [[1000, 190], [1060, 210], [1124, 130]]) { k.rect(st, u - 18, 744, 36, 12); shaft(k, st, u, 748 - h, 24, 746); k.poly(k.light(st, 0.4), [u - 20, 742 - h], [u + 20, 742 - h], [u + 12, 760 - h], [u - 12, 760 - h]); for (const d of [-6, 0]) k.rect(k.dark(st, 0.2), u + d, 762 - h, 2, h - 20); } k.rect(k.light(st, 0.2), 974, 526, 112, 18);
        umbrella(k, k.dark(k.mix(p.mid, p.near, 0.5), 0.15), 236, 760, 330); at(k, 420, 744, 1.1, () => { for (const d of [-36, 36]) { k.disc(p.ink, d, 0, 13); k.disc(p.pale, d, 0, 5); } k.blob(p.b, [-58, -6], [-52, -34], [-22, -38], [-8, -14], [14, -10], [22, -48], [32, -50], [34, -8], [20, 0], [-20, 2], [-58, -6]); k.rect(p.ink, -52, -44, 42, 8, 4); k.line(p.ink, 4, [26, -46], [24, -62], [12, -64]); k.disc(k.lit ? p.glow : p.pale, 31, -56, 6); if (k.lit) k.glow(p.glow, 34, -56, 40, 0.6); });
      } },
      { name: 'Venice waterfront', sun: [830, 122], draw(k) {
        const { p, rnd } = k, brick = k.mix(k.dark(p.a, 0.12), p.b, 0.25), pink = k.mix(p.pale, p.b, 0.34), st = stone(k, 0.1), x = 680, copper = k.mix(p.c, p.mid, 0.25);
        homes(k, -10, 640, () => 560, 700, [k.mix(p.a, p.pale, 0.3), k.mix(p.b, p.pale, 0.4), k.dark(p.a, 0.2), pink], [k.dark(p.a, 0.4)], 52, 40);
        // Santa Maria della Salute across the canal mouth.
        k.rect(st, 90, 560, 250, 150); for (let i = 0; i < 6; i++) k.disc(k.light(st, 0.5), 126 + i * 36, 548, 14); cupola(k, copper, 318, 500, 28, 36, 2); shaft(k, st, 318, 498, 52, 570); lantern(k, st, copper, 318, 466, 11); shaft(k, st, 206, 470, 158, 566); row(7, 132, 280, u => arch(k, panes(k), u, 540, 11, 44)); cupola(k, copper, 206, 471, 82, 100, 4); lantern(k, st, copper, 206, 374, 26); k.poly(k.light(st, 0.4), [156, 606], [206, 574], [256, 606]); arch(k, k.dark(st, 0.6), 206, 708, 40, 84); for (const d of [-44, -28, 28, 44]) k.rect(k.light(st, 0.5), 206 + d - 4, 606, 8, 102); for (const u of [112, 312]) arch(k, panes(k), u, 690, 18, 60);
        // St Mark's domes, then the bell tower.
        for (const [u, y, r] of [[806, 440, 30], [872, 426, 38], [942, 440, 30]]) { shaft(k, st, u, y, r * 1.7, 520); cupola(k, copper, u, y, r, r * 1.15, 2); k.rect(p.a, u - 1.5, y - r * 1.7, 3, r * 0.6); k.disc(p.a, u, y - r * 1.45, 4); }
        shaft(k, brick, x, 300, 84, 700); for (const d of [-28, -9, 10]) k.rect(k.dark(brick, 0.28), x + d, 316, 8, 380); for (const [d, y] of [[-20, 380], [-20, 480], [-20, 580]]) k.rect(p.ink, x + d + 9, y, 5, 14);
        k.rect(k.light(st, 0.5), x - 48, 292, 96, 11); shaft(k, st, x, 226, 84, 294); row(4, x - 38, x + 38, u => arch(k, k.lit ? p.glow : k.dark(st, 0.6), u, 290, 13, 52)); k.rect(k.light(st, 0.5), x - 48, 218, 96, 10); shaft(k, brick, x, 176, 80, 219); k.rect(k.light(st, 0.5), x - 44, 172, 88, 7); k.disc(p.a, x - 8, 198, 11); cone(k, copper, x, 74, 82, 173); k.rect(p.a, x - 2, 48, 4, 30); k.disc(p.a, x, 48, 5); k.poly(p.a, [x, 54], [x - 13, 44], [x - 9, 62]); k.poly(p.a, [x, 54], [x + 13, 44], [x + 9, 62]);
        // The library, and the Doge's Palace: arcade, lace of pointed arches, rosy patterned wall.
        shaft(k, k.mix(st, p.a, 0.3), 748, 560, 60, 706); arch(k, k.dark(st, 0.6), 748, 706, 26, 60); k.disc(k.mix(p.far, p.mid, 0.5), 748, 600, 13); k.ring(p.a, 3, 748, 600, 13);
        k.rect(st, 556, 566, 170, 146); row(6, 560, 722, u => { arch(k, k.dark(st, 0.6), u, 710, 18, 60); arch(k, panes(k), u, 632, 14, 44); }); crenel(k, st, 558, 726, 566, 5, 12);
        k.rect(k.dark(st, 0.62), 770, 584, 520, 126); k.rect(pink, 770, 470, 520, 116); for (let j = 0; j < 6; j++) for (let u = 776 + (j % 2) * 12; u < 1280; u += 24) k.poly(k.alpha(p.pale, 0.42), [u, 482 + j * 17], [u + 7, 489 + j * 17], [u, 496 + j * 17], [u - 7, 489 + j * 17]);
        row(5, 790, 1280, (u, i) => { if (i === 2) { k.rect(st, u - 32, 486, 64, 96); k.poly(st, [u - 34, 488], [u, 440], [u + 34, 488]); } ogive(k, st, u, 582, 48, 82); ogive(k, panes(k), u, 582, 34, 68); k.rect(st, u - 1.5, 530, 3, 52); }); for (let u = 774; u < 1290; u += 22) k.poly(st, [u - 7, 471], [u, 448], [u + 7, 471]);
        for (let i = 0; i <= 20; i++) { const u = 774 + i * 26; k.rect(st, u - 3, 598, 6, 48); k.ring(st, 4, u + 13, 606, 11, 14, Math.PI, 0); k.disc(st, u, 594, 7); k.disc(k.dark(st, 0.6), u, 594, 2.6); } k.rect(st, 770, 582, 520, 7); k.rect(st, 770, 642, 520, 12); for (let i = 0; i <= 10; i++) { const u = 776 + i * 52; k.rect(st, u - 6, 664, 12, 46); k.ring(st, 7, u + 26, 680, 23, 26, Math.PI, 0); } if (k.lit) k.glow(p.glow, 1000, 660, 260, 0.3);
        k.rect(st, 0, 704, 1280, 12); k.water(714); k.reflect(714, () => { k.rect(brick, x - 42, 600, 84, 114); k.rect(pink, 770, 600, 510, 114); k.rect(st, 90, 620, 250, 94); }, 0.18);
        for (const [u, y] of [[380, 610], [424, 630], [900, 620], [1080, 606]]) { k.rect(p.pale, u - 5, y, 10, 800 - y); for (let v = y + 6; v < 790; v += 24) k.poly(p.b, [u - 5, v + 8], [u + 5, v], [u + 5, v + 12], [u - 5, v + 20]); k.disc(p.a, u, y - 4, 7); }
        // A gondola, its iron comb at the bow.
        k.blob(p.ink, [452, 700], [464, 738], [520, 762], [640, 768], [770, 760], [836, 728], [848, 686], [860, 690], [850, 744], [780, 784], [640, 790], [510, 784], [456, 750], [452, 700]); k.line(p.pale, 5, [852, 688], [850, 664], [866, 660]); for (let i = 0; i < 5; i++) k.line(p.pale, 3, [854, 676 + i * 8], [868, 676 + i * 8]);
        k.curve(p.a, 3, [476, 748], [560, 772], [720, 772], [826, 740]); k.rect(p.b, 604, 738, 70, 24, 8); for (const [u, q] of [[622, p.a], [654, p.c]]) { k.rect(q, u - 11, 722, 22, 34, 8); k.disc(skin(k), u, 713, 9); }
        k.line(k.light(p.a, 0.2), 4, [560, 672], [470, 796]); k.line(p.ink, 9, [516, 754], [520, 710]); k.line(p.ink, 9, [530, 756], [524, 710]); k.rect(p.pale, 508, 660, 28, 54, 8); for (let y = 668; y < 710; y += 11) k.rect(p.b, 508, y, 28, 5); k.line(p.pale, 8, [530, 670], [552, 684]); k.disc(skin(k), 522, 648, 10); k.disc(p.a, 522, 642, 19, 4); k.rect(p.a, 512, 632, 20, 10, 3); k.rect(p.b, 512, 638, 20, 3);
        for (let i = 0; i < 12; i++) k.rect(k.alpha(p.pale, 0.4), rnd(460, 850), rnd(788, 797), rnd(20, 50), 2);
      } },
      { name: 'Leaning Tower of Pisa', sun: [590, 116], draw(k) {
        const { p, c } = k, st = k.mix(stone(k, 0.08), p.pale, 0.4), sh = k.dark(st, 0.5), roof = k.mix(p.mid, p.pale, 0.15), x = 712;
        k.land(p.far, [[0, 520], [180, 450], [380, 500], [640, 420], [900, 480], [1280, 430]], true); k.land(p.mid, [[0, 590], [320, 560], [760, 590], [1280, 560]], true); for (const u of [980, 1024, 1068, 1112, 1230]) cypress(k, k.dark(p.mid, 0.25), u, 670, 190 + (u % 5) * 14); homes(k, 960, 1290, () => 590, 660, [k.mix(p.a, p.pale, 0.4), k.mix(p.b, p.pale, 0.4)], [k.dark(p.a, 0.3)], 50, 34);
        const arcade = (x0, x1, y, h, n, gap = 0.66) => { k.rect(sh, x0, y - h, x1 - x0, h); row(n, x0, x1, u => { const w = (x1 - x0) / n; k.ring(st, w * 0.18, u, y - h + w * 0.52, w * 0.42, w * 0.42, Math.PI, 0); }); for (let i = 0; i <= n; i++) k.rect(st, x0 + (x1 - x0) * i / n - 2, y - h * 0.8, 4, h * 0.8); k.rect(k.light(st, 0.4), x0 - 4, y - h - 6, x1 - x0 + 8, 7); };
        // The baptistery and the cathedral's front and long side.
        shaft(k, st, 112, 540, 190, 690); arcade(20, 204, 560, 34, 13); row(8, 20, 204, u => arch(k, k.dark(st, 0.35), u, 688, 15, 70)); for (let i = 0; i < 9; i++) k.poly(st, [22 + i * 21, 524], [33 + i * 21, 496], [44 + i * 21, 524]); cupola(k, k.mix(st, p.b, 0.28), 112, 520, 78, 92, 4); cone(k, k.mix(st, p.b, 0.28), 112, 404, 30, 440); k.disc(p.a, 112, 402, 5);
        k.rect(st, 330, 540, 290, 150); k.poly(roof, [330, 542], [346, 500], [610, 500], [620, 542]); k.rect(k.dark(st, 0.08), 350, 470, 260, 34); k.poly(roof, [344, 472], [366, 430], [604, 430], [612, 472]); row(12, 356, 608, u => k.rect(panes(k), u - 3, 480, 6, 18)); row(11, 334, 616, u => arch(k, k.dark(st, 0.3), u, 688, 18, 104)); row(11, 334, 616, u => k.rect(panes(k), u - 3, 610, 6, 34)); for (let y = 556; y < 690; y += 18) k.rect(k.alpha(p.ink, 0.1), 330, y, 290, 4);
        shaft(k, st, 500, 408, 88, 440); cupola(k, roof, 500, 410, 46, 74, 3); k.rect(p.a, 498, 322, 4, 18);
        k.poly(st, [256, 690], [256, 540], [276, 520], [276, 466], [318, 424], [360, 466], [360, 520], [380, 540], [380, 690]); arcade(282, 354, 506, 26, 7); arcade(282, 354, 474, 20, 7); arcade(262, 374, 552, 28, 10); arcade(262, 374, 588, 28, 10); row(3, 262, 374, u => { arch(k, k.dark(st, 0.3), u, 690, 32, 86); k.rect(k.dark(p.b, 0.4), u - 9, 636, 18, 54); });
        k.land(k.mix(p.near, p.mid, 0.55), [[0, 684], [500, 680], [1280, 672]], true);
        // The tower, all eight storeys, leaning as one.
        at(k, x, 700, 1, () => {
          const W = 132; k.rect(k.dark(st, 0.35), -W / 2 - 14, -8, W + 28, 16); shaft(k, st, 0, -84, W, 0); row(7, -W / 2 + 2, W / 2 - 2, (u, i) => { const w = [9, 15, 19, 20, 19, 15, 9][i]; arch(k, k.dark(st, 0.3), u, -4, w, 68); k.rect(k.light(st, 0.5), u - w / 2 - 3, -68, 3, 64); }); arch(k, p.ink, 0, -2, 18, 40); k.rect(k.light(st, 0.4), -W / 2 - 5, -92, W + 10, 9);
          for (let j = 0; j < 6; j++) { const y = -92 - j * 58; k.rect(k.dark(st, 0.18), -W / 2 + 6, y - 58, W - 12, 58); for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * Math.PI, u = -Math.cos(a) * (W / 2 - 3), w = Math.max(4, Math.sin(a) * 19); arch(k, k.lit ? k.mix(sh, p.glow, 0.45) : sh, u, y - 1, w, 45); } for (let i = 0; i <= 9; i++) { const u = -Math.cos(i / 9 * Math.PI) * (W / 2 - 3); k.rect(k.light(st, 0.5), u - 2, y - 38, 4, 38); k.disc(k.light(st, 0.5), u, y - 38, 4, 3); } k.rect(st, -W / 2 - 3, y - 58, W + 6, 9); k.rect(k.light(st, 0.5), -W / 2 - 5, y - 60, W + 10, 4); }
          k.poly(k.alpha(p.ink, 0.2), [W * 0.2, 0], [W / 2, 0], [W / 2, -440], [W * 0.2, -440]);
          shaft(k, st, 0, -498, 92, -440); row(5, -44, 44, (u, i) => arch(k, i % 2 ? panes(k) : sh, u, -444, i % 2 ? 17 : 10, i % 2 ? 42 : 30)); k.rect(k.light(st, 0.5), -51, -504, 102, 8); k.rect(k.light(st, 0.3), -44, -516, 88, 3); for (let i = 0; i < 9; i++) k.rect(k.light(st, 0.3), -44 + i * 10.7, -516, 2, 13); k.rect(p.ink, 20, -546, 2, 32);
        }, 0.075);
        if (k.lit) k.glow(p.glow, x + 14, 470, 220, 0.28);
        k.land(k.mix(p.near, p.mid, 0.38), [[0, 704], [600, 706], [1280, 696]], true); k.poly(k.dark(st, 0.25), [0, 742], [1280, 726], [1280, 752], [0, 774]); for (let i = 0; i < 70; i++) { const u = k.rnd(0, 1280); k.line(k.alpha(p.pale, 0.22), 2, [u, 780], [u + 3, 772]); }
        for (const [u, q] of [[470, p.b], [504, p.c], [900, p.b], [1040, p.a], [1064, p.c]]) person(k, q, u, 760, 48); person(k, p.a, 836, 752, 56); k.line(p.a, 6, [830, 712], [804, 700]); k.line(p.a, 6, [832, 720], [806, 712]);
      } },
    ] },

    sanmarino: { name: 'San Marino', base: 108, scheme: 'triadic', scenes: [
      { name: 'Guaita tower on Monte Titano', sun: [840, 108], draw(k) {
        const { p, rnd } = k, st = stone(k, 0.3), rock = k.mix(p.mid, p.pale, 0.38), wood = k.mix(p.near, p.a, 0.25);
        // The plain far below, and the Adriatic.
        k.rect(k.light(p.water, 0.2), 0, 470, 1280, 40); k.land(p.far, [[0, 500], [300, 488], [700, 500], [1280, 484]], true); k.land(k.mix(p.far, p.a, 0.2), [[0, 540], [260, 520], [560, 560], [900, 520], [1280, 548]], true); k.land(k.mix(p.mid, p.a, 0.24), [[0, 590], [320, 566], [860, 580], [1100, 560], [1280, 590]], true); for (let i = 0; i < 60; i++) { const u = rnd(820, 1280), y = rnd(560, 780), w = rnd(30, 80); k.poly([k.mix(p.far, p.a, 0.35), p.mid, k.mix(p.mid, p.a, 0.25)][i % 3], [u, y], [u + w, y - 6], [u + w * 1.2, y + 10], [u + 6, y + 14]); if (i % 4 === 0) home(k, p.pale, p.b, u, y, 14, 9); }
        // The ridge: woods on the left, sheer cliff on the right.
        k.land(rock, [[300, 800], [420, 560], [520, 440], [580, 386], [700, 372], [826, 376], [850, 420], [838, 500], [872, 580], [880, 680], [930, 800]]); k.poly(k.dark(rock, 0.3), [826, 376], [850, 420], [838, 500], [872, 580], [880, 680], [930, 800], [760, 800], [776, 620], [742, 520], [770, 440]);
        for (let i = 0; i < 26; i++) { const u = rnd(600, 850), y = rnd(410, 760); k.line(k.alpha(p.ink, 0.22), rnd(2, 5), [u, y], [u + rnd(-8, 10), y + rnd(24, 70)]); } crag(k, rock, 600, 800, 420, 760, 40, 0.8);
        k.land(wood, [[-10, 720], [160, 640], [330, 560], [450, 470], [560, 396], [620, 420], [640, 520], [690, 640], [700, 800]], true); for (let i = 0; i < 230; i++) { const t = Math.sqrt(i / 230), u = rnd(-10, 640), top = u < 560 ? 720 - (u + 10) * 0.56 : 420 + (u - 560) * 1.6, y = top + (800 - top) * t; k.disc([wood, k.light(wood, 0.12), k.dark(wood, 0.25), k.mix(wood, p.a, 0.3)][i % 4], u, y, rnd(14, 26), rnd(12, 22)); }
        // Outer wall, inner wall, and the five-sided keep with its sloping roof.
        const wall = (x0, x1, y, b, q) => { k.rect(q, x0, y, x1 - x0, b - y); crenel(k, q, x0, x1, y, 11, 12); for (let i = 0; i < (x1 - x0) / 9; i++) k.rect(k.alpha(p.ink, 0.12), rnd(x0, x1 - 16), rnd(y + 8, b - 8), 14, 6); };
        k.poly(k.dark(st, 0.12), [470, 500], [470, 432], [590, 352], [600, 420]); for (let i = 0; i < 6; i++) k.rect(k.dark(st, 0.12), 472 + i * 20, 418 - i * 13.4, 11, 26);
        shaft(k, k.dark(st, 0.05), 484, 410, 40, 500); k.poly(p.b, [458, 414], [484, 384], [510, 414]); wall(580, 836, 330, 392, k.dark(st, 0.14)); shaft(k, st, 818, 312, 46, 398); crenel(k, st, 795, 841, 312, 9, 11); k.rect(p.ink, 806, 334, 6, 18);
        wall(616, 790, 290, 350, st); k.poly(p.b, [596, 322], [622, 292], [672, 292], [686, 322]); k.rect(st, 602, 320, 80, 40); row(3, 606, 680, u => k.rect(panes(k), u - 4, 330, 8, 14));
        k.poly(st, [672, 330], [672, 176], [708, 184], [708, 340]); k.poly(k.light(st, 0.2), [708, 340], [708, 184], [752, 176], [752, 330]); k.poly(k.dark(st, 0.25), [752, 334], [752, 176], [772, 170], [772, 326]); for (let i = 0; i < 40; i++) k.rect(k.alpha(p.ink, 0.12), rnd(674, 756), rnd(192, 316), 12, 6);
        k.rect(k.light(st, 0.35), 666, 172, 112, 8); crenel(k, st, 666, 778, 172, 12, 14); k.poly(k.mix(p.b, p.near, 0.2), [674, 158], [712, 126], [772, 146], [772, 160]); k.rect(p.ink, 726, 90, 3, 46); k.line(p.a, 4, [718, 96], [728, 90], [740, 98]); for (const [u, y] of [[688, 214], [728, 206], [728, 264]]) k.rect(panes(k), u, y, 8, 20); if (k.lit) { k.glow(p.glow, 722, 250, 170, 0.4); }
        gulls(k, [930, 300, 16], [980, 336, 12], [900, 350, 10]); for (let i = 0; i < 30; i++) k.disc(k.mix(wood, p.ink, rnd(0.2, 0.5)), i * 46, 796 - 24 * Math.sin(i * 0.9) ** 2, 40, 30);
      } },
      { name: 'Palazzo Pubblico', sun: [830, 118], draw(k) {
        const { p } = k, st = stone(k, 0.3), dk = k.dark(st, 0.5), lt = k.light(st, 0.4), x = 700, red = k.dark(p.b, 0.15);
        k.land(p.far, [[0, 470], [260, 420], [560, 470], [900, 440], [1280, 480]], true); k.rect(k.light(p.water, 0.2), 0, 512, 1280, 10); k.land(p.mid, [[0, 560], [300, 530], [1280, 550]], true);
        // Stone houses closing the square on both sides.
        const side = (x0, w, y, q) => { k.rect(q, x0, y, w, 712 - y); k.poly(red, [x0 - 8, y + 2], [x0 + w * 0.12, y - 34], [x0 + w * 0.88, y - 34], [x0 + w + 8, y + 2]); const n = Math.round(w / 52); row(n, x0, x0 + w, u => { for (let v = y + 24; v < 620; v += 74) { k.rect(k.light(q, 0.4), u - 14, v - 4, 28, 46); k.rect(panes(k), u - 9, v, 18, 36); for (const d of [-20, 10]) k.rect(k.mix(p.c, p.near, 0.3), u + d, v, 10, 36); } arch(k, k.dark(q, 0.6), u, 712, 30, 64); }); };
        side(-20, 190, 440, k.dark(st, 0.12)); side(176, 150, 490, k.mix(st, p.a, 0.25)); side(334, 170, 456, k.mix(st, p.b, 0.18)); side(930, 160, 470, k.mix(st, p.a, 0.25)); side(1098, 200, 430, k.dark(st, 0.12));
        // The palace: three pointed arches below, three triple windows above, battlements on corbels.
        const x0 = 548, x1 = 872; k.rect(st, x0, 330, x1 - x0, 390); k.rect(k.dark(st, 0.14), 820, 330, 52, 390); for (let y = 344; y < 716; y += 15) for (let i = 0; i < 11; i++) k.rect(k.alpha(i % 3 ? p.ink : p.pale, 0.08), k.rnd(x0, x1 - 30), y, k.rnd(14, 28), 7);
        k.rect(lt, x0 - 12, 318, x1 - x0 + 24, 12); for (let u = x0 - 8; u < x1 + 8; u += 18) { k.poly(dk, [u, 330], [u + 10, 330], [u + 6, 348], [u + 4, 348]); } k.rect(st, x0 - 12, 294, x1 - x0 + 24, 26); crenel(k, st, x0 - 12, x1 + 12, 294, 17, 20);
        row(3, x0 + 6, x1 - 6, u => { ogive(k, lt, u, 720, 88, 158); ogive(k, k.lit ? k.mix(dk, p.glow, 0.3) : dk, u, 720, 70, 140); ogive(k, k.dark(p.near, 0.35), u, 720, 38, 88); k.rect(lt, u - 43, 420, 86, 104); k.rect(lt, u - 46, 414, 92, 7); for (const d of [-26, 0, 26]) { ogive(k, panes(k), u + d, 520, 21, 78); k.rect(st, u + d - 1, 470, 2, 50); } for (const d of [-13, 13]) k.disc(panes(k), u + d, 436, 5); });
        k.rect(lt, x0 - 4, 540, x1 - x0 + 8, 8); k.rect(lt, 654, 528, 92, 26); row(6, 656, 744, u => k.rect(dk, u - 4, 533, 8, 16)); for (const u of [664, 736]) k.poly(dk, [u - 6, 554], [u + 6, 554], [u + 2, 574], [u - 2, 574]); for (const u of [601, 700, 799]) { k.disc(lt, u, 384, 13); k.disc(k.mix(p.c, p.pale, 0.2), u, 384, 9); }
        // The clock tower on the left corner with its belfry.
        shaft(k, st, 600, 182, 84, 320); k.rect(lt, 550, 176, 100, 10); for (let u = 554; u < 646; u += 16) k.poly(dk, [u, 186], [u + 8, 186], [u + 4, 200]); crenel(k, st, 550, 650, 178, 13, 16); clock(k, 600, 262, 25); if (k.lit) k.glow(p.glow, 600, 262, 70, 0.4); k.rect(k.mix(p.b, p.pale, 0.2), 578, 214, 44, 16); 
        for (const d of [-18, 14]) k.rect(st, 600 + d, 118, 5, 50); k.poly(st, [576, 122], [600, 98], [624, 122]); k.dome(p.a, 600, 150, 10, 16); k.rect(p.a, 588, 149, 24, 4); k.rect(p.ink, 599, 76, 2, 24);
        // The sloping square, paved in a fan, with lamps and strollers.
        k.rect(lt, 520, 712, 380, 8); k.rect(st, 505, 720, 410, 8); k.land(k.mix(p.near, st, 0.35), [[0, 712], [500, 712], [504, 728], [916, 728], [920, 712], [1280, 712]]); for (let i = -9; i <= 9; i++) k.line(k.alpha(p.pale, 0.28), 2.5, [x + i * 44, 728], [x + i * 130, 800]); for (const y of [744, 768]) k.line(k.alpha(p.pale, 0.28), 2.5, [0, y], [1280, y]);
        for (const u of [470, 960]) { k.rect(p.ink, u - 3, 600, 6, 130); k.poly(k.lit ? p.glow : p.pale, [u - 11, 576], [u + 11, 576], [u + 7, 602], [u - 7, 602]); k.poly(p.ink, [u - 14, 577], [u, 564], [u + 14, 577]); if (k.lit) k.glow(p.glow, u, 590, 80, 0.6); }
        for (const [u, y, q, h] of [[420, 762, p.b, 62], [448, 764, p.a, 56], [900, 752, p.c, 56], [1010, 780, p.b, 68], [250, 748, p.c, 50], [1160, 752, p.a, 52]]) person(k, q, u, y, h);
      } },
      { name: 'Cable car above Borgo Maggiore', sun: [560, 124], draw(k) {
        const { p, rnd } = k, st = stone(k, 0.3), rock = k.mix(p.mid, p.pale, 0.38), red = k.dark(p.b, 0.12);
        k.rect(k.light(p.water, 0.25), 0, 430, 1280, 60); for (const [u, w] of [[120, 24], [420, 18], [700, 26]]) k.poly(p.pale, [u, 446], [u + w * 0.4, 446 - w], [u + w * 0.5, 446]); k.land(p.far, [[0, 480], [300, 470], [640, 484], [1280, 470]], true); k.land(k.mix(p.far, p.a, 0.2), [[0, 530], [300, 505], [620, 540], [900, 510], [1280, 540]], true); k.land(k.mix(p.mid, p.a, 0.24), [[0, 590], [240, 556], [600, 600], [1000, 560], [1280, 590]], true);
        for (let i = 0; i < 46; i++) { const u = rnd(-20, 1000), y = rnd(520, 640), w = rnd(30, 90); k.poly([k.mix(p.far, p.a, 0.4), p.mid, k.mix(p.mid, p.a, 0.3)][i % 3], [u, y], [u + w, y - 6], [u + w * 1.2, y + 9], [u + 6, y + 12]); } for (const u of [90, 130, 350, 380, 560]) cypress(k, k.dark(p.mid, 0.3), u, 600, 60);
        // The cliff with the old town and the top station on its edge.
        k.land(rock, [[850, 800], [890, 660], [930, 560], [924, 470], [968, 380], [990, 300], [1280, 268]]); k.poly(k.dark(rock, 0.24), [850, 800], [890, 660], [930, 560], [924, 470], [968, 380], [990, 300], [1020, 298], [1010, 400], [980, 500], [990, 600], [950, 800]); crag(k, rock, 1000, 1230, 340, 780, 46); for (let i = 0; i < 26; i++) k.disc(k.dark(p.mid, rnd(0.2, 0.45)), rnd(930, 1290), rnd(560, 790), rnd(18, 36), rnd(14, 26));
        k.rect(st, 1010, 190, 280, 100); crenel(k, st, 1010, 1290, 190, 12, 13); homes(k, 1090, 1290, () => 140, 190, [st, p.pale], [red], 50, 30); shaft(k, st, 1240, 60, 40, 150); crenel(k, st, 1220, 1260, 60, 8, 9);
        k.rect(p.pale, 976, 226, 96, 78); k.rect(k.dark(p.near, 0.2), 962, 216, 118, 14); k.rect(k.lit ? p.glow : p.ink, 976, 246, 60, 40); 
        // The cables, and one car close by, one far below.
        const rope = u => 214 + (1000 - u) * 0.17 + 26 * Math.sin((1000 - u) / 1010 * Math.PI); for (const d of [0, 12]) k.curve(p.ink, d ? 2 : 4, ...Array.from({ length: 15 }, (_, i) => [1000 - i * 74, rope(1000 - i * 74) + d]));
        const car = (u, s, q) => at(k, u, rope(u), s, () => {
          k.rect(p.ink, -52, -9, 104, 14, 6); for (const d of [-40, -16, 16, 40]) k.disc(p.pale, d, -6, 7); k.poly(p.ink, [-7, 0], [7, 0], [16, 70], [-16, 70]); k.rect(p.ink, -60, 66, 120, 10, 4);
          k.blob(q, [-92, 92], [-98, 76], [0, 74], [98, 76], [92, 92], [108, 160], [100, 214], [60, 222], [-60, 222], [-100, 214], [-108, 160], [-92, 92]); k.rect(k.lit ? p.glow : k.light(p.far, 0.5), -88, 98, 176, 62, 10); for (const d of [-46, 0, 46]) k.rect(q, d - 3, 96, 6, 66);
          for (const [d, w] of [[-66, p.c], [-22, p.near], [24, p.b], [66, p.c]]) { k.disc(skin(k), d, 124, 10); k.rect(w, d - 14, 134, 28, 27, 8); } k.rect(p.pale, -102, 172, 204, 12); k.rect(k.dark(q, 0.35), -86, 210, 172, 9, 4);
        });
        car(230, 0.3, p.a); car(684, 1.12, p.b); if (k.lit) k.glow(p.glow, 684, 420, 170, 0.3);
        // Borgo Maggiore: tiled roofs round the square and its clock tower.
        k.land(k.mix(p.near, p.mid, 0.4), [[-10, 660], [260, 630], [560, 640], [860, 690], [920, 720]], true); homes(k, -10, 880, u => 636 + Math.max(0, u - 600) * 0.16, 800, [st, p.pale, k.mix(p.pale, p.a, 0.4), k.mix(p.pale, p.b, 0.35)], [red, k.dark(red, 0.22), k.light(red, 0.12)], 66, 44); shaft(k, st, 420, 540, 44, 730); k.rect(p.pale, 394, 536, 52, 7); clock(k, 420, 572, 14); arch(k, panes(k), 420, 640, 16, 34); k.poly(red, [392, 538], [420, 504], [448, 538]);
      } },
    ] },

    vaticancity: { name: 'Vatican City', base: 20, scheme: 'split', scenes: [
      { name: 'St Peter’s Basilica', sun: [856, 110], draw(k) {
        const { p } = k, x = 690, st = stone(k, 0.16), lt = k.light(st, 0.45), dk = k.dark(st, 0.55);
        k.land(p.far, [[0, 560], [240, 510], [500, 540], [900, 500], [1280, 550]], true); for (const u of [40, 120, 1130, 1230]) umbrella(k, k.mix(p.mid, p.near, 0.3), u, 640, 170);
        // The palace on the right, then the domes, then the wide front.
        k.rect(k.mix(st, p.a, 0.2), 990, 420, 180, 220); k.rect(lt, 984, 414, 192, 9); row(6, 996, 1164, u => { for (const y of [440, 484, 528]) k.rect(panes(k), u - 6, y, 12, 22); });
        for (const d of [-128, 128]) { shaft(k, st, x + d, 402, 60, 462); row(4, x + d - 26, x + d + 26, u => arch(k, panes(k), u, 446, 8, 30)); cupola(k, k.mix(p.mid, p.pale, 0.42), x + d, 403, 33, 38, 3); lantern(k, st, p.mid, x + d, 367, 12); } k.rect(st, x - 170, 430, 340, 60); peters(k, x, 432, 104);
        const x0 = x - 262, x1 = x + 262; k.rect(st, x0, 478, 524, 222); k.rect(k.dark(st, 0.12), x1 - 90, 478, 90, 222); k.rect(lt, x0 - 8, 470, 540, 9); k.rect(lt, x0 - 6, 524, 536, 12);
        for (let i = 0; i < 13; i++) { const u = x0 + 14 + i * 41.3; k.rect(lt, u - 4, 446, 8, 24, 3); k.disc(lt, u, 442, 4.5); k.rect(lt, u - 6, 466, 12, 5); } row(9, x0 + 10, x1 - 10, u => { k.rect(lt, u - 13, 486, 26, 30); k.rect(panes(k), u - 9, 490, 18, 22); });
        row(9, x0 + 10, x1 - 10, (u, i) => { k.rect(lt, u - 15, 552, 30, 52); arch(k, panes(k), u, 602, 20, 42); k.rect(dk, u - (i % 2 ? 12 : 16), 624, i % 2 ? 24 : 32, 76); }); for (const d of [-248, -190, -132, -90, -32, 32, 90, 132, 190, 248]) { const w = Math.abs(d) < 100 ? 18 : 14; shaft(k, lt, x + d, 536, w, 700); k.rect(lt, x + d - w * 0.7, 536, w * 1.4, 9); }
        k.poly(lt, [x - 112, 526], [x, 474], [x + 112, 526]); k.poly(k.dark(st, 0.15), [x - 84, 521], [x, 483], [x + 84, 521]); k.disc(lt, x, 508, 9); k.rect(lt, x - 34, 604, 68, 8);
        for (let i = 0; i < 5; i++) k.rect(i % 2 ? st : lt, x0 - i * 8, 698 + i * 6, 524 + i * 16, 7); if (k.lit) k.glow(p.glow, x, 600, 330, 0.25);
        // Bernini's colonnade, four columns deep, sweeping round on both sides with saints along the top.
        for (const s of [-1, 1]) { const q = t => [x + s * (300 + 400 * t), 640 - 74 * t * t - 6, 712 + 46 * t * t]; k.poly(k.dark(st, 0.62), ...[0, 0.25, 0.5, 0.75, 1].map(t => [q(t)[0], q(t)[1]]), ...[1, 0.75, 0.5, 0.25, 0].map(t => [q(t)[0], q(t)[2]])); for (let i = 0; i <= 26; i++) { const t = i / 26, [u, a, b] = q(t), w = 5 + t * 9; k.rect(s < 0 ? lt : st, u - w / 2, a + 8, w, b - a - 8); if (i % 2 === 0) { k.rect(lt, u - w * 0.3, a - 26 - t * 8, w * 0.6, 14 + t * 8); k.disc(lt, u, a - 28 - t * 8, w * 0.3); } } k.poly(lt, ...[0, 0.25, 0.5, 0.75, 1].map(t => [q(t)[0], q(t)[1] - 14]), ...[1, 0.75, 0.5, 0.25, 0].map(t => [q(t)[0], q(t)[1] + 10 + t * 5])); }
        // The oval square: obelisk in the middle, a fountain on each side.
        k.land(k.mix(p.near, st, 0.3), [[0, 760], [300, 728], [690, 722], [1080, 728], [1280, 760]], true); for (let i = -7; i <= 7; i++) k.line(k.alpha(p.pale, 0.35), 3, [x + i * 26, 744], [x + i * 150, 800]); k.ring(k.alpha(p.pale, 0.35), 3, x, 764, 300, 30);
        k.rect(lt, x - 26, 744, 52, 12); shaft(k, st, x, 716, 32, 746); taper(k, k.mix(p.a, st, 0.45), x, 530, 15, 716, 24); k.poly(k.mix(p.a, st, 0.3), [x - 7.5, 531], [x, 512], [x + 7.5, 531]); k.rect(p.a, x - 1.5, 490, 3, 24); k.rect(p.a, x - 7, 497, 14, 3);
        for (const d of [-250, 250]) { const u = x + d; k.disc(k.dark(st, 0.2), u, 766, 54, 13); k.disc(p.water, u, 763, 47, 9); shaft(k, st, u, 720, 14, 764); k.disc(lt, u, 718, 32, 7); for (const s of [-1, 1]) for (const w of [14, 26]) k.curve(k.alpha(p.pale, 0.75), 3, [u, 708], [u + s * w * 0.5, 676], [u + s * w, 716]); k.line(k.alpha(p.pale, 0.8), 4, [u, 712], [u, 680]); }
        for (const [u, y, q] of [[360, 780, p.b], [384, 782, p.c], [590, 788, p.a], [820, 782, p.b], [1040, 786, p.a], [1064, 784, p.c]]) person(k, q, u, y, 34);
      } },
      { name: 'Vatican Museums spiral staircase', sun: false, draw(k) {
        const { p, c } = k, turns = 5.2, N = 44, bronze = k.mix(k.dark(p.a, 0.3), p.ink, 0.3), step = k.mix(p.pale, p.a, 0.18);
        // Looking straight down the double spiral: each turn is smaller and a little further off center.
        const f = t => 0.62 ** t, pt = (t, r) => { const a = -t * Math.PI * 2 + 0.6, q = f(t) * r; return [700 + 60 * (1 - f(t)) + Math.cos(a) * 1010 * q, 350 + 30 * (1 - f(t)) + Math.sin(a) * 800 * q]; };
        k.rect(k.dark(p.near, 0.4), 0, 0, 1280, 800);
        const band = (t, d, r0, r1, color) => k.poly(color, pt(t, r0), pt(t + d, r0), pt(t + d, r1), pt(t, r1));
        for (let i = 0; i < turns * N; i++) {
          const t = i / N, d = 1.06 / N, q = Math.min(1, t / turns), dim = v => k.dark(v, 0.42 - q * 0.36 + (Math.cos(t * Math.PI * 2 - 1.4) + 1) * 0.1);
          band(t, d, 1.02, 0.79, dim(i % 2 ? step : k.dark(step, 0.16))); band(t, d, 1.02, 0.99, dim(k.dark(step, 0.4))); // the shallow steps
          band(t, d, 0.79, 0.655, dim(bronze)); band(t, d, 0.8, 0.778, dim(k.light(bronze, 0.6))); band(t, d, 0.67, 0.645, dim(k.dark(bronze, 0.5))); // the bronze balustrade
          if (i % 2) { const a = pt(t, 0.765), b = pt(t + d, 0.69), m = pt(t + d / 2, 0.728), s = f(t); k.line(dim(k.light(bronze, 0.4)), 5 * s + 0.6, a, b); k.disc(dim(p.a), m[0], m[1], 13 * s, 11 * s); k.disc(dim(k.dark(bronze, 0.4)), m[0], m[1], 5 * s, 4 * s); }
        }
        // The floor far below, with its patterned round.
        const [cx, cy] = [700 + 60 * (1 - f(turns)), 350 + 30 * (1 - f(turns))], r = f(turns) * 700; k.disc(k.dark(bronze, 0.4), cx, cy, r * 1.05, r * 0.84); k.disc(k.light(step, 0.4), cx, cy, r * 0.92, r * 0.73); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.poly(i % 2 ? p.a : bronze, [cx, cy], [cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.67], [cx + Math.cos(a + 0.3) * r * 0.5, cy + Math.sin(a + 0.3) * r * 0.4]); } k.disc(p.pale, cx, cy, r * 0.2, r * 0.16); k.glow(p.glow, cx, cy, 230, 0.4);
        // Visitors on the way down.
        [0.42, 0.47, 0.62, 0.86, 1.12, 1.18, 1.44, 1.6, 1.93, 2.2, 2.27, 2.6, 3.1].forEach((t, i) => { const [u, v] = pt(t, 0.87 + (i % 3) * 0.03), h = 100 * f(t); k.disc(k.alpha(p.ink, 0.35), u + h * 0.22, v, h * 0.34, h * 0.09); person(k, [p.a, p.b, p.c, p.far][i % 4], u, v, h); });
      } },
      { name: 'Vatican Gardens', sun: [590, 118], draw(k) {
        const { p, rnd } = k, x = 700, st = stone(k, 0.16), lt = k.light(st, 0.45), leaf = k.mix(p.c, p.near, 0.6), hedge = k.mix(p.mid, p.near, 0.35);
        k.land(p.far, [[0, 520], [260, 480], [560, 520], [1280, 480]], true);
        for (const d of [-150, 150]) { shaft(k, st, x + d, 420, 64, 500); cupola(k, k.mix(p.mid, p.pale, 0.42), x + d, 421, 35, 42, 3); lantern(k, st, p.mid, x + d, 380, 13); } peters(k, x, 440, 112);
        k.rect(st, x - 240, 432, 480, 170); k.rect(lt, x - 248, 426, 496, 10); row(11, x - 234, x + 234, (u, i) => { k.rect(lt, u - 19, 438, 7, 164); if (i % 2) arch(k, panes(k), u, 516, 18, 46); }); for (const d of [-120, 0, 120]) { k.rect(st, x + d - 48, 446, 96, 160); k.rect(lt, x + d - 52, 440, 104, 8); arch(k, panes(k), x + d, 524, 22, 56); }
        // Woods either side, tall pines against the sky.
        for (let i = 0; i < 120; i++) { const l = i % 2, d = rnd(0, 1) ** 1.3, u = l ? x - 170 - d * 540 : x + 170 + d * 440; k.disc([leaf, hedge, k.light(hedge, 0.1), k.dark(hedge, 0.2)][i % 4], u, 590 + rnd(-90, 40) * (0.35 + d * 0.6), rnd(26, 50), rnd(24, 44)); }
        for (const [u, h] of [[90, 330], [230, 290], [370, 250], [1010, 260], [1120, 320], [1230, 290]]) umbrella(k, k.mix(hedge, p.mid, 0.3), u, 640, h); for (const u of [440, 486, 920, 966]) cypress(k, k.dark(hedge, 0.12), u, 652, 190);
        // Lawns and clipped box hedges laid out toward a fountain.
        k.land(k.mix(p.mid, p.c, 0.3), [[0, 640], [1280, 640]]); k.poly(st, [x - 40, 640], [x + 40, 640], [x + 300, 800], [x - 300, 800]); k.rect(hedge, 0, 628, x - 46, 22, 6); k.rect(hedge, x + 46, 628, 600, 22, 6);
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u0 = x + s * (74 + i * 168), u1 = x + s * (216 + i * 168), q = 2.1, v0 = x + (u0 - x) * q + s * 70, v1 = x + (u1 - x) * q; const lerp = (a, b, t) => a + (b - a) * t, frame = (t0, t1, m0, m1) => [[lerp(lerp(u0, u1, m0), lerp(v0, v1, m0), t0), 662 + 100 * t0], [lerp(lerp(u0, u1, m1), lerp(v0, v1, m1), t0), 662 + 100 * t0], [lerp(lerp(u0, u1, m1), lerp(v0, v1, m1), t1), 662 + 100 * t1], [lerp(lerp(u0, u1, m0), lerp(v0, v1, m0), t1), 662 + 100 * t1]];
          k.poly(k.dark(hedge, 0.3), ...frame(0, 1.1, 0, 1)); k.poly(k.light(hedge, 0.16), ...frame(0, 1, 0, 1)); k.poly([p.b, p.a, p.c][i], ...frame(0.12, 0.86, 0.08, 0.92)); k.poly(k.light(hedge, 0.16), ...frame(0.24, 0.72, 0.18, 0.82)); k.poly([p.a, p.c, p.b][i], ...frame(0.36, 0.58, 0.32, 0.68)); }
        k.disc(k.dark(st, 0.25), x, 726, 128, 27); k.disc(k.light(st, 0.3), x, 720, 126, 24); k.disc(p.water, x, 720, 112, 18); shaft(k, st, x, 636, 22, 720); k.disc(k.dark(st, 0.2), x, 662, 60, 12); k.disc(lt, x, 657, 60, 10); k.disc(lt, x, 628, 30, 7);
        for (const s of [-1, 1]) for (const w of [22, 46, 74]) k.curve(k.alpha(p.pale, 0.7), 3.5, [x, 622], [x + s * w * 0.55, 566 + w * 0.3], [x + s * w, 640 + w]); k.line(k.alpha(p.pale, 0.85), 5, [x, 626], [x, 574]); for (let i = 0; i < 14; i++) k.disc(k.alpha(p.pale, 0.55), x + rnd(-90, 90), 720 + rnd(-8, 10), rnd(6, 14), 3);
      } },
    ] },
    malta: { name: 'Malta', base: 345, scheme: 'square', scenes: [
      { name: 'Valletta skyline', sun: [820, 116], draw(k) {
        const { p, rnd } = k, st = k.mix(stone(k, 0.1), p.b, 0.28), dk = k.dark(st, 0.45), x = 716, walls = [st, k.light(st, 0.2), k.dark(st, 0.13), k.mix(st, p.b, 0.25)];
        k.rect(k.light(p.water, 0.1), 0, 600, 1280, 120);
        // Limestone houses in steps, with painted wooden balconies.
        const blocks = (x0, x1, top, base, q) => { for (let u = x0; u < x1;) { const w = rnd(34, 66), y = top(u + w / 2) + rnd(-16, 16), c = walls[Math.floor(rnd(0, 4))]; shaft(k, q ? k.mix(c, p.far, q) : c, u + w / 2, y, w, base); if (rnd() < 0.35) k.rect(q ? k.mix(c, p.far, q) : c, u + w * 0.2, y - 14, w * 0.4, 15); for (let v = y + 14; v < base - 16; v += 30) row(Math.round(w / 18), u + 2, u + w - 2, z => { if (!q && rnd() < 0.2) { k.rect([p.c, p.a, k.dark(p.b, 0.2)][Math.floor(rnd(0, 3))], z - 6, v - 3, 12, 19); k.rect(panes(k), z - 4, v, 8, 6); } else k.rect(k.lit && rnd() < 0.5 ? p.glow : k.dark(c, 0.5), z - 3, v, 6, 13); }); u += w; } };
        blocks(-10, 1290, u => 520 - 70 * Math.sin((u + 60) / 1400 * Math.PI), 660, 0.4);
        // St Paul's steeple, then the great oval dome beside it.
        shaft(k, k.light(st, 0.12), 574, 340, 56, 640); for (const y of [408, 480]) arch(k, panes(k), 574, y, 18, 46); k.rect(k.light(st, 0.4), 540, 334, 68, 9); shaft(k, k.light(st, 0.12), 574, 284, 42, 336); arch(k, panes(k), 574, 330, 15, 36); k.rect(k.light(st, 0.4), 548, 279, 52, 7); for (const d of [-22, 22]) cone(k, st, 574 + d, 252, 9, 281); cone(k, k.light(st, 0.12), 574, 130, 38, 281); k.rect(p.a, 573, 112, 2.5, 22); k.rect(p.a, 568, 118, 12, 2.5);
        shaft(k, st, x, 386, 178, 640); for (let i = 0; i < 8; i++) { const u = x - 78 + i * 22.3; arch(k, panes(k), u, 446, 11, 40); k.rect(k.light(st, 0.35), u + 8.5, 394, 5, 60); } k.rect(k.light(st, 0.4), x - 97, 378, 194, 11); k.rect(k.light(st, 0.4), x - 95, 454, 190, 8); cupola(k, k.light(st, 0.08), x, 379, 90, 176, 4); lantern(k, k.light(st, 0.2), st, x, 208, 32);
        if (k.lit) { k.glow(p.glow, x, 330, 200, 0.28); }
        cupola(k, k.mix(st, p.far, 0.25), 300, 486, 30, 36, 2); shaft(k, k.mix(st, p.far, 0.2), 300, 484, 54, 540); for (const u of [390, 440]) { shaft(k, k.mix(st, p.far, 0.15), u, 436, 26, 560); cone(k, dk, u, 408, 28, 437); arch(k, p.ink, u, 474, 9, 24); } cupola(k, k.mix(st, p.far, 0.25), 1080, 470, 38, 46, 2); shaft(k, k.mix(st, p.far, 0.2), 1080, 468, 68, 540);
        blocks(-10, 1290, u => 566 - 74 * Math.sin((u + 60) / 1400 * Math.PI), 680, 0);
        // The bastions, dropping sloped into the harbor.
        const wall = (x0, x1, y, q) => { k.poly(q, [x0, y], [x1, y], [x1 + 14, 722], [x0 - 14, 722]); k.rect(k.light(q, 0.3), x0 - 3, y - 3, x1 - x0 + 6, 7); for (let v = y + 14; v < 714; v += 13) k.line(k.alpha(p.ink, 0.1), 2, [x0 - 6, v], [x1 + 6, v]); }; wall(-10, 1290, 640, k.dark(st, 0.2)); wall(120, 380, 618, k.dark(st, 0.05)); wall(520, 840, 610, k.dark(st, 0.1)); wall(980, 1200, 624, k.dark(st, 0.05)); row(5, 540, 820, u => arch(k, dk, u, 712, 32, 52)); for (const u of [122, 838]) { shaft(k, st, u, 586, 22, 624); cupola(k, st, u, 587, 13, 13); k.rect(p.ink, u - 3, 594, 6, 14); }
        k.water(714); k.reflect(714, () => { k.rect(st, 0, 640, 1280, 80); }, 0.16); luzzu(k, 420, 764, 70, [p.c, p.b, p.a], 1); luzzu(k, 930, 750, 48, [p.a, p.pale, p.c], -1);
        k.poly(p.pale, [588, 742], [800, 742], [780, 766], [604, 766]); k.rect(p.pale, 620, 718, 150, 26, 5); row(8, 626, 764, u => k.rect(panes(k), u - 6, 724, 12, 11)); k.rect(p.c, 590, 750, 206, 5); k.rect(p.a, 690, 704, 20, 16);
      } },
      { name: 'Blue Grotto', sun: [600, 116], draw(k) {
        const { p, rnd } = k, rock = k.mix(k.mix(p.pale, p.b, 0.4), p.ink, k.lit ? 0.24 : 0.08), aqua = k.light(p.water, 0.4), x = 690;
        k.rect(k.light(p.water, 0.12), 0, 548, 1280, 30); k.poly(k.mix(p.far, p.sky[3], 0.35), [120, 549], [150, 530], [300, 524], [330, 549]); // the islet of Filfla
        k.wash(549, 800, k.light(p.water, 0.08), aqua, p.water);
        const face = [[1290, 150], [1180, 158], [1060, 190], [960, 214], [860, 232], [760, 250], [660, 276], [590, 306], [548, 350], [520, 420], [500, 500], [474, 580], [452, 640], [600, 646], [606, 590], [588, 540], [596, 480], [628, 420], [690, 384], [752, 392], [806, 430], [834, 490], [838, 560], [858, 640], [1290, 690]];
        // Inside of the arch first: a shaded roof and far wall.
        k.poly(k.dark(rock, 0.5), [588, 560], [596, 440], [690, 368], [800, 392], [850, 470], [862, 650], [790, 640], [784, 540], [752, 470], [700, 436], [650, 462], [628, 520], [622, 600], [600, 650]);
        k.poly(rock, ...face); clip(k, c => { face.forEach(([u, v], i) => (i ? c.lineTo(u, v) : c.moveTo(u, v))); c.closePath(); }, () => {
          for (let i = 0; i < 11; i++) k.curve(k.alpha(i % 2 ? p.ink : p.pale, 0.16), 5 + (i % 3) * 3, [460, 420 + i * 34], [600, 320 + i * 38], [780, 270 + i * 42], [1000, 236 + i * 44], [1290, 186 + i * 48]); crag(k, rock, 480, 1260, 220, 660, 96); k.poly(k.alpha(p.ink, 0.2), [838, 480], [900, 440], [960, 700], [850, 700]); k.poly(k.alpha(p.ink, 0.22), [560, 340], [600, 320], [600, 480], [580, 660], [530, 660], [556, 480]);
          for (const [u, w, h] of [[940, 60, 90], [1070, 90, 130], [1200, 60, 84]]) { k.blob(k.dark(rock, 0.62), [u - w / 2, 690], [u - w * 0.5, 690 - h * 0.6], [u, 690 - h * 1.2], [u + w * 0.5, 690 - h * 0.6], [u + w / 2, 700], [u - w / 2, 690]); }
          k.curve(k.light(rock, 0.3), 9, [1290, 154], [1060, 194], [860, 236], [660, 280], [560, 336], [520, 420]);
        });
        for (let i = 0; i < 40; i++) { const u = rnd(640, 1290); k.disc(k.mix(p.c, p.near, rnd(0.2, 0.6)), u, 282 - (u - 640) * 0.2 + (u > 1100 ? 14 : 0) + rnd(-8, 8), rnd(8, 20), rnd(5, 9)); }
        // Glowing shallows under the arch.
        k.disc(k.alpha(p.pale, 0.25), 720, 662, 330, 44); k.disc(k.alpha(aqua, 0.75), 720, 650, 200, 32); k.glow(p.pale, 715, 640, 190, 0.4); for (let i = 0; i < 70; i++) k.rect(k.alpha(i % 3 ? p.pale : p.sky[1], rnd(0.15, 0.4)), rnd(-20, 1260), rnd(560, 796), rnd(18, 60), 2); surf(k, 646, 9, 450, 610); surf(k, 676, 16, 850, 1280);
        const trip = (u, y, s, q) => { luzzu(k, u, y, s, q); [-0.55, 0.12, 0.4, 0.6].forEach((d, i) => { k.disc(skin(k), u + d * s, y - s * 0.62, s * 0.07); k.rect([p.a, p.b, p.pale][i % 3], u + d * s - s * 0.08, y - s * 0.55, s * 0.16, s * 0.24, s * 0.04); }); }; trip(716, 628, 44, [p.a, p.pale, p.c]); trip(330, 730, 96, [p.c, p.b, p.a]); gulls(k, [480, 330, 14], [440, 370, 10], [900, 160, 14]);
      } },
      { name: 'Fishing boats at Marsaxlokk', sun: [830, 116], draw(k) {
        const { p, rnd } = k, st = k.mix(stone(k, 0.1), p.b, 0.28), lt = k.light(st, 0.4), x = 690, q = [st, k.light(st, 0.25), k.mix(st, p.a, 0.28), k.mix(st, p.b, 0.3), k.mix(st, p.c, 0.28)];
        k.land(p.far, [[0, 540], [280, 500], [620, 520], [960, 480], [1280, 530]], true);
        for (let u = -10; u < 1290;) { const w = rnd(60, 104), h = rnd(90, 160), c = q[Math.floor(rnd(0, 5))]; if (u + w < x - 100 || u > x + 100) { shaft(k, c, u + w / 2, 642 - h, w, 646); k.rect(k.light(c, 0.35), u, 640 - h, w, 6); row(Math.round(w / 30), u + 2, u + w - 2, (v, i) => { for (let y = 660 - h; y < 590; y += 42) { k.rect([p.c, p.a, p.b][(i + Math.round(u)) % 3], v - 9, y - 3, 18, 28); k.rect(panes(k), v - 6, y, 12, 14); } arch(k, k.dark(c, 0.6), v, 644, 17, 34); }); } u += w; }
        // The parish church: two bell towers, a statue between them, a dome behind.
        shaft(k, st, x + 6, 356, 96, 420); cupola(k, k.mix(p.a, st, 0.35), x + 6, 357, 52, 70, 3); lantern(k, st, p.a, x + 6, 290, 17); k.rect(st, x - 92, 400, 184, 246); k.rect(k.dark(st, 0.14), x + 48, 400, 44, 246); for (const s of [-1, 1]) { const u = x + s * 72; shaft(k, st, u, 296, 48, 646); k.rect(lt, u - 28, 392, 56, 7); k.rect(lt, u - 28, 292, 56, 7); arch(k, k.dark(st, 0.62), u, 382, 22, 60); k.disc(p.a, u, 350, 7, 9); cupola(k, st, u, 293, 22, 24, 1); k.rect(p.a, u - 1.5, 246, 3, 24); k.rect(p.a, u - 6, 252, 12, 3); clock(k, u, 424, 12); arch(k, panes(k), u, 520, 14, 44); }
        k.poly(lt, [x - 50, 402], [x, 364], [x + 50, 402]); k.poly(k.dark(st, 0.12), [x - 34, 398], [x, 373], [x + 34, 398]); k.rect(lt, x - 98, 480, 196, 8); arch(k, panes(k), x, 462, 24, 46); for (const d of [-40, -26, 26, 40]) k.rect(lt, x + d - 4, 488, 8, 156); arch(k, k.dark(p.c, 0.4), x, 646, 38, 92); k.ring(lt, 5, x, 574, 23, 23, Math.PI, 0); if (k.lit) k.glow(p.glow, x, 450, 190, 0.3);
        for (const u of [60, 230, 420, 520, 880, 1010, 1190]) k.palm(k.mix(p.c, p.near, 0.35), u, 650, rnd(100, 140), rnd(-0.1, 0.12)); for (const [u, c] of [[330, p.a], [386, p.b], [830, p.c], [940, p.a], [1090, p.b]]) { k.rect(p.pale, u - 2, 598, 4, 48); k.poly(c, [u - 34, 606], [u, 584], [u + 34, 606]); }
        k.rect(lt, 0, 644, 1280, 9); k.rect(k.dark(st, 0.4), 0, 652, 1280, 14); k.water(664);
        // Bright luzzijiet, each with a pair of eyes on the bow.
        const A = [p.c, p.b, p.a], B = [p.b, p.a, p.c], D = [p.a, p.pale, p.c], fleet = [[110, 690, 58, B, 1], [320, 684, 54, D, -1], [520, 692, 60, A, 1], [920, 688, 58, B, -1], [1130, 692, 62, D, 1], [220, 756, 106, A, 1], [1090, 764, 112, A, -1], [672, 756, 136, B, 1]]; for (const [u, y, s, c, w] of fleet) { k.disc(k.alpha(p.ink, 0.3), u, y + s * 0.13, s * 0.95, s * 0.09); luzzu(k, u, y, s, c, w); }
      } },
    ] },

    greece: { name: 'Greece', base: 240, scheme: 'complementary', scenes: [
      { name: 'Athens skyline', sun: [830, 100], draw(k) {
        const { p, rnd } = k, st = stone(k, 0.34), dk = k.dark(st, 0.5), rock = k.mix(p.mid, st, 0.42), white = [p.pale, stone(k, 0.1), k.mix(p.pale, p.a, 0.3), k.mix(p.pale, p.far, 0.3)];
        k.land(p.far, [[0, 480], [260, 420], [520, 460], [900, 400], [1280, 440]], true);
        // Lycabettus Hill with its little white chapel.
        k.land(k.mix(p.far, p.mid, 0.5), [[-10, 600], [90, 500], [170, 410], [216, 360], [262, 400], [350, 510], [470, 600]], true); k.rect(p.pale, 196, 362, 40, 20); k.dome(p.pale, 210, 363, 10, 11); k.rect(p.pale, 226, 344, 8, 20); homes(k, -10, 1290, () => 520, 660, white.map(q => k.mix(q, p.far, 0.4)), null, 36, 24);
        // The Acropolis rock and its walls.
        k.land(rock, [[350, 700], [386, 560], [420, 476], [440, 440], [980, 432], [1030, 470], [1080, 560], [1130, 700]]); k.poly(k.dark(rock, 0.24), [980, 432], [1030, 470], [1080, 560], [1130, 700], [900, 700], [940, 560]); crag(k, rock, 420, 1010, 480, 620, 60); k.poly(k.dark(st, 0.2), [424, 470], [424, 416], [1000, 404], [1012, 462], [900, 476], [640, 482]); for (let i = 0; i < 90; i++) k.rect(k.alpha(i % 2 ? p.ink : p.pale, 0.13), rnd(430, 980), rnd(420, 462), rnd(12, 24), 6); for (const u of [500, 590, 690, 790, 890]) k.poly(k.dark(st, 0.36), [u, 414], [u + 13, 414], [u + 18, 476], [u - 4, 476]);
        // The Propylaea and the Erechtheion.
        k.rect(k.dark(st, 0.45), 446, 356, 78, 60); row(6, 442, 528, u => k.rect(st, u - 4, 350, 8, 66)); k.rect(st, 438, 340, 94, 13); k.poly(st, [438, 341], [470, 326], [500, 341]); k.rect(st, 930, 366, 66, 42); row(4, 930, 990, u => k.rect(k.light(st, 0.3), u - 4, 360, 8, 48)); k.rect(k.light(st, 0.2), 924, 350, 78, 12);
        // The Parthenon from its corner: eight columns across the front, seventeen along the side.
        const cx = 672, side = (x0, x1, n, w, col, t0, b0, t1, b1) => { const at2 = (q, v) => { const t = t0 + (t1 - t0) * q, b = b0 + (b1 - b0) * q; return [x0 + (x1 - x0) * q, t + (b - t) * v]; }; k.poly(dk, at2(0, 0), at2(1, 0), at2(1, 1), at2(0, 1)); return { at2, col: i => { const q = (i + 0.5) / n, [u, t] = at2(q, -0.02), b = at2(q, 1)[1]; k.poly(col, [u - w * 0.38, t], [u + w * 0.38, t], [u + w * 0.5, b], [u - w * 0.5, b]); k.poly(k.dark(col, 0.22), [u + w * 0.1, t], [u + w * 0.38, t], [u + w * 0.5, b], [u + w * 0.12, b]); k.rect(col, u - w * 0.6, t - 1, w * 1.2, 6); } }; };
        k.poly(k.dark(st, 0.2), [528, 402], [cx, 420], [920, 400], [920, 412], [cx, 436], [528, 414]); k.poly(k.light(st, 0.3), [532, 398], [cx, 414], [916, 396], [916, 402], [cx, 422], [532, 404]);
        const F = side(536, cx - 4, 8, 12, k.light(st, 0.34), 270, 398, 256, 414), S = side(cx + 4, 910, 17, 9.5, k.light(st, 0.12), 256, 414, 280, 396); if (k.lit) { k.poly(k.alpha(p.glow, 0.5), F.at2(0.1, 0.05), F.at2(0.95, 0.05), F.at2(0.95, 1), F.at2(0.1, 1)); k.poly(k.alpha(p.glow, 0.35), S.at2(0.02, 0.05), S.at2(0.98, 0.05), S.at2(0.98, 1), S.at2(0.02, 1)); } for (let i = 0; i < 8; i++) F.col(i); for (let i = 16; i >= 0; i--) S.col(i);
        k.poly(k.light(st, 0.34), [530, 272], [cx, 258], [cx, 224], [530, 244]); k.poly(k.light(st, 0.1), [cx, 258], [916, 282], [916, 256], [870, 251], [866, 262], [790, 252], [786, 239], [cx, 224]); for (let i = 0; i < 14; i++) k.rect(k.alpha(p.ink, 0.22), 536 + i * 9.6, 252 - i * 1.4, 4, 13); for (let i = 0; i < 12; i++) k.rect(k.alpha(p.ink, 0.22), 682 + i * 9.4, 236 + i * 1.3, 4, 12); k.poly(k.dark(st, 0.18), [528, 245], [574, 221], [584, 226], [588, 238], [620, 233], [626, 208], [644, 212], [cx, 225]); k.line(k.light(st, 0.5), 5, [526, 246], [cx + 2, 226]);
        if (k.lit) k.glow(p.glow, 710, 330, 260, 0.35);
        // Trees on the slopes and the old town below.
        for (let i = 0; i < 90; i++) k.disc([k.mix(p.mid, p.near, 0.5), k.dark(p.mid, 0.2), k.mix(p.near, p.b, 0.15)][i % 3], rnd(330, 1150), rnd(590, 640), rnd(16, 30), rnd(12, 22)); for (const u of [396, 420, 1060, 1090]) cypress(k, k.dark(p.mid, 0.35), u, 630, 110); homes(k, -10, 1290, u => 630 + 14 * Math.sin(u / 160), 800, white, [k.dark(p.b, 0.05), k.dark(p.a, 0.15), p.b], 60, 38);
        shaft(k, stone(k, 0.3), 250, 640, 70, 760); cupola(k, k.dark(p.b, 0.1), 250, 641, 40, 34, 3); k.rect(p.pale, 249, 592, 3, 18); k.rect(p.pale, 244, 597, 13, 3); row(4, 220, 280, u => arch(k, panes(k), u, 690, 8, 28));
      } },
      { name: 'Santorini', sun: [560, 128], draw(k) {
        const { p, rnd } = k, wh = k.mix(p.pale, p.far, k.lit ? 0.12 : 0.02), sh = k.mix(p.pale, p.far, 0.42), blue = k.mix(p.c, p.mid, 0.2), rock = k.mix(p.near, p.b, 0.22);
        k.wash(500, 800, k.light(p.water, 0.15), p.water, k.dark(p.water, 0.3)); for (let i = 0; i < 70; i++) k.rect(k.alpha(i % 3 ? p.pale : p.a, rnd(0.12, 0.36)), rnd(0, 700), rnd(506, 790), rnd(14, 50), 1.8); for (let i = 0; i < 26; i++) k.rect(k.alpha(p.glow, 0.45), 560 + rnd(-1, 1) * (12 + i * 1.6), 504 + i * 7, rnd(16, 46), 2.5);
        // Islands of the caldera and a sailing boat.
        k.poly(k.mix(p.far, p.sky[3], 0.2), [-10, 503], [-10, 496], [60, 470], [150, 452], [260, 470], [330, 503]); for (let i = 0; i < 9; i++) k.rect(p.pale, 104 + i * 9, 453 - i % 3 * 2, 7, 8); k.poly(k.mix(p.far, p.mid, 0.4), [250, 512], [300, 488], [400, 484], [450, 512]);
        k.poly(p.pale, [196, 640], [196, 560], [240, 636]); k.poly(p.a, [190, 640], [190, 572], [160, 636]); k.poly(p.ink, [150, 646], [250, 646], [236, 662], [164, 662]);
        // The cliff, then houses stepping down it.
        k.land(rock, [[380, 800], [440, 690], [500, 600], [560, 540], [640, 480], [800, 390], [1000, 310], [1280, 250]]); crag(k, rock, 430, 760, 640, 790, 34);
        const box = (u, y, w, h) => { k.rect(wh, u, y - h, w, h); k.rect(sh, u + w * 0.68, y - h, w * 0.32, h); }, win = (u, y, w = 11, h = 17) => k.rect(k.lit ? p.glow : blue, u - w / 2, y - h, w, h), vault = (u, y, w, h) => { arch(k, wh, u, y, w, h); clip(k, c => c.rect(u + w * 0.2, y - h, w, h), () => arch(k, sh, u, y, w, h)); arch(k, blue, u, y, w * 0.3, h * 0.55); k.disc(k.lit ? p.glow : blue, u, y - h * 0.74, w * 0.08); };
        const line = u => 556 - (u - 540) * 0.42; for (let d = 0; d < 330; d += 42) for (let u = 556 - d * 0.42; u < 1290;) { const w = rnd(46, 88), h = rnd(44, 70), y = line(u) + d * 1.02 + rnd(-8, 8); if (y < 830) { if (rnd() < 0.3) vault(u + w / 2, y + 40, w * 0.86, h + 14); else { box(u, y + 40, w, h); win(u + w * 0.25, y + 26); if (rnd() < 0.6) { arch(k, blue, u + w * 0.5, y + 40, 14, 30); } } } u += w + rnd(-4, 6); }
        // A windmill on the skyline.
        shaft(k, wh, 1160, 226, 72, 320); cone(k, k.dark(p.b, 0.2), 1160, 178, 88, 228); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + 0.32, u = 1140, v = 214; k.line(k.dark(p.near, 0.2), 2, [u, v], [u + Math.cos(a) * 74, v + Math.sin(a) * 74]); k.poly(k.alpha(p.pale, 0.8), [u + Math.cos(a) * 20, v + Math.sin(a) * 20], [u + Math.cos(a) * 72, v + Math.sin(a) * 72], [u + Math.cos(b) * 66, v + Math.sin(b) * 66]); } win(1170, 272);
        // Three blue-domed churches and a gable of bells.
        const church = (u, y, r) => { box(u - r * 1.3, y + r * 1.5, r * 2.6, r * 1.3); arch(k, blue, u, y + r * 1.5, r * 0.44, r * 0.9); shaft(k, wh, u, y - r * 0.32, r * 1.7, y + r * 0.24); row(5, u - r * 0.8, u + r * 0.8, v => arch(k, panes(k), v, y + r * 0.1, r * 0.13, r * 0.3)); k.rect(wh, u - r * 1.02, y - r * 0.4, r * 2.04, r * 0.13); cupola(k, blue, u, y - r * 0.38, r * 0.95, r * 0.95, 2); k.rect(p.pale, u - r * 0.03, y - r * 1.72, r * 0.06, r * 0.42); k.rect(p.pale, u - r * 0.13, y - r * 1.6, r * 0.26, r * 0.06); };
        church(948, 320, 56); church(716, 392, 88);
        k.poly(wh, [842, 540], [842, 352], [866, 320], [890, 352], [890, 540]); k.rect(sh, 878, 340, 12, 200); for (const [u, y] of [[856, 400], [876, 400], [866, 362]]) { arch(k, p.sky[2], u, y, 13, 26); k.dome(p.a, u, y - 4, 5, 9); } k.rect(p.pale, 864.5, 298, 3, 24); k.rect(p.pale, 859, 304, 14, 3); church(1060, 470, 62);
        // Bougainvillea over a white terrace wall.
        k.poly(wh, [420, 800], [470, 730], [1280, 700], [1280, 800]); k.poly(sh, [470, 730], [1280, 700], [1280, 712], [466, 742]); for (let i = 0; i < 90; i++) { const u = 1000 + rnd(-1, 1) * 170; k.disc([p.a, p.b, k.light(p.a, 0.25), k.dark(p.c, 0.3)][i % 4], u, 690 + rnd(-40, 60) * (1 - Math.abs(u - 1000) / 220), rnd(8, 18)); } for (const u of [560, 680]) { k.poly(p.b, [u - 20, 706], [u + 20, 706], [u + 14, 738], [u - 14, 738]); for (let i = 0; i < 9; i++) k.disc(i % 3 ? k.dark(p.c, 0.35) : p.a, u + rnd(-20, 20), 694 + rnd(-16, 10), 9); }
      } },
      { name: 'Monasteries of Meteora', sun: [580, 120], draw(k) {
        const { p, rnd } = k, st = stone(k, 0.3), red = k.dark(p.b, 0.08), rock = k.mix(p.mid, st, 0.36), leaf = k.mix(p.near, p.mid, 0.4);
        k.land(p.far, [[0, 470], [200, 410], [440, 450], [700, 390], [980, 430], [1280, 380]], true); k.land(k.mix(p.far, p.mid, 0.4), [[0, 560], [300, 520], [640, 560], [980, 510], [1280, 560]], true);
        // A rounded stone pillar streaked by rain; pts run up the left side and down the right.
        const pillar = (color, x0, x1, top, base, bulge = 0.12) => { const w = x1 - x0, h = base - top, path = c => { c.moveTo(x0 - w * bulge, base); c.bezierCurveTo(x0 - w * bulge * 0.4, base - h * 0.4, x0 - w * 0.1, top + h * 0.3, x0 + w * 0.04, top + h * 0.06); c.quadraticCurveTo(x0 + w * 0.1, top, x0 + w * 0.24, top); c.lineTo(x1 - w * 0.2, top + 3); c.quadraticCurveTo(x1, top + 4, x1 + w * 0.02, top + h * 0.12); c.bezierCurveTo(x1 + w * 0.08, top + h * 0.4, x1 - w * 0.04, base - h * 0.4, x1 + w * bulge, base); };
          clip(k, path, () => { k.rect(color, x0 - w, top - 5, w * 3, h + 10); k.poly(k.dark(color, 0.3), [x0 + w * 0.7, top], [x0 + w * 0.62, top + h * 0.3], [x0 + w * 0.76, top + h * 0.6], [x0 + w * 0.68, base], [x1 + w, base], [x1 + w, top]); for (let i = 0; i < w / 7; i++) { const u = rnd(x0, x1), v = top + rnd(0, h * 0.7); k.curve(k.alpha(i % 3 ? p.ink : p.pale, 0.17), rnd(2, 7), [u, v], [u + rnd(-8, 8), v + h * 0.15], [u + rnd(-10, 10), v + h * rnd(0.2, 0.4)]); } for (let i = 0; i < 4; i++) { const v = top + h * (0.18 + i * 0.2); k.curve(k.alpha(p.ink, 0.14), 4, [x0 - w * 0.2, v], [x0 + w * 0.5, v + 14], [x1 + w * 0.2, v - 6]); } for (let i = 0; i < w / 16; i++) k.disc(k.mix(leaf, color, 0.3), rnd(x0, x1), rnd(top + h * 0.3, base), rnd(6, 16), rnd(4, 9)); }); };
        const pale = k.mix(rock, p.far, 0.55); pillar(pale, 180, 270, 400, 660); pillar(pale, 300, 360, 440, 660); pillar(pale, 900, 990, 330, 680); pillar(rock, 20, 160, 380, 720); pillar(rock, 1080, 1230, 270, 740);
        // Buildings that hang over the edge: stone below, timber galleries above.
        const cell = (u, y, w, h, wood) => { shaft(k, wood ? k.light(st, 0.35) : st, u, y - h, w, y); k.poly(red, [u - w / 2 - 6, y - h + 2], [u - w * 0.36, y - h - w * 0.16], [u + w * 0.36, y - h - w * 0.16], [u + w / 2 + 6, y - h + 2]); const n = Math.max(2, Math.round(w / 17)); row(n, u - w / 2 + 2, u + w / 2 - 2, v => { k.rect(panes(k), v - 3.5, y - h + 12, 7, 13); if (h > 60) k.rect(k.dark(st, 0.5), v - 3, y - h + 40, 6, 11); }); if (wood) { k.rect(k.dark(p.b, 0.4), u - w / 2 - 5, y - h + 28, w + 10, 5); for (let v = u - w / 2; v < u + w / 2; v += 10) k.line(k.dark(p.b, 0.4), 2.5, [v, y - h + 32], [v + 5, y - h + 42]); } };
        const katholikon = (u, y, r) => { shaft(k, k.mix(st, p.b, 0.22), u, y - r * 1.1, r * 2.6, y); k.poly(red, [u - r * 1.5, y - r * 1.05], [u - r, y - r * 1.45], [u + r, y - r * 1.45], [u + r * 1.5, y - r * 1.05]); shaft(k, k.mix(st, p.b, 0.22), u, y - r * 2.1, r * 1.3, y - r * 1.4); row(4, u - r * 0.6, u + r * 0.6, v => arch(k, panes(k), v, y - r * 1.5, r * 0.15, r * 0.45)); cupola(k, red, u, y - r * 2.05, r * 0.82, r * 0.6, 2); k.rect(p.pale, u - 1.5, y - r * 3.1, 3, r * 0.5); k.rect(p.pale, u - 6, y - r * 2.95, 12, 3); };
        cell(70, 392, 60, 52); cell(116, 390, 44, 40); katholikon(1150, 280, 24); cell(1106, 284, 46, 46); cell(1196, 284, 50, 54, true); k.rect(st, 1084, 276, 140, 12);
        // The great pillar in the middle.
        pillar(k.light(rock, 0.1), 560, 846, 296, 800, 0.2); k.rect(k.dark(st, 0.3), 600, 258, 230, 40); katholikon(706, 262, 34); cell(640, 292, 70, 78, true); cell(780, 294, 84, 88, true); cell(596, 306, 52, 56); cell(830, 312, 44, 60); k.rect(st, 570, 292, 280, 26); k.rect(k.dark(st, 0.24), 760, 292, 90, 26); shaft(k, st, 720, 240, 30, 296); k.poly(red, [700, 242], [720, 220], [740, 242]); arch(k, p.ink, 720, 266, 12, 20); for (const u of [664, 678, 742]) cypress(k, k.dark(leaf, 0.2), u, 294, 54); if (k.lit) k.glow(p.glow, 704, 260, 200, 0.35);
        // Steps cut in the rock, and the winch with its net.
        const zig = [[600, 640], [650, 590], [604, 540], [656, 490], [616, 440], [650, 390], [630, 330]]; k.line(k.light(st, 0.35), 7, ...zig); k.line(k.alpha(p.ink, 0.3), 2, ...zig.map(([u, v]) => [u, v + 6])); k.line(p.ink, 4, [848, 288], [884, 288]); k.line(p.ink, 2, [880, 288], [880, 402]); k.poly(k.alpha(p.a, 0.85), [880, 398], [864, 424], [870, 440], [890, 440], [896, 424]);
        for (let i = 0; i < 170; i++) { const y = 664 + i * 0.8; k.disc([leaf, k.dark(leaf, 0.2), k.light(leaf, 0.12), k.mix(leaf, p.b, 0.35)][i % 4], rnd(-10, 1290), y + rnd(-14, 14), rnd(22, 44), rnd(18, 34)); } for (const u of [250, 300, 930, 1000, 470]) cypress(k, k.dark(leaf, 0.3), u, 720, 130); gulls(k, [470, 340, 15], [510, 370, 11], [960, 270, 13]);
      } },
    ] },
    cyprus: { name: 'Cyprus', base: 340, scheme: 'analogous', scenes: [
      { name: 'Nicosia skyline', sun: [600, 112], draw(k) {
        const { p, rnd } = k, st = stone(k, 0.28), dk = k.dark(st, 0.5), leaf = k.mix(p.mid, p.near, 0.5), wh = k.mix(p.pale, p.far, k.lit ? 0.14 : 0.03);
        k.land(p.far, [[0, 520], [240, 480], [560, 510], [900, 470], [1280, 500]], true); k.city(k.mix(p.far, p.mid, 0.3), -10, 1290, 480, 580, { base: 690 });
        k.building(p.mid, 420, 372, 74, 690, 0.45); k.rect(p.a, 420, 366, 74, 7); k.building(k.light(p.mid, 0.1), 940, 400, 66, 690, 0.45); k.building(p.mid, 1040, 350, 60, 690, 0.45); k.rect(p.mid, 1068, 316, 3, 36); k.building(k.light(p.mid, 0.12), 1150, 420, 84, 690, 0.45);
        // Tower 25: a white block pierced by a scatter of square holes, with gardens on its balconies.
        const x = 806; k.rect(wh, x - 62, 172, 124, 520); k.rect(k.mix(wh, p.far, 0.36), x + 30, 172, 32, 520); for (let j = 0; j < 22; j++) for (let i = 0; i < 6; i++) if (rnd() < 0.72) { const s = rnd(5, 13); k.rect(k.lit && rnd() < 0.7 ? p.glow : k.dark(p.far, 0.45), x - 51 + i * 15 - s / 2 + 3, 190 + j * 22 - s / 2, s, s); } for (let j = 0; j < 15; j++) { const y = 200 + j * 32; k.rect(k.dark(p.far, 0.4), x + 38, y, 24, 20); k.disc([p.c, p.b, p.a][j % 3], x + 50 + rnd(-6, 8), y + 18, rnd(8, 14), rnd(5, 9)); } k.rect(k.light(wh, 0.5), x - 62, 168, 124, 6);
        // Faneromeni church: cross-shaped, a dome on a windowed drum, a carved belfry at the side.
        const u = 634; homes(k, -10, 1290, () => 566, 690, [st, k.mix(p.pale, p.a, 0.2), k.mix(st, p.b, 0.25), k.dark(st, 0.12)], [k.dark(p.b, 0.12), k.dark(p.c, 0.1)], 58, 36);
        k.rect(st, u - 112, 470, 224, 220); k.rect(k.dark(st, 0.14), u + 62, 470, 50, 220); k.rect(k.light(st, 0.4), u - 118, 464, 236, 9); k.poly(st, [u - 58, 466], [u, 422], [u + 58, 466]); k.poly(k.dark(p.b, 0.1), [u - 68, 466], [u, 414], [u + 68, 466], [u + 58, 470], [u, 426], [u - 58, 470]); shaft(k, st, u, 356, 104, 440); row(6, u - 48, u + 48, v => arch(k, panes(k), v, 426, 10, 46)); k.rect(k.light(st, 0.4), u - 58, 350, 116, 8); cupola(k, k.dark(p.b, 0.06), u, 351, 54, 58, 3); k.rect(p.pale, u - 2, 262, 4, 34); k.rect(p.pale, u - 10, 270, 20, 4); row(3, u - 100, u + 100, v => { arch(k, k.light(st, 0.35), v, 690, 46, 130); arch(k, dk, v, 690, 32, 116); arch(k, panes(k), v, 546, 18, 48); });
        shaft(k, st, 510, 372, 50, 690); for (const y of [452, 540]) { arch(k, k.dark(st, 0.62), 510, y, 24, 58); k.rect(k.light(st, 0.4), 480, y + 6, 60, 7); } k.dome(p.a, 510, 432, 8, 14); k.rect(k.light(st, 0.4), 480, 368, 60, 7); cone(k, k.dark(p.b, 0.06), 510, 322, 50, 370); k.rect(p.pale, 508.5, 300, 3, 24); k.rect(p.pale, 503, 306, 14, 3); if (k.lit) k.glow(p.glow, u, 450, 190, 0.3);
        // The sloping Venetian walls and the arched Famagusta Gate; the old moat is a park.
        const wall = k.mix(st, p.a, 0.12); k.poly(wall, [-10, 640], [1290, 640], [1290, 742], [-10, 742]); k.poly(k.dark(wall, 0.2), [980, 640], [1290, 640], [1290, 742], [1020, 742]); for (let y = 652; y < 740; y += 13) for (let i = 0; i < 26; i++) k.rect(k.alpha(i % 2 ? p.ink : p.pale, 0.12), rnd(-10, 1270), y, rnd(18, 34), 8); k.rect(k.light(wall, 0.4), -10, 634, 1300, 9);
        k.rect(k.light(wall, 0.14), 200, 606, 190, 138); k.rect(k.light(wall, 0.45), 192, 600, 206, 9); arch(k, k.light(wall, 0.45), 295, 744, 92, 108); arch(k, k.dark(wall, 0.66), 295, 744, 70, 94); for (const v of [222, 368]) k.disc(k.dark(wall, 0.4), v, 650, 9); k.land(k.mix(p.near, p.mid, 0.35), [[0, 742], [1280, 740]]); k.poly(k.light(wall, 0.1), [262, 744], [328, 744], [400, 800], [190, 800]);
        for (const [v, h] of [[70, 210], [140, 170], [450, 180], [900, 200], [970, 160], [1110, 210], [1220, 170]]) k.palm(leaf, v, 752, h, v % 3 * 0.05 - 0.05); for (let i = 0; i < 26; i++) { const v = i * 52; if (v < 170 || v > 420) k.disc([leaf, k.light(leaf, 0.12), k.mix(leaf, p.b, 0.4)][i % 3], v, 774 + rnd(-10, 10), rnd(20, 36), rnd(14, 24)); }
      } },
      { name: 'Aphrodite’s Rock', sun: [560, 330], draw(k) {
        const { p, rnd } = k, rock = k.mix(k.mix(p.pale, p.a, 0.24), p.ink, k.lit ? 0.32 : 0.1), sea = 470;
        k.wash(sea, 800, k.light(p.water, 0.3), p.water, k.dark(p.water, 0.2)); for (let i = 0; i < 80; i++) k.rect(k.alpha(i % 3 ? p.pale : p.a, rnd(0.12, 0.35)), rnd(0, 1280), rnd(sea + 4, 690), rnd(18, 70), 2); for (let i = 0; i < 34; i++) k.rect(k.alpha(p.glow, 0.55), 560 - 20 + rnd(-1, 1) * (16 + i * 2.4), sea + 3 + i * 6, rnd(20, 60), 2.6);
        k.poly(k.mix(p.far, p.sky[3], 0.25), [960, sea + 1], [1060, 430], [1160, 392], [1290, 360], [1290, sea + 1]); k.poly(k.mix(p.far, p.mid, 0.6), [1050, 560], [1110, 488], [1200, 430], [1290, 404], [1290, 580]); surf(k, 566, 8, 1040, 1280);
        // A stack: outline, shaded right side, slanting beds and a wet, dark foot.
        const stack = (pts, split) => { const b = Math.max(...pts.map(q => q[1])), xs = pts.map(q => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), t = Math.min(...pts.map(q => q[1])), s = (x1 - x0) / 200; k.poly(rock, ...pts); clip(k, c => { pts.forEach(([u, v], i) => (i ? c.lineTo(u, v) : c.moveTo(u, v))); c.closePath(); }, () => { k.poly(k.dark(rock, 0.32), ...split, [x1 + 9, b], [x1 + 9, t]); for (let i = 0; i < 7; i++) { const u = x0 + (x1 - x0) * (i + 0.6) / 7; k.line(k.alpha(p.ink, 0.2), 4 * s, [u + 20 * s, t], [u - 6 * s, t + (b - t) * 0.5], [u - 26 * s, b]); } crag(k, rock, x0, x1 - 30, t + 20, b, Math.round(26 * s), s * 0.7); k.rect(k.alpha(p.ink, 0.42), x0 - 9, b - 20 * s, x1 - x0 + 18, 24 * s); }); };
        stack([[978, 590], [990, 540], [1012, 500], [1034, 508], [1052, 480], [1078, 520], [1096, 560], [1110, 590]], [[1052, 480], [1046, 540], [1060, 590]]);
        stack([[548, 620], [560, 560], [556, 500], [584, 440], [592, 380], [622, 330], [636, 280], [664, 246], [690, 214], [716, 206], [732, 232], [764, 244], [778, 290], [806, 326], [812, 390], [842, 440], [846, 500], [872, 556], [880, 620]], [[716, 206], [722, 290], [752, 350], [738, 430], [772, 510], [760, 620]]);
        stack([[838, 626], [850, 570], [876, 520], [896, 530], [918, 574], [936, 626]], [[896, 530], [890, 580], [904, 626]]); stack([[420, 612], [432, 578], [456, 556], [480, 580], [496, 612]], [[456, 556], [462, 590], [470, 612]]);
        for (let i = 0; i < 12; i++) k.disc(k.mix(p.near, p.ink, 0.3), 690 + i * 7 + rnd(-4, 4), 222 + i * 5 + rnd(0, 14), rnd(5, 11), rnd(4, 7)); surf(k, 618, 24, 530, 960); surf(k, 612, 6, 410, 500); surf(k, 590, 7, 970, 1120);
        // Waves running up a pebble beach.
        for (const [y, a] of [[664, 0.35], [688, 0.6]]) k.curve(k.alpha(p.pale, a), 7, ...Array.from({ length: 18 }, (_, i) => [i * 80 - 40, y + 8 * Math.sin(i * 1.4 + y)])); k.land(p.pale, Array.from({ length: 18 }, (_, i) => [i * 80 - 40, 708 + 9 * Math.sin(i * 1.1)]), true); const sand = k.mix(p.near, rock, 0.5); k.land(sand, Array.from({ length: 18 }, (_, i) => [i * 80 - 40, 720 + 9 * Math.sin(i * 1.1)]), true); for (let i = 0; i < 260; i++) { const y = rnd(734, 800), s = (y - 700) / 10; k.disc([rock, k.dark(rock, 0.3), k.light(rock, 0.3), k.mix(rock, p.b, 0.4), k.mix(rock, p.far, 0.5)][i % 5], rnd(0, 1280), y, s * rnd(0.8, 1.6), s * rnd(0.5, 0.9)); }
        gulls(k, [470, 380, 15], [500, 410, 11], [900, 270, 14], [940, 300, 10]);
      } },
      { name: 'Flamingos at Larnaca Salt Lake', sun: [830, 116], draw(k) {
        const { p, rnd } = k, st = stone(k, 0.22), lead = k.mix(p.mid, p.pale, 0.4), leaf = k.mix(p.mid, p.near, 0.35), x = 690, shore = 520;
        k.land(p.far, [[0, 440], [240, 400], [520, 430], [820, 380], [1080, 410], [1280, 390]], true); k.land(k.mix(p.far, p.mid, 0.5), [[0, 486], [340, 460], [760, 480], [1280, 456]], true);
        // The Tekke: a low domed mosque and one minaret, wrapped in palms.
        const tekke = () => { minaret(k, st, lead, 590, 196, 24, 512, 1); shaft(k, st, x, 420, 190, 514); k.rect(k.light(st, 0.4), x - 100, 414, 200, 8); shaft(k, st, x, 370, 134, 418); k.rect(k.light(st, 0.4), x - 72, 364, 144, 8); row(5, x - 60, x + 60, u => arch(k, panes(k), u, 410, 13, 32)); cupola(k, lead, x, 365, 66, 72, 3); k.rect(p.a, x - 1.5, 270, 3, 26); k.disc(p.a, x, 284, 4); row(5, x - 88, x + 88, u => arch(k, k.dark(st, 0.55), u, 514, 22, 56)); shaft(k, st, 822, 452, 84, 514); cupola(k, lead, 822, 453, 32, 24, 2); row(3, 784, 860, u => arch(k, panes(k), u, 502, 12, 30)); };
        tekke(); if (k.lit) k.glow(p.glow, x, 440, 200, 0.35);
        for (let i = 0; i < 60; i++) { const u = rnd(-10, 1290); if (Math.abs(u - x) > 150 || i % 6 === 0) k.disc([leaf, k.dark(leaf, 0.2), k.light(leaf, 0.12)][i % 3], u, 510 + rnd(-14, 6), rnd(20, 44), rnd(12, 26)); }
        for (const [u, h] of [[430, 150], [478, 190], [530, 160], [560, 120], [800, 150], [880, 200], [930, 170], [984, 140], [1060, 110]]) k.palm(leaf, u, 518, h, (u % 5) * 0.05 - 0.1); for (const u of [390, 1020]) cypress(k, k.dark(leaf, 0.2), u, 518, 120);
        k.rect(k.mix(p.pale, p.far, 0.3), 0, shore - 6, 1280, 12); k.wash(shore + 4, 800, k.mix(p.sky[3], p.water, 0.35), k.mix(p.sky[2], p.water, 0.45), k.mix(p.sky[1], p.water, 0.4)); k.reflect(shore + 4, tekke, 0.24); for (let i = 0; i < 110; i++) { const y = rnd(shore + 8, 796); k.rect(k.alpha(p.pale, rnd(0.12, 0.35)), rnd(-20, 1260), y, rnd(20, 60) * (0.5 + (y - shore) / 190), 1.8); }
        // Flamingos: s is the leg length; feeding birds hang their heads to the water.
        const pink = k.mix(p.a, p.pale, 0.28), deep = k.mix(p.a, p.b, 0.4), bird = (u, y, s, way, feed) => at(k, u, y, 1, () => { k.c.scale(way, 1); k.disc(k.alpha(p.pale, 0.35), 0, 0, s * 0.42, s * 0.05); k.line(deep, s * 0.045, [-s * 0.04, -s], [-s * 0.02, 0]); k.line(deep, s * 0.045, [s * 0.08, -s], [s * 0.12, -s * 0.52], [s * 0.04, 0]);
          if (feed) k.curve(pink, s * 0.1, [s * 0.32, -s * 1.12], [s * 0.7, -s * 1.3], [s * 0.76, -s * 0.8], [s * 0.6, -s * 0.5], [s * 0.66, -s * 0.16]); else k.curve(pink, s * 0.1, [s * 0.3, -s * 1.14], [s * 0.66, -s * 1.12], [s * 0.6, -s * 1.5], [s * 0.36, -s * 1.8], [s * 0.42, -s * 2.12], [s * 0.6, -s * 2.12]);
          const [hx, hy] = feed ? [s * 0.68, -s * 0.13] : [s * 0.6, -s * 2.1]; k.disc(pink, hx, hy, s * 0.1, s * 0.08); if (feed) k.poly(p.ink, [hx - s * 0.02, hy + s * 0.04], [hx + s * 0.09, hy + s * 0.02], [hx - s * 0.08, hy + s * 0.16]); else { k.poly(k.light(deep, 0.5), [hx + s * 0.05, hy - s * 0.06], [hx + s * 0.2, hy + s * 0.03], [hx + s * 0.06, hy + s * 0.07]); k.poly(p.ink, [hx + s * 0.14, hy - s * 0.01], [hx + s * 0.23, hy + s * 0.02], [hx + s * 0.18, hy + s * 0.18], [hx + s * 0.12, hy + s * 0.08]); k.disc(p.ink, hx + s * 0.02, hy - s * 0.02, s * 0.014); }
          k.blob(pink, [-s * 0.52, -s * 0.96], [-s * 0.34, -s * 1.22], [0, -s * 1.36], [s * 0.36, -s * 1.26], [s * 0.38, -s * 1.02], [s * 0.1, -s * 0.88], [-s * 0.2, -s * 0.9], [-s * 0.52, -s * 0.96]); k.blob(deep, [-s * 0.5, -s * 0.96], [-s * 0.22, -s * 1.2], [s * 0.16, -s * 1.2], [s * 0.04, -s * 1], [-s * 0.5, -s * 0.96]); k.poly(p.ink, [-s * 0.52, -s * 0.96], [-s * 0.26, -s * 1.02], [-s * 0.24, -s * 0.95]);
        });
        for (let i = 0; i < 26; i++) { const u = rnd(20, 1260); bird(u, 556 + rnd(0, 22), rnd(13, 18), i % 2 ? 1 : -1, i % 3 === 0); } for (const [u, y, s, w, f] of [[90, 650, 38, 1, 0], [170, 668, 40, -1, 1], [360, 640, 34, 1, 1], [470, 660, 38, -1, 0], [900, 650, 38, -1, 0], [1010, 662, 40, 1, 1], [1190, 648, 38, -1, 0], [270, 772, 76, 1, 0], [560, 782, 84, 1, 1], [780, 776, 92, -1, 0], [1100, 784, 82, -1, 0]]) bird(u, y, s, w, f);
      } },
    ] },

    turkiye: { name: 'Türkiye', base: 200, scheme: 'complementary', scenes: [
      { name: 'Ankara skyline', sun: [846, 112], draw(k) {
        const { p, rnd } = k, st = stone(k, 0.12), lead = k.mix(p.mid, p.pale, 0.34), x = 640, red = k.dark(p.b, 0.12);
        k.land(p.far, [[0, 480], [260, 430], [540, 470], [860, 410], [1280, 450]], true); k.city(k.mix(p.far, p.mid, 0.3), 340, 1290, 440, 560, { base: 700 });
        // The old citadel over its hill of red-roofed houses.
        const hill = u => 440 + Math.abs(u - 200) ** 1.5 * 0.028; k.land(k.mix(p.mid, p.near, 0.4), Array.from({ length: 24 }, (_, i) => [i * 26 - 30, hill(i * 26 - 30)]), true); const w = k.dark(stone(k, 0.35), 0.1); k.poly(w, [40, 480], [40, 420], [200, 396], [372, 424], [372, 490]); for (let i = 0; i < 8; i++) { const u = 48 + i * 45, y = 384 + Math.abs(u - 200) * 0.16; shaft(k, w, u, y, 28, 486); crenel(k, w, u - 14, u + 14, y, 7, 8); } homes(k, -10, 560, u => hill(u) + 34, 700, [st, k.mix(p.pale, p.a, 0.2), k.mix(p.pale, p.b, 0.3), stone(k, 0.4)], [red, k.dark(red, 0.2), k.light(red, 0.12)], 46, 32);
        k.city(p.mid, 560, 1290, 480, 590, { base: 700, gap: [690, 1130] });
        // Kocatepe Mosque with its four tall minarets.
        const m = 916; for (const d of [-148, 148]) minaret(k, st, lead, m + d, 190, 20, 700, 3); mosque(k, st, lead, m, 664, 150); for (const d of [-190, 190]) minaret(k, k.light(st, 0.2), lead, m + d, 150, 23, 700, 3); k.rect(k.dark(st, 0.2), m - 210, 660, 420, 50); k.rect(k.light(st, 0.35), m - 210, 656, 420, 7); row(15, m - 206, m + 206, u => arch(k, k.dark(st, 0.55), u, 706, 17, 34)); if (k.lit) k.glow(p.glow, m, 520, 240, 0.32);
        // Atakule: a slim shaft carrying a round deck and a bright dome.
        const c1 = k.light(st, 0.2); taper(k, c1, x, 270, 30, 706, 54); for (const d of [-9, 1]) k.line(k.dark(c1, 0.3), 3, [x + d, 290], [x + d * 1.7, 700]); taper(k, k.dark(c1, 0.1), x, 236, 124, 282, 30); k.rect(k.light(c1, 0.4), x - 66, 228, 132, 10, 4); k.rect(k.lit ? p.glow : p.ink, x - 60, 208, 120, 20); for (let i = -5; i <= 5; i++) k.rect(c1, x + i * 11.4 - 1.5, 208, 3, 20); k.rect(k.light(c1, 0.4), x - 66, 200, 132, 9, 4); k.rect(k.lit ? k.mix(p.glow, p.b, 0.25) : k.dark(p.far, 0.4), x - 50, 186, 100, 14); cupola(k, k.mix(p.a, p.pale, 0.12), x, 187, 48, 46, 4); taper(k, c1, x, 78, 4, 144, 12); k.disc(p.b, x, 78, 5); if (k.lit) { k.glow(p.glow, x, 206, 110, 0.5); k.glow(p.b, x, 78, 26, 0.8); }
        k.rect(c1, x - 90, 640, 180, 70); k.poly(k.light(p.far, 0.3), [x - 96, 642], [x - 60, 606], [x + 60, 606], [x + 96, 642]); row(8, x - 86, x + 86, u => k.rect(panes(k), u - 8, 652, 16, 40));
        // A park with a pond and poplars.
        k.land(k.mix(p.near, p.mid, 0.45), [[0, 704], [640, 698], [1280, 704]], true); k.disc(k.dark(p.water, 0.25), 560, 762, 380, 30); k.disc(p.water, 560, 759, 370, 26); for (let i = 0; i < 30; i++) k.rect(k.alpha(p.pale, 0.35), 560 + rnd(-300, 280), 759 + rnd(-18, 18), rnd(18, 50), 2); for (let i = 0; i < 24; i++) { const u = i * 56 + rnd(-10, 10); if (i % 4) k.disc([k.mix(p.a, p.near, 0.55), k.mix(p.a, p.near, 0.7), k.mix(p.c, p.near, 0.5)][i % 3], u, 712 + rnd(-8, 6), rnd(26, 40), rnd(22, 34)); else cypress(k, k.mix(p.a, p.near, 0.6), u, 730, 130); } for (const u of [500, 640]) { k.curve(p.pale, 7, [u + 20, 756], [u + 32, 738], [u + 18, 722], [u + 34, 718]); k.blob(p.pale, [u - 26, 748], [u - 6, 740], [u + 24, 748], [u + 18, 764], [u - 16, 764], [u - 26, 748]); k.poly(p.b, [u + 32, 714], [u + 44, 720], [u + 32, 722]); }
      } },
      { name: 'Istanbul and the Bosphorus', sun: [820, 104], draw(k) {
        const { p, rnd } = k, st = stone(k, 0.14), lead = k.mix(p.mid, p.pale, 0.36), leaf = k.mix(p.mid, p.near, 0.5), x = 700, rose = k.mix(st, p.b, 0.3);
        // The hills of the far shore and the great suspension bridge.
        k.land(p.far, [[0, 540], [240, 500], [520, 530], [860, 490], [1280, 520]], true); const steel = k.mix(p.far, p.pale, 0.45); k.rect(steel, 0, 560, 500, 5); for (const u of [60, 330]) for (const d of [-7, 7]) k.rect(steel, u + d - 2.5, 430, 5, 180); k.curve(steel, 3, [60, 432], [130, 520], [195, 556], [260, 520], [330, 432]); k.line(steel, 3, [330, 432], [500, 560]); for (let u = 80; u < 330; u += 16) k.line(k.alpha(steel, 0.7), 1.2, [u, 560], [u, 434 + 118 * (1 - ((u - 195) / 135) ** 2)]);
        k.land(leaf, [[60, 720], [230, 622], [460, 570], [700, 560], [920, 580], [1290, 640]], true); homes(k, 960, 1290, () => 540, 700, [st, rose, k.mix(p.pale, p.c, 0.35), k.mix(p.pale, p.a, 0.25)], [k.dark(p.b, 0.15), k.dark(p.b, 0.3)], 48, 34);
        // Hagia Sophia, smaller and further left: broad shallow dome, big buttresses, four unlike minarets.
        const h = 320; for (const [d, t] of [[-112, 412], [112, 404]]) minaret(k, d < 0 ? k.dark(rose, 0.15) : st, lead, h + d, t, 15, 640, 1); k.rect(rose, h - 96, 540, 192, 100); k.rect(k.dark(rose, 0.16), h + 40, 540, 56, 100); for (const d of [-68, 68]) { cupola(k, lead, h + d, 542, 38, 28, 1); } for (const d of [-50, 50]) { k.poly(rose, [h + d - 16, 640], [h + d - 16, 486], [h + d, 476], [h + d + 16, 486], [h + d + 16, 640]); } k.rect(rose, h - 52, 498, 104, 60); row(9, h - 50, h + 50, u => arch(k, panes(k), u, 512, 5, 14)); cupola(k, lead, h, 498, 58, 40, 3); k.rect(p.a, h - 1.5, 440, 3, 20); arch(k, k.dark(rose, 0.2), h, 600, 62, 76); row(4, h - 24, h + 24, u => arch(k, panes(k), u, 590, 6, 22));
        // The Blue Mosque, with its six minarets.
        for (const d of [-118, 118]) minaret(k, k.dark(st, 0.1), lead, x + d, 196, 17, 640, 3); for (const d of [-172, 172]) minaret(k, k.dark(st, 0.05), lead, x + d, 180, 19, 640, 3); mosque(k, st, lead, x, 640, 154); for (const d of [-232, 232]) minaret(k, k.light(st, 0.2), lead, x + d, 226, 19, 660, 2); k.rect(st, x - 250, 610, 500, 44); k.rect(k.light(st, 0.4), x - 254, 606, 508, 6); row(20, x - 246, x + 246, u => { arch(k, k.dark(st, 0.5), u, 654, 15, 32); k.dome(lead, u, 606, 10, 8); }); if (k.lit) k.glow(p.glow, x, 500, 260, 0.35);
        for (let i = 0; i < 60; i++) k.disc([leaf, k.dark(leaf, 0.2), k.light(leaf, 0.12)][i % 3], rnd(130, 1000), rnd(660, 706), rnd(16, 34), rnd(12, 24)); for (const u of [190, 446, 540, 880, 910]) cypress(k, k.dark(leaf, 0.25), u, 680, 90);
        // Galata Tower.
        const g = 1090; shaft(k, stone(k, 0.4), g, 400, 92, 700); for (const [y, n] of [[470, 3], [540, 3], [620, 2]]) row(n, g - 38, g + 38, u => arch(k, panes(k), u, y, 11, 26)); k.rect(k.light(st, 0.4), g - 52, 392, 104, 10); shaft(k, stone(k, 0.4), g, 346, 84, 394); row(6, g - 38, g + 38, u => arch(k, panes(k), u, 388, 9, 28)); k.rect(k.light(st, 0.4), g - 48, 340, 96, 8); cone(k, k.mix(lead, p.a, 0.25), g, 224, 96, 342); k.rect(p.a, g - 1.5, 200, 3, 28); if (k.lit) k.glow(p.glow, g, 370, 100, 0.4);
        k.rect(k.dark(st, 0.4), 0, 702, 1280, 12); k.water(712);
        // A city ferry trailed by gulls.
        k.poly(p.ink, [470, 752], [830, 752], [800, 784], [500, 784]); k.rect(p.pale, 500, 724, 300, 29, 5); row(15, 506, 794, u => k.rect(panes(k), u - 6, 731, 12, 13)); k.rect(p.pale, 540, 700, 220, 25, 5); row(11, 546, 754, u => k.rect(panes(k), u - 6, 706, 12, 12)); k.rect(p.pale, 690, 680, 46, 22, 4); k.rect(panes(k), 696, 684, 34, 9); shaft(k, p.a, 626, 660, 32, 702); k.rect(p.ink, 610, 658, 32, 8); k.rect(p.b, 482, 756, 336, 5); for (let i = 0; i < 12; i++) { k.disc(k.alpha(p.pale, 0.5), 450 - i * 16 + rnd(-6, 6), 780 + rnd(-3, 5), rnd(14, 28), 4); }
        gulls(k, [420, 690, 17], [380, 720, 13], [460, 660, 12], [880, 690, 15], [930, 720, 12], [500, 420, 12]);
      } },
      { name: 'Balloons over Cappadocia', sun: [600, 112], draw(k) {
        const { p, rnd } = k, rock = k.mix(k.mix(p.pale, p.b, 0.22), p.ink, k.lit ? 0.2 : 0.05), cap = k.mix(k.dark(p.b, 0.25), p.near, 0.4);
        k.land(p.far, [[0, 520], [160, 490], [340, 460], [420, 458], [560, 500], [860, 470], [1100, 430], [1280, 450]], true); k.land(k.mix(p.far, p.b, 0.2), [[0, 570], [240, 550], [300, 520], [520, 520], [580, 556], [900, 560], [960, 510], [1280, 500]]);
        // Balloons, striped top to bottom, with a basket below.
        const balloon = (u, y, r, q) => { const path = c => { c.moveTo(u - r * 0.2, y + r * 1.32); c.bezierCurveTo(u - r * 0.5, y + r * 0.9, u - r, y + r * 0.6, u - r, y); c.bezierCurveTo(u - r, y - r * 1.34, u + r, y - r * 1.34, u + r, y); c.bezierCurveTo(u + r, y + r * 0.6, u + r * 0.5, y + r * 0.9, u + r * 0.2, y + r * 1.32); }; clip(k, path, () => { k.rect(q[0], u - r, y - r * 1.1, r * 2, r * 2.5); for (const [a, i] of [[0.78, 1], [0.5, 0], [0.2, 1]]) k.disc(q[i], u, y + r * 0.1, r * a, r * 1.45); k.rect(q[2], u - r, y - r * 0.12, r * 2, r * 0.2); k.ring(k.alpha(p.ink, 0.2), r * 0.5, u - r * 0.25, y, r * 1.35, r * 1.7, -1.5, 1.5); }); for (const d of [-0.18, 0.18]) k.line(p.ink, Math.max(1, r * 0.018), [u + d * r, y + r * 1.32], [u + d * r * 0.7, y + r * 1.6]); k.rect(k.dark(p.c, 0.45), u - r * 0.15, y + r * 1.58, r * 0.3, r * 0.2, r * 0.03); if (k.lit) k.glow(p.glow, u, y + r * 0.9, r * 1.1, 0.5); };
        const Q = [[p.a, p.pale, p.b], [p.b, p.pale, p.c], [p.c, p.pale, p.a], [p.b, p.a, p.pale], [p.pale, p.c, p.b]]; [[80, 400, 20], [200, 350, 26], [330, 390, 18], [452, 344, 28], [560, 410, 16], [900, 380, 20], [1010, 290, 34], [1120, 370, 20], [1220, 240, 44], [1180, 100, 24], [940, 130, 22], [540, 250, 20]].forEach(([u, y, r], i) => balloon(u, y, r, Q[i % 5])); balloon(726, 218, 100, Q[0]);
        // Soft folded ridges, then the fairy chimneys with their dark caps.
        k.land(k.mix(rock, p.far, 0.45), Array.from({ length: 33 }, (_, i) => [i * 42 - 30, 596 + (i % 2 ? 34 : 0) + 16 * Math.sin(i)]), true); k.land(k.mix(rock, p.far, 0.22), Array.from({ length: 27 }, (_, i) => [i * 52 - 30, 644 + (i % 2 ? 36 : 0) + 14 * Math.sin(i * 1.7)]), true); for (let i = 0; i < 26; i++) { const u = i * 52 - 30; k.line(k.alpha(p.ink, 0.12), 5, [u + 8, 660 + (i % 2) * 20], [u + 22, 740]); }
        const chimney = (u, top, w, base, caps = 1) => { const h = base - top, path = c => { c.moveTo(u - w * 0.62, base); c.bezierCurveTo(u - w * 0.42, base - h * 0.35, u - w * 0.26, top + h * 0.35, u - w * 0.17, top); c.lineTo(u + w * 0.17, top); c.bezierCurveTo(u + w * 0.26, top + h * 0.35, u + w * 0.42, base - h * 0.35, u + w * 0.62, base); }; clip(k, path, () => { k.rect(rock, u - w, top, w * 2, h); k.poly(k.dark(rock, 0.26), [u + w * 0.05, top], [u + w * 0.14, base], [u + w, base], [u + w, top]); for (let i = 1; i < 6; i++) k.curve(k.alpha(p.ink, 0.1), 3, [u - w, top + h * i / 6], [u, top + h * i / 6 + 8], [u + w, top + h * i / 6 - 4]); }); k.blob(cap, [u - w * 0.3, top + 6], [u - w * 0.26, top - h * 0.05], [u - w * 0.04, top - h * 0.17], [u + w * 0.12, top - h * 0.13], [u + w * 0.28, top - h * 0.04], [u + w * 0.31, top + 6], [u - w * 0.3, top + 6]); k.poly(k.dark(cap, 0.3), [u + w * 0.04, top - h * 0.12], [u + w * 0.24, top - h * 0.03], [u + w * 0.29, top + 5], [u + w * 0.08, top + 5]); if (caps) for (const [d, v, s] of [[-0.06, 0.4, 0.1], [0.12, 0.55, 0.08], [-0.2, 0.68, 0.11], [0.02, 0.8, 0.12]]) arch(k, panes(k), u + d * w, top + h * v, w * s, w * s * 1.7); };
        chimney(330, 540, 80, 720, 0); chimney(240, 500, 100, 730); chimney(110, 460, 130, 750); chimney(1010, 500, 110, 730, 0); chimney(1210, 440, 150, 760); chimney(1110, 480, 130, 750); chimney(520, 520, 110, 740); chimney(620, 474, 140, 760); chimney(840, 520, 120, 750); chimney(424, 560, 100, 750, 0);
        // A village house carved from the rock, a path, and grape vines.
        k.land(k.mix(rock, p.near, 0.35), [[0, 740], [320, 722], [700, 744], [1280, 726]], true); k.poly(k.light(rock, 0.25), [690, 740], [740, 740], [860, 800], [600, 800]); for (let i = 0; i < 44; i++) { const u = rnd(-10, 1290), y = rnd(752, 798); if (Math.abs(u - 725) > 120) { k.disc(k.mix(p.a, p.near, rnd(0.3, 0.7)), u, y, rnd(14, 26), rnd(8, 14)); } }
        for (const [u, q] of [[700, p.b], [728, p.c]]) person(k, q, u, 768, 44);
      } },
    ] },
  });
}
