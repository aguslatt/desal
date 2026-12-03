// Tres direcciones creativas para las portadas de destacadas (muestra). Uso: node build-conceptos.js
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const { C, GRAD, TRAZO, fontCss } = require('./build-destacadas.js');
const W = '#fff', K = '#000';
const ADIP = 'linear-gradient(90deg,#8A00B7 0%,#ED2995 30%,#FE801C 55%,#FFCB01 78%,#94C920 100%)';

// Personaje = arco (cuerpo) + cabeza (círculo). x = centro, base = y del piso.
const fig = (x, base, w, h, body, head = body) => {
  const r = w / 2, top = base - h, hr = w * 0.4;
  return `<path d="M${x - r} ${base}V${top + r}a${r} ${r} 0 0 1 ${w} 0V${base}Z" fill="${body}"/><circle cx="${x}" cy="${top - hr - 8}" r="${hr}" fill="${head}"/>`;
};
const trazo = (x, y, w, color, sw = 13) => `<g transform="translate(${x} ${y}) scale(${w / 400})"><path d="${TRAZO}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/></g>`;
const svg = (bg, body) => `<svg viewBox="0 0 400 400" style="background:${bg}">${GRAD}${body}</svg>`;

const A = [
  ['Inclusión', svg(C.verde, fig(100, 420, 84, 150, K) + fig(194, 420, 100, 215, W) + fig(284, 420, 78, 110, C.amarillo))],
  ['AT', svg(C.violeta, fig(160, 430, 130, 215, W) + fig(268, 430, 92, 140, C.amarillo) +
    `<path d="M108 300C150 368 268 372 318 318" fill="none" stroke="${C.fucsia}" stroke-width="26" stroke-linecap="round"/>`)],
  ['CET', svg(C.naranja, `<circle cx="318" cy="92" r="92" fill="${C.amarillo}"/>` + fig(150, 430, 120, 190, K) +
    `<path d="M196 292C250 286 300 262 318 222c14-34-22-50-36-24-12 24 14 50 58 52" fill="none" stroke="${W}" stroke-width="22" stroke-linecap="round"/>`)],
  ['Terapias', svg(C.fucsia, `<circle cx="200" cy="74" r="40" fill="${C.amarillo}"/>` +
    `<path d="M104 150C110 262 290 262 296 150" fill="none" stroke="${W}" stroke-width="44" stroke-linecap="round"/>` + fig(200, 440, 110, 190, W))],
  ['Contacto', svg(C.gris, fig(138, 430, 120, 180, K) +
    `<path d="M214 70h110a36 36 0 0 1 36 36v54a36 36 0 0 1-36 36h-52l-44 40v-40h-14a36 36 0 0 1-36-36v-54a36 36 0 0 1 36-36Z" fill="url(#adip)"/>
     <g fill="${W}"><circle cx="232" cy="134" r="12"/><circle cx="270" cy="134" r="12"/><circle cx="308" cy="134" r="12"/></g>`)],
];

const tipo = (bg, fg, tz, lines) => `<div class="tipo" style="background:${bg};color:${fg}">${lines.map(l => `<span class="fit">${l}</span>`).join('')}
  <svg viewBox="0 0 400 120" style="width:52%;margin-top:2%">${GRAD}<path d="${TRAZO}" fill="none" stroke="${tz}" stroke-width="16" stroke-linecap="round"/></svg></div>`;
const B = [
  ['Inclusión', tipo(C.verde, K, W, ['INCLU', 'SIÓN'])],
  ['AT', tipo(C.violeta, W, C.amarillo, ['AT'])],
  ['CET', tipo(C.naranja, K, W, ['CET'])],
  ['Terapias', tipo(C.fucsia, W, C.amarillo, ['TERA', 'PIAS'])],
  ['Contacto', tipo(C.gris, K, 'url(#adip)', ['HOLA.'])],
];

const foto = (bg, disc, tz) => svg(bg, `<circle cx="250" cy="170" r="150" fill="${disc}"/>
  <path d="M96 420V214a104 104 0 0 1 208 0V420Z" fill="#CFCFCF"/>
  <circle cx="200" cy="226" r="46" fill="#A9A9A9"/><path d="M118 420c0-150 164-150 164 0Z" fill="#A9A9A9"/>` + trazo(40, 300, 170, tz, 22));
const Cc = [
  ['Inclusión', foto(C.verde, W, K)], ['AT', foto(C.violeta, C.amarillo, W)], ['CET', foto(C.naranja, C.amarillo, K)],
  ['Terapias', foto(C.fucsia, C.tFucsia, W)], ['Contacto', foto(C.gris, W, 'url(#adip)')],
];

const row = (letra, nombre, desc, items) => `<section><h2><b>${letra}</b>${nombre}</h2><p>${desc}</p><div class="row">${items.map(([n, h]) => `<div class="h"><div class="c"><div class="cv">${h}</div></div>${n}</div>`).join('')}</div></section>`;
const html = `<!doctype html><meta charset="utf-8"><style>${fontCss}
*{margin:0;box-sizing:border-box}body{width:1500px;background:#fff;font-family:Montserrat;padding:56px 70px 20px}
section{margin-bottom:64px}h2{font-weight:900;font-size:38px;display:flex;align-items:center;gap:18px;margin-bottom:8px}
h2 b{width:58px;height:58px;border-radius:50%;background:#000;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:30px}
p{font-weight:500;font-size:22px;color:#626161;margin-bottom:30px;max-width:1200px;line-height:1.3}
.row{display:flex;gap:36px}.h{width:236px;text-align:center;font-weight:600;font-size:22px}
.c{width:236px;height:236px;border-radius:50%;border:3px solid #d9d9d9;padding:9px;margin-bottom:12px}
.cv{width:100%;height:100%;border-radius:50%;overflow:hidden}.cv svg{display:block;width:100%;height:100%}
.tipo{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;line-height:1;letter-spacing:-.03em}
.fit{display:block;white-space:nowrap;font-size:40px}.tipo svg{height:auto!important}</style>
${row('A', 'Personajes', 'Cada destacada es una escena con personajes hechos de arco + cabeza, las dos formas del manual. Se reconoce el servicio por lo que hacen y por el color.', A)}
${row('B', 'Tipografía gigante', 'El nombre ocupa todo el círculo en Montserrat Black, con el trazo de firma. La más clara de leer; no necesita explicación.', B)}
${row('C', 'Foto real en arco', 'Una persona real recortada dentro del arco, con círculo de color detrás y el trazo. Lo gris es el lugar de la foto: necesito fotos reales de cada servicio.', Cc)}
<script>document.fonts.ready.then(()=>{document.querySelectorAll('.tipo').forEach(t=>{const target=t.clientWidth*(t.querySelectorAll('.fit').length>1?.66:.74);
t.querySelectorAll('.fit').forEach(s=>{s.style.fontSize=(40*target/s.getBoundingClientRect().width)+'px'})});document.body.dataset.ok=1})</script>`;

(async () => {
  const b = await chromium.launch();
  const pg = await (await b.newContext({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 2 })).newPage();
  const f = path.join(__dirname, '_c.html'); fs.writeFileSync(f, html);
  await pg.goto('file://' + f); await pg.waitForSelector('body[data-ok]');
  await pg.screenshot({ path: path.join(__dirname, 'conceptos/tres-direcciones.png'), fullPage: true });
  fs.unlinkSync(f); await b.close();
})();
