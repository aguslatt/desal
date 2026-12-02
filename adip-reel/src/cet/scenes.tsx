import React from 'react';
import {Img, staticFile} from 'remotion';
import {PaletteBar, Rise, Trazo, abs, K} from '../charla/kit';
import {clamp, easeIO, easeIn, easeOut, lerp, prog} from '../ui';
import {OUTRO_AT, T, TE} from './data';
import {ARC_OUT, INFO_OUT, PANEL_OUT, PANEL2_OUT} from './camera';

export const TINT = '#FFE6D2';
// Etiquetas de color con esquinas apenas redondeadas, en Montserrat (tipografía de la marca).
export const ROUND = "'Montserrat', sans-serif";

const back = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const pop = (t: number, t0: number, dur = 0.5) => {
  const p = clamp((t - t0) / dur, 0, 1);
  return p <= 0 ? 0 : back(p);
};

/** Etiqueta de color, de esquinas suaves, que aparece con un rebote leve. */
const Bubble: React.FC<{
  t: number;
  t0: number;
  t1?: number;
  color: string;
  size: number;
  weight?: number;
  tilt?: number;
  pad?: [number, number];
  children: React.ReactNode;
}> = ({t, t0, t1, color, size, weight = 600, tilt = 0, pad, children}) => {
  const p = pop(t, t0 - 0.08, 0.5);
  const q = t1 !== undefined ? prog(t, t1, 0.24, easeIn) : 0;
  if (p <= 0 || q >= 1) return null;
  const dark = color === K.pink || color === K.violet;
  const [px, py] = pad ?? [Math.round(size * 0.3), Math.round(size * 0.16)];
  return (
    <div
      style={{
        display: 'inline-block',
        padding: `${py}px ${px}px ${Math.round(py * 1.25)}px`,
        background: color,
        borderRadius: Math.round(Math.min(26, Math.max(12, size * 0.2))),
        color: dark ? K.white : K.ink,
        fontFamily: ROUND,
        fontSize: size,
        fontWeight: weight >= 700 ? 800 : weight >= 600 ? 700 : 600,
        lineHeight: 1,
        letterSpacing: size > 70 ? '-0.03em' : '0',
        whiteSpace: 'nowrap',
        transformOrigin: '12% 60%',
        transform: `rotate(${tilt}deg) scale(${lerp(0.5, 1, p) * (1 - q * 0.5)})`,
        opacity: Math.min(1, p * 2.5) * (1 - q),
      }}
    >
      {children}
    </div>
  );
};
const at = (left: number, top: number): React.CSSProperties => ({position: 'absolute', left, top});

