// Builds the website into site/public. No packages needed: node site/build.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { brotliCompressSync, constants } from 'node:zlib';
import { join } from 'node:path';

// Fill these in when they exist. While one is empty, the site says so instead of showing a dead link.
// Cloudflare builds the site from GitHub, and names the commit it built so you can tell which version is live.
const BUILT = process.env.CF_PAGES_COMMIT_SHA ? `\n<meta name="build" content="${process.env.CF_PAGES_COMMIT_SHA.slice(0, 7)}">` : '';
const SITE = { url: 'https://goosedeck.app', download: 'https://github.com/goosedeck-app/goosedeck/releases/latest', source: 'https://github.com/goosedeck-app/goosedeck', contact: 'mailto:hello@goosedeck.app' };

const HERE = import.meta.dirname, SRC = join(HERE, 'src'), OUT = process.env.SITE_OUT || join(HERE, 'public'), ART = join(HERE, '../screens/public');
rmSync(OUT, { recursive: true, force: true });
for (const d of ['shots', 'art']) mkdirSync(join(OUT, d), { recursive: true });

// The site draws the app's own backgrounds with the app's own code, so the two always match.
const order = [...readFileSync(join(ART, 'index.html'), 'utf8').matchAll(/src="(art-[a-z]+\.js)"/g)].map(m => m[1]).filter(f => existsSync(join(ART, f)));
const kit = readFileSync(join(ART, 'art.js'), 'utf8'), places = [];
copyFileSync(join(ART, 'art.js'), join(OUT, 'art/art.js'));
for (const f of order) {
  copyFileSync(join(ART, f), join(OUT, 'art', f));
  let list;
  try { list = new Function(`${kit};${readFileSync(join(ART, f), 'utf8')};return art.list`)(); } catch (e) { if (!process.env.DRAFT) throw new Error(`${f}: ${e.message}`); console.log('left out', f); continue; }
  for (const [id, { name, kind, scheme, base, scenes }] of Object.entries(list)) places.push({ id, name, kind, scheme, base, file: f, scenes: scenes.map(s => s.name) });
}
places.sort((a, b) => a.name.localeCompare(b.name));
const count = kind => places.filter(p => p.kind === kind).length;
const KINDS = { canada: 'Provinces and territories', usa: 'US states', europe: 'European countries', pop: 'Bold designs' };
const options = Object.entries(KINDS).filter(([k]) => count(k)).map(([k, label]) => `<optgroup label="${label}">${places.filter(p => p.kind === k).map(p => `<option value="${p.id}"${p.id === 'ontario' ? ' selected' : ''}>${p.name}</option>`).join('')}</optgroup>`).join('');
const colors = new Function(`${kit};return art.palette(235,'complementary','night').ui`)();

