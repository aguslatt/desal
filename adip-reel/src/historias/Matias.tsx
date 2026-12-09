import React from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {easeIn, easeIO, easeOut, lerp, prog} from '../ui';
import {ARCH_A, ARCH_B, CAPS, FPS, OUTRO, SHOTS, VIDEO_END} from './data';
import {Badge, FONT, IcoLorito, IcoMate, IcoMusica, IcoPez, IcoPulsera, IcoTortuga, K, Strip, Trazo, pop} from './kit';

const fontCss = [300, 400, 500, 600, 700, 800, 900]
  .map((w) => `@font-face{font-family:'Montserrat';font-weight:${w};font-style:normal;src:url('${staticFile(`fonts/montserrat-latin-${w}-normal.woff2`)}') format('woff2');}`)
  .join('\n');

// ---------- Video: camara + marco ----------
type Clip = {t: number; l: number; r: number; b: number; rad: number};
const FULL: Clip = {t: 0, l: 0, r: 0, b: 0, rad: 0};
const ARCH: Clip = {t: 540, l: 60, r: 60, b: 0, rad: 480};
const END: Clip = {t: 560, l: 170, r: 170, b: 650, rad: 370};
const mix = (a: Clip, b: Clip, k: number): Clip => ({t: lerp(a.t, b.t, k), l: lerp(a.l, b.l, k), r: lerp(a.r, b.r, k), b: lerp(a.b, b.b, k), rad: lerp(a.rad, b.rad, k)});

const clipAt = (t: number): Clip => {
  if (t >= OUTRO) return mix(FULL, END, prog(t, OUTRO, 0.7, easeIO));
  if (t >= ARCH_A && t < ARCH_B) return mix({...FULL, t: 380}, ARCH, prog(t, ARCH_A, 0.5, easeOut));
  return FULL;
};

