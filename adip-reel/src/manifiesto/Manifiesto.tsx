import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {easeIO, easeIn, easeOut, lerp, prog} from '../ui';
import {FONT, K, Label, Marker, PaletteBar, Rise, Trazo, abs} from '../charla/kit';

// 3 de diciembre · Día Internacional de las Personas con Discapacidad
export const FPS = 30;

// ---- timeline (seconds) ----
const S1 = 0; // "La discapacidad no es un lugar."
const S2 = 3.3; // "No vive en un centro, ni en un diagnóstico."
const S3 = 6.8; // "Está en ..." + planos
const PLACE = 1.7; // duración de cada lugar con imagen
const FLASH = 0.42; // duración de cada lugar solo texto

type Place = {word: string; color: string; text?: string; clip: string};
const PLACES: Place[] = [
  {word: 'el aula.', color: K.green, clip: 'aula'},
  {word: 'el trabajo.', color: K.orange, clip: 'trabajo'},
  {word: 'un proyecto.', color: K.yellow, clip: 'collares'},
  {word: 'el juego.', color: K.pink, text: K.white, clip: 'juego'},
  {word: 'cada cuaderno.', color: K.violet, text: K.white, clip: 'cuaderno'},
];
const FLASHES: [string, string, string][] = [
  ['la calle.', K.green, K.ink],
  ['la cancha.', K.orange, K.ink],
  ['el colectivo.', K.yellow, K.ink],
  ['tu familia.', K.pink, K.white],
  ['tu trabajo.', K.violet, K.white],
];
const S3F = S3 + PLACES.length * PLACE; // flashes
const S3E = S3F + FLASHES.length * FLASH; // "todos lados."
const S4 = S3E + 1.7; // "Son personas."
const S5 = S4 + 4.6; // "No falta capacidad. Sobran barreras."
const S6 = S5 + 4.4; // cierre
export const TOTAL = S6 + 5;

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
const head: React.CSSProperties = {fontSize: 124, fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.02, color: K.ink};

/** Video dentro de "el arco" con una cabeza de color detrás. */
const Arc: React.FC<{t: number; t0: number; t1: number; name: string; color: string; from: number}> = ({t, t0, t1, name, color, from}) => {
  const p = prog(t, t0, 0.55, easeOut);
  const q = prog(t, t1 - 0.3, 0.3, easeIn);
  if (t < t0 || t >= t1) return null;
  const w = 700;
  const h = 980;
  const y = lerp(1920, 760, p) + q * 80;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 520,
          top: 640 + (1 - p) * 300,
          width: 760,
          height: 760,
          borderRadius: '50%',
          background: color,
          transform: `scale(${lerp(0.4, 1, p)})`,
          opacity: 1 - q,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: (1080 - w) / 2,
          top: y,
          width: w,
          height: h,
          borderRadius: `${w / 2}px ${w / 2}px 32px 32px`,
          overflow: 'hidden',
          opacity: 1 - q,
          background: K.gray,
        }}
      >
        <Sequence from={from} layout="none">
          <OffthreadVideo
            src={clip(name)}
            muted
            style={{width: w, height: (w * 1920) / 1080, objectFit: 'cover', marginTop: -120, transform: `scale(${lerp(1.12, 1.02, prog(t, t0, t1 - t0, (x) => x))})`}}
          />
        </Sequence>
      </div>
    </>
  );
};

