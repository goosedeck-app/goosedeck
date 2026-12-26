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
