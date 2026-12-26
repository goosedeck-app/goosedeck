// Photos in Settings: how many there are, a QR code for adding more, and a way to take some off.
const pictures = (() => {
  const sheet = $('#addphotos');
  let timer, before, seen = 0;
  const count = n => (n === 1 ? '1 photo' : n ? `${n} photos` : 'No photos yet');
  async function stop() {
    clearTimeout(timer);
    sheet.hidden = true;
    fill('#addcode');
    $('#addqr').removeAttribute('src');
    await send('photolink', { stop: true }).catch(() => {});
    before?.();
  }
  async function look(start) {
    clearTimeout(timer);
    try {
      const { open, qr, at, code, added } = await send('photolink', { start });
      if (sheet.hidden) return;
      if (!open) return stop();
      if ($('#addqr').src !== qr) { $('#addqr').src = qr; fill('#addcode', el('b', 'keep', at), el('span', 'muted', 'Then type'), el('b', 'keep', `${code.slice(0, 3)} ${code.slice(3)}`)); }
      if (added !== seen) { seen = added; wake(); }
      fill('#addnote', added ? el('span', 'up', added === 1 ? '1 photo added' : `${added} photos added`) : 'Your phone or computer must be on the same Wi-Fi as this display.');
      timer = setTimeout(look, 1000);
    } catch (e) { fill('#addnote', e.message); if (!start) timer = setTimeout(look, 3000); }
  }
  $('#addclose').onclick = stop;
  function add(then) { before = then; seen = 0; fill('#addnote'); sheet.hidden = false; look(true); }

  async function draw(host, say, counted) {
    const list = await get('photos').catch(e => { say(e.message); return []; }), picked = new Set();
    const total = el('p', list.length ? '' : 'muted', count(list.length)), remove = button('soft', async () => {
      remove.disabled = true;
      try { await shine(send('photoremove', { names: [...picked] })); say(''); } catch (e) { say(e.message); }
      draw(host, say, counted);
    });
    const label = () => { remove.hidden = !picked.size; remove.textContent = picked.size === 1 ? 'Remove 1 photo' : `Remove ${picked.size} photos`; };
    label();
    counted(list.length);
    if (!host.isConnected) return;
    host.replaceChildren(el('div', 'hoursrow', button('soft', () => add(() => draw(host, say, counted)), 'Add photos'), remove, total), el('div', 'thumbs scroll', ...list.map((name, i) => {
      const img = el('img'), b = button('', () => {
        if (!picked.delete(name)) picked.add(name);
        b.setAttribute('aria-pressed', picked.has(name));
        label();
      }, img);
      Object.assign(img, { alt: '', loading: 'lazy', decoding: 'async', src: `/photo/${encodeURIComponent(name)}` });
      b.setAttribute('aria-label', `Photo ${i + 1}`);
      b.setAttribute('aria-pressed', false);
      return b;
    })));
  }
  return { draw, count };
})();
