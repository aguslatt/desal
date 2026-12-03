import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {easeOut, lerp, prog} from '../ui';
import {FONT, K, Label, Marker, PaletteBar, Rise, Trazo, abs} from '../charla/kit';

// 3 de diciembre · Día Internacional de las Personas con Discapacidad
// Tono: declaración. Fondo blanco, tipografía negra, el color solo en la palabra.
export const FPS = 30;
// Factor de velocidad global: el guion está escrito en "segundos de guion" y se reproduce más rápido.
const SPEED = 1;
const fr = (sec: number) => Math.round((sec / SPEED) * FPS);

// Lugares con imagen real de fondo (la imagen muestra lo que dice la palabra)
type Place = {word: string; color: string; text?: string; clip?: string; img?: string; dy?: number};
const PLACES: Place[] = [
  {word: 'aprenden.', color: K.green, clip: 'aula'},
  {word: 'juegan.', color: K.yellow, clip: 'juego'},
  {word: 'crean.', color: K.orange, clip: 'collares'},
  {word: 'estudian.', color: K.pink, text: K.white, clip: 'cuaderno'},
  {word: 'entrenan.', color: K.green, img: 'cancha'},
  {word: 'hacen música.', color: K.violet, text: K.white, img: 'musica'},
  {word: 'bailan.', color: K.yellow, img: 'baile'},
  {word: 'se ríen.', color: K.orange, img: 'p1'},
];
// Ráfaga: solo cambia la palabra
const WORDS = ['trabajan.', 'viajan.', 'eligen.', 'opinan.', 'festejan.', 'se equivocan.', 'extrañan.', 'abrazan.', 'se enamoran.', 'sueñan.'];
const CYCLE: [string, string][] = [
  [K.green, K.ink],
  [K.orange, K.ink],
  [K.yellow, K.ink],
  [K.pink, K.white],
  [K.violet, K.white],
];
// Lo que hay que saber: "en vez de" -> lo correcto (la frase se reemplaza, sin tachar)
type Point = {myth: string[]; lines: string[]; sub?: string; color: string; text: string; fix: string; img: string};
const POINTS: Point[] = [
  {myth: ['“El discapacitado.”'], lines: ['Persona con', 'discapacidad.'], sub: 'Primero, la persona.', color: K.violet, text: K.white, fix: 'DECÍ', img: 'p2'},
  {myth: ['“No puede.”'], lines: ['Las barreras', 'están afuera.'], sub: 'En el entorno, no en la persona.', color: K.orange, text: K.ink, fix: 'PENSÁ', img: 'b2'},
  {myth: ['“Incluir es', 'un favor.”'], lines: ['Incluir es', 'un derecho.'], color: K.pink, text: K.white, fix: 'PENSÁ', img: 'b3'},
];
const MONT = ['a1', 'n153', 'a2', 'n8'];
const OPTS = ['1 de cada 100', '1 de cada 20', '1 de cada 6'];

// ---- timeline (segundos de guion) ----
const S3 = 0; // abre directo con las personas: "Están en ..."
const PLACE = 0.95;
const S3F = S3 + PLACES.length * PLACE; // ráfaga, acelera
const FL: number[] = [];
{
  let a = S3F;
  WORDS.forEach((_, i) => {
    FL.push(a);
    a += lerp(0.5, 0.34, i / (WORDS.length - 1));
  });
  FL.push(a);
}
const S3E = FL[FL.length - 1]; // "todos lados."
const SQ = S3E + 2.8; // 1 de cada 6
const S4 = SQ + 3.6; // "5 cosas para saber"
const S5 = S4 + 1.9; // puntos
const PT = 4.2;
const SM = S5 + POINTS.length * PT; // montaje: acompañar con amor
const MT = 1.3;
const S7 = SM + MONT.length * MT; // cierre
export const TOTAL = (S7 + 4.4) / SPEED;

