// Shopping list, chores and birthdays, saved on the display itself.
(() => {
  let family = null;
  const today = () => new Date().toDateString();

  let saving = Promise.resolve();
  // One at a time: two quick edits sent together can arrive in the wrong order.
  function save() {
    draw();
    const copy = JSON.stringify(family);
    saving = saving.then(() => send('family', JSON.parse(copy)))
      .then(() => $('#family').classList.remove('unsaved'), () => $('#family').classList.add('unsaved'));
    return saving;
  }
  function row(list, item, done, toggle, note) {
    const main = el(toggle ? 'button' : 'div', 'item', ...(toggle ? [el('span', 'tick', done ? '✓' : '')] : []), el('span', 'name', item.text), ...(note ? [el('small', 'muted', note)] : []));
    if (toggle) main.onclick = () => { toggle(); save(); };
    const remove = el('button', 'remove', '×');
    remove.setAttribute('aria-label', `Remove ${item.text}`);
    remove.onclick = () => { family[list] = family[list].filter(x => x !== item); save(); };
    return el('div', `entry${done ? ' done' : ''}`, main, remove);
  }
  function daysTo({ month, day }) {
    const now = new Date(), start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const next = new Date(now.getFullYear(), month - 1, day);
    if (next < start) next.setFullYear(next.getFullYear() + 1);
    return Math.round((next - start) / 86400000);
  }
  const blank = text => el('div', 'muted blank', text);
  function draw() {
    const { shopping, chores, birthdays } = family;
    fill('#shopping', ...(shopping.length ? shopping.map(i => row('shopping', i, i.done, () => { i.done = !i.done; })) : [blank('Nothing to buy')]));
    // A chore ticked today is ready to do again tomorrow.
    fill('#chores', ...(chores.length ? chores.map(i => row('chores', i, i.done === today(), () => { i.done = i.done === today() ? '' : today(); })) : [blank('No chores yet')]));
    fill('#birthdays', ...(birthdays.length ? [...birthdays].sort((a, b) => daysTo(a) - daysTo(b)).map(i => {
      const n = daysTo(i);
      return row('birthdays', i, false, null, n ? `${n} ${n === 1 ? 'day' : 'days'}` : 'Today 🎉');
    }) : [blank('No birthdays yet')]));
    $('#clear').hidden = !shopping.some(i => i.done);
  }
  $('#clear').onclick = () => { family.shopping = family.shopping.filter(i => !i.done); save(); };
  $('#month').append(...Array.from({ length: 12 }, (_, i) => new Option(new Date(2024, i, 1).toLocaleDateString([], { month: 'short' }), i + 1)));
  $('#day').append(...Array.from({ length: 31 }, (_, i) => new Option(i + 1, i + 1)));
  all('#family form').forEach(form => {
    form.onsubmit = e => {
      e.preventDefault();
      const input = form.querySelector('input'), text = input.value.trim();
      if (!text || !family) return;
      const item = { text };
      if (form.dataset.list === 'birthdays') Object.assign(item, { month: Number($('#month').value), day: Number($('#day').value) });
      family[form.dataset.list].push(item);
      input.value = '';
      save();
    };
  });
  poll('family', 60, f => { if (!family) family = f; draw(); }); // redrawn hourly so the countdowns stay right
})();
