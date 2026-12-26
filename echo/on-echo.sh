#!/system/bin/sh
# The part of the installer that runs on the display, over USB. Both installers push this folder and run it:
#   sh /data/local/tmp/goosedeck/on-echo.sh VERSION
# It's safe to run again: it updates what's there and keeps all the family's data.
version=$1
here=/data/local/tmp/goosedeck
. $here/ui.sh
say() { echo "- $*"; }
stop() { echo "STOPPED: $*"; exit 1; }
[ "$(getprop ro.product.device)" = crown ] && [ -n "$(getprop ro.lineage.version)" ] || stop "This isn't an Echo Show 8 (1st gen) running LineageOS"

code() { dumpsys package "$1" | sed -n 's/.*versionCode=\([0-9]*\).*/\1/p' | head -1; }
fresh=
for line in $(cat $here/apps.txt); do # each line is ID,CODE,FILE
  id=${line%%,*} file=${line##*,} want=${line#*,}; want=${want%%,*}
  [ -f $here/$file ] || continue
  have=$(code $id)
  if [ "${have:-0}" -lt $want ]; then
    say "Installing $id"
    out=$(pm install -r $here/$file 2>&1)
    [ "$out" = Success ] || stop "Couldn't install $id: $out"
    [ $id = uk.nktnet.webviewkiosk ] && [ -z "$have" ] && fresh=1
  fi
done
json= # a record of what's installed, so Settings can say when an app needs updating
for line in $(cat $here/apps.txt); do
  have=$(code ${line%%,*})
  [ -n "$have" ] && json="$json${json:+,}\"${line%%,*}\":$have"
done
echo "{$json}" > $here/installed.json

say "Setting the display to stay on"
svc power stayon true
locksettings set-disabled true >/dev/null
settings put system screen_brightness_mode 1
appops set com.termux SYSTEM_ALERT_WINDOW allow # lets the daily tidy-up close browser windows from the background
dumpsys deviceidle whitelist +com.termux +com.termux.boot >/dev/null
chmod 755 $here; chmod 644 $here/*

say "Setting up Goosedeck"
# Termux:Boot only starts things after it has been opened once.
am start -n com.termux.boot/.BootActivity >/dev/null 2>&1; sleep 2
run=$(date +%s)
heard() { logcat -d -s goosedeck:* 2>/dev/null | sed -n "s/.*goosedeck: $run //p"; }
for try in 1 2 3 4 5 6 7 8; do
  in_termux "exec%sbash%s$here/setup.sh%s$version%s$run"
  sleep 5 # its first start takes a while
  [ -n "$(heard)" ] && break
done
[ -n "$(heard)" ] || stop "Termux didn't start. Run the installer again"
last=
for n in $(seq 400); do
  now=$(heard | tail -1)
  [ "$now" = "$last" ] || { last=$now; case $now in note*) say "${now#note }";; failed*) stop "${now#failed }";; esac; }
  [ "$now" = done ] && break
  sleep 3
done
[ "$now" = done ] || stop "That took too long. Check the Wi-Fi and run the installer again"

keep=/data/local/tmp/goosedeck-pass # only this cable connection can read it
pass=$(heard | sed -n 's/^pass \([0-9a-f]\{32\}\)$/\1/p' | tail -1)
[ -n "$pass" ] || stop "The display didn't make its pass. Run the installer again"

ask() { curl -s -m 4 "http://127.0.0.1:8088/api/$1"; }
# Another app could answer here first and pretend to be Goosedeck, so whoever answers has to show it knows the pass.
# A busy display can take a couple of minutes to start Goosedeck, so wait up to about two minutes.
running() {
  for n in $(seq 60); do
    dare=$(head -c 16 /dev/urandom | od -An -tx1 | tr -d ' \n')
    proof=$(printf '%s %s' "$pass" "$dare" | sha256sum | cut -d' ' -f1)
    [ "$(ask "health?dare=$dare")" = "{\"version\":\"$version\",\"proof\":\"$proof\"}" ] && return 0
    sleep 2
  done
  return 1
}
running || stop "Goosedeck didn't start"

say "Opening your screens"
umask 077 # what's typed below includes the pass
shows() { sleep 9; case $(ask screen) in '{"opened":null}'|'') return 1;; esac; }
cmd package set-home-activity uk.nktnet.webviewkiosk/.HomeActivity >/dev/null
am force-stop uk.nktnet.webviewkiosk; input keyevent 3
like=$(cksum < $here/kiosk.json | tr ' ' -) # its settings changed with this version, so they go in again
[ "$(settings get global goosedeck_kiosk)" = "$like" ] || fresh=1
[ "$(cat $keep 2>/dev/null)" = "$pass" ] || fresh=1
if [ $fresh ] || ! shows; then
  mine=$here/mine.json
  (umask 077; sed "s#127.0.0.1:8088/#127.0.0.1:8088/?pass=$pass#" $here/kiosk.json > $mine)
  set_up_kiosk $mine || set_up_kiosk $mine || set_up_kiosk $mine || stop "Couldn't set up the full-screen app"
  shows || stop "The screens didn't open"
  settings put global goosedeck_kiosk "$like"
  (umask 077; echo $pass > $keep)
fi
pm grant uk.nktnet.webviewkiosk android.permission.RECORD_AUDIO # used only after a tap, and only if the microphone is on in Settings
rm -rf $here $UI
echo "INSTALLED $version"
