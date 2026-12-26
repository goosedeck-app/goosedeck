# Helpers for tapping things on the display by their label. Used by on-echo.sh.
UI=/data/local/tmp/goosedeck-ui.xml
look() { rm -f $UI; uiautomator dump $UI >/dev/null 2>&1; tr '>' '\n' 2>/dev/null < $UI; }
# spot LABEL: prints the middle of the last thing with exactly that text or description.
spot() {
  { [ -n "$seen" ] && echo "$seen" || look; } | grep -F -e "text=\"$1\"" -e "content-desc=\"$1\"" | tail -1 | sed -n 's/.*bounds="\[\([0-9]*\),\([0-9]*\)\]\[\([0-9]*\),\([0-9]*\)\]".*/\1 \2 \3 \4/p' |
    { read a b c d && echo $(((a + c) / 2)) $(((b + d) / 2)); }
}
# tap LABEL: waits up to 10 seconds for it, then taps it.
tap() {
  for n in 1 2 3 4 5; do
    at=$(spot "$1")
    [ -n "$at" ] && { input tap $at; sleep 1; return 0; }
    sleep 1
  done
  echo "Couldn't find \"$1\" on the display" >&2
  return 1
}
# Runs a command in Termux: in_termux COMMAND, with %s for spaces. Fails if Termux can't be brought to the front.
in_termux() {
  for n in 1 2 3 4 5; do
    am start -n com.termux/.app.TermuxActivity >/dev/null 2>&1; sleep 3
    case $(dumpsys window | grep mCurrentFocus=) in
      *com.termux/*) input keyevent 66; sleep 1; input text "$1"; input keyevent 66; return 0;; # Enter first: it clears anything half typed
    esac
    input keyevent 3; sleep 1
  done
  return 1
}
hide_keyboard() { case $(dumpsys input_method) in *mInputShown=true*) input keyevent 4; sleep 1;; esac; }
# Puts the full-screen app's settings in by its own Import screen. $1 is the settings file.
set_up_kiosk() {
  hide_keyboard
  pm clear uk.nktnet.webviewkiosk >/dev/null # a clean start, so its buttons are where we expect
  am start -n uk.nktnet.webviewkiosk/.MainActivity >/dev/null
  sleep 5
  # Find the way to Import Settings from wherever it is: look, take one step, look again.
  for step in $(seq 16); do
    seen=$(look)
    has() { [ -n "$(spot "$1")" ]; }
    press() { input tap $(spot "$1"); }
    if has "Import Settings"; then press "Paste your Base64 config string."; break
    elif has Import; then press Import
    elif has "Web Content"; then press Menu
    elif has Settings; then press Settings
    elif has Menu; then press Menu # the round button, after the page's own menu
    fi
    sleep 1
  done
  seen=
  sleep 1
  text=$(base64 -w 0 < "$1")
  # Android drops letters that arrive too fast, so type short pieces and check what landed. If any are missing, on-echo.sh starts over.
  for piece in $(echo "$text" | sed 's/.\{40\}/& /g'); do input text "$piece"; done
  sleep 2
  look | grep -qF "text=\"$text\"" || return 1
  hide_keyboard # it covers the button
  tap Import # the title says "Import Settings", so this is the button
  sleep 1
  [ -z "$(spot "Import Settings")" ] || return 1 # still open, so it wasn't accepted
  cmd package set-home-activity uk.nktnet.webviewkiosk/.HomeActivity >/dev/null
  am force-stop uk.nktnet.webviewkiosk
  input keyevent 3
}
