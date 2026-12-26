// The Stocks screen: a watchlist you can add to. Tapping a stock opens its chart and news.
(() => {
  let list = [], editing = false;
  function draw() {
    $('#edit').textContent = editing ? 'Done' : 'Edit';
    $('#edit').hidden = !list.length;
    fill('#watchlist', ...(list.length ? list.map(s => {
      const up = s.day >= 0;
      const card = button('card watch', () => (editing ? change('unwatch', { symbol: s.symbol }) : openStock(s.symbol, s)),
        el('div', 'row', el('span', 'sym', s.label), editing ? el('span', 'remove', 'Remove') : el('span', '', s.error ? '–' : money(s.price))),
        el('div', 'row', el('small', 'muted name', s.name), s.error ? el('small', 'muted', s.error) : el('small', up ? 'up' : 'down', `${up ? '▲' : '▼'} ${Math.abs(s.day).toFixed(2)}%`)));
      if (!s.error && s.spark.length > 1) card.append(spark(s));
      return card;
    }) : [el('span', 'muted', 'Your watchlist is empty. Search to add a stock.')]));
  }
  async function change(what, body) {
    try { list = await send(what, body); if (!list.length) editing = false; draw(); }
    catch (e) { fill('#stockfound', el('div', 'muted', e.message)); }
  }
  $('#edit').onclick = () => { editing = !editing; draw(); };
  search('#stocksearch', '#stockfound', '#marketnews', 'stocksearch', s => [s.label, `${s.name} · ${s.exchange}`], s => change('watch', s));
  poll('watchlist', 2, l => { list = l; draw(); }, '#watchlist');
  poll('news', 10, n => fill('#marketnews', ...n.slice(0, 12).map(s => story(s, `${s.label} · ${s.publisher}`))), '#marketnews');
})();
