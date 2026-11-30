const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});
for(const t of['romance','rappi'])for(const n of[1,2,3]){await p.goto('file://'+path.join(__dirname,'mockup.html')+`?t=${t}&p=${n}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:path.join(__dirname,`pieza-${n}-${t}.png`)});}
await b.close()})();
