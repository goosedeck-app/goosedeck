// Shows the app in the language chosen in Settings. The server puts it on the page, so this runs before anything is drawn.
const LANG = document.documentElement.lang || 'en';
const tr = (() => {
  if (LANG === 'en') return text => text;
  const at = { fr: 1, es: 2, pl: 3 }[LANG], exact = new Map(), patterns = [];
  for (const row of WORDS_IN_APP.trim().split('\n')) {
    const cells = row.split('|');
    if (!/\{\d\}/.test(cells[0])) { exact.set(cells[0], cells[at]); continue; }
    const parts = cells[0].split(/\{\d\}/).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    patterns.push([new RegExp(`^${parts.join('(.+?)')}$`, 's'), cells[at], cells[0].length]);
  }
  patterns.sort((a, b) => b[2] - a[2]); // the most exact one first
  const known = new Map();
  function look(text) {
    if (exact.has(text)) return exact.get(text);
    for (const [test, to] of patterns) {
      const m = test.exec(text);
      if (m) return to.replace(/\{(\d)\}/g, (_, i) => (/^[\d\s.,/+×÷=−-]+$/.test(m[Number(i) + 1]) ? m[Number(i) + 1] : translate(m[Number(i) + 1])));
    }
    return null;
  }
  function translate(text) {
    if (text.length > 300 || !/\p{L}/u.test(text)) return text; // nothing of ours is that long
    if (known.has(text)) return known.get(text);
    const [, before, core, after] = /^(\s*)(.*?)(\s*)$/s.exec(text);
    const out = look(text) ?? look(core) ?? (core.includes(' · ') ? core.split(' · ').map(translate).join(' · ') : core);
    const full = exact.has(text) ? out : before + out + after;
    if (known.size > 2000) known.clear();
    known.set(text, full);
    return full;
  }
  return translate;
})();
if (LANG !== 'en') {
  // Dates and numbers follow the language too.
  for (const [type, names] of [[Date, ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString']], [Number, ['toLocaleString']]]) {
    for (const name of names) { const was = type.prototype[name]; type.prototype[name] = function (where, how) { return was.call(this, where === undefined || where === 'en' || where.length === 0 ? LANG : where, how); }; }
  }
  // What people wrote, news and lessons stay as they are.
  const KEEP = '#next .name, #events .row .name, .block small, .bubble.me, .score .name, .team .title, .series .name, .story .title, .ev .title, .mini, .block .name, .chip-day, .item .name, .keep, script, style, textarea';
  const text = n => { if (n.parentElement?.closest(KEEP)) return; const to = tr(n.data); if (to !== n.data) n.data = to; };
  const labels = n => ['placeholder', 'aria-label'].forEach(a => { const v = n.getAttribute(a); if (v) { const to = tr(v); if (to !== v) n.setAttribute(a, to); } });
  const every = node => {
    if (node.nodeType === 3) return text(node);
    if (node.nodeType !== 1) return;
    labels(node);
    node.querySelectorAll('[placeholder], [aria-label]').forEach(labels);
    const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) text(walk.currentNode);
  };
  every(document.body);
  new MutationObserver(list => { for (const m of list) { if (m.type === 'childList') m.addedNodes.forEach(every); else if (m.type === 'characterData') text(m.target); else labels(m.target); } })
    .observe(document.body, { subtree: true, childList: true, characterData: true, attributeFilter: ['placeholder', 'aria-label'] });
}
