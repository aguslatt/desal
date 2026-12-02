import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {easeOut, lerp, prog} from '../ui';
import {FONT, K, Label, Marker, PaletteBar, Rise, Trazo, abs} from '../charla/kit';

// 3 de diciembre · Día Internacional de las Personas con Discapacidad
// Tono: declaración. Fondo blanco, tipografía negra, el color solo en la palabra.
export const FPS = 30;
// Factor de velocidad global: el guion está escrito en "segundos de guion" y se reproduce más rápido.
const SPEED = 1.14;
const fr = (sec: number) => Math.round((sec / SPEED) * FPS);

// Lugares con imagen real de fondo (la imagen muestra lo que dice la palabra)
type Place = {word: string; color: string; text?: string; clip?: string; img?: string; dy?: number};
const PLACES: Place[] = [
  {word: 'el aula.', color: K.green, clip: 'aula'},
  {word: 'la cancha.', color: K.orange, img: 'cancha'},
  {word: 'la música.', color: K.pink, text: K.white, img: 'musica'},
  {word: 'el baile.', color: K.yellow, img: 'baile'},
  {word: 'los amigos.', color: K.violet, text: K.white, img: 'amigos'},
  {word: 'el juego.', color: K.green, clip: 'juego'},
];
// Ráfaga: solo cambia la palabra
const WORDS = ['la calle.', 'el colectivo.', 'la escuela.', 'la facultad.', 'el trabajo.', 'la plaza.', 'el club.', 'la pileta.', 'el recital.', 'el cine.', 'el bar.', 'la playa.', 'las redes.', 'el cumple.', 'el asado.', 'tu barrio.', 'tu familia.'];
const CYCLE: [string, string][] = [
  [K.green, K.ink],
  [K.orange, K.ink],
  [K.yellow, K.ink],
  [K.pink, K.white],
  [K.violet, K.white],
];
// Lo que hay que saber: mito tachado -> lo correcto
type Point = {myth: string[]; lines: string[]; sub?: string; color: string; text: string};
const POINTS: Point[] = [
  {myth: ['“El discapacitado.”'], lines: ['Persona con', 'discapacidad.'], sub: 'Primero, la persona.', color: K.violet, text: K.white},
  {myth: ['“No puede.”'], lines: ['Las barreras', 'están afuera.'], sub: 'En el entorno, no en la persona.', color: K.orange, text: K.ink},
  {myth: ['“Incluir es', 'un favor.”'], lines: ['Es un', 'derecho.'], color: K.pink, text: K.white},
  {myth: ['“Le hablo al', 'acompañante.”'], lines: ['Hablale a', 'la persona.'], color: K.green, text: K.ink},
  {myth: ['“Ayudo sin', 'preguntar.”'], lines: ['Antes de ayudar,', 'preguntá.'], sub: 'Cada persona sabe lo que necesita.', color: K.yellow, text: K.ink},
];
const OPTS = ['1 de cada 100', '1 de cada 20', '1 de cada 6'];

// ---- timeline (segundos de guion) ----
const S2 = 2.7; // "¿Sabés por qué es hoy?"
const SB = S2 + 1.7; // 1992 · ONU
const SC = SB + 3.1; // ¿Cuántas personas? (opciones)
const S3 = SC + 4.7; // "Están en ..." con imagen
const PLACE = 0.9;
const S3F = S3 + PLACES.length * PLACE; // ráfaga, acelera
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
const S4 = S3E + 1.4; // "5 cosas para saber"
const S5 = S4 + 1.7; // puntos
const PT = 3.0;
const S7 = S5 + POINTS.length * PT; // cierre
export const TOTAL = (S7 + 5.4) / SPEED;

