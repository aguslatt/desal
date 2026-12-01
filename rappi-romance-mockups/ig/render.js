const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:2});
for(const bd of[0,1])for(const m of['posts','stories'])for(const pv of[1,0]){await p.goto('file://'+path.join(__dirname,'ig.html')+`?m=${m}&preview=${pv}&board=${bd}`);await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
 await p.screenshot({path:path.join(__dirname,`${bd?'board-':''}ig-${m}-${pv?'preview':'overlay'}.png`),omitBackground:!pv});}
await b.close()})();
