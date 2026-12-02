import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {easeOut, lerp, prog} from '../ui';
import {FONT, K, Label, Marker, PaletteBar, Rise, Trazo, abs} from '../charla/kit';

// 3 de diciembre · Día Internacional de las Personas con Discapacidad
export const FPS = 30;
// Factor de velocidad global: el guion está escrito en "segundos de guion" y se reproduce más rápido.
const SPEED = 1.14;
const fr = (sec: number) => Math.round((sec / SPEED) * FPS);

// Lugares con imagen real de fondo (pantalla completa)
type Place = {word: string; color: string; text?: string; clip?: string; img?: string};
const PLACES: Place[] = [
  {word: 'el aula.', color: K.green, clip: 'aula'},
  {word: 'la cancha.', color: K.orange, img: 'cancha'},
  {word: 'el trabajo.', color: K.yellow, clip: 'trabajo'},
  {word: 'la música.', color: K.pink, text: K.white, img: 'musica'},
  {word: 'su proyecto.', color: K.violet, text: K.white, clip: 'collares'},
  {word: 'el baile.', color: K.green, img: 'baile'},
  {word: 'los amigos.', color: K.orange, img: 'amigos'},
  {word: 'el juego.', color: K.yellow, clip: 'juego'},
  {word: 'el estudio.', color: K.pink, text: K.white, clip: 'cuaderno'},
];
// Ráfaga: solo cambia la palabra
const WORDS = [
  'la calle.',
  'el colectivo.',
  'el subte.',
  'la escuela.',
  'la facultad.',
  'la oficina.',
  'el súper.',
  'la plaza.',
  'el club.',
  'el gimnasio.',
  'la pileta.',
  'el recital.',
  'el cine.',
  'el teatro.',
  'el bar.',
  'el boliche.',
  'la playa.',
  'las redes.',
  'el cumple.',
  'el asado.',
  'tu barrio.',
  'tu trabajo.',
  'tu familia.',
];
const CYCLE: [string, string][] = [
  [K.green, K.ink],
  [K.orange, K.ink],
  [K.yellow, K.ink],
  [K.pink, K.white],
  [K.violet, K.white],
];

// ---- timeline (seconds) ----
const S2 = 3.1; // "No solo en un centro."
const S3 = 5.7; // "Están en ..." con imagen
const PLACE = 1.0;
const S3F = S3 + PLACES.length * PLACE; // ráfaga
// la ráfaga acelera: de 0.42 s a 0.2 s por palabra
const FL: number[] = [];
{
  let a = S3F;
  WORDS.forEach((_, i) => {
    FL.push(a);
    a += lerp(0.36, 0.15, i / (WORDS.length - 1));
  });
  FL.push(a);
}
const S3E = FL[FL.length - 1]; // "todos lados."
const S4 = S3E + 1.8; // "Son personas."
const S5 = S4 + 3.6; // "No falta capacidad. Sobran barreras."
const S6 = S5 + 4.2; // cierre
export const TOTAL = (S6 + 5.4) / SPEED;

const fontCss = [300, 400, 500, 600, 700, 800, 900]
  .map(
    (w) =>
      `@font-face{font-family:'Montserrat';font-weight:${w};font-style:normal;src:url('${staticFile(
        `fonts/montserrat-latin-${w}-normal.woff2`,
      )}') format('woff2');}`,
  )
  .join('\n');

const clip = (name: string) => staticFile(`manifiesto/${name}.mp4`);
const LEFT = 80;
const head: React.CSSProperties = {fontSize: 112, fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.02, color: K.ink};
const center = (top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  ...abs(0, top, extra),
  width: 1080,
  textAlign: 'center',
});