/** Pantalla que se pinta en zigzag (transición de apertura y cierre). */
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
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none', transform: flip ? 'scaleX(-1)' : undefined}}>
      <path d={pts.join(' ')} pathLength={1} fill="none" stroke={color} strokeWidth={330} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${Math.max(0, head - tail)} 3`} strokeDashoffset={-tail} />
    </svg>
  );
};

/** Logo oficial, fijo durante todo el video: arriba al centro, sin recuadro. */
export const LogoFijo: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, 0.45, 0.5, easeOut);
  const q = prog(t, OUTRO_AT - 0.3, 0.25, easeIn);
  if (p <= 0 || q >= 1) return null;
  return <Img src={staticFile('brand/logo-color.png')} style={{position: 'absolute', left: 540 - 100, top: 250, width: 200, opacity: p * (1 - q), transform: `translateY(${(1 - p) * -14}px)`}} />;
};

/** Foto real en una tarjeta redondeada con borde blanco. */
export const FotoCard: React.FC<{t: number; t0: number; t1: number; src: string; left: number; top: number; w: number; h: number; rot?: number}> = ({t, t0, t1, src, left, top, w, h, rot = 3}) => {
  const p = pop(t, t0, 0.55);
  const q = prog(t, t1, 0.28, easeIn);
  if (p <= 0 || q >= 1) return null;
  const zoom = lerp(1.0, 1.1, prog(t, t0, t1 - t0 + 0.3, (x) => x));
  return (
    <div style={{position: 'absolute', left, top, width: w, height: h, transform: `rotate(${rot}deg) scale(${p * (1 - q)})`, transformOrigin: '60% 100%'}}>
      <div style={{position: 'absolute', inset: -12, borderRadius: 26, background: K.white}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 16, overflow: 'hidden'}}>
        <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '45% 45%', transform: `scale(${zoom})`}} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- 1 · presentación
export const Zocalo: React.FC<{t: number}> = ({t}) => {
  const t0 = 0.35;
  const out = ARC_OUT - 0.3;
  return (
    <>
      <div style={at(72, 1104)}>
        <Bubble t={t} t0={t0} t1={out} color={K.pink} size={96} weight={700} tilt={-2}>
          Liliana
        </Bubble>
      </div>
      <div style={at(80, 1250)}>
        <Bubble t={t} t0={t0 + 0.2} t1={out + 0.04} color={K.white} size={33} weight={600}>
          Directora del Centro Educativo Terapéutico
        </Bubble>
      </div>
      <div style={at(80, 1322)}>
        <Bubble t={t} t0={t0 + 0.36} t1={out + 0.08} color={K.yellow} size={32} weight={600}>
          Equipo ADIP
        </Bubble>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- 2 · la sala
export const Sala: React.FC<{t: number}> = ({t}) => {
  const out1 = T('nuestro') + 0.2;
  const tCet = T('cet') - 0.12;
  const tOpen = tCet + 1.2;
  const out2 = 10.55;
  const p = pop(t, tOpen, 0.5);
  const q = prog(t, out2, 0.24, easeIn);
  return (
    <>
      <div style={at(80, 290)}>
        <Bubble t={t} t0={T('más') - 0.2} t1={out1} color={K.white} size={46} weight={500} tilt={-1}>
          los más
        </Bubble>
      </div>
      <div style={at(72, 372)}>
        <Bubble t={t} t0={T('chiquitines') - 0.1} t1={out1} color={K.yellow} size={100} weight={700} tilt={-2}>
          chiquitines
        </Bubble>
      </div>

      <div style={at(80, 290)}>
        <Bubble t={t} t0={tCet - 0.25} t1={out2} color={K.white} size={46} weight={500} tilt={-1}>
          nuestro
        </Bubble>
      </div>
      <div style={at(72, 372)}>
        <Bubble t={t} t0={tCet} t1={tOpen - 0.05} color={K.green} size={150} weight={700} tilt={-2}>
          CET
        </Bubble>
      </div>
      {p > 0 && q < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 72,
            top: 372,
            padding: '26px 44px 30px',
            background: K.green,
            borderRadius: 26,
            fontFamily: ROUND,
            fontSize: 66,
            letterSpacing: '-0.02em',
            lineHeight: 1.08,
            color: K.ink,
            transformOrigin: '12% 40%',
            transform: `rotate(-2deg) scale(${lerp(0.6, 1, p) * (1 - q * 0.5)})`,
            opacity: 1 - q,
          }}
        >
          {['Centro', 'Educativo', 'Terapéutico'].map((w, i) => (
            <div key={i}>
              <Rise t={t} t0={tOpen + 0.08 + i * 0.1}>
                <span style={{fontWeight: 900}}>{w[0]}</span>
                <span style={{fontWeight: 600}}>{w.slice(1)}</span>
              </Rise>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- 3 · edades
export const Edades: React.FC<{t: number}> = ({t}) => {
  const out = PANEL_OUT - 0.1;
  const dim = (w: string, n = 0) => lerp(0.25, 1, prog(t, T(w, n) - 0.05, 0.2, easeOut));
  return (
    <>
      <div style={at(80, 290)}>
        <Bubble t={t} t0={T('entre') - 0.3} t1={out} color={K.white} size={46} weight={500} tilt={-1}>
          tienen entre
        </Bubble>
      </div>
      <div style={at(72, 372)}>
        <Bubble t={t} t0={T('5') - 0.1} t1={out} color={K.orange} size={150} weight={700} tilt={-2}>
          5<span style={{fontWeight: 500, opacity: dim('y')}}> y </span>
          <span style={{opacity: dim('9')}}>9</span>
        </Bubble>
      </div>
      <div style={at(96, 584)}>
        <Bubble t={t} t0={T('añitos') - 0.08} t1={out} color={K.yellow} size={62} weight={600} tilt={2}>
          añitos
        </Bubble>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- 4 · etapa sensoriomotora / estímulos
export const Estimulos: React.FC<{t: number}> = ({t}) => {
  const out1 = T('trabajamos') + 0.3;
  const tEst = T('estímulos');
  const out2 = TE('estímulos') + 0.1;
  return (
    <>
      <div style={at(80, 290)}>
        <Bubble t={t} t0={T('etapa') - 0.3} t1={out1} color={K.white} size={46} weight={500} tilt={-1}>
          una etapa
        </Bubble>
      </div>
      <div style={at(72, 372)}>
        <Bubble t={t} t0={T('sensoriomotora') - 0.08} t1={out1} color={K.pink} size={78} weight={700} tilt={-2}>
          sensoriomotora
        </Bubble>
      </div>

      <div style={at(80, 290)}>
        <Bubble t={t} t0={T('través') - 0.15} t1={out2} color={K.white} size={46} weight={500} tilt={-1}>
          a través de los
        </Bubble>
      </div>
      <div style={at(72, 372)}>
        <Bubble t={t} t0={tEst - 0.1} t1={out2} color={K.yellow} size={118} weight={700} tilt={-2}>
          {'estímulos'.split('').map((ch, i) => {
            const d = t - (tEst + 0.2 + i * 0.07);
            const pulse = d > 0 && d < 0.5 ? Math.sin((d / 0.5) * Math.PI) * 0.16 : 0;
            return (
              <span key={i} style={{display: 'inline-block', transformOrigin: '50% 85%', transform: `scale(${1 + pulse})`}}>
                {ch}
              </span>
            );
          })}
        </Bubble>
      </div>
    </>
  );
};

export const Fotos: React.FC<{t: number}> = ({t}) => (
  // la pared "Ciempiés sensorial" de la sala
  <FotoCard t={t} t0={T('sensoriomotora') + 0.25} t1={T('así') - 0.1} src="cet/p_sensorial_card.jpg" left={640} top={540} w={360} h={236} rot={3} />
);

// ---------------------------------------------------------------- 5 · talleres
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
    <svg viewBox="-8 -8 116 116" width={size} height={size} style={{position: 'absolute', left, top, opacity: 1 - q, transform: `rotate(${kind % 2 ? 5 : -6}deg)`}}>
      <rect x={-6} y={-6} width={112} height={112} rx={20} fill={K.white} opacity={Math.min(1, pop(t, t0 - 0.1, 0.4))} />
      {dd.d.map((d, i) => {
        const k = clamp(p * dd.d.length - i, 0, 1);
        return <path key={i} d={d} pathLength={1} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${k} 2`} opacity={k > 0 ? 1 : 0} />;
      })}
    </svg>
  );
};

