// "Type on your phone": shows a QR code, then puts what the phone sends into the text box you tapped.
(() => {
  const TEXT = 'input:not([type=checkbox]):not([type=range])';
  let box = null, timer;
  const visible = n => n?.isConnected && n.getClientRects().length > 0 && !n.closest('.before,.after');
  // Screens redraw after each change, so the box that was tapped may have been replaced by a new one just like it.
  const target = () => {
    if (visible(box)) return box;
    const all = [...document.querySelectorAll(TEXT)].filter(visible);
    return all.find(n => n.placeholder === box?.placeholder) ?? (setup.showing ? all.find(n => n.closest('#setup')) : all[0]);
  };
  const pill = $('#phonepill'), sheet = $('#phone');
  function label(text) { pill.textContent = text; pill.hidden = false; pill.classList.toggle('small', Boolean(timer)); }

  function put(text) {
    const to = target();
    if (!to) return label('Open a screen with a text box first');
    to.value = to.maxLength > 0 ? text.slice(0, to.maxLength) : text;
    to.dispatchEvent(new Event('input', { bubbles: true }));
    // Adding and saving happen by themselves, unless there's something else to choose, like a birthday's date.
    // A box nobody chose is only filled in, and someone at the display decides.
    if ((to === box || to.placeholder === box?.placeholder) && !to.form.querySelector('select')) to.form.requestSubmit();
    wake();
  }
  async function stop() {
    clearTimeout(timer);
    timer = null;
    sheet.hidden = pill.hidden = true;
    await send('phone', { stop: true }).catch(() => {});
  }
  async function look(start) {
    clearTimeout(timer);
    try {
      const to = target();
      const { open, qr, joined, typed = [] } = await send('phone', { start, field: to?.placeholder || to?.ariaLabel || 'nothing yet: tap a text box on the display' });
      if (!open) return stop();
      if ($('#phoneqr').src !== qr) $('#phoneqr').src = qr;
      if (joined) { sheet.hidden = true; label('Phone typing is on · tap to stop'); }
      typed.forEach(put);
      timer = setTimeout(look, 1000);
    } catch (e) { fill('#phonenote', e.message); if (start) $('#phoneqr').removeAttribute('src'); else timer = setTimeout(look, 3000); }
  }
  pill.onpointerdown = e => e.preventDefault(); // keeps the text box chosen
  pill.onclick = () => {
    if (timer) return stop();
    fill('#phonenote', 'Your phone must be on the same Wi-Fi as this display. Use a Wi-Fi you trust: what you send isn’t encrypted.');
    box?.blur();
    sheet.hidden = false;
    pill.hidden = true;
    look(true);
  };
  $('#phoneclose').onclick = stop;
  document.addEventListener('focusin', e => { if (e.target.matches(TEXT) && !off.has('phone')) { box = e.target; if (!timer) label('Type on your phone'); } });
  document.addEventListener('focusout', () => setTimeout(() => { if (!timer && sheet.hidden && !document.activeElement?.matches(TEXT)) pill.hidden = true; }, 200));
})();
