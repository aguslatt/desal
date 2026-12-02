import React from 'react';
import {Img, staticFile} from 'remotion';
import {Label, PaletteBar, Rise, Trazo, Wipe, abs, K, FONT} from '../charla/kit';
import {clamp, easeIO, easeIn, easeOut, lerp, prog} from '../ui';
import {OUTRO_AT, T, TE} from './data';
import {ARC_OUT, INFO_OUT, PANEL_OUT, PANEL2_OUT} from './camera';

export const TINT = '#FFE6D2'; // tinte naranja del manual (familia CET)

const back = (x: number) => {
  // easeOutBack: llega, se pasa apenas y asienta
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const pop = (t: number, t0: number, dur = 0.5) => {
  const p = clamp((t - t0) / dur, 0, 1);
  return p <= 0 ? 0 : back(p);
};

export const BOIL = 'url(#boil)';
export const BOIL_S = 'url(#boilS)';

/** Resaltado "pintado con fibra": un bloque de color de bordes irregulares que se pinta detrás del texto. */
const Mark: React.FC<{t: number; t0: number; t1?: number; color: string; textColor?: string; pad?: [number, number]; children: React.ReactNode}> = ({
  t,
  t0,
  t1,
  color,
  textColor = K.ink,
  pad = [20, 4],
  children,
}) => {
  const p = prog(t, t0 - 0.1, 0.5, easeIO);
  const q = t1 !== undefined ? prog(t, t1, 0.32, easeIn) : 0;
  if (p <= 0 || q >= 1) return null;
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: `${pad[1]}px ${pad[0]}px`, color: textColor}}>
      <span
        style={{
          position: 'absolute',
          inset: '-2px -4px',
          background: color,
          borderRadius: 12,
          filter: BOIL,
          transformOrigin: q > 0 ? '100% 50%' : '0% 50%',
          transform: `scaleX(${q > 0 ? 1 - q : p}) rotate(-0.6deg)`,
        }}
      />
      <span style={{position: 'relative'}}>
        <Rise t={t} t0={t0} t1={t1}>
          {children}
        </Rise>
      </span>
    </span>
  );
};

