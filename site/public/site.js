// The place in the window. Everything on the page that shows a place listens to this.
//   view.now                      { id, scene, scheme, time }
//   view.set({ id: 'france' })    changes it. The page's colors follow.
//   view.draw(what)               a promise of { canvas, place, scheme, ui } for any place, without changing the page
//   addEventListener('view', e => e.detail)   { canvas (1280x800), place, scheme, ui, chosen, ...view.now } after each change and once at the start
const view = (() => {
  const now = { id: 'ontario', scene: 0, scheme: '', time: 'dusk' }, files = {};
  const load = file => (files[file] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = `art/${file}`; s.onload = ok; s.onerror = () => { delete files[file]; no(new Error('That picture didn’t load')); }; document.head.append(s); }));
  async function draw(what) {
    const it = { ...now, ...what }, place = PLACES[it.id], scheme = it.scheme || place.scheme, canvas = Object.assign(document.createElement('canvas'), { width: 1280, height: 800 });
    await load(place.file);
    art.draw(canvas.getContext('2d'), it.id, it.scene, scheme, it.time, 'sun');
    return { ...it, canvas, place, scheme, ui: art.palette(place.base, scheme, 'night').ui };
  }
  let turn = 0;
  async function show(chosen) {
    const mine = ++turn, d = await draw();
    if (mine !== turn) return; // something else was picked meanwhile
    if (chosen) {
      for (const [k, v] of Object.entries(d.ui)) document.documentElement.style.setProperty(`--${k}`, v);
      try { localStorage.colors = JSON.stringify(d.ui); localStorage.place = JSON.stringify(now); } catch (e) { /* not remembered */ }
    }
    dispatchEvent(new CustomEvent('view', { detail: { ...d, chosen } }));
  }
  try { const old = JSON.parse(localStorage.place || '{}'); if (Object.hasOwn(PLACES, old.id ?? '')) Object.assign(now, old); } catch (e) { /* starts fresh */ }
  addEventListener('DOMContentLoaded', () => show(false).catch(() => {}));
  return { now, draw, set(what) { Object.assign(now, what.id && what.id !== now.id ? { scene: 0, scheme: '' } : {}, what); return show(true); } };
})();
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