// The font, packed for the web. WOFF2 is a list of the font's tables followed by all of them squeezed together.
function woff2(ttf) {
  const TAGS = 'cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'.match(/.{4} ?/g).map(t => t.slice(0, 4));
  const n = ttf.readUInt16BE(4), tables = [];
  for (let i = 0; i < n; i++) { const o = 12 + i * 16; tables.push({ tag: ttf.toString('latin1', o, o + 4), data: ttf.subarray(ttf.readUInt32BE(o + 8), ttf.readUInt32BE(o + 8) + ttf.readUInt32BE(o + 12)) }); }
  const g = tables.findIndex(t => t.tag === 'glyf'), [loca] = tables.splice(tables.findIndex(t => t.tag === 'loca'), 1);
  tables.splice(tables.findIndex(t => t.tag === 'glyf') + 1, 0, loca);
  const base128 = v => { const out = [v & 127]; while ((v >>>= 7)) out.unshift((v & 127) | 128); return out; };
  const dir = Buffer.from(tables.flatMap(({ tag, data }) => { const k = TAGS.indexOf(tag), flag = (tag === 'glyf' || tag === 'loca' ? 3 : 0) << 6; return [flag | (k < 0 ? 63 : k), ...(k < 0 ? Buffer.from(tag, 'latin1') : []), ...base128(data.length)]; }));
  const body = brotliCompressSync(Buffer.concat(tables.map(t => t.data)), { params: { [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT, [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24 } });
  const head = Buffer.alloc(48), pad = Buffer.alloc((4 - (48 + dir.length + body.length) % 4) % 4);
  head.write('wOF2'); head.writeUInt32BE(ttf.readUInt32BE(0), 4); head.writeUInt32BE(48 + dir.length + body.length + pad.length, 8); head.writeUInt16BE(n, 12);
  head.writeUInt32BE(12 + 16 * n + tables.reduce((s, t) => s + (t.data.length + 3 & ~3), 0), 16); head.writeUInt32BE(body.length, 20); head.writeUInt16BE(1, 24);
  return Buffer.concat([head, dir, body, pad]);
}
writeFileSync(join(OUT, 'roboto.woff2'), woff2(readFileSync(join(SRC, 'Roboto.ttf'))));

for (const f of readdirSync(join(SRC, 'shots'))) copyFileSync(join(SRC, 'shots', f), join(OUT, 'shots', f));
// Every file in css/ and js/ goes into one stylesheet and one script, in order of name. Files starting with "old" are left out.
for (const [dir, out] of [['css', 'style.css'], ['js', 'site.js']]) writeFileSync(join(OUT, out), readdirSync(join(SRC, dir)).filter(f => !f.startsWith('old')).sort().map(f => readFileSync(join(SRC, dir, f), 'utf8')).join('\n'));
if (existsSync(join(SRC, 'img'))) for (const f of readdirSync(join(SRC, 'img'))) copyFileSync(join(SRC, 'img', f), join(OUT, f));
copyFileSync(join(HERE, '../docs/brand/icon.svg'), join(OUT, 'icon.svg'));
copyFileSync(join(HERE, '../docs/brand/icon.png'), join(OUT, 'icon.png'));
if (existsSync(join(SRC, 'card.jpg'))) copyFileSync(join(SRC, 'card.jpg'), join(OUT, 'card.jpg'));
writeFileSync(join(OUT, 'places.js'), `const PLACES = ${JSON.stringify(Object.fromEntries(places.map(({ id, ...p }) => [id, p])))};\n`);

const wordmark = readFileSync(join(HERE, '../docs/brand/wordmark.svg'), 'utf8');
const shot = (name, alt, extra = '') => `<img class="screen" src="shots/${name}.webp" width="1920" height="1200" alt="${alt}"${extra || ' loading="lazy"'}>`;
const parts = {
  places: options, canada: count('canada'), usa: count('usa'), europe: count('europe'), pop: count('pop'), all: places.length, scenes: places.reduce((s, p) => s + p.scenes.length, 0),
  wordmark, fan: readFileSync(join(SRC, 'fan.svg'), 'utf8'), goose: readFileSync(join(SRC, 'goose.svg'), 'utf8'), device: readFileSync(join(SRC, 'device.html'), 'utf8'),
  download: SITE.download ? `<a class="btn" href="${SITE.download}">Download the installer</a>` : '<p class="soon">The download isn’t public yet. It will appear here when it is.</p>',
  testers: SITE.contact ? `<a class="btn" href="${SITE.contact}">Offer to test</a>` : '<p class="soon">Sign-up isn’t open yet. How to reach us will appear here when it is.</p>',
  source: SITE.source ? `<a href="${SITE.source}">Source code</a>` : '', contact: SITE.contact ? `<a href="${SITE.contact}">Contact</a>` : '',
};
const NAV = [['features', 'What’s on it'], ['install', 'How to install'], ['privacy', 'Privacy and safety'], ['security', 'Security'], ['faq', 'Questions'], ['ideas', 'Ideas']];
const pages = readdirSync(join(SRC, 'pages')).map(f => f.replace('.html', ''));
for (const page of pages) {
  const raw = readFileSync(join(SRC, 'pages', `${page}.html`), 'utf8'), [, title, about] = /^<!-- (.*?) \| (.*?) -->/.exec(raw);
  const body = raw.replace(/^<!--.*?-->\r?\n/, '').replace(/\{\{part (\w+)\}\}/g, (_, n) => existsSync(join(SRC, 'parts', `${n}.html`)) ? readFileSync(join(SRC, 'parts', `${n}.html`), 'utf8') : `<!-- ${n} -->`).replace(/\{\{shot (\w+) "([^"]+)"( eager)?\}\}/g, (_, n, alt, eager) => shot(n, alt, eager && ' fetchpriority="high"')).replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in parts)) throw new Error(`${page}: no ${k}`); return parts[k]; });
  const url = SITE.url && `${SITE.url}/${page === 'index' ? '' : `${page}.html`}`;
  writeFileSync(join(OUT, `${page}.html`), `<!DOCTYPE html>
<html lang="en" style="${Object.entries(colors).map(([k, v]) => `--${k}:${v}`).join(';')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${BUILT}
<title>${title}</title>
<meta name="description" content="${about}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${about}"><meta property="og:type" content="website">${url ? `
<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE.url}/card.jpg"><meta name="twitter:card" content="summary_large_image">` : ''}${page === '404' ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="${colors.deep}">
<link rel="icon" href="icon.svg"><link rel="apple-touch-icon" href="icon.png">
<link rel="preload" href="roboto.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script>try{const c=JSON.parse(localStorage.colors||'{}');for(const k in c)document.documentElement.style.setProperty('--'+k,c[k])}catch(e){}</script>
</head>
<body class="${page === '404' ? 'lost' : page}">
<a class="skip" href="#main">Skip to the page</a>
<header class="top"><a class="name" href="index.html" aria-label="Goosedeck home">${wordmark}</a>
<nav aria-label="Main">${NAV.map(([id, label]) => `<a href="${id}.html"${id === page ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
<a class="btn small" href="install.html">Install</a></header>
<main id="main">
${body}</main>
<footer><div class="wrap"><div class="ends"><div><p class="big">A family screen<br>that’s yours to run.</p><a class="btn" href="install.html">Read the install guide</a></div>
<nav aria-label="Footer"><div><b>Goosedeck</b>${NAV.map(([id, label]) => `<a href="${id}.html">${label}</a>`).join('')}<a href="index.html#testers">Help test it</a>${parts.source}${parts.contact}</div>
<div><b>On the screen</b><a href="features.html#calendar">Calendar</a><a href="features.html#weather">Weather</a><a href="features.html#sports">Sports</a><a href="features.html#family">Family</a><a href="features.html#photos">Photos</a></div>
<div><b>For kids</b><a href="features.html#learn">Learn</a><a href="features.html#play">Games</a><a href="features.html#parents">Parental control</a></div>
<div><b>The fine print</b><a href="terms.html">Terms of use</a><a href="privacy.html">Privacy</a><a href="cookies.html">Cookies</a><a href="accessibility.html">Accessibility</a></div></nav></div>
<p class="fine">Free and open source under the AGPL 3.0 licence. No warranty: use it at your own risk. Goosedeck isn’t made or endorsed by Amazon, LineageOS, Google, Microsoft, Spotify, Anthropic or any team or league named here. Their names belong to them. The family, teams and stories in the pictures are made up.</p></div>
<div class="giant" aria-hidden="true">${wordmark}</div></footer>
<script src="places.js"></script>
<script src="art/art.js"></script>
<script src="site.js"></script>
</body>
</html>
`);
}
if (SITE.url) {
  writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.filter(p => p !== '404').map(p => `<url><loc>${SITE.url}/${p === 'index' ? '' : `${p}.html`}</loc></url>`).join('')}</urlset>\n`);
}
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n${SITE.url ? `Sitemap: ${SITE.url}/sitemap.xml\n` : ''}`);
console.log(`${pages.length} pages, ${places.length} backgrounds: ${Object.keys(KINDS).map(k => `${count(k)} ${k}`).join(', ')}`);
