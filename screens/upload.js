// Adding photos from a phone or computer. The page shrinks each picture to fit the display, turns iPhone HEIC pictures into JPG
// and leaves out where they were taken, all before sending. It can only add photos: it can't show or remove the ones already here.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rename, statfs, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { openLink, received } from './link.js';

const HEIC = path.join(import.meta.dirname, 'node_modules/libheif-js/libheif-wasm/libheif-bundle.js'), PUBLIC = path.join(import.meta.dirname, 'public');
const MOST = 1500, BIGGEST = 4_000_000;
const ROOM = 500_000_000; // space that's always left free for everything else
let now = null; // { link, added }
let turn = Promise.resolve(), waiting = 0; // photos are taken in one at a time

// Takes out everything a JPG says about where and when it was made, and keeps only which way is up.
export function placeless(picture) {
  const kept = [picture.subarray(0, 2)];
  let at = 2, up = 1;
  while (at + 4 <= picture.length && picture[at] === 0xFF && picture[at + 1] !== 0xDA) {
    if (picture[at + 1] === 0xFF) { at++; continue; }
    const part = picture.subarray(at, at + 2 + picture.readUInt16BE(at + 2)), kind = part[1];
    if (kind === 0xE1 && part.toString('latin1', 4, 8) === 'Exif') up = facing(part.subarray(10)) ?? up;
    if (![0xE1, 0xED, 0xFE].includes(kind)) kept.push(part);
    at += part.length;
  }
  if (up > 1) kept.splice(1, 0, Buffer.from(`ffe10022457869660000${'4d4d002a00000008'}0001${'0112000300000001'}000${up}0000${'00000000'}`, 'hex'));
  return Buffer.concat([...kept, picture.subarray(at)]);
}
function facing(exif) {
  try {
    const little = exif.toString('latin1', 0, 2) === 'II', two = i => (little ? exif.readUInt16LE(i) : exif.readUInt16BE(i)), first = little ? exif.readUInt32LE(4) : exif.readUInt32BE(4);
    for (let i = 0; i < two(first); i++) if (two(first + 2 + i * 12) === 274) { const v = two(first + 10 + i * 12); return v >= 1 && v <= 8 ? v : 1; }
  } catch { /* damaged, so there's nothing to keep */ }
}

const SAY = ['Add photos to your display', 'Choose photos', 'Or drop them here', 'Photos are made smaller and lose their location before they’re sent. They stay on this device too.', 'Adding {0} of {1}…', '{0} photos added', 'These didn’t work: {0}',
  'This link has closed. Open a new one on the display.', 'The display is full. Remove some photos in Settings first.', 'Type the six numbers on the display', 'Continue', 'Those numbers aren’t right. Look at the display and try again.', '1 photo added'];
async function words(language) {
  const at = ['en', 'fr', 'es', 'pl'].indexOf(language), text = at > 0 ? await readFile(path.join(PUBLIC, 'words.js'), 'utf8') : '';
  const rows = new Map(text.split('\n').map(r => r.split('|')).filter(r => r.length === 4).map(r => [r[0], r[at]]));
  return SAY.map(s => rows.get(s) ?? s);
}

const shell = (language, title, body) => `<!DOCTYPE html><html lang="${language}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title} · Goosedeck</title>
<style>*{box-sizing:border-box}body{margin:0 auto;max-width:640px;padding:28px 24px;background:#081A36;color:#E6F1FB;font:18px/1.45 system-ui,sans-serif}h1{font-size:24px;font-weight:500;margin:0 0 16px}p{color:#A9CBEE;margin:14px 0}
button,.pick{display:block;width:100%;padding:18px;border:0;border-radius:14px;background:#FFC98A;color:#081A36;font:inherit;font-weight:500;text-align:center;cursor:pointer}.pick:focus-within{outline:3px solid #fff}.pick input{position:absolute;opacity:0;width:1px;height:1px}
#drop{padding:22px;border:2px dashed #37648f;border-radius:20px}#drop.over{background:#0C2B52}#drop p{text-align:center;margin:14px 0 0}@media(pointer:coarse){#drop{padding:0;border:0}#drop p{display:none}}
#code{width:100%;margin-bottom:12px;padding:14px;border:1px solid #37648f;border-radius:14px;background:#0C2B52;color:inherit;font:32px system-ui;letter-spacing:.3em;text-align:center}
progress{width:100%;height:10px;margin-top:20px;accent-color:#FFC98A}#said{min-height:1.5em;color:inherit}[hidden]{display:none}</style>${body}</html>`;

const front = (language, w) => wrong => shell(language, w[0], `<h1>${w[0]}</h1><form method="post"><p><label for="code">${wrong ? w[11] : w[9]}</label></p><input id="code" name="code" inputmode="numeric" autocomplete="off" maxlength="9" autofocus><button>${w[10]}</button></form>`);

