// Brick Breaker. Works in its own units (1000 wide), scaled to whatever size the canvas is.
const game = (() => {
  const canvas = document.querySelector('#board'), ctx = canvas.getContext('2d');
  const COLORS = ['#F5C4B3', '#FAC775', '#9FE1CB', '#85B7EB', '#AFA9EC'];
  const W = 1000, COLS = 10, GAP = 8, TOP = 24, BRICK_H = 30, R = 10, PADDLE_H = 16;
  const BRICK_W = (W - GAP * (COLS + 1)) / COLS;
  // Each level is a shape: true where column c of row r has a brick.
  const LEVELS = [
    () => true,
    (r, c) => (r + c) % 2 === 0,
    (r, c) => Math.abs(c - 4.5) < r + 1,
    (r, c) => c % 3 !== 2,
    (r, c) => r % 2 === 0 || c === 0 || c === 9,
  ];
  let H = 500, bricks, balls, drops, paddle, score, lives, level, wideUntil, state = 'ready', frame = 0, last = 0;

  // Paddle width, ball speed, speed gained each level, lives and how often bricks drop a bonus: Easy, Medium, Hard.
  const SKILL = [[290, 330, 20, 6, 0.25], [210, 430, 32, 4, 0.16], [160, 520, 45, 3, 0.12]];
  const skill = n => SKILL[arcade.level][n];
  const paddleW = () => (performance.now() < wideUntil ? skill(0) + 80 : skill(0));
  const speed = () => skill(1) + level * skill(2);

  function hud(message) {
    stats({ Score: score, Level: level + 1, Lives: '●'.repeat(lives) || '–', Best: arcade.best(score) });
    document.querySelector('#message').textContent = message || '';
  }
  function serve() {
    balls = [{ x: paddle, y: H - 60, vx: 0, vy: 0 }];
    drops = [];
    wideUntil = 0;
    state = 'ready';
  }
  function build() {
    bricks = [];
    for (let r = 0; r < COLORS.length; r++) {
      for (let c = 0; c < COLS; c++) {
        if (LEVELS[level % LEVELS.length](r, c)) {
          bricks.push({ x: GAP + c * (BRICK_W + GAP), y: TOP + r * (BRICK_H + GAP), color: COLORS[r], points: (COLORS.length - r) * 10 });
        }
      }
    }
  }
  function reset() {
    score = 0; lives = skill(3); level = 0; paddle = W / 2;
    build(); serve();
    arcade.fresh();
    hud('Tap to start');
  }
  function launch() {
    const angle = (Math.random() - 0.5) * 0.8;
    Object.assign(balls[0], { vx: Math.sin(angle) * speed(), vy: -Math.cos(angle) * speed() });
    state = 'playing';
    hud();
  }

  function moveBall(b, dt) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); }
    if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx); }
    if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy); }
    const top = H - 40, half = paddleW() / 2;
    if (b.vy > 0 && b.y > top - R && b.y < top + PADDLE_H && Math.abs(b.x - paddle) < half + R) {
      // Where it lands on the paddle sets the angle, so you can aim.
      const angle = Math.max(-1, Math.min(1, (b.x - paddle) / half)) * 1.05;
      b.vx = Math.sin(angle) * speed();
      b.vy = -Math.cos(angle) * speed();
      b.y = top - R;
    }
    const i = bricks.findIndex(k => b.x > k.x - R && b.x < k.x + BRICK_W + R && b.y > k.y - R && b.y < k.y + BRICK_H + R);
    if (i < 0) return;
    const [k] = bricks.splice(i, 1);
    const dx = (b.x - k.x - BRICK_W / 2) / (BRICK_W / 2 + R), dy = (b.y - k.y - BRICK_H / 2) / (BRICK_H / 2 + R);
    if (Math.abs(dx) > Math.abs(dy)) b.vx = Math.abs(b.vx) * Math.sign(dx);
    else b.vy = Math.abs(b.vy) * Math.sign(dy);
    score += k.points;
    if (Math.random() < skill(4)) drops.push({ x: k.x + BRICK_W / 2, y: k.y, kind: Math.random() < 0.5 ? 'W' : 'M' });
    hud();
  }

  function update(dt) {
    // Small steps, so a fast ball can't jump through a brick.
    const steps = Math.ceil(speed() * dt / R);
    for (let s = 0; s < steps; s++) balls.forEach(b => moveBall(b, dt / steps));
    balls = balls.filter(b => b.y < H + R);
    drops = drops.filter(d => {
      d.y += 190 * dt;
      if (d.y < H - 50 || d.y > H - 20 || Math.abs(d.x - paddle) > paddleW() / 2 + 16) return d.y < H;
      if (d.kind === 'W') wideUntil = performance.now() + 15000;
      else if (balls.length) {
        const { x, y } = balls[0];
        for (const a of [-0.5, 0.5]) balls.push({ x, y, vx: Math.sin(a) * speed(), vy: -Math.cos(a) * speed() });
      }
      return false;
    });
    if (!bricks.length) {
      level++; build(); serve();
      hud(`Level ${level + 1} – tap to start`);
    } else if (!balls.length) {
      lives--;
      if (lives) { serve(); hud('Tap to continue'); }
      else { state = 'over'; hud(); arcade.finish($('#message'), 'Game over – tap to play again'); }
    }
  }

  function round(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function draw() {
    ctx.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0);
    ctx.clearRect(0, 0, W, H);
    bricks.forEach(k => round(k.x, k.y, BRICK_W, BRICK_H, 7, k.color));
    round(paddle - paddleW() / 2, H - 40, paddleW(), PADDLE_H, 8, '#E6F1FB');
    balls.forEach(b => round(b.x - R, b.y - R, R * 2, R * 2, R, '#fff'));
    ctx.font = '500 20px Roboto, sans-serif';
    ctx.textAlign = 'center';
    drops.forEach(d => {
      round(d.x - 16, d.y - 16, 32, 32, 16, '#FAC775');
      ctx.fillStyle = '#412402';
      ctx.fillText(d.kind, d.x, d.y + 7);
    });
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state === 'playing') update(dt);
    if (state === 'ready') balls[0].x = paddle;
    draw();
    frame = requestAnimationFrame(loop);
  }

  const aim = e => {
    const box = canvas.getBoundingClientRect(), half = paddleW() / 2;
    paddle = Math.max(half, Math.min(W - half, (e.clientX - box.left) / box.width * W));
  };
  canvas.addEventListener('pointermove', aim);
  canvas.addEventListener('pointerdown', e => {
    aim(e);
    if (state === 'over') reset();
    else if (state === 'ready') launch();
    else if (state === 'paused') { state = 'playing'; hud(); }
  });

  return {
    reset,
    get playing() { return state === 'playing'; },
    get score() { return score || 0; },
    open() {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      H = W * canvas.height / canvas.width;
      if (!bricks) reset(); else { const kept = [...$('#message').childNodes]; hud(); fill('#message', ...kept); }
      last = performance.now();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    },
    close() {
      cancelAnimationFrame(frame);
      if (state === 'playing') { state = 'paused'; hud('Paused – tap to carry on'); }
    },
  };
})();
