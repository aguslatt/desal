// Genera las portadas de destacadas (1080x1920) de @equipoadip y @equipoadiprrhh + vista previa.
// Uso: node build-destacadas.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const C = { violeta:'#8A00B7', fucsia:'#ED2995', naranja:'#FE801C', amarillo:'#FFCB01', verde:'#94C920',
  gris:'#EFEFEF', negro:'#000000', blanco:'#FFFFFF', tNaranja:'#FFE6D2', tFucsia:'#FBD4EA', tAmarillo:'#FFF0B8' };
const FONTS = path.resolve(__dirname, '../adip-reel/public/fonts');
const LOGO = 'data:image/png;base64,' + fs.readFileSync(path.resolve(__dirname, '../adip-reel/public/brand/logo-color.png')).toString('base64');
const fontCss = [300,400,500,600,700,800,900].map(w => {
  const b = fs.readFileSync(`${FONTS}/montserrat-latin-${w}-normal.woff2`).toString('base64');
  return `@font-face{font-family:Montserrat;font-weight:${w};src:url(data:font/woff2;base64,${b}) format('woff2');}`;
}).join('\n');

const TRAZO = 'M10 96 C 70 98, 120 92, 156 74 C 196 54, 204 16, 178 12 C 150 8, 146 54, 182 76 C 220 98, 300 98, 390 92';
const GRAD = `<defs><linearGradient id="adip" x1="0" x2="1" y1="0" y2="0">
<stop offset="0" stop-color="#8A00B7"/><stop offset=".3" stop-color="#ED2995"/><stop offset=".55" stop-color="#FE801C"/>
<stop offset=".78" stop-color="#FFCB01"/><stop offset="1" stop-color="#94C920"/></linearGradient></defs>`;

// Íconos duotono: trazo negro + detalle relleno (f) en el color del área. viewBox 240.
const I = {
  chat: f => `<path d="M36 74a30 30 0 0 1 30-30h108a30 30 0 0 1 30 30v60a30 30 0 0 1-30 30h-64l-40 36v-36h-4a30 30 0 0 1-30-30Z"/>
    <g fill="${f}" stroke="none"><circle cx="82" cy="104" r="13"/><circle cx="120" cy="104" r="13"/><circle cx="158" cy="104" r="13"/></g>`,
  escuela: f => `<path d="M120 58V26"/><path d="M120 26l32 11-32 11Z" fill="${f}"/><rect x="50" y="112" width="140" height="88" rx="6"/>
    <path d="M38 114l82-56 82 56"/><rect x="103" y="150" width="34" height="50" fill="${f}"/>`,
  personas: f => `<circle cx="88" cy="80" r="31" fill="${f}"/><path d="M32 198c0-52 108-52 108 0"/>
    <circle cx="174" cy="108" r="22"/><path d="M150 198c0-36 58-36 58 0"/>`,
  paleta: f => `<path d="M120 40C66 40 30 78 30 122c0 46 38 78 82 78 20 0 26-14 18-28-8-16 4-30 22-30h24c22 0 34-18 34-36 0-38-40-66-90-66Z"/>
    <g fill="${f}"><circle cx="80" cy="106" r="14"/><circle cx="122" cy="82" r="14"/><circle cx="166" cy="98" r="14"/></g><circle cx="78" cy="152" r="12"/>`,
  maletin: f => `<rect x="36" y="84" width="168" height="112" rx="14"/><path d="M92 84V64a10 10 0 0 1 10-10h36a10 10 0 0 1 10 10v20"/>
    <path d="M36 132h168"/><rect x="105" y="116" width="30" height="32" rx="7" fill="${f}"/>`,
  movimiento: f => `<circle cx="120" cy="60" r="27" fill="${f}"/><path d="M48 88c34 34 110 34 144 0"/><path d="M120 114v48"/><path d="M82 210l38-48 38 48"/>`,
  bloques: f => `<rect x="40" y="124" width="76" height="76" rx="9"/><rect x="124" y="124" width="76" height="76" rx="9" fill="${f}"/>
    <rect x="82" y="40" width="76" height="76" rx="9"/><circle cx="120" cy="78" r="13" fill="${f}"/>`,
  pensar: f => `<rect x="38" y="36" width="164" height="112" rx="56"/><g fill="currentColor" stroke="none"><circle cx="88" cy="92" r="9"/><circle cx="120" cy="92" r="9"/><circle cx="152" cy="92" r="9"/></g>
    <circle cx="86" cy="176" r="15" fill="${f}"/><circle cx="56" cy="208" r="9" fill="${f}"/>`,
  brujula: f => `<circle cx="120" cy="120" r="86"/><path d="M120 58l24 62H96Z" fill="${f}"/><path d="M96 120l24 62 24-62"/>`,
  evaluacion: f => `<rect x="52" y="54" width="136" height="156" rx="14"/><rect x="90" y="34" width="60" height="38" rx="11" fill="${f}"/><path d="M86 136l24 24 44-50"/>`,
  birrete: f => `<path d="M68 126v38c0 26 104 26 104 0v-38"/><path d="M120 54l98 46-98 46-98-46Z" fill="${f}"/><path d="M218 100v54"/>`,
  pin: f => `<path d="M120 214s-66-66-66-114a66 66 0 0 1 132 0c0 48-66 114-66 114Z"/><circle cx="120" cy="100" r="25" fill="${f}"/>`,
  telefono: f => `<path d="M62 36h34l18 50-26 18c12 26 26 40 52 52l18-26 50 18v34c0 14-10 24-24 24C108 206 34 132 34 60c0-14 12-24 28-24Z"/><circle cx="170" cy="70" r="20" fill="${f}"/>`,
  casa: f => `<path d="M30 118l90-76 90 76"/><path d="M56 100v102h128V100"/><rect x="102" y="140" width="36" height="62" fill="${f}"/>`,
  mail: f => `<rect x="30" y="58" width="180" height="128" rx="16"/><path d="M38 70l82 62 82-62"/><circle cx="192" cy="64" r="20" fill="${f}"/>`,
  cv: f => `<rect x="54" y="30" width="132" height="180" rx="14"/><circle cx="120" cy="90" r="22" fill="${f}"/><path d="M88 144h64M88 174h64"/>`,
};
const icon = (name, f, st='#000') => `<svg viewBox="0 0 240 240" width="640" height="640" fill="none" stroke="${st}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">${GRAD}${I[name](f)}</svg>`;