export const Manifiesto: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const dark = t >= S5 && t < S6;
  const full = t >= S4 && t < S5;

  return (
    <AbsoluteFill style={{background: dark ? K.ink : K.white, fontFamily: FONT, overflow: 'hidden'}}>
      <style>{fontCss}</style>

      {/* ---------- 1 · La discapacidad no es un lugar ---------- */}
      {t < S2 + 0.4 && (
        <>
          <PaletteBar t={t} t0={0.05} t1={S2 - 0.1} left={0} top={0} width={1080} height={36} />
          <Label t={t} t0={0.15} t1={S2 - 0.25} left={LEFT} top={610} text="3 DE DICIEMBRE" rule={K.pink} size={32} />
          <div style={abs(LEFT, 720, {...head, fontSize: 112})}>
            <div>
              <Rise t={t} t0={0.3} t1={S2 - 0.2}>
                La discapacidad
              </Rise>
            </div>
            <div>
              <Rise t={t} t0={0.75} t1={S2 - 0.15}>
                no es un
              </Rise>
            </div>
            <div style={{marginLeft: -20, marginTop: 6}}>
              <Marker t={t} t0={1.25} t1={S2 - 0.1} color={K.yellow}>
                lugar.
              </Marker>
            </div>
          </div>
          <Trazo t={t} t0={1.7} t1={S2 - 0.2} left={LEFT} top={1120} w={560} gradient id="tz1" />
        </>
      )}

      {/* ---------- 2 · No vive en un centro ni en un diagnóstico ---------- */}
      {t >= S2 - 0.1 && t < S3 + 0.4 && (
        <div style={abs(LEFT, 690, {...head, fontSize: 112})}>
          <div>
            <Rise t={t} t0={S2 + 0.1} t1={S3 - 0.25}>
              No vive
            </Rise>
          </div>
          <div>
            <Rise t={t} t0={S2 + 0.3} t1={S3 - 0.2}>
              en un centro,
            </Rise>
          </div>
          <div style={{marginTop: 40}}>
            <Rise t={t} t0={S2 + 1.5} t1={S3 - 0.15}>
              ni en un
            </Rise>
          </div>
          <div>
            <Rise t={t} t0={S2 + 1.7} t1={S3 - 0.1}>
              diagnóstico.
            </Rise>
          </div>
        </div>
      )}

      {/* ---------- 3 · Está en ... ---------- */}
      {t >= S3 - 0.05 && t < S4 + 0.3 && (
        <>
          <div style={abs(LEFT, 300, head)}>
            <Rise t={t} t0={S3 + 0.05} t1={S4 - 0.25}>
              Está en
            </Rise>
          </div>
          {PLACES.map((pl, i) => {
            const a = S3 + i * PLACE;
            const b = a + PLACE;
            return (
              <React.Fragment key={pl.clip}>
                <Arc t={t} t0={a + 0.05} t1={b + 0.12} name={pl.clip} color={pl.color} from={Math.round((a + 0.05) * FPS)} />
                {t >= a && t < b && (
                  <div style={abs(LEFT - 20, 448, {...head, fontSize: 104})}>
                    <Marker t={t} t0={a + 0.12} t1={b - 0.16} color={pl.color} textColor={pl.text ?? K.ink}>
                      {pl.word}
                    </Marker>
                  </div>
                )}
              </React.Fragment>
            );
          })}
          {FLASHES.map(([w, bg, fg], i) => {
            const a = S3F + i * FLASH;
            if (t < a || t >= a + FLASH) return null;
            const k = prog(t, a, 0.2, easeOut);
            return (
              <div key={w} style={abs(LEFT - 20, 448, {...head, fontSize: 104, color: fg, background: bg, padding: '4px 20px', transform: `translateY(${(1 - k) * 26}px)`})}>
                {w}
              </div>
            );
          })}
          {t >= S3E && (
            <>
              <div style={abs(LEFT, 448, {...head, fontSize: 132})}>
                <Rise t={t} t0={S3E} t1={S4 - 0.2} dur={0.4}>
                  todos lados.
                </Rise>
              </div>
              <Trazo t={t} t0={S3E + 0.2} t1={S4 - 0.25} left={LEFT} top={600} w={620} gradient id="tz3" dur={0.7} />
            </>
          )}
        </>
      )}

      {/* ---------- 4 · Son personas ---------- */}
      {full && (
        <>
          <AbsoluteFill style={{opacity: prog(t, S4, 0.3, easeIO), transform: `scale(${lerp(1.08, 1, prog(t, S4, S5 - S4, (x) => x))})`}}>
            <Sequence from={Math.round(S4 * FPS)} layout="none">
              <OffthreadVideo src={clip('matias')} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} />
            </Sequence>
          </AbsoluteFill>
          <div style={abs(LEFT - 20, 1180, {...head, fontSize: 118})}>
            <Marker t={t} t0={S4 + 0.35} t1={S5 - 0.2} color={K.white}>
              Son personas.
            </Marker>
          </div>
          {['Con planes.', 'Con humor.', 'Con ganas.'].map((w, i) => (
            <div key={w} style={abs(LEFT - 20, 1340 + i * 96, {fontSize: 62, fontWeight: 800, letterSpacing: '-0.02em'})}>
              <Marker t={t} t0={S4 + 1.3 + i * 0.55} t1={S5 - 0.18 + i * 0.03} color={K.ink} textColor={K.white} pad={[20, 8]}>
                {w}
              </Marker>
            </div>
          ))}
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
            <Rise t={t} t0={S5 + 1.7} t1={S6 - 0.15}>
              Sobran
            </Rise>
          </div>
          <div style={{marginLeft: -20, marginTop: 6}}>
            <Marker t={t} t0={S5 + 1.95} t1={S6 - 0.1} color={K.yellow}>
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

      {/* isotipo fijo durante el desarrollo */}
      {t > 0.4 && t < S6 && !full && (
        <Img
          src={staticFile(dark ? 'brand/logo-white.png' : 'brand/logo-color.png')}
          style={{position: 'absolute', left: (1080 - 180) / 2, top: 110, width: 180, opacity: prog(t, 0.4, 0.4)}}
        />
      )}
    </AbsoluteFill>
  );
};
