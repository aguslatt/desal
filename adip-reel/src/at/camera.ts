import track from './track.json';
import {CUTS, T, TE} from './data';
import {clamp, easeIO, easeOut, easeSoft, lerp, prog} from '../ui';

// Footage proxy is addressed on a 1080x1920 basis. The head position comes from a per-frame track,
// so the speaker stays put on screen across the jump cuts of the source.
export type Rect = {x: number; y: number; w: number; h: number; rt: number; rb: number};
export const FULL: Rect = {x: 0, y: 0, w: 1080, h: 1920, rt: 0, rb: 0};
export const ARC: Rect = {x: 500, y: 590, w: 510, h: 770, rt: 255, rb: 0};
export const PANEL: Rect = {x: 0, y: 760, w: 1080, h: 1160, rt: 64, rb: 0};
export const CIRC: Rect = {x: 470, y: 262, w: 540, h: 540, rt: 270, rb: 270};
export const PANEL2: Rect = {x: 0, y: 880, w: 1080, h: 1040, rt: 64, rb: 0};

// ---- scene clock ----
export const HOOK_END = CUTS[0]; // 2.233
export const DATE_OUT = T('así') - 0.12;
export const ROLE_IN = CUTS[1] - 0.22;
export const COURSE_IN = CUTS[2]; // swap hidden by the sweep
export const CERT_IN = CUTS[3] - 0.12;
export const HOURS_IN = T('representativo') - 0.25;
export const JOB_IN = CUTS[4] - 0.1;
export const CTA_IN = T('quedan') - 0.1;

type Kind = 'full' | 'arc' | 'panel' | 'circ' | 'panel2';
type Lay = {from: number; rect: Rect; morph: number; kind: Kind};
const LAYOUTS: Lay[] = [
  {from: HOOK_END, rect: ARC, morph: 0.01, kind: 'arc'},
  {from: DATE_OUT, rect: FULL, morph: 0.6, kind: 'full'},
  {from: ROLE_IN, rect: PANEL, morph: 0.55, kind: 'panel'},
  {from: COURSE_IN, rect: CIRC, morph: 0.01, kind: 'circ'},
  {from: CERT_IN, rect: FULL, morph: 0.6, kind: 'full'},
  {from: HOURS_IN, rect: PANEL2, morph: 0.55, kind: 'panel2'},
  {from: JOB_IN, rect: FULL, morph: 0.55, kind: 'full'},
];
/** The course block sits lower until the live-classes card comes in, then rises to make room. */
export const courseShift = (t: number) => 250 * (1 - prog(t, T('clases') - 0.4, 0.65, easeIO));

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
  const wgt: Record<Kind, number> = {full: 1, arc: 0, panel: 0, circ: 0, panel2: 0};
  for (const l of LAYOUTS) {
    if (t < l.from) break;
    const k = prog(t, l.from, l.morph, easeIO);
    rect = lr(rect, l.rect, k);
    (Object.keys(wgt) as Kind[]).forEach((key) => (wgt[key] = lerp(wgt[key], key === l.kind ? 1 : 0, k)));
    if (k < 1) break;
  }
  if (t >= COURSE_IN && t < CERT_IN) rect = {...rect, y: rect.y + courseShift(t)};
  return {rect, ...wgt};
};

// ---- camera inside the container ----
// s: scale · (ax, ay): where the tracked head sits inside the container · (ox, oy): offset from the head in source px
export type Pose = {s: number; ax: number; ay: number; ox?: number; oy?: number};
type Shot = {from: number; to: number; a: Pose; b: Pose; blend?: number};
const S = (from: number, to: number, a: Pose, b: Pose, blend = 0): Shot => ({from, to, a, b, blend});
const tCert = T('certificado') - 0.35;