export const Talleres: React.FC<{t: number}> = ({t}) => {
  const items = [
    {name: 'terapia ocupacional', t0: T('terapia') - 0.1, size: 62, color: K.pink, ink: K.pink},
    {name: 'psicomotricidad', t0: T('psicomotricidad') - 0.1, size: 80, color: K.yellow, ink: K.orange},
    {name: 'musicoterapia', t0: T('musicoterapia') - 0.1, size: 88, color: K.green, ink: K.green},
    {name: 'psicopedagogía', t0: T('psicopedagogía') - 0.1, size: 84, color: K.orange, ink: K.violet},
  ];
  const end = INFO_OUT - 0.25;
  const hOut = items[0].t0 - 0.15;
  return (
    <>
      <div style={at(80, 290)}>
        <Bubble t={t} t0={T('diferentes') - 0.1} t1={hOut} color={K.white} size={46} weight={500} tilt={-1}>
          diferentes
        </Bubble>
      </div>
      <div style={at(72, 372)}>
        <Bubble t={t} t0={T('talleres') - 0.1} t1={hOut} color={K.green} size={132} weight={700} tilt={-2}>
          talleres
        </Bubble>
      </div>
      <div style={at(80, 290)}>
        <Bubble t={t} t0={items[0].t0 - 0.1} t1={end} color={K.white} size={46} weight={500} tilt={-1}>
          talleres
        </Bubble>
      </div>
      {items.map((it, i) => {
        const t1 = i < items.length - 1 ? items[i + 1].t0 - 0.12 : end;
        return (
          <React.Fragment key={i}>
            <div style={at(72, 372)}>
              <Bubble t={t} t0={it.t0} t1={t1} color={it.color} size={it.size} weight={700} tilt={-2}>
                {it.name}
              </Bubble>
            </div>
            <Doodle t={t} t0={it.t0 + 0.2} t1={t1} kind={i} color={it.ink} left={790} top={540} />
          </React.Fragment>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- 6 · carpetas
export const Carpetas: React.FC<{t: number}> = ({t}) => (
  <div style={at(80, 290)}>
    <Bubble t={t} t0={T('carpetas') - 0.25} t1={T('uno') - 0.1} color={K.yellow} size={60} weight={600} tilt={-2}>
      sus carpetas
    </Bubble>
  </div>
);

// ---------------------------------------------------------------- 7 · cierre del discurso
export const Cierre: React.FC<{t: number}> = ({t}) => {
  if (t < PANEL2_OUT) return null;
  const out = OUTRO_AT - 0.1;
  const tPot = T('potencial');
  const dim = (w: string) => lerp(0.3, 1, prog(t, T(w) - 0.05, 0.25, easeOut));
  const word = 'potencial';
  return (
    <>
      <div style={at(80, 290)}>
        <Bubble t={t} t0={T('siempre') - 0.05} t1={out} color={K.white} size={48} weight={500} tilt={-1}>
          siempre <span style={{fontWeight: 700, opacity: dim('mirando')}}>mirando </span>
          <span style={{opacity: dim('el')}}>el</span>
        </Bubble>
      </div>
      <div style={at(72, 376)}>
        <Bubble t={t} t0={tPot - 0.12} t1={out} color={K.pink} size={128} weight={700} tilt={-2}>
          {word.split('').map((ch, i) => {
            // las letras llegan chiquitas y terminan de crecer cuando dice "puedan tener"
            const k = pop(t, tPot - 0.04 + i * 0.05, 0.5);
            const target = 0.55 + 0.45 * (i / (word.length - 1));
            const grow = prog(t, T('puedan') - 0.15 + i * 0.035, 0.7, easeIO);
            return (
              <span key={i} style={{display: 'inline-block', transformOrigin: '50% 82%', transform: `scale(${lerp(target, 1, grow) * k})`}}>
                {ch}
              </span>
            );
          })}
        </Bubble>
      </div>
      <div style={at(96, 578)}>
        <Bubble t={t} t0={T('que', 2) + 0.05} t1={out} color={K.yellow} size={56} weight={600} tilt={2}>
          que puedan tener
        </Bubble>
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
