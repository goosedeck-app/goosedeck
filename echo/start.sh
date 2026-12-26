#!/data/data/com.termux/files/usr/bin/sh
# Termux:Boot runs this when the display turns on. It keeps Goosedeck running, and undoes an update that won't start.
command -v termux-wake-lock >/dev/null && termux-wake-lock
cd "${GOOSEDECK_HOME:-$HOME/goosedeck}" || exit 1
export GOOSEDECK_DATA="$PWD/data"
# The server stops if another app already has its port, so it also has to be still running.
healthy() {
  for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
    sleep 2
    [ "$(curl -s -m 3 "http://127.0.0.1:${PORT:-8088}/api/health")" = "{\"version\":\"$1\"}" ] && kill -0 $server 2>/dev/null && return 0
  done
  return 1
}
while true; do
  node current/server.js > screens.log 2>&1 &
  server=$!
  if [ -f trial ]; then
    new=$(basename "$(readlink current)")
    if healthy "$new"; then
      cp current/echo/start.sh "$HOME/.termux/boot/start.sh" 2>/dev/null
      rm -f trial
    else
      kill $server 2>/dev/null
      echo "$new" > bad-version
      ln -sfn "$(cat trial)" current
      rm -f trial
      echo "$(date): version $new did not start, so the old one is back" >> updates.log
    fi
  fi
  wait $server
  sleep 3
done
