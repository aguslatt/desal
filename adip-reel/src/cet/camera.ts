import {CUTS, TRACK, VOICE_END} from './data';
import {clamp, easeIO, easeOut, easeSoft, lerp, prog} from '../ui';

// Material base: 1620x2880 (grade + tone-map), mostrado a 1080x1920. Las coordenadas son del lienzo 1080x1920.
export type Rect = {x: number; y: number; w: number; h: number; rt: number; rb: number};
export const FULL: Rect = {x: 0, y: 0, w: 1080, h: 1920, rt: 0, rb: 0};
export const ARC: Rect = {x: 230, y: 292, w: 620, h: 720, rt: 310, rb: 0};
export const PANEL: Rect = {x: 0, y: 640, w: 1080, h: 1280, rt: 0, rb: 0};
export const INFO: Rect = {x: 0, y: 0, w: 1080, h: 800, rt: 0, rb: 56};
export const PANEL2: Rect = {x: 0, y: 610, w: 1080, h: 1310, rt: 0, rb: 0};

export const ARC_OUT = CUTS[0]; // 2.97
export const PANEL_IN = 13.0;
export const PANEL_OUT = CUTS[3] - 0.12; // 16.81
export const INFO_IN = 23.3;
export const INFO_OUT = 34.8;
export const PANEL2_IN = 40.95;
export const PANEL2_OUT = 45.5;

type Kind = 'arc' | 'info' | 'panel' | 'panel2' | 'full';
type Lay = {from: number; rect: Rect; morph: number; kind: Kind};
const LAYOUTS: Lay[] = [
  {from: -1, rect: ARC, morph: 0.01, kind: 'arc'},
  {from: ARC_OUT - 0.08, rect: FULL, morph: 0.62, kind: 'full'},
  {from: PANEL_IN, rect: PANEL, morph: 0.6, kind: 'panel'},
  {from: PANEL_OUT, rect: FULL, morph: 0.55, kind: 'full'},
  {from: INFO_IN, rect: INFO, morph: 0.65, kind: 'info'},
  {from: INFO_OUT, rect: FULL, morph: 0.6, kind: 'full'},
  {from: PANEL2_IN, rect: PANEL2, morph: 0.6, kind: 'panel2'},
  {from: PANEL2_OUT, rect: FULL, morph: 0.65, kind: 'full'},
];
const lr = (a: Rect, b: Rect, k: number): Rect => ({
  x: lerp(a.x, b.x, k),
  y: lerp(a.y, b.y, k),
  w: lerp(a.w, b.w, k),
  h: lerp(a.h, b.h, k),
  rt: lerp(a.rt, b.rt, k),
  rb: lerp(a.rb, b.rb, k),
});
export const layoutAt = (t: number) => {
  let rect = FULL;
  const w = {arc: 0, info: 0, panel: 0, panel2: 0};
  for (const l of LAYOUTS) {
    if (t < l.from) break;
    const k = prog(t, l.from, l.morph, easeIO);
    rect = lr(rect, l.rect, k);
    (Object.keys(w) as (keyof typeof w)[]).forEach((key) => (w[key] = lerp(w[key], l.kind === key ? 1 : 0, k)));
  }
  return {rect, ...w};
};

// ---- rostro de Liliana (seguimiento por plantilla, suavizado por toma) ----
const faceAt = (t: number) => {
  const tr = TRACK;
  if (t <= tr[0][0]) return {x: tr[0][1], y: tr[0][2], sc: tr[0][3]};
  for (let i = 1; i < tr.length; i++) {
    if (t <= tr[i][0]) {
      const a = tr[i - 1];
      const b = tr[i];
      const k = (t - a[0]) / Math.max(1e-4, b[0] - a[0]);
      return {x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k), sc: lerp(a[3], b[3], k)};
    }
  }
  const l = tr[tr.length - 1];
  return {x: l[1], y: l[2], sc: l[3]};
};

