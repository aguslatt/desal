// Render del video CET 2026.
//   node render.js still 0.5 3 12      -> out/still_*.jpg en esos segundos
//   node render.js seg <k> <n>         -> out/seg_k.mp4 (parte k de n, para renderizar en paralelo)
const {chromium} = require('playwright');
const {spawn} = require('child_process');
const path = require('path');
const fs = require('fs');
const FPS = 30;
const OUT = path.join(__dirname, 'out');
const PAGE = process.env.PAGE || 'index.html', PRE = process.env.PRE || '';

(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const [mode, ...args] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({viewport: {width: 1080, height: 1920}});
  page.on('console', m => m.type() === 'error' && console.error(m.text()));
  await page.goto('file://' + path.join(__dirname, PAGE));
  await page.waitForFunction('window.READY');
  const total = await page.evaluate('window.TOTAL');
  console.log('duracion', total);

  fs.writeFileSync(path.join(OUT, PRE + 'info.json'), JSON.stringify(await page.evaluate('({total:window.TOTAL,ch:window.CH,close:window.CLOSE})')));
  if (mode === 'info') {
  } else if (mode === 'still') {
    for (const t of args) {
      await page.evaluate(x => window.seek(x), +t);
      await page.screenshot({path: path.join(OUT, `still_${t}.jpg`), type: 'jpeg', quality: 80});
    }
  } else {
    const k = +args[0], n = +args[1];
    const frames = Math.round(total * FPS);
    const a = Math.floor(frames * k / n), b = Math.floor(frames * (k + 1) / n);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', path.join(OUT, `${PRE}seg_${k}.mp4`)], {stdio: ['pipe', 'inherit', 'inherit']});
    for (let i = a; i < b; i++) {
      await page.evaluate(x => window.seek(x), i / FPS);
      const buf = await page.screenshot({type: 'jpeg', quality: 94});
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
