#!/bin/bash
# Tests nightly updates end to end on Linux (or WSL) in a throwaway folder: tools/test-updates.sh
# Covers a good update, a forged one, a damaged one, one that won't start, and a restart halfway through a check.
set -u
root=$(cd "$(dirname "$0")/.." && pwd) work=$(mktemp -d) failed=0
export PORT=18090 HOME=$work/home GOOSEDECK_HOME=$work/home/goosedeck
W=$GOOSEDECK_HOME
mkdir -p "$HOME/.termux/boot" "$W/releases" "$W/data" "$work/src" "$work/site"
# The biggest package is mostly files the release leaves out, so they aren't copied either.
tar cf - -C "$root" --exclude='sdk/src' --exclude='sdk/*.ts' --exclude='sdk/*.mts' --exclude='sdk/*.map' screens echo installer docs LICENSE THIRD-PARTY.md TERMS.md README.md | tar xf - -C "$work/src"
mkdir "$work/src/tools" && cp "$root"/tools/*.mjs "$work/src/tools/"; cd "$work/src"
node tools/new-key.mjs "$work/key.pem" >/dev/null
sed -i 's#"updateUrl": "[^"]*"#"updateUrl": "http://127.0.0.1:18091/"#' screens/defaults.json
build() { sed -i "s/\"version\": \".*\"/\"version\": \"$1\"/" screens/package.json; node tools/release.mjs "$work/key.pem" >/dev/null && cp dist/*.tar.gz dist/latest.json* "$work/site/"; }
api() { curl -s -m 8 -H 'content-type: application/json' ${2:+-d "$2"} "http://127.0.0.1:$PORT/api/$1"; }
version() { api health | sed 's/.*:"\(.*\)"}/\1/'; }
until_version() { for n in $(seq 60); do [ "$(version)" = "$1" ] && [ ! -f "$W/trial" ] && return 0; sleep .5; done; return 1; }
check() { if [ "$2" = "$3" ]; then echo "ok    $1"; else echo "FAIL  $1: got '$2', wanted '$3'"; failed=1; fi; }
start() { setsid bash "$HOME/.termux/boot/start.sh" >/dev/null 2>&1 & boot=$!; }
end() { kill -- -$boot 2>/dev/null; sleep .5; }
trap 'end; kill $site 2>/dev/null; rm -rf "$work"' EXIT

build 1.0.0
mkdir "$W/releases/1.0.0" && tar xzf "$work/site/goosedeck-1.0.0.tar.gz" -C "$W/releases/1.0.0" && ln -s releases/1.0.0 "$W/current"
cp echo/start.sh "$HOME/.termux/boot/"
(cd "$work/site" && exec python3 -m http.server 18091 --bind 127.0.0.1 >/dev/null 2>&1) & site=$!
start; until_version 1.0.0; check 'starts' "$(version)" 1.0.0
api family '{"shopping":[{"text":"Milk","done":false}],"chores":[],"birthdays":[]}' >/dev/null
check 'nothing newer' "$(api update '{}')" '{"version":null}'

build 1.1.0
check 'finds an update' "$(api update '{}')" '{"version":"1.1.0"}'
until_version 1.1.0; check 'good update installed' "$(version)" 1.1.0
check 'family data kept' "$(api family | grep -c Milk)" 1

cp "$work/site/latest.json" "$work/keep.json"; sed -i 's/1.1.0/9.9.9/' "$work/site/latest.json"
check 'forged update refused' "$(api update '{}' | grep -c 'signed')" 1; cp "$work/keep.json" "$work/site/latest.json"
build 1.2.0; cp "$work/site/goosedeck-1.2.0.tar.gz" "$work/keep.tgz"; echo x >> "$work/site/goosedeck-1.2.0.tar.gz"
check 'damaged download refused' "$(api update '{}' | grep -c 'damaged')" 1
check 'still on the old version' "$(version) $(readlink "$W/current")" '1.1.0 releases/1.1.0'

cp screens/server.js "$work/server.js"; echo 'throw new Error("broken on purpose");' >> screens/server.js; build 1.3.0; cp "$work/server.js" screens/
api update '{}' >/dev/null; sleep 34; until_version 1.1.0
check 'broken update undone' "$(version) $(cat "$W/bad-version")" '1.1.0 1.3.0'
check 'broken version not tried again' "$(api update '{}')" '{"version":null}'

build 1.4.0; api update '{}' >/dev/null; sleep 1.5; end # the power goes out just after the switch
check 'power cut during the check' "$([ -f "$W/trial" ] && echo waiting)" waiting
start; until_version 1.4.0; check 'finishes after a power cut' "$(version) $(cat "$W/trial" 2>/dev/null)" '1.4.0 '
check 'old versions tidied' "$(ls "$W/releases" | tr '\n' ' ')" '1.1.0 1.4.0 '
exit $failed
