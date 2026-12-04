// Historias de Contacto con foto real en arco. Las fotos NO están en el repo:
// Uso: FOTOS=/ruta/a/fotos node build-contacto-fotos.js  (hablemos.jpg, sedes.jpg, sumate.jpg)
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const { C, GRAD, TRAZO, LOGO, fontCss } = require('./build-destacadas.js');
const F = process.env.FOTOS; const img = n => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(F, n)).toString('base64');

const css = `${fontCss}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;font-family:Montserrat;position:relative;color:#000;overflow:hidden;background:#fff}
.deco{position:absolute;inset:0;width:1080px;height:1920px}
.logo{position:absolute;top:260px;left:390px;width:300px}
.arco{position:absolute;left:150px;top:440px;width:780px;border-radius:390px 390px 44px 44px;background-size:cover}
.tz{position:absolute;left:60px}
.wrap{position:absolute;left:80px;right:80px;text-align:center}
.tit{font-size:124px;line-height:1;font-weight:900;letter-spacing:-.035em}.tit span{font-weight:300}
.big{font-weight:900;letter-spacing:-.02em;line-height:1.05}
.sm{font-weight:600;font-size:36px;line-height:1.35}
.row{display:flex;gap:26px;align-items:center;text-align:left;margin-top:22px}
.row i{flex:none;width:44px;height:44px;border-radius:50%}
.row b{display:block;font-weight:900;font-size:50px;letter-spacing:-.02em;line-height:1.05}.row span{font-weight:500;font-size:32px}`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const story = s => `<!doctype html><meta charset="utf-8"><style>${css}</style><body>
<svg class="deco" viewBox="0 0 1080 1920">${s.dots}</svg>
<img class="logo" src="${LOGO}">
<div class="arco" style="height:${s.h}px;background-image:url(${img(s.foto)});background-position:${s.pos};${s.zoom ? 'background-size:' + s.zoom : ''}"></div>
<svg class="tz" style="top:${440 + s.h - 120}px" viewBox="0 0 400 120" width="400"><path d="${TRAZO}" fill="none" stroke="${s.trazo}" stroke-width="16" stroke-linecap="round"/></svg>
<div class="wrap" style="top:${440 + s.h + 56}px">${s.body}</div>`;

const sets = {
  equipoadip: {
    'contacto-01': story({ foto:'hablemos.jpg', pos:'50% 30%', h:740, trazo:C.amarillo,
      dots: dot(930, 700, 290, C.fucsia) + dot(120, 1010, 90, C.amarillo) + dot(1000, 1120, 46, C.verde),
      body:`<div class="tit">Hablemos.</div><div class="big" style="font-size:96px;color:${C.fucsia};margin-top:22px">11 2781 5279</div>
        <div class="sm" style="margin-top:10px">WhatsApp · Tel. 11 4393-0172<br>info@equipoadip.com.ar</div>` }),
    'contacto-02': story({ foto:'sedes.jpg', pos:'50% 62%', h:600, trazo:C.fucsia,
      dots: dot(930, 700, 290, C.verde) + dot(120, 900, 90, C.naranja) + dot(1000, 1000, 46, C.fucsia),
      body:`<div class="tit" style="font-size:104px"><span>Dónde</span> estamos.</div><div style="margin:8px 0 0 70px">
        <div class="row"><i style="background:${C.violeta}"></i><div><b>Av. Córdoba 950</b><span>Admisiones y administración</span></div></div>
        <div class="row"><i style="background:${C.verde}"></i><div><b>Paraguay 930</b><span>Inclusión escolar y rehabilitación</span></div></div>
        <div class="row"><i style="background:${C.naranja}"></i><div><b>Niceto Vega 5140, Palermo</b><span>CET y Programa Sociolaboral</span></div></div></div>` }),
  },
  equipoadiprrhh: {
    'contacto-01': story({ foto:'sumate.jpg', pos:'50% 52%', zoom:'175%', h:740, trazo:C.verde,
      dots: dot(930, 700, 290, C.violeta) + dot(120, 1010, 90, C.naranja) + dot(1000, 1120, 46, C.amarillo),
      body:`<div class="tit"><span>¿Te</span> sumás?</div><div class="big" style="font-size:54px;color:${C.violeta};margin-top:26px">equipoadip.com.ar/carga-tu-cv</div>
        <div class="sm" style="margin-top:12px">o escribinos a cv@equipoadip.com.ar</div>` }),
  },
};
(async () => {
  const b = await chromium.launch();
  const pg = await (await b.newContext({ viewport:{ width:1080, height:1920 } })).newPage();
  const out = [];
  for (const [cuenta, items] of Object.entries(sets)) {
    const dir = path.join(__dirname, 'historias-fotos', cuenta); fs.mkdirSync(dir, { recursive:true });
    for (const [id, html] of Object.entries(items)) { await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
      const f = path.join(dir, id + '.png'); await pg.screenshot({ path: f }); out.push(f); }
  }
  await pg.setViewportSize({ width: 1720, height: 1000 });
  await pg.setContent(`<body style="margin:0;background:#777;display:flex;gap:20px;padding:20px">${out.map(f => `<img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}" style="width:540px;border-radius:24px">`).join('')}`);
  await pg.waitForFunction(() => [...document.images].every(i => i.complete));
  await pg.screenshot({ path: path.join(__dirname, 'historias-fotos/vista-previa-contacto.jpg'), type:'jpeg', quality:88 });
  await b.close();
})();