// The display in {{device}}: a live clock, and the chosen place behind it. Works for any number of them.
{
  const all = s => document.querySelectorAll(s);
  const put = (n, text) => { if (n.textContent !== text) n.textContent = text; };
  const tick = () => {
    const d = new Date(), time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]\.?M\.?/i, ''), date = d.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });
    all('[data-clock]').forEach(n => put(n, time));
    all('[data-date]').forEach(n => put(n, date));
    // The forecast starts today, whatever day that is.
    all('.device .days').forEach(row => [...row.children].forEach((n, i) => put(n.firstChild, new Date(d.getFullYear(), d.getMonth(), d.getDate() + i).toLocaleDateString('en', { weekday: 'short' }))));
  };
  tick(); setInterval(tick, 5000);

  let turn = 0;
  addEventListener('view', ({ detail: { canvas, place, chosen } }) => {
    const mine = ++turn, boards = [...all('[data-scene]')].map(c => c.getContext('2d'));
    const lay = (a, list = boards) => list.forEach(c => { c.globalAlpha = a; c.drawImage(canvas, 0, 0, c.canvas.width, c.canvas.height); });
    all('[data-place]').forEach(n => put(n, place.kind === 'pop' ? 'At home' : place.name));
    if (!chosen || still || document.hidden) return lay(1);
    // A short dissolve on the displays that can be seen. The others change at once.
    const seen = boards.filter(c => { const b = c.canvas.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; }), began = performance.now();
    lay(1, boards.filter(c => !seen.includes(c)));
    const step = t => { if (mine !== turn) return; const p = (t - began) / 380; lay(p < 1 ? 0.2 : 1, seen); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

// The opening. Each point is a lit window, colored from the app's own drawing of a place.
{
  const hero = document.querySelector('.hero');
  if (hero) {
    const canvas = hero.querySelector('.hero-lights'), frame = hero.querySelector('.hero-window'), caption = hero.querySelector('.hero-place'), hold = caption.querySelector('button');
    const TOUR = [['ontario', 0], ['newyork', 0], ['france', 1], ['netherlands', 0], ['greece', 0], ['unitedkingdom', 0], ['novascotia', 0], ['quebec', 1]];
    const STAY = 9, FLY = 2.6, FLOATS = 14; // seconds a place stays, seconds to fly to the next, numbers kept for each light
    const gl = still ? null : canvas.getContext('webgl', { antialias: false, alpha: true, powerPreference: 'low-power' });
    let box, cell, cells = [], street = [], lights = null, picture = null, quiet, ratio = 1, began = -99, clock = 0;
    const rand = Math.random, mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * t * (t * (t * 6 - 15) + 10);

    // Where a light can be: a grid filling the front card, and a few far-off buildings in the dark around it.
    function measure() {
      const h = hero.getBoundingClientRect(), f = frame.getBoundingClientRect(), n = hero.querySelector('h1').getBoundingClientRect(), s = hero.querySelector('.hero-say').getBoundingClientRect();
      ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(h.width * ratio); canvas.height = Math.round(h.height * ratio);
      box = { x: f.left - h.left, y: f.top - h.top, w: f.width, h: f.height, W: h.width, H: h.height };
      quiet = [n.left - h.left, n.top - h.top, n.right - h.left, s.bottom - h.top];
      cell = Math.max(3.7, Math.sqrt(box.w * box.h / 20000));
      const cols = Math.floor(box.w / cell), rows = Math.floor(box.h / cell), round = 22 / cell;
      cells = []; street = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const u = Math.max(round - Math.min(c, cols - 1 - c), 0), v = Math.max(round - Math.min(r, rows - 1 - r), 0); // how far into a rounded corner
        if (Math.hypot(u, v) <= round) cells.push({ x: box.x + (c + .5) * box.w / cols, y: box.y + (r + .5) * box.h / rows, c, r });
      }
      Object.assign(cells, { cols, rows });
      const words = [...hero.querySelectorAll('.hero-say, .hero-place, h1')].map(e => e.getBoundingClientRect()), built = [];
      for (let i = 0, blocks = box.W * box.H / 5500; i < blocks; i++) {
        const x = rand() * box.W, y = box.H * (.1 + .9 * Math.pow(rand(), .55)), wide = 3 + rand() * 5 | 0, high = 3 + rand() * 9 | 0, far = .45 + rand() * .55, right = x + wide * 9 * far + 8, roof = y - high * 12 * far - 8;
        if (built.some(b => x < b[1] && right > b[0] && roof < b[3] && y > b[2])) continue; // no building in front of another
        built.push([x, right, roof, y]);
        for (let k = 0; k < wide * high; k++) {
          const at = { x: x + k % wide * 9 * far, y: y - (k / wide | 0) * 12 * far, far };
          if (rand() < .36 && !(at.x > box.x - 24 && at.x < box.x + box.w + 24 && at.y > box.y - box.w * .18 && at.y < box.y + box.h + 24) && !words.some(b => at.x > b.left - h.left - 16 && at.x < b.right - h.left + 16 && at.y > b.top - h.top - 8 && at.y < b.bottom - h.top + 8)) street.push(at);
        }
      }
    }

    // One color and size for each place in the grid, read from the drawing. Dark parts of the drawing stay dark.
    function read(art) {
      const { cols, rows } = cells, fine = 3, c = Object.assign(document.createElement('canvas'), { width: cols * fine, height: rows * fine }), g = c.getContext('2d', { willReadFrequently: true });
      const scale = Math.max(box.w / 1280, box.h / 800), w = box.w / scale;
      g.imageSmoothingQuality = 'high'; g.drawImage(art, (1280 - w) / 2, 0, w, 800, 0, 0, c.width, Math.round(800 * scale / box.h * c.height));
      const px = g.getImageData(0, 0, c.width, c.height).data;
      const colors = new Float32Array(cells.length * 4);
      cells.forEach((at, n) => {
        let r = 0, g = 0, b = 0, top = -1, best = 0;
        for (let i = 0; i < fine * fine; i++) {
          const o = ((at.r * fine + (i / fine | 0)) * c.width + at.c * fine + i % fine) * 4, v = px[o] + px[o + 1] + px[o + 2];
          r += px[o]; g += px[o + 1]; b += px[o + 2]; if (v > top) { top = v; best = o; }
        }
        // Mostly the brightest spot, so a small lit window isn't lost in its dark wall.
        r = mix(r / 9, px[best], .6) / 255; g = mix(g / 9, px[best + 1], .6) / 255; b = mix(b / 9, px[best + 2], .6) / 255;
        const hi = Math.max(r, g, b), glow = Math.min(1, hi * 1.15 - Math.min(r, g, b) * .3), lift = Math.min(mix(2.3, 1.12, hi), 1 / (hi || 1));
        n *= 4; colors[n] = r * lift; colors[n + 1] = g * lift; colors[n + 2] = b * lift; colors[n + 3] = hi && .36 + .56 * glow;
      });
      return colors;
    }

    // Every light keeps [from x, y, to x, y, from color+size, to color+size, two random numbers].
    function aim(from) {
      const colors = read(picture), total = cells.length + street.length, order = cells.map((_, i) => i), old = lights, next = new Float32Array(total * FLOATS), now = Math.min(1, (clock - began) / FLY);
      // Lights trade places with others nearby, so a new picture gathers from the old one instead of just changing color.
      for (let i = 0; i < order.length; i++) { const j = i + Math.round((rand() - .5) * 60) * cells.cols + Math.round((rand() - .5) * 60); if (order[j] !== undefined) [order[i], order[j]] = [order[j], order[i]]; }
      const warm = [1, .79, .54];
      for (let i = 0; i < total; i++) {
        const o = i * FLOATS, inside = i < cells.length, at = inside ? cells[order[i]] : street[i - cells.length], from4 = inside ? order[i] * 4 : (rand() * cells.length | 0) * 4;
        next[o] = next[o + 2] = at.x; next[o + 1] = next[o + 3] = at.y; next[o + 12] = rand(); next[o + 13] = rand();
        const tinted = inside || (rand() < .4 && colors[from4 + 3] > .75); // some far windows take a color from the picture
        for (let k = 0; k < 3; k++) next[o + 4 + k] = next[o + 8 + k] = tinted ? colors[from4 + k] : warm[k];
        next[o + 7] = next[o + 11] = inside ? colors[from4 + 3] : .9 * at.far * (.6 + rand() * .4);
        if (!inside) continue;
        if (from === 'city') {
          const s = street.length && rand() < .3 ? street[rand() * street.length | 0] : null;
          next[o] = s ? s.x : rand() * box.W; next[o + 1] = s ? s.y : box.H * Math.sqrt(rand());
          for (let k = 0; k < 3; k++) next[o + 4 + k] = warm[k];
          next[o + 7] = rand() < .12 ? .6 : 0;
        } else if (from === 'here' && old) {
          // Leaves from wherever it is now, even halfway through a flight. The same sum as in the shader below.
          const e = ease(Math.min(1, Math.max(0, now * 1.8 - old[o + 12] * .8))), swing = Math.sin(e * Math.PI) * 46, turn = old[o + 13] * 6.283;
          next[o] = mix(old[o], old[o + 2], e) + Math.cos(turn) * swing; next[o + 1] = mix(old[o + 1], old[o + 3], e) + Math.sin(turn) * swing;
          for (let k = 4; k < 8; k++) next[o + k] = mix(old[o + k], old[o + k + 4], e);
          next[o + 12] = old[o + 12]; next[o + 13] = old[o + 13];
        }
      }
      lights = next;
    }
    const calm = (x, y) => { const dx = Math.max(quiet[0] - x, x - quiet[2], 0), dy = Math.max(quiet[1] - y, y - quiet[3], 0), t = Math.min(1, Math.hypot(dx, dy) / 70); return mix(.3, 1, t * t * (3 - 2 * t)); };

    // Without WebGL, or when less motion is asked for: the same picture, holding still.
    function paint() {
      const g = canvas.getContext('2d'); g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, box.W, box.H);
      for (let o = 0; o < lights.length; o += FLOATS) {
        const [x, y] = lights.subarray(o + 2, o + 4), s = lights[o + 11], h = s * cell, k = calm(x, y);
        g.fillStyle = `rgba(${[8, 9, 10].map(i => lights[o + i] * 255 | 0)},${k * (.5 + .5 * s)})`; g.fillRect(x - h * .38, y - h / 2, h * .76, h);
      }
    }

    let uniforms, buffer;
    function setup() {
      const program = gl.createProgram();
      for (const [type, text] of [[gl.VERTEX_SHADER, `
        attribute vec4 path; attribute vec4 was; attribute vec4 look; attribute vec2 luck;
        uniform vec2 size, hand; uniform vec4 quiet; uniform float ratio, cell, fly, time, push;
        varying vec4 tint; varying float tall;
        void main(){
          float e = clamp(fly * 1.8 - luck.x * .8, 0., 1.); e = e*e*e*(e*(e*6.-15.)+10.);
          float turn = luck.y * 6.283;
          vec2 p = mix(path.xy, path.zw, e) + vec2(cos(turn), sin(turn)) * sin(e * 3.14159) * 46.;
          p += vec2(sin(time * .5 + p.y * .021 + turn * .12), cos(time * .42 + p.x * .017)) * .9;
          vec2 away = p - hand; float d = length(away);
          float near = exp(-d * d / 4200.) * push;
          p += away / max(d, 1.) * near * (4. + 9. * luck.x);
          vec4 c = mix(was, look, e);
          vec2 gap = max(max(quiet.xy - p, p - quiet.zw), 0.);
          float k = mix(.3, 1., smoothstep(0., 70., length(gap)));
          float blink = .9 + .1 * sin(time * (.4 + luck.y) + turn * 9.);
          blink *= 1. - .75 * smoothstep(.994, 1., sin(time * .23 + luck.x * 40. + turn));
          tall = c.a * cell * ratio * (1. + near * .35);
          tint = vec4(c.rgb * (1. + near * .3), k * blink * (.5 + .5 * c.a) * step(.01, c.a));
          gl_PointSize = tall + 2.;
          gl_Position = vec4(p / size * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
        }`], [gl.FRAGMENT_SHADER, `
        precision mediump float; varying vec4 tint; varying float tall;
        void main(){
          vec2 q = abs(gl_PointCoord - .5) * (tall + 2.);
          vec2 in_ = clamp(vec2(tall * .38, tall * .5) - q + .5, 0., 1.);
          float a = in_.x * in_.y * tint.a; gl_FragColor = vec4(min(tint.rgb, 1.) * a, a);
        }`]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); }
      gl.linkProgram(program); gl.useProgram(program);
      buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      [['path', 4, 0], ['was', 4, 4], ['look', 4, 8], ['luck', 2, 12]].forEach(([name, n, at]) => { const a = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, FLOATS * 4, at * 4); });
      uniforms = Object.fromEntries(['size', 'hand', 'quiet', 'ratio', 'cell', 'fly', 'time', 'push'].map(k => [k, gl.getUniformLocation(program, k)]));
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    const hand = { x: -999, y: -999, toX: -999, toY: -999, push: 0, to: 0 };
    function render() {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.size, box.W, box.H); gl.uniform2f(uniforms.hand, hand.x, hand.y); gl.uniform4f(uniforms.quiet, ...quiet);
      gl.uniform1f(uniforms.ratio, ratio); gl.uniform1f(uniforms.cell, cell); gl.uniform1f(uniforms.time, clock); gl.uniform1f(uniforms.push, hand.push);
      gl.uniform1f(uniforms.fly, Math.min(1, (clock - began) / FLY));
      gl.drawArrays(gl.POINTS, 0, lights.length / FLOATS);
    }

    let running = 0, last = 0, seen = true, held = false, touring = true, stop = 0, waiting = false;
    function tick(now) {
      running = 0;
      const step = Math.min(.05, (now - last) / 1000); last = now; clock += step;
      const pull = 1 - Math.exp(-step * 9); hand.x += (hand.toX - hand.x) * pull; hand.y += (hand.toY - hand.y) * pull; hand.push += (hand.to - hand.push) * pull * .6;
      render();
      if (touring && !held && !waiting && clock - began > FLY + STAY) tour();
      run();
    }
    // Rests while off screen, in a hidden tab, or paused once the lights have landed.
    function run() { if (gl && lights && !running && seen && !document.hidden && !(held && clock - began > FLY)) { last = performance.now(); running = requestAnimationFrame(tick); } }
    function show(d, from) {
      picture = d.canvas; caption.lastChild.textContent = `${d.place.scenes[d.scene]}, ${d.place.name}`;
      aim(from);
      if (!gl) return paint();
      gl.bufferData(gl.ARRAY_BUFFER, lights, gl.STATIC_DRAW); began = clock; run();
    }
    async function tour() {
      waiting = true;
      const [id, scene] = TOUR[++stop % TOUR.length];
      try { const d = await view.draw({ id, scene, scheme: '' }); if (touring && !held) show(d, 'here'); } catch (e) { began = clock; /* tries the next one later */ }
      waiting = false;
    }

    try { touring = !localStorage.place; } catch (e) { /* nothing remembered */ }
    caption.hidden = false; measure(); if (gl) setup();
    addEventListener('view', e => { if (e.detail.chosen) touring = false; show(e.detail, lights ? 'here' : 'city'); });
    if (!gl) hold.hidden = true;
    hold.addEventListener('click', () => { held = !held; hold.classList.toggle('held', held); hold.setAttribute('aria-label', held ? 'Play the lights' : 'Pause the lights'); run(); });
    hero.addEventListener('pointermove', e => { const h = hero.getBoundingClientRect(); hand.toX = e.clientX - h.left; hand.toY = e.clientY - h.top; if (hand.push < .02) { hand.x = hand.toX; hand.y = hand.toY; } hand.to = 1; });
    for (const type of ['pointerleave', 'pointercancel']) hero.addEventListener(type, () => { hand.to = 0; });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(hero);
    document.addEventListener('visibilitychange', run);
    let size = '';
    new ResizeObserver(() => {
      const now = `${hero.clientWidth} ${hero.clientHeight}`; if (now === size || !hero.clientWidth || !hero.clientHeight) return; size = now;
      measure(); if (!picture) return;
      aim(); if (!gl) return paint();
      gl.bufferData(gl.ARRAY_BUFFER, lights, gl.STATIC_DRAW); began = clock - FLY; render(); run();
    }).observe(hero);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(running); running = 1; });
    canvas.addEventListener('webglcontextrestored', () => { setup(); running = 0; if (lights) gl.bufferData(gl.ARRAY_BUFFER, lights, gl.STATIC_DRAW); run(); });
  }
}

