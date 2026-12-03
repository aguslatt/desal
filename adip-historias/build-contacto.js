// Historias (1080x1920) de la destacada "Contacto" de cada cuenta. Uso: node build-contacto.js
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const { C, GRAD, TRAZO, LOGO, fontCss, I } = require('./build-destacadas.js');

const ADIP = 'linear-gradient(90deg,#8A00B7 0%,#ED2995 30%,#FE801C 55%,#FFCB01 78%,#94C920 100%)';
const ico = (n, f) => `<div class="ico"><svg viewBox="0 0 240 240" width="74" height="74" fill="none" stroke="#000" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">${GRAD}${I[n](f)}</svg></div>`;
const card = (f) => (c) => `<div class="card">${ico(c.icon, f)}<div><div class="lab">${c.lab}</div>${c.rows.map(r=>`<div class="dat">${r}</div>`).join('')}${c.sub?`<div class="sub">${c.sub}</div>`:''}</div></div>`;
const barra = `<div class="barra">${[C.violeta,C.fucsia,C.naranja,C.amarillo,C.verde,C.negro].map(c=>`<i style="background:${c}"></i>`).join('')}</div>`;

const story = s => `<!doctype html><meta charset="utf-8"><style>${fontCss}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:#fff;font-family:Montserrat;position:relative;color:#000}
.barra{position:absolute;top:0;left:0;width:1080px;height:28px;display:flex}.barra i{flex:1}
.logo{position:absolute;top:260px;left:390px;width:300px}
.tit{position:absolute;top:452px;left:80px;right:80px;text-align:center;font-size:112px;line-height:1.02;font-weight:900;letter-spacing:-.02em}
.tit span{font-weight:300}
.trazo{position:absolute;top:${s.trazoTop||582}px;left:370px;width:340px}
.cards{position:absolute;top:${s.cardsTop||740}px;left:80px;right:80px;display:flex;flex-direction:column;gap:28px}
.card{background:#EFEFEF;border-radius:32px;padding:38px 40px;display:flex;gap:34px;align-items:center}
.ico{flex:none;width:128px;height:128px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center}
.lab{font-weight:800;font-size:27px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:8px}
.dat{font-weight:700;font-size:${s.datSize||46}px;line-height:1.2}
.sub{font-weight:500;font-size:32px;line-height:1.3;margin-top:6px}
.btn{position:absolute;bottom:${1920-1580}px;left:50%;transform:translateX(-50%);white-space:nowrap;background:#000;color:#fff;font-weight:700;font-size:38px;padding:28px 64px;border-radius:999px}
</style>${barra}<img class="logo" src="${LOGO}">
<div class="tit">${s.tit}</div>
<svg class="trazo" viewBox="0 0 400 120">${GRAD}<path d="${TRAZO}" fill="none" stroke="${s.trazo}" stroke-width="13" stroke-linecap="round"/></svg>
<div class="cards">${s.cards.map(card(s.f)).join('')}</div>
${s.btn?`<div class="btn">${s.btn}</div>`:''}`;

const G = 'url(#adip)';
const sets = {
  'equipoadip': [
    { id:'contacto-01', tit:'Hablemos.', trazo:G, f:G, btn:'Escribinos por WhatsApp', cards:[
      { icon:'chat', lab:'WhatsApp', rows:['+54 9 11 2781 5279'] },
      { icon:'telefono', lab:'Teléfonos', rows:['11 4393-0172 · 4393-9837','11 4393-9839 · 4393-9841'] },
      { icon:'mail', lab:'Mail', rows:['info@equipoadip.com.ar'] },
    ], datSize:42 },
    { id:'contacto-02', tit:'<span>Dónde</span> estamos.', trazoTop:694, cardsTop:850, trazo:G, f:G, cards:[
      { icon:'pin', lab:'Admisiones y administración', rows:['Av. Córdoba 950'], sub:'CABA' },
      { icon:'pin', lab:'Inclusión escolar y rehabilitación', rows:['Paraguay 930'], sub:'CABA' },
      { icon:'pin', lab:'CET y Programa Sociolaboral', rows:['Niceto Vega 5140'], sub:'Palermo, CABA' },
    ] },
  ],
  'equipoadiprrhh': [
    { id:'contacto-01', tit:'<span>¿Te</span> sumás?', trazo:'#000', f:C.amarillo, btn:'Cargá tu CV', cards:[
      { icon:'cv', lab:'Cargá tu CV', rows:['equipoadip.com.ar/carga-tu-cv'], },
      { icon:'mail', lab:'Mail', rows:['cv@equipoadip.com.ar'] },
      { icon:'pin', lab:'Dónde trabajamos', rows:['CABA y GBA'], sub:'Domicilio, escuela, consultorio y CET' },
    ], datSize:38 },
  ],
};
(async () => {
  const b = await chromium.launch();
  const pg = await (await b.newContext({ viewport:{ width:1080, height:1920 } })).newPage();
  for (const [cuenta, items] of Object.entries(sets)) {
    const dir = path.join(__dirname, 'historias', cuenta); fs.mkdirSync(dir, { recursive:true });
    for (const s of items) { await pg.setContent(story(s)); await pg.evaluate(() => document.fonts.ready);
      await pg.screenshot({ path: path.join(dir, s.id + '.png') }); }
  }
  await b.close();
})();
