import React from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {easeIn, easeIO, easeOut, lerp, prog} from '../ui';
import {CAPS, FPS, OUTRO, SHOTS, VIDEO_END} from './data';
import {FONT, IcoLorito, IcoMate, IcoPez, IcoTortuga, K, TRAZO} from './kit';

// v2 · Direccion limpia y editorial: video siempre a pantalla completa, tipografia blanca directa
// sobre la imagen (sin cajas), un solo acento naranja, preguntas escritas sobre el plano de Matias.

const fontCss =
  [300, 400, 500, 600, 700, 800, 900]
    .map((w) => `@font-face{font-family:'Montserrat';font-weight:${w};font-style:normal;src:url('${staticFile(`fonts/montserrat-latin-${w}-normal.woff2`)}') format('woff2');}`)
    .join('\n') + '\n.mono *{stroke:#fff !important;fill:none !important}';

const SHADOW = '0 2px 22px rgba(0,0,0,0.38), 0 1px 3px rgba(0,0,0,0.25)';

// Preguntas de la entrevistadora: [inicio, fin]
const QS: {a: number; b: number; lines: [string, number][][]}[] = [
  {a: 2.867, b: 4.84, lines: [[['¿Hace ', 300], ['cuántos años', 800]], [['estás acá en el CET?', 300]]]},
  {a: 20.7, b: 23.2, lines: [[['Nos estás contando', 300]], [['que te encantan', 300]], [['los animales.', 800]]]},
  {a: 28.1, b: 29.78, lines: [[['¿Qué es lo que ', 300], ['más', 800]], [['te gusta hacer', 800]], [['acá en el CET?', 300]]]},
];
/** 0..1: cuanto se atenua el video (preguntas y cierre). */
const dimAt = (t: number) => {
  let d = prog(t, OUTRO, 0.6, easeIO);
  for (const q of QS) d = Math.max(d, prog(t, q.a, 0.28, easeOut) * (1 - prog(t, q.b - 0.22, 0.3, easeIO)));
  return d;
};

