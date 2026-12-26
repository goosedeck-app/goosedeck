#!/bin/bash
# Goosedeck installer for Mac and Linux. install.ps1 is the Windows twin.
#   --photos FOLDER   also copy the JPG and PNG pictures in that folder to the display
#   --calendar        also ask for a private calendar address and send it to the display
#   --no-firewall     leave the firewall app out
#   --keep-debugging  leave USB debugging on, for people who work on Goosedeck
#   --accept-terms    skip the question below, because you've read TERMS.md and agree to it
# Works with the bash 3.2 that comes with macOS.
set -u
here=$(cd "$(dirname "$0")" && pwd)
version=$(cat "$here/version.txt")
far=/data/local/tmp/goosedeck
photos='' calendar='' firewall=1 debugging='' agreed=''
while [ $# -gt 0 ]; do
  case $1 in
    --photos) photos=${2:-}; shift;;
    --calendar) calendar=1;;
    --no-firewall) firewall='';;
    --keep-debugging) debugging=1;;
    --accept-terms) agreed=1;;
    *) echo "Unknown option: $1"; exit 1;;
  esac
  shift
done
case $(uname -s) in
  Darwin) os=mac cache="$HOME/Library/Caches/Goosedeck";;
  Linux) os=linux cache="${XDG_CACHE_HOME:-$HOME/.cache}/goosedeck";;
  *) echo 'Use "Install on Windows.cmd" on Windows.'; exit 1;;
esac
stop() { printf '\n%s\n' "$*"; exit 1; }
sum() { if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }
# part NAME: prints "url sha256 file id code optional" for one entry of components.json, which keeps each entry's text together.
part() {
  tr -d '\n' < "$here/components.json" | sed 's/[[:space:]][[:space:]]*/ /g' | grep -o "\"$1\": {[^{}]*}" | head -1
}
field() { printf '%s' "$1" | sed -n "s/.*\"$2\": \"\{0,1\}\([^\",}]*[^\",} ]\)\"\{0,1\}.*/\1/p"; }
# Downloads once, and refuses anything that isn't exactly the file this version was tested with.
fetch() { # url sha256 file; leaves the path in $got
  got=$cache/$3
  [ -f "$got" ] && [ "$(sum "$got")" = "$2" ] && return
  echo "Downloading $3"
  curl -fL --retry 3 --progress-bar -o "$got.part" "$1" || stop "Couldn't download $3. Check your internet and try again."
  [ "$(sum "$got.part")" = "$2" ] || { rm -f "$got.part"; stop "$3 isn't the file we expected, so it was thrown away. Nothing was changed on your display."; }
  mv -f "$got.part" "$got"
}
adb() { "$cache/platform-tools/adb" "$@" </dev/null; }
state() {
  local lines
  lines=$(adb devices 2>/dev/null | grep "$(printf '\t')" | cut -f2)
  [ "$(printf '%s\n' "$lines" | wc -l)" -gt 1 ] && { echo many; return; }
  [ -n "$lines" ] && { echo "$lines"; return; }
  [ -n "$("$cache/platform-tools/fastboot" devices 2>/dev/null)" ] && echo fastboot || echo none
}

mkdir -p "$cache"
printf 'Goosedeck %s installer\n\n' "$version"
# Nothing happens until the person has agreed to the terms.
echo 'Before you install, read the terms in TERMS.md, next to this installer, or at goosedeck.app/terms.html.'
echo 'In short: you install and use Goosedeck at your own risk, there is no warranty, and you are responsible for the security of your device, network and accounts, and for anything that happens while you use it.'
if [ -z "$agreed" ]; then
  read -r -p $'\nType I AGREE to accept the terms and continue: ' word
  printf '%s' "$word" | tr '[:upper:]' '[:lower:]' | grep -Eq '^[[:space:]]*i agree[[:space:]]*$' || stop 'Goosedeck can only be installed by someone who accepts the terms. Nothing was changed.'
fi
echo
tools=$(part $os); fetch "$(field "$tools" url)" "$(field "$tools" sha256)" platform-tools.zip
[ -x "$cache/platform-tools/adb" ] || unzip -qo "$got" -d "$cache" || stop "Couldn't unpack the Android tools."
android=$(part android); device=$(field "$android" device)
right_one() { [ "$(adb shell getprop ro.product.device | tr -d '\r')" = "$device" ] || stop "This isn't an Echo Show 8 (1st gen), so nothing was changed."; }

case $(state) in
  none) stop "No display found. Plug it into this computer with a micro-USB cable, turn on USB debugging, and run this again.
