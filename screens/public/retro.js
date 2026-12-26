// Three games in the style of an old arcade cabinet: Sling Birds, Basketball and Baseball.
// They're drawn 320 dots wide and shown bigger, so the dots stay square.
const retro = (() => {
  const W = 320, H = 144;
  const INK = '#101430', WHITE = '#FFF1E8', RED = '#FF4D5E', GOLD = '#FFCC44', GREEN = '#2FBF71', SKY = '#5BC0F8', BROWN = '#8A5A3C', ORANGE = '#FF9340', GREY = '#8D93AB', PINK = '#FFB8A8';
  // Letters are 3 dots wide and 5 tall: one digit for each row.
  const FONT = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247', 0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71111', 8: '75757', 9: '75717', '!': '22202', '+': '02720', '-': '00700', ':': '02020' };
  let c; // what's being drawn on
  const box = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function text(words, x, y, color = WHITE, size = 1) { // centred on x
    let left = Math.round(x - (words.length * 4 - 1) * size / 2);
    for (const l of words) {
      [...(FONT[l] ?? '')].forEach((row, j) => { for (let i = 0; i < 3; i++) if (row & (4 >> i)) box(left + i * size, y + j * size, size, size, color); });
      left += 4 * size;
    }
  }
  function sign(words, y, color = GOLD, size = 3) { text(words, W / 2 + 1, y + 1, INK, size); text(words, W / 2, y, color, size); }
  function disc(x, y, r, color) {
    for (let j = -Math.ceil(r); j <= r; j++) { const w = Math.sqrt(Math.max(0, r * r - j * j)); if (w >= .5) box(x - w, y + j, w * 2, 1, color); }
  }
  function line(x1, y1, x2, y2, color, size = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) box(x1 + (x2 - x1) * i / n - size / 2, y1 + (y2 - y1) * i / n - size / 2, size, size, color);
  }
  // Pictures are drawn once and kept, so a busy screen stays quick.
  const kept = new Map();
  function picture(key, w, h, paint) {
    if (!kept.has(key)) {
      const n = document.createElement('canvas'), was = c;
      n.width = w; n.height = h;
      c = n.getContext('2d');
      paint();
      c = was;
      kept.set(key, n);
    }
    return kept.get(key);
  }
  const COLORS = { k: INK, w: WHITE, r: RED, y: GOLD, g: GREEN, s: SKY, b: BROWN, o: ORANGE, e: GREY, p: PINK, d: '#4A4F6A' };
  const sprite = (key, rows, x, y) => c.drawImage(picture(key, rows[0].length, rows.length, () => rows.forEach((row, j) => [...row].forEach((l, i) => { if (COLORS[l]) box(i, j, 1, 1, COLORS[l]); }))), Math.round(x), Math.round(y));

  // Runs a game: make(level) returns { step(seconds), draw(), hud(), down/move/up(x, y), score, over }.
  function cabinet(make, hint) {
    let g, state = 'new', canvas, note, frame, last, spare, shown;
    function reset() { g = make(arcade.level); state = 'ready'; arcade.fresh(); }
    function hud() { const now = g.hud(), key = JSON.stringify(now); if (key !== shown) { shown = key; stats({ ...now, Best: arcade.best(g.score) }); } }
    function paint() { c = canvas.getContext('2d'); g.draw(); hud(); }
    function loop(t) {
      if (state !== 'playing') return;
      frame = requestAnimationFrame(loop);
      spare = Math.min(.1, spare + (t - last) / 1000);
      last = t;
      while (spare >= 1 / 60 && !g.over) { g.step(1 / 60); spare -= 1 / 60; }
      paint();
      if (g.over) { state = 'over'; arcade.finish(note, `${g.over} – tap to play again`); }
    }
    return {
      reset,
      get playing() { return state === 'playing'; },
      get score() { return g?.score ?? 0; },
      start(host) {
        if (state === 'new' || state === 'over') reset();
        canvas = el('canvas', 'field retro');
        note = el('div', 'message');
        host.replaceChildren(canvas, note);
        canvas.width = W; canvas.height = H;
        canvas.style.width = `${Math.floor(Math.min(host.clientWidth, host.clientHeight * W / H))}px`;
        shown = '';
        paint();
        note.textContent = state === 'paused' ? 'Paused – tap to carry on' : hint;
        const at = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
        let held = false;
        note.onpointerdown = e => { if (state === 'playing') { held = true; note.setPointerCapture?.(e.pointerId); g.down?.(...at(e)); } };
        note.onpointermove = e => { if (held && state === 'playing') g.move?.(...at(e)); };
        note.onpointerup = e => { if (held && state === 'playing') g.up?.(...at(e)); held = false; };
        note.onpointercancel = () => { held = false; g.cancel?.(); };
        note.onclick = () => {
          if (state === 'playing') return;
          if (state === 'over') reset();
          state = 'playing';
          note.replaceChildren();
          last = performance.now();
          spare = 0;
          frame = requestAnimationFrame(loop);
        };
      },
      stop() { cancelAnimationFrame(frame); if (state === 'playing') { state = 'paused'; g.cancel?.(); } },
    };
  }

  // ---- Sling Birds: knock the raccoons off their towers.
  const FLOOR = 126, SLING = [46, 98], PULL = 34, G = 170, POWER = 7.4;
  const BIRD = ['...kkk....', '..krrrk...', '.krrrrrkk.', 'krrwwrwwk.', 'krrwkrkwk.', 'krrrrryyyk', 'krrwwwryk.', '.krwwwrk..', '..kkkkk...'];
  const RACCOON = ['kk.....kk.', 'kekkkkkek.', 'keeeeeeek.', 'kddwedwdk.', 'kdkwekwdk.', 'keewwweek.', '.keekeek..', 'keeeeeeek.', 'keewwweek.', '.kk...kk..'];
  const STUFF = { w: { hp: 60, weight: 1, color: '#C98B4E', edge: '#7E4E2A' }, i: { hp: 24, weight: .7, color: '#A8E4FF', edge: '#5B9FCB' }, s: { hp: 190, weight: 2.4, color: '#9AA0B8', edge: '#5D627C' }, r: { hp: 28, weight: .8 } };
  // Each piece: what it's made of, its left side, how far it sits above the ground, its width and its height. Raccoons ("r") need only the first three.
  const post = (m, x, up, h = 24) => [m, x, up, 5, h], beam = (m, x, up, w) => [m, x, up, w, 5];
  const TOWERS = [
    [post('w', 190, 0), post('w', 220, 0), beam('w', 186, 24, 43), ['r', 203, 0], ['r', 203, 29]],
    [post('i', 180, 0, 30), post('i', 210, 0, 30), beam('w', 176, 30, 43), ['r', 192, 35], ['s', 245, 0, 14, 14], ['r', 247, 14]],
    [post('w', 185, 0), post('w', 215, 0), post('w', 245, 0), beam('w', 183, 24, 36), beam('w', 219, 24, 33), post('i', 200, 29, 20), post('i', 230, 29, 20), beam('i', 196, 49, 43), ['r', 197, 0], ['r', 227, 0], ['r', 212, 29]],
    [['s', 170, 0, 12, 26], ['r', 171, 26], post('w', 215, 0, 34), post('w', 243, 0, 34), beam('s', 211, 34, 41), ['r', 226, 0], ['r', 226, 39]],
    [post('s', 200, 0), post('s', 236, 0), beam('w', 196, 24, 49), post('w', 206, 29, 20), post('w', 230, 29, 20), beam('w', 202, 49, 37), ['r', 215, 0], ['r', 216, 29], ['r', 216, 54]],
    [['i', 165, 0, 10, 40], ['i', 180, 0, 10, 40], beam('i', 163, 40, 30), ['r', 173, 45], post('w', 230, 0, 18), post('w', 262, 0, 18), beam('w', 226, 18, 45), ['r', 244, 0], ['r', 244, 23]],
    [['s', 185, 0, 16, 16], ['s', 185, 16, 16, 16], ['r', 188, 32], ['w', 225, 0, 12, 12], ['w', 225, 12, 12, 12], ['r', 226, 24], ['i', 260, 0, 12, 20], ['r', 261, 20], ['r', 208, 0]],
    [post('s', 180, 0, 30), post('w', 208, 0, 30), post('w', 236, 0, 30), post('s', 264, 0, 30), beam('w', 178, 30, 34), beam('w', 212, 30, 24), beam('w', 236, 30, 35), post('i', 206, 35, 18), post('i', 238, 35, 18), beam('w', 202, 53, 45), ['r', 192, 0], ['r', 220, 0], ['r', 248, 0], ['r', 220, 35]],
  ];
  function slingBirds(level) {
    const g = { score: 0, over: '' };
    let stage = 0, tries = [5, 3, 2][level], left, things, bits, bird, pull, wait, began, clear, sayFor = 0, saying = '';
    function build() {
      things = TOWERS[stage % TOWERS.length].map(([m, x, up, w = 10, h = 10]) => ({ m, x, y: FLOOR - up - h, w, h, vx: 0, vy: 0, hp: STUFF[m].hp, weight: STUFF[m].weight }));
      left = [5, 4, 3][level];
      bird = pull = null; bits = []; wait = clear = 0; began = g.score;
    }
    const alive = () => things.filter(t => t.m === 'r').length;
    function hurt(t, n) {
      if (n <= 0 || t.hp <= 0) return;
      t.hp -= n;
      if (t.hp > 0) return;
      g.score += t.m === 'r' ? 500 : 50;
      const color = t.m === 'r' ? GREY : STUFF[t.m].color;
      for (let i = 0; i < 7; i++) bits.push({ x: t.x + Math.random() * t.w, y: t.y + Math.random() * t.h, vx: Math.random() * 90 - 45, vy: -Math.random() * 80, life: .7, color });
    }
    const over = (a, b) => a.x < b.x + b.w - .01 && a.x + a.w > b.x + .01 && a.y < b.y + b.h - .01 && a.y + a.h > b.y + .01;
    function move(dt) {
      things.sort((a, b) => b.y + b.h - a.y - a.h); // from the ground up, so stacks stay still
      for (const t of things) {
        t.vy += G * dt;
        t.x += t.vx * dt;
        for (const o of things) if (o !== t && over(t, o)) {
          const hit = Math.abs(t.vx - o.vx), shared = (t.vx * t.weight + o.vx * o.weight) / (t.weight + o.weight);
          t.x = t.x + t.w / 2 < o.x + o.w / 2 ? o.x - t.w : o.x + o.w;
          t.vx = shared * .9; o.vx = shared;
          hurt(t, (hit - 25) * .5); hurt(o, (hit - 25) * .5);
        }
        const was = t.y;
        t.y += t.vy * dt;
        let from = Infinity, to = -Infinity, held = null;
        for (const o of things.filter(o => o !== t && over(t, o))) { // all of them first: a beam rests on every post under it
          if (was + t.h / 2 > o.y + o.h / 2) { t.y = o.y + o.h; t.vy = Math.max(0, o.vy); continue; }
          const hit = t.vy - o.vy;
          hurt(t, (hit - 45) * .5); hurt(o, (hit - 45) * .4 * t.weight);
          t.y = Math.min(t.y, o.y - t.h);
          from = Math.min(from, o.x); to = Math.max(to, o.x + o.w); held = o;
        }
        if (t.y + t.h >= FLOOR) { hurt(t, (t.vy - 45) * .6); t.y = FLOOR - t.h; t.vy = 0; t.vx *= .9; }
        else if (held) {
          t.vy = 0;
          t.vx += (held.vx - t.vx) * .15;
          const middle = t.x + t.w / 2; // not enough underneath: it slides off
          if (middle < from) t.vx -= 90 * dt; else if (middle > to) t.vx += 90 * dt; else if (Math.abs(t.vx) < 1) t.vx = 0;
        }
      }
      things = things.filter(t => t.hp > 0 && t.x < W + 40 && t.x > -40);
    }
    function fly(dt) {
      bird.vy += G * dt;
      bird.x += bird.vx * dt;
      bird.y += bird.vy * dt;
      bird.age += dt;
      for (const t of things) {
        const nx = Math.max(t.x, Math.min(bird.x, t.x + t.w)), ny = Math.max(t.y, Math.min(bird.y, t.y + t.h)), dx = bird.x - nx, dy = bird.y - ny, d = Math.hypot(dx, dy);
        if (d >= 5) continue;
        bird.touched = true;
        const speed = Math.hypot(bird.vx, bird.vy), side = d ? Math.abs(dx) > Math.abs(dy) : Math.abs(bird.vx) > Math.abs(bird.vy);
        hurt(t, (speed - 20) * .75);
        if (t.hp <= 0) { bird.vx *= .72; bird.vy *= .72; continue; }
        const push = 1.3 / (1 + t.weight);
        if (side) { t.vx += bird.vx * push; bird.vx *= -.25; bird.x = nx + (dx > 0 || (!dx && bird.x > t.x + t.w / 2) ? 5 : -5); }
        else { t.vy += Math.max(0, bird.vy) * push * .3; t.vx += bird.vx * .25; bird.vy *= -.3; bird.vx *= .85; bird.y = ny + (dy > 0 ? 5 : -5); }
      }
      if (bird.y > FLOOR - 5) { bird.y = FLOOR - 5; bird.vy *= -.35; bird.vx *= .8; bird.touched = true; }
      bird.slow = Math.hypot(bird.vx, bird.vy) < 14 ? bird.slow + dt : 0;
      if (bird.slow > .5 || bird.x > W + 10 || bird.x < -10 || bird.age > 7) { bird = null; wait = .6; }
    }
    const speed = () => { const n = Math.hypot(...pull), k = Math.min(1, PULL / (n || 1)); return [pull[0] * k, pull[1] * k]; };
    build();
    return Object.assign(g, {
      hud: () => ({ Score: g.score, Level: stage + 1, Tries: '●'.repeat(tries) || '–' }),
      step(dt) {
        for (let i = 0; i < 2; i++) { move(dt / 2); if (bird) fly(dt / 2); }
        bits = bits.filter(b => { b.life -= dt; b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.life > 0; });
        sayFor -= dt;
        if (!alive()) {
          if (!clear) { g.score += left * 300; saying = left ? `CLEAR! +${left * 300}` : 'CLEAR!'; sayFor = 2; }
          if ((clear += dt) > 2) { stage++; build(); }
        } else if (!bird && !left) {
          wait -= dt;
          if (wait > 0 || (wait > -3 && things.some(t => Math.hypot(t.vx, t.vy) > 12))) return;
          if (--tries) { g.score = began; build(); saying = 'TRY AGAIN!'; sayFor = 1.5; } else g.over = 'Out of tries';
        } else wait -= dt;
      },
      down(x, y) {
        if (bird) { if (!bird.touched && !bird.dashed) { bird.dashed = true; bird.vx *= 1.5; bird.vy *= 1.5; } return; }
        if (left && !clear && wait <= 0) { pull = [0, 0]; pull.from = [x, y]; }
      },
      move(x, y) { if (pull) { pull[0] = x - pull.from[0]; pull[1] = y - pull.from[1]; } },
      up() {
        if (!pull) return;
        const [dx, dy] = speed();
        pull = null;
        if (Math.hypot(dx, dy) < 6) return;
        bird = { x: SLING[0] + dx, y: Math.min(FLOOR - 5, SLING[1] + dy), vx: -dx * POWER, vy: -dy * POWER, age: 0, slow: 0 };
        left--;
      },
      cancel() { pull = null; },
      draw() {
        c.drawImage(picture('yard', W, H, () => {
          box(0, 0, W, H, '#6CC6F2'); box(0, 50, W, 40, '#8ED6F5'); box(0, 82, W, 30, '#BFE8F2');
          for (const [x, y] of [[30, 18], [130, 30], [250, 14]]) { disc(x, y, 6, WHITE); disc(x + 9, y - 3, 8, WHITE); disc(x + 19, y, 6, WHITE); box(x - 4, y + 2, 28, 4, WHITE); }
          for (const [x, r] of [[20, 40], [110, 52], [210, 44], [300, 50]]) disc(x, 142, r, '#7CC47A');
          box(0, FLOOR, W, 4, '#4FAE4E'); box(0, FLOOR + 4, W, 20, '#8A5A3C');
          for (let x = 3; x < W; x += 13) box(x, FLOOR + 8 + x % 5, 3, 2, '#6E452C');
        }), 0, 0);
        const [sx, sy] = SLING, [dx, dy] = pull ? speed() : [0, 0], by = Math.min(FLOOR - 5, sy + dy);
        line(sx + 5, sy - 2, sx + 1, FLOOR, '#5E3A22', 3);
        if (pull) line(sx + 5, sy - 2, sx + dx, by, INK, 2);
        for (let i = 1; i < left + (bird ? 1 : 0); i++) sprite('bird', BIRD, sx - 10 - i * 11, FLOOR - 9);
        if (left && !bird) sprite('bird', BIRD, sx + dx - 5, by - 5);
        if (pull) line(sx - 5, sy - 2, sx + dx - 3, by, INK, 2);
        line(sx - 5, sy - 2, sx, FLOOR - 12, '#7E4E2A', 3);
        if (pull && Math.hypot(dx, dy) >= 6) for (let i = 1; i <= [16, 9, 5][level]; i++) { // where it will go
          const t = i * .075, y = by - dy * POWER * t + G * t * t / 2;
          if (y < FLOOR) box(sx + dx - dx * POWER * t - 1, y - 1, 2, 2, WHITE);
        }
        for (const t of things) {
          if (t.m === 'r') { sprite('raccoon', RACCOON, t.x, t.y); continue; }
          const { color, edge, hp } = STUFF[t.m];
          box(t.x, t.y, t.w, t.h, edge); box(t.x + 1, t.y + 1, t.w - 2, t.h - 2, color);
          if (t.hp < hp * .6) { box(t.x + t.w / 2, t.y + 1, 1, t.h - 2, edge); box(t.x + 1, t.y + t.h / 2, t.w - 2, 1, edge); }
        }
        if (bird) sprite('bird', BIRD, bird.x - 5, bird.y - 5);
        bits.forEach(b => box(b.x, b.y, 2, 2, b.color));
        if (sayFor > 0) sign(saying, 40);
      },
      check: () => ({ things, alive: alive(), stage, left, bird }),
      jump(n) { stage = n; build(); },
    });
  }

  // ---- Basketball: 45 seconds, flick the ball up at the hoop.
  function hoops(level) {
    const g = { score: 0, over: '' }, SPOT = [160, 122], RIM = 48, BEST = 58, ZONE = [99, 22, 14][level], CATCH = [12, 9, 7][level];
    let clock = 45, t = 0, balls = [], flick = null, ready = 0, streak = 0, pop = '', popFor = 0;
    const hoopX = () => 160 + Math.sin(t * [.8, 1, 1.4][level]) * (level ? [0, 45, 75][level] : clock < 20 ? 25 : 0);
    const fire = () => streak >= 3;
    function shoot(dx, up) {
      let tx = SPOT[0] + dx / up * (SPOT[1] - RIM);
      const long = Math.abs(up - BEST) <= ZONE || (!level && up > 14) ? 0 : up - BEST; // Easy only cares about the aim
      const h = hoopX();
      if (!level && Math.abs(tx - h) < 34) tx = h + (tx - h) * .35;
      balls.push({ tx, long, age: 0, x: SPOT[0], y: SPOT[1], r: 10 });
      ready = .55;
    }
    function land(b) {
      const off = b.tx - hoopX();
      if (!b.long && Math.abs(off) < CATCH) {
        const points = (clock < 15 ? 3 : 2) * (fire() ? 2 : 1);
        g.score += points;
        streak++;
        b.made = true;
        pop = streak === 3 ? 'ON FIRE!' : `${Math.abs(off) < 3 ? 'SWISH! ' : ''}+${points}`;
        popFor = .9;
      } else { streak = 0; b.vx = (Math.sign(off) || 1) * (30 + Math.random() * 40); b.vy = b.long < 0 ? 20 : -60; }
    }
    return Object.assign(g, {
      hud: () => ({ Points: g.score, Time: Math.ceil(clock), 'In a row': streak }),
      step(dt) {
        t += dt; clock = Math.max(0, clock - dt); ready -= dt; popFor -= dt;
        for (const b of balls) {
          b.age += dt;
          const k = b.age / .85;
          if (k < 1) {
            const end = RIM - (b.long > 0 ? 14 : b.long < 0 ? -16 : 3);
            b.x = SPOT[0] + (b.tx - SPOT[0]) * k;
            b.y = SPOT[1] + (end - SPOT[1]) * k - Math.sin(k * Math.PI) * 44;
            b.r = 10 - 4 * k;
          } else {
            if (!b.landed) { b.landed = true; land(b); }
            if (b.made) { b.x += (hoopX() - b.x) * .3; b.y += 75 * dt; } else { b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
          }
        }
        balls = balls.filter(b => b.y < 132 || !b.landed);
        if (!clock && !balls.some(b => !b.landed) && popFor <= 0) g.over = g.score ? `Time! ${g.score} points` : 'Time! Try a gentler flick';
      },
      down(x, y) { if (ready <= 0 && clock) flick = [x, y, x, y]; },
      move(x, y) { if (flick) { flick[2] = x; flick[3] = y; } },
      up() { if (flick) { const up = flick[1] - flick[3], dx = flick[2] - flick[0]; flick = null; if (up > 10) shoot(dx, up); } },
      cancel() { flick = null; },
      draw() {
        c.drawImage(picture('court', W, H, () => {
          box(0, 0, W, 100, '#2A2456');
          for (let y = 8; y < 92; y += 9) for (let x = (y % 2) * 5; x < W; x += 10) { disc(x + 4, y + 4, 3, ['#3D3478', '#4A3F8F', '#38306E'][(x * 7 + y * 3) % 3]); }
          box(0, 92, W, 8, '#D8475A'); box(0, 100, W, 44, '#D98F4A');
          for (let y = 106; y < H; y += 9) box(0, y, W, 1, '#B87235');
          for (let x = 8; x < W; x += 37) box(x, 100, 1, 44, '#B87235');
          disc(160, 146, 40, '#C67A3A'); disc(160, 146, 37, '#D98F4A');
        }), 0, 0);
        const h = hoopX(), ball = b => { disc(b.x, b.y, b.r, INK); disc(b.x, b.y, b.r - 1, fire() ? RED : ORANGE); box(b.x - b.r + 1, b.y, b.r * 2 - 2, 1, INK); box(b.x, b.y - b.r + 1, 1, b.r * 2 - 2, INK); if (fire()) disc(b.x, b.y + b.r, b.r / 2, GOLD); };
        box(h - 2, 20, 4, 80, '#4A4F6A');
        box(h - 26, 10, 52, 36, INK); box(h - 25, 11, 50, 34, WHITE); box(h - 9, 24, 18, 14, RED); box(h - 7, 26, 14, 12, WHITE);
        balls.filter(b => !b.made).forEach(ball);
        box(h - 12, RIM, 24, 1, '#B3273A');
        balls.filter(b => b.made).forEach(ball);
        box(h - 12, RIM + 1, 24, 2, RED);
        for (let i = 0; i < 4; i++) { line(h - 11 + i * 6, RIM + 3, h - 7 + i * 5, RIM + 15, WHITE); line(h - 5 + i * 5, RIM + 3, h - 9 + i * 5, RIM + 15, WHITE); }
        if (clock && ready <= 0) {
          ball({ x: SPOT[0], y: SPOT[1], r: 10 });
          if (flick) {
            const up = Math.max(0, flick[1] - flick[3]), dx = flick[2] - flick[0];
            if (up > 10) for (let i = 1; i < 6; i++) box(SPOT[0] + dx / up * i * 9, SPOT[1] - 10 - i * 9, 2, 2, WHITE);
          }
          if (level) { // how hard to flick
            box(296, 30, 10, 92, INK); box(297, 31, 8, 90, '#4A4F6A'); box(297, 121 - BEST - ZONE, 8, ZONE * 2, GREEN);
            if (flick) box(294, 121 - Math.min(89, Math.max(0, flick[1] - flick[3])), 14, 2, WHITE);
          }
        }
        if (clock < 15 && clock) text('3 POINTS EACH!', 60, 14, GOLD);
        if (popFor > 0) sign(pop, 66, GOLD, pop.length > 8 ? 2 : 3);
      },
      check: () => ({ hoopX: hoopX(), ready, clock }),
    });
  }

  // ---- Baseball: tap to swing. Three innings of three outs.
  function baseball(level) {
    const g = { score: 0, over: '' }, FROM = [160, 62], PLATE = [160, 112], EASE = [1.7, 1.25, 1][level], TOTAL = 9;
    let outs = 0, strikes = 0, bad = 0, bases = [false, false, false], pitch = null, swing = 0, hit = null, wait = 1, saying = '', color = GOLD, bits = [];
    const call = (words, tone = GOLD) => { saying = words; color = tone; wait = 1.3; };
    const fresh = () => { strikes = bad = 0; };
    function out(words) { outs++; fresh(); if (outs % 3 === 0) bases = [false, false, false]; call(outs < TOTAL && outs % 3 === 0 ? 'SIDE OUT!' : words, RED); }
    function strike(words) { if (++strikes === 3) out('STRIKE OUT!'); else call(words, WHITE); }
    function run(n) { // everyone moves n bases
      for (let i = 0; i < n; i++) { if (bases[2]) g.score++; bases = [i === 0, bases[0], bases[1]]; }
      if (n === 4) g.score++;
    }
    function walk() {
      if (bases[0] && bases[1] && bases[2]) g.score++;
      else if (bases[0] && bases[1]) bases[2] = true; else if (bases[0]) bases[1] = true;
      bases[0] = true;
      fresh();
      call('WALK!', GREEN);
    }
    function throwIt() {
      const kind = Math.random(), slow = [1.5, 1.05, .8][level] * (kind < .3 ? 1.3 : kind < .6 ? .88 : 1), wide = level && Math.random() < .28;
      pitch = { age: 0, time: slow, off: wide ? (Math.random() < .5 ? -1 : 1) * 17 : Math.random() * 12 - 6, bend: level && kind > .8 ? (Math.random() < .5 ? -1 : 1) * 14 : 0, wide };
      swing = 0; saying = '';
    }
    function judge() { // the swing is late when it comes after the ball
      const late = pitch.age - pitch.time, miss = Math.abs(late) / (.15 * EASE * (pitch.wide ? .5 : 1));
      if (miss > 1) return;
      const { x, y } = spot(1), luck = Math.random(), way = Math.sign(late || 1) * (30 + miss * 120);
      pitch = null;
      const fly = (kind, to, high) => { hit = { kind, age: 0, time: kind === 4 ? 1.7 : 1.2, from: [x, y], to, high }; };
      if (miss > .75) { fly('foul', [160 + way * 1.6, 40], 50); return; }
      const good = 1 - miss;
      if (good > .72 ? luck < .3 : good > .5 && luck < .06) return fly(4, [160 + way, 8], 34);
      if (luck < [.68, .56, .48][level] - miss * .2) { const n = Math.random(); return fly(n < .08 ? 3 : n < .35 ? 2 : 1, [160 + way * 1.1, 52], 22); }
      fly(luck < .9 ? 'fly' : 'ground', [160 + way * .7, 58], luck < .9 ? 50 : 0);
    }
    function settle() {
      const { kind, to } = hit;
      hit = null;
      if (kind === 'foul') { if (strikes < 2) strikes++; return call('FOUL', WHITE); }
      if (kind === 'fly' || kind === 'ground') return out(kind === 'fly' ? 'CAUGHT!' : 'OUT!');
      fresh();
      run(kind);
      call(['', 'SINGLE!', 'DOUBLE!', 'TRIPLE!', 'HOME RUN!'][kind], kind === 4 ? GOLD : GREEN);
      if (kind === 4) { wait = 2.2; for (let i = 0; i < 40; i++) { const a = Math.random() * 6.3, v = 20 + Math.random() * 60; bits.push({ x: to[0], y: to[1] + 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 + Math.random(), color: [RED, GOLD, SKY, WHITE][i % 4] }); } }
    }
    function spot(k) { const e = k * k; return { x: FROM[0] + (PLATE[0] + pitch.off - FROM[0]) * e + Math.sin(Math.min(1, k) * Math.PI) * pitch.bend, y: FROM[1] + (PLATE[1] - FROM[1]) * e, r: 1 + 4 * e }; }
    return Object.assign(g, {
      hud: () => ({ Runs: g.score, Inning: `${Math.min(3, Math.floor(outs / 3) + 1)}/3`, Outs: outs >= TOTAL ? 3 : outs % 3 }),
      step(dt) {
        if (swing) swing += dt;
        bits = bits.filter(b => { b.life -= dt; b.vy += 40 * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.life > 0; });
        if (hit) { if ((hit.age += dt) >= hit.time) settle(); return; }
        if (pitch) {
          pitch.age += dt;
          if (pitch.age > pitch.time + .15 * EASE) {
            const { wide } = pitch;
            pitch = null;
            if (swing) strike('MISS!'); else if (!wide) strike('STRIKE!'); else if (++bad === 4) walk(); else call('BALL', WHITE);
          }
          return;
        }
        if ((wait -= dt) > 0) return;
        if (outs >= TOTAL) g.over = `Game over. ${g.score} ${g.score === 1 ? 'run' : 'runs'}`; else throwIt();
      },
      down() { if (pitch && !swing) { swing = .001; judge(); } },
      draw() {
        c.drawImage(picture('park', W, H, () => {
          box(0, 0, W, 30, '#1C2350');
          for (let i = 0; i < 40; i++) box(i * 53 % W, i * 17 % 20, 1, 1, '#8D93AB');
          for (const x of [40, 280]) { box(x - 1, 6, 2, 24, GREY); box(x - 10, 2, 20, 7, WHITE); }
          box(0, 20, W, 14, '#3A3568');
          for (let x = 1; x < W; x += 4) box(x, 22 + x * 7 % 9, 2, 2, [RED, GOLD, SKY, PINK, WHITE][x * 3 % 5]);
          box(0, 34, W, 9, '#14603E'); box(0, 34, W, 1, GOLD);
          box(0, 43, W, 101, '#3E9E4F');
          for (let y = 43, h = 5; y < H; y += h * 2, h += 2) box(0, y, W, h, '#47AB58');
          for (let y = 52; y < H; y++) { const w = y < 72 ? (y - 50) * 4.2 : Math.max(0, 92 - (y - 72) * .3); box(160 - w, y, w * 2, 1, '#C98B4E'); } // infield
          for (let y = 60; y < 98; y++) { const w = y < 70 ? (y - 58) * 4 : Math.max(0, 48 - (y - 70) * 1.7); box(160 - w, y, w * 2, 1, '#47AB58'); }
          line(160, 126, 0, 60, WHITE); line(160, 126, 320, 60, WHITE);
          disc(160, 72, 9, '#C98B4E');
          box(151, 120, 18, 3, WHITE); box(154, 123, 12, 2, WHITE); box(157, 125, 6, 1, WHITE);
        }), 0, 0);
        [[92, 76], [160, 56], [228, 76]].forEach(([x, y]) => { box(x - 4, y, 8, 3, WHITE); });
        [[228, 76], [160, 56], [92, 76]].forEach(([x, y], i) => { if (bases[i]) { box(x - 3, y - 9, 6, 7, SKY); disc(x, y - 12, 3, PINK); box(x - 3, y - 15, 6, 2, SKY); box(x - 3, y - 2, 2, 4, WHITE); box(x + 1, y - 2, 2, 4, WHITE); } });
        const arm = pitch ? Math.min(1, pitch.age * 6) : 0; // the pitcher
        box(157, 60, 7, 8, RED); disc(160, 56, 3, PINK); box(157, 52, 7, 2, RED); box(157, 68, 2, 5, WHITE); box(162, 68, 2, 5, WHITE);
        line(157, 61, 153 + arm * 3, 56 + arm * 8, PINK, 2);
        const angle = swing ? -2.2 + Math.min(1, swing / .14) * 3.3 : -2 + Math.sin(performance.now() / 300) * .08, px = 134, py = 104; // the batter
        box(px - 7, py - 6, 13, 16, SKY); disc(px, py - 13, 6, PINK); box(px - 6, py - 20, 12, 5, SKY); box(px + 4, py - 16, 5, 2, SKY);
        box(px - 7, py + 10, 5, 14, WHITE); box(px + 1, py + 10, 5, 14, WHITE); box(px - 8, py + 23, 6, 3, INK); box(px + 1, py + 23, 6, 3, INK);
        const hx = px + 7, hy = py - 1; line(px + 3, py - 3, hx, hy, PINK, 3); line(hx, hy, hx + Math.cos(angle) * 25, hy + Math.sin(angle) * 14, GOLD, 3);
        if (pitch && pitch.age > .16) { const b = spot(pitch.age / pitch.time); disc(b.x, b.y, b.r + 1, INK); disc(b.x, b.y, b.r, WHITE); }
        if (hit) { const k = hit.age / hit.time, x = hit.from[0] + (hit.to[0] - hit.from[0]) * k, y = hit.from[1] + (hit.to[1] - hit.from[1]) * k - Math.sin(k * Math.PI) * hit.high; disc(x, y, 5 - 3.4 * k, INK); disc(x, y, 4 - 3 * k, WHITE); }
        bits.forEach(b => box(b.x, b.y, 2, 2, b.color));
        box(262, 104, 54, 36, INK); // the scoreboard
        [['B', bad, 3, GREEN], ['S', strikes, 2, GOLD], ['O', outs % 3, 2, RED]].forEach(([l, n, all, lamp], i) => { text(l, 269, 109 + i * 10); for (let j = 0; j < all; j++) disc(280 + j * 9, 111 + i * 10, 3, j < n ? lamp : '#33385A'); });
        if (saying && !pitch && !hit) sign(saying, 78, color, 3);
      },
      check: () => ({ pitch, hit, bases, outs, strikes, bad }),
    });
  }

  return {
    birds: cabinet(slingBirds, 'Drag back anywhere, then let go. Tap while flying to speed up'),
    hoops: cabinet(hoops, 'Flick the ball up at the hoop. You have 45 seconds'),
    batter: cabinet(baseball, 'Tap to swing when the ball reaches the plate'),
    make: { slingBirds, hoops, baseball }, stages: TOWERS.length,
  };
})();
