import React from 'react';
import {Img, staticFile} from 'remotion';
import {Label, PaletteBar, Rise, Trazo, Wipe, abs, K, FONT} from '../charla/kit';
import {clamp, easeIO, easeIn, easeOut, lerp, prog} from '../ui';
import {OUTRO_AT, T, TE} from './data';
import {ARC, ARC_OUT, INFO_IN, INFO_OUT, PANEL_IN, PANEL_OUT, PANEL2_IN, PANEL2_OUT} from './camera';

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

/** Logo oficial, fijo durante todo el video: versión color sobre pastilla blanca, arriba a la derecha. */
export const LogoFijo: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, 0.45, 0.5, easeOut);
  const q = prog(t, OUTRO_AT - 0.3, 0.25, easeIn);
  if (p <= 0 || q >= 1) return null;
  return (
    <div style={{position: 'absolute', right: 64, top: 244, width: 236, height: 116, borderRadius: 30, background: K.white, opacity: p * (1 - q), transform: `translateY(${(1 - p) * -14}px)`}}>
      <Img src={staticFile('brand/logo-color.png')} style={{position: 'absolute', left: 21, top: 14, width: 194}} />
    </div>
  );
};

/** Contorno dibujado a mano alrededor de la ventana en arco. */
export const ArcOutline: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  const p = prog(t, t0, 1.1, easeIO);
  const q = prog(t, t1, 0.25, easeIn);
  if (p <= 0 || q >= 1) return null;
  const {x, y, w, h} = ARC;
  const m = 16;
  const r = w / 2 + m;
  const d = `M ${x - m} ${y + h + 6} L ${x - m} ${y + r - m} A ${r} ${r} 0 0 1 ${x + w + m} ${y + r - m} L ${x + w + m} ${y + h + 6}`;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: BOIL_S, opacity: 1 - q}}>
      <path d={d} pathLength={1} fill="none" stroke={K.ink} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${p} 2`} />
    </svg>
  );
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
export const ArcShapes: React.FC<{t: number; w: number}> = ({t, w}) => {
  if (w <= 0.01) return null;
  const k = easeOut(clamp(w, 0, 1));
  const drift = 0;
  return (
    <>
      <div style={{position: 'absolute', left: 640 + (1 - k) * 420, top: 430 + drift, width: 430, height: 430, borderRadius: 430, background: K.orange, filter: BOIL}} />
      <div style={{position: 'absolute', left: 128 - (1 - k) * 260, top: 872 - drift, width: 104, height: 104, borderRadius: 104, background: K.pink}} />
      <div style={{position: 'absolute', left: 78 - (1 - k) * 260, top: 330 + drift * 0.6, width: 56, height: 56, borderRadius: 56, background: K.yellow}} />
    </>
  );
};

export const Zocalo: React.FC<{t: number}> = ({t}) => {
  const t0 = 0.3;
  const out = ARC_OUT - 0.26;
  if (t < t0 - 0.05 || t > out + 0.6) return null;
  const p = prog(t, t0, 0.75, easeOut);
  const q = prog(t, out, 0.4, easeIn);
  const x = -(1 - p) * 980 - q * 1000;
  return (
    <>
      {/* forma orgánica: una "cabeza" enorme que entra desde el borde y se estira */}
      <div
        style={{
          position: 'absolute',
          left: -80,
          top: 1052,
          width: 950,
          height: 300,
          background: K.orange,
          borderRadius: '0 150px 150px 0',
          filter: BOIL,
          transform: `translateX(${x}px)`,
        }}
      />
      <Dot t={t} t0={t0 + 0.45} t1={out - 0.05} x={944} y={1290} d={74} color={K.yellow} />
      <div style={abs(92, 1072, {fontSize: 116, fontWeight: 900, color: K.ink, letterSpacing: '-0.04em', lineHeight: 1})}>
        <Rise t={t} t0={t0 + 0.18} t1={out} dur={0.7}>
          Liliana
        </Rise>
      </div>
      <Trazo t={t} t0={t0 + 0.55} t1={out} left={540} top={1090} w={250} color={K.white} dur={0.85} id="tzz" />
      <div style={abs(96, 1208, {fontSize: 38, fontWeight: 700, color: K.ink, letterSpacing: '-0.005em', lineHeight: 1.18})}>
        <div>
          <Rise t={t} t0={t0 + 0.38} t1={out + 0.03}>
            Directora del Centro
          </Rise>
        </div>
        <div>
          <Rise t={t} t0={t0 + 0.46} t1={out + 0.06}>
            Educativo Terapéutico
          </Rise>
        </div>
      </div>
      {/* etiqueta */}
      {(() => {
        const k = pop(t, t0 + 0.6, 0.5);
        const kq = prog(t, out - 0.05, 0.25, easeIn);
        if (k <= 0 || kq >= 1) return null;
        return (
          <div
            style={abs(596, 1020, {
              padding: '14px 30px 13px',
              background: K.white,
              borderRadius: 60,
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: '0.16em',
              color: K.ink,
              transform: `rotate(-4deg) scale(${k * (1 - kq)})`,
              transformOrigin: '20% 60%',
            })}
          >
            EQUIPO ADIP
          </div>
        );
      })()}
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
      {/* tres cabecitas que llegan saltando y se suben al bloque */}
      {[
        {x: 560, d: 40, c: K.yellow},
        {x: 622, d: 54, c: K.pink},
        {x: 698, d: 70, c: K.white},
      ].map((o, i) => {
        const h = hop(i);
        if (h.s <= 0 || dq >= 1) return null;
        return (
          <div
            key={i}
            style={{position: 'absolute', left: o.x - o.d / 2, top: 368 - o.d + h.y, width: o.d, height: o.d, borderRadius: o.d, background: o.c, transform: `scale(${h.s * (1 - dq)})`, transformOrigin: '50% 100%'}}
          />
        );
      })}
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
export const PanelBg: React.FC<{h: number; color: string}> = ({h, color}) =>
  h > 1 ? <div style={{position: 'absolute', left: -30, top: -30, width: 1140, height: h + 44, background: color, filter: BOIL}} /> : null;

export const Edades: React.FC<{t: number}> = ({t}) => {
  const out = PANEL_OUT - 0.08;
  if (t < PANEL_IN || t > out + 0.5) return null;
  const t5 = T('5');
  const t9 = T('9');
  // cinco círculos que crecen: 5, 6, 7, 8, 9
  const ages = [5, 6, 7, 8, 9];
  const span = t9 - t5;
  let x = 652;
  return (
    <>
      <div style={abs(84, 282, {fontSize: 40, fontWeight: 700, color: K.ink, letterSpacing: '0.22em', lineHeight: 1})}>
        <Rise t={t} t0={T('entre') - 0.25} t1={out}>
          TIENEN ENTRE
        </Rise>
      </div>
      <div style={abs(70, 322, {fontSize: 310, fontWeight: 900, color: K.ink, letterSpacing: '-0.06em', lineHeight: 1})}>
        <Rise t={t} t0={t5 - 0.1} t1={out} dur={0.7}>
          5
        </Rise>
      </div>
      <div style={abs(282, 444, {fontSize: 120, fontWeight: 300, color: K.ink, lineHeight: 1})}>
        <Rise t={t} t0={T('y', 0) - 0.05} t1={out}>
          y
        </Rise>
      </div>
      <div style={abs(382, 322, {fontSize: 310, fontWeight: 900, color: K.white, letterSpacing: '-0.06em', lineHeight: 1})}>
        <Rise t={t} t0={t9 - 0.1} t1={out} dur={0.7}>
          9
        </Rise>
      </div>
      {ages.map((a, i) => {
        const d = 48 + i * 11;
        const cx = x + d / 2;
        x += d + 8;
        return (
          <Dot key={a} t={t} t0={t5 + (span * i) / 4 - 0.05} t1={out + i * 0.02} x={cx} y={520 - d / 2} d={d} color={i === 4 ? K.white : TINT}>
            <span style={{fontSize: 24 + i * 5}}>{a}</span>
          </Dot>
        );
      })}
      <Trazo t={t} t0={t5 + 0.2} t1={out} left={650} top={530} w={380} color={K.ink} dur={span + 0.3} id="tze" />
      <div style={abs(660, 376, {fontSize: 58, fontWeight: 800, color: K.ink, letterSpacing: '-0.01em', lineHeight: 1})}>
        <Rise t={t} t0={T('añitos') - 0.08} t1={out}>
          AÑITOS
        </Rise>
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
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - q}}>
            {/* ondas que se expanden */}
            {[0, 1, 2].map((i) => {
              const ph = ((t - tEst) * 0.9 + i / 3) % 1;
              if (t - tEst < i * 0.12) return null;
              return <circle key={i} cx={950} cy={520} r={16 + ph * 84} fill="none" stroke={K.orange} strokeWidth={10 * (1 - ph) + 2} opacity={1 - ph} />;
            })}
            <circle cx={950} cy={520} r={16 * pop(t, tEst - 0.05, 0.4)} fill={K.orange} />
            {/* una línea que ondula */}
            {(() => {
              const rev = prog(t, tEst + 0.15, 0.6, easeIO);
              const pts: string[] = [];
              const N = 60;
              for (let i = 0; i <= N * rev; i++) {
                const u = i / N;
                const xx = 300 + u * 520;
                const yy = 612 + Math.sin(u * 13 - t * 7) * 15 * Math.sin(u * Math.PI);
                pts.push(`${i === 0 ? 'M' : 'L'}${xx.toFixed(1)} ${yy.toFixed(1)}`);
              }
              return pts.length > 1 ? <path d={pts.join(' ')} fill="none" stroke={K.pink} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /> : null;
            })()}
          </svg>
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
    {/* un abrazo en la mesa de trabajo, cuando nombra a los más chiquitines */}
    <FotoCard t={t} t0={T('chiquitines') + 0.3} t1={T('cet') - 0.25} src="cet/p_abrazo_card.jpg" left={600} top={520} w={400} h={278} rot={4} color={K.yellow} />
    {/* la pared "Ciempiés sensorial" de la sala */}
    <FotoCard t={t} t0={T('sensoriomotora') + 0.05} t1={T('así') - 0.1} src="cet/p_sensorial_card.jpg" left={612} top={506} w={400} h={262} rot={3} />
  </>
);

// =====================================================================
// 5 · TALLERES — módulos que se ensamblan
// =====================================================================
const ICON = {fill: 'none', stroke: K.ink, strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const TallerIcon: React.FC<{kind: number; color: string}> = ({kind, color}) => (
  <svg viewBox="0 0 48 48" width={62} height={62}>
    {kind === 0 && (
      // terapia ocupacional: una mano
      <>
        <path d="M15 27V13.5a2.6 2.6 0 0 1 5.2 0V23M20.2 22V9.6a2.6 2.6 0 0 1 5.2 0V22M25.4 22V11.6a2.6 2.6 0 0 1 5.2 0V24" {...ICON} />
        <path d="M30.6 24v-7.4a2.6 2.6 0 0 1 5.2 0V29c0 7-4.4 12-11 12-5.4 0-8-2.4-10.4-6.4L10 27.4a2.7 2.7 0 0 1 4.6-2.8L15 27" {...ICON} />
        <circle cx="24" cy="31" r="4.4" fill={color} stroke={K.ink} strokeWidth={3.2} />
      </>
    )}
    {kind === 1 && (
      // psicomotricidad: una pelota y su recorrido
      <>
        <path d="M6 38c4-17 10-17 14 0 3-11 8-11 11 0" {...ICON} strokeDasharray="0.1 6.2" />
        <circle cx="35" cy="17" r="8.5" fill={color} stroke={K.ink} strokeWidth={3.2} />
        <path d="M5 42h38" {...ICON} />
      </>
    )}
    {kind === 2 && (
      // musicoterapia: una nota
      <>
        <path d="M19 34V11l18-4v23" {...ICON} />
        <path d="M19 18l18-4" {...ICON} />
        <ellipse cx="14" cy="35" rx="6" ry="4.6" fill={color} stroke={K.ink} strokeWidth={3.2} />
        <ellipse cx="32" cy="31" rx="6" ry="4.6" fill={color} stroke={K.ink} strokeWidth={3.2} />
      </>
    )}
    {kind === 3 && (
      // psicopedagogía: un cuaderno abierto
      <>
        <path d="M24 13c-4-3-10-3.6-17-2.6v26c7-1 13-.4 17 2.6 4-3 10-3.6 17-2.6v-26c-7-1-13-.4-17 2.6z" fill={color} stroke={K.ink} strokeWidth={3.2} strokeLinejoin="round" />
        <path d="M24 13v26" {...ICON} />
        <path d="M12 19c2.6-.3 5-.2 7 .5M12 25c2.6-.3 5-.2 7 .5" {...ICON} strokeWidth={2.6} />
      </>
    )}
  </svg>
);

export const Talleres: React.FC<{t: number}> = ({t}) => {
  const tIn = INFO_IN + 0.25;
  const out = INFO_OUT - 0.12;
  if (t < tIn - 0.1 || t > out + 0.7) return null;
  const tDif = T('diferentes');
  const tTal = T('talleres');
  const hOut = T('terapia') - 0.42;
  const tiles = [
    {name: ['Terapia', 'ocupacional'], color: K.pink, t0: T('terapia') - 0.12},
    {name: ['Psicomotricidad'], color: K.yellow, t0: T('psicomotricidad') - 0.12},
    {name: ['Musicoterapia'], color: K.green, t0: T('musicoterapia') - 0.12},
    {name: ['Psicopedagogía'], color: K.orange, t0: T('psicopedagogía') - 0.12},
  ];
  return (
    <>
      <Label t={t} t0={tIn + 0.25} t1={out} left={80} top={852} text="EN ESTA SALA" size={28} rule={K.orange} />
      {/* titular: ocupa el espacio y después lo cede a los módulos */}
      <div style={abs(80, 930, {fontSize: 84, fontWeight: 300, color: K.ink, letterSpacing: '-0.01em', lineHeight: 1})}>
        <Rise t={t} t0={tDif - 0.1} t1={hOut}>
          DIFERENTES
        </Rise>
      </div>
      <div style={abs(74, 1024, {fontSize: 172, fontWeight: 900, color: K.ink, letterSpacing: '-0.05em', lineHeight: 1})}>
        <Rise t={t} t0={tTal - 0.1} t1={hOut + 0.05} dur={0.7}>
          TALLERES
        </Rise>
      </div>
      <Trazo t={t} t0={tTal + 0.3} t1={hOut} left={80} top={1206} w={420} color={K.orange} dur={0.9} id="tzt" />

      {tiles.map((tile, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const p = clamp((t - tile.t0) / 0.62, 0, 1);
        const q = prog(t, out + (3 - i) * 0.05, 0.32, easeIn);
        if (p <= 0 || q >= 1) return null;
        const k = back(p);
        const fall = (1 - easeOut(p)) * 260;
        const rot = (1 - k) * (col === 0 ? -9 : 9);
        const ip = pop(t, tile.t0 + 0.18, 0.45);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 80 + col * 470,
              top: 912 + row * 232,
              width: 450,
              height: 212,
              transform: `translateY(${fall + q * 520}px) rotate(${rot + q * (col ? 8 : -8)}deg) scale(${lerp(0.82, 1, k)})`,
              opacity: Math.min(1, p * 4),
              fontFamily: FONT,
            }}
          >
            <div style={{position: 'absolute', inset: 0, borderRadius: 32, background: tile.color, filter: BOIL}} />
            <div
              style={{
                position: 'absolute',
                left: 24,
                top: 22,
                width: 88,
                height: 88,
                borderRadius: 88,
                background: K.white,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${ip})`,
              }}
            >
              <TallerIcon kind={i} color={tile.color} />
            </div>
            <div style={{position: 'absolute', right: 26, top: 26, fontSize: 26, fontWeight: 800, letterSpacing: '0.08em', color: K.ink, opacity: 0.55 * ip}}>0{i + 1}</div>
            <div style={{position: 'absolute', left: 26, bottom: 22, fontSize: tile.name.length > 1 ? 37 : 41, fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.02, color: K.ink}}>
              {tile.name.map((l, j) => (
                <div key={j}>
                  <Rise t={t} t0={tile.t0 + 0.16 + j * 0.07}>
                    {l}
                  </Rise>
                </div>
              ))}
            </div>
          </div>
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

