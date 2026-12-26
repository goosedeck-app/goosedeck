// Builds a release into dist/: node tools/release.mjs PATH-TO/signing-key.pem
//   goosedeck-VERSION.tar.gz, latest.json, latest.json.sig   what displays look for each night
//   goosedeck-installer-VERSION.tar.gz                       what people download to install it
import { execFileSync } from 'node:child_process';
import { createHash, createPrivateKey, createPublicKey, sign } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..'), dist = path.join(root, 'dist'), work = path.join(dist, 'work');
const key = createPrivateKey(await readFile(process.argv[2]));
const { version } = JSON.parse(await readFile(path.join(root, 'screens/package.json'), 'utf8'));
const mine = createPublicKey(key).export({ type: 'spki', format: 'pem' }).trim();
if (mine !== (await readFile(path.join(root, 'screens/update-key.pem'), 'utf8')).replaceAll('\r', '').trim()) throw new Error('That key doesn’t match screens/update-key.pem');
// Relative names only, so tar never mistakes a drive letter for another computer.
// The owner is blanked too: otherwise every download carries the user name of whoever built it.
const nobody = /GNU/.test(execFileSync('tar', ['--version'])) ? ['--owner=0', '--group=0', '--numeric-owner', '--mode=a+rX,u+w'] : ['--uid', '0', '--gid', '0', '--uname', '', '--gname', ''];
const tar = (file, from, names) => execFileSync('tar', [...nobody, '-czf', path.relative(from, path.join(dist, file)).replaceAll('\\', '/'), ...names], { cwd: from });

// Parts of other people's packages that only matter when writing code with them.
const UNUSED = /^node_modules\/(libheif-js\/(libheif$|(index|wasm|wasm-bundle)\.js$|README\.md$|libheif-wasm\/(libheif\.(js|wasm|d\.ts)|libheif-bundle\.mjs)$)|qrcode-generator\/(test|experiment)$|(@anthropic-ai|@opentelemetry|@stablelib|standardwebhooks)\/.*(\.map|\.[cm]?ts|\/src)$|(@babel|json-schema-to-ts|ts-algebra)$)/;

await rm(dist, { recursive: true, force: true });
await mkdir(work, { recursive: true });
const app = path.join(work, 'app'), kit = path.join(work, `goosedeck-${version}`);
await cp(path.join(root, 'screens'), app, { recursive: true, filter: f => { const p = path.relative(path.join(root, 'screens'), f).replaceAll('\\', '/'); return p !== 'data' && !UNUSED.test(p); } });
await cp(path.join(root, 'echo'), path.join(app, 'echo'), { recursive: true });
await cp(path.join(root, 'installer/components.json'), path.join(app, 'components.json'));
for (const f of ['LICENSE', 'THIRD-PARTY.md']) await cp(path.join(root, f), path.join(app, f));
const file = `goosedeck-${version}.tar.gz`;
tar(file, app, ['.']);

const sha256 = createHash('sha256').update(await readFile(path.join(dist, file))).digest('hex');
const latest = Buffer.from(JSON.stringify({ version, file, sha256 }));
await writeFile(path.join(dist, 'latest.json'), latest);
await writeFile(path.join(dist, 'latest.json.sig'), sign(null, latest, key).toString('base64'));

await cp(path.join(root, 'installer'), kit, { recursive: true });
await cp(path.join(root, 'echo'), path.join(kit, 'echo'), { recursive: true });
await cp(path.join(dist, file), path.join(kit, 'goosedeck.tar.gz'));
await writeFile(path.join(kit, 'version.txt'), version);
for (const f of ['LICENSE', 'THIRD-PARTY.md', 'TERMS.md', 'README.md', 'docs']) await cp(path.join(root, f), path.join(kit, f), { recursive: true, filter: p => !['screenshots', 'brand'].includes(path.basename(p)) }); // the pictures and logos are only for the web page
tar(`goosedeck-installer-${version}.tar.gz`, work, [path.basename(kit)]);
await rm(app, { recursive: true });
console.log(`Built version ${version} in dist/`);
