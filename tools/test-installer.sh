#!/bin/bash
# Tests installer/install.sh on Linux or a Mac against a pretend display: tools/test-installer.sh (build a release first)
set -u
root=$(cd "$(dirname "$0")/.." && pwd) work=$(mktemp -d) failed=0
trap 'rm -rf "$work"' EXIT
export HOME=$work/home FAKE=$work/fake; unset XDG_CACHE_HOME
case $(uname -s) in Darwin) cache=$HOME/Library/Caches/Goosedeck os=mac;; *) cache=$HOME/.cache/goosedeck os=linux;; esac
mkdir -p "$cache/platform-tools" "$FAKE"
kit=$work/kit; mkdir "$kit" && tar xzf "$root"/dist/goosedeck-installer-*.tar.gz -C "$kit" --strip-components 1
# Stand-in downloads: small files, with components.json changed to match them.
sum() { if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }
for f in vosk-android-0.3.75.aar vosk-model-small-en-us-0.15.zip RHVoice-language-English-v2.17.zip RHVoice-voice-English-Slt-4.1.2017.12.nvda-addon platform-tools.zip webviewkiosk.apk termux.apk termux-boot.apk rethink.apk lineage-18.1-20261101-UNOFFICIAL-crown.zip; do echo "$f" > "$cache/$f"; done
python3 - "$kit/components.json" "$cache" $os <<'P'
import hashlib, json, sys
path, cache, os = sys.argv[1:]
j = json.load(open(path)); h = lambda f: hashlib.sha256(open(f'{cache}/{f}', 'rb').read()).hexdigest()
for a in [*j['apps'].values(), *j['speech'].values()]: a['sha256'] = h(a['file'])
j['android']['sha256'] = h(j['android']['file']); j['tools'][os]['sha256'] = h('platform-tools.zip')
json.dump(j, open(path, 'w'), indent=2)
P
cat > "$cache/platform-tools/adb" <<'A'
#!/bin/bash
echo "$*" >> "$FAKE/log"
case $* in
  devices) printf 'List of devices attached\n'; [ -s "$FAKE/state" ] && printf 'X1\t%s\n' "$(cat "$FAKE/state")"; [ -f "$FAKE/two" ] && printf 'X2\tdevice\n';;
  *getprop*) printf '%s\r\n' "$(cat "$FAKE/device")";;
  *sha256sum*) echo "$(cat "$FAKE/sum")  /sdcard/x";;
  *'twrp install'*) cat "$FAKE/twrp";;
  push*stage*) cat "$2/apps.txt" > "$FAKE/apps"; ls "$2" > "$FAKE/files";;
  *goosedeck-pass*) printf '%s\r\n' 0123456789abcdef0123456789abcdef;;
  *on-echo.sh*) cat "$FAKE/result";;
esac
A
printf '#!/bin/bash\ncat "$FAKE/fastboot" 2>/dev/null\n' > "$cache/platform-tools/fastboot"; chmod +x "$cache"/platform-tools/*
reset() { rm -f "$FAKE"/*; echo device > "$FAKE/state"; echo crown > "$FAKE/device"; echo 'INSTALLED 1.0.0' > "$FAKE/result"; sum "$cache/lineage-18.1-20261101-UNOFFICIAL-crown.zip" > "$FAKE/sum"; echo 'EXIT 0' > "$FAKE/twrp"; }
run() { out=$(printf '%s\n%s\n' "${agree-I agree}" "${answer:-}" | bash "$kit/install.sh" "$@" 2>&1); code=$?; } # first the terms, then any other answer
check() { if printf '%s' "$out" | grep -qF -- "$2" && [ $code = "$3" ]; then echo "ok    $1"; else echo "FAIL  $1 (code $code): $out"; failed=1; fi; }
never() { if grep -q -- "$2" "$FAKE/log"; then echo "FAIL  $1"; failed=1; else echo "ok    $1"; fi; }

reset; agree=nope run; check 'terms refused' 'accepts the terms' 1; never 'nothing done without agreeing' push
reset; agree= run --accept-terms; check 'terms accepted ahead of time' 'Done.' 0
reset; : > "$FAKE/state"; run; check 'nothing plugged in' 'No display found' 1
reset; : > "$FAKE/state"; echo 'X1 fastboot' > "$FAKE/fastboot"; run; check 'locked display' 'docs/UNLOCK.md' 1
reset; echo unauthorized > "$FAKE/state"; run; check 'not allowed yet' 'Always allow' 1
reset; touch "$FAKE/two"; run; check 'two devices' 'More than one' 1
reset; echo tablet > "$FAKE/device"; run; check 'wrong device' "isn't an Echo Show 8" 1; never 'wrong device is left alone' push
reset; run; check 'installs' 'Done.' 0
[ "$(head -1 "$FAKE/apps")" = 'uk.nktnet.webviewkiosk,146,webviewkiosk.apk' ] && [ "$(wc -l < "$FAKE/apps")" = 4 ] && echo 'ok    app list' || { echo 'FAIL  app list'; cat "$FAKE/apps"; failed=1; }
grep -q 'adb_enabled 0' "$FAKE/log" && echo 'ok    remote control switched off' || { echo 'FAIL  remote control left on'; failed=1; }
reset; run --keep-debugging; check 'remote control kept when asked' 'Done.' 0; never 'left on' 'adb_enabled 0'
reset; run --no-firewall; check 'without the firewall' 'Done.' 0; grep -q rethink.apk "$FAKE/files" && { echo 'FAIL  firewall was sent'; failed=1; }
reset; echo 'STOPPED: no' > "$FAKE/result"; run; check 'display stops early' 'stopped before it was finished' 1
reset; echo recovery > "$FAKE/state"; answer=no run; check 'erase refused' 'Nothing was changed' 1; never 'nothing erased' wipe
reset; echo recovery > "$FAKE/state"; answer=ERASE run; check 'Android installed' 'Android is installed' 1
reset; echo recovery > "$FAKE/state"; echo bad > "$FAKE/sum"; answer=ERASE run; check 'bad copy stops before erasing' 'Nothing was erased' 1; never 'bad copy erases nothing' wipe
reset; echo recovery > "$FAKE/state"; printf 'E: Unable\nEXIT 0\n' > "$FAKE/twrp"; answer=ERASE run; check 'failed Android install' "Don't restart" 1; never 'no restart after a failure' reboot
reset; echo recovery > "$FAKE/state"; echo tablet > "$FAKE/device"; answer=ERASE run; check 'wrong device in recovery' "isn't an Echo Show 8" 1; never 'wrong device not erased' wipe
exit $failed
