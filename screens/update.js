// Nightly updates. A new version is installed only if it's signed with the project's key and newer than this one.
// echo/start.sh then tries it, and goes back to the old version if it doesn't start.
import { execFile } from 'node:child_process';
import { createHash, createPublicKey, verify } from 'node:crypto';
import { mkdir, readFile, readdir, readlink, rename, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const HERE = import.meta.dirname;
const RELEASES = path.dirname(HERE), HOME = path.dirname(RELEASES);
export const version = JSON.parse(await readFile(path.join(HERE, 'package.json'), 'utf8')).version;
export const installed = path.basename(RELEASES) === 'releases'; // false when run straight from the source
const run = promisify(execFile);
const LIMIT = 60_000_000;

const parts = v => v.split('.').map(Number);
export function newer(a, b) {
  const [x, y] = [parts(a), parts(b)], i = [0, 1, 2].find(n => x[n] !== y[n]);
  return i !== undefined && x[i] > y[i];
}

async function download(url, limit) {
  const { protocol, hostname } = new URL(url);
  if (protocol !== 'https:' && hostname !== '127.0.0.1') throw new Error('Updates must come over a secure link');
  const r = await fetch(url, { signal: AbortSignal.timeout(120000) });
  if (!r.ok) throw new Error(`The update server returned ${r.status}`);
  const chunks = [];
  let size = 0;
  for await (const chunk of r.body) {
    size += chunk.length;
    if (size > limit) throw new Error('The update is too big');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

// Looks for a newer version. Returns its details, or null.
export async function latest(base) {
  const from = base.replace(/\/*$/, '/');
  const [text, signature] = await Promise.all([download(`${from}latest.json`, 10000), download(`${from}latest.json.sig`, 1000)]);
  const key = createPublicKey(await readFile(path.join(HERE, 'update-key.pem'), 'utf8'));
  if (!verify(null, text, key, Buffer.from(signature.toString().trim(), 'base64'))) throw new Error('The update isn’t signed by Goosedeck, so it was ignored');
  const next = JSON.parse(text);
  if (!/^\d+\.\d+\.\d+$/.test(next.version) || !/^[\w.-]+$/.test(next.file) || !/^[0-9a-f]{64}$/.test(next.sha256)) throw new Error('The update’s details are wrong');
  const bad = await readFile(path.join(HOME, 'bad-version'), 'utf8').catch(() => '');
  if (!newer(next.version, version) || bad.trim() === next.version) return null;
  return { ...next, url: from + next.file };
}

// Unpacks it beside this version and switches over. The caller then stops, and start.sh starts the new one.
export async function install({ version: next, url, sha256 }) {
  if (!installed) throw new Error('Updates only run on the display');
  const file = await download(url, LIMIT);
  if (createHash('sha256').update(file).digest('hex') !== sha256) throw new Error('The update was damaged on the way');
  const to = path.join(RELEASES, next), part = `${to}.part`, tar = `${part}.tar.gz`;
  await rm(part, { recursive: true, force: true });
  await mkdir(part, { recursive: true });
  try {
    await writeFile(tar, file);
    await run('tar', ['xzf', tar, '-C', part]);
    if (JSON.parse(await readFile(path.join(part, 'package.json'), 'utf8')).version !== next) throw new Error('The update isn’t the version it says it is');
    await rm(to, { recursive: true, force: true });
    await rename(part, to);
  } finally {
    await rm(tar, { force: true });
    await rm(part, { recursive: true, force: true });
  }
  const before = await readlink(path.join(HOME, 'current'));
  await writeFile(path.join(HOME, 'trial'), `${before}\n`); // written first, so a power cut can't skip the check
  await rm(path.join(HOME, 'next'), { force: true }); // left behind if the power went out here last time
  await symlink(path.join('releases', next), path.join(HOME, 'next'));
  await rename(path.join(HOME, 'next'), path.join(HOME, 'current'));
  for (const old of await readdir(RELEASES)) if (![next, path.basename(before)].includes(old)) await rm(path.join(RELEASES, old), { recursive: true, force: true });
}
