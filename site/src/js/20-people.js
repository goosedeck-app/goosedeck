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
