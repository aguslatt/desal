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
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;font-family:Montserrat;position:relative;color:#000;overflow:hidden;background:#fff}
.deco{position:absolute;inset:0;width:1080px;height:1920px}
.logo{position:absolute;top:260px;left:390px;width:300px}
.wrap{position:absolute;left:80px;right:80px}
.tit{font-size:150px;line-height:.98;font-weight:900;letter-spacing:-.035em;text-align:center}.tit span{font-weight:300}
.glo{position:absolute;border-radius:96px;padding:50px 68px 54px}
.glo::after{content:"";position:absolute;bottom:-34px;width:90px;height:90px;background:inherit;border-radius:14px;transform:rotate(45deg) skew(12deg,12deg)}
.glo.l::after{left:110px}.glo.r::after{right:110px}
.glo .k{font-weight:600;font-size:36px;position:relative;z-index:1}
.glo .v{font-weight:900;letter-spacing:-.025em;line-height:1.05;margin-top:8px;position:relative;z-index:1}
.glo .s{font-weight:600;font-size:34px;margin-top:10px;position:relative;z-index:1}
.sede{position:absolute;width:640px}.sede .st{font-weight:700;font-size:56px;line-height:1.1}
.sede .n{font-weight:900;font-size:170px;line-height:.92;letter-spacing:-.04em}.sede .l{font-weight:500;font-size:34px;line-height:1.25;margin-top:10px}`;
const doc = body => `<!doctype html><meta charset="utf-8"><style>${css}</style><body>${body}`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const pin = (x, y, c, inner = '#fff') => `<g transform="translate(${x - 100} ${y - 256})"><path d="M100 256S0 156 0 100a100 100 0 0 1 200 0c0 56-100 156-100 156Z" fill="${c}"/><circle cx="100" cy="100" r="38" fill="${inner}"/></g>`;

const hablemos = doc(`
${deco(dot(1040, 720, 100, C.violeta) + dot(60, 1010, 54, C.naranja) + dot(1000, 1420, 70, C.tFucsia) + dot(150, 1700, 150, C.tAmarillo) + dot(900, 1760, 90, C.tNaranja))}
<img class="logo" src="${LOGO}">
<div class="wrap" style="top:430px"><div class="tit">Hablemos.</div></div>
<div class="glo l" style="left:60px;top:650px;width:850px;background:${C.fucsia};color:#fff;transform:rotate(-3deg)">
  <div class="k">Escribinos por WhatsApp</div><div class="v" style="font-size:112px">11 2781 5279</div></div>
<div class="glo r" style="left:190px;top:990px;width:830px;background:${C.amarillo};transform:rotate(2.5deg)">
  <div class="k">Llamanos</div><div class="v" style="font-size:104px">11 4393-0172</div><div class="s">4393-9837 · 4393-9839 · 4393-9841</div></div>
<div class="glo l" style="left:60px;top:1350px;width:800px;background:${C.verde};transform:rotate(-2deg)">
  <div class="k">O mandanos un mail</div><div class="v" style="font-size:54px;letter-spacing:-.01em">info@equipoadip.com.ar</div></div>`);

const glo = (side, left, top, w, bg, fg, rot, k, v, size, sub) => `<div class="glo ${side}" style="left:${left}px;top:${top}px;width:${w}px;background:${bg};color:${fg};transform:rotate(${rot}deg)">
  <div class="k">${k}</div><div class="v" style="font-size:${size}px">${v}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;

const sedes = doc(`
${deco(dot(1040, 720, 100, C.amarillo) + dot(60, 1010, 54, C.fucsia) + dot(1010, 1440, 70, C.tAmarillo) + dot(150, 1700, 150, C.tFucsia) + dot(900, 1760, 90, C.tNaranja))}
<img class="logo" src="${LOGO}">
<div class="wrap" style="top:430px"><div class="tit" style="font-size:104px"><span>Dónde</span> estamos.</div></div>
${glo('l', 60, 650, 880, C.violeta, '#fff', -3, 'Admisiones y administración', 'Av. Córdoba 950', 78)}
${glo('r', 150, 950, 870, C.verde, '#000', 2.5, 'Inclusión escolar y rehabilitación', 'Paraguay 930', 86)}
${glo('l', 60, 1260, 900, C.naranja, '#000', -2, 'CET y Programa Sociolaboral', 'Niceto Vega 5140', 76, 'Palermo')}`);

const sumas = doc(`
${deco(dot(1040, 720, 100, C.verde) + dot(60, 1040, 54, C.amarillo) + dot(1010, 1440, 70, C.tFucsia) + dot(150, 1700, 150, C.tNaranja) + dot(900, 1760, 90, C.tAmarillo))}
<img class="logo" src="${LOGO}">
<div class="wrap" style="top:430px"><div class="tit"><span>¿Te</span> sumás?</div></div>
${glo('l', 60, 650, 860, C.violeta, '#fff', -3, 'Cargá tu CV en', 'equipoadip.com.ar<br>/carga-tu-cv', 72)}
${glo('r', 170, 1010, 850, C.naranja, '#000', 2.5, 'O escribinos a', 'cv@equipoadip.com.ar', 58)}
${glo('l', 60, 1290, 800, C.fucsia, '#fff', -2, 'Trabajamos en', 'CABA y GBA', 96, 'Domicilio, escuela, consultorio y CET')}`);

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