// barrido de color entre escenas
const WIPES: [number, string][] = [
  [SQ, K.pink],
  [S4, K.orange],
  [S5, K.violet],
  ...POINTS.slice(1).map((_, i): [number, string] => [S5 + (i + 1) * PT, K.white]),
  [SM, K.pink],
  [S7, K.white],
];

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
// tamaño que entra en el ancho seguro según el largo de la frase
const fit = (w: string, max = 112) => Math.min(max, Math.floor(1500 / w.length));

export const Manifiesto: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f / FPS) * SPEED;
  const closing = t >= S7;
  const ptT = t >= S5 && t < SM ? (t - S5) % PT : -1;
  const flooded = ptT >= 1.55;
  const sq = t >= SQ && t < S4;
  const cv = t >= S3E && t < SQ;
  const mont = t >= SM && t < S7;
  const placeIdx = t >= S3 && t < S3F ? Math.min(PLACES.length - 1, Math.floor((t - S3) / PLACE)) : -1;

  return (
    <AbsoluteFill style={{background: K.white, fontFamily: FONT, overflow: 'hidden'}}>
      <style>{fontCss}</style>

      {/* ---------- 3 · Están en ... (texto fijo al centro, solo cambia la palabra) ---------- */}
      {placeIdx >= 0 && (
        <>
          {PLACES.map((pl, i) => {
            const a = S3 + i * PLACE;
            if (t < a || t >= a + PLACE) return null;
            return (
              <AbsoluteFill key={pl.word} style={{transform: `translateY(${pl.dy ?? 0}px) scale(${lerp(1.1, 1.02, prog(t, a, PLACE, (x) => x)) + (pl.dy ? 0.36 : 0)})`}}>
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
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.24)'}} />
        </>
      )}
      {cv && (
        <>
          <AbsoluteFill style={{transform: `scale(${lerp(1.02, 1.14, prog(t, S3E, 2.8, (x) => x))})`}}>
            <Img src={staticFile('manifiesto/n5.jpg')} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
          </AbsoluteFill>
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.18)'}} />
        </>
      )}
      {t >= S3 && t < SQ && (
        <>
          <div style={center(790, head)}>
            <span style={{display: 'inline-block', background: K.white, padding: '4px 22px', transform: `translateY(${(1 - prog(t, S3, 0.3)) * 30}px)`, opacity: prog(t, S3, 0.2)}}>{t >= S3E ? 'Personas' : 'Personas que'}</span>
          </div>
          {PLACES.map((pl, i) => {
            const a = S3 + i * PLACE;
            if (t < a || t >= a + PLACE) return null;
            const k = prog(t, a, 0.2, easeOut);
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
            <div style={center(930, {...head, fontSize: 128})}>
              <Rise t={t} t0={S3E} dur={0.3}>
                <span style={{display: 'inline-block', background: K.pink, color: K.white, padding: '4px 26px'}}>como vos.</span>
              </Rise>
            </div>
          )}
        </>
      )}

      {/* ---------- 3b · 1 de cada 6 (sobre foto) ---------- */}
      {sq && (
        <>
          <AbsoluteFill style={{transform: `scale(${lerp(1.12, 1.02, prog(t, SQ, 3.6, (x) => x))})`}}>
            <Img src={staticFile('manifiesto/n144.jpg')} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
          </AbsoluteFill>
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.5)'}} />
          <div style={abs(LEFT, 700, {...head, color: K.white, fontSize: 154})}>
            <Rise t={t} t0={SQ + 0.2} dur={0.35}>
              1 de cada 6
            </Rise>
          </div>
          <div style={abs(LEFT, 900, {...head, color: K.white, fontSize: 98})}>
            <div>
              <Rise t={t} t0={SQ + 0.5} dur={0.35}>
                personas tiene
              </Rise>
            </div>
            <div style={{marginLeft: -20, marginTop: 6}}>
              <Marker t={t} t0={SQ + 0.7} t1={S4 + 1} color={K.pink}>
                una discapacidad.
              </Marker>
            </div>
          </div>
          <div style={abs(LEFT, 1180, {fontSize: 34, fontWeight: 600, color: K.white, opacity: prog(t, SQ + 1.1, 0.3)})}>Fuente: Organización Mundial de la Salud</div>
        </>
      )}

      {/* ---------- 4 · 5 cosas para saber ---------- */}
      {t >= S4 && t < S5 && (
        <>
          <div style={abs(560, 300, {fontSize: 1000, fontWeight: 900, lineHeight: 1, color: K.yellow, letterSpacing: '-0.05em', transformOrigin: '50% 60%', transform: `scale(${lerp(2, 1, prog(t, S4 + 0.05, 0.35, easeOut))})`})}>3</div>
          <div style={abs(LEFT, 800, {...head, fontSize: 128})}>
            {['Hoy,', '3 cosas', 'para saber.'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={S4 + 0.15 + i * 0.12} dur={0.35}>
                  {w}
                </Rise>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ---------- 5 · puntos: en vez de -> lo correcto ---------- */}
      {t >= S5 && t < SM && (
        <>
          {POINTS.map((p, i) => {
            const a = S5 + i * PT;
            if (t < a || t >= a + PT) return null;
            const flood = prog(t, a + 1.5, 0.45, easeOut);
            const on = flood > 0;
            const tag: React.CSSProperties = {fontSize: 40, fontWeight: 800, letterSpacing: '0.14em', padding: '10px 22px 10px 26px'};
            return (
              <React.Fragment key={i}>
                <div style={abs(LEFT, 880, {...tag, background: K.ink, color: K.white, opacity: prog(t, a + 0.15, 0.25)})}>EN VEZ DE</div>
                <div style={abs(LEFT, 990, {...head, fontSize: 90})}>
                  {p.myth.map((w, j) => (
                    <div key={w}>
                      <Rise t={t} t0={a + 0.25 + j * 0.1} dur={0.3}>
                        {w}
                      </Rise>
                    </div>
                  ))}
                </div>
                {/* inundación de color desde el número */}
                <AbsoluteFill style={{clipPath: `circle(${flood * 2300}px at ${LEFT + 150}px 600px)`}}>
                  <Img src={staticFile(`manifiesto/${p.img}.jpg`)} style={{width: 1080, height: 1920, objectFit: 'cover', filter: 'grayscale(1)', transform: `scale(${lerp(1.1, 1.02, prog(t, a + 1.5, PT - 1.5, (x) => x))})`}} />
                  <AbsoluteFill style={{background: p.color, opacity: 0.84}} />
                </AbsoluteFill>
                {on && (
                  <>
                    <div style={abs(LEFT, 880, {...tag, background: K.white, color: K.ink, opacity: prog(t, a + 1.65, 0.25)})}>{p.fix}</div>
                    <div style={abs(LEFT, 990, {...head, fontSize: 112, color: p.text})}>
                      {p.lines.map((w, j) => (
                        <div key={w}>
                          <Rise t={t} t0={a + 1.7 + j * 0.1} dur={0.3}>
                            {w}
                          </Rise>
                        </div>
                      ))}
                      {p.sub && (
                        <div style={{marginTop: 36, fontSize: 52, fontWeight: 700, letterSpacing: '-0.01em'}}>
                          <Rise t={t} t0={a + 2.2} dur={0.3}>
                            {p.sub}
                          </Rise>
                        </div>
                      )}
                    </div>
                  </>
                )}
                <div
                  style={abs(LEFT - 14, 330, {
                    fontSize: 540,
                    fontWeight: 900,
                    lineHeight: 1,
                    letterSpacing: '-0.05em',
                    color: on ? K.white : p.color,
                    transformOrigin: '20% 60%',
                    transform: `scale(${lerp(1.8, 1, prog(t, a + 0.05, 0.3, easeOut)) * (1 + 0.1 * Math.sin(flood * Math.PI))})`,
                    opacity: prog(t, a + 0.05, 0.12),
                  })}
                >
                  {i + 1}
                </div>
              </React.Fragment>
            );
          })}
          {POINTS.map((p, i) => {
            const a = S5 + i * PT;
            const k = t < a ? 0 : Math.min(1, (t - a) / PT);
            return (
              <div key={i} style={abs(LEFT + i * 313, 1560, {width: 294, height: 14, background: 'rgba(0,0,0,0.16)'})}>
                <div style={{width: `${k * 100}%`, height: 14, background: K.ink}} />
              </div>
            );
          })}
        </>
      )}

      {/* ---------- 6 · montaje: acompañar con amor ---------- */}
      {mont && (
        <>
          {MONT.map((m, i) => {
            const a = SM + i * MT;
            if (t < a || t >= a + MT) return null;
            return (
              <AbsoluteFill key={m} style={{transform: `scale(${lerp(1.12, 1.02, prog(t, a, MT, (x) => x))})`}}>
                <Img src={staticFile(`manifiesto/${m}.jpg`)} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
              </AbsoluteFill>
            );
          })}
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.34)'}} />
          {[
            ['Acompañar', K.white, K.ink],
            ['con amor', K.white, K.ink],
            ['hace la diferencia.', K.pink, K.white],
          ].map(([w, bg, fg], i) => {
            const k = prog(t, SM + 0.15 + i * 0.25, 0.3, easeOut);
            return (
              <div key={w} style={center(1180 + i * 132, {...head, fontSize: 96})}>
                <span style={{display: 'inline-block', background: bg, color: fg, padding: '4px 22px', opacity: k, transform: `translateY(${(1 - k) * 28}px)`}}>{w}</span>
              </div>
            );
          })}
        </>
      )}

      {/* ---------- 7 · Cierre ---------- */}
      {closing && (
        <>
          <PaletteBar t={t} t0={S7 + 0.05} left={0} top={0} width={1080} height={36} />
          <Img
            src={staticFile('brand/logo-color.png')}
            style={{position: 'absolute', left: (1080 - 300) / 2, top: 300, width: 300, opacity: prog(t, S7 + 0.15, 0.5), transform: `translateY(${(1 - prog(t, S7 + 0.15, 0.6)) * 30}px)`}}
          />
          <div style={abs(LEFT, 640, {...head, fontSize: 108})}>
            {['Todo lo bueno', 'empieza', 'sin barreras.'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={S7 + 0.45 + i * 0.16}>
                  {w}
                </Rise>
              </div>
            ))}
          </div>
          <Trazo t={t} t0={S7 + 1.2} left={LEFT} top={1000} w={600} gradient id="tz7" />
          <div style={abs(LEFT, 1260, {fontSize: 46, fontWeight: 700, color: K.ink})}>
            <Rise t={t} t0={S7 + 1.5}>
              3 de diciembre
            </Rise>
          </div>
          <div style={abs(LEFT, 1326, {fontSize: 40, fontWeight: 500, color: K.ink, lineHeight: 1.3})}>
            <div>
              <Rise t={t} t0={S7 + 1.65}>
                Día Internacional de las
              </Rise>
            </div>
            <div>
              <Rise t={t} t0={S7 + 1.75}>
                Personas con Discapacidad
              </Rise>
            </div>
          </div>
        </>
      )}

      {/* logo fijo durante el desarrollo */}
      {!closing && (
        <Img src={staticFile(placeIdx >= 0 || flooded || mont || sq || cv ? 'brand/logo-white.png' : 'brand/logo-color.png')} style={{position: 'absolute', left: (1080 - 180) / 2, top: 110, width: 180, opacity: prog(t, 0.1, 0.3)}} />
      )}

      {/* barridos de color entre escenas */}
      {WIPES.map(([c, col], i) => {
        const p = (t - (c - 0.22)) / 0.44;
        if (p <= 0 || p >= 1) return null;
        return <div key={i} style={abs(0, 0, {width: 1700, height: 1920, background: col, transform: `translateX(${lerp(-1700, 1080, p)}px) skewX(-8deg)`, transformOrigin: '0 0'})} />;
      })}
    </AbsoluteFill>
  );
};
