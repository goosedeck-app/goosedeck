#!/bin/bash
# Builds echo/say, which reads text aloud on the display: tools/build-say.sh ZIG RHVOICE_SOURCE
# RHVOICE_SOURCE is https://github.com/RHVoice/RHVoice at 1.18.5, with the submodules under external/libs/boost.
# RHVoice is GPL-3.0, so echo/say is too.
set -eu
zig=$1 src=$(cd "$2" && pwd) echo=$(cd "$(dirname "$0")/../echo" && pwd)
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT; cd "$work"
mkdir boost core o
for d in "$src"/external/libs/boost/libs/{*,*/*}/include; do if [ -d "$d" ]; then cp -r "$d/." boost/; fi; done
printf 'const char CONFIG_PATH[] = "", DATA_PATH[] = "";\n' > "$src/src/core/config.h"
printf '#pragma once\n#define ENABLE_SONIC 0\n#define ENABLE_PKG 0\nconst char VERSION[] = "1.18.5";\n' > "$src/src/include/core/config.h"
flags="-target arm-linux-musleabihf -mcpu=cortex_a53 -O2 -fno-sanitize=all -w -DRHVOICE -D_LIBCPP_ENABLE_CXX17_REMOVED_UNARY_BINARY_FUNCTION"
for d in src/include src/core src/hts_engine src/third-party/utf8 src/third-party/rapidxml; do flags="$flags -I$src/$d"; done
flags="$flags -I$work/boost"
{ sed -n '/^src=\[/,/\]/p' "$src/src/core/SConscript" | grep -oE '[a-z_0-9]+\.cpp' | sed "s|^|$src/src/core/|"; echo "$src/src/lib/lib.cpp"; ls "$src"/src/hts_engine/HTS_*.c | grep -v audio; echo "$echo/say.cpp"; } |
  xargs -P 6 -I{} sh -c 'case $1 in *.cpp) "$2" c++ -std=c++17 $3 -c "$1" -o "o/$(basename "$1").o";; *) "$2" cc $3 -c "$1" -o "o/$(basename "$1").o";; esac' _ {} "$zig" "$flags"
"$zig" c++ $flags -static -s o/*.o -o "$echo/say"