// Ícono grande directo sobre el color del servicio (st = trazo, f = detalle)
const W='#FFFFFF', K='#000000';
const principal = [
  { id:'01-admisiones',  nombre:'Admisiones',  bg:C.gris,      icon:'chat',       st:K, f:'url(#adip)' },
  { id:'02-inclusion',   nombre:'Inclusión',   bg:C.verde,     icon:'escuela',    st:K, f:W },
  { id:'03-at',          nombre:'AT',          bg:C.violeta,   icon:'personas',   st:W, f:C.amarillo },
  { id:'04-cet',         nombre:'CET',         bg:C.naranja,   icon:'paleta',     st:K, f:W },
  { id:'05-sociolaboral',nombre:'Sociolaboral',bg:C.tNaranja,  icon:'maletin',    st:K, f:C.naranja },
  { id:'06-terapias',    nombre:'Terapias',    bg:C.fucsia,    icon:'movimiento', st:W, f:W },
  { id:'07-temprana',    nombre:'Temprana',    bg:C.tFucsia,   icon:'bloques',    st:K, f:C.fucsia },
  { id:'08-tcc',         nombre:'TCC',         bg:C.amarillo,  icon:'pensar',     st:K, f:W },
  { id:'09-vocacion',    nombre:'Vocación',    bg:C.tAmarillo, icon:'brujula',    st:K, f:C.amarillo },
  { id:'10-evaluaciones',nombre:'Evaluación',  bg:C.gris,      icon:'evaluacion', st:K, f:K },
  { id:'11-campus',      nombre:'Campus',      bg:C.negro,     icon:'birrete',    st:W, f:C.amarillo },
  { id:'12-sedes',       nombre:'Sedes',       bg:C.gris,      icon:'pin',        st:K, f:'url(#adip)' },
  { id:'13-contacto',    nombre:'Contacto',    bg:C.gris,      icon:'telefono',   st:K, f:'url(#adip)' },
  { id:'14-nosotros',    nombre:'Nosotros',    bg:C.blanco,    logo:true },
];
const rrhh = [
  { id:'01-sumate',  nombre:'Sumate',      bg:C.gris,    icon:'cv',         st:K, f:'url(#adip)' },
  { id:'02-at',      nombre:'AT',          bg:C.violeta, icon:'personas',   st:W, f:C.amarillo },
  { id:'03-ie',      nombre:'Inclusión',   bg:C.verde,   icon:'escuela',    st:K, f:W },
  { id:'04-tcc',     nombre:'TCC',         bg:C.amarillo,icon:'pensar',     st:K, f:W },
  { id:'05-rd',      nombre:'Domicilio',   bg:C.fucsia,  icon:'casa',       st:W, f:W },
  { id:'06-rc',      nombre:'Consultorio', bg:C.fucsia,  icon:'movimiento', st:W, f:W },
  { id:'07-cet',     nombre:'CET',         bg:C.naranja, icon:'paleta',     st:K, f:W },
  { id:'08-et',      nombre:'Temprana',    bg:C.tFucsia, icon:'bloques',    st:K, f:C.fucsia },
  { id:'09-contacto',nombre:'Contacto',    bg:C.gris,    icon:'telefono',   st:K, f:'url(#adip)' },
  { id:'10-nosotros',nombre:'Nosotros',    bg:C.blanco,  logo:true },
];