const VideoLayer: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const s = SHOTS.find((x) => t >= x.a && t < x.b) ?? SHOTS[SHOTS.length - 1];
  const k = Math.min(1, (t - s.a) / Math.min(s.b - s.a, 5));
  const z = lerp(s.z[0], s.z[1], k);
  const [dx, dy] = s.d ?? [0, 0];
  const c = clipAt(t);
  const last = Math.round(VIDEO_END * FPS) - 1;
  return (
    <AbsoluteFill style={{clipPath: `inset(${c.t}px ${c.r}px ${c.b}px ${c.l}px round ${c.rad}px ${c.rad}px 0px 0px)`}}>
      <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(${z})`, transformOrigin: `${s.o[0]}% ${s.o[1]}%`, filter: 'contrast(1.04) saturate(1.08)'}}>
        <Freeze frame={Math.min(frame, last)}>
          <OffthreadVideo src={staticFile('historias/base.mp4')} muted style={{width: 1080, height: 1920}} />
        </Freeze>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};


// ---------- Preguntas a pantalla completa (la voz de la entrevistadora es violeta) ----------
type Q = {a: number; b: number; lines: string[]; hot: string[]};
const QS: Q[] = [
  {a: 2.867, b: 4.84, lines: ['¿Hace', 'cuántos años', 'estás acá', 'en el CET?'], hot: ['cuántos', 'años']},
  {a: 20.7, b: 23.2, lines: ['Nos estás', 'contando que', 'te encantan', 'los animales.'], hot: ['animales.']},
  {a: 28.1, b: 29.78, lines: ['¿Qué es lo', 'que más', 'te gusta hacer', 'acá en el CET?'], hot: ['más', 'te', 'gusta']},
];
const QuestionCard: React.FC<Q & {t: number; n: number}> = ({t, a, b, lines, hot: keys, n}) => {
  if (t < a || t >= b + 0.3) return null;
  const out = prog(t, b - 0.24, 0.32, easeIO);
  const total = lines.join(' ').split(' ').length;
  const span = (b - a) * 0.62;
  let idx = 0;
  const circle = prog(t, a, 0.9, easeOut);
  return (
    <AbsoluteFill style={{background: K.violet, transform: `translateY(${-out * 100}%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 620 + (1 - circle) * 300, top: 1180 + (1 - circle) * 300, width: 900, height: 900, borderRadius: '50%', background: K.orange}} />
      <div style={{position: 'absolute', left: 90, top: 486, display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONT, fontWeight: 800, fontSize: 32, letterSpacing: '0.08em', color: K.white, opacity: prog(t, a, 0.3)}}>
        <span style={{background: K.white, color: K.violet, borderRadius: 40, padding: '8px 20px'}}>PREGUNTA {n}/3</span>
      </div>
      <div style={{position: 'absolute', left: 86, top: 590, fontFamily: FONT, fontWeight: 900, fontSize: 122, lineHeight: 1.06, letterSpacing: '-0.02em', color: K.white}}>
        {lines.map((l, li) => (
          <div key={li} style={{whiteSpace: 'nowrap'}}>
            {l.split(' ').map((w, wi) => {
              const t0 = a + 0.06 + (idx++ / total) * span;
              const p = prog(t, t0, 0.34, easeOut);
              return (
                <span key={wi} style={{display: 'inline-block', overflow: 'hidden', padding: '0.08em 0.02em 0.2em', margin: '-0.08em -0.02em -0.2em', marginRight: '0.24em'}}>
                  <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)`, color: keys.includes(w) ? K.yellow : K.white}}>{w}</span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <Trazo t={t} t0={a + span * 0.8} t1={99} x={90} y={590 + lines.length * 129 + 70} w={420} color={K.orange} />
    </AbsoluteFill>
  );
};

// ---------- Subtitulos accesibles ----------
const Captions: React.FC<{t: number}> = ({t}) => {
  const c = CAPS.find((x) => x.who === 'M' && t >= x.s - 0.04 && t < x.e + 0.12);
  if (!c || t >= OUTRO || QS.some((q) => t >= q.a && t < q.b)) return null;
  const words = c.text.split(' ');
  const starts = c.w ?? words.map((_, i) => c.s + ((c.e - c.s) * i) / words.length);
  const inP = prog(t, c.s - 0.04, 0.16, easeOut);
  const E = c.who === 'E';
  return (
    <div style={{position: 'absolute', left: 70, right: 130, top: 1300, height: 190, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
      <div
        style={{
          background: E ? K.violet : K.ink,
          borderRadius: 22,
          padding: '18px 30px 20px',
          fontFamily: FONT,
          fontWeight: 700,
          fontStyle: E ? 'italic' : 'normal',
          fontSize: 48,
          lineHeight: 1.22,
          textAlign: 'center',
          color: K.white,
          opacity: inP,
          transform: `translateY(${(1 - inP) * 14}px)`,
          maxWidth: 880,
          textWrap: 'balance' as any,
        }}
      >
        {words.map((w, i) => {
          const on = t >= starts[i] - 0.03;
          const cur = on && (i === words.length - 1 || t < starts[i + 1] - 0.03);
          return (
            <span key={i} style={{color: E ? K.white : cur ? K.orange : K.white, opacity: on ? 1 : 0.5}}>
              {w}
              {i < words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- Recursos de serie ----------
/** Pestaña vertical de la serie, pegada al borde izquierdo. */
const SeriesTab: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, 2.95, 0.5, easeOut) * (1 - prog(t, OUTRO - 0.1, 0.25, easeIn));
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: -58 + p * 58, top: 760, width: 58, height: 500, background: K.orange, borderRadius: '0 18px 18px 0', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{transform: 'rotate(-90deg)', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 800, fontSize: 26, letterSpacing: '0.08em', color: K.ink}}>
        HISTORIAS DEL CET <span style={{color: K.white}}>·</span> EP. 02
      </div>
    </div>
  );
};

/** Barrido de color que tapa el corte entre capitulos. */
const Sweep: React.FC<{t: number; at: number; color: string}> = ({t, at, color}) => {
  const p = interpolate(t, [at - 0.2, at + 0.22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (p <= 0 || p >= 1) return null;
  const x = lerp(-135, 135, easeIO(p));
  return <div style={{position: 'absolute', left: -200, top: -100, width: 1480, height: 2120, background: color, transform: `translateX(${x}%) skewX(-12deg)`}} />;
};

const Dots: React.FC<{t: number; t0: number; t1: number; x: number; y: number}> = ({t, t0, t1, x, y}) => {
  if (t < t0 || t > t1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', gap: 16}}>
      {[0, 1, 2].map((i) => {
        const s = pop(t, t0 + i * 0.3);
        const b = Math.sin((t - t0) * 6 - i * 0.9) * 8;
        return <div key={i} style={{width: 30, height: 30, borderRadius: '50%', background: [K.orange, K.white, K.violet][i], transform: `translateY(${b}px) scale(${s})`}} />;
      })}
    </div>
  );
};

/** Fila de "cabezas" unidas: compartir con todos. */
const Cabezas: React.FC<{t: number; t0: number; t1: number; x: number; y: number}> = ({t, t0, t1, x, y}) => {
  if (t < t0 || t > t1 + 0.2) return null;
  const q = 1 - prog(t, t1, 0.16, easeIn);
  const cols = [K.orange, K.violet, K.yellow, K.pink, K.green, K.white];
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex'}}>
      {cols.map((c, i) => (
        <div key={i} style={{width: 64, height: 64, marginLeft: i ? -12 : 0, borderRadius: '50%', background: c, border: `5px solid ${K.ink}`, boxSizing: 'border-box', transform: `scale(${pop(t, t0 + i * 0.11) * q})`}} />
      ))}
    </div>
  );
};

// ---------- Escenas ----------
const Scenes: React.FC<{t: number}> = ({t}) => (
  <>
    {/* 1 · Apertura de serie sobre el saludo */}
    <Strip t={t} t0={0.08} t1={2.8} x={80} y={272} size={36} weight={800} bg={K.orange} ls={0.06} pad={[20, 12]}>
      Historias del CET
    </Strip>
    <Strip t={t} t0={0.26} t1={2.8} x={512} y={272} size={36} weight={800} bg={K.violet} fg={K.white} ls={0.06} pad={[20, 12]}>
      Ep. 02
    </Strip>
    <Strip t={t} t0={1.26} t1={2.82} x={70} y={372} size={168} impact rot={-3} pad={[34, 8]}>
      Matías
    </Strip>
    <Trazo t={t} t0={1.5} t1={2.75} x={430} y={512} w={330} rot={-3} />
    <Badge t={t} t0={2.0} t1={2.8} cx={905} cy={690} r={112} bg={K.orange} tilt={8}>
      <text x="50" y="58" textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize="58" fill={K.ink}>24</text>
      <text x="50" y="84" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize="21" letterSpacing="1.5" fill={K.ink}>AÑOS</text>
    </Badge>

    {/* 2 · ¿Hace cuánto? */}
    <Strip t={t} t0={4.9} t1={6.78} x={70} y={286} size={118} impact bg={K.orange} rot={-3}>
      Hace mucho.
    </Strip>
    <Strip t={t} t0={5.72} t1={6.8} x={150} y={452} size={50} weight={600} upper={false} rot={-3} pad={[22, 12]}>
      desde que era chiquito
    </Strip>

    {/* 3 · Contexto institucional mientras cuenta que le gusta venir */}
    <Context t={t} t0={6.9} t1={8.76} />

    {/* 4 · Lo que hace (bloque arco, fondo crema) */}
    <Strip t={t} t0={8.92} t1={11.86} x={80} y={270} size={54} weight={500} upper={false} bg="transparent" pad={[0, 4]}>
      Me gusta mucho
    </Strip>
    <Strip t={t} t0={9.6} t1={10.6} x={76} y={346} size={112} impact bg={K.orange} rot={-2}>
      hacer música
    </Strip>
    <Badge t={t} t0={9.86} t1={11.86} cx={160} cy={610} r={100} bg={K.white} tilt={-8}>
      <IcoMusica t={t} />
    </Badge>
    <Strip t={t} t0={10.68} t1={11.86} x={76} y={346} size={98} impact bg={K.ink} fg={K.white} rot={-2}>
      vendo pulseras
    </Strip>
    <Badge t={t} t0={11.0} t1={11.86} cx={920} cy={610} r={100} bg={K.white} tilt={8}>
      <IcoPulsera t={t} />
    </Badge>
    <Strip t={t} t0={12.04} t1={13.42} x={80} y={284} size={84} bg="transparent" pad={[0, 4]}>
      Me divierto
    </Strip>
    <Strip t={t} t0={12.86} t1={13.42} x={76} y={392} size={124} impact bg={K.orange} rot={-3}>
      mucho.
    </Strip>

    {/* 5 · La meta */}
    <Strip t={t} t0={13.52} t1={16.12} x={80} y={282} size={40} weight={800} ls={0.06} pad={[20, 12]}>
      El año que viene
    </Strip>
    <Strip t={t} t0={15.16} t1={16.14} x={74} y={362} size={112} impact bg={K.orange} rot={-2}>
      secundaria
    </Strip>
    <Strip t={t} t0={16.2} t1={17.78} x={80} y={286} size={124} impact rot={-3}>
      Una meta.
    </Strip>
    <Strip t={t} t0={16.9} t1={17.8} x={130} y={440} size={96} impact bg={K.violet} fg={K.white} rot={-3}>
      Un objetivo.
    </Strip>
    <Strip t={t} t0={17.9} t1={20.16} x={80} y={292} size={62} weight={500} upper={false} pad={[24, 14]}>
      vamos a ver
    </Strip>
    <Dots t={t} t0={18.5} t1={20.16} x={520} y={318} />
    <Strip t={t} t0={20.18} t1={20.68} x={76} y={286} size={140} impact bg={K.orange} rot={-3}>
      qué onda.
    </Strip>

    {/* 6 · Los animales */}
    <Strip t={t} t0={23.32} t1={28.02} x={80} y={278} size={64} bg={K.orange} pad={[24, 12]}>
      Tengo mascotas
    </Strip>
    <Badge t={t} t0={24.62} t1={28.02} cx={200} cy={500} label="Peces" tilt={-6}>
      <IcoPez t={t} />
    </Badge>
    <Badge t={t} t0={25.7} t1={28.04} cx={540} cy={490} label="Tortugas" tilt={3}>
      <IcoTortuga t={t} />
    </Badge>
    <Badge t={t} t0={26.9} t1={28.06} cx={880} cy={500} label="Un lorito" tilt={7}>
      <IcoLorito t={t} />
    </Badge>

    {/* 7 · Lo que más le gusta */}
    <Strip t={t} t0={30.4} t1={31.5} x={76} y={292} size={132} impact bg={K.orange} rot={-3}>
      Aprender
    </Strip>
    <Strip t={t} t0={32.04} t1={35.44} x={76} y={284} size={118} impact rot={-2}>
      Compartir
    </Strip>
    <Cabezas t={t} t0={33.3} t1={35.44} x={88} y={528} />
    <Strip t={t} t0={34.06} t1={35.46} x={84} y={430} size={46} weight={700} upper={false} bg={K.violet} fg={K.white} rot={-2} pad={[22, 12]}>
      con todos los profesionales
    </Strip>
    <Strip t={t} t0={35.96} t1={38.32} x={80} y={278} size={84} impact pad={[26, 10]}>
      Tomo mate
    </Strip>
    <Strip t={t} t0={37.56} t1={38.32} x={120} y={396} size={74} impact bg={K.orange} rot={-3}>
      con azúcar
    </Strip>
    <Badge t={t} t0={36.5} t1={38.32} cx={905} cy={640} r={104} tilt={6}>
      <IcoMate t={t} sugarAt={37.6} />
    </Badge>

    {/* 8 · Buena onda / recomienda / chau */}
    <Strip t={t} t0={38.44} t1={39.82} x={76} y={280} size={128} impact rot={-4}>
      Buena
    </Strip>
    <Strip t={t} t0={38.68} t1={39.84} x={300} y={410} size={128} impact bg={K.orange} rot={-4}>
      onda
    </Strip>
    <Strip t={t} t0={39.9} t1={41.14} x={80} y={284} size={72} pad={[24, 12]}>
      Recomiendo mucho
    </Strip>
    <Strip t={t} t0={40.5} t1={41.16} x={80} y={400} size={104} impact bg={K.orange} rot={-2}>
      a ADIP
    </Strip>
    <Strip t={t} t0={41.22} t1={42.02} x={76} y={300} size={120} impact bg={K.orange} rot={-3}>
      Buena onda.
    </Strip>
    <Strip t={t} t0={42.4} t1={OUTRO - 0.05} x={76} y={300} size={124} impact rot={-3}>
      ¡Chau, chau!
    </Strip>
  </>
);

/** Apoyo narrativo: la voz de ADIP, en tarjeta crema. */
const Context: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  if (t < t0 || t > t1 + 0.2) return null;
  const p = prog(t, t0, 0.45, easeOut);
  const q = prog(t, t1, 0.16, easeIn);
  const hl = prog(t, t0 + 0.75, 0.45, easeIO);
  return (
    <div
      style={{
        position: 'absolute',
        left: 80,
        top: 276,
        width: 800,
        background: K.cream,
        borderRadius: 32,
        padding: '30px 40px 36px',
        fontFamily: FONT,
        color: K.ink,
        opacity: p * (1 - q),
        transform: `translateY(${(1 - p) * 40}px) rotate(-1.5deg)`,
      }}
    >
      <div style={{fontWeight: 800, fontSize: 26, letterSpacing: '0.08em', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 12}}>
        <span style={{width: 22, height: 22, borderRadius: '50%', background: K.orange, display: 'inline-block'}} />
        EQUIPO ADIP
      </div>
      <div style={{fontWeight: 600, fontSize: 50, lineHeight: 1.18}}>
        Uno de los primeros en formar parte de{' '}
        <span style={{position: 'relative', whiteSpace: 'nowrap', fontWeight: 900}}>
          <span style={{position: 'absolute', left: -8, right: -8, top: 6, bottom: 0, background: K.orange, transform: `scaleX(${hl})`, transformOrigin: '0 50%'}} />
          <span style={{position: 'relative'}}>nuestra historia.</span>
        </span>
      </div>
    </div>
  );
};

// ---------- Cierre ----------
const Outro: React.FC<{t: number}> = ({t}) => {
  if (t < OUTRO) return null;
  const a = (d: number) => prog(t, OUTRO + d, 0.5, easeOut);
  return (
    <>
      <Strip t={t} t0={OUTRO + 0.25} t1={99} cx={540} y={282} size={36} weight={800} bg={K.orange} ls={0.06} pad={[20, 12]}>
        Historias del CET
      </Strip>
      <div style={{position: 'absolute', left: 0, right: 0, top: 362, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 92, letterSpacing: '-0.01em', color: K.ink, opacity: a(0.4), transform: `translateY(${(1 - a(0.4)) * 30}px)`}}>
        EP. 02 <span style={{fontWeight: 300}}>—</span> MATÍAS
      </div>
      <Trazo t={t} t0={OUTRO + 0.7} t1={99} x={390} y={452} w={300} />
      <Img src={staticFile('brand/logo-color.png')} style={{position: 'absolute', left: 390, top: 1296, width: 300, opacity: a(0.7), transform: `translateY(${(1 - a(0.7)) * 24}px)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1446, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 34, color: K.ink, opacity: a(1.0)}}>
        Acompañar con amor hace la diferencia
      </div>
    </>
  );
};

export const Matias: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{background: K.cream}}>
      <style>{fontCss}</style>
      <VideoLayer t={t} frame={frame} />
      <SeriesTab t={t} />
      <Scenes t={t} />
      <Captions t={t} />
      <Sweep t={t} at={13.467} color={K.orange} />
      {QS.map((q, i) => (
        <QuestionCard key={i} t={t} n={i + 1} {...q} />
      ))}
      <Outro t={t} />
    </AbsoluteFill>
  );
};