// ---- cámara dentro del contenedor ----
// s: escala sobre el material; (ax, ay): dónde queda el rostro dentro del contenedor; blend: fundido desde la toma anterior
type Shot = {from: number; s0: number; s1: number; ax?: number; ay: number; ay1?: number; blend?: number; follow?: number};
const SHOTS: Shot[] = [
  // presentación: ventana en arco
  {from: -1, s0: 1.3, s1: 1.38, ax: 385, ay: 330},
  // la sala (primero se ve la mesa de trabajo)
  {from: ARC_OUT - 0.08, s0: 1.0, s1: 1.05, ay: 900, blend: 0.62},
  {from: 5.3, s0: 1.12, s1: 1.2, ay: 990},
  {from: CUTS[1], s0: 1.04, s1: 1.09, ay: 960},
  {from: CUTS[2], s0: 1.2, s1: 1.25, ay: 1010},
  // edades: panel de color arriba
  {from: PANEL_IN, s0: 1.16, s1: 1.26, ay: 440, blend: 0.6},
  // etapa sensoriomotora
  {from: CUTS[3], s0: 1.08, s1: 1.14, ay: 1000, blend: 0.45},
  {from: 19.22, s0: 1.24, s1: 1.32, ay: 1060},
  // talleres: Liliana arriba, módulos abajo
  {from: CUTS[4], s0: 1.05, s1: 1.07, ay: 960},
  {from: INFO_IN, s0: 1.14, s1: 1.24, ay: 420, blend: 0.65},
  // carpetas: la cámara original se acerca al dibujo; no se interviene
  {from: INFO_OUT, s0: 1.0, s1: 1.0, ay: 900, blend: 0.6},
  // posibilidades de cada uno
  {from: PANEL2_IN, s0: 1.0, s1: 1.1, ay: 520, ay1: 470, blend: 0.6},
  // cierre: "Siempre mirando el potencial que puedan tener" -> se acerca despacio
  {from: PANEL2_OUT, s0: 1.08, s1: 1.14, ay: 1010, blend: 0.65},
  {from: CUTS[5], s0: 1.2, s1: 1.42, ay: 1040, ay1: 1010},
];

const PUNCH_AT: [number, number][] = [
  [8.06, 0.035],
  [21.34, 0.04],
];
const punch = (t: number) => {
  let s = 0;
  for (const [t0, amt] of PUNCH_AT) {
    const d = t - (t0 - 0.04);
    if (d < 0 || d > 1.1) continue;
    s += amt * (d < 0.14 ? easeOut(d / 0.14) : 1 - easeIO(clamp((d - 0.14) / 0.95, 0, 1)));
  }
  return s;
};

const shotTransform = (i: number, t: number, cw: number, ch: number) => {
  const sh = SHOTS[i];
  const to = SHOTS[i + 1]?.from ?? VOICE_END + 1.2;
  const p = clamp((t - sh.from) / (to - sh.from), 0, 1);
  const k = easeSoft(p);
  const s = lerp(sh.s0, sh.s1, k) * (1 + punch(t));
  const f = faceAt(clamp(t, 0, VOICE_END - 0.01));
  const ax = sh.ax ?? cw / 2;
  const ay = lerp(sh.ay, sh.ay1 ?? sh.ay, k);
  let tx = ax - f.x * s;
  let ty = ay - f.y * s;
  tx = clamp(tx, Math.min(0, cw - 1080 * s), 0);
  ty = clamp(ty, Math.min(0, ch - 1920 * s), 0);
  return {tx, ty, s};
};

/** Transformación CSS del material dentro de un contenedor (cw, ch). */
export const cameraAt = (t: number, cw: number, ch: number) => {
  let i = 0;
  for (let j = 0; j < SHOTS.length; j++) if (t >= SHOTS[j].from) i = j;
  const cur = shotTransform(i, t, cw, ch);
  const sh = SHOTS[i];
  if (sh.blend && i > 0 && t < sh.from + sh.blend) {
    const k = prog(t, sh.from, sh.blend, easeIO);
    const prev = shotTransform(i - 1, t, cw, ch);
    return {tx: lerp(prev.tx, cur.tx, k), ty: lerp(prev.ty, cur.ty, k), s: lerp(prev.s, cur.s, k)};
  }
  return cur;
};