/** Trazo de fibra a pantalla completa: pinta la pantalla en zigzag (y, en modo "pass", se despinta). */
export const Scribble: React.FC<{t: number; t0: number; dur?: number; mode: 'pass' | 'cover' | 'reveal'; color: string; flip?: boolean}> = ({
  t,
  t0,
  dur = 0.9,
  mode,
  color,
  flip,
}) => {
  if (t < t0 - 0.02 || (mode !== 'cover' && t > t0 + dur + 0.1)) return null;
  const half = dur / 2;
  const head = mode === 'reveal' ? 1 : prog(t, t0, mode === 'cover' ? dur : half, easeIO);
  const tail = mode === 'cover' ? 0 : prog(t, mode === 'reveal' ? t0 : t0 + half, mode === 'reveal' ? dur : half, easeIO);
  const pts: string[] = [];
  let i = 0;
  for (let y = -160; y <= 2100; y += 190, i++) {
    const x = i % 2 === 0 ? -260 : 1340;
    pts.push(`${i === 0 ? 'M' : 'L'}${x} ${y + (i % 3) * 22}`);
  }
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none', filter: BOIL, transform: flip ? 'scaleX(-1)' : undefined}}>
      <path d={pts.join(' ')} pathLength={1} fill="none" stroke={color} strokeWidth={330} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${Math.max(0, head - tail)} 3`} strokeDashoffset={-tail} />
    </svg>
  );
};

/** Logo oficial, fijo durante todo el video: arriba al centro, sin recuadro (versión negra sobre el panel naranja, como indica el manual). */
export const LogoFijo: React.FC<{t: number; dark?: number}> = ({t, dark = 0}) => {
  const p = prog(t, 0.45, 0.5, easeOut);
  const q = prog(t, OUTRO_AT - 0.3, 0.25, easeIn);
  if (p <= 0 || q >= 1) return null;
  return <Img src={staticFile('brand/logo-color.png')} style={{position: 'absolute', left: 540 - 100, top: 250, width: 200, opacity: p * (1 - q), filter: dark > 0.5 ? 'brightness(0)' : undefined, transform: `translateY(${(1 - p) * -14}px)`}} />;
};

/** Foto real en una tarjeta con borde blanco, apenas torcida, con una cabeza de color detrás. */
export const FotoCard: React.FC<{t: number; t0: number; t1: number; src: string; left: number; top: number; w: number; h: number; rot?: number; color?: string}> = ({
  t,
  t0,
  t1,
  src,
  left,
  top,
  w,
  h,
  rot = 3,
  color = K.orange,
}) => {
  const p = pop(t, t0, 0.55);
  const q = prog(t, t1, 0.28, easeIn);
  if (p <= 0 || q >= 1) return null;
  const k = p * (1 - q);
  const zoom = lerp(1.0, 1.1, prog(t, t0, t1 - t0 + 0.3, (x) => x));
  return (
    <div style={{position: 'absolute', left, top, width: w, height: h, transform: `rotate(${lerp(rot * 3.5, rot, Math.min(1, p))}deg) scale(${k})`, transformOrigin: '60% 100%'}}>
      <div style={{position: 'absolute', right: -46, top: -54, width: 150, height: 150, borderRadius: 150, background: color, filter: BOIL_S}} />
      <div style={{position: 'absolute', inset: -12, borderRadius: 30, background: K.white, filter: BOIL_S}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 20, overflow: 'hidden'}}>
        <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '45% 45%', transform: `scale(${zoom})`}} />
      </div>
    </div>
  );
};

/** Círculo ("cabeza" del sistema ADIP) que aparece con rebote y se va encogiendo. */
const Dot: React.FC<{t: number; t0: number; t1?: number; x: number; y: number; d: number; color: string; children?: React.ReactNode}> = ({
  t,
  t0,
  t1,
  x,
  y,
  d,
  color,
  children,
}) => {
  const p = pop(t, t0);
  const q = t1 !== undefined ? prog(t, t1, 0.28, easeIn) : 0;
  if (p <= 0 || q >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - d / 2,
        top: y - d / 2,
        width: d,
        height: d,
        borderRadius: d,
        background: color,
        transform: `scale(${p * (1 - q)})`,
        filter: BOIL_S,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT,
        fontWeight: 800,
        color: K.ink,
      }}
    >
      {children}
    </div>
  );
};

// =====================================================================
// 1 · PRESENTACIÓN — arco + zócalo
// =====================================================================
export const Zocalo: React.FC<{t: number}> = ({t}) => {
  const t0 = 0.35;
  const out = ARC_OUT - 0.3;
  if (t < t0 - 0.05 || t > out + 0.6) return null;
  return (
    <>
      <div style={abs(80, 1118, {fontSize: 92, fontWeight: 900, color: K.ink, letterSpacing: '-0.04em', lineHeight: 1})}>
        <Mark t={t} t0={t0} t1={out} color={K.orange} pad={[24, 10]}>
          Liliana
        </Mark>
      </div>
      <div style={abs(80, 1240, {fontSize: 34, fontWeight: 700, color: K.ink, letterSpacing: '-0.005em', lineHeight: 1})}>
        <Mark t={t} t0={t0 + 0.18} t1={out + 0.04} color={K.white} pad={[18, 10]}>
          Directora del Centro Educativo Terapéutico
        </Mark>
      </div>
      <div style={abs(80, 1304, {fontSize: 26, fontWeight: 800, color: K.ink, letterSpacing: '0.18em', lineHeight: 1})}>
        <Mark t={t} t0={t0 + 0.32} t1={out + 0.08} color={K.white} pad={[18, 9]}>
          EQUIPO ADIP
        </Mark>
      </div>
      <Trazo t={t} t0={t0 + 0.5} t1={out} left={450} top={1120} w={230} color={K.orange} dur={0.85} id="tzz" />
    </>
  );
};

// =====================================================================
// 2 · LA SALA — "los más chiquitines de nuestro CET"
// =====================================================================
export const LogoBug: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  const p = prog(t, t0, 0.6, easeOut);
  const q = prog(t, t1, 0.35, easeIn);
  if (p <= 0 || q >= 1) return null;
  return (
    <Img
      src={staticFile('brand/logo-color.png')}
      style={{position: 'absolute', right: 72, top: 256, width: 220, opacity: p * (1 - q), transform: `translateY(${(1 - p) * -18}px)`}}
    />
  );
};

export const Sala: React.FC<{t: number}> = ({t}) => {
  const tMas = T('más');
  const tChi = T('chiquitines');
  const out1 = T('nuestro') + 0.25;
  // CET -> Centro Educativo Terapéutico
  const tCet = T('cet') - 0.12;
  const tOpen = tCet + 1.15;
  const out2 = 11.0;
  const open = prog(t, tOpen, 0.75, easeIO);
  const q2 = prog(t, out2, 0.32, easeIn);
  const rows = [
    {ini: 'C', rest: 'entro', x0: 104, y1: 376},
    {ini: 'E', rest: 'ducativo', x0: 262, y1: 462},
    {ini: 'T', rest: 'erapéutico', x0: 404, y1: 548},
  ];
  const hop = (i: number) => {
    const d = t - (tChi + 0.25 + i * 0.11);
    if (d < 0) return {s: 0, y: 0};
    const s = pop(t, tChi + 0.25 + i * 0.11, 0.4);
    const y = -Math.abs(Math.sin(d * 5.2)) * 30 * Math.exp(-d * 1.5);
    return {s, y};
  };
  const dq = prog(t, out1 - 0.05, 0.22, easeIn);
  const blk = prog(t, tCet - 0.1, 0.5, easeIO);
  return (
    <>
      <div style={abs(80, 290, {fontSize: 48, fontWeight: 400, color: K.ink, letterSpacing: '0.04em', lineHeight: 1})}>
        <Mark t={t} t0={tMas - 0.2} t1={out1} color={K.white} pad={[18, 9]}>
          LOS MÁS
        </Mark>
      </div>
      <div style={abs(80, 366, {fontSize: 100, fontWeight: 900, color: K.ink, letterSpacing: '-0.045em', lineHeight: 1})}>
        <Mark t={t} t0={tChi - 0.1} t1={out1} color={K.orange} pad={[22, 12]}>
          CHIQUITINES
        </Mark>
      </div>

      {t > tCet - 0.4 && q2 < 1 && (
        <>
          <div style={abs(80, 290, {fontSize: 40, fontWeight: 700, color: K.ink, letterSpacing: '0.16em', lineHeight: 1})}>
            <Mark t={t} t0={tCet - 0.25} t1={out2} color={K.white} pad={[18, 10]}>
              NUESTRO CET
            </Mark>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 80,
              top: 362,
              width: lerp(540, 560, open),
              height: lerp(232, 286, open),
              background: K.orange,
              borderRadius: 16,
              filter: BOIL,
              transformOrigin: q2 > 0 ? '100% 50%' : '0 50%',
              transform: `scaleX(${q2 > 0 ? 1 - q2 : blk})`,
            }}
          />
          {rows.map((r, i) => {
            const k = pop(t, tCet + i * 0.07, 0.5);
            if (k <= 0) return null;
            const size = lerp(214, 76, open);
            const left = lerp(r.x0, 104, open);
            const top = lerp(374, r.y1, open);
            const reveal = prog(t, tOpen + 0.3 + i * 0.08, 0.55, easeIO);
            return (
              <div
                key={i}
                style={abs(left, top, {
                  fontSize: size,
                  lineHeight: 1,
                  letterSpacing: '-0.035em',
                  color: K.ink,
                  opacity: 1 - prog(t, out2, 0.15, easeIn),
                  transform: `scale(${lerp(0.4, 1, k)})`,
                  transformOrigin: '0 100%',
                })}
              >
                <span style={{fontWeight: 900}}>{r.ini}</span>
                <span style={{fontWeight: 500, display: 'inline-block', clipPath: `inset(-0.2em ${(1 - reveal) * 100}% -0.3em 0)`}}>{r.rest}</span>
              </div>
            );
          })}
        </>
      )}
    </>
  );
};

// =====================================================================
// 3 · EDADES — "tienen entre 5 y 9 añitos"  (panel naranja)
// =====================================================================

export const Edades: React.FC<{t: number}> = ({t}) => {
  const out = PANEL_OUT - 0.1;
  return (
    <>
      <div style={abs(80, 290, {fontSize: 46, fontWeight: 400, color: K.ink, letterSpacing: '0.05em', lineHeight: 1})}>
        <Mark t={t} t0={T('entre') - 0.3} t1={out} color={K.white} pad={[18, 9]}>
          TIENEN ENTRE
        </Mark>
      </div>
      <div style={abs(80, 364, {fontSize: 128, fontWeight: 900, color: K.ink, letterSpacing: '-0.04em', lineHeight: 1})}>
        <Mark t={t} t0={T('5') - 0.1} t1={out} color={K.orange} pad={[24, 12]}>
          5<span style={{fontWeight: 300, opacity: lerp(0.2, 1, prog(t, T('y') - 0.05, 0.2, easeOut))}}> y </span>
          <span style={{opacity: lerp(0.2, 1, prog(t, T('9') - 0.05, 0.2, easeOut))}}>9</span>
        </Mark>
      </div>
      <div style={abs(80, 532, {fontSize: 54, fontWeight: 800, color: K.ink, letterSpacing: '0.04em', lineHeight: 1})}>
        <Mark t={t} t0={T('añitos') - 0.08} t1={out} color={K.white} pad={[18, 9]}>
          AÑITOS
        </Mark>
      </div>
    </>
  );
};

// =====================================================================
// 4 · ETAPA SENSORIOMOTORA / ESTÍMULOS
// =====================================================================
export const Estimulos: React.FC<{t: number}> = ({t}) => {
  const tEta = T('etapa');
  const tSen = T('sensoriomotora');
  const out1 = T('trabajamos') + 0.3;
  const tTra = T('través');
  const tEst = T('estímulos');
  const out2 = TE('estímulos') + 0.1;
  const q = prog(t, out2, 0.3, easeIn);
  const word = 'ESTÍMULOS';
  const live = t > tEst - 0.25 && q < 1;
  const blk = prog(t, tEst - 0.2, 0.5, easeIO);
  return (
    <>
      <div style={abs(80, 290, {fontSize: 46, fontWeight: 400, color: K.ink, letterSpacing: '0.05em', lineHeight: 1})}>
        <Mark t={t} t0={tEta - 0.3} t1={out1} color={K.white} pad={[18, 9]}>
          UNA ETAPA
        </Mark>
      </div>
      <div style={abs(80, 364, {fontSize: 80, fontWeight: 900, color: K.ink, letterSpacing: '-0.04em', lineHeight: 1})}>
        <Mark t={t} t0={tSen - 0.08} t1={out1} color={K.orange} pad={[20, 14]}>
          SENSORIOMOTORA
        </Mark>
      </div>

      <div style={abs(80, 290, {fontSize: 46, fontWeight: 400, color: K.ink, letterSpacing: '0.05em', lineHeight: 1})}>
        <Mark t={t} t0={tTra - 0.15} t1={out2} color={K.white} pad={[18, 9]}>
          A TRAVÉS DE LOS
        </Mark>
      </div>
      {live && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 80,
              top: 364,
              width: 770,
              height: 168,
              background: K.orange,
              borderRadius: 16,
              filter: BOIL,
              transformOrigin: q > 0 ? '100% 50%' : '0 50%',
              transform: `scaleX(${q > 0 ? 1 - q : blk})`,
            }}
          />
        </>
      )}
      <div style={abs(100, 382, {fontSize: 128, fontWeight: 900, color: K.ink, letterSpacing: '-0.045em', lineHeight: 1, opacity: 1 - prog(t, out2, 0.15, easeIn)})}>
        {t > tEst - 0.15 &&
          word.split('').map((ch, i) => {
            const k = prog(t, tEst - 0.1 + i * 0.035, 0.5, easeOut);
            const d = t - (tEst + 0.25 + i * 0.07);
            const pulse = d > 0 && d < 0.5 ? Math.sin((d / 0.5) * Math.PI) * 0.14 : 0;
            return (
              <span key={i} style={{display: 'inline-block', transformOrigin: '50% 85%', transform: `translateY(${(1 - k) * 50}px) scale(${1 + pulse})`, opacity: k > 0 ? Math.min(1, k * 3) : 0}}>
                {ch}
              </span>
            );
          })}
      </div>
    </>
  );
};

export const Fotos: React.FC<{t: number}> = ({t}) => (
  <>
    {/* la pared "Ciempiés sensorial" de la sala */}
    <FotoCard t={t} t0={T('sensoriomotora') + 0.05} t1={T('así') - 0.1} src="cet/p_sensorial_card.jpg" left={640} top={516} w={360} h={236} rot={3} />
  </>
);

// =====================================================================
// 5 · TALLERES — módulos que se ensamblan
// =====================================================================
/** Dibujitos de un solo trazo, como hechos con fibra por un chico: se dibujan mientras Liliana nombra cada taller. */
const DOODLES: {d: string[]; dots?: [number, number, number][]}[] = [
  // una mano
  {d: ['M26 90 L26 52 C26 41 37 41 37 52 L37 24 C37 13 48 13 48 24 L48 46 L48 17 C48 6 59 6 59 17 L59 46 L59 24 C59 13 70 13 70 24 L70 54 L75 45 C80 37 90 44 85 53 L75 76 C72 86 63 90 52 90 Z']},
  // una pelota que rebota
  {d: ['M8 86 Q22 38 36 86 Q46 58 56 86', 'M70 16 A18 18 0 1 1 69.9 16']},
  // una nota musical
  {d: ['M34 74 L34 24 L74 15 L74 64', 'M34 74 A11 9 0 1 1 33.9 73.9', 'M74 64 A11 9 0 1 1 73.9 63.9']},
  // un lápiz
  {d: ['M20 82 L27 56 L66 16 L84 34 L45 74 Z', 'M27 56 L45 74', 'M58 24 L76 42']},
];
const Doodle: React.FC<{t: number; t0: number; t1: number; kind: number; color: string; left: number; top: number; size?: number}> = ({t, t0, t1, kind, color, left, top, size = 190}) => {
  const p = prog(t, t0, 0.9, easeIO);
  const q = prog(t, t1, 0.22, easeIn);
  if (p <= 0 || q >= 1) return null;
  const dd = DOODLES[kind];
  return (
    <svg viewBox="-8 -8 116 116" width={size} height={size} style={{position: 'absolute', left, top, filter: BOIL_S, opacity: 1 - q, transform: `rotate(${kind % 2 ? 5 : -6}deg)`}}>
      <circle cx={50} cy={50} r={56 * Math.min(1, pop(t, t0 - 0.1, 0.4))} fill={K.white} />
      {dd.d.map((d, i) => {
        const k = clamp(p * dd.d.length - i, 0, 1);
        return <path key={i} d={d} pathLength={1} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${k} 2`} opacity={k > 0 ? 1 : 0} />;
      })}
    </svg>
  );
};

