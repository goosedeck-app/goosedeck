# Making a release

1. Once only: `node tools/new-key.mjs SOMEWHERE-PRIVATE/signing-key.pem`. Back that file up. If it's lost, displays can't be updated by themselves any more. If it's stolen, someone else could update them. It must never be in this project.
2. Put the update address in `screens/defaults.json` (`updateUrl`). With GitHub Releases: `https://github.com/OWNER/REPO/releases/latest/download/`.
3. Raise the version in `screens/package.json`.
4. `cd screens && npm ci --omit=dev`, then `node tools/release.mjs SOMEWHERE-PRIVATE/signing-key.pem` from the top folder.
5. Attack it: `node tools/test-attacks.mjs` on Linux or WSL, then `node tools/test-attacks.mjs PATH-TO-A-CHROMIUM-BROWSER`. Nothing may get through. `tools/test-updates.sh` and `tools/test-installer.sh` have to pass too.
6. Try it on one display. From a computer on the same Wi-Fi, check that none of its ports are open.
7. Make a `.zip` of `dist/work/goosedeck-VERSION` for Windows users, named `goosedeck-installer-VERSION.zip`.
8. Upload everything in `dist/` except `work/` to the release. Displays pick it up the next night.
