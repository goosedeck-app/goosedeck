// The American West: ten states, three pictures each.
{
  const TAU = Math.PI * 2;
  // A filled shape, with details drawn only inside it.
  const form = (k, color, pts, detail, smooth) => {
    const { c } = k; c.save(); (smooth ? k.blob : k.poly)(color, ...pts); c.clip(); detail?.(); c.restore();
  };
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
  // A butte or canyon temple: cliffs and slopes in turn, wider on the way down.
  const mesa = (k, color, x, top, w0, w1, base, steps = 1, cliff = 0.6) => {
    const { p, rnd } = k, h = (base - top) / steps, left = [], right = [], at = i => w0 + (w1 - w0) * (i / steps) ** 1.45;
    for (let i = 0; i < steps; i++) { const y = top + h * i; for (const [side, s] of [[left, -1], [right, 1]]) side.push([x + s * at(i) / 2 + rnd(-3, 3), y], [x + s * (at(i) / 2 + 3), y + h * cliff], [x + s * at(i + 1) / 2, y + h]); }
    form(k, color, [...left.reverse(), ...right], () => {
      for (let i = 0; i < steps; i++) { const y = top + h * i; k.rect(k.light(color, 0.28), x - w1, y, w1 * 2, h * 0.14); k.rect(k.dark(color, 0.16), x - w1, y + h * 0.34, w1 * 2, h * 0.1); k.rect(k.dark(color, 0.12), x - w1, y + h * cliff, w1 * 2, h); }
      for (let i = 0; i < w0 / 16; i++) k.rect(k.alpha(p.ink, 0.16), x - w0 / 2 + rnd(0, w0), top + rnd(4, h * 0.2), rnd(2, 5), h * cliff * rnd(0.5, 0.8));
      k.poly(k.alpha(p.ink, 0.28), [x + w0 * 0.2, top], [x + w0 * 0.14, top + h * cliff], [x + w1 * 0.16, base], [x + w1, base], [x + w1, top]);
    });
  };
  const saguaro = (k, color, x, base, h) => {
    const w = h * 0.12, limb = (tone, dx, t) => { k.line(tone, w * t, [x + dx, base], [x + dx, base - h + w / 2]); for (const [s, y, up] of [[-1, 0.42, 0.74], [1, 0.52, 0.86]]) k.curve(tone, w * t * 0.75, [x, base - h * y], [x + s * h * 0.17, base - h * y], [x + s * h * 0.2 + dx, base - h * (y + 0.06)], [x + s * h * 0.2 + dx, base - h * up]); };
    limb(color, 0, 1); k.line(k.light(color, 0.35), w * 0.16, [x - w * 0.2, base], [x - w * 0.2, base - h + w * 0.6]); k.line(k.dark(color, 0.4), w * 0.2, [x + w * 0.26, base], [x + w * 0.26, base - h + w * 0.7]);
  };
  // A domed statehouse, 455 units tall at size 1.
  const capitol = (k, color, x, base, s) => {
    const { p, c } = k, d = k.dark(color, 0.3), e = k.dark(color, 0.5);
    c.save(); c.translate(x, base); c.scale(s, s);
    k.rect(color, -250, -150, 500, 150); k.rect(k.light(color, 0.4), -256, -158, 512, 10); k.rect(d, 90, -148, 160, 148);
    for (let u = -236; u < 240; u += 24) if (Math.abs(u + 5) > 95) for (const v of [-128, -78, -34]) k.rect(k.lit ? p.glow : e, u, v, 10, 26);
    k.rect(color, -92, -170, 184, 170); k.poly(k.light(color, 0.45), [-100, -166], [0, -206], [100, -166]); k.poly(d, [-70, -170], [0, -197], [70, -170]);
    k.rect(k.lit ? k.mix(p.glow, e, 0.4) : e, -84, -152, 168, 122); for (let u = -84; u <= 76; u += 26) k.rect(k.light(color, 0.45), u, -154, 11, 126);
    k.rect(k.light(color, 0.3), -104, -30, 208, 10); k.rect(color, -116, -20, 232, 20);
    k.rect(color, -72, -238, 144, 40); k.rect(k.light(color, 0.4), -76, -242, 152, 7);
    k.rect(e, -58, -304, 116, 64); for (let u = -60; u < 56; u += 17.5) k.rect(k.light(color, 0.35), u, -304, 8, 64); k.rect(k.light(color, 0.45), -66, -312, 132, 10);
    k.dome(color, 0, -312, 58, 82); c.save(); c.beginPath(); c.ellipse(0, -312, 58, 82, 0, Math.PI, 0); c.clip(); k.rect(d, 18, -400, 60, 90); for (const u of [-38, -20, 0, 20, 38]) k.ring(k.alpha(p.ink, 0.25), 2, 0, -312, Math.abs(u), 82, u < 0 ? Math.PI : Math.PI * 1.5, u < 0 ? Math.PI * 1.5 : TAU); c.restore();
    k.rect(color, -13, -424, 26, 34); k.rect(e, -7, -418, 5, 22); k.rect(e, 3, -418, 5, 22); k.dome(k.light(color, 0.3), 0, -424, 14, 14); k.rect(color, -2, -452, 4, 18);
    c.restore();
    if (k.lit) k.glow(p.glow, x, base - 340 * s, 150 * s, 0.3);
  };
  // One rock spire of the badlands, knobbly and banded.
  const hoodoo = (k, color, x, top, w, base) => {
    const { p, rnd } = k, L = [], R = []; let y = top;
    for (let i = 0; y < base; i++) { const s = (i % 2 ? 0.36 : 0.5) * w * (0.75 + 0.5 * (y - top) / (base - top)) * rnd(0.85, 1.12); L.unshift([x - s, y]); R.push([x + s * rnd(0.9, 1.1), y]); y += rnd(0.28, 0.5) * w + 8; }
    form(k, color, [[L[0][0], base], ...L, ...R, [R.at(-1)[0], base]], () => {
      for (let v = top + 10; v < base; v += rnd(26, 46)) k.rect(k.light(color, rnd(0.25, 0.6)), x - w, v, w * 2, rnd(5, 13));
      k.rect(k.alpha(p.ink, 0.3), x + w * 0.1, top, w, base - top);
    });
  };
  const balloon = (k, x, y, r, tones) => {
    const { c, p } = k, neck = y + r * 1.42;
    c.save(); c.beginPath(); c.arc(x, y, r, Math.PI * 0.86, Math.PI * 2.14); c.quadraticCurveTo(x + r * 0.62, y + r * 0.98, x + r * 0.17, neck); c.lineTo(x - r * 0.17, neck); c.quadraticCurveTo(x - r * 0.62, y + r * 0.98, x - r * Math.cos(0.44), y + r * Math.sin(0.44)); c.closePath(); c.clip();
    k.rect(tones[0], x - r, y - r, r * 2, r * 2.5);
    [0.88, 0.64, 0.38, 0.13].forEach((t, i) => k.disc(tones[(i + 1) % tones.length], x, y + r * 0.2, r * t, r * 1.32));
    k.rect(k.alpha(p.ink, 0.16), x + r * 0.42, y - r, r, r * 2.5); k.rect(k.alpha(p.pale, 0.85), x - r, y + r * 0.1, r * 2, r * 0.09);
    if (k.lit) k.glow(p.glow, x, y + r * 0.9, r * 1.2, 0.6);
    c.restore();
    for (const s of [-1, 1]) k.line(p.pale, Math.max(1, r * 0.016), [x + s * r * 0.15, neck], [x + s * r * 0.1, neck + r * 0.26]);
    k.rect(k.dark(p.b, 0.45), x - r * 0.13, neck + r * 0.26, r * 0.26, r * 0.2, r * 0.03);
  };
  // A moose or a caribou, facing left, about 170 units tall at size 1.
  const deer = (k, color, x, base, s, moose, rack = color) => {
    const { c } = k; c.save(); c.translate(x, base); c.scale(s, s);
    for (const [a, b] of [[-46, -50], [-30, -26], [46, 42], [62, 68]]) k.poly(color, [a - 9, -70], [a + 11, -70], [b + 5, -34], [b + 4, 0], [b - 5, 0], [b - 3, -34]);
    k.blob(color, [-60, -80], [-66, -118], [-34, moose ? -140 : -122], [10, -118], [62, -116], [82, -96], [74, -62], [20, -56], [-40, -58], [-62, -70], [-60, -80]);
    k.poly(color, [-30, -124], [-74, -150], [-92, -146], [-126, moose ? -112 : -122], [-124, -100], [-108, -100], [-84, -118], [-62, -80], [-30, -70]);
    if (moose) { k.poly(color, [-92, -112], [-84, -88], [-78, -114]); for (const t of [-1, 1]) k.poly(rack, [-80, -146], [-80 + t * 26, -156], [-80 + t * 62, -186], [-80 + t * 50, -186], [-80 + t * 48, -204], [-80 + t * 36, -190], [-80 + t * 28, -206], [-80 + t * 20, -178]); }
    else for (const t of [0, 1]) { const u = -76 + t * 12; k.curve(rack, 5, [u, -146], [u + 26, -170], [u + 30, -200], [u + 4, -236]); k.line(rack, 4, [u + 24, -178], [u + 44, -196]); k.line(rack, 4, [u + 22, -206], [u + 38, -226]); k.line(rack, 4, [u, -150], [u - 24, -172]); }
    c.restore();
  };
  // The northern lights: tall soft rays along a curve.
  const aurora = (k, x0, x1, y, a) => { const { c, p } = k; for (let x = x0, i = 0; x < x1; x += 9, i++) { const v = y + 46 * Math.sin(x / 95) + 20 * Math.sin(x / 41), h = 120 + 50 * Math.sin(x / 63), fade = Math.min(1, (x - x0) / 160), g = c.createLinearGradient(0, v - h, 0, v + 26); g.addColorStop(0, k.alpha(p.b, 0)); g.addColorStop(0.55, k.alpha(p.a, a * 0.5 * fade)); g.addColorStop(0.9, k.alpha(p.glow, a * fade * (i % 2 ? 1 : 0.75))); g.addColorStop(1, k.alpha(p.glow, 0)); c.fillStyle = g; c.fillRect(x, v - h, 9.5, h + 26); } };
  const birds = (k, color, ...at) => at.forEach(([x, y, s]) => { for (const t of [-1, 1]) k.curve(color, s * 0.16, [x, y], [x + t * s * 0.5, y - s * 0.55], [x + t * s, y - s * 0.1]); });
  // Rounded granite: a lit top and a shaded foot.
  const boulder = (k, color, x, y, w, h) => { form(k, color, [[x - w, y + h], [x - w * 1.02, y + h * 0.3], [x - w * 0.6, y - h * 0.75], [x + w * 0.1, y - h], [x + w * 0.75, y - h * 0.6], [x + w * 1.04, y + h * 0.35], [x + w, y + h], [x - w, y + h]], () => { k.disc(k.light(color, 0.35), x - w * 0.25, y - h * 0.62, w * 0.6, h * 0.42); k.disc(k.alpha(k.p.ink, 0.28), x + w * 0.75, y + h * 0.6, w * 0.75, h * 1.05); }, true); };

  art.add('usa', {
    idaho: { name: 'Idaho', base: 270, scheme: 'complementary', scenes: [
      { name: 'Boise skyline', sun: [815, 100], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[0, 400], [180, 345], [400, 372], [640, 300], [860, 342], [1080, 280], [1280, 320]], true);
        k.land(k.mix(p.far, p.mid, 0.6), [[0, 470], [220, 420], [480, 460], [760, 396], [1010, 440], [1280, 380]], true);
        k.city(p.mid, -10, 1290, 480, 600);
        k.building(p.near, 250, 400, 96); k.rect(k.light(p.near, 0.2), 250, 400, 96, 8);
        k.building(p.b, 1010, 250, 92); k.poly(p.b, [1010, 251], [1056, 214], [1102, 236], [1102, 251]); k.rect(p.pale, 1054, 132, 4, 86); // Eighth & Main and its spire
        k.building(p.near, 1130, 380, 88); k.building(k.dark(p.b, 0.3), 400, 440, 70);
        capitol(k, k.mix(p.a, p.pale, 0.35), 690, 676, 1.26);
        for (let x = -20; x < 1300; x += rnd(34, 62)) if (x < 540 || x > 830) k.tree([k.dark(p.c, 0.35), k.dark(p.a, 0.45), p.near][Math.floor(rnd(0, 3))], x, 706, rnd(80, 130));
        k.land(p.near, [[0, 676], [1280, 676]]); for (let x = 10; x < 1290; x += 44) k.disc(k.dark(p.near, 0.35), x, 684, 32, 20);
        k.water(706);
      } },
      { name: 'Shoshone Falls', sun: [800, 96], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[0, 290], [300, 268], [560, 226], [820, 236], [1060, 214], [1280, 250]], true);
        k.rect(p.water, 400, 252, 610, 90);
        const lip = x => 306 + 26 * Math.sin(x / 57) + 12 * Math.sin(x / 23) + Math.abs(x - 700) * 0.06, foot = x => 620 + 14 * Math.sin(x / 40);
        for (let x = 396; x < 1016; x += 8) { const y = lip(x), w = 700 + (x - 700) * 1.1; k.poly([p.pale, k.mix(p.pale, p.water, 0.28), k.mix(p.pale, p.water, 0.5), p.pale][Math.floor(rnd(0, 4))], [x, y], [x + 9, y], [w + 10, foot(x)], [w, foot(x)]); }
        // Lava-rock bluffs split the falls at the brink; the canyon walls close in on both sides.
        const rock = k.mix(p.mid, p.near, 0.55);
        const ledge = []; for (let x = 400; x <= 1020; x += 31) ledge.push([x, 214 + rnd(-13, 13) + Math.abs(x - 700) * 0.05]);
        form(k, rock, [...ledge, [1020, 282], [860, 296], [700, 288], [560, 298], [400, 284]], () => {
          k.rect(k.alpha(p.pale, 0.14), 400, 196, 640, 30); k.rect(k.alpha(p.ink, 0.25), 400, 262, 640, 40);
          for (const [x, w] of [[470, 34], [548, 58], [650, 30], [716, 74], [838, 40], [926, 56]]) for (let u = 0; u < w; u += 7) k.rect(u % 3 ? p.pale : k.mix(p.pale, p.water, 0.4), x + u, 206 + rnd(0, 12), 7.5, 100);
        });
        const wall = pts => form(k, rock, pts, () => { for (let v = 220, i = 0; v < 700; v += 58, i++) { k.rect(k.alpha(p.pale, 0.12), 0, v, 1280, 12); k.rect(k.alpha(p.ink, 0.2), 0, v + 40, 1280, 18); } for (let i = 0; i < 40; i++) k.rect(k.alpha(p.ink, 0.16), rnd(0, 1280), rnd(240, 600), 5, rnd(30, 90)); });
        wall([[0, 306], [180, 296], [330, 300], [420, 268], [446, 330], [420, 410], [440, 500], [396, 640], [0, 700]]); wall([[1280, 220], [1120, 232], [1010, 246], [984, 330], [1006, 420], [990, 510], [1036, 640], [1280, 700]]);
        k.water(618);
        for (let i = 0; i < 30; i++) k.disc(k.alpha(p.pale, 0.13), rnd(360, 1050), rnd(590, 650), rnd(50, 110), rnd(20, 50));
        k.land(p.ink, [[0, 640], [120, 648], [230, 700], [400, 730], [520, 800]]); k.land(p.ink, [[860, 800], [980, 744], [1130, 720], [1280, 650]]);
        k.pines(p.ink, 0, 210, 670, 60, 120, 40); k.pines(p.ink, 1130, 1290, 712, 60, 130, 40);
      } },
      { name: 'Sawtooth Mountains', sun: [590, 80], draw(k) {
        const { p } = k;
        massif(k, p.far, [[0, 380], [90, 330], [150, 352], [240, 300], [310, 340], [400, 298], [470, 330], [900, 300], [980, 200], [1040, 250], [1110, 170], [1190, 240], [1280, 190]], { snow: 270 });
        const teeth = () => massif(k, k.mix(p.mid, p.c, 0.35), [[250, 560], [370, 440], [410, 452], [480, 340], [506, 356], [556, 226], [576, 250], [606, 150], [630, 182], [650, 168], [690, 76], [714, 124], [738, 104], [764, 170], [800, 128], [826, 206], [852, 190], [884, 280], [920, 262], [970, 370], [1040, 380], [1170, 560]], { base: 580, snow: 268, jag: 60, shade: 0.42 });
        teeth();
        k.pines(k.dark(p.mid, 0.3), -10, 1290, 590, 50, 90, 22); k.water(584); k.reflect(584, teeth, 0.3);
        k.pines(p.ink, -10, 330, 800, 170, 300, 60); k.pines(p.ink, 930, 1290, 800, 170, 330, 62);
        for (const [x, y, w] of [[440, 770, 70], [560, 792, 60], [820, 780, 80]]) boulder(k, p.near, x, y, w, 26);
      } },
    ] },
    utah: { name: 'Utah', base: 25, scheme: 'analogous', scenes: [
      { name: 'Salt Lake City skyline', sun: [815, 74], draw(k) {
        const { p } = k, t = k.mix(p.a, p.pale, 0.55), d = k.dark(t, 0.28);
        massif(k, p.far, [[0, 370], [110, 330], [180, 346], [300, 296], [380, 330], [480, 250], [540, 280], [620, 190], [700, 240], [800, 160], [880, 220], [980, 130], [1070, 210], [1160, 150], [1280, 230]], { snow: 276, jag: 44 });
        k.land(p.mid, [[0, 470], [240, 420], [520, 470], [900, 430], [1280, 460]], true);
        capitol(k, k.light(p.mid, 0.4), 330, 470, 0.32);
        k.city(p.mid, -10, 1290, 470, 600, { gap: [540, 860] });
        k.building(p.near, 1000, 268, 96); k.rect(p.near, 1016, 244, 64, 26); k.building(k.dark(p.b, 0.35), 900, 350, 78); k.building(p.near, 1120, 330, 90); k.building(p.near, 420, 440, 84); k.building(k.dark(p.b, 0.35), 180, 470, 110);
        // The temple: granite walls and six spires, three at each end.
        const spire = (x, w, wall, top) => { k.rect(t, x - w / 2, wall, w, 700 - wall); k.rect(d, x + w * 0.16, wall, w * 0.34, 700 - wall); for (let v = wall + 24; v < 640; v += 62) k.rect(k.lit ? p.glow : k.dark(t, 0.5), x - 5, v, 9, 26, 5); for (const s of [-1, 1]) k.poly(t, [x + s * w / 2 - 5, wall], [x + s * w / 2, wall - 28], [x + s * w / 2 + 5, wall]); k.poly(t, [x - w * 0.36, wall], [x, top], [x + w * 0.36, wall]); k.poly(d, [x, top], [x + w * 0.36, wall], [x + 2, wall]); };
        k.rect(t, 570, 420, 250, 280); k.rect(d, 600, 420, 220, 12); for (let x = 640; x < 770; x += 26) for (const v of [450, 520, 590]) { k.rect(k.lit ? p.glow : k.dark(t, 0.5), x, v, 11, 34, 6); }
        for (let x = 572; x < 818; x += 14) k.rect(t, x, 411, 8, 11);
        spire(776, 40, 330, 190); spire(842, 40, 330, 190); spire(809, 48, 290, 132); spire(558, 42, 300, 160); spire(632, 42, 300, 160); spire(595, 52, 250, 84);
        k.disc(p.glow, 595, 80, 5); k.rect(p.glow, 593, 66, 4, 14);
        k.land(p.near, [[0, 694], [1280, 694]]); for (let x = 0; x < 1300; x += 58) k.tree(x % 116 ? k.dark(p.b, 0.45) : k.dark(p.c, 0.45), x, 726, 84);
        k.land(p.ink, [[0, 744], [400, 728], [860, 742], [1280, 726]], true);
      } },
      { name: 'Delicate Arch', sun: [702, 262], draw(k) {
        const { p, rnd } = k;
        massif(k, p.far, [[0, 440], [120, 400], [260, 420], [420, 372], [520, 400], [860, 390], [960, 320], [1010, 340], [1080, 290], [1150, 340], [1220, 310], [1280, 350]], { snow: 360, jag: 30 });
        k.land(p.mid, [[0, 480], [200, 462], [420, 486], [700, 470], [980, 486], [1280, 452]], true);
        for (const [x, w] of [[90, 120], [250, 90], [1160, 150]]) mesa(k, k.dark(p.c, 0.3), x, 446, w, w * 1.5, 520);
        k.land(k.dark(p.a, 0.3), [[0, 560], [180, 540], [420, 584], [560, 566], [860, 560], [1060, 520], [1280, 470]], true);
        form(k, p.a, [[520, 620], [536, 540], [530, 470], [548, 400], [544, 320], [560, 240], [584, 170], [628, 112], [690, 82], [752, 80], [806, 108], [838, 160], [852, 230], [848, 300], [858, 370], [844, 430], [860, 500], [866, 620], [784, 620], [780, 540], [764, 480], [778, 420], [768, 350], [776, 280], [760, 222], [726, 186], [684, 184], [650, 214], [634, 270], [642, 340], [634, 410], [648, 480], [650, 550], [660, 620]], () => {
          for (const [y, h, t] of [[80, 30, 0.45], [150, 12, 0.2], [236, 9, 0.25], [330, 14, 0.3], [428, 10, 0.2], [500, 16, 0.3]]) k.curve(k.light(p.a, t), h, [500, y + 40], [600, y + 12], [700, y], [800, y + 8], [900, y + 34]);
          for (const [y, h] of [[190, 7], [286, 10], [384, 8], [466, 12], [560, 12]]) k.curve(k.dark(p.a, 0.22), h, [500, y + 30], [620, y + 8], [760, y], [900, y + 20]);
          k.poly(k.alpha(p.ink, 0.3), [806, 90], [826, 170], [820, 300], [828, 420], [822, 640], [900, 640], [900, 90]); k.poly(k.alpha(p.ink, 0.3), [650, 200], [618, 260], [620, 400], [616, 640], [670, 640], [660, 200]);
        });
        k.land(k.dark(p.b, 0.12), [[0, 640], [220, 600], [480, 606], [700, 616], [900, 604], [1080, 570], [1280, 548]], true);
        for (let i = 0; i < 6; i++) k.curve(k.alpha(p.ink, 0.16), 5, [0, 680 + i * 24], [320, 640 + i * 27], [700, 650 + i * 27], [1280, 590 + i * 36]);
        k.land(p.near, [[0, 720], [260, 700], [560, 752], [900, 760], [1280, 690]], true);
        k.disc(p.ink, 726, 576, 6); k.rect(p.ink, 720, 582, 12, 22, 4); k.line(p.ink, 4, [724, 600], [722, 618]); k.line(p.ink, 4, [729, 600], [731, 618]); // a hiker, for scale
        for (let i = 0; i < 16; i++) k.dome(k.dark(p.near, 0.4), rnd(0, 1280), rnd(752, 790), rnd(16, 34), rnd(10, 20));
      } },
      { name: 'Bryce Canyon', sun: [840, 90], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[0, 330], [320, 318], [620, 300], [900, 306], [1280, 280]], true); k.land(k.mix(p.far, p.mid, 0.6), [[0, 380], [400, 366], [800, 350], [1280, 340]], true);
        for (let x = -20; x < 1300; x += rnd(24, 38)) hoodoo(k, k.mix(p.far, p.c, 0.45), x, rnd(372, 440), rnd(26, 38), 640);
        for (let x = -20; x < 1300; x += rnd(36, 56)) if (x < 590 || x > 780) hoodoo(k, k.dark(p.b, 0.14), x, rnd(400, 510) - (x > 850 ? 60 : 0), rnd(42, 58), 760);
        hoodoo(k, p.a, 596, 330, 50, 760); hoodoo(k, p.a, 800, 270, 56, 760); hoodoo(k, p.a, 856, 370, 50, 760);
        // Thor's Hammer: a heavy block on a thin neck.
        form(k, p.a, [[630, 760], [644, 620], [632, 560], [652, 500], [640, 440], [662, 390], [654, 340], [680, 290], [676, 244], [644, 232], [624, 206], [630, 150], [620, 118], [640, 92], [690, 98], [716, 82], [756, 96], [770, 130], [760, 168], [768, 208], [742, 234], [712, 242], [708, 292], [732, 340], [726, 390], [746, 440], [736, 500], [756, 560], [746, 620], [762, 760]], () => { for (const [y, h, t] of [[130, 14, 0.5], [180, 8, 0.3], [262, 14, 0.55], [330, 10, 0.4], [408, 18, 0.55], [470, 8, 0.3], [530, 16, 0.5], [610, 10, 0.4]]) k.rect(k.light(p.a, t), 600, y, 200, h); k.poly(k.alpha(p.ink, 0.3), [704, 80], [712, 200], [694, 280], [700, 760], [800, 760], [800, 80]); });
        for (let x = -30; x < 1300; x += rnd(62, 96)) hoodoo(k, k.dark(p.c, 0.35), x, rnd(610, 680), rnd(62, 90), 810);
        k.land(p.ink, [[0, 742], [300, 772], [640, 784], [960, 770], [1280, 730]], true); k.pines(p.ink, -10, 250, 770, 90, 190, 48); k.pines(p.ink, 1020, 1290, 770, 90, 200, 48);
      } },
    ] },
    nevada: { name: 'Nevada', base: 312, scheme: 'split', scenes: [
      { name: 'Las Vegas skyline', sun: [820, 92], draw(k) {
        const { p, rnd } = k, x = 690;
        massif(k, p.far, [[0, 420], [140, 370], [230, 392], [400, 340], [560, 384], [760, 350], [900, 300], [1020, 350], [1150, 280], [1280, 330]]);
        k.city(p.mid, -10, 1290, 490, 610, { gap: [630, 750] });
        // A slim curved hotel, a glass pyramid and the big wheel.
        for (const [u, top, w] of [[240, 420, 150], [1130, 360, 160]]) form(k, k.dark(p.a, 0.4), [[u, 700], [u, top + 26], [u + w * 0.5, top + 6], [u + w, top], [u + w, 700]], () => { for (let v = top + 20; v < 700; v += 15) k.curve(k.alpha(k.lit ? p.glow : p.pale, 0.4), 3, [u, v + 26], [u + w * 0.5, v + 6], [u + w, v]); k.rect(k.alpha(p.ink, 0.25), u + w * 0.7, 0, w, 800); });
        k.poly(k.mix(p.near, p.b, 0.3), [400, 700], [505, 500], [610, 700]); k.poly(k.dark(p.near, 0.4), [505, 500], [610, 700], [530, 700]); k.line(p.b, 3, [400, 700], [505, 500], [610, 700]); if (k.lit) { k.poly(k.alpha(p.glow, 0.13), [503, 500], [507, 500], [530, 330], [480, 330]); k.glow(p.glow, 505, 500, 40, 0.9); }
        const wx = 940, wy = 486; for (const s of [-1, 1]) k.line(k.light(p.b, 0.2), 8, [wx, wy], [wx + s * 62, 704]); for (let i = 0; i < 28; i++) { const t = i / 28 * TAU, u = wx + Math.cos(t) * 136, v = wy + Math.sin(t) * 136; k.line(k.alpha(p.pale, 0.35), 1.5, [wx, wy], [u, v]); k.disc(i % 2 ? p.pale : p.a, u + Math.cos(t) * 9, v + Math.sin(t) * 9, 8); } k.ring(p.b, 8, wx, wy, 136); k.disc(p.b, wx, wy, 13); if (k.lit) k.glow(p.b, wx, wy, 190, 0.35);
        // The tallest observation tower in the country: three legs, a pod and a needle.
        const t = p.a, d = k.dark(t, 0.35);
        k.poly(t, [x - 58, 704], [x - 22, 560], [x - 13, 430], [x - 13, 236], [x + 13, 236], [x + 13, 430], [x + 22, 560], [x + 58, 704], [x + 32, 704], [x + 8, 580], [x - 8, 580], [x - 32, 704]); k.poly(d, [x + 3, 236], [x + 13, 236], [x + 13, 430], [x + 22, 560], [x + 58, 704], [x + 32, 704], [x + 6, 574]); k.rect(k.dark(t, 0.55), x - 4, 250, 5, 320);
        k.poly(t, [x - 14, 250], [x - 50, 196], [x - 50, 176], [x + 50, 176], [x + 50, 196], [x + 14, 250]); k.poly(d, [x + 8, 250], [x + 26, 176], [x + 50, 176], [x + 50, 196], [x + 14, 250]); k.rect(p.pale, x - 52, 184, 104, 6); k.rect(k.dark(p.b, 0.2), x - 44, 196, 88, 6);
        k.poly(t, [x - 40, 176], [x - 26, 150], [x + 26, 150], [x + 40, 176]); k.poly(t, [x - 14, 150], [x - 5, 112], [x + 5, 112], [x + 14, 150]); k.rect(p.pale, x - 2.5, 40, 5, 76);
        if (k.lit) { k.glow(p.glow, x, 190, 100, 0.5); k.glow(p.b, x, 42, 22, 0.9); }
        k.wash(700, 800, p.near, p.ink); k.poly(p.ink, [470, 800], [610, 700], [770, 700], [910, 800]);
        for (let i = 0; i < 6; i++) { k.line(k.alpha(p.pale, 0.75), 2 + i * 0.4, [650 - i * 6, 706], [560 - i * 28, 800]); k.line(k.alpha(p.b, 0.8), 2 + i * 0.4, [730 + i * 6, 706], [820 + i * 28, 800]); }
        for (const [u, h] of [[60, 210], [170, 160], [330, 170], [440, 130], [960, 140], [1070, 180], [1220, 220]]) k.palm(k.dark(p.c, 0.1), u, 790, h, rnd(-0.08, 0.1));
      } },
      { name: 'Hoover Dam', sun: [590, 80], draw(k) {
        const { p } = k;
        massif(k, p.far, [[0, 330], [160, 300], [300, 322], [470, 262], [600, 300], [760, 240], [880, 280], [1020, 200], [1280, 250]], {});
        // Four intake towers stand in the lake behind the crest.
        for (const [x, top] of [[566, 172], [650, 150], [752, 150], [836, 172]]) { k.rect(p.a, x - 20, top + 34, 40, 140); k.rect(k.dark(p.a, 0.3), x + 6, top + 34, 14, 140); for (const u of [-14, -4, 6]) k.rect(k.dark(p.a, 0.5), x + u, top + 60, 4, 90); k.rect(k.light(p.a, 0.4), x - 25, top + 26, 50, 10); k.rect(p.a, x - 13, top + 8, 26, 20); k.poly(p.b, [x - 17, top + 9], [x, top - 8], [x + 17, top + 9]); if (k.lit) k.glow(p.glow, x, top + 24, 46, 0.6); }
        const wall = [[290, 292], [480, 316], [700, 324], [920, 316], [1110, 292]], face = k.mix(p.pale, p.a, 0.22);
        form(k, face, [...wall, [1010, 470], [920, 650], [480, 650], [390, 470]], () => {
          for (let i = -9; i <= 9; i++) k.line(k.alpha(p.ink, 0.1), 3, [700 + i * 46, 280], [700 + i * 25, 660]);
          for (let i = 1; i < 9; i++) k.curve(k.alpha(p.ink, 0.09), 3, [280, 290 + i * 38], [700, 330 + i * 41], [1120, 290 + i * 38]);
          k.poly(k.alpha(p.ink, 0.26), [860, 300], [820, 660], [1120, 660], [1120, 280]); k.poly(k.alpha(p.ink, 0.12), [720, 300], [710, 660], [1120, 660], [1120, 280]); k.poly(k.alpha(p.pale, 0.4), [280, 280], [440, 300], [560, 660], [380, 660]);
        });
        k.curve(p.pale, 13, ...wall); k.curve(k.dark(face, 0.4), 4, ...wall.map(([x, y]) => [x, y + 10]));
        for (const x of [470, 600, 800, 930]) { const y = 300 + (x === 600 || x === 800 ? 6 : 0); k.rect(p.pale, x - 12, y - 20, 24, 40); }
        if (k.lit) for (let x = 330; x < 1080; x += 38) k.glow(p.glow, x, 300 + 22 * Math.sin(Math.PI * (x - 290) / 820), 18, 0.9);
        // Canyon walls.
        const cliff = (pts, s) => form(k, k.mix(p.near, p.c, 0.3), pts, () => { const edge = s > 0 ? 0 : 1280; for (let i = 0; i < 7; i++) k.poly(k.alpha(i % 2 ? p.ink : p.pale, i % 2 ? 0.22 : 0.07), [edge + s * i * 80, 220], [edge + s * (i * 80 + 46), 220], [edge + s * (i * 88 + 70), 480], [edge + s * (i * 94 + 40), 800], [edge + s * (i * 94 - 14), 800], [edge + s * (i * 84 + 20), 460]); });
        cliff([[0, 316], [120, 300], [230, 306], [330, 272], [350, 390], [420, 480], [440, 580], [520, 690], [520, 800], [0, 800]], 1); cliff([[1280, 220], [1190, 236], [1130, 214], [1060, 284], [1050, 390], [980, 480], [960, 580], [880, 690], [880, 800], [1280, 800]], -1);
        k.rect(k.light(p.near, 0.3), 470, 612, 90, 74); k.rect(k.light(p.near, 0.18), 840, 612, 90, 74); for (const x of [480, 506, 532, 852, 878, 904]) k.rect(k.lit ? p.glow : p.ink, x, 628, 13, 40);
        k.poly(p.water, [500, 668], [900, 668], [1010, 800], [390, 800]); for (let i = 0; i < 30; i++) { const y = k.rnd(676, 796); k.rect(k.alpha(p.pale, 0.28), k.rnd(500, 860), y, k.rnd(20, 60), 2); }
        for (const [x, y, h] of [[180, 306, 74], [1200, 232, 96]]) { k.line(p.ink, 3, [x - 14, y], [x - 3, y - h], [x + 3, y - h], [x + 14, y]); k.line(p.ink, 3, [x - 24, y - h * 0.72], [x + 24, y - h * 0.72]); k.line(p.ink, 3, [x - 18, y - h * 0.9], [x + 18, y - h * 0.9]); }
      } },
      { name: 'Lake Tahoe', sun: [800, 90], draw(k) {
        const { p, rnd } = k;
        massif(k, p.far, [[0, 370], [130, 320], [220, 346], [360, 300], [460, 336], [600, 268], [690, 310], [820, 240], [900, 290], [1010, 210], [1110, 280], [1200, 230], [1280, 280]], { base: 430, snow: 322, jag: 30 });
        k.land(p.mid, [[0, 404], [300, 392], [640, 410], [960, 386], [1280, 400]], true); k.pines(p.mid, 0, 1290, 420, 18, 34, 14);
        k.water(416, k.mix(p.water, p.sky[2], 0.35));
        for (let i = 0; i < 26; i++) k.disc(k.alpha(p.ink, 0.12), rnd(0, 1280), rnd(640, 790), rnd(40, 110), rnd(10, 26)); // stones under clear water
        // Bonsai Rock: a boulder with small pines growing from its cracks.
        k.disc(k.alpha(p.ink, 0.3), 700, 604, 220, 26);
        for (const [x, y, h, lean] of [[628, 436, 210, -14], [690, 396, 290, 8], [752, 420, 230, 22]]) { k.curve(k.dark(p.c, 0.5), 11, [x, y], [x + lean * 0.3, y - h * 0.4], [x + lean, y - h * 0.75]); for (const [t, w, s] of [[0.42, 0.24, 1], [0.58, 0.25, -1], [0.74, 0.19, 1], [0.9, 0.12, -1]]) { const u = x + lean * t + s * h * 0.05; k.disc(k.dark(p.b, 0.12), u, y - h * t, w * h, h * 0.085); k.disc(k.light(p.b, 0.22), u - 5, y - h * (t + 0.025), w * h * 0.78, h * 0.05); } }
        const stone = k.mix(p.a, p.pale, 0.3);
        boulder(k, k.dark(stone, 0.18), 800, 520, 96, 84); boulder(k, stone, 672, 494, 140, 112); boulder(k, k.dark(stone, 0.1), 560, 568, 74, 44);
        for (const [x, y, w, h] of [[130, 660, 150, 84], [330, 714, 110, 52], [20, 760, 130, 76], [1130, 650, 150, 96], [960, 720, 100, 54], [1250, 750, 130, 90]]) { k.disc(k.alpha(p.ink, 0.28), x, y + h, w * 1.15, 20); boulder(k, k.dark(stone, 0.25), x, y, w, h); }
        k.line(k.dark(stone, 0.4), 4, [664, 388], [650, 450], [672, 520]);
      } },
    ] },
    arizona: { name: 'Arizona', base: 200, scheme: 'complementary', scenes: [
      { name: 'Phoenix skyline', sun: [590, 80], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[0, 410], [200, 380], [420, 400], [900, 360], [1280, 330]], true);
        // Camelback Mountain: the head on the left, the hump behind it.
        massif(k, k.mix(p.b, p.far, 0.25), [[330, 480], [420, 400], [476, 316], [512, 276], [552, 262], [584, 286], [604, 316], [630, 306], [660, 250], [700, 188], [750, 146], [806, 128], [860, 146], [920, 200], [1000, 270], [1090, 350], [1200, 470]], { base: 520, shade: 0.34 });
        k.city(p.mid, -10, 1290, 470, 590);
        k.building(p.near, 404, 430, 80); k.building(k.dark(p.a, 0.35), 568, 420, 74); k.rect(p.pale, 568, 420, 74, 7);
        k.building(p.a, 660, 252, 84); k.rect(p.a, 672, 234, 60, 20); for (let y = 268; y < 700; y += 18) k.rect(k.alpha(p.ink, 0.25), 660, y, 84, 7); // the tallest tower in town
        k.building(k.dark(p.c, 0.2), 772, 318, 70); k.building(p.near, 860, 370, 92); k.rect(k.dark(p.a, 0.4), 496, 470, 48, 242); k.rect(k.dark(p.a, 0.5), 510, 450, 20, 22); k.disc(p.pale, 520, 448, 34, 8); // the round restaurant on a roof
        k.building(p.near, 990, 350, 74); k.building(k.dark(p.a, 0.35), 1090, 400, 96); k.building(p.near, 210, 440, 90);
        k.land(k.dark(p.b, 0.4), [[0, 640], [300, 660], [640, 636], [960, 662], [1280, 630]], true); for (let i = 0; i < 40; i++) k.dome(k.dark(p.near, 0.2), rnd(0, 1280), rnd(668, 700), rnd(14, 30), rnd(10, 18));
        k.land(p.near, [[0, 712], [340, 690], [700, 726], [1000, 700], [1280, 716]], true);
        const g = k.mix(p.water, p.pale, 0.25); saguaro(k, g, 120, 760, 330); saguaro(k, g, 300, 744, 180); saguaro(k, g, 1170, 770, 390); saguaro(k, g, 960, 742, 210); saguaro(k, k.dark(g, 0.3), 470, 716, 110);
        k.land(p.ink, [[0, 760], [260, 748], [620, 776], [980, 752], [1280, 764]], true); for (const x of [40, 400, 560, 800, 1060]) for (let i = -4; i <= 4; i++) k.line(k.dark(g, 0.35), 5, [x, 784], [x + i * 13, 784 - 52 + Math.abs(i) * 7]);
      } },
      { name: 'Monument Valley', sun: [590, 80], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[0, 440], [300, 430], [640, 440], [1280, 426]], true);
        mesa(k, p.far, 120, 380, 190, 320, 460); mesa(k, p.far, 330, 402, 60, 130, 460); mesa(k, k.mix(p.far, p.c, 0.5), 930, 350, 90, 200, 470);
        k.land(k.mix(p.far, p.b, 0.45), [[0, 470], [400, 458], [800, 470], [1280, 452]], true);
        // The mitten: a broad palm, a thumb and a long skirt of rubble.
        const r = p.a;
        form(k, k.dark(r, 0.16), [[430, 590], [520, 520], [590, 440], [612, 396], [860, 396], [900, 450], [970, 520], [1070, 590]], () => { for (let i = 0; i < 26; i++) { const x = rnd(440, 1060), y = rnd(410, 590); k.poly(k.alpha(p.ink, 0.13), [x, y], [x + 12, y], [x + (x - 740) * 0.2 + 16, y + 70], [x + (x - 740) * 0.2, y + 70]); } k.rect(k.alpha(p.pale, 0.16), 400, 440, 700, 9); k.rect(k.alpha(p.pale, 0.12), 400, 496, 700, 12); k.poly(k.alpha(p.ink, 0.25), [800, 390], [840, 600], [1080, 600], [880, 390]); });
        form(k, r, [[606, 400], [602, 290], [608, 214], [622, 196], [634, 216], [638, 300], [648, 318], [656, 180], [664, 118], [700, 108], [720, 92], [776, 96], [796, 84], [838, 92], [848, 150], [856, 260], [862, 400]], () => { k.rect(k.light(r, 0.35), 600, 84, 270, 24); k.rect(k.dark(r, 0.16), 600, 150, 270, 10); k.rect(k.light(r, 0.2), 600, 350, 270, 14); for (let i = 0; i < 20; i++) k.rect(k.alpha(p.ink, 0.17), rnd(606, 850), rnd(110, 210), rnd(3, 7), rnd(80, 200)); k.poly(k.alpha(p.ink, 0.3), [806, 80], [790, 220], [800, 410], [880, 410], [880, 80]); k.rect(k.alpha(p.ink, 0.28), 626, 190, 16, 220); });
        mesa(k, k.dark(p.b, 0.12), 1160, 270, 130, 330, 620, 1, 0.55);
        k.land(k.dark(p.b, 0.25), [[0, 580], [260, 556], [620, 590], [960, 566], [1280, 590]], true);
        k.poly(k.mix(p.pale, p.a, 0.4), [560, 800], [740, 660], [690, 620], [712, 584], [722, 584], [712, 620], [790, 660], [780, 800]); // the dirt road
        for (let i = 0; i < 46; i++) { const y = rnd(610, 720), x = rnd(0, 1280); if (x < 520 || x > 820) k.dome(k.dark(p.near, 0.25), x, y, (y - 560) * 0.16, (y - 560) * 0.11); }
        k.land(p.ink, [[0, 700], [140, 690], [300, 724], [470, 770], [580, 800]], true); k.land(p.ink, [[800, 800], [940, 766], [1120, 736], [1280, 716]], true);
        // A twisted juniper.
        k.curve(p.ink, 15, [150, 710], [166, 640], [140, 590], [176, 540]); k.curve(p.ink, 8, [152, 610], [110, 580], [88, 548]); k.curve(p.ink, 7, [160, 580], [206, 566], [236, 530]); for (const [x, y, r2] of [[80, 540, 32], [176, 524, 40], [240, 522, 30], [122, 520, 28]]) k.disc(p.near, x, y, r2, r2 * 0.6);
      } },
      { name: 'Grand Canyon', sun: [820, 84], draw(k) {
        const { p, rnd } = k;
        const wall = (color, y, h, wave, bands) => { for (let i = 0; i < bands; i++) { const v = y + h * i / bands, pts = []; for (let x = -20; x <= 1300; x += 44) pts.push([x, v + wave * Math.sin(x / 120 + i * 0.5 + y) + (i ? rnd(-7, 7) : 0)]); k.land(i % 2 ? k.dark(color, 0.18) : i % 4 ? color : k.light(color, 0.2), pts); } };
        wall(p.far, 296, 120, 3, 6);
        mesa(k, k.mix(p.far, p.b, 0.35), 330, 370, 70, 480, 580, 4); mesa(k, k.mix(p.far, p.b, 0.35), 1010, 240, 90, 620, 600, 4);
        mesa(k, k.dark(p.a, 0.12), 520, 330, 110, 520, 650, 4); mesa(k, k.dark(p.a, 0.2), 880, 286, 120, 560, 650, 4); mesa(k, p.a, 690, 128, 92, 820, 660, 6); // a rock temple
        mesa(k, k.dark(p.b, 0.15), 140, 420, 120, 620, 720, 4); mesa(k, k.dark(p.b, 0.15), 1180, 380, 130, 560, 740, 4);
        k.land(k.dark(p.b, 0.45), [[0, 660], [240, 640], [480, 676], [700, 620], [940, 668], [1280, 630]]);
        k.poly(k.dark(p.near, 0.35), [440, 800], [600, 700], [560, 664], [700, 628], [800, 660], [770, 706], [900, 800]);
        k.poly(k.mix(p.water, p.pale, 0.45), [560, 800], [660, 722], [628, 676], [700, 640], [712, 644], [668, 680], [720, 724], [730, 800]); // the river, far below
        // The near rim, with a pine and a soaring condor.
        const rim = (pts, s) => form(k, p.near, pts, () => { for (let v = 610; v < 800; v += 30) k.rect(k.alpha(v % 60 ? p.ink : p.pale, v % 60 ? 0.24 : 0.08), 0, v, 1280, 14); });
        rim([[0, 600], [150, 596], [260, 612], [300, 620], [306, 670], [370, 690], [380, 740], [450, 760], [460, 800], [0, 800]]); rim([[1280, 570], [1150, 580], [1070, 596], [1060, 650], [990, 672], [984, 730], [900, 756], [890, 800], [1280, 800]]);
        k.pine(p.ink, 70, 604, 170); k.pine(p.ink, 150, 602, 110); k.pine(p.ink, 1210, 582, 180); k.pine(p.ink, 1130, 588, 100);
        k.poly(p.pale, [770, 196], [798, 188], [814, 176], [822, 186], [846, 184], [870, 192], [842, 197], [824, 204], [816, 212], [808, 202], [790, 198]);
      } },
    ] },
    newmexico: { name: 'New Mexico', base: 15, scheme: 'triadic', scenes: [
      { name: 'Albuquerque skyline', sun: [590, 90], draw(k) {
        const { p, rnd } = k;
        massif(k, k.mix(p.far, p.a, 0.4), [[0, 440], [130, 400], [260, 380], [380, 330], [470, 316], [560, 250], [640, 236], [740, 196], [850, 176], [900, 190], [990, 150], [1080, 172], [1160, 210], [1280, 300]], { base: 560, shade: 0.24 });
        k.land(p.mid, [[0, 500], [300, 480], [700, 496], [1280, 460]], true);
        k.city(p.mid, -10, 1290, 520, 620);
        // Twin towers with pyramid roofs.
        for (const [x, w, top, tip] of [[650, 104, 270, 172], [792, 84, 372, 300]]) { k.building(p.a, x, top, w); k.poly(p.b, [x - 5, top + 1], [x + w / 2, tip], [x + w + 5, top + 1]); k.poly(k.dark(p.b, 0.35), [x + w / 2, tip], [x + w + 5, top + 1], [x + w * 0.62, top + 1]); k.rect(p.pale, x - 5, top, w + 10, 7); for (let u = x + 12; u < x + w - 8; u += 16) k.rect(k.alpha(p.ink, 0.22), u, top + 16, 6, 420); }
        k.building(p.near, 480, 400, 96); k.building(k.dark(p.a, 0.4), 590, 440, 54); k.building(k.dark(p.a, 0.35), 906, 420, 90); k.building(p.near, 1010, 390, 80); k.building(p.near, 340, 470, 96); k.building(k.dark(p.a, 0.4), 1120, 470, 110);
        for (let x = -10; x < 1300; x += rnd(30, 60)) k.tree([k.dark(p.b, 0.3), k.dark(p.b, 0.45), k.dark(p.a, 0.35)][Math.floor(rnd(0, 3))], x, 716, rnd(70, 126)); // cottonwoods along the river
        k.water(708); k.land(k.dark(p.a, 0.5), [[0, 760], [180, 752], [380, 780], [520, 800]], true); k.land(k.dark(p.a, 0.5), [[880, 800], [1060, 770], [1280, 756]], true);
        balloon(k, 800, 84, 30, [p.b, p.pale, p.a]);
      } },
      { name: 'Balloon Fiesta', sun: [920, 96], draw(k) {
        const { p, rnd } = k;
        massif(k, p.far, [[0, 520], [200, 470], [420, 440], [600, 456], [820, 400], [1000, 380], [1160, 420], [1280, 460]], { shade: 0.2 });
        k.land(p.mid, [[0, 590], [300, 570], [700, 590], [1280, 560]], true);
        for (const [x, y, r, t] of [[560, 420, 26, 0], [450, 372, 20, 1], [905, 330, 32, 2], [1030, 250, 24, 0], [350, 430, 30, 2], [1190, 350, 38, 1], [70, 420, 34, 0]]) balloon(k, x, y, r, [[p.a, p.pale, p.b], [p.b, p.c, p.pale], [p.c, p.a, p.pale]][t]);
        balloon(k, 1060, 440, 80, [p.b, p.pale, p.c]); balloon(k, 230, 450, 78, [p.c, p.a, p.pale]); balloon(k, 1160, 130, 66, [p.a, p.c, p.b]);
        balloon(k, 700, 168, 126, [p.a, p.pale, p.b, p.c]);
        k.land(p.near, [[0, 680], [360, 664], [800, 684], [1280, 660]], true);
        // One still filling on the field, and people watching.
        k.c.save(); k.c.translate(640, 632); k.c.rotate(1.72); balloon(k, 0, 0, 68, [p.b, p.a, p.pale]); k.c.restore();
        k.land(p.ink, [[0, 742], [400, 726], [860, 744], [1280, 724]], true);
        for (let x = 20; x < 1270; x += rnd(24, 70)) { const h = rnd(30, 46), y = 752; k.disc(p.ink, x, y - h, 7); k.rect(p.ink, x - 8, y - h + 7, 16, h, 6); }
      } },
      { name: 'Taos Pueblo', sun: [820, 90], draw(k) {
        const { p, rnd } = k;
        massif(k, p.far, [[0, 400], [140, 340], [300, 330], [460, 260], [560, 170], [650, 104], [700, 96], [770, 160], [880, 220], [980, 190], [1100, 280], [1280, 330]], { base: 640, snow: 150, jag: 34 });
        k.land(p.mid, [[0, 470], [260, 430], [600, 460], [980, 420], [1280, 450]], true); k.pines(k.dark(p.mid, 0.3), 0, 1290, 500, 40, 80, 24);
        // Adobe rooms stacked like steps, back to front.
        const house = (x, y, w, tone, base = 690) => { const color = k.dark(p.a, tone); k.rect(color, x, y, w, base - y, 6); k.rect(k.light(color, 0.35), x, y, w, 7, 3); k.rect(k.dark(color, 0.25), x + w * 0.76, y + 7, w * 0.24, base - y); for (let u = x + 12; u < x + w - 8; u += 21) k.disc(k.dark(color, 0.6), u, y + 20, 3.4); };
        const hole = (x, y, w, h, door) => { k.rect(door ? p.c : k.lit ? p.glow : k.dark(p.a, 0.65), x, y, w, h, 2);  };
        house(640, 236, 110, 0.12); house(560, 296, 130, 0.04); house(720, 300, 140, 0.16); house(470, 368, 170, 0.1); house(650, 372, 150, 0); house(820, 376, 130, 0.2); house(370, 446, 190, 0.02); house(550, 452, 210, 0.12); house(780, 448, 230, 0.05); house(270, 528, 220, 0.12); house(480, 540, 190, 0); house(660, 532, 200, 0.14); house(850, 536, 260, 0.02); house(200, 606, 250, 0.02); house(440, 616, 240, 0.1); house(690, 610, 220, 0); house(900, 612, 290, 0.12);
        for (const [x, y] of [[678, 268], [590, 330], [760, 334], [500, 402], [700, 406], [850, 410], [410, 480], [600, 488], [900, 484], [320, 562], [950, 572], [1040, 572]]) hole(x, y, 18, 18);
        for (const [x, y, d] of [[520, 572, 1], [740, 564, 0], [240, 642, 1], [560, 648, 1], [780, 642, 1], [1000, 646, 1], [1110, 646, 0]]) hole(x, y, d ? 26 : 20, d ? 48 : 22, d);
        for (const [x, y, h] of [[640, 456, 96], [462, 532, 100], [826, 532, 100], [700, 614, 92], [380, 612, 96]]) { k.line(p.pale, 5, [x, y], [x + 16, y - h]); k.line(p.pale, 5, [x + 24, y], [x + 38, y - h]); for (let i = 1; i < 7; i++) k.line(p.pale, 3.5, [x + i * 2.3, y - h * i / 7.4], [x + 24 + i * 2, y - h * i / 7.4]); }
        k.land(k.dark(p.a, 0.4), [[0, 690], [400, 684], [900, 690], [1280, 680]], true);
        for (const [x, s] of [[130, 1], [1130, 1.15]]) { k.dome(k.dark(p.a, 0.12), x, 724, 62 * s, 70 * s); k.dome(k.light(p.a, 0.25), x - 16 * s, 712, 30 * s, 42 * s); k.dome(p.ink, x, 724, 19 * s, 26 * s); if (k.lit) k.glow(p.glow, x, 716, 40, 0.8); } // clay ovens
        k.land(p.near, [[0, 722], [500, 730], [1280, 720]], true); k.blob(k.mix(p.water, p.pale, 0.3), [0, 756], [300, 744], [640, 764], [960, 746], [1280, 760], [1280, 784], [900, 772], [600, 792], [280, 770], [0, 784], [0, 756]);
      } },
    ] },
    california: { name: 'California', base: 225, scheme: 'complementary', scenes: [
      { name: 'Los Angeles skyline', sun: [590, 80], draw(k) {
        const { p, rnd } = k;
        massif(k, p.far, [[0, 380], [160, 334], [260, 352], [400, 300], [520, 326], [660, 250], [760, 280], [880, 190], [960, 230], [1060, 160], [1150, 220], [1280, 190]], { snow: 226, jag: 30 });
        k.land(k.mix(p.far, p.mid, 0.6), [[0, 470], [300, 440], [640, 456], [960, 410], [1280, 430]], true);
        k.city(p.mid, -10, 1290, 470, 590); k.city(p.near, 380, 1000, 380, 500, { gap: [590, 850] });
        // The round tower with a stepped crown, then the glass sail and its spire.
        const t = p.a, tiers = [[56, 226], [48, 176], [38, 142], [28, 118]];
        for (const [w, y] of tiers) { k.rect(t, 662 - w, y, w * 2, 712 - y); k.rect(k.dark(t, 0.28), 662 + w * 0.42, y, w * 0.58, 712 - y); k.rect(k.light(t, 0.5), 662 - w, y, w * 2, 5); } for (let x = 614; x < 716; x += 13) k.rect(k.alpha(p.ink, 0.2), x, 236, 5, 476); k.windows(608, 240, 108, 470, 0.3); if (k.lit) k.glow(p.glow, 662, 130, 80, 0.55);
        form(k, k.dark(p.b, 0.12), [[756, 712], [756, 210], [772, 172], [800, 146], [838, 134], [838, 712]], () => { k.rect(k.alpha(p.ink, 0.28), 810, 100, 40, 620); for (let y = 190; y < 712; y += 20) k.rect(k.alpha(p.pale, 0.2), 750, y, 100, 3); k.windows(756, 210, 82, 500, 0.3); }); k.rect(p.pale, 832, 48, 5, 92);
        k.building(k.dark(p.a, 0.4), 868, 280, 78); k.building(p.near, 520, 320, 74); k.poly(p.near, [520, 321], [594, 296], [594, 321]); k.building(k.dark(p.b, 0.4), 440, 390, 70);
        // City Hall: white, slim, with a small pyramid on top.
        k.rect(p.pale, 1010, 560, 170, 152); k.building(p.pale, 1062, 400, 66); k.poly(p.pale, [1066, 401], [1074, 372], [1116, 372], [1124, 401]); k.poly(k.dark(p.pale, 0.3), [1074, 372], [1095, 336], [1116, 372]);
        k.land(k.dark(p.near, 0.25), [[0, 660], [260, 640], [560, 690], [860, 684], [1280, 640]], true); for (let i = 0; i < 44; i++) k.disc(k.dark(p.near, rnd(0.3, 0.6)), rnd(0, 1280), rnd(690, 722), rnd(26, 50), rnd(18, 30));
        k.land(p.ink, [[0, 740], [400, 724], [800, 744], [1280, 720]], true);
        for (const [x, h, l] of [[70, 390, 0.06], [180, 300, -0.05], [300, 350, 0.05], [420, 220, -0.04], [960, 250, 0.05], [1200, 420, 0.04]]) k.palm(k.dark(p.c, 0.35), x, 770, h * 0.95, l);
      } },
      { name: 'Golden Gate Bridge', sun: [826, 90], draw(k) {
        const { p, rnd } = k, t = p.a, d = k.dark(t, 0.32);
        k.land(p.far, [[0, 470], [220, 430], [470, 460], [700, 440], [960, 400], [1280, 340]], true);
        k.city(k.mix(p.far, p.mid, 0.4), 330, 560, 420, 470, { base: 500, much: 0.2 });
        k.land(p.mid, [[820, 560], [960, 470], [1100, 400], [1280, 330]], true);
        k.water(512);
        // The far tower, the deck, and the near tower. Cables dip between them.
        const deck = x => 540 - (x - 690) * 0.075, tower = (x, top, base, w) => {
          const y = deck(x), h = y - top; for (const s of [-1, 1]) { k.poly(t, [x + s * w - w * 0.3, top], [x + s * w + w * 0.3, top], [x + s * w * 1.12 + w * 0.36, base], [x + s * w * 1.12 - w * 0.36, base]); k.poly(d, [x + s * w + w * 0.06, top], [x + s * w + w * 0.3, top], [x + s * w * 1.12 + w * 0.36, base], [x + s * w * 1.12 + w * 0.08, base]); }
          for (const [f, q] of [[0.01, 0.075], [0.26, 0.07], [0.5, 0.075], [0.75, 0.08]]) { k.rect(t, x - w, top + h * f, w * 2, h * q); k.rect(d, x - w * 0.7, top + h * (f + q * 0.7), w * 1.4, h * q * 0.3); }
          k.line(t, w * 0.22, [x - w, y + 40], [x + w, base - 20]); k.line(t, w * 0.22, [x + w, y + 40], [x - w, base - 20]); if (k.lit) k.glow(p.glow, x, top, w * 2.4, 0.5);
        };
        const cable = (x0, y0, x1, y1, sag, hang) => { const at = u => { const q = (u - x0) / (x1 - x0); return y0 + (y1 - y0) * q + sag * 4 * q * (1 - q); }; const pts = []; for (let i = 0; i <= 24; i++) pts.push([x0 + (x1 - x0) * i / 24, at(x0 + (x1 - x0) * i / 24)]); for (let u = Math.min(x0, x1) + hang; u < Math.max(x0, x1); u += hang) k.line(k.alpha(t, 0.75), 2, [u, at(u)], [u, deck(u)]); k.line(t, 7, ...pts); };
        tower(1120, 236, 566, 20); cable(690, 66, 1120, 240, 172, 17); cable(1120, 240, 1300, 470, 20, 14);
        cable(690, 66, 180, 566, 60, 22);
        k.poly(t, [-10, deck(-10) - 8], [1290, deck(1290) - 5], [1290, deck(1290) + 9], [-10, deck(-10) + 20]); for (let x = -10; x < 1290; x += 26) k.line(d, 3, [x, deck(x) + 18], [x + 13, deck(x) + 2], [x + 26, deck(x) + 16]);
        tower(690, 56, 690, 42); k.rect(k.light(p.near, 0.25), 610, 676, 160, 30, 6); k.disc(k.alpha(p.pale, 0.3), 690, 708, 130, 7);
        for (let i = 0; i < 26; i++) k.disc(k.alpha(p.pale, 0.09), rnd(780, 1300), rnd(440, 540), rnd(60, 130), rnd(12, 28)); // fog rolling in
        k.land(p.near, [[0, 560], [120, 580], [190, 640], [290, 690], [420, 760], [500, 800]]); k.land(k.dark(p.near, 0.45), [[0, 640], [110, 670], [220, 740], [300, 800]]); k.pines(p.ink, 0, 170, 690, 60, 120, 34);
        k.poly(p.pale, [900, 660], [900, 744], [846, 744]); k.poly(k.mix(p.pale, p.b, 0.4), [908, 676], [908, 744], [946, 744]); k.poly(p.ink, [840, 750], [956, 750], [936, 768], [862, 768]);
      } },
      { name: 'Yosemite Valley', sun: [820, 96], draw(k) {
        const { p, rnd } = k, g = k.mix(p.a, p.pale, 0.4);
        massif(k, p.far, [[300, 400], [440, 330], [520, 300], [600, 280], [860, 290], [960, 250], [1080, 300], [1280, 260]], { base: 620 });
        // Half Dome: a sheer face on the left, a round back on the right.
        form(k, g, [[520, 520], [566, 430], [598, 400], [604, 300], [608, 200], [618, 146], [644, 114], [690, 102], [744, 116], [796, 156], [838, 212], [872, 284], [910, 350], [970, 400], [1010, 520]], () => { k.poly(k.alpha(p.ink, 0.3), [600, 90], [646, 116], [676, 180], [688, 280], [680, 400], [700, 540], [500, 540]); for (const [x, y, h] of [[624, 170, 190], [640, 150, 260], [658, 190, 200], [672, 240, 150]]) k.rect(k.alpha(p.ink, 0.2), x, y, 4, h); k.curve(k.light(g, 0.6), 7, [648, 116], [690, 106], [744, 120], [796, 160], [836, 214]); for (const [x, y] of [[740, 200], [770, 270], [800, 340]]) k.curve(k.alpha(p.ink, 0.13), 6, [x, y], [x - 6, y + 70], [x + 16, y + 150]); });
        k.land(k.mix(p.far, p.mid, 0.6), [[440, 520], [560, 470], [690, 500], [820, 450], [960, 480]], true);
        // El Capitan on the left; Cathedral Rocks and Bridalveil Fall on the right.
        const cap = k.mix(p.mid, p.a, 0.25); form(k, cap, [[0, 330], [120, 312], [260, 308], [372, 318], [420, 340], [440, 420], [470, 520], [520, 660], [0, 660]], () => { k.poly(k.alpha(p.pale, 0.22), [330, 300], [420, 340], [440, 420], [470, 520], [520, 660], [400, 660], [350, 480]); for (let i = 0; i < 12; i++) k.rect(k.alpha(p.ink, 0.13), rnd(20, 400), rnd(350, 420), rnd(4, 9), rnd(120, 220)); });
        const rock = k.dark(cap, 0.15); form(k, rock, [[1280, 240], [1220, 220], [1160, 262], [1120, 236], [1070, 296], [1030, 280], [980, 360], [940, 390], [920, 480], [860, 660], [1280, 660]], () => { k.poly(k.alpha(p.pale, 0.16), [1070, 296], [1030, 280], [920, 480], [860, 660], [980, 660], [1010, 440]); k.poly(k.alpha(p.pale, 0.14), [1220, 220], [1160, 262], [1130, 480], [1190, 420]); for (let i = 0; i < 9; i++) k.rect(k.alpha(p.ink, 0.15), rnd(1040, 1260), rnd(320, 400), 6, rnd(100, 200)); });
        k.poly(p.pale, [944, 400], [960, 396], [972, 500], [984, 610], [936, 610], [946, 500]); for (let i = 0; i < 8; i++) k.disc(k.alpha(p.pale, 0.16), rnd(930, 990), rnd(590, 620), rnd(26, 50), 18);
        k.pines(p.mid, 380, 960, 640, 40, 80, 16); k.land(p.near, [[0, 640], [300, 620], [640, 650], [980, 620], [1280, 610]], true); k.pines(p.near, -10, 1290, 660, 70, 130, 24);
        k.land(k.dark(p.near, 0.3), [[0, 690], [500, 700], [1280, 680]], true); k.poly(k.mix(p.water, p.pale, 0.45), [560, 800], [650, 744], [590, 716], [680, 690], [700, 690], [640, 716], [740, 744], [760, 800]);
        k.pines(p.ink, -10, 420, 800, 130, 260, 50); k.pines(p.ink, 870, 1290, 800, 130, 270, 50);
      } },
    ] },
    oregon: { name: 'Oregon', base: 178, scheme: 'analogous', scenes: [
      { name: 'Portland skyline', sun: [590, 80], draw(k) {
        const { p } = k;
        massif(k, k.light(p.far, 0.1), [[300, 470], [420, 400], [520, 322], [600, 226], [660, 130], [692, 86], [716, 96], [770, 176], [830, 244], [930, 320], [1060, 400], [1200, 470]], { base: 560, snow: 270, jag: 70 }); // Mount Hood
        k.land(p.mid, [[0, 440], [240, 400], [520, 450], [820, 430], [1060, 390], [1280, 420]], true); k.pines(p.mid, 0, 1290, 452, 24, 44, 16);
        k.city(p.mid, -10, 1290, 480, 590); k.city(p.near, 20, 1260, 460, 560, { gap: [560, 900] });
        // The slab, the brick tower with a pale pyramid, and the pink one.
        k.building(p.pale, 470, 330, 72); for (let x = 478; x < 536; x += 12) k.rect(k.alpha(p.ink, 0.25), x, 340, 5, 372);
        for (const [w, y] of [[50, 380], [40, 340], [30, 306]]) { k.rect(p.b, 760 - w, y, w * 2, 712 - y); k.rect(k.dark(p.b, 0.3), 760 + w * 0.35, y, w * 0.65, 712 - y); } k.poly(p.pale, [730, 307], [760, 240], [790, 307]); k.poly(k.dark(p.pale, 0.3), [760, 240], [790, 307], [768, 307]); k.windows(712, 390, 96, 310, 0.35);
        k.building(p.a, 896, 336, 104); k.poly(p.a, [896, 337], [1000, 316], [1000, 337]); k.building(k.dark(p.a, 0.35), 590, 410, 80); k.building(k.dark(p.c, 0.3), 1050, 420, 84); k.building(p.near, 660, 460, 44);
        k.water(700);
        // The lift bridge.
        const s = p.c, y = 660; for (let x = -40; x < 1290; x += 190) { k.line(s, 6, [x, y], [x + 34, y - 44], [x + 156, y - 44], [x + 190, y]); for (let u = 34; u < 156; u += 30.5) { k.line(s, 3.5, [x + u, y - 44], [x + u, y]); k.line(s, 3.5, [x + u, y - 44], [x + u + 30, y]); } } k.rect(s, 0, y - 4, 1280, 14); k.rect(k.dark(s, 0.4), 0, y + 8, 1280, 6);
        for (const x of [530, 720]) { for (const u of [-14, 14]) k.line(k.light(s, 0.15), 7, [x + u, 716], [x + u * 0.8, 510]); for (let v = 520; v < 640; v += 30) k.line(k.light(s, 0.15), 3, [x - 13, v], [x + 13, v + 30]); k.rect(k.dark(s, 0.35), x - 20, 496, 40, 18); } k.rect(k.light(s, 0.3), 606, 582, 40, 34);
        for (let x = -40; x < 1290; x += 190) k.rect(k.dark(p.pale, 0.55), x - 14, y + 12, 28, 66);
        k.land(p.ink, [[0, 752], [200, 764], [420, 800]], true);
      } },
      { name: 'Crater Lake', sun: [812, 82], draw(k) {
        const { p, rnd } = k;
        massif(k, p.far, [[0, 330], [120, 304], [230, 316], [380, 296], [480, 306], [580, 226], [640, 250], [760, 190], [830, 226], [930, 170], [1010, 220], [1120, 196], [1280, 250]], { base: 420, snow: 268, jag: 26 });
        for (let x = 20; x < 1280; x += rnd(40, 80)) k.poly(k.alpha(p.pale, 0.16), [x, 340], [x + 6, 340], [x + rnd(16, 40), 420], [x - rnd(6, 24), 420]);
        const deep = k.mix(p.water, p.c, 0.35); k.wash(404, 800, k.light(deep, 0.3), deep, k.dark(deep, 0.4)); for (let i = 0; i < 90; i++) { const y = rnd(412, 700); k.rect(k.alpha(p.pale, rnd(0.08, 0.26)), rnd(0, 1280), y, rnd(20, 70), 1.8); }
        // Wizard Island: a small cone with a dent in its top.
        const cone = () => { form(k, k.dark(p.a, 0.12), [[470, 516], [520, 494], [580, 440], [630, 356], [664, 296], [690, 304], [718, 294], [752, 350], [806, 434], [860, 484], [930, 514]], () => { k.poly(k.alpha(p.ink, 0.34), [700, 296], [710, 400], [690, 530], [950, 530], [720, 290]); k.poly(k.alpha(p.pale, 0.75), [640, 340], [664, 296], [690, 304], [718, 294], [740, 330], [716, 322], [704, 350], [688, 326], [668, 352], [660, 330]); }); };
        k.reflect(516, cone, 0.25); cone(); for (let i = 0; i < 46; i++) { const x = rnd(480, 920), t = 1 - Math.abs(x - 695) / 235; k.pine(k.dark(p.b, 0.4), x, 518 - rnd(0, 90) * t, rnd(24, 42)); } k.disc(k.alpha(p.pale, 0.25), 700, 522, 236, 4);
        // The near rim, with weathered pines.
        k.land(k.mix(p.near, p.pale, 0.12), [[0, 610], [110, 620], [230, 668], [420, 724], [700, 748], [940, 716], [1100, 650], [1280, 600]], true); for (const [x, y, w] of [[90, 640, 80], [280, 708, 90], [1050, 700, 90], [1200, 650, 70], [520, 756, 80], [820, 762, 90]]) k.blob(k.alpha(p.pale, 0.75), [x - w, y + 6], [x - w * 0.3, y - 10], [x + w * 0.5, y - 2], [x + w, y + 12], [x, y + 18], [x - w, y + 6]);
        k.land(p.ink, [[0, 740], [240, 766], [600, 790], [980, 776], [1280, 730]], true); k.pines(p.ink, -10, 230, 770, 130, 290, 58); k.pines(p.ink, 1050, 1290, 770, 130, 310, 58);
      } },
      { name: 'Haystack Rock', sun: [590, 80], draw(k) {
        const { p, rnd } = k;
        k.land(p.far, [[860, 500], [980, 400], [1090, 380], [1180, 310], [1280, 290]], true); k.land(p.mid, [[960, 520], [1080, 456], [1190, 430], [1280, 380]], true); k.pines(p.mid, 1080, 1290, 440, 30, 60, 18);
        k.water(480, k.mix(p.water, p.sky[2], 0.25));
        const rock = () => {
          k.c.save(); k.c.translate(-140, 0); k.c.scale(1.2, 1);
          form(k, k.mix(p.b, p.near, 0.25), [[520, 580], [540, 500], [566, 420], [580, 340], [606, 260], [630, 180], [660, 124], [696, 92], [728, 100], [756, 142], [790, 200], [812, 280], [840, 350], [860, 440], [886, 520], [900, 580]], () => {
            k.poly(k.light(p.b, 0.35), [600, 250], [630, 180], [660, 124], [696, 92], [728, 100], [746, 130], [716, 140], [700, 190], [672, 170], [650, 250], [626, 240], [604, 320]);
            k.poly(k.alpha(p.ink, 0.36), [724, 98], [712, 190], [738, 280], [716, 380], [740, 470], [726, 600], [920, 600], [900, 90]);
            for (const pts of [[[640, 260], [622, 360], [640, 450], [610, 570]], [[690, 230], [676, 330], [694, 430], [670, 580]], [[780, 260], [790, 380], [830, 500]]]) k.curve(k.alpha(p.ink, 0.28), 8, ...pts); k.rect(k.alpha(p.ink, 0.35), 500, 536, 420, 50);
          });
          for (const [x, top, w] of [[950, 392, 34], [1016, 440, 26]]) { k.poly(k.mix(p.b, p.near, 0.4), [x - w, 580], [x - w * 0.6, top + 60], [x, top], [x + w * 0.6, top + 80], [x + w, 580]); k.poly(k.alpha(p.ink, 0.35), [x, top], [x + w * 0.6, top + 80], [x + w, 580], [x + 4, 580]); }
          k.c.restore();
        };
        rock();
        for (const [y, w] of [[566, 9], [588, 6]]) k.curve(k.alpha(p.pale, 0.85), w, [0, y + 8], [200, y - 6], [420, y + 10], [640, y + 2], [860, y + 12], [1080, y - 2], [1280, y + 8]);
        const sand = k.mix(p.a, p.pale, 0.35), wet = k.mix(sand, p.water, 0.5); k.wash(594, 800, k.mix(wet, p.water, 0.35), wet, wet); k.reflect(588, rock, 0.32);
        k.land(k.dark(sand, 0.12), [[0, 690], [240, 700], [520, 744], [820, 752], [1100, 716], [1280, 690]], true); k.curve(k.alpha(p.pale, 0.8), 5, [0, 688], [240, 698], [520, 742], [820, 750], [1100, 714], [1280, 688]);
        birds(k, p.pale, [585, 210, 15], [812, 170, 18], [856, 214, 13], [800, 96, 12]);
        for (const [x, h] of [[300, 62], [334, 44]]) { k.disc(p.ink, x, 734 - h, 8); k.rect(p.ink, x - 8, 742 - h, 16, h - 24, 6); k.line(p.ink, 5, [x - 3, 716], [x - 8, 742]); k.line(p.ink, 5, [x + 3, 716], [x + 9, 742]); }
      } },
    ] },
    washington: { name: 'Washington', base: 205, scheme: 'square', scenes: [
      { name: 'Seattle skyline', sun: [812, 96], draw(k) {
        const { p } = k, x = 690;
        massif(k, p.far, [[720, 480], [860, 380], [960, 280], [1040, 206], [1086, 190], [1130, 212], [1200, 280], [1280, 350]], { base: 560, snow: 330, jag: 50 });
        k.land(k.mix(p.far, p.mid, 0.5), [[0, 450], [300, 420], [640, 460], [1280, 440]], true);
        k.city(p.mid, -10, 1290, 440, 590, { gap: [630, 750] }); k.city(p.near, 780, 1290, 420, 560); k.city(p.near, -10, 590, 480, 590);
        k.building(k.dark(p.near, 0.3), 960, 268, 84); k.building(k.dark(p.near, 0.3), 940, 330, 124); // the tall dark tower downtown
        k.building(k.dark(p.a, 0.3), 1110, 350, 78); k.poly(k.dark(p.a, 0.3), [1110, 351], [1149, 300], [1188, 351]); k.building(k.dark(p.b, 0.25), 850, 390, 70);
        const t = k.mix(p.pale, p.b, 0.12), d = k.dark(t, 0.35);
        // The Space Needle: legs that pinch in at the waist, and a saucer on top.
        for (const s of [-1, 1]) { k.curve(s > 0 ? d : t, 12, [x + s * 62, 706], [x + s * 34, 560], [x + s * 13, 420], [x + s * 13, 330], [x + s * 32, 214]); } k.rect(k.dark(t, 0.2), x - 7, 214, 14, 492); k.rect(d, x + 1, 214, 6, 492);
        k.rect(t, x - 46, 566, 92, 9, 4); for (const [y, w] of [[300, 17], [420, 14], [500, 25], [630, 46]]) k.rect(d, x - w, y, w * 2, 5);
        k.poly(d, [x - 30, 218], [x - 66, 194], [x + 66, 194], [x + 30, 218]); k.disc(t, x, 192, 92, 9); k.rect(k.lit ? p.glow : k.dark(p.a, 0.4), x - 56, 170, 112, 16); k.poly(p.b, [x - 74, 172], [x - 36, 148], [x + 36, 148], [x + 74, 172]); k.poly(k.dark(p.b, 0.3), [x + 14, 148], [x + 36, 148], [x + 74, 172], [x + 26, 172]); k.rect(t, x - 24, 134, 48, 15, 3); k.poly(t, [x - 9, 135], [x - 2, 46], [x + 2, 46], [x + 9, 135]);
        if (k.lit) { k.glow(p.glow, x, 178, 120, 0.5); k.glow(p.b, x, 46, 20, 0.9); }
        for (let u = -10; u < 1300; u += 36) k.disc(k.dark(p.near, 0.4), u, 704, 28, 26 + (u % 5) * 4);
        k.water(708);
        // A white ferry.
        k.poly(k.dark(p.a, 0.35), [366, 744], [610, 744], [592, 766], [384, 766]); k.rect(p.pale, 378, 722, 220, 23); k.rect(p.pale, 404, 704, 168, 19); k.rect(p.pale, 440, 690, 26, 15); k.rect(p.pale, 516, 690, 26, 15); k.rect(p.b, 484, 682, 16, 22); for (let u = 390; u < 588; u += 15) k.rect(k.lit ? p.glow : p.ink, u, 729, 8, 7); for (let u = 412; u < 566; u += 15) k.rect(k.lit ? p.glow : p.ink, u, 709, 8, 6);
      } },
      { name: 'Mount Rainier', sun: [590, 80], draw(k) {
        const { p, rnd } = k;
        const top = [[60, 560], [220, 470], [360, 380], [450, 320], [530, 226], [590, 158], [640, 112], [684, 84], [730, 80], [772, 104], [800, 126], [840, 190], [900, 236], [960, 300], [1080, 390], [1180, 460], [1280, 520]];
        massif(k, p.far, top, { base: 620, snow: 420, jag: 80, shade: 0.24 });
        for (const pts of [[[648, 170], [610, 290], [560, 380], [500, 470], [540, 390], [588, 290]], [[704, 150], [706, 280], [676, 400], [650, 490], [650, 400], [686, 280]], [[770, 180], [820, 300], [880, 380], [940, 470], [850, 390], [796, 300]]]) k.poly(k.mix(p.far, p.ink, 0.2), ...pts); // ribs of bare rock between the glaciers
        k.land(p.mid, [[0, 530], [200, 470], [420, 540], [680, 500], [940, 550], [1280, 460]], true); k.pines(p.mid, 0, 1290, 540, 36, 70, 18);
        k.land(k.mix(p.near, p.mid, 0.3), [[0, 610], [320, 570], [700, 620], [1000, 580], [1280, 600]], true); k.pines(k.dark(p.near, 0.25), -10, 480, 640, 80, 170, 40); k.pines(k.dark(p.near, 0.25), 900, 1290, 640, 80, 180, 40);
        k.land(k.dark(p.a, 0.5), [[0, 660], [300, 640], [660, 672], [1000, 644], [1280, 656]], true);
        k.poly(k.mix(p.pale, p.near, 0.4), [690, 800], [716, 740], [690, 700], [704, 668], [710, 668], [706, 700], [760, 740], [790, 800]);
        // A meadow of wildflowers: lupine spikes and paintbrush, larger toward you.
        for (let i = 0; i < 330; i++) { const y = 668 + (i / 330) * 126, x = rnd(-10, 1290), s = 3 + (y - 660) * 0.055, color = [p.b, p.pale, p.a, p.c, p.b][Math.floor(rnd(0, 5))]; if (Math.abs(x - 726) < 16 + (y - 660) * 0.36) continue; k.disc(color, x, y, s, s * 1.5); }
      } },
      { name: 'San Juan Islands orcas', sun: [590, 80], draw(k) {
        const { p, rnd, c } = k;
        k.land(p.far, [[0, 440], [170, 380], [340, 420], [520, 386], [700, 430], [1000, 350], [1280, 390]], true); k.land(p.mid, [[0, 470], [130, 440], [330, 476]], true);
        k.water(464, k.mix(p.water, p.sky[2], 0.4));
        // The lighthouse on its rocky point.
        k.poly(p.mid, [600, 540], [640, 440], [760, 400], [900, 366], [1080, 334], [1280, 290], [1280, 560]); k.pines(k.dark(p.mid, 0.35), 890, 1290, 380, 90, 190, 34);
        const w = p.pale, d = k.dark(w, 0.25), x = 706; k.poly(w, [x - 40, 420], [x - 28, 200], [x + 28, 200], [x + 40, 420]); k.poly(d, [x + 10, 200], [x + 28, 200], [x + 40, 420], [x + 14, 420]); k.rect(p.b, x - 40, 188, 80, 14, 2); k.rect(k.lit ? p.glow : k.dark(p.a, 0.2), x - 21, 142, 42, 46); for (const u of [-21, -8, 6, 18]) k.rect(p.ink, x + u, 142, 3, 46); k.poly(p.b, [x - 30, 144], [x, 104], [x + 30, 144]); k.disc(p.b, x, 100, 6); for (const y of [240, 310]) k.rect(p.ink, x - 8, y, 14, 26, 7);
        k.rect(w, x + 20, 346, 130, 76); k.rect(d, x + 108, 346, 42, 76); k.poly(p.b, [x + 10, 348], [x + 40, 304], [x + 132, 304], [x + 162, 348]); for (const u of [50, 82]) k.rect(k.lit ? p.glow : p.ink, x + u, 368, 18, 24);
        if (k.lit) { k.glow(p.glow, x, 164, 110, 0.7); k.poly(k.alpha(p.glow, 0.16), [x + 20, 158], [x + 20, 170], [1280, 250], [1280, 90]); }
        form(k, p.near, [[540, 570], [580, 500], [630, 440], [680, 416], [880, 414], [1040, 430], [1280, 400], [1280, 620], [1120, 600], [960, 624], [800, 584], [680, 590]], () => { for (const pts of [[[600, 470], [700, 500], [760, 600]], [[760, 420], [850, 490], [880, 620]], [[980, 420], [1040, 510], [1040, 620]]]) k.line(k.alpha(p.ink, 0.35), 8, ...pts); k.poly(k.alpha(p.pale, 0.14), [580, 500], [680, 416], [1280, 400], [1280, 430], [700, 446]); });
        k.curve(k.alpha(p.pale, 0.7), 6, [530, 574], [680, 594], [800, 588], [960, 628], [1120, 604], [1280, 624]);
        // An orca leaping, and fins beyond.
        c.save(); c.translate(360, 590); c.rotate(-0.62);
        k.blob(p.pale, [-200, 30], [-100, 62], [40, 66], [150, 40], [196, 4], [100, -10], [-100, 0], [-200, 30]);
        k.blob(p.ink, [-220, 34], [-140, -14], [-40, -62], [60, -66], [150, -40], [204, 2], [170, 18], [90, 22], [10, 34], [-90, 28], [-170, 40], [-220, 34]);
        k.poly(p.ink, [-36, -52], [-30, -104], [-52, -146], [6, -112], [34, -58]); k.disc(p.pale, 118, -16, 24, 9); k.blob(k.light(p.ink, 0.45), [-60, -48], [-20, -58], [6, -54], [-14, -40], [-60, -48]); k.blob(p.ink, [70, 26], [96, 60], [76, 104], [44, 92], [34, 40], [70, 26]); c.restore();
        for (let i = 0; i < 34; i++) k.disc(k.alpha(p.pale, rnd(0.35, 0.9)), 200 + rnd(-90, 100), 726 - rnd(0, 70) * rnd(0, 1), rnd(4, 15)); k.disc(k.alpha(p.pale, 0.5), 205, 734, 140, 14);
        for (const [u, y, s] of [[560, 700, 1], [690, 660, 0.7], [860, 730, 1.15]]) { k.poly(p.ink, [u - 16 * s, y], [u - 4 * s, y - 74 * s], [u + 12 * s, y - 60 * s], [u + 26 * s, y]); k.dome(p.ink, u, y + 2, 66 * s, 15 * s); k.disc(k.alpha(p.pale, 0.55), u, y + 3, 82 * s, 4); }
      } },
    ] },
    alaska: { name: 'Alaska', base: 240, scheme: 'analogous', scenes: [
      { name: 'Anchorage skyline', sun: [832, 70], draw(k) {
        const { p } = k;
        massif(k, p.far, [[0, 400], [110, 330], [190, 360], [310, 296], [390, 336], [490, 270], [560, 300], [650, 190], [710, 230], [800, 150], [870, 214], [960, 130], [1050, 210], [1140, 140], [1280, 220]], { base: 600, snow: 306, jag: 54 });
        k.land(p.mid, [[0, 500], [300, 470], [640, 500], [960, 460], [1280, 480]], true); k.pines(p.mid, 0, 1290, 510, 26, 50, 16);
        k.city(p.mid, -10, 1290, 530, 620); k.city(p.near, 180, 1150, 510, 610);
        k.building(p.a, 640, 330, 74); k.building(k.dark(p.a, 0.15), 718, 366, 74); k.rect(k.light(p.a, 0.4), 640, 330, 74, 7); // the twin-slab oil company tower
        k.building(p.b, 850, 350, 84); k.building(k.dark(p.c, 0.2), 470, 400, 62); k.building(k.dark(p.c, 0.2), 540, 430, 56); k.building(k.dark(p.b, 0.35), 980, 420, 92); k.building(p.near, 330, 450, 90);
        k.land(p.near, [[0, 660], [400, 650], [800, 662], [1280, 640]], true); k.pines(k.dark(p.near, 0.35), -10, 1290, 682, 36, 70, 22); k.water(680);
        // A floatplane climbing over the city.
        const { c } = k; c.save(); c.translate(690, 118); c.rotate(-0.12); c.scale(1.05, 1.05);
        k.blob(p.a, [-92, 2], [-40, -14], [20, -20], [64, -10], [76, 4], [60, 18], [0, 20], [-92, 8], [-92, 2]); k.poly(p.b, [-96, 6], [-108, -34], [-84, -34], [-60, 0]); k.poly(k.dark(p.a, 0.55), [14, -20], [42, -20], [56, -8], [14, -6]); k.rect(p.b, -30, -32, 92, 9, 4); k.line(p.pale, 3, [10, -24], [-6, 14]); k.line(p.pale, 3, [-14, 18], [-20, 44]); k.line(p.pale, 3, [34, 16], [40, 44]); k.blob(p.pale, [-62, 44], [-20, 40], [50, 40], [76, 38], [58, 56], [0, 58], [-40, 54], [-62, 44]); k.disc(k.alpha(p.pale, 0.4), 80, 2, 4, 32); c.restore();
        k.land(p.ink, [[0, 726], [200, 716], [420, 748], [620, 784], [760, 800]], true); k.land(p.ink, [[880, 800], [1060, 764], [1280, 744]], true);
        deer(k, k.dark(p.near, 0.6), 240, 736, 0.9, true, p.a); k.pine(p.ink, 60, 740, 200); k.pine(p.ink, 1210, 760, 230); k.pine(p.ink, 1130, 772, 140);
      } },
      { name: 'Denali', sun: false, draw(k) {
        const { p, rnd } = k;
        if (k.lit) aurora(k, 560, 1290, 150, k.phase === 'night' ? 0.5 : 0.22); else { k.glow(p.glow, 588, 74, 200, 0.5); k.disc(k.mix(p.pale, p.glow, 0.5), 588, 74, 34); }
        massif(k, p.far, [[0, 440], [120, 380], [230, 410], [350, 330], [450, 360], [540, 300], [900, 330], [1010, 250], [1090, 300], [1180, 230], [1280, 290]], { base: 620, snow: 440, jag: 50 });
        // The mountain itself: two summits, white almost to its foot.
        massif(k, p.mid, [[230, 580], [340, 480], [430, 400], [496, 306], [530, 286], [578, 184], [620, 132], [654, 156], [700, 88], [736, 62], [776, 90], [826, 146], [860, 160], [920, 236], [1000, 330], [1090, 440], [1210, 580]], { base: 620, snow: 470, jag: 76, shade: 0.34 });
        for (const pts of [[[614, 190], [590, 320], [560, 420], [520, 500], [530, 410], [576, 310]], [[716, 150], [706, 300], [690, 410], [650, 510], [656, 400], [690, 290]]]) k.poly(k.alpha(p.ink, 0.22), ...pts);
        k.land(p.mid, [[0, 560], [260, 520], [560, 566], [860, 530], [1280, 550]], true); k.land(k.dark(p.c, 0.35), [[0, 610], [300, 580], [660, 616], [1000, 586], [1280, 600]], true);
        k.blob(k.mix(p.water, p.pale, 0.35), [300, 650], [560, 636], [820, 654], [1080, 640], [1130, 656], [860, 682], [560, 672], [340, 676], [300, 650]);
        k.land(k.dark(p.b, 0.35), [[0, 670], [340, 690], [700, 676], [1040, 690], [1280, 660]], true); for (let i = 0; i < 90; i++) k.dome([k.dark(p.a, 0.3), k.dark(p.b, 0.15), k.dark(p.c, 0.3)][i % 3], rnd(0, 1280), rnd(690, 770), rnd(14, 34), rnd(7, 15));
        k.land(p.ink, [[0, 770], [300, 752], [640, 772], [1000, 750], [1280, 764]], true);
        k.pines(p.ink, -10, 200, 776, 110, 230, 44); k.pines(p.ink, 1110, 1290, 770, 110, 240, 44); deer(k, p.ink, 420, 764, 1.05, false, p.pale); deer(k, p.ink, 850, 760, 0.8, false, p.pale);
      } },
      { name: 'Glacier Bay', sun: [590, 80], draw(k) {
        const { p, rnd } = k, ice = k.mix(p.pale, p.a, 0.12);
        massif(k, p.far, [[0, 390], [120, 330], [220, 356], [360, 300], [450, 320], [560, 220], [640, 130], [690, 170], [770, 84], [850, 170], [930, 130], [1030, 230], [1140, 180], [1280, 260]], { base: 600, snow: 300, jag: 70 });
        // The glacier winds down to the sea, striped by the rock it carries, and ends in a broken cliff.
        k.poly(p.mid, [0, 430], [130, 400], [260, 396], [400, 330], [480, 324], [600, 344], [540, 400], [430, 440], [360, 520], [350, 604], [0, 604]); k.poly(k.alpha(p.ink, 0.25), [480, 324], [600, 344], [540, 400], [430, 440], [360, 520], [350, 604], [270, 604], [420, 410]);
        k.poly(p.mid, [830, 320], [920, 250], [1010, 300], [1120, 260], [1280, 330], [1280, 604], [1046, 604], [1036, 520], [1000, 440], [900, 396]); k.poly(k.alpha(p.ink, 0.25), [920, 250], [1010, 300], [1080, 604], [1046, 604], [1036, 520], [1000, 440], [940, 400]);
        const at = (y, o) => { const u = (y - 206) / 304; return [715 + 100 * Math.cos(u * 4.4) * (1 - u * 0.7) + o * (12 + 300 * u ** 2.3), y]; }, side = o => Array.from({ length: 20 }, (_, n) => at(206 + n * 16, o));
        form(k, ice, [...side(-1), ...side(1).reverse()], () => { for (const [o, w] of [[-0.6, 5], [-0.25, 7], [0.2, 5]]) k.line(k.alpha(p.c, 0.5), w, ...side(o)); k.poly(k.alpha(p.c, 0.28), ...side(0.5), ...side(1.1).reverse()); for (let n = 0; n < 34; n++) { const [x, y] = at(rnd(380, 480), rnd(-0.9, 0.9)); k.line(k.alpha(p.c, 0.35), 2.5, [x - 14, y], [x, y + 4], [x + 16, y]); } });
        for (let x = 352; x < 1050;) { const w = rnd(14, 34), y = 486 + rnd(-22, 16); k.rect([ice, k.mix(ice, p.a, 0.35), k.mix(ice, p.c, 0.35), p.pale][Math.floor(rnd(0, 4))], x, y, w + 1, 610 - y); k.rect(k.alpha(p.c, 0.45), x + w - 4, y + 8, 4, 602 - y); x += w; }
        for (const pts of [[[0, 500], [170, 470], [300, 492], [390, 540], [440, 604], [0, 604]], [[1280, 460], [1160, 446], [1060, 490], [1000, 540], [960, 604], [1280, 604]]]) { k.poly(p.near, ...pts); k.line(k.light(p.near, 0.2), 5, ...pts.slice(0, 5)); }
        k.water(600, k.mix(p.water, p.sky[2], 0.25)); k.disc(k.alpha(p.pale, 0.35), 700, 604, 370, 7);
        for (const [x, y, s] of [[140, 660, 60], [1140, 650, 70], [980, 716, 46], [560, 640, 30], [330, 624, 26]]) { k.poly(p.pale, [x - s, y], [x - s * 0.7, y - s * 0.5], [x - s * 0.1, y - s * 0.8], [x + s * 0.4, y - s * 0.4], [x + s, y]); k.poly(k.mix(p.pale, p.c, 0.45), [x - s * 0.1, y - s * 0.8], [x + s * 0.4, y - s * 0.4], [x + s, y], [x + s * 0.1, y]); k.disc(k.alpha(p.pale, 0.3), x, y + 4, s * 1.2, 5); }
        // A humpback's tail going under.
        const x = 700, y = 742, t = k.dark(p.near, 0.7); for (const s of [-1, 1]) k.blob(t, [x, y - 78], [x + s * 30, y - 112], [x + s * 84, y - 130], [x + s * 132, y - 112], [x + s * 92, y - 100], [x + s * 60, y - 74], [x + s * 18, y - 56], [x, y - 60], [x, y - 78]); k.poly(t, [x - 14, y - 84], [x + 14, y - 84], [x + 22, y - 40], [x + 46, y], [x - 46, y], [x - 22, y - 40]); for (const s of [-1, 1]) k.line(k.alpha(p.pale, 0.7), 5, [x + s * 40, y - 104], [x + s * 88, y - 116]); k.disc(k.alpha(p.pale, 0.6), x, y + 2, 96, 7); for (let i = 0; i < 12; i++) k.disc(k.alpha(p.pale, 0.7), x + rnd(-70, 70), y - rnd(2, 26), rnd(2, 6));
      } },
    ] },
    hawaii: { name: 'Hawaii', base: 345, scheme: 'square', scenes: [
      { name: 'Honolulu skyline', sun: [590, 92], draw(k) {
        const { p, rnd } = k;
        // Diamond Head: a long crater wall that rises to one point above the sea.
        form(k, k.mix(p.far, p.b, 0.4), [[380, 600], [440, 430], [500, 372], [560, 334], [620, 292], [680, 250], [728, 200], [772, 162], [814, 148], [850, 158], [884, 192], [934, 236], [1000, 272], [1070, 316], [1134, 380], [1190, 470], [1230, 560], [1250, 600]], () => { for (let i = 0; i < 15; i++) { const x = 440 + i * 50, y = 330 + Math.abs(i - 7) * 14; k.poly(k.alpha(p.ink, 0.17), [x, y - 90 + (i % 3) * 20], [x + 20, y + 40], [x + 34, 600], [x - 30, 600], [x - 8, y + 60]); } k.poly(k.alpha(p.ink, 0.25), [826, 140], [840, 260], [812, 400], [870, 600], [1260, 600], [1260, 140]); k.curve(k.alpha(p.pale, 0.45), 6, [444, 434], [500, 376], [560, 338], [620, 296], [680, 254], [728, 204], [772, 166], [814, 152]); });
        k.rect(k.mix(p.water, p.c, 0.25), 0, 598, 1280, 50);
        k.city(p.mid, -10, 760, 420, 540, { base: 610 });
        for (const [x, top, w, t] of [[40, 400, 90, 0], [170, 350, 64, 1], [262, 410, 96, 2], [390, 360, 60, 0], [470, 400, 88, 1], [580, 376, 54, 0], [650, 430, 80, 2], [748, 476, 60, 1], [826, 516, 70, 0]]) { const color = [p.pale, k.mix(p.a, p.pale, 0.25), k.dark(p.c, 0.05)][t]; k.building(color, x, top, w, 620, 0.4); for (let y = top + 14; y < 610; y += 15) k.rect(k.alpha(p.ink, 0.2), x, y, w, 5); }
        for (let x = 0; x < 960; x += rnd(26, 44)) k.palm(k.dark(p.c, 0.3), x, 632, rnd(56, 92), rnd(-0.12, 0.14));
        k.water(640, k.mix(p.water, p.c, 0.25)); k.poly(k.mix(p.pale, p.b, 0.25), [0, 616], [980, 612], [1060, 628], [700, 650], [300, 676], [0, 700]); k.curve(k.alpha(p.pale, 0.9), 6, [0, 706], [300, 682], [700, 656], [1070, 630]);
        for (let x = 60; x < 640; x += 82) { k.poly([p.a, p.b, p.c][x % 3], [x - 24, 654 - x * 0.03], [x, 632 - x * 0.03], [x + 24, 654 - x * 0.03]); k.rect(p.ink, x - 1, 650 - x * 0.03, 2, 18); }
        // An outrigger canoe with a sail.
        k.poly(p.a, [905, 560], [990, 700], [905, 700]); k.poly(k.light(p.a, 0.5), [905, 610], [958, 700], [905, 700]); k.line(p.ink, 5, [903, 552], [903, 724]); k.blob(p.ink, [810, 712], [850, 732], [920, 736], [1000, 728], [1030, 704], [990, 746], [920, 752], [840, 748], [810, 712]);
        k.land(p.ink, [[0, 770], [160, 756], [340, 800]], true); k.palm(k.dark(p.c, 0.15), 70, 790, 400, 0.16); k.palm(k.dark(p.c, 0.15), 1250, 830, 420, -0.18);
      } },
      { name: 'Kilauea volcano', sun: false, draw(k) {
        const { p, rnd } = k, hot = p.a, x = 690;
        k.land(p.far, [[0, 420], [260, 370], [620, 330], [960, 350], [1280, 400]], true);
        k.glow(p.a, x, 270, 330, k.lit ? 0.6 : 0.4); for (let i = 0; i < 20; i++) k.disc(k.alpha(p.pale, 0.08), 780 + i * 26 + rnd(-20, 20), 200 - i * 7 + rnd(-20, 20), 50 + i * 5, 30 + i * 3); // steam drifting off
        // The fountain: arcs of lava from the vent.
        for (let i = 0; i < 46; i++) { const s = rnd(-1, 1), h = (1 - s * s * 0.72) * rnd(170, 290), w = s * rnd(50, 105); k.curve(i % 4 ? [hot, p.b, p.glow][i % 3] : p.pale, rnd(4, 9), [x + s * 12, 356], [x + w * 0.45, 356 - h * 1.15], [x + w * 0.8, 356 - h * 0.8], [x + w * 1.15, 356 - h * rnd(0.1, 0.45)]); }
        for (let i = 0; i < 40; i++) k.disc([hot, p.glow, p.b][i % 3], x + rnd(-150, 150), rnd(90, 330), rnd(2, 6));
        const cone = k.dark(p.near, 0.35); form(k, cone, [[250, 640], [420, 520], [540, 440], [620, 366], [650, 336], [676, 352], [708, 352], [736, 334], [770, 372], [850, 446], [980, 530], [1160, 640]], () => { k.poly(k.alpha(p.ink, 0.5), [736, 334], [740, 460], [800, 640], [1170, 640]); k.poly(k.alpha(p.a, 0.22), [620, 366], [650, 336], [670, 352], [600, 470], [480, 560], [420, 530]); });
        const flow = (w, color) => { k.curve(color, w, [692, 346], [684, 410], [720, 470], [664, 540], [700, 610], [640, 690]); k.curve(color, w * 0.7, [700, 500], [780, 560], [830, 600], [900, 690]); k.curve(color, w * 0.6, [668, 540], [560, 590], [520, 640], [440, 700]); };
        k.land(k.dark(p.near, 0.55), [[0, 600], [240, 596], [520, 620], [820, 612], [1280, 580]], true); flow(32, k.dark(p.b, 0.15)); flow(20, hot); flow(8, p.glow);
        k.water(724); const shelf = [[0, 660], [200, 676], [380, 694], [520, 706], [660, 696], [820, 706], [940, 700], [1100, 684], [1280, 650]];
        form(k, p.ink, [...shelf, [1280, 740], [1080, 736], [900, 748], [700, 738], [480, 750], [240, 738], [0, 748]], () => { for (const [u, w] of [[440, 18], [640, 34], [660, 12], [900, 22]]) { k.rect(k.dark(p.b, 0.1), u - w / 2 - 4, 680, w + 8, 80); k.rect(hot, u - w / 2, 680, w, 80); k.rect(p.glow, u - w / 6, 680, w / 3, 80); } });
        for (const u of [440, 645, 900]) { k.glow(p.a, u, 744, 90, 0.6); for (let i = 0; i < 7; i++) k.disc(k.alpha(p.pale, 0.17), u + rnd(-50, 60), 742 - rnd(0, 34), rnd(22, 46), rnd(12, 24)); }
        for (const [u, h] of [[60, 200], [150, 140], [1200, 220]]) k.palm(k.dark(p.near, 0.4), u, 690, h, 0.1);
      } },
      { name: 'Na Pali Coast', sun: [590, 80], draw(k) {
        const { p, rnd } = k;
        // Fluted cliffs, one behind another, each a row of sharp green blades.
        const cliffs = (color, tops, base) => { const line = []; tops.forEach(([x, y], i) => { line.push([x, y]); const n = tops[i + 1]; if (n) line.push([x + (n[0] - x) * 0.55, Math.max(y, n[1]) + 44]); }); form(k, color, [[tops[0][0] - 60, base], ...line, [Math.max(1290, tops.at(-1)[0]), tops.at(-1)[1] + 40], [Math.max(1290, tops.at(-1)[0]), base]], () => { tops.forEach(([x, y], i) => { const w = ((tops[i + 1]?.[0] ?? x + 90) - x) * 0.6, h = base - y; k.poly(k.alpha(p.ink, 0.3), [x, y - 4], [x + w, y + 46], [x + w * 1.1, base], [x + w * 0.15, base], [x + w * 0.3, y + h * 0.55], [x - w * 0.05, y + h * 0.3]); k.poly(k.alpha(p.pale, 0.22), [x, y], [x - w * 0.1, y + h * 0.4], [x - w * 0.5, base], [x - w * 0.8, base], [x - w * 0.34, y + h * 0.4]); }); }); };
        cliffs(p.far, [[250, 420], [330, 380], [410, 340], [480, 330], [560, 270], [650, 236]], 600);
        cliffs(k.mix(p.far, p.c, 0.5), [[500, 420], [560, 300], [620, 196], [690, 96], [760, 150], [830, 120], [920, 190]], 600);
        k.poly(p.pale, [738, 250], [748, 250], [758, 430], [766, 596], [738, 596], [742, 430]); // a thin waterfall
        cliffs(k.dark(p.c, 0.12), [[800, 450], [870, 330], [950, 220], [1040, 130], [1130, 170], [1230, 90]], 640);
        k.water(586, k.mix(p.water, p.sky[2], 0.3)); cliffs(k.dark(p.c, 0.32), [[930, 520], [1000, 440], [1090, 350], [1190, 300]], 650);
        k.poly(k.mix(p.pale, p.b, 0.3), [540, 588], [720, 576], [880, 590], [900, 606], [700, 602]); k.curve(k.alpha(p.pale, 0.85), 6, [240, 590], [540, 594], [720, 606], [900, 612], [930, 652], [1280, 654]);
        // A catamaran under sail.
        k.poly(p.a, [470, 460], [470, 684], [350, 684]); k.poly(k.light(p.a, 0.45), [482, 490], [482, 684], [560, 684]); k.line(p.ink, 6, [476, 446], [476, 700]); for (const [y, w] of [[700, 250], [716, 226]]) k.poly(y === 700 ? p.pale : p.ink, [456 - w / 2, y - 8], [456 + w / 2, y - 12], [440 + w / 2, y + 10], [470 - w / 2, y + 10]); k.disc(k.alpha(p.pale, 0.5), 456, 730, 150, 6);
        for (const [x, y, s] of [[720, 700, 1], [800, 728, 0.8]]) { k.blob(p.ink, [x - 46 * s, y + 6], [x - 20 * s, y - 24 * s], [x + 20 * s, y - 26 * s], [x + 52 * s, y + 6], [x + 14 * s, y - 8 * s], [x - 46 * s, y + 6]); k.poly(p.ink, [x - 6 * s, y - 22 * s], [x - 14 * s, y - 42 * s], [x + 12 * s, y - 24 * s]); k.disc(k.alpha(p.pale, 0.55), x, y + 7, 62 * s, 4); }
        k.land(p.ink, [[0, 716], [90, 730], [200, 776], [260, 800]], true); k.palm(k.dark(p.c, 0.35), 60, 750, 330, 0.18);
        birds(k, p.pale, [600, 170, 15], [846, 70, 13]);
      } },
    ] },
  });
}