export const Talleres: React.FC<{t: number}> = ({t}) => {
  const tDif = T('diferentes');
  const tTal = T('talleres');
  const items = [
    {name: 'TERAPIA OCUPACIONAL', t0: T('terapia') - 0.1, size: 62, color: K.pink},
    {name: 'PSICOMOTRICIDAD', t0: T('psicomotricidad') - 0.1, size: 80, color: K.violet},
    {name: 'MUSICOTERAPIA', t0: T('musicoterapia') - 0.1, size: 88, color: K.green},
    {name: 'PSICOPEDAGOGÍA', t0: T('psicopedagogía') - 0.1, size: 84, color: K.pink},
  ];
  const end = INFO_OUT - 0.25;
  const hOut = items[0].t0 - 0.15;
  return (
    <>
      <div style={abs(80, 290, {fontSize: 46, fontWeight: 400, color: K.ink, letterSpacing: '0.05em', lineHeight: 1})}>
        <Mark t={t} t0={tDif - 0.1} t1={hOut} color={K.white} pad={[18, 9]}>
          DIFERENTES
        </Mark>
      </div>
      <div style={abs(80, 364, {fontSize: 124, fontWeight: 900, color: K.ink, letterSpacing: '-0.045em', lineHeight: 1})}>
        <Mark t={t} t0={tTal - 0.1} t1={hOut} color={K.orange} pad={[24, 12]}>
          TALLERES
        </Mark>
      </div>
      <div style={abs(80, 290, {fontSize: 40, fontWeight: 700, color: K.ink, letterSpacing: '0.16em', lineHeight: 1})}>
        <Mark t={t} t0={items[0].t0 - 0.1} t1={end} color={K.white} pad={[18, 10]}>
          TALLERES
        </Mark>
      </div>
      {items.map((it, i) => {
        const t1 = i < items.length - 1 ? items[i + 1].t0 - 0.12 : end;
        return (
          <React.Fragment key={i}>
            <div style={abs(80, 366, {fontSize: it.size, fontWeight: 900, color: K.ink, letterSpacing: '-0.04em', lineHeight: 1})}>
              <Mark t={t} t0={it.t0} t1={t1} color={K.orange} pad={[22, 14]}>
                {it.name}
              </Mark>
            </div>
            <Doodle t={t} t0={it.t0 + 0.2} t1={t1} kind={i} color={it.color} left={800} top={520} />
          </React.Fragment>
        );
      })}
    </>
  );
};

