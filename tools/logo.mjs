// Draws the Goosedeck logo everywhere it's used: node tools/logo.mjs
// Writes docs/brand/*.svg, the icon in screens/public, and the opening in screens/public/index.html.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
const NIGHT = '#0B1426', CREAM = '#FFF3DF', BEAK = '#FF8B2C', CORAL = '#FF6B57', AMBER = '#FFC05A', SKY = '#8DB8FF';

// Our own letters, one line thick. Each is [width, path], standing on y=0.
const ROUND = 'M44 -22a22 22 0 1 0 -44 0a22 22 0 1 0 44 0';
const LETTERS = {
  g: [44, `${ROUND}M44 -44V4a22 22 0 0 1 -41 11`], o: [44, ROUND], e: [44, 'M0 -22H44A22 22 0 1 0 37 -6'],
  s: [34, 'M32 -35C29 -41 24 -44 17 -44C8 -44 3 -39 3 -33C3 -18 32 -27 32 -12C32 -5 26 0 17 0C9 0 4 -3 1 -9'],
  c: [38, 'M37.6 -37.6A22 22 0 1 0 37.6 -6.4'], k: [34, 'M0 -80V0M32 -44L1 -17M13 -27L34 0'],
};
const GAP = 17, D = 305, ECK = 378; // where the d and what follows it stand
const word = (text, x) => [...text].map(l => { const [w, d] = LETTERS[l], at = x; x += w + GAP; return `<path transform="translate(${at} 0)" d="${d}"/>`; }).join('');
const letters = `<g fill="none" stroke="${CREAM}" stroke-width="12.5" stroke-linecap="round" stroke-linejoin="round">${word('goose', 0)}${word('eck', ECK)}</g>`;

// The d: a goose popping out of a stack of cards.
const goose = `<path d="M43 -10C47 -34 38 -56 42 -80" fill="none" stroke="${CREAM}" stroke-width="14.5" stroke-linecap="round"/><g transform="translate(43 -86) scale(.72)"><path d="M8 -11Q24 -10 37 0Q41 5 34 7Q22 10 8 10Z" fill="${BEAK}"/><ellipse rx="17" ry="15.5" fill="${CREAM}"/><circle cx="6" cy="-4" r="2.9" fill="${NIGHT}"/></g>`;
const card = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const cards = [card(1, -54, 46, 40, 9, CORAL), card(-3, -47, 54, 44, 10, AMBER), `${card(-7, -39, 62, 45, 11, SKY)}<circle cx="24" cy="-16.5" r="12" fill="${NIGHT}"/>`];
const d = goose + cards.join('');
const at = what => `<g transform="translate(${D} 0)">${what}</g>`;

const NAME = '-8 -100 544 134', MARK = '-24 -100 108 108';
const svg = (box, inside, label = 'role="img" aria-label="Goosedeck"') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${label}>${inside}</svg>\n`;
const icon = svg('0 0 100 100', `<rect width="100" height="100" rx="22" fill="${NIGHT}"/><g transform="translate(26.5 79) scale(.74)">${d}</g>`);
const save = (file, text) => writeFileSync(path.join(root, file), text);
save('docs/brand/logo.svg', svg(MARK, d));
save('docs/brand/wordmark.svg', svg(NAME, letters + at(d)));
save('docs/brand/banner.svg', svg('-68 -150 664 234', `<rect x="-68" y="-150" width="664" height="234" rx="28" fill="${NIGHT}"/>${letters}${at(d)}`)); // readable on a white page too
save('docs/brand/icon.svg', icon);
save('screens/public/icon.svg', icon);

// The opening is made of separate pieces, because the display can slide and fade those smoothly while the screens load.
// The goose sits in a smaller window of its own, so it's hidden until it rises past the cards. In the small logo that window is an inner drawing.
const piece = (cls, inside) => `<svg class="${cls}" viewBox="${NAME}" aria-hidden="true">${inside}</svg>`;
const small = `<svg class="logo" viewBox="${MARK}" aria-hidden="true"><svg x="-24" y="-100" width="108" height="70" viewBox="-24 -100 108 70"><g class="bob">${goose}</g></svg>${cards.join('')}</svg>`;
const opening = `<div id="splash"><template id="logo">${small}</template><div class="wordmark" role="img" aria-label="Goosedeck"><div class="ink">${piece('', letters)}</div><div class="nest">${piece('bird', at(goose))}</div>${cards.map((c, i) => piece('fall" style="--i:' + i, at(c))).join('')}</div></div>`;
const page = path.join(root, 'screens/public/index.html');
writeFileSync(page, readFileSync(page, 'utf8').replace(/^<div id="splash">.*$/m, () => opening));
