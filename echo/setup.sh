#!/data/data/com.termux/files/usr/bin/bash
# Runs inside Termux on the display, started by on-echo.sh: setup.sh VERSION RUN-ID
# Installs Node if it's missing, unpacks Goosedeck and starts it. Family data is never touched.
version=$1
tell() { /system/bin/log -t goosedeck "$run $1"; }
run=$2
tell started
fail() { tell "failed $1"; exit 1; }
export DEBIAN_FRONTEND=noninteractive
home=~/goosedeck tmp=/data/local/tmp/goosedeck
mkdir -p $home/releases $home/data ~/.termux/boot
if ! node --version >/dev/null 2>&1; then
  tell "note Getting the engine that runs the screens. This can take a few minutes"
  ok=
  for try in 1 2 3; do
    apt-get update && apt-get -y -o Dpkg::Options::=--force-confnew full-upgrade &&
      apt-get -y -o Dpkg::Options::=--force-confnew install nodejs-lts && ok=1 && break
    sleep 5
  done
  [ $ok ] || fail "Couldn't download the engine. Check the Wi-Fi and run the installer again"
fi
tell "note Unpacking Goosedeck $version"
part=$home/releases/$version.part
rm -rf $part && mkdir -p $part && tar xzf $tmp/goosedeck.tar.gz -C $part || fail "Couldn't unpack Goosedeck"
pkill -f boot/start.sh; pkill -x node
rm -rf $home/releases/$version $home/trial $home/bad-version && mv $part $home/releases/$version
ln -sfn releases/$version $home/current
if [ -f $tmp/model.zip ]; then
  tell "note Adding speech, so the display can understand questions"
  new=$home/data/speech.new
  rm -rf $new && mkdir -p $new && /system/bin/unzip -qo $tmp/model.zip -d $new && mv $new/vosk-model-* $new/model &&
    /system/bin/unzip -qop $tmp/vosk.zip jni/armeabi-v7a/libvosk.so > $new/libvosk.so && rm -rf $home/data/speech && mv $new $home/data/speech ||
    { rm -rf $new; tell "note Speech couldn't be added, so questions to Claude have to be typed"; }
fi
if [ -f $tmp/english.zip ]; then # reads answers aloud
  tell "note Adding the voice"
  new=$home/data/voice.new
  rm -rf $new && mkdir -p $new/languages/English && /system/bin/unzip -qo $tmp/english.zip -d $new/languages/English &&
    v=$new/voices/slt && mkdir -p $v && /system/bin/unzip -qo $tmp/slt.zip 'data/*' -d $v && mv $v/data/* $v/ && rm -rf $v/data $v/16000 &&
    [ -f $v/voice.info ] && rm -rf $home/data/voice && mv $new $home/data/voice ||
    { rm -rf $new; tell "note The voice couldn't be added, so answers will only be shown"; }
fi
# The pass that lets the full-screen app in and keeps other apps out. The installer reads it from the log, which apps can't see.
[ -s $home/data/pass ] || (umask 077; head -c 16 /dev/urandom | od -An -tx1 | tr -d ' \n' > $home/data/pass)
tell "pass $(cat $home/data/pass)"
cp $tmp/installed.json $home/data/installed.json
cp $home/current/echo/start.sh ~/.termux/boot/start.sh && chmod 700 ~/.termux/boot/start.sh ~/goosedeck
setsid nohup ~/.termux/boot/start.sh >/dev/null 2>&1 &
tell done
