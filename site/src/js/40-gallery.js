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
