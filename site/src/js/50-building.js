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