export const Manifiesto: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f / FPS) * SPEED;
  const dark = t >= S5 && t < S6;
  const person = t >= S4 && t < S5;
  const placeIdx = t >= S3 && t < S3F ? Math.min(PLACES.length - 1, Math.floor((t - S3) / PLACE)) : -1;
  const onVideo = placeIdx >= 0 || person;

  return (
    <AbsoluteFill style={{background: dark ? K.ink : K.white, fontFamily: FONT, overflow: 'hidden'}}>
      <style>{fontCss}</style>

      {/* ---------- 1 · ¿Dónde están las personas con discapacidad? ---------- */}
      {t < S2 + 0.4 && (
        <>
          <PaletteBar t={t} t0={0.05} t1={S2 - 0.1} left={0} top={0} width={1080} height={36} />
          <Label t={t} t0={0.15} t1={S2 - 0.25} left={LEFT} top={600} text="3 DE DICIEMBRE" rule={K.pink} size={32} />
          <div style={abs(LEFT, 710, head)}>
            <div>
              <Rise t={t} t0={0.25} t1={S2 - 0.2}>
                ¿Dónde están
              </Rise>
            </div>
            <div>
              <Rise t={t} t0={0.5} t1={S2 - 0.17}>
                las personas
              </Rise>
            </div>
            <div>
              <Rise t={t} t0={0.75} t1={S2 - 0.14}>
                con
              </Rise>
            </div>
            <div style={{marginLeft: -20, marginTop: 6}}>
              <Marker t={t} t0={1.0} t1={S2 - 0.1} color={K.yellow}>
                discapacidad?
              </Marker>
            </div>
          </div>
        </>
      )}

      {/* ---------- 2 · No solo en un centro ---------- */}
      {t >= S2 - 0.1 && t < S3 + 0.3 && (
        <>
          <div style={abs(LEFT, 760, {...head, fontSize: 128})}>
            <div>
              <Rise t={t} t0={S2 + 0.1} t1={S3 - 0.2}>
                No solo
              </Rise>
            </div>
            <div>
              <Rise t={t} t0={S2 + 0.3} t1={S3 - 0.15}>
                en un centro.
              </Rise>
            </div>
          </div>
          <Trazo t={t} t0={S2 + 0.8} t1={S3 - 0.25} left={LEFT} top={1050} w={560} gradient id="tz2" dur={0.7} />
        </>
      )}

      {/* ---------- 3 · Están en ... (el texto queda fijo en el centro, solo cambia la palabra) ---------- */}
      {placeIdx >= 0 && (
        <>
          {PLACES.map((pl, i) => {
            const a = S3 + i * PLACE;
            if (t < a || t >= a + PLACE) return null;
            return (
              <AbsoluteFill key={pl.word} style={{transform: `scale(${lerp(1.1, 1.02, prog(t, a, PLACE, (x) => x))})`}}>
                {pl.clip ? (
                  <Sequence from={fr(a)} layout="none">
                    <OffthreadVideo src={clip(pl.clip)} muted playbackRate={SPEED} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
                  </Sequence>
                ) : (
                  <Img src={staticFile(`manifiesto/${pl.img}.jpg`)} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
                )}
              </AbsoluteFill>
            );
          })}
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.22)'}} />
        </>
      )}
      {t >= S3 && t < S4 && (
        <>
          <div style={center(790, head)}>
            <span style={{display: 'inline-block', background: K.white, padding: '4px 22px', transform: `translateY(${(1 - prog(t, S3, 0.3)) * 30}px)`, opacity: prog(t, S3, 0.2)}}>
              Están en
            </span>
          </div>
          {PLACES.map((pl, i) => {
            const a = S3 + i * PLACE;
            if (t < a || t >= a + PLACE) return null;
            const k = prog(t, a, 0.22, easeOut);
            return (
              <div key={pl.word} style={center(930, head)}>
                <span style={{display: 'inline-block', background: pl.color, color: pl.text ?? K.ink, padding: '4px 22px', transform: `translateY(${(1 - k) * 28}px)`}}>
                  {pl.word}
                </span>
              </div>
            );
          })}
          {WORDS.map((w, i) => {
            if (t < FL[i] || t >= FL[i + 1]) return null;
            const [bg, fg] = CYCLE[i % CYCLE.length];
            const k = prog(t, FL[i], 0.1, easeOut);
            return (
              <div key={w} style={center(930, head)}>
                <span style={{display: 'inline-block', background: bg, color: fg, padding: '4px 22px', transform: `translateY(${(1 - k) * 18}px)`}}>{w}</span>
              </div>
            );
          })}
          {t >= S3E && (
            <>
              <div style={center(930, {...head, fontSize: 128})}>
                <Rise t={t} t0={S3E} t1={S4 - 0.2} dur={0.35}>
                  todos lados.
                </Rise>
              </div>
              <Trazo t={t} t0={S3E + 0.2} t1={S4 - 0.25} left={230} top={1090} w={620} gradient id="tz3" dur={0.7} />
            </>
          )}
        </>
      )}

      {/* ---------- 4 · Son personas (tres fotos, una por línea) ---------- */}
      {person && (
        <>
          {['p1', 'p2', 'p3'].map((n, i) => {
            const a = S4 + i * ((S5 - S4) / 3);
            if (t < a) return null;
            return (
              <AbsoluteFill key={n} style={{transform: `translateY(${[0, 0, -170][i]}px) scale(${lerp(1.1, 1.02, prog(t, a, (S5 - S4) / 3 + 0.3, (x) => x)) + [0, 0, 0.2][i]})`}}>
                <Img src={staticFile(`manifiesto/${n}.jpg`)} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
              </AbsoluteFill>
            );
          })}
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.18)'}} />
          <div style={center(1270, {...head, fontSize: 118})}>
            <Marker t={t} t0={S4 + 0.12} t1={S5 - 0.15} color={K.white}>
              Son personas.
            </Marker>
          </div>
          {['Con planes.', 'Con humor.', 'Con ganas.'].map((w, i) => {
            const a = S4 + i * ((S5 - S4) / 3);
            const b = i === 2 ? S5 : a + (S5 - S4) / 3;
            if (t < a + 0.25 || t >= b) return null;
            const k = prog(t, a + 0.25, 0.2, easeOut);
            const [bg, fg] = CYCLE[[2, 3, 0][i]];
            return (
              <div key={w} style={center(1420, {...head, fontSize: 96})}>
                <span style={{display: 'inline-block', background: bg, color: fg, padding: '4px 22px', transform: `translateY(${(1 - k) * 22}px)`}}>{w}</span>
              </div>
            );
          })}
        </>
      )}

      {/* ---------- 5 · No falta capacidad. Sobran barreras ---------- */}
      {dark && (
        <div style={abs(LEFT, 680, {...head, color: K.white, fontSize: 128})}>
          <div>
            <Rise t={t} t0={S5 + 0.2} t1={S6 - 0.25}>
              No falta
            </Rise>
          </div>
          <div>
            <Rise t={t} t0={S5 + 0.4} t1={S6 - 0.2}>
              capacidad.
            </Rise>
          </div>
          <div style={{marginTop: 56}}>
            <Rise t={t} t0={S5 + 1.6} t1={S6 - 0.15}>
              Sobran
            </Rise>
          </div>
          <div style={{marginLeft: -20, marginTop: 6}}>
            <Marker t={t} t0={S5 + 1.85} t1={S6 - 0.1} color={K.yellow}>
              barreras.
            </Marker>
          </div>
        </div>
      )}

      {/* ---------- 6 · Cierre ---------- */}
      {t >= S6 && (
        <>
          <PaletteBar t={t} t0={S6 + 0.05} left={0} top={0} width={1080} height={36} />
          <Img
            src={staticFile('brand/logo-color.png')}
            style={{position: 'absolute', left: (1080 - 300) / 2, top: 300, width: 300, opacity: prog(t, S6 + 0.15, 0.5), transform: `translateY(${(1 - prog(t, S6 + 0.15, 0.6)) * 30}px)`}}
          />
          <div style={abs(LEFT, 640, {...head, fontSize: 108})}>
            {['Acompañar', 'con amor hace', 'la diferencia.'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={S6 + 0.5 + i * 0.18}>
                  {w}
                </Rise>
              </div>
            ))}
          </div>
          <Trazo t={t} t0={S6 + 1.3} left={LEFT} top={1000} w={600} gradient id="tz6" />
          <div style={abs(LEFT, 1260, {fontSize: 46, fontWeight: 700, color: K.ink})}>
            <Rise t={t} t0={S6 + 1.7}>
              3 de diciembre
            </Rise>
          </div>
          <div style={abs(LEFT, 1326, {fontSize: 40, fontWeight: 500, color: K.ink, lineHeight: 1.3})}>
            <div>
              <Rise t={t} t0={S6 + 1.85}>
                Día Internacional de las
              </Rise>
            </div>
            <div>
              <Rise t={t} t0={S6 + 1.95}>
                Personas con Discapacidad
              </Rise>
            </div>
          </div>
        </>
      )}

      {/* logo fijo durante el desarrollo */}
      {t > 0.4 && t < S6 && (
        <Img
          src={staticFile(dark || onVideo ? 'brand/logo-white.png' : 'brand/logo-color.png')}
          style={{position: 'absolute', left: (1080 - 180) / 2, top: 110, width: 180, opacity: prog(t, 0.4, 0.4)}}
        />
      )}
    </AbsoluteFill>
  );
};
