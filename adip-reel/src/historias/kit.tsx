import React from 'react';
import {interpolate, spring} from 'remotion';
import {easeIn, easeIO, easeOut, prog} from '../ui';
import {FPS} from './data';

// Paleta Equipo ADIP (manual v2). CET = naranja; violeta como acento; crema = tinte naranja.
export const K = {
  orange: '#FE801C',
  violet: '#8A00B7',
  cream: '#FFE6D2',
  ink: '#000000',
  white: '#FFFFFF',
  yellow: '#FFCB01',
  pink: '#ED2995',
  green: '#94C920',
};
export const FONT = "'Montserrat', sans-serif";

export const pop = (t: number, t0: number, damping = 11) =>
  t < t0 ? 0 : spring({frame: (t - t0) * FPS, fps: FPS, config: {damping, mass: 0.6, stiffness: 170}});

/** Franja tipografica: bloque de color que se abre de izquierda a derecha con el texto subiendo. */
export const Strip: React.FC<{
  t: number;
  t0: number;
  t1: number;
  x?: number; // izquierda; si falta, centrado en cx
  cx?: number;
  y: number;
  size: number;
  bg?: string;
  fg?: string;
  rot?: number;
  weight?: number;
  impact?: boolean; // entra con golpe de escala
  upper?: boolean;
  pad?: [number, number];
  ls?: number;
  children: React.ReactNode;
}> = ({t, t0, t1, x, cx, y, size, bg = K.white, fg = K.ink, rot = 0, weight = 900, impact, upper = true, pad, ls = -0.01, children}) => {
  if (t < t0 || t > t1 + 0.2) return null;
  const p = prog(t, t0, 0.32, easeOut);
  const q = prog(t, t1, 0.16, easeIn);
  const rise = prog(t, t0 + 0.04, 0.38, easeOut);
  const sc = impact ? interpolate(pop(t, t0, 9), [0, 1], [1.28, 1]) : 1;
  const [px, py] = pad ?? [size * 0.24, size * 0.1];
  const centered = x === undefined;
  return (
    <div
      style={{
        position: 'absolute',
        left: centered ? cx ?? 540 : x,
        top: y,
        transformOrigin: centered ? '50% 50%' : '0% 50%',
        transform: `${centered ? 'translateX(-50%) ' : ''}rotate(${rot}deg) scale(${sc})`,
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: `${ls}em`,
        textTransform: upper ? 'uppercase' : 'none',
        whiteSpace: 'nowrap',
        color: fg,
        clipPath: `inset(0 ${q > 0 ? 0 : (1 - p) * 100}% 0 ${q * 100}%)`,
      }}
    >
      <div style={{background: bg, padding: `${py}px ${px}px ${py * 1.15}px`, overflow: 'hidden'}}>
        <div style={{transform: `translateY(${(1 - rise) * 105}%)`}}>{children}</div>
      </div>
    </div>
  );
};

/** El "trazo" de ADIP: una linea continua con un bucle, dibujada progresivamente. */
export const TRAZO = 'M10 96 C 70 98, 120 92, 156 74 C 196 54, 204 16, 178 12 C 150 8, 146 54, 182 76 C 220 98, 300 98, 390 92';
export const Trazo: React.FC<{t: number; t0: number; t1: number; x: number; y: number; w: number; color?: string; rot?: number; sw?: number}> = ({
  t,
  t0,
  t1,
  x,
  y,
  w,
  color = K.orange,
  rot = 0,
  sw = 13,
}) => {
  if (t < t0 || t > t1 + 0.3) return null;
  const p = prog(t, t0, 0.7, easeIO);
  const q = prog(t, t1, 0.25, easeIn);
  return (
    <svg viewBox="0 0 400 120" width={w} height={(w * 120) / 400} style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: `rotate(${rot}deg)`}}>
      <path d={TRAZO} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p + q * -1} />
    </svg>
  );
};

