// Checks the translations and language lessons: every row complete, with the same {0} {1} in each language.
import { readFileSync } from 'node:fs';
const load = (file, name) => new Function(`${readFileSync(new URL(`../screens/public/${file}`, import.meta.url), 'utf8')};return ${name}`)();
const slots = t => [...new Set(t.match(/\{\d\}/g) ?? [])].sort().join(), seen = new Set(), bad = [];
for (const row of load('words.js', 'WORDS_IN_APP').trim().split('\n')) {
  const c = row.split('|');
  if (c.length !== 4 || c.some(x => !x || slots(x) !== slots(c[0])) || seen.has(c[0])) bad.push(row);
  seen.add(c[0]);
}
for (const text of Object.values(load('phrases.js', 'PHRASES'))) for (const lesson of text.trim().split(/^# /m).filter(Boolean)) {
  const rows = lesson.trim().split('\n').map(r => r.split('|'));
  if (rows.length !== 7 || rows.some(r => r.length !== 5 || r.some(x => !x)) || [1, 2, 3, 4].some(n => new Set(rows.slice(1).map(r => r[n])).size !== 6)) bad.push(rows[0].join('|'));
}
console.log(bad.length ? `Fix these:\n${bad.join('\n')}` : `ok: ${seen.size} rows`);
process.exit(bad.length ? 1 : 0);
