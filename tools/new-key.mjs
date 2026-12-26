// Makes the key that signs updates. Run once: node tools/new-key.mjs PATH-OUTSIDE-THIS-PROJECT/signing-key.pem
// Keep that file private and backed up. Anyone who has it could send updates to every display.
import { generateKeyPairSync } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
await writeFile(process.argv[2], privateKey.export({ type: 'pkcs8', format: 'pem' }), { flag: 'wx', mode: 0o600 });
await writeFile(path.join(import.meta.dirname, '../screens/update-key.pem'), publicKey.export({ type: 'spki', format: 'pem' }));
console.log('Made the signing key, and put its public half in screens/update-key.pem');