const VideoLayer: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const s = SHOTS.find((x) => t >= x.a && t < x.b) ?? SHOTS[SHOTS.length - 1];
  const k = Math.min(1, (t - s.a) / Math.min(s.b - s.a, 5));
  const z = lerp(s.z[0], s.z[1], k);
  const d = dimAt(t);
  const last = Math.round(VIDEO_END * FPS) - 1;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${z + d * 0.03})`, transformOrigin: `${s.o[0]}% ${s.o[1]}%`, filter: `contrast(1.04) saturate(1.06) brightness(${1 - d * 0.5}) blur(${d * 9}px)`}}>
        <Freeze frame={Math.min(frame, last)}>
          <OffthreadVideo src={staticFile('historias/base.mp4')} muted style={{width: 1080, height: 1920}} />
        </Freeze>
      </AbsoluteFill>
      {/* velos suaves para que la tipografia blanca se lea sobre la pared clara */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 820, background: 'linear-gradient(180deg, rgba(20,10,0,0.50) 0%, rgba(20,10,0,0.34) 45%, rgba(20,10,0,0) 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 900, background: 'linear-gradient(0deg, rgba(10,5,0,0.62) 0%, rgba(10,5,0,0.40) 42%, rgba(10,5,0,0) 100%)'}} />
    </AbsoluteFill>
  );
};

// ---------- Tipografia ----------
type Seg = [string, number, string?]; // texto, peso, color
type Line = {segs: Seg[]; size: number; at?: number; gap?: number; upper?: boolean; ls?: number};
/** Bloque de lineas que suben desde una mascara; sale con un fundido corto. */
const Type: React.FC<{t: number; t0: number; t1: number; x?: number; y: number; lines: Line[]; center?: boolean}> = ({t, t0, t1, x = 80, y, lines, center}) => {
  if (t < t0 || t > t1 + 0.25) return null;
  const q = prog(t, t1, 0.22, easeIn);
  return (
    <div style={{position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, textAlign: center ? 'center' : 'left', fontFamily: FONT, color: K.white, opacity: 1 - q, transform: `translateY(${-q * 14}px)`, textShadow: SHADOW}}>
      {lines.map((l, i) => {
        const p = prog(t, l.at ?? t0 + i * 0.1, 0.5, easeOut);
        return (
          <div key={i} style={{overflow: 'hidden', padding: '0.06em 0.1em 0.2em', margin: `${l.gap ?? 0}px -0.1em -0.2em`, whiteSpace: 'nowrap', fontSize: l.size, lineHeight: 1.04, letterSpacing: `${l.ls ?? -0.02}em`, textTransform: l.upper ? 'uppercase' : 'none'}}>
            <div style={{transform: `translateY(${(1 - p) * 112}%)`, opacity: p > 0 ? 1 : 0}}>
              {l.segs.map(([txt, w, c], j) => (
                <span key={j} style={{fontWeight: w, color: c ?? K.white}}>
                  {txt}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** El trazo de ADIP, fino, como unico subrayado de acento. */
const Trazo: React.FC<{t: number; t0: number; t1: number; x: number; y: number; w: number; color?: string}> = ({t, t0, t1, x, y, w, color = K.orange}) => {
  if (t < t0 || t > t1 + 0.25) return null;
  const p = prog(t, t0, 0.7, easeIO);
  const q = prog(t, t1, 0.22, easeIn);
  return (
    <svg viewBox="0 0 400 120" width={w} height={(w * 120) / 400} style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: 1 - q}}>
      <path d={TRAZO} fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  );
};

/** Ilustracion de linea blanca (sin circulo ni relleno) con su palabra debajo. */
const Item: React.FC<{t: number; t0: number; t1: number; x: number; y: number; word: string; children: React.ReactNode}> = ({t, t0, t1, x, y, word, children}) => {
  if (t < t0 || t > t1 + 0.25) return null;
  const p = prog(t, t0, 0.5, easeOut);
  const q = prog(t, t1, 0.22, easeIn);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: p * (1 - q), transform: `translateY(${(1 - p) * 26}px)`, fontFamily: FONT, color: K.white, textShadow: SHADOW}}>
      <svg className="mono" viewBox="0 0 100 100" width={150} height={150} style={{overflow: 'visible', display: 'block', marginLeft: -6, filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.3))'}}>
        {children}
      </svg>
      <div style={{fontWeight: 800, fontSize: 50, letterSpacing: '-0.02em', marginTop: 8}}>{word}</div>
    </div>
  );
};

const Dots: React.FC<{t: number; t0: number; t1: number; x: number; y: number}> = ({t, t0, t1, x, y}) => {
  if (t < t0 || t > t1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', gap: 14}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{width: 16, height: 16, borderRadius: '50%', background: K.white, opacity: 0.35 + 0.65 * Math.max(0, Math.sin((t - t0) * 5 - i * 0.9)), transform: `scale(${prog(t, t0 + i * 0.25, 0.3)})`}} />
      ))}
    </div>
  );
};

// ---------- Marca de serie ----------
const SeriesMark: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, 0.1, 0.6, easeOut) * (1 - dimAt(t));
  return (
    <div style={{position: 'absolute', left: 84, top: 262, display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT, fontWeight: 700, fontSize: 28, letterSpacing: '0.14em', color: K.white, opacity: p, textShadow: SHADOW}}>
      <span style={{width: 16, height: 16, borderRadius: '50%', background: K.orange}} />
      HISTORIAS DEL CET
      <span style={{fontWeight: 300}}>— EP. 02</span>
    </div>
  );
};

// ---------- Preguntas: escritas sobre el plano de Matias, sin cortar el video ----------
const Question: React.FC<{t: number; q: (typeof QS)[number]}> = ({t, q}) => {
  if (t < q.a || t > q.b + 0.2) return null;
  const out = prog(t, q.b - 0.2, 0.22, easeIn);
  const n = q.lines.length;
  return (
    <div style={{position: 'absolute', left: 84, right: 84, top: 760 - n * 50, fontFamily: FONT, color: K.white, opacity: 1 - out}}>
      <div style={{fontWeight: 700, fontSize: 28, letterSpacing: '0.14em', marginBottom: 30, opacity: prog(t, q.a, 0.4) * 0.9, display: 'flex', alignItems: 'center', gap: 16}}>
        <span style={{width: 56, height: 3, background: K.orange, transform: `scaleX(${prog(t, q.a, 0.5, easeOut)})`, transformOrigin: '0 50%'}} />
        LE PREGUNTAMOS
      </div>
      {q.lines.map((l, i) => {
        const p = prog(t, q.a + 0.08 + i * ((q.b - q.a) * 0.22), 0.55, easeOut);
        return (
          <div key={i} style={{overflow: 'hidden', padding: '0.06em 0.1em 0.2em', margin: '0 -0.1em -0.2em', whiteSpace: 'nowrap', fontSize: 86, lineHeight: 1.1, letterSpacing: '-0.025em'}}>
            <div style={{transform: `translateY(${(1 - p) * 112}%)`}}>
              {l.map(([txt, w], j) => (
                <span key={j} style={{fontWeight: w}}>
                  {txt}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- Subtitulos ----------
const Captions: React.FC<{t: number}> = ({t}) => {
  const c = CAPS.find((x) => x.who === 'M' && t >= x.s - 0.04 && t < x.e + 0.12);
  if (!c || t >= OUTRO) return null;
  const words = c.text.split(' ');
  const starts = c.w ?? words.map((_, i) => c.s + ((c.e - c.s) * i) / words.length);
  const inP = prog(t, c.s - 0.04, 0.18, easeOut);
  return (
    <div style={{position: 'absolute', left: 84, right: 150, top: 1290, height: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
      <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 50, lineHeight: 1.22, letterSpacing: '-0.01em', textAlign: 'center', color: K.white, opacity: inP, textShadow: '0 2px 16px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.5)', textWrap: 'balance' as any}}>
        {words.map((w, i) => (
          <span key={i} style={{opacity: t >= starts[i] - 0.03 ? 1 : 0.5}}>
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </div>
  );
};

const L = 300;
const B = 900;
const O = K.orange;

const Scenes: React.FC<{t: number}> = ({t}) => (
  <>
    {/* 1 · Apertura */}
    <Type t={t} t0={1.26} t1={2.8} y={322} lines={[{segs: [['Matías', B]], size: 196, ls: -0.04}, {segs: [['24 años', L]], size: 60, at: 2.0, gap: -6}]} />

    {/* 2 · Hace mucho */}
    <Type t={t} t0={4.9} t1={6.78} y={330} lines={[{segs: [['Hace mucho.', B]], size: 138, ls: -0.04}, {segs: [['desde que era chiquito', L]], size: 60, at: 5.72}]} />

    {/* 3 · Contexto (voz de ADIP) */}
    <Type
      t={t}
      t0={6.9}
      t1={8.74}
      y={338}
      lines={[
        {segs: [['Uno de los primeros', L]], size: 62},
        {segs: [['en formar parte de', L]], size: 62},
        {segs: [['nuestra historia.', B]], size: 62},
      ]}
    />
    <Trazo t={t} t0={7.5} t1={8.72} x={84} y={548} w={230} />

    {/* 4 · Lo que hace (plano cerrado: el texto va abajo, sobre el velo) */}
    <Type t={t} t0={9.0} t1={10.6} y={1040} lines={[{segs: [['me gusta mucho', L]], size: 52}, {segs: [['hacer música', B]], size: 112, at: 9.6, ls: -0.035}]} />
    <Type t={t} t0={10.68} t1={11.84} y={1040} lines={[{segs: [['y también', L]], size: 52, at: 99}, {segs: [['vendo pulseras', B]], size: 112, ls: -0.035}]} />
    <Type t={t} t0={12.1} t1={13.4} y={1108} lines={[{segs: [['Me divierto ', L], ['mucho.', B]], size: 96, ls: -0.035}]} />

    {/* 5 · La meta */}
    <Type t={t} t0={13.52} t1={16.12} y={330} lines={[{segs: [['el año que viene empiezo', L]], size: 54}, {segs: [['secundaria', B]], size: 142, at: 15.16, ls: -0.04}]} />
    <Trazo t={t} t0={15.4} t1={16.1} x={84} y={550} w={260} />
    <Type t={t} t0={16.2} t1={17.8} y={330} lines={[{segs: [['Una meta.', L]], size: 116, ls: -0.035}, {segs: [['Un objetivo.', B]], size: 116, at: 16.9, ls: -0.035}]} />
    <Type t={t} t0={17.9} t1={20.66} y={336} lines={[{segs: [['vamos a ver', L]], size: 92, ls: -0.03}, {segs: [['qué onda.', B]], size: 92, at: 20.18, ls: -0.03}]} />
    <Dots t={t} t0={18.5} t1={20.16} x={90} y={486} />

    {/* 6 · Mascotas */}
    <Type t={t} t0={23.32} t1={28.02} y={330} lines={[{segs: [['tengo mascotas', L]], size: 54}]} />
    <Item t={t} t0={24.62} t1={28.02} x={84} y={396} word="peces">
      <IcoPez t={t} />
    </Item>
    <Item t={t} t0={25.7} t1={28.04} x={400} y={396} word="tortugas">
      <IcoTortuga t={t} />
    </Item>
    <Item t={t} t0={26.9} t1={28.06} x={720} y={396} word="un lorito">
      <IcoLorito t={t} />
    </Item>

    {/* 7 · Lo que más le gusta */}
    <Type t={t} t0={29.9} t1={31.5} y={330} lines={[{segs: [['me gusta mucho', L]], size: 54}, {segs: [['aprender', B]], size: 150, at: 30.4, ls: -0.04}]} />
    <Type
      t={t}
      t0={31.7}
      t1={35.44}
      y={330}
      lines={[
        {segs: [['me gusta', L]], size: 54},
        {segs: [['compartir', B]], size: 138, at: 32.04, ls: -0.04},
        {segs: [['con todos los profesionales', L]], size: 50, at: 34.06, gap: 2},
      ]}
    />
    <Type t={t} t0={35.96} t1={38.32} y={336} lines={[{segs: [['tomo mate', B]], size: 104, ls: -0.035}, {segs: [['con azúcar', L]], size: 76, at: 37.5, ls: -0.03}]} />
    <Item t={t} t0={36.5} t1={38.32} x={800} y={320} word="">
      <IcoMate t={t} sugarAt={37.6} />
    </Item>

    {/* 8 · Buena onda */}
    <Type t={t} t0={38.44} t1={39.82} y={330} lines={[{segs: [['Buena onda.', B]], size: 138, ls: -0.04}]} />
    <Type t={t} t0={39.9} t1={41.14} y={334} lines={[{segs: [['recomiendo mucho', L]], size: 70}, {segs: [['a ADIP.', B]], size: 130, at: 40.5, ls: -0.035}]} />
    <Type t={t} t0={41.22} t1={42.02} y={330} lines={[{segs: [['Buena onda.', B]], size: 138, ls: -0.04}]} />
    <Trazo t={t} t0={41.35} t1={42.0} x={84} y={486} w={300} />
    <Type t={t} t0={42.4} t1={OUTRO - 0.08} y={330} lines={[{segs: [['¡Chau, chau!', B]], size: 132, ls: -0.04}]} />
  </>
);

// ---------- Cierre: sobre el ultimo plano de Matias, atenuado ----------
const Outro: React.FC<{t: number}> = ({t}) => {
  if (t < OUTRO) return null;
  const a = (d: number) => prog(t, OUTRO + d, 0.6, easeOut);
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 28, letterSpacing: '0.14em', color: K.white, opacity: a(0.25)}}>HISTORIAS DEL CET</div>
      <Type t={t} t0={OUTRO + 0.35} t1={99} y={740} center lines={[{segs: [['Ep. 02 ', L], ['Matías', B]], size: 112, ls: -0.035}]} />
      <Trazo t={t} t0={OUTRO + 0.8} t1={99} x={400} y={866} w={280} />
      <Img src={staticFile('brand/logo-white.png')} style={{position: 'absolute', left: 400, top: 1040, width: 280, opacity: a(0.9), transform: `translateY(${(1 - a(0.9)) * 20}px)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1200, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 34, color: K.white, opacity: a(1.2)}}>Acompañar con amor hace la diferencia</div>
    </>
  );
};

export const Matias: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontCss}</style>
      <VideoLayer t={t} frame={frame} />
      <SeriesMark t={t} />
      <Scenes t={t} />
      {QS.map((q, i) => (
        <Question key={i} t={t} q={q} />
      ))}
      <Captions t={t} />
      <Outro t={t} />
    </AbsoluteFill>
  );
};
