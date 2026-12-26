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