/** Insignia circular ("cabeza") con ilustracion duotono y etiqueta. */
export const Badge: React.FC<{
  t: number;
  t0: number;
  t1: number;
  cx: number;
  cy: number;
  r?: number;
  label?: string;
  bg?: string;
  labelBg?: string;
  labelFg?: string;
  tilt?: number;
  children: React.ReactNode;
}> = ({t, t0, t1, cx, cy, r = 92, label, bg = K.white, labelBg = K.ink, labelFg = K.white, tilt = 0, children}) => {
  if (t < t0 || t > t1 + 0.2) return null;
  const p = pop(t, t0);
  const q = prog(t, t1, 0.16, easeIn);
  const s = p * (1 - q);
  const bob = Math.sin((t - t0) * 2.6) * 4;
  return (
    <div style={{position: 'absolute', left: cx - r, top: cy - r + bob, width: r * 2, transform: `scale(${s}) rotate(${tilt + (1 - p) * -18}deg)`, transformOrigin: '50% 50%'}}>
      <div style={{width: r * 2, height: r * 2, borderRadius: '50%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg viewBox="0 0 100 100" width={r * 1.5} height={r * 1.5} style={{overflow: 'visible'}}>
          {children}
        </svg>
      </div>
      {label && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: r * 2 - 30,
            transform: `translateX(-50%) rotate(${-tilt - 3}deg)`,
            background: labelBg,
            color: labelFg,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 32,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            padding: '8px 18px 9px',
            whiteSpace: 'nowrap',
            lineHeight: 1,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

// ---------- Ilustraciones minimalistas (trazo negro + relleno naranja) ----------
const S = {stroke: K.ink, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};

export const IcoMusica: React.FC<{t: number}> = ({t}) => {
  const b = Math.sin(t * 7) * 3;
  return (
    <g transform={`translate(0 ${b})`}>
      <path d="M42 72 V26 L80 18 V64" {...S} strokeWidth={6} />
      <path d="M42 34 L80 26" {...S} strokeWidth={6} />
      <ellipse cx="31" cy="73" rx="12" ry="9.5" {...S} fill={K.orange} transform="rotate(-18 31 73)" />
      <ellipse cx="69" cy="65" rx="12" ry="9.5" {...S} fill={K.orange} transform="rotate(-18 69 65)" />
    </g>
  );
};

export const IcoPulsera: React.FC<{t: number}> = ({t}) => {
  const cols = [K.orange, K.white, K.violet, K.orange, K.white, K.yellow, K.orange, K.white, K.violet, K.white, K.orange, K.yellow];
  return (
    <g transform={`rotate(${t * 40} 50 50)`}>
      <circle cx="50" cy="50" r="30" {...S} strokeWidth={3} />
      {cols.map((c, i) => {
        const a = (i / cols.length) * Math.PI * 2;
        return <circle key={i} cx={50 + Math.cos(a) * 30} cy={50 + Math.sin(a) * 30} r="7.6" {...S} strokeWidth={4} fill={c} />;
      })}
    </g>
  );
};

export const IcoPez: React.FC<{t: number}> = ({t}) => {
  const w = Math.sin(t * 6) * 9;
  return (
    <g transform={`translate(${Math.sin(t * 2.2) * 3} 4)`}>
      <path d={`M70 50 L${90} ${34 + w * 0.4} L${90} ${66 + w * 0.4} Z`} {...S} fill={K.orange} />
      <path d="M14 50 C 28 26, 58 26, 72 50 C 58 74, 28 74, 14 50 Z" {...S} fill={K.orange} />
      <circle cx="31" cy="45" r="4" fill={K.ink} />
      <path d="M46 40 C 52 46, 52 54, 46 60" {...S} strokeWidth={4} />
      <circle cx="16" cy={22 - ((t * 14) % 14)} r="3.5" {...S} strokeWidth={3} opacity={1 - ((t * 14) % 14) / 14} />
      <circle cx="26" cy={14 - ((t * 14 + 7) % 14)} r="2.5" {...S} strokeWidth={3} opacity={1 - ((t * 14 + 7) % 14) / 14} />
    </g>
  );
};

export const IcoTortuga: React.FC<{t: number}> = ({t}) => {
  const h = Math.sin(t * 2.5) * 2.5;
  return (
    <g transform="translate(-2 2)">
      <path d="M26 66 V76 M40 66 V78 M60 66 V78 M72 66 V76" {...S} strokeWidth={7} />
      <path d="M18 64 L9 68" {...S} />
      <circle cx={86 + h} cy="54" r="9" {...S} fill={K.white} />
      <circle cx={89 + h} cy="52" r="2.2" fill={K.ink} />
      <path d="M16 66 C 16 30, 80 30, 80 66 Z" {...S} fill={K.orange} />
      <path d="M36 66 L42 42 M60 66 L54 42 M30 50 H66" {...S} strokeWidth={4} />
    </g>
  );
};

export const IcoLorito: React.FC<{t: number}> = ({t}) => {
  const tilt = Math.sin(t * 3) * 5;
  return (
    <g>
      <path d="M40 76 L30 96 M50 80 L46 98" {...S} strokeWidth={6} />
      <path d="M18 84 H84" {...S} />
      <ellipse cx="48" cy="58" rx="18" ry="25" {...S} fill={K.orange} />
      <path d="M40 46 C 32 58, 38 74, 50 78" {...S} strokeWidth={4} />
      <g transform={`rotate(${tilt} 54 40)`}>
        <circle cx="54" cy="28" r="15" {...S} fill={K.orange} />
        <path d="M66 22 C 82 22, 82 40, 68 40 C 70 34, 70 28, 66 22 Z" {...S} fill={K.white} />
        <circle cx="57" cy="24" r="3" fill={K.ink} />
        <path d="M46 14 L42 5 M53 12 L53 3" {...S} strokeWidth={4} />
      </g>
    </g>
  );
};

/** Mate con bombilla; los terrones de azucar caen cuando lo dice (sugarAt). */
export const IcoMate: React.FC<{t: number; sugarAt?: number}> = ({t, sugarAt}) => {
  const st = (k: number) => {
    const ph = (t * 0.7 + k) % 1;
    return {opacity: Math.sin(ph * Math.PI), transform: `translate(0 ${-ph * 10})`};
  };
  const cube = (delay: number, x: number, rot: number) => {
    if (sugarAt === undefined) return null;
    const p = prog(t, sugarAt + delay, 0.38, easeIn);
    if (p <= 0 || p >= 1) return null;
    return <rect x={x} y={-22 + p * 62} width="13" height="13" rx="2" {...S} strokeWidth={4} fill={K.white} transform={`rotate(${rot + p * 80} ${x + 6} ${-16 + p * 62})`} />;
  };
  return (
    <g transform="translate(-4 4)">
      <path d="M34 20 C 30 14, 38 12, 34 5" {...S} strokeWidth={4} opacity={st(0).opacity} transform={st(0).transform} />
      <path d="M46 18 C 42 12, 50 10, 46 3" {...S} strokeWidth={4} opacity={st(0.5).opacity} transform={st(0.5).transform} />
      {cube(0, 36, 10)}
      {cube(0.22, 46, -20)}
      <path d="M58 44 L82 8" {...S} strokeWidth={6} />
      <path d="M28 46 C 20 70, 32 92, 50 92 C 68 92, 80 70, 72 46 Z" {...S} fill={K.orange} />
      <ellipse cx="50" cy="46" rx="22" ry="7" {...S} fill={K.white} />
      <path d="M34 66 C 40 72, 60 72, 66 66" {...S} strokeWidth={4} />
    </g>
  );
};