// barrido de color entre escenas
const WIPES: [number, string][] = [
  [S2, K.yellow],
  [SB, K.violet],
  [SC, K.pink],
  [S3, K.green],
  [S4, K.orange],
  [S5, K.violet],
  ...POINTS.slice(1).map((_, i): [number, string] => [S5 + (i + 1) * PT, K.white]),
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
  const ptT = t >= S5 && t < S7 ? (t - S5) % PT : -1;
  const flooded = ptT >= 1.2;
  const placeIdx = t >= S3 && t < S3F ? Math.min(PLACES.length - 1, Math.floor((t - S3) / PLACE)) : -1;

  return (
    <AbsoluteFill style={{background: K.white, fontFamily: FONT, overflow: 'hidden'}}>
      <style>{fontCss}</style>

      {/* ---------- 1 · 3 de diciembre ---------- */}
      {t < S2 && (
        <>
          <div style={abs(LEFT - 10, 330, {fontSize: 560, fontWeight: 900, lineHeight: 1, color: K.violet, letterSpacing: '-0.05em', transformOrigin: '20% 60%', transform: `scale(${lerp(2.2, 1, prog(t, 0.05, 0.35, easeOut))})`, opacity: prog(t, 0.05, 0.12)})}>3</div>
          <div style={abs(430, 560, {fontSize: 64, fontWeight: 900, letterSpacing: '0.02em', lineHeight: 1.1, color: K.ink})}>
            <div>
              <Rise t={t} t0={0.35} dur={0.35}>
                DE
              </Rise>
            </div>
            <div>
              <Rise t={t} t0={0.45} dur={0.35}>
                DICIEMBRE
              </Rise>
            </div>
          </div>
          <div style={abs(LEFT, 930, {...head, fontSize: 96})}>
            {['Día Internacional', 'de las Personas con'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={0.8 + i * 0.15} dur={0.4}>
                  {w}
                </Rise>
              </div>
            ))}
            <div style={{marginLeft: -18, marginTop: 6}}>
              <Marker t={t} t0={1.15} t1={S2 + 1} color={K.yellow}>
                Discapacidad.
              </Marker>
            </div>
          </div>
        </>
      )}

      {/* ---------- 2 · ¿Sabés por qué es hoy? ---------- */}
      {t >= S2 && t < SB && (
        <>
          <div style={abs(470, 250, {fontSize: 1150, fontWeight: 900, lineHeight: 1, color: K.yellow, transformOrigin: '50% 60%', transform: `rotate(${lerp(-18, 10, prog(t, S2, 1.7, (x) => x))}deg) scale(${lerp(0.6, 1, prog(t, S2, 0.4, easeOut))})`})}>?</div>
          <div style={abs(LEFT, 760, {...head, fontSize: 140})}>
            {['¿Sabés', 'por qué', 'es hoy?'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={S2 + 0.12 + i * 0.12} dur={0.35}>
                  {w}
                </Rise>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ---------- 2b · 1992, la ONU ---------- */}
      {t >= SB && t < SC && (
        <>
          <div style={abs(LEFT - 8, 470, {fontSize: 300, fontWeight: 900, letterSpacing: '-0.05em', color: K.violet, lineHeight: 1, fontVariantNumeric: 'tabular-nums'})}>
            {Math.round(lerp(1930, 1992, prog(t, SB + 0.1, 0.8, easeOut)))}
          </div>
          <div style={abs(LEFT, 830, {...head, fontSize: 96})}>
            {['La ONU eligió', 'este día para', 'hablar de'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={SB + 0.75 + i * 0.13} dur={0.35}>
                  {w}
                </Rise>
              </div>
            ))}
            <div style={{marginLeft: -18, marginTop: 6}}>
              <Marker t={t} t0={SB + 1.25} t1={SC + 1} color={K.yellow}>
                derechos.
              </Marker>
            </div>
          </div>
        </>
      )}

      {/* ---------- 2c · ¿Cuántas personas? ---------- */}
      {t >= SC && t < S3 && (
        <>
          <div style={abs(LEFT, 420, {...head, fontSize: 88})}>
            {['¿Cuántas personas', 'tienen una', 'discapacidad?'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={SC + 0.12 + i * 0.1} dur={0.35}>
                  {w}
                </Rise>
              </div>
            ))}
          </div>
          {OPTS.map((o, i) => {
            const k = prog(t, SC + 0.6 + i * 0.16, 0.3, easeOut);
            const win = i === 2;
            const hit = prog(t, SC + 1.5 + i * 0.45, 0.22, easeOut);
            return (
              <div
                key={o}
                style={abs(LEFT, 800 + i * 160, {
                  width: 920,
                  height: 130,
                  boxSizing: 'border-box',
                  border: `6px solid ${win && hit > 0 ? K.pink : K.ink}`,
                  background: win && hit > 0 ? K.pink : K.white,
                  color: win && hit > 0 ? K.white : K.ink,
                  fontSize: 76,
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  lineHeight: '118px',
                  paddingLeft: 36,
                  opacity: k * (!win ? 1 - hit * 0.65 : 1),
                  transform: `translateX(${(1 - k) * 120}px) scale(${win ? 1 + 0.06 * Math.sin(Math.min(1, hit) * Math.PI) + 0.03 * hit : 1})`,
                })}
              >
                <span style={{position: 'relative', display: 'inline-block'}}>
                  {o}
                  {!win && <span style={{position: 'absolute', left: -8, top: '50%', height: 10, width: `calc(${hit * 100}% + ${hit * 16}px)`, background: K.pink}} />}
                </span>
              </div>
            );
          })}
          <div style={abs(LEFT, 1310, {fontSize: 60, fontWeight: 800, letterSpacing: '-0.02em', color: K.ink})}>
            <Rise t={t} t0={SC + 3.0} dur={0.35}>
              1.300 millones en el mundo.
            </Rise>
          </div>
          <div style={abs(LEFT, 1400, {fontSize: 34, fontWeight: 600, color: K.ink, opacity: prog(t, SC + 3.2, 0.3)})}>Fuente: Organización Mundial de la Salud</div>
        </>
      )}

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
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.34)'}} />
        </>
      )}
      {t >= S3 && t < S4 && (
        <>
          <div style={center(790, head)}>
            <span style={{display: 'inline-block', background: K.white, padding: '4px 22px', transform: `translateY(${(1 - prog(t, S3, 0.3)) * 30}px)`, opacity: prog(t, S3, 0.2)}}>Están en</span>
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
              <Rise t={t} t0={S3E} t1={S4 - 0.15} dur={0.3}>
                todos lados.
              </Rise>
            </div>
          )}
        </>
      )}

      {/* ---------- 4 · 5 cosas para saber ---------- */}
      {t >= S4 && t < S5 && (
        <>
          <div style={abs(560, 300, {fontSize: 1000, fontWeight: 900, lineHeight: 1, color: K.yellow, letterSpacing: '-0.05em', transformOrigin: '50% 60%', transform: `scale(${lerp(2, 1, prog(t, S4 + 0.05, 0.35, easeOut))})`})}>5</div>
          <div style={abs(LEFT, 800, {...head, fontSize: 128})}>
            {['Hoy,', '5 cosas', 'para saber.'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={S4 + 0.15 + i * 0.12} dur={0.35}>
                  {w}
                </Rise>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ---------- 5 · puntos: mito tachado -> lo correcto ---------- */}
      {t >= S5 && t < S7 && (
        <>
          {POINTS.map((p, i) => {
            const a = S5 + i * PT;
            if (t < a || t >= a + PT) return null;
            const strike = prog(t, a + 0.75, 0.22, easeOut);
            const flood = prog(t, a + 1.15, 0.4, easeOut);
            const on = flood > 0;
            return (
              <React.Fragment key={i}>
                {/* mito */}
                <div style={abs(LEFT, 780, {...head, fontSize: 90, opacity: 1 - strike * 0.35})}>
                  {p.myth.map((w, j) => (
                    <div key={w}>
                      <Rise t={t} t0={a + 0.18 + j * 0.1} dur={0.3}>
                        <span style={{position: 'relative', display: 'inline-block'}}>
                          {w}
                          <span style={{position: 'absolute', left: -10, top: '52%', height: 14, width: `calc(${strike * 100}% + ${strike * 20}px)`, background: K.pink}} />
                        </span>
                      </Rise>
                    </div>
                  ))}
                </div>
                {/* inundación de color desde el número */}
                <div style={abs(LEFT + 105 - 2400, 575 - 2400, {width: 4800, height: 4800, borderRadius: 2400, background: p.color, transform: `scale(${flood})`})} />
                {on && (
                  <div style={abs(LEFT, 760, {...head, fontSize: 102, color: p.text})}>
                    {p.lines.map((w, j) => (
                      <div key={w}>
                        <Rise t={t} t0={a + 1.3 + j * 0.1} dur={0.3}>
                          {w}
                        </Rise>
                      </div>
                    ))}
                    {p.sub && (
                      <div style={{marginTop: 36, fontSize: 52, fontWeight: 700, letterSpacing: '-0.01em'}}>
                        <Rise t={t} t0={a + 1.7} dur={0.3}>
                          {p.sub}
                        </Rise>
                      </div>
                    )}
                  </div>
                )}
                {/* número */}
                <div
                  style={abs(LEFT, 470, {
                    width: 210,
                    height: 210,
                    background: on ? K.white : p.color,
                    color: on ? K.ink : p.text,
                    fontSize: 170,
                    fontWeight: 900,
                    lineHeight: '210px',
                    textAlign: 'center',
                    transform: `scale(${lerp(0.4, 1, prog(t, a + 0.05, 0.25, easeOut)) * (1 + 0.12 * Math.sin(flood * Math.PI))})`,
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
              <div key={i} style={abs(LEFT + i * 188, 1560, {width: 168, height: 14, background: 'rgba(0,0,0,0.16)'})}>
                <div style={{width: `${k * 100}%`, height: 14, background: K.ink}} />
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
            {['Acompañar', 'con amor hace', 'la diferencia.'].map((w, i) => (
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
      {t > 0.3 && !closing && (
        <Img src={staticFile(placeIdx >= 0 || flooded ? 'brand/logo-white.png' : 'brand/logo-color.png')} style={{position: 'absolute', left: (1080 - 180) / 2, top: 110, width: 180, opacity: prog(t, 0.3, 0.4)}} />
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