// The three windows over the table: the chosen place at dawn, by day and at night.
{
  const box = document.getElementById('people');
  if (box) {
    const top = document.querySelector('.top'), panes = [...box.querySelectorAll('canvas')];
    let near = false, stale = true;
    const paint = () => {
      if (!near || !stale) return;
      stale = false;
      const id = view.now.id;
      panes.forEach(async pane => {
        try {
          const { canvas } = await view.draw({ time: pane.dataset.time });
          if (id === view.now.id) { const w = 800 * pane.width / pane.height; pane.getContext('2d').drawImage(canvas, (1280 - w) / 2, 0, w, 800, 0, 0, pane.width, pane.height); };
        } catch (e) { /* the plain window stays */ }
      });
    };
    addEventListener('view', () => { stale = true; paint(); });
    new IntersectionObserver(([e]) => { near = e.isIntersecting; paint(); }, { rootMargin: '600px' }).observe(box);
    // On phones the names stop just under the page's own bar.
    new ResizeObserver(() => box.style.setProperty('--people-top', `${top.offsetHeight}px`)).observe(top);
  }
}

// A lesson to try. Questions, facts and answers are the app's own, for ages 8 to 9.
{
  const box = document.getElementById('learn-first');
  if (box) {
    const CARDS = `Edmonton is the capital of Alberta. | What is the capital of Alberta? | Edmonton | Calgary | Regina | Banff
Jupiter is the biggest planet. All the other planets could fit inside it. | Which is the biggest planet? | Jupiter | Saturn | Earth | Neptune
Japan is a country made of thousands of islands. Its capital is Tokyo. | What is Japan made of? | Islands | Deserts | One giant mountain | Ice
Light travels much faster than sound. That’s why you see lightning before you hear thunder. | Why do you see lightning before thunder? | Light is faster than sound | Thunder is far away | Your eyes are bigger | Clouds hide the sound
A comet is a ball of ice and dust. Near the Sun, it can grow a glowing tail. | What is a comet made of? | Ice and dust | Pure gold | Fire | Clouds
Egypt is in Africa. The Nile River runs through it. | Which river runs through Egypt? | The Nile | The Amazon | The Thames | The Mississippi
Canada has the longest coastline of any country. | Which country has the longest coastline? | Canada | Australia | Russia | Brazil
Mushrooms and bacteria break down dead things. They’re called decomposers. | What do decomposers do? | Break down dead things | Hunt at night | Make sunlight | Build nests
The Sahara is the largest hot desert in the world. | What is the largest hot desert? | The Sahara | The Gobi | The Mojave | The Kalahari
Mercury is the closest planet to the Sun. | Which planet is closest to the Sun? | Mercury | Venus | Earth | Mars`.split('\n').map(l => { const [fact, ask, right, ...wrong] = l.split(' | '); return { fact, ask, right, wrong }; });
    const START = 6, NEED = 10, $ = s => box.querySelector(s);
    const row = $('.row'), panes = [...row.children], tally = $('.tally b'), quiz = $('.quiz'), ask = $('.quiz h3'), say = $('.say'), next = $('.next'), answers = $('.answers'), birds = $('.plain figure + figure img');
    const clock = Object.assign(document.createElement('p'), { className: 'clock', hidden: true });
    clock.setAttribute('aria-hidden', 'true'); // the words beside it say the same
    quiz.append(clock);
    let points = START, turn = 0, timer = 0, shown = 0, scene = '', game = '';

    const picture = canvas => new Promise(done => canvas.toBlob(b => done(b ? `url(${URL.createObjectURL(b)})` : ''), 'image/webp', 0.9));
    addEventListener('view', async e => {
      const mine = ++shown, url = await picture(e.detail.canvas), old = scene;
      if (mine !== shown) return; // another place was picked meanwhile
      scene = url;
      row.style.setProperty('--scene', scene);
      if (old) setTimeout(() => URL.revokeObjectURL(old.slice(4, -1)), 2000);
    });
    // The playing field of the real Sling Birds screen, without the buttons around it.
    async function field() {
      if (game) return;
      const img = new Image(), c = Object.assign(document.createElement('canvas'), { width: 1824, height: 818 });
      img.src = birds.src;
      try { await img.decode(); const k = img.naturalWidth / 1920; c.getContext('2d').drawImage(img, 48 * k, 178 * k, 1824 * k, 818 * k, 0, 0, 1824, 818); game = await picture(c); row.style.setProperty('--game', game); } catch (e) { /* the view stays in the windows */ }
    }

    const glow = (pane, wait = 0) => { pane.classList.remove('glow'); void pane.offsetWidth; pane.style.setProperty('--wait', `${wait}ms`); pane.classList.add('glow'); };
    function count() {
      panes.forEach((p, i) => { const on = i < points; if (on && !p.classList.contains('lit') && points > START) glow(p); p.classList.toggle('lit', on); });
      tally.textContent = `${points} of ${NEED} points`;
      row.setAttribute('aria-label', `Ten windows, one for each point. ${points === NEED ? 'All ten' : points} are lit.`);
    }
    function question() {
      const card = CARDS[turn++ % CARDS.length], all = [card.right, ...card.wrong];
      for (let i = all.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
      ask.textContent = card.ask;
      say.textContent = '';
      next.hidden = true;
      answers.replaceChildren(...all.map(text => {
        const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
        b.onclick = () => { if (next.hidden) answer(card, b); };
        return b;
      }));
    }
    function answer(card, picked) {
      const ok = picked.textContent === card.right;
      for (const b of answers.children) {
        if (b === picked) b.setAttribute('aria-disabled', 'true'); else b.disabled = true; // the pressed one keeps the keyboard's place
        if (b.textContent === card.right) b.classList.add('right'); else if (b === picked) b.classList.add('miss');
      }
      if (ok) { points++; count(); }
      if (points === NEED - 1) field();
      const left = NEED - points;
      say.textContent = !ok ? `Not quite. ${card.fact} No point this time. Try the next one.` : left ? `Yes, that’s a point. ${left} more to go.` : 'Yes, that’s ten points, enough for 15 minutes of games.';
      next.textContent = left ? 'Next question' : 'Play for 15 minutes';
      next.hidden = false;
    }
    async function play() {
      next.disabled = true;
      await field();
      next.disabled = false;
      row.classList.add('open');
      // One after another, each window flashes and the game is behind it.
      panes.forEach((p, i) => { glow(p, i * 70); setTimeout(() => p.classList.toggle('game', row.classList.contains('open')), still ? 0 : i * 70 + 180); });
      row.setAttribute('aria-label', 'The ten windows have joined into one picture: the game Sling Birds.');
      quiz.classList.add('won');
      ask.textContent = 'The games are open';
      say.textContent = 'Maya’s ten points bought 15 minutes. When the time is up, the game saves and closes.';
      next.textContent = 'Start again';
      tally.textContent = 'Playing Sling Birds';
      let seconds = 900;
      const tick = () => { clock.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; if (seconds) seconds--; };
      tick();
      clock.hidden = false;
      timer = setInterval(() => { if (!document.hidden) tick(); }, 1000);
    }
    function again() {
      clearInterval(timer);
      clock.hidden = true;
      quiz.classList.remove('won');
      row.classList.remove('open');
      panes.forEach(p => p.classList.remove('glow', 'game'));
      points = START;
      count();
      question();
    }
    next.onclick = async () => {
      if (row.classList.contains('open')) again(); else if (points === NEED) await play(); else question();
      ask.focus({ preventScroll: true });
    };
    $('.plain').hidden = true;
    quiz.hidden = false;
    question();
  }
}

// The phone in the gallery: tap a picture and it fills the display beside it.
{
  const box = document.querySelector('.gal-picks'), idle = document.querySelector('.gal-idle');
  // Both are drawn at their own size, so six full canvases aren't kept around.
  const paint = (to, from) => to.getContext('2d').drawImage(from, 0, 0, to.width, to.height);
  async function hang() {
    const picks = [['alberta', 1], ['arizona', 1], ['alaska', 2], ['britishcolumbia', 2], ['california', 2], ['hawaii', 2]].filter(([id]) => PLACES[id]);
    const buttons = picks.map(([id, scene], i) => {
      const b = document.createElement('button'), c = Object.assign(document.createElement('canvas'), { width: 240, height: 150 });
      b.type = 'button'; b.append(c); b.setAttribute('aria-label', PLACES[id].scenes[scene]); b.setAttribute('aria-pressed', i === 0);
      b.onclick = async () => {
        buttons.forEach(x => x.setAttribute('aria-pressed', x === b));
        const d = await view.draw(day(id, scene)).catch(() => null);
        if (d && b.getAttribute('aria-pressed') === 'true') paint(idle, d.canvas);
      };
      box.append(b);
      return b;
    });
    for (const [i, [id, scene]] of picks.entries()) {
      const d = await view.draw(day(id, scene)).catch(() => null);
      if (!d) continue;
      paint(buttons[i].firstChild, d.canvas);
      if (buttons[i].getAttribute('aria-pressed') === 'true') paint(idle, d.canvas);
    }
  }
  const day = (id, scene) => ({ id, scene, scheme: '', time: 'day' });
  if (box) new IntersectionObserver((seen, o) => { if (seen.some(s => s.isIntersecting)) { o.disconnect(); hang(); } }, { rootMargin: '900px' }).observe(idle);
}

// The building: one window for each place. Pressing a window puts that place in the display.
{
  const home = document.querySelector('#yours');
  if (home) {
    const one = s => home.querySelector(s), block = one('.by-block'), select = one('#by-place'), said = one('.by-said');
    const TIMES = { dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' };
    // How many windows are on each floor, from the roof down, when the building stands in two towers and when it is one long
    // street. In a tower the door takes windows away from the lower floors: [floor, column, floors, columns].
    const PLANS = {
      canada: { tower: [1, 5, 7], street: [1, 3, 3, 3, 3] },
      usa: { tower: [7, 7, 7, 7, 7, 7, 7, 7], door: [7, 3, 2, 3], street: [10, 10, 10, 10, 10] },
      pop: { tower: [3, 7], street: [1, 3, 3, 3] },
      europe: { tower: [7, 7, 7, 7, 7, 7, 7], door: [6, 4, 2, 1], street: [3, 11, 11, 11, 11] },
    };
    const SHAPES = { canada: 'aap', usa: 'ptptptaa', pop: 'at', europe: 'atptptp' };
    const spots = (floors, wide, door) => floors.flatMap((n, r) => Array.from({ length: n }, (_, i) => [r + 1, i + 1 + (wide - n) / 2])).filter(([r, c]) => !door || r < door[0] || r >= door[0] + door[2] || c < door[1] || c >= door[1] + door[3]);
    // A plan only fits the number of places it was made for. With any other number, the floors fill from the ground up.
    const plan = (floors, count, door) => { const wide = Math.max(...floors), fit = spots(floors, wide, door); return fit.length === count ? fit : spots([count % wide, ...Array(Math.floor(count / wide)).fill(wide)].filter(Boolean), wide); };

    const windows = new Map();
    for (const box of home.querySelectorAll('.by-home')) {
      const kind = box.dataset.kind, { tower, door, street } = PLANS[kind], ids = Object.keys(PLACES).filter(id => PLACES[id].kind === kind), T = plan(tower, ids.length, door), S = plan(street, ids.length);
      const open = (list, [r, c]) => !list.some(([y, x]) => y === r - 1 && Math.abs(x - c) < 1);
      box.style.setProperty('--street', Math.max(...street));
      if (door && T.at(-1)[0] !== tower.length) box.querySelector('.by-door').remove();
      ids.forEach((id, i) => {
        const b = document.createElement('button'), pane = document.createElement('span'), [r, c] = T[i], [y, x] = S[i];
        b.type = 'button'; b.className = 'by-win'; b.tabIndex = -1; b.setAttribute('aria-label', PLACES[id].name); b.setAttribute('aria-pressed', 'false');
        b.dataset.id = id; b.dataset.shape = SHAPES[kind][(r - 1) % SHAPES[kind].length];
        b.classList.toggle('t-roof', open(T, T[i])); b.classList.toggle('s-roof', open(S, S[i]));
        b.style.cssText = `--tr:${r};--tc:${Math.ceil(c)};--sr:${y};--sc:${Math.ceil(x)};--dusk:${(i * 37 % 11) / 11}`;
        pane.className = 'by-pane'; b.append(pane); box.append(b);
        windows.set(id, { b, pane, scene: i % PLACES[id].scenes.length, time: ['dusk', 'day', 'dusk', 'dawn'][(i * 7 + r) % 4], lit: false });
      });
    }

    // --- Lights coming on ---
    // A window shows the part of the drawing behind it: a tall slice, a little below the middle where the landmarks stand.
    function light(w, picture) {
      let c = w.pane.firstElementChild;
      const width = w.pane.clientWidth * 2, height = w.pane.clientHeight * 2; // sharp when the window grows, too
      if (!width) return;
      if (!c) { c = document.createElement('canvas'); c.width = width; c.height = height; w.pane.append(c); }
      const tall = 640, wide = tall * c.width / c.height, pen = c.getContext('2d');
      pen.imageSmoothingQuality = 'high'; pen.drawImage(picture, 640 - wide / 2, 800 - tall, wide, tall, 0, 0, c.width, c.height);
      w.lit = true; w.b.classList.add('lit');
    }
    const near = new Set(), idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 60);
    let busy = false, moved = 0;
    addEventListener('scroll', () => { moved = performance.now(); }, { passive: true, capture: true });
    // One drawing at a time, in the quiet moments, never while the page is moving. The next is picked at random, the way lights come on in a street.
    async function next() {
      if (!near.size || document.hidden) { busy = false; return; }
      busy = true;
      if (performance.now() - moved < 140) { setTimeout(next, 150); return; }
      const id = [...near][Math.floor(Math.random() * near.size)], w = windows.get(id);
      near.delete(id); watch.unobserve(w.b);
      if (!w.lit) try { const { canvas } = await view.draw({ id, scene: w.scene, scheme: PLACES[id].scheme, time: w.time }); if (!w.lit) light(w, canvas); canvas.width = 0; } catch (e) { /* stays dark; pressing it tries again */ }
      idle(next);
    }
    const wake = () => { if (!busy && near.size) { busy = true; idle(next); } };
    const watch = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) near[isIntersecting ? 'add' : 'delete'](target.dataset.id); wake(); }, { rootMargin: '250px 0px', scrollMargin: '0px 160px' });
    for (const { b } of windows.values()) watch.observe(b);
    document.addEventListener('visibilitychange', wake);

    // --- Choosing ---
    let tries = 0, last;
    const choose = what => {
      const before = { ...view.now }, mine = ++tries;
      view.set(what).catch(() => {
        if (mine !== tries) return;
        Object.assign(view.now, before); select.value = before.id; // back to the place that is still showing
        said.textContent = 'That picture didn’t load. Check your connection and pick it again.'; said.classList.add('wrong');
      });
    };
    const visit = id => choose({ id, scene: windows.get(id).scene });
    block.addEventListener('click', e => { const b = e.target.closest('.by-win'); if (b) visit(b.dataset.id); });
    select.addEventListener('change', () => visit(select.value));

    // One Tab stop for the whole building. The arrows go to the nearest window in that direction.
    let stop;
    const settle = b => { if (stop) stop.tabIndex = -1; stop = b; b.tabIndex = 0; };
    block.addEventListener('focusin', e => { if (e.target.matches('.by-win')) settle(e.target); });
    block.addEventListener('keydown', e => {
      const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], list = [...windows.values()].map(w => w.b);
      if (e.altKey || e.ctrlKey || e.metaKey || !e.target.matches('.by-win')) return;
      let to = { Home: list[0], End: list.at(-1) }[e.key];
      if (way) {
        const mid = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(e.target);
        let best = Infinity;
        for (const b of list) { const [u, v] = mid(b), ahead = (u - x) * way[0] + (v - y) * way[1], aside = Math.abs((u - x) * way[1]) + Math.abs((v - y) * way[0]), far = ahead + aside * 4; if (ahead > 4 && far < best && (way[0] ? aside < 20 : true)) { best = far; to = b; } }
      }
      if (way || to) e.preventDefault();
      to?.focus();
    });

    // One label, which moves to the window under the pointer or the focus and stays inside the page.
    const tip = Object.assign(document.createElement('span'), { className: 'by-tip' });
    const name = b => { tip.remove(); if (!b) return; tip.textContent = b.getAttribute('aria-label'); tip.style.setProperty('--nudge', '0px'); b.append(tip); const r = tip.getBoundingClientRect(), wide = document.documentElement.clientWidth; tip.style.setProperty('--nudge', `${Math.max(0, 8 - r.left) - Math.max(0, r.right - wide + 8)}px`); };
    const focused = () => { const b = document.activeElement; return b?.matches('.by-win:focus-visible') ? b : null; };
    block.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') name(e.target.closest('.by-win') ?? focused()); });
    block.addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && !e.relatedTarget?.closest?.('.by-win')) name(focused()); });
    block.addEventListener('focusin', () => { if (focused()) name(focused()); });
    block.addEventListener('focusout', () => name());

    // --- The controls ---
    const keys = (name, items, on) => {
      const box = one(`[data-set=${name}]`), had = box.contains(document.activeElement);
      box.replaceChildren(...items.map(([value, label, dots]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.setAttribute('aria-pressed', value === on); b.onclick = () => choose({ [name]: value });
        if (dots) { const i = document.createElement('i'); i.style.background = `conic-gradient(${dots.map((color, n) => `${color} ${n * 90}deg ${n * 90 + 90}deg`).join()})`; b.append(i); }
        b.append(label);
        return b;
      }));
      if (had) box.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
    };
    addEventListener('view', ({ detail: { id, place, scene, scheme, time, canvas, chosen } }) => {
      const w = windows.get(id), first = !last;
      if (last && last !== w) last.b.setAttribute('aria-pressed', 'false');
      w.b.setAttribute('aria-pressed', 'true'); light(w, canvas);
      if (last !== w) {
        if (!block.contains(document.activeElement)) settle(w.b);
        // On a small screen the building is wider than the page, so bring the window to the middle of it.
        if (block.scrollWidth > block.clientWidth + 1) { const a = w.b.getBoundingClientRect(), f = block.getBoundingClientRect(); block.scrollBy({ left: a.left + a.width / 2 - f.left - f.width / 2, behavior: first || still ? 'auto' : 'smooth' }); }
        last = w;
      }
      select.value = id;
      keys('scene', place.scenes.map((s, i) => [i, s]), scene);
      keys('time', Object.entries(TIMES), time);
      keys('scheme', Object.entries(art.SCHEMES).map(([s, { name }]) => { const p = art.palette(place.base, s, 'day'); return [s, name, [p.sky[1], p.a, p.b, p.c]]; }), scheme);
      one('.by-desk').hidden = false;
      said.classList.remove('wrong');
      if (chosen) said.textContent = `${place.scenes[scene]}, ${place.name}`;
    });
  }
}