// =====================================================================
// 6 · CARPETAS (respiro) + POSIBILIDADES DE CADA UNO
// =====================================================================
export const Carpetas: React.FC<{t: number}> = ({t}) => (
  <div style={abs(80, 290, {fontSize: 44, fontWeight: 800, color: K.ink, letterSpacing: '0.08em', lineHeight: 1})}>
    <Mark t={t} t0={T('carpetas') - 0.25} t1={T('uno') - 0.1} color={K.white} pad={[18, 10]}>
      SUS CARPETAS
    </Mark>
  </div>
);

// =====================================================================
// 7 · CIERRE DEL DISCURSO — "Siempre mirando el potencial que puedan tener."
//   La palabra crece letra a letra: el potencial como algo que sube.
// =====================================================================
export const Cierre: React.FC<{t: number}> = ({t}) => {
  const out = OUTRO_AT - 0.1;
  const tPot = T('potencial');
  const q = prog(t, out, 0.3, easeIn);
  if (t < PANEL2_OUT) return null;
  const word = 'POTENCIAL';
  const blk = prog(t, tPot - 0.18, 0.5, easeIO);
  return (
    <>
      <div style={abs(80, 282, {fontSize: 54, color: K.ink, letterSpacing: '0.04em', lineHeight: 1})}>
        <Mark t={t} t0={T('siempre') - 0.05} t1={out} color={K.white} pad={[18, 9]}>
          <span style={{fontWeight: 400}}>SIEMPRE </span>
          <span style={{fontWeight: 800, opacity: lerp(0.25, 1, prog(t, T('mirando') - 0.05, 0.25, easeOut))}}>MIRANDO </span>
          <span style={{fontWeight: 400, opacity: lerp(0.25, 1, prog(t, T('el') - 0.05, 0.25, easeOut))}}>EL</span>
        </Mark>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 366,
          width: 900,
          height: 172,
          background: K.orange,
          borderRadius: 16,
          filter: BOIL,
          transformOrigin: q > 0 ? '100% 50%' : '0 50%',
          transform: `scaleX(${q > 0 ? 1 - q : blk})`,
        }}
      />
      <div
        style={abs(102, 380, {
          height: 138,
          display: 'flex',
          alignItems: 'flex-end',
          fontSize: 132,
          fontWeight: 900,
          color: K.ink,
          letterSpacing: '-0.045em',
          lineHeight: 0.8,
          opacity: 1 - prog(t, out, 0.15, easeIn),
        })}
      >
        {word.split('').map((ch, i) => {
          const k = pop(t, tPot - 0.06 + i * 0.05, 0.55);
          const target = 0.5 + 0.5 * (i / (word.length - 1));
          // segunda respiración: todas terminan de crecer cuando dice "puedan tener"
          const grow = prog(t, T('puedan') - 0.15 + i * 0.035, 0.7, easeIO);
          const sc = lerp(target, 1, grow);
          return (
            <span key={i} style={{display: 'inline-block', transformOrigin: '50% 100%', transform: `scale(${sc * k})`, width: `${(ch === 'I' ? 0.4 : 0.76) * lerp(0.86, 1, grow)}em`, textAlign: 'center'}}>
              {ch}
            </span>
          );
        })}
      </div>
      <div style={abs(80, 554, {fontSize: 46, fontWeight: 700, color: K.ink, letterSpacing: '0.03em', lineHeight: 1})}>
        <Mark t={t} t0={T('que', 2) + 0.05} t1={out} color={K.white} pad={[18, 9]}>
          QUE PUEDAN TENER
        </Mark>
      </div>
    </>
  );
};

