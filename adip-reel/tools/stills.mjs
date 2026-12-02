// uso: node tools/stills.mjs <Comp> t1 t2 ...  -> out/st/<Comp>_<t>.jpg  (un solo bundle para todos)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
const [comp, ...ts] = process.argv.slice(2);
const exe = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const composition = await selectComposition({serveUrl, id: comp, browserExecutable: exe});
for (const t of ts) {
  await renderStill({composition, serveUrl, output: `out/st/${comp}_${t}.jpg`, frame: Math.round(+t * 30), imageFormat: 'jpeg', jpegQuality: 85, browserExecutable: exe, scale: 0.4});
}
console.log('ok');