export const Posibilidades: React.FC<{t: number; out: number}> = ({t, out}) => {
  if (t < PANEL2_IN) return null;
  const tCon = T('contenidos');
  const tAcu = T('acuerdo');
  const tPos = T('posibilidades');
  const tCada = T('cada', 1);
  return (
    <>
      <div style={abs(80, 280, {fontSize: 54, color: K.ink, letterSpacing: '0.02em', lineHeight: 1})}>
        <Rise t={t} t0={PANEL2_IN + 0.2} t1={out} style={{fontWeight: 300}}>
          LOS
        </Rise>
        <span style={{display: 'inline-block', width: 16}} />
        <Rise t={t} t0={tCon - 0.08} t1={out} style={{fontWeight: 800}}>
          CONTENIDOS
        </Rise>
      </div>
      <div style={abs(82, 356, {fontSize: 36, fontWeight: 600, color: K.ink, letterSpacing: '0.2em', lineHeight: 1})}>
        <Rise t={t} t0={tAcu - 0.12} t1={out}>
          DE ACUERDO A LAS
        </Rise>
      </div>
      <div style={abs(76, 404, {fontSize: 96, fontWeight: 900, color: K.ink, letterSpacing: '-0.045em', lineHeight: 1})}>
        <Wipe t={t} t0={tPos - 0.1} t1={out} dur={0.65}>
          POSIBILIDADES
        </Wipe>
      </div>
      <div style={abs(80, 514, {fontSize: 54, fontWeight: 800, color: K.ink, letterSpacing: '0.01em', lineHeight: 1})}>
        <Mark t={t} t0={tCada - 0.2} t1={out} color={K.orange} pad={[18, 8]}>
          DE CADA UNO
        </Mark>
      </div>
      {/* cada uno, distinto */}
      <Dot t={t} t0={tCada + 0.0} t1={out} x={560} y={566} d={40} color={K.pink} />
      <Dot t={t} t0={tCada + 0.1} t1={out} x={636} y={552} d={68} color={K.yellow} />
      <Dot t={t} t0={tCada + 0.2} t1={out} x={716} y={560} d={52} color={K.green} />
    </>
  );
};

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
