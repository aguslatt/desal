// Historias (1080x1920) de la destacada "Contacto" de cada cuenta. Uso: node build-contacto.js
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const { C, GRAD, TRAZO, LOGO, fontCss } = require('./build-destacadas.js');
const K = '#000', W = '#fff';

// Personaje = arco (cuerpo) + cabeza (círculo)
const fig = (x, base, w, h, body, head = body) => { const r = w / 2, top = base - h, hr = w * 0.4;
  return `<path d="M${x - r} ${base}V${top + r}a${r} ${r} 0 0 1 ${w} 0V${base}Z" fill="${body}"/><circle cx="${x}" cy="${top - hr - 10}" r="${hr}" fill="${head}"/>`; };
const deco = body => `<svg class="deco" viewBox="0 0 1080 1920">${GRAD}${body}</svg>`;
const trazo = (color, w = 420) => `<svg viewBox="0 0 400 120" width="${w}" style="display:block">${GRAD}<path d="${TRAZO}" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round"/></svg>`;
const barra = `<div class="barra">${[C.violeta,C.fucsia,C.naranja,C.amarillo,C.verde,C.negro].map(c=>`<i style="background:${c}"></i>`).join('')}</div>`;

const css = `${fontCss}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;font-family:Montserrat;position:relative;color:#000;overflow:hidden}
.deco{position:absolute;inset:0;width:1080px;height:1920px}
.barra{position:absolute;top:0;left:0;width:1080px;height:28px;display:flex;z-index:2}.barra i{flex:1}
.logo{position:absolute;top:260px;left:390px;width:300px}
.wrap{position:absolute;left:80px;right:80px}
.tit{font-size:168px;line-height:.98;font-weight:900;letter-spacing:-.035em}.tit span{font-weight:300}
.pill{display:inline-block;font-weight:800;font-size:27px;letter-spacing:.06em;text-transform:uppercase;padding:10px 24px;border-radius:999px}
.card{border-radius:32px;padding:38px 44px}
.big{font-weight:900;letter-spacing:-.02em;line-height:1}
.sub{font-weight:500;font-size:34px;line-height:1.3}
.band{position:absolute;left:0;width:1080px;padding:30px 80px 0;overflow:hidden}
.band .st{font-weight:700;font-size:48px;line-height:1.2;margin-top:12px}
.band .n{font-weight:900;font-size:190px;line-height:.9;letter-spacing:-.04em}`;
const doc = body => `<!doctype html><meta charset="utf-8"><style>${css}</style>${body}`;

const hablemos = doc(`<body style="background:${C.gris}">${barra}
${deco(fig(880, 1970, 250, 250, K, 'url(#adip)'))}
<img class="logo" src="${LOGO}">
<div class="wrap" style="top:440px"><div class="tit">Hablemos.</div><div style="margin-top:14px">${trazo('url(#adip)')}</div></div>
<div class="wrap" style="top:790px;display:flex;flex-direction:column;gap:26px">
  <div class="card" style="background:#000;color:#fff"><span class="pill" style="background:#fff;color:#000">WhatsApp</span>
    <div class="big" style="font-size:112px;margin-top:22px">11 2781 5279</div><div class="sub" style="margin-top:12px">Escribinos: +54 9 11 2781 5279</div></div>
  <div class="card" style="background:#fff"><span class="pill" style="background:#000;color:#fff">Teléfonos</span>
    <div class="big" style="font-size:54px;margin-top:22px;line-height:1.25;font-weight:800">11 4393-0172 · 4393-9837<br>11 4393-9839 · 4393-9841</div></div>
  <div class="card" style="background:#fff;width:fit-content"><span class="pill" style="background:#000;color:#fff">Mail</span>
    <div class="big" style="font-size:46px;margin-top:22px;font-weight:800">info@equipoadip.com.ar</div></div>
</div>`);

const band = (top, h, bg, disc, lab, st, n, sub) => `<div class="band" style="top:${top}px;height:${h}px;background:${bg}">
  <svg style="position:absolute;right:-110px;top:${(340 - 420) / 2}px" width="420" height="420" viewBox="0 0 420 420">${GRAD}<circle cx="210" cy="210" r="210" fill="${disc}"/></svg>
  <div style="position:relative"><span class="pill" style="background:#000;color:#fff">${lab}</span><div class="st">${st}</div><div class="n">${n}</div>${sub ? `<div class="sub" style="margin-top:6px;font-weight:600">${sub}</div>` : ''}</div></div>`;
const sedes = doc(`<body style="background:#fff">${barra}<img class="logo" src="${LOGO}">
<div class="wrap" style="top:424px;text-align:center"><div class="tit" style="font-size:100px"><span>Dónde</span> estamos.</div></div>
${band(560, 340, C.gris, 'url(#adip)', 'Admisiones y administración', 'Av. Córdoba', '950')}
${band(900, 340, C.verde, C.fucsia, 'Inclusión escolar y rehabilitación', 'Paraguay', '930')}
${band(1240, 680, C.naranja, C.tNaranja, 'CET y Programa Sociolaboral', 'Niceto Vega', '5140', 'Palermo')}`);

const sumas = doc(`<body style="background:${C.gris}">${barra}
${deco(fig(120, 1970, 190, 250, C.violeta) + fig(322, 1970, 170, 170, C.verde) + fig(520, 1970, 200, 300, C.amarillo) + fig(736, 1970, 180, 200, C.fucsia) + fig(950, 1970, 190, 260, C.naranja))}
<img class="logo" src="${LOGO}">
<div class="wrap" style="top:440px"><div class="tit"><span>¿Te</span><br>sumás?</div><div style="margin-top:14px">${trazo('#000')}</div></div>
<div class="wrap" style="top:950px;display:flex;flex-direction:column;gap:26px">
  <div class="card" style="background:#000;color:#fff"><span class="pill" style="background:#fff;color:#000">Cargá tu CV</span>
    <div class="big" style="font-size:45px;margin-top:22px;font-weight:800">equipoadip.com.ar/carga-tu-cv</div></div>
  <div class="card" style="background:#fff"><span class="pill" style="background:#000;color:#fff">Mail</span>
    <div class="big" style="font-size:54px;margin-top:22px;font-weight:800">cv@equipoadip.com.ar</div></div>
</div>`);

const sets = { 'equipoadip': { 'contacto-01': hablemos, 'contacto-02': sedes }, 'equipoadiprrhh': { 'contacto-01': sumas } };
(async () => {
  const b = await chromium.launch();
  const pg = await (await b.newContext({ viewport:{ width:1080, height:1920 } })).newPage();
  const out = [];
  for (const [cuenta, items] of Object.entries(sets)) {
    const dir = path.join(__dirname, 'historias', cuenta); fs.mkdirSync(dir, { recursive:true });
    for (const [id, html] of Object.entries(items)) { await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
      const f = path.join(dir, id + '.png'); await pg.screenshot({ path: f }); out.push(f); }
  }
  await pg.setViewportSize({ width: 1720, height: 1000 });
  await pg.setContent(`<body style="margin:0;background:#777;display:flex;gap:20px;padding:20px">${out.map(f => `<img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}" style="width:540px;border-radius:24px">`).join('')}`);
  await pg.waitForFunction(() => [...document.images].every(i => i.complete));
  await pg.screenshot({ path: path.join(__dirname, 'historias/vista-previa-contacto.png') });
  await b.close();
})();
