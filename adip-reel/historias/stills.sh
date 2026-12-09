#!/bin/sh
# uso: historias/stills.sh nombre t1 t2 ...  -> out/m/nombre.jpg (hoja de contacto)
n=$1; shift; fs=""
for t in "$@"; do
  f=$(python3 -c "print(round($t*30))")
  npx remotion still src/index.ts Matias out/m/s_$t.png --frame=$f --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --log=error 2>&1 | grep -i error
  fs="$fs out/m/s_$t.png"
done
python3 montage.py out/m/$n.jpg $fs