function inner(p) {
  if (p.logo) return `<img src="${LOGO}" style="width:600px">`;
  return `<div style="color:${p.st};display:flex">${icon(p.icon,p.f,p.st)}</div>`;
}
const page = p => `<!doctype html><meta charset="utf-8"><style>${fontCss}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;background:${p.bg};font-family:Montserrat;display:flex;align-items:center;justify-content:center}</style>${inner(p)}`;

const preview = sets => `<!doctype html><meta charset="utf-8"><style>${fontCss}
*{margin:0;box-sizing:border-box}body{width:1500px;background:#fff;font-family:Montserrat;padding:60px 70px}
h2{font-weight:800;font-size:34px;margin:0 0 6px}p{font-weight:500;font-size:20px;color:#626161;margin-bottom:34px}
.row{display:flex;flex-wrap:wrap;gap:34px 30px;margin-bottom:70px}.h{width:164px;text-align:center;font-weight:500;font-size:20px}
.c{width:164px;height:164px;border-radius:50%;border:2px solid #d9d9d9;padding:7px;margin-bottom:10px}
.c div{width:100%;height:100%;border-radius:50%;background-size:150px;background-position:center}</style>
${sets.map(s=>`<h2>${s.cuenta}</h2><p>${s.desc}</p><div class="row">${s.items.map(p=>`<div class="h"><div class="c"><div style="background-image:url(${s.dir}/${p.id}.png)"></div></div>${p.nombre}</div>`).join('')}</div>`).join('')}`;

const main = async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{ width:1080, height:1920 }, deviceScaleFactor:1 });
  const pg = await ctx.newPage();
  const sets = [
    { cuenta:'@equipoadip', desc:'Una destacada por servicio, cada una en su color.', dir:'destacadas/equipoadip', items:principal },
    { cuenta:'@equipoadiprrhh', desc:'Una destacada por área de búsqueda, en el color del área.', dir:'destacadas/equipoadiprrhh', items:rrhh },
  ];
  for (const s of sets) {
    fs.mkdirSync(path.join(__dirname, s.dir), { recursive:true });
    for (const p of s.items) {
      await pg.setContent(page(p)); await pg.evaluate(() => document.fonts.ready);
      await pg.screenshot({ path: path.join(__dirname, s.dir, p.id + '.png') });
    }
  }
  const pv = await (await browser.newContext({ viewport:{ width:1500, height:800 }, deviceScaleFactor:2 })).newPage();
  fs.writeFileSync(path.join(__dirname, '_preview.html'), preview(sets));
  await pv.goto('file://' + path.join(__dirname, '_preview.html'));
  await pv.evaluate(() => document.fonts.ready);
  await pv.screenshot({ path: path.join(__dirname, 'destacadas/vista-previa.png'), fullPage:true });
  fs.unlinkSync(path.join(__dirname, '_preview.html'));
  await browser.close();
};
module.exports = { C, GRAD, TRAZO, LOGO, fontCss, I };
if (require.main === module) main();
