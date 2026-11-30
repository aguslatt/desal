const {chromium}=require('playwright');const path=require('path');
const f=n=>'file://'+path.join(__dirname,n);
(async()=>{const b=await chromium.launch();
let p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});
for(const t of['romance','rappi'])for(const n of[1,2,3]){await p.goto(f('mockup.html')+`?t=${t}&p=${n}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:path.join(__dirname,`pieza-${n}-${t}.png`)});}
p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:2});
for(const t of['romance','rappi','completo']){await p.goto(f('board.html')+`?t=${t}`);await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:path.join(__dirname,`board-${t}.png`)});}
await b.close()})();
