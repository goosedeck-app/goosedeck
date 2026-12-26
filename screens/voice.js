// Hearing and speaking, both done on the display itself: Vosk turns speech into text, and RHVoice reads text aloud.
import { execFile, spawn } from 'node:child_process';
import { access, chmod } from 'node:fs/promises';
import path from 'node:path';

const REST = 5 * 60000; // the listener uses about 100 MB, so it stops after 5 minutes unused
const PROGRAM = process.env.GOOSEDECK_LISTEN || path.join(import.meta.dirname, 'echo/listen'), SPEAKER = process.env.GOOSEDECK_SPEAK || path.join(import.meta.dirname, 'echo/say');
let ear = null, resting; // { process, heard, waiting, open, size }

export const canHear = folder => access(path.join(folder, 'model/am/final.mdl')).then(() => access(PROGRAM)).then(() => true, () => false);
export const canSpeak = folder => access(path.join(folder, 'voices')).then(() => chmod(SPEAKER, 0o755).catch(() => {})).then(() => true, () => false);

// Loading takes about 5 seconds on the display, so it starts when the Claude screen opens. Sound sent sooner waits its turn.
export async function wake(folder) {
  clearTimeout(resting);
  resting = setTimeout(rest, REST);
  if (ear) return ear;
  const mine = ear = { heard: [], waiting: null, open: false, size: 0 };
  mine.ready = (async () => {
    await chmod(PROGRAM, 0o755).catch(() => {});
    const { LD_PRELOAD, ...env } = process.env; // Termux's helper isn't needed here
    const p = mine.process = spawn(PROGRAM, [path.join(folder, 'model')], { env: { ...env, LD_LIBRARY_PATH: folder }, stdio: ['pipe', 'pipe', 'ignore'] });
    const gone = () => { if (ear === mine) ear = null; mine.waiting?.reject(new Error('Listening stopped. Try again')); };
    p.on('error', gone).on('exit', gone);
    p.stdin.on('error', () => {});
    let text = '';
    p.stdout.setEncoding('utf8').on('data', part => {
      const lines = (text += part).split('\n');
      text = lines.pop();
      for (const line of lines) { // "+{…}" is a finished phrase, "={…}" is the last one
        if (!/^[+=]/.test(line)) continue;
        mine.heard.push(JSON.parse(line.slice(1)).text);
        if (line[0] !== '=') continue;
        mine.waiting?.resolve(mine.heard.filter(Boolean).join(' '));
        mine.heard = [];
        mine.waiting = null;
      }
    });
  })();
  await mine.ready;
  return mine;
}
export function rest() { clearTimeout(resting); ear?.process?.kill(); ear = null; }

// Takes speech in pieces while someone is talking: 16 kHz, one channel, 16-bit. The last piece brings back the words.
export async function hear(folder, sound, { start, end }) {
  if (start && (ear?.open || ear?.waiting)) rest(); // the last one was abandoned
  const mine = await wake(folder), size = Buffer.alloc(4);
  if (start) Object.assign(mine, { open: true, size: 0 });
  if (!mine.open || (mine.size += sound.length) > 1_400_000) throw new Error('Listening stopped. Try again');
  size.writeUInt32LE(sound.length & ~1);
  if (sound.length > 1) mine.process.stdin.write(Buffer.concat([size, sound.subarray(0, sound.length & ~1)]));
  if (!end) return {};
  mine.open = false;
  const words = new Promise((resolve, reject) => { mine.waiting = { resolve, reject }; });
  mine.process.stdin.write(Buffer.alloc(4));
  const slow = setTimeout(rest, 40000);
  try { return { text: await words }; } finally { clearTimeout(slow); }
}

// Long answers are read in parts, so the first words come quickly.
export function parts(text) {
  const out = [];
  for (const s of text.replace(/[*_#`~<>|]/g, ' ').slice(0, 4000).match(/[^.!?\n]+(?:[.!?]+(?=\s|$)|[.!?]+|\n+|$)/g) ?? []) {
    if (out.length > 1 && out.at(-1).length + s.length < 220 || out.length && !/[.!?\n]\s*$/.test(out.at(-1))) out[out.length - 1] += s; else if (/[\p{L}\p{N}]/u.test(s)) out.push(s);
  }
  return out;
}
// One at a time, and only a few waiting, so nothing can fill the display with voices.
let speaking = Promise.resolve(), waiting = 0;
export async function speak(folder, text) {
  if (waiting >= 6) throw new Error('Too much to read at once');
  waiting++;
  const mine = speaking.then(() => say(folder, text));
  speaking = mine.catch(() => {});
  try { return await mine; } finally { waiting--; }
}
function say(folder, text) {
  return new Promise((done, fail) => {
    const p = execFile(SPEAKER, [folder, 'slt'], { encoding: 'buffer', maxBuffer: 30_000_000, timeout: 30000 }, (e, sound) => (e ? fail(new Error('Can’t read that aloud')) : done(sound)));
    p.stdin.on('error', () => {});
    p.stdin.end(text);
  });
}
