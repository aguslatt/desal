#!/bin/sh
# usage: still.sh [-c Comp] t1 t2 ...   (seconds)
COMP=Charla
if [ "$1" = "-c" ]; then COMP=$2; shift 2; fi
mkdir -p out/st
for t in "$@"; do
  f=$(python3 -c "print(round($t*30))")
  npx remotion still src/index.ts $COMP out/st/s_$t.png --frame=$f --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --log=error 2>&1 | tail -3
done