// Runs on the phone or computer.
function sender(W) {
  const said = document.querySelector('#said'), bar = document.querySelector('progress'), input = document.querySelector('input'), drop = document.querySelector('#drop');
  const put = (text, ...values) => { said.textContent = text.replace(/\{(\d)\}/g, (_, i) => values[i]); };
  let reader, busy = false;
  const converter = () => (reader ??= new Promise((done, fail) => {
    const s = document.createElement('script');
    s.src = `${location.pathname}/heic.js`;
    s.onload = () => done(window.libheif());
    s.onerror = () => { reader = null; fail(new Error('heic')); };
    document.head.append(s);
  }));
  async function picture(file) {
    const url = URL.createObjectURL(file), img = new Image();
    try {
      img.src = url;
      await img.decode();
      return { source: img, width: img.naturalWidth, height: img.naturalHeight };
    } catch { // this browser can't open it, so it may be a HEIC picture
      const lib = await converter();
      await lib.ready;
      const decoder = new lib.HeifDecoder(), found = decoder.decode(new Uint8Array(await file.arrayBuffer()));
      if (!found.length) throw new Error('Not a picture');
      try {
        const width = found[0].get_width(), height = found[0].get_height(), canvas = Object.assign(document.createElement('canvas'), { width, height }), c = canvas.getContext('2d'), pixels = c.createImageData(width, height);
        await new Promise((done, fail) => found[0].display(pixels, d => (d ? done() : fail(new Error('Not a picture')))));
        c.putImageData(pixels, 0, 0);
        return { source: canvas, width, height };
      } finally { found.forEach(f => f.free()); decoder.decoder?.delete(); }
    } finally { URL.revokeObjectURL(url); }
  }
  async function small(file) {
    const { source, width, height } = await picture(file), scale = Math.min(1, Math.max(1280 / width, 800 / height), 2560 / Math.max(width, height));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }), c = canvas.getContext('2d');
    c.fillStyle = '#fff'; // behind see-through pictures
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.imageSmoothingQuality = 'high';
    c.drawImage(source, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', 0.85));
    source.width = canvas.width = 0; // gives the memory back before the next one
    return blob;
  }
  async function add(files) {
    if (busy || !files.length) return;
    busy = input.disabled = true;
    bar.hidden = false;
    bar.max = files.length;
    const failed = [];
    let done = 0, end = '';
    for (const [i, file] of files.entries()) {
      bar.value = i;
      put(W[4], i + 1, files.length);
      try {
        const blob = await small(file);
        let r;
        try { r = await fetch(location.pathname, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob }); } catch { end = W[7]; break; }
        if (r.status === 507) { end = W[8]; break; }
        if (!r.ok) throw new Error('Not added');
        done++;
      } catch { failed.push(file.name); }
    }
    bar.hidden = true;
    put([done === 1 ? W[12] : W[5], failed.length && W[6].replace('{0}', '{1}'), end].filter(Boolean).join('. '), done, failed.join(', '));
    busy = input.disabled = false;
    input.value = '';
  }
  input.onchange = () => add([...input.files]);
  for (const type of ['dragover', 'dragleave', 'drop']) document.addEventListener(type, e => {
    e.preventDefault();
    drop.classList.toggle('over', type === 'dragover');
    if (type === 'drop') add([...e.dataTransfer.files]);
  });
}
const page = (language, w) => shell(language, w[0], `<h1>${w[0]}</h1><div id="drop"><label class="pick">${w[1]}<input type="file" multiple accept="image/*,.heic,.heif"></label><p>${w[2]}</p></div><p>${w[3]}</p><progress hidden></progress><p id="said" role="status"></p>
<script>(${sender})(${JSON.stringify(w)})</script>`);

async function open(folder, language) {
  const w = await words(language), mine = { added: 0 };
  mine.link = await openLink({
    front: front(language, w),
    closed() { if (now === mine) now = null; },
    async answer(req, rest, reply, link) {
      if (rest === '/heic.js') return reply(200, 'text/javascript', await readFile(HEIC));
      if (rest) return reply(404, 'text/plain', 'Not available');
      if (req.method !== 'POST') return reply(200, 'text/html; charset=utf-8', page(language, w));
      if (waiting >= 6) return reply(503, 'text/plain', 'Busy', { Connection: 'close' });
      waiting++;
      const done = turn.then(() => take(req, reply, link));
      turn = done.catch(() => {});
      try { return await done; } finally { waiting--; }
    },
  });
  async function take(req, reply, link) {
    const picture = await received(req, BIGGEST);
    if (picture[0] !== 0xFF || picture[1] !== 0xD8 || picture[2] !== 0xFF) return reply(415, 'text/plain', 'Not a JPG picture');
    await mkdir(folder, { recursive: true });
    const name = `${createHash('sha256').update(picture).digest('hex').slice(0, 20)}.jpg`, all = await readdir(folder); // the same photo twice is kept once
    if (!all.includes(name)) {
      const { bavail, bsize } = await statfs(folder);
      if (all.length >= MOST || bavail * bsize < ROOM) return reply(507, 'text/plain', 'Full');
      const file = path.join(folder, name);
      await writeFile(`${file}.new`, placeless(picture));
      await rename(`${file}.new`, file);
    }
    mine.added++;
    link.stay();
    reply(200, 'text/plain', 'Added');
  }
  now?.link.close();
  now = mine;
}

// The display asks this once a second while its "Add photos" page is showing.
export async function upload(folder, language, { start, stop }) {
  if (stop) { now?.link.close(); return { open: false }; }
  if (start && !now) await open(folder, language);
  if (!now) return { open: false };
  const { qr, at, code, joined } = now.link;
  return { open: true, qr, at, code, joined, added: now.added };
}
