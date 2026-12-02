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
  {word: 'el aula.', color: K.green, clip: 'aula'},
  {word: 'la cancha.', color: K.orange, img: 'cancha'},
  {word: 'la música.', color: K.pink, text: K.white, img: 'musica'},
  {word: 'el baile.', color: K.yellow, img: 'baile'},
  {word: 'los amigos.', color: K.violet, text: K.white, img: 'amigos'},
  {word: 'el juego.', color: K.green, clip: 'juego'},
  {word: 'su proyecto.', color: K.orange, clip: 'collares'},
  {word: 'el estudio.', color: K.pink, text: K.white, clip: 'cuaderno'},
];
// Ráfaga: solo cambia la palabra
const WORDS = ['la calle.', 'el colectivo.', 'la escuela.', 'la facultad.', 'el trabajo.', 'la plaza.', 'el club.', 'el recital.', 'el cine.', 'el cumple.', 'tu barrio.', 'tu familia.'];
const CYCLE: [string, string][] = [
  [K.green, K.ink],
  [K.orange, K.ink],
  [K.yellow, K.ink],
  [K.pink, K.white],
  [K.violet, K.white],
];
// Lo que hay que saber: "en vez de" -> lo correcto (la frase se reemplaza, sin tachar)
type Point = {myth: string[]; lines: string[]; sub?: string; color: string; text: string; fix: string};
const POINTS: Point[] = [
  {myth: ['“El discapacitado.”'], lines: ['Persona con', 'discapacidad.'], sub: 'Primero, la persona.', color: K.violet, text: K.white, fix: 'DECÍ'},
  {myth: ['“No puede.”'], lines: ['Las barreras', 'están afuera.'], sub: 'En el entorno, no en la persona.', color: K.orange, text: K.ink, fix: 'PENSÁ'},
  {myth: ['“Incluir es', 'un favor.”'], lines: ['Incluir es', 'un derecho.'], color: K.pink, text: K.white, fix: 'PENSÁ'},
];
const MONT = ['a1', 'a2', 'a3', 'a4'];
const OPTS = ['1 de cada 100', '1 de cada 20', '1 de cada 6'];

// ---- timeline (segundos de guion) ----
const S2 = 3.0; // "¿Sabés por qué es hoy?"
const SB = S2 + 2.0; // 1992 · ONU
const SC = SB + 3.8; // ¿Cuántas personas? (opciones)
const S3 = SC + 5.6; // "Están en ..." con imagen
const PLACE = 0.95;
const S3F = S3 + PLACES.length * PLACE; // ráfaga, acelera
const FL: number[] = [];
{
  let a = S3F;
  WORDS.forEach((_, i) => {
    FL.push(a);
    a += lerp(0.38, 0.2, i / (WORDS.length - 1));
  });
  FL.push(a);
}
const S3E = FL[FL.length - 1]; // "todos lados."
const S4 = S3E + 1.6; // "5 cosas para saber"
const S5 = S4 + 2.0; // puntos
const PT = 4.6;
const SM = S5 + POINTS.length * PT; // montaje: acompañar con amor
const MT = 1.3;
const S7 = SM + MONT.length * MT; // cierre
export const TOTAL = (S7 + 4.4) / SPEED;

// barrido de color entre escenas
const WIPES: [number, string][] = [
  [S2, K.yellow],
  [SB, K.violet],
  [SC, K.pink],
  [S3, K.green],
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
  const flooded = ptT >= 1.75;
  const mont = t >= SM && t < S7;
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
            const k = prog(t, SC + 0.9 + i * 0.2, 0.3, easeOut);
            const win = i === 2;
            const hit = prog(t, SC + 2.3 + i * 0.6, 0.25, easeOut);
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
                  opacity: k * (!win ? 1 - hit * 0.78 : 1),
                  transform: `translateX(${(1 - k) * 120}px) scale(${win ? 1 + 0.06 * Math.sin(Math.min(1, hit) * Math.PI) + 0.03 * hit : 1})`,
                })}
              >
                <span style={{position: 'relative', display: 'inline-block'}}>
                  {o}
                </span>
              </div>
            );
          })}
          <div style={abs(LEFT, 1310, {fontSize: 60, fontWeight: 800, letterSpacing: '-0.02em', color: K.ink})}>
            <Rise t={t} t0={SC + 4.0} dur={0.35}>
              1.300 millones en el mundo.
            </Rise>
          </div>
          <div style={abs(LEFT, 1400, {fontSize: 34, fontWeight: 600, color: K.ink, opacity: prog(t, SC + 4.2, 0.3)})}>Fuente: Organización Mundial de la Salud</div>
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
            const flood = prog(t, a + 1.7, 0.45, easeOut);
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
                <div style={abs(LEFT + 150 - 2400, 600 - 2400, {width: 4800, height: 4800, borderRadius: 2400, background: p.color, transform: `scale(${flood})`})} />
                {on && (
                  <>
                    <div style={abs(LEFT, 880, {...tag, background: K.white, color: K.ink, opacity: prog(t, a + 1.85, 0.25)})}>{p.fix}</div>
                    <div style={abs(LEFT, 990, {...head, fontSize: 112, color: p.text})}>
                      {p.lines.map((w, j) => (
                        <div key={w}>
                          <Rise t={t} t0={a + 1.9 + j * 0.1} dur={0.3}>
                            {w}
                          </Rise>
                        </div>
                      ))}
                      {p.sub && (
                        <div style={{marginTop: 36, fontSize: 52, fontWeight: 700, letterSpacing: '-0.01em'}}>
                          <Rise t={t} t0={a + 2.4} dur={0.3}>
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
      {t > 0.3 && !closing && (
        <Img src={staticFile(placeIdx >= 0 || flooded || mont ? 'brand/logo-white.png' : 'brand/logo-color.png')} style={{position: 'absolute', left: (1080 - 180) / 2, top: 110, width: 180, opacity: prog(t, 0.3, 0.4)}} />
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