export const SHOTS: Shot[] = [
  // hook: fast push-in, type lives on the wall behind her
  S(0, HOOK_END, {s: 1.3, ax: 540, ay: 770}, {s: 1.48, ax: 540, ay: 790}),
  // date: inside the arc
  S(HOOK_END, DATE_OUT, {s: 1.22, ax: 255, ay: 330}, {s: 1.32, ax: 255, ay: 330}),
  // "es tu momento": back to full frame, close
  S(DATE_OUT, ROLE_IN, {s: 1.42, ax: 540, ay: 800}, {s: 1.56, ax: 540, ay: 810}, 0.6),
  // role of the AT: footage under the black panel
  S(ROLE_IN, COURSE_IN, {s: 1.3, ax: 540, ay: 400}, {s: 1.4, ax: 540, ay: 400}, 0.55),
  // course: inside the circle
  S(COURSE_IN, CERT_IN, {s: 1.12, ax: 270, ay: 262}, {s: 1.2, ax: 270, ay: 262}),
  // certificate: face first, then reframe so the diploma she lifts is in frame
  S(CERT_IN, tCert, {s: 1.3, ax: 540, ay: 800}, {s: 1.36, ax: 540, ay: 800}, 0.6),
  S(tCert, HOURS_IN, {s: 1.46, ax: 540, ay: 800, ox: -175, oy: 110}, {s: 1.56, ax: 540, ay: 800, ox: -175, oy: 110}, 0.7),
  // 180 hours: under the second panel
  S(HOURS_IN, JOB_IN, {s: 1.34, ax: 540, ay: 330}, {s: 1.42, ax: 540, ay: 330}, 0.55),
  // job board + CTA: the source is already a close-up
  S(JOB_IN, CTA_IN, {s: 1.6, ax: 540, ay: 990}, {s: 1.7, ax: 540, ay: 990}, 0.55),
  S(CTA_IN, 40, {s: 1.7, ax: 540, ay: 990}, {s: 1.82, ax: 540, ay: 990}, 0.5),
];

const mix = (a: Pose, b: Pose, k: number): Pose => ({
  s: lerp(a.s, b.s, k),
  ax: lerp(a.ax, b.ax, k),
  ay: lerp(a.ay, b.ay, k),
  ox: lerp(a.ox ?? 0, b.ox ?? 0, k),
  oy: lerp(a.oy ?? 0, b.oy ?? 0, k),
});

/** Small digital punch on emphasis words: quickly in, slowly settles. */
const PUNCH_AT: [number, number][] = [
  [T('terapéutico,'.replace(',', '')), 0.04],
  [T('momento'), 0.05],
  [T('certificado'), 0.04],
  [T('empleo'), 0.05],
  [T('días'), 0.045],
  [T('info'), 0.05],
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

const shotPose = (sh: Shot, t: number) => mix(sh.a, sh.b, easeSoft(clamp((t - sh.from) / (sh.to - sh.from), 0, 1)));

export const poseAt = (t: number): Pose => {
  let i = SHOTS.findIndex((x) => t >= x.from && t < x.to);
  if (i < 0) i = t < SHOTS[0].from ? 0 : SHOTS.length - 1;
  const sh = SHOTS[i];
  let cur = shotPose(sh, t);
  if (sh.blend && i > 0) {
    // ease out of the previous shot's pose (used where the container morphs instead of cutting)
    const k = prog(t, sh.from, sh.blend, easeIO);
    if (k < 1) cur = mix(shotPose(SHOTS[i - 1], sh.from), cur, k);
  }
  return {...cur, s: cur.s * (1 + punch(t))};
};

const tr = track as {x: number[]; y: number[]; w: number[]};
export const headAt = (frame: number) => {
  const i = clamp(Math.round(frame), 0, tr.x.length - 1);
  return {x: tr.x[i], y: tr.y[i], w: tr.w[i]};
};

/** CSS transform for the footage inside a container of size (cw, ch). */
export const videoTransform = (pose: Pose, frame: number, cw: number, ch: number) => {
  const h = headAt(frame);
  // normalise by the head size of the shot, so wide and tight takes of the source match on screen
  const s = Math.max(1, (pose.s * 185) / h.w);
  let tx = pose.ax - (h.x + (pose.ox ?? 0)) * s;
  let ty = pose.ay - (h.y + (pose.oy ?? 0)) * s;
  tx = clamp(tx, Math.min(0, cw - 1080 * s), 0);
  ty = clamp(ty, Math.min(0, ch - 1920 * s), 0);
  return {tx, ty, s};
};
export const _t = {TE};
