#!/bin/bash
# Builds echo/listen from echo/listen.c. Only needed when listen.c changes.
#   tools/build-listen.sh ZIG VOSK-AAR FOLDER
# ZIG is the zig program (tested with 0.13.0), VOSK-AAR is the file named in installer/components.json, and FOLDER holds
# libc.so, libm.so and libdl.so copied from a display: adb pull /system/lib/libc.so FOLDER/
set -eu
export MSYS_NO_PATHCONV=1 # Git Bash on Windows would rewrite the /system path below
cd "$(dirname "$0")/../echo"
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
unzip -qo "$2" jni/armeabi-v7a/libvosk.so -d "$work"
cp listen.c "$work/"; cp "$3"/lib{c,m,dl}.so "$work/"; out=$PWD/listen; cd "$work"
"$1" cc -target arm-linux-android -mcpu=cortex_a53 -marm -O2 -fPIC -ffreestanding -fno-stack-protector -fno-sanitize=all -fno-exceptions -fno-unwind-tables -c listen.c -o listen.o
"$1" ld.lld -pie -s --hash-style=both -dynamic-linker /system/bin/linker -z noexecstack -e _start -o listen listen.o jni/armeabi-v7a/libvosk.so libc.so libm.so libdl.so
cp listen "$out"