// The inner pages: the title made of lit windows, drawn window panes, the bar of apps, and the install tabs.
{
  const all = (s, n = document) => [...n.querySelectorAll(s)], one = s => document.querySelector(s);

  // Behind each page's title, the chosen place shows as a wall of small arched windows. Now and then somebody turns a light on or off.
  const street = one('.pg-street');
  if (street) {
    const c = street.getContext('2d'), CW = 25, CH = 35, PW = 13, PH = 21;
    let cells = [], fading = new Set(), picture = null, seen = true, clock = 0, last = 0;
    const paint = w => {
      c.clearRect(w.x - 2, w.y - 2, PW + 4, PH + 4);
      c.beginPath(); c.moveTo(w.x, w.y + PH); c.lineTo(w.x, w.y + PW / 2); c.arc(w.x + PW / 2, w.y + PW / 2, PW / 2, Math.PI, 0); c.lineTo(w.x + PW, w.y + PH); c.closePath();
      c.globalAlpha = w.show * (.1 + .9 * w.light); c.fillStyle = w.color; c.fill();
    };
    const lay = () => {
      if (!picture) return;
      const w = street.clientWidth, h = street.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      street.width = w * dpr; street.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(w / CW), rows = Math.ceil(h / CH), small = Object.assign(document.createElement('canvas'), { width: cols, height: rows }), s = small.getContext('2d', { willReadFrequently: true });
      // Cover the wall with the picture, then read one color for each window.
      const scale = Math.max(w / picture.width, h / picture.height), sw = w / scale, sh = h / scale;
      s.imageSmoothingQuality = 'high'; s.drawImage(picture, (picture.width - sw) / 2, (picture.height - sh) * .55, sw, sh, 0, 0, cols, rows);
      const px = s.getImageData(0, 0, cols, rows).data, narrow = w < 820;
      let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      cells = []; fading.clear();
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const o = (j * cols + i) * 4, u = (i + .5) / cols, v = (j + .5) / rows, r = rnd();
        // Darker under the words and toward the bottom, so the title stays easy to read.
        const side = narrow ? 1 : Math.min(1, Math.max(0, (u - .3) / .45)), down = Math.min(1, Math.max(0, narrow ? (185 - j * CH) / 110 : (1.02 - v) / .45));
        const show = side * side * down; if (show < .02) continue;
        const cell = { x: i * CW + 6, y: j * CH + 7, color: `rgb(${[0, 1, 2].map(k => Math.min(255, px[o + k] * 1.45 + 16 | 0))})`, show, light: r < .22 ? 0 : 1, to: 0 };
        cell.to = cell.light; cells.push(cell); paint(cell);
      }
    };
    const tick = t => {
      clock = 0;
      if (!seen || document.hidden || still || !cells.length) return;
      if (t - last > 420) { last = t; const w = cells[Math.random() * cells.length | 0]; w.to = w.light > .5 ? 0 : 1; fading.add(w); }
      for (const w of fading) { w.light += Math.sign(w.to - w.light) * .03; if (Math.abs(w.to - w.light) < .03) { w.light = w.to; fading.delete(w); } paint(w); }
      clock = requestAnimationFrame(tick);
    };
    const go = () => { clock ||= requestAnimationFrame(tick); };
    addEventListener('view', e => { picture = e.detail.canvas; lay(); go(); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(street);
    document.addEventListener('visibilitychange', go);
    let width = 0; new ResizeObserver(() => { if (street.clientWidth !== width) { width = street.clientWidth; lay(); } }).observe(street);
  }

  // <canvas data-pane="italy,1,dusk"> is filled with that drawing as it nears the screen, one at a time so scrolling stays smooth.
  const panes = all('[data-pane]');
  if (panes.length) {
    let line = Promise.resolve();
    const fill = async n => {
      const [id, scene, time] = n.dataset.pane.split(','), { canvas } = await view.draw({ id, scene: +scene, time, scheme: '' });
      const k = Math.min(2, devicePixelRatio || 1), w = n.width = Math.round(n.clientWidth * k), h = n.height = Math.round(n.clientHeight * k), scale = Math.max(w / 1280, h / 800);
      n.getContext('2d').drawImage(canvas, (1280 - w / scale) * (n.dataset.x ?? .5), (800 - h / scale) / 2, w / scale, h / scale, 0, 0, w, h);
      await new Promise(r => setTimeout(r, 30));
    };
    const near = new IntersectionObserver(list => list.forEach(({ isIntersecting, target }) => { if (isIntersecting) { near.unobserve(target); line = line.then(() => fill(target)).catch(() => {}); } }), { rootMargin: '600px' });
    panes.forEach(n => near.observe(n));
  }

  // The bar of apps lights the window of whichever one is being read.
  const dock = one('.pg-dock');
  if (dock) {
    const links = all('a', dock), parts = links.map(a => one(a.getAttribute('href')));
    let on = null, waiting = false;
    const look = () => {
      waiting = false;
      // Three of them share a row, so the last one started counts, unless the address names one beside it.
      const line = innerHeight * .45, tops = parts.map(p => p.getBoundingClientRect().top);
      let i = Math.max(0, tops.findLastIndex(t => t < line));
      if (i > 0) { const row = parts.findIndex((p, k) => Math.abs(tops[k] - tops[i]) < 2), named = parts.findIndex(p => `#${p.id}` === location.hash); i = named >= row && named <= i ? named : row; }
      if (links[i] === on) return;
      on?.removeAttribute('aria-current'); on = links[i];
      if (!on) return;
      on.setAttribute('aria-current', 'true');
      dock.scrollTo({ left: on.offsetLeft - (dock.clientWidth - on.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
    };
    const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(look); } };
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); addEventListener('hashchange', soon); soon();
  }

  // Install steps for each kind of computer. Without this script all three are simply listed.
  const os = one('.pg-os');
  if (os) {
    const panels = all('[id]', os), list = document.createElement('div');
    list.className = 'pg-tabs'; list.setAttribute('role', 'tablist'); list.setAttribute('aria-label', 'Your computer');
    const tabs = panels.map(p => {
      const t = document.createElement('button'), name = p.querySelector('h3');
      t.type = 'button'; t.id = p.id.replace('p-', 'o-'); t.textContent = name.textContent; t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', p.id);
      name.hidden = true; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', t.id);
      return t;
    });
    const pick = i => tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; });
    tabs.forEach((t, i) => {
      t.onclick = () => pick(i);
      t.onkeydown = e => { const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (to === undefined) return; e.preventDefault(); const k = (to + tabs.length) % tabs.length; pick(k); tabs[k].focus(); };
    });
    list.append(...tabs); os.prepend(list);
    pick(/mac/i.test(navigator.platform) ? 1 : /linux/i.test(navigator.platform) && !/android/i.test(navigator.userAgent) ? 2 : 0);
  }
}

