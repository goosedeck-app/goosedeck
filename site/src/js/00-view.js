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
