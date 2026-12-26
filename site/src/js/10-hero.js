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