// =====================================================================
// 8 · PLACA FINAL — las cuatro cabezas se juntan y dan paso al logo oficial
// =====================================================================
export const Outro: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  if (t < t0 - 0.02) return null;
  const heads = [K.violet, K.pink, K.orange, K.yellow];
  const join = prog(t, t0 + 0.95, 0.5, easeIO);
  const logo = prog(t, t0 + 1.1, 0.7, easeOut);
  const c = (top: number, size: number, weight: number, color: string, ls: string, delay: number, text: string) => (
    <div style={abs(0, top, {width: 1080, textAlign: 'center', fontSize: size, fontWeight: weight, color, letterSpacing: ls, lineHeight: 1})}>
      <Rise t={t} t0={t0 + delay}>
        {text}
      </Rise>
    </div>
  );
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: K.white, clipPath: `circle(${prog(t, t0, 0.6, easeIO) * 1250}px at 540px 800px)`}} />
      <PaletteBar t={t} t0={t0 + 0.45} left={0} top={0} width={1080} height={30} />
      {heads.map((col, i) => {
        const d = t - (t0 + 0.3 + i * 0.09);
        const k = pop(t, t0 + 0.3 + i * 0.09, 0.45);
        if (k <= 0 || join >= 1) return null;
        const bounce = d > 0 ? -Math.abs(Math.sin(d * 6)) * 34 * Math.exp(-d * 2.2) : 0;
        const x = lerp(540 + (i - 1.5) * 118, 540 + (i - 1.5) * 62, join);
        const y = lerp(840, 736, join) + bounce;
        const dd = lerp(88, 52, join);
        return <div key={i} style={{position: 'absolute', left: x - dd / 2, top: y - dd / 2, width: dd, height: dd, borderRadius: dd, background: col, transform: `scale(${k})`, opacity: 1 - prog(t, t0 + 1.15, 0.3, easeIn)}} />;
      })}
      <Img
        src={staticFile('brand/logo-color.png')}
        style={{position: 'absolute', left: 250, top: 660, width: 580, opacity: logo, transform: `scale(${lerp(0.86, 1, logo)})`, transformOrigin: '50% 40%'}}
      />
      {c(980, 32, 800, K.ink, '0.2em', 1.45, 'CENTRO EDUCATIVO TERAPÉUTICO')}
      <Trazo t={t} t0={t0 + 1.6} left={360} top={1030} w={360} gradient dur={0.9} id="tzo" />
      {c(1180, 40, 500, K.ink, '-0.005em', 1.8, 'Acompañar con amor')}
      {c(1234, 40, 800, K.ink, '-0.005em', 1.9, 'hace la diferencia')}
      {c(1350, 34, 700, K.orange, '0.04em', 2.1, '@equipoadip')}
    </>
  );
};