// The Ideas page, as a demo: made-up ideas, votes and new ideas kept only in this browser. Live, these would come from GitHub Discussions.
{
  const board = document.querySelector('#board');
  if (board) {
    const STATUS = { new: 'New', considering: 'Considering', planned: 'Planned', building: 'Being built', done: 'Done' };
    const DAY = 864e5, now = Date.now();
    const SEED = [
      { id: 41, title: 'Make the display a Spotify speaker', details: 'Pick the Echo itself as the speaker in the Music remote, so it plays out loud without a phone.', votes: 128, status: 'building', comments: 23, age: 9 },
      { id: 37, title: 'Chore chart with photo check-off', details: 'Kids snap a photo of the clean room to tick off the chore and earn points.', votes: 96, status: 'planned', comments: 14, age: 21 },
      { id: 44, title: 'Bedtime countdown', details: 'A gentle timer on the screen that dims the lights and says goodnight.', votes: 81, status: 'considering', comments: 9, age: 6 },
      { id: 29, title: 'Weekly meal planner', details: 'Plan dinners for the week and add what’s missing to the shopping list.', votes: 74, status: 'planned', comments: 11, age: 34 },
      { id: 46, title: 'Read stories aloud', details: 'Picture books that the display reads in a warm voice, page by page.', votes: 63, status: 'considering', comments: 7, age: 3 },
      { id: 18, title: 'Calendar colours for each person', details: 'Show Mom, Dad and each kid in their own colour.', votes: 58, status: 'done', comments: 6, age: 60 },
      { id: 39, title: 'Shared photo albums from phones', details: 'Add an album once and new photos show up by themselves.', votes: 52, status: 'considering', comments: 12, age: 15 },
      { id: 47, title: 'Timers by voice while cooking', details: '“Set a timer for ten minutes” without touching the screen with messy hands.', votes: 33, status: 'new', comments: 2, age: 1 },
      { id: 22, title: 'French and Spanish lessons for kids', details: 'Short lessons in the Learn side, by age.', votes: 27, status: 'done', comments: 4, age: 48 },
    ];
    const saved = (k, d) => { try { return JSON.parse(localStorage[k] ?? 'null') ?? d; } catch { return d; } };
    const mine = saved('ideas.mine', []), voted = new Set(saved('ideas.voted', []));
    const keep = () => { localStorage['ideas.mine'] = JSON.stringify(mine); localStorage['ideas.voted'] = JSON.stringify([...voted]); };
    let sort = 'top', show = 'all';
    const ago = t => { const d = Math.round((now - t) / DAY); return d < 1 ? 'today' : d === 1 ? 'yesterday' : d < 30 ? `${d} days ago` : `${Math.round(d / 30)} month${d < 45 ? '' : 's'} ago`; };
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    const ideas = () => [...SEED.map(i => ({ ...i, time: now - i.age * DAY })), ...mine];

    function draw() {
      const list = ideas().filter(i => show === 'all' || i.status === show).sort(sort === 'top' ? (a, b) => (b.votes + voted.has(b.id)) - (a.votes + voted.has(a.id)) : (a, b) => b.time - a.time);
      board.replaceChildren(...list.map(i => {
        const on = voted.has(i.id), li = el('li', `idea${i.yours ? ' yours' : ''}`);
        const vote = el('button', `idea-vote${on ? ' on' : ''}`);
        vote.setAttribute('aria-pressed', on);
        vote.setAttribute('aria-label', `${on ? 'Remove your vote for' : 'Vote for'} ${i.title}`);
        vote.append(el('span', 'idea-up', '▲'), el('b', '', String(i.votes + on)));
        vote.onclick = () => { on ? voted.delete(i.id) : voted.add(i.id); keep(); draw(); };
        const body = el('div', 'idea-body');
        body.append(el('h3', '', i.title));
        if (i.details) body.append(el('p', '', i.details));
        const meta = el('div', 'idea-meta');
        meta.append(el('span', `idea-tag ${i.status}`, i.yours ? 'Waiting for review' : STATUS[i.status]), el('span', '', i.yours ? `You · ${ago(i.time)}` : `#${i.id} · ${ago(i.time)}`));
        if (i.comments) meta.append(el('span', '', `${i.comments} comment${i.comments === 1 ? '' : 's'}`));
        body.append(meta);
        li.append(vote, body);
        return li;
      }));
      if (!list.length) board.append(el('li', 'idea-none', 'No ideas here yet.'));
    }
    document.querySelectorAll('[data-sort]').forEach(b => b.onclick = () => { sort = b.dataset.sort; document.querySelectorAll('[data-sort]').forEach(x => x.setAttribute('aria-selected', x === b)); draw(); });
    document.querySelectorAll('[data-status]').forEach(b => b.onclick = () => { show = b.dataset.status; document.querySelectorAll('[data-status]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    const form = document.querySelector('#suggest'), said = form.querySelector('.idea-said');
    form.onsubmit = e => {
      e.preventDefault();
      const title = form.elements.title.value.trim(), details = form.elements.details.value.trim();
      if (!title) return;
      const id = `mine-${Date.now()}`;
      mine.push({ id, title, details, votes: 0, status: 'new', comments: 0, time: Date.now(), yours: true });
      voted.add(id);
      keep();
      form.reset();
      said.textContent = 'Thanks! In the demo it’s added here with your vote. Live, a person reads it first, then it shows up for everyone.';
      sort = 'new'; show = 'all';
      document.querySelectorAll('[data-sort]').forEach(x => x.setAttribute('aria-selected', x.dataset.sort === 'new'));
      document.querySelectorAll('[data-status]').forEach(x => x.classList.toggle('on', x.dataset.status === 'all'));
      draw();
    };
    draw();
  }
}