If it still runs Amazon's software, start with docs/UNLOCK.md.";;
  many) stop 'More than one Android device is plugged in. Unplug the others and try again.';;
  unauthorized) stop 'On the display, tap "Always allow from this computer", then Allow. Then run this again.';;
  offline) stop 'The display is not answering. Unplug it, plug it back in, and run this again.';;
  *permissions*) stop 'This computer needs permission to use the display. On Linux, install the "android-sdk-platform-tools-common" package and plug it in again.';;
  fastboot) stop 'The display is on its fastboot screen. It needs to be unlocked first: see docs/UNLOCK.md.';;
  recovery)
    right_one
    echo 'Your display is unlocked. The next step ERASES everything on it and installs Android (LineageOS).'
    echo 'It takes about ten minutes. Keep it plugged in the whole time.'
    read -r -p 'Type ERASE to go ahead: ' word
    [ "$word" = ERASE ] || stop 'Nothing was changed.'
    fetch "$(field "$android" url)" "$(field "$android" sha256)" "$(field "$android" file)"
    echo 'Copying Android to the display'
    adb push "$got" /sdcard/goosedeck-android.zip >/dev/null
    [ "$(adb shell sha256sum /sdcard/goosedeck-android.zip | cut -d' ' -f1)" = "$(field "$android" sha256)" ] || stop 'The copy was damaged. Nothing was erased. Try another cable or USB port.'
    echo 'Installing Android'
    adb shell 'twrp wipe cache && twrp wipe data && twrp wipe system && twrp install /sdcard/goosedeck-android.zip; echo EXIT $?' > "$cache/android.log" 2>&1
    if ! grep -q 'EXIT 0' "$cache/android.log" || grep -qE 'Error installing|Failed to|E:' "$cache/android.log"; then
      stop "Android didn't install. Don't restart the display. The details are in $cache/android.log"
    fi
    adb reboot
    stop "Android is installed and starting. Next, on the display:
 1. Go through Android's welcome screens and join your Wi-Fi.
 2. Settings > About tablet > tap Build number 7 times.
 3. Settings > System > Developer options > turn on USB debugging.
Then run this installer again.";;
esac
right_one

stage=$cache/stage
rm -rf "$stage" && mkdir "$stage" && cp "$here"/echo/* "$here/goosedeck.tar.gz" "$stage/" || stop "Couldn't get the files ready."
for name in kiosk termux boot firewall; do
  app=$(part $name) file=$(field "$app" file)
  if [ $name != firewall ] || [ $firewall ]; then
    fetch "$(field "$app" url)" "$(field "$app" sha256)" "$file"
    cp "$got" "$stage/"
  fi
  echo "$(field "$app" id),$(field "$app" code),$file" >> "$stage/apps.txt"
done

for name in vosk model english slt; do # understanding speech and reading aloud, which happen on the display itself
  piece=$(part $name)
  fetch "$(field "$piece" url)" "$(field "$piece" sha256)" "$(field "$piece" file)"
  cp "$got" "$stage/$name.zip"
done

echo 'Copying Goosedeck to the display'
adb shell "rm -rf $far"
adb push "$stage" $far >/dev/null || stop "Couldn't copy to the display."
adb shell "sh $far/on-echo.sh $version" | tee "$cache/install.log"
grep -q '^INSTALLED' "$cache/install.log" || stop 'It stopped before it was finished. It is safe to run this again.'

# Personal things go straight to the display over the cable, and are never kept on this computer.
port=18088
adb forward tcp:$port tcp:8088 >/dev/null || stop "Port $port is already in use on this computer. Restart it and run this again."
trap 'adb forward --remove tcp:$port; rm -rf "$stage"' EXIT
pass=$(adb shell cat /data/local/tmp/goosedeck-pass | tr -d '\r\n')
# The pass goes in through a file handle, so it never shows in the computer's list of running programs.
to_display() { curl -sf -o /dev/null -H @<(printf 'x-pass: %s' "$pass") "$@"; }
if [ $calendar ]; then
  read -r -s -p 'Paste your private calendar address (it stays hidden): ' address; echo
  address=$(printf '%s' "$address" | tr -d '[:space:]"\\')
  # Sent through standard input, so it never shows in the computer's list of running programs.
  if printf '{"calendarUrl":"%s"}' "$address" | to_display -H 'content-type: application/json' --data-binary @- "http://127.0.0.1:$port/api/settings"; then
    echo 'Your calendar is connected'
  else
    echo "That calendar address didn't work. Check it and run this again with --calendar."
  fi
fi
if [ -n "$photos" ]; then
  done=0
  for f in "$photos"/*.[jJ][pP][gG] "$photos"/*.[jJ][pP][eE][gG] "$photos"/*.[pP][nN][gG]; do
    [ -f "$f" ] || continue
    small=$stage/photo.jpg name=$(basename "${f%.*}" | tr -c 'A-Za-z0-9._-\n' _).jpg
    rm -f "$small"
    if [ $os = mac ]; then sips -s format jpeg -s formatOptions 85 -Z 1600 "$f" --out "$small" >/dev/null 2>&1
    elif command -v convert >/dev/null; then convert "$f" -auto-orient -strip -resize '1280x1280>' -quality 85 "$small"
    else stop 'Install ImageMagick to add photos from Linux.'; fi
    if [ -s "$small" ] && to_display -H 'content-type: image/jpeg' --data-binary @"$small" "http://127.0.0.1:$port/api/photo?name=$name"; then done=$((done + 1)); else echo "Skipped $(basename "$f")"; fi
  done
  echo "$done photos added"
fi
# While it's on, Android listens on the home Wi-Fi too, and one tap on Allow would hand over the whole display.
if [ ! $debugging ]; then
  adb forward --remove tcp:$port; trap 'rm -rf "$stage"' EXIT
  adb shell settings put global adb_enabled 0 >/dev/null 2>&1 # this also ends the connection
  echo 'Remote control by cable or Wi-Fi is now off on the display. To run this again, first turn on USB debugging: Settings > System > Developer options.'
fi
printf '\nDone. The rest of the setup is on the display. You can unplug the cable from this computer.\n'
