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
// Lo que hay que saber
type Point = {lines: string[]; sub: string[]; color: string; text?: string};
const POINTS: Point[] = [
  {lines: ['Primero,', 'la persona.'], sub: ['La discapacidad no la define.'], color: K.violet, text: K.white},
  {lines: ['Las barreras', 'están afuera.'], sub: ['En el entorno, no en la persona.'], color: K.orange},
  {lines: ['Incluir no es', 'un favor.'], sub: ['Es un derecho.'], color: K.pink, text: K.white},
  {lines: ['Se dice', '“persona con', 'discapacidad”.'], sub: ['Ni “discapacitado” ni', '“capacidades diferentes”.'], color: K.green},
  {lines: ['Antes de ayudar,', 'preguntá.'], sub: ['Cada persona sabe', 'lo que necesita.'], color: K.yellow},
];

// ---- timeline (segundos de guion) ----
const S2 = 2.9; // "¿Por qué hoy?"
const SB = S2 + 1.7; // 1992 · ONU
const SC = SB + 3.3; // 1 de cada 6
const S3 = SC + 3.6; // "Están en ..." con imagen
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
const S4 = S3E + 1.5; // "5 cosas para saber"
const S5 = S4 + 1.8; // puntos
const PT = 2.5;
const S7 = S5 + POINTS.length * PT; // cierre
export const TOTAL = (S7 + 5.4) / SPEED;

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
  const placeIdx = t >= S3 && t < S3F ? Math.min(PLACES.length - 1, Math.floor((t - S3) / PLACE)) : -1;

  return (
    <AbsoluteFill style={{background: K.white, fontFamily: FONT, overflow: 'hidden'}}>
      <style>{fontCss}</style>

      {/* ---------- 1 · 3 de diciembre ---------- */}
      {t < S2 + 0.2 && (
        <>
          <Label t={t} t0={0.1} t1={S2 - 0.25} left={LEFT} top={560} text="3 DE DICIEMBRE" color={K.ink} rule={K.yellow} size={36} />
          <div style={abs(LEFT, 670, head)}>
            {['Día Internacional', 'de las Personas', 'con'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={0.15 + i * 0.18} t1={S2 - 0.2 + i * 0.03} dur={0.45}>
                  {w}
                </Rise>
              </div>
            ))}
            <div style={{marginLeft: -20, marginTop: 6}}>
              <Marker t={t} t0={0.75} t1={S2 - 0.1} color={K.yellow}>
                Discapacidad.
              </Marker>
            </div>
          </div>
        </>
      )}

      {/* ---------- 2 · ¿Por qué hoy? ---------- */}
      {t >= S2 - 0.1 && t < SB + 0.2 && (
        <div style={abs(LEFT, 780, {...head, fontSize: 150})}>
          <div>
            <Rise t={t} t0={S2 + 0.05} t1={SB - 0.18} dur={0.4}>
              ¿Por qué
            </Rise>
          </div>
          <div>
            <Rise t={t} t0={S2 + 0.2} t1={SB - 0.14} dur={0.4}>
              hoy?
            </Rise>
          </div>
        </div>
      )}

      {/* ---------- 2b · 1992, la ONU ---------- */}
      {t >= SB - 0.1 && t < SC + 0.2 && (
        <>
          <div style={abs(LEFT, 500, {fontSize: 230, fontWeight: 900, letterSpacing: '-0.05em', color: K.violet, lineHeight: 1})}>
            <Rise t={t} t0={SB + 0.05} t1={SC - 0.22} dur={0.4}>
              1992
            </Rise>
          </div>
          <div style={abs(LEFT, 780, {...head, fontSize: 92})}>
            {['La ONU eligió', 'este día para', 'hablar de'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={SB + 0.35 + i * 0.15} t1={SC - 0.18 + i * 0.02} dur={0.4}>
                  {w}
                </Rise>
              </div>
            ))}
            <div style={{marginLeft: -18, marginTop: 6}}>
              <Marker t={t} t0={SB + 0.95} t1={SC - 0.1} color={K.yellow}>
                derechos.
              </Marker>
            </div>
          </div>
        </>
      )}

      {/* ---------- 2c · 1 de cada 6 ---------- */}
      {t >= SC && t < S3 && (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const k = prog(t, SC + 0.1 + i * 0.08, 0.25, easeOut);
            const on = i === 3 && t > SC + 0.9;
            return (
              <div
                key={i}
                style={abs(75 + i * 160, 560, {
                  width: 130,
                  height: 130,
                  borderRadius: 65,
                  background: on ? K.pink : K.ink,
                  transform: `scale(${k * (on ? lerp(1.3, 1.12, prog(t, SC + 0.9, 0.3, easeOut)) : 1)})`,
                  opacity: prog(t, S3 - 0.15, 0.15) > 0 ? 1 - prog(t, S3 - 0.15, 0.15) : 1,
                })}
              />
            );
          })}
          <div style={abs(LEFT, 790, {...head, fontSize: 98})}>
            {['1 de cada 6', 'personas tiene'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={SC + 0.7 + i * 0.15} t1={S3 - 0.18 + i * 0.02} dur={0.4}>
                  {w}
                </Rise>
              </div>
            ))}
            <div style={{marginLeft: -20, marginTop: 6}}>
              <Marker t={t} t0={SC + 1.05} t1={S3 - 0.1} color={K.pink}>
                <span style={{color: K.white}}>una discapacidad.</span>
              </Marker>
            </div>
          </div>
          <div style={abs(LEFT, 1250, {fontSize: 34, fontWeight: 600, color: K.ink, opacity: prog(t, SC + 1.4, 0.3) * (1 - prog(t, S3 - 0.2, 0.2))})}>Fuente: Organización Mundial de la Salud</div>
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
      {t >= S4 && t < S5 + 0.15 && (
        <div style={abs(LEFT, 720, {...head, fontSize: 128})}>
          <div>
            <Rise t={t} t0={S4 + 0.05} t1={S5 - 0.2} dur={0.4}>
              Hoy,
            </Rise>
          </div>
          <div style={{marginLeft: -20, marginTop: 6}}>
            <Marker t={t} t0={S4 + 0.3} t1={S5 - 0.15} color={K.yellow}>
              5 cosas
            </Marker>
          </div>
          <div style={{marginTop: 6}}>
            <Rise t={t} t0={S4 + 0.5} t1={S5 - 0.1} dur={0.4}>
              para saber.
            </Rise>
          </div>
        </div>
      )}

      {/* ---------- 5 · puntos ---------- */}
      {t >= S5 && t < S7 && (
        <>
          {POINTS.map((p, i) => {
            const a = S5 + i * PT;
            if (t < a || t >= a + PT) return null;
            const k = prog(t, a, 0.25, easeOut);
            const out = a + PT - 0.14;
            return (
              <React.Fragment key={i}>
                <div
                  style={abs(LEFT, 470, {
                    width: 210,
                    height: 210,
                    background: p.color,
                    color: p.text ?? K.ink,
                    fontSize: 170,
                    fontWeight: 900,
                    lineHeight: '210px',
                    textAlign: 'center',
                    transform: `translateX(${(1 - k) * -90}px)`,
                    opacity: k,
                  })}
                >
                  {i + 1}
                </div>
                <div style={abs(LEFT, 740, {...head, fontSize: 102})}>
                  {p.lines.map((w, j) => (
                    <div key={w}>
                      <Rise t={t} t0={a + 0.12 + j * 0.1} t1={out + j * 0.02} dur={0.35}>
                        {w}
                      </Rise>
                    </div>
                  ))}
                  <div style={{marginTop: 34, fontSize: 56, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.2}}>
                    {p.sub.map((w, j) => (
                      <div key={w}>
                        <Rise t={t} t0={a + 0.6 + j * 0.1} t1={out + 0.04} dur={0.35}>
                          {w}
                        </Rise>
                      </div>
                    ))}
                  </div>
                </div>
              </React.Fragment>
            );
          })}
          {POINTS.map((p, i) => {
            const a = S5 + i * PT;
            const k = t < a ? 0 : Math.min(1, (t - a) / PT);
            return (
              <div key={i} style={abs(LEFT + i * 188, 1560, {width: 168, height: 14, background: K.gray})}>
                <div style={{width: `${k * 100}%`, height: 14, background: p.color}} />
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
        <Img src={staticFile(placeIdx >= 0 ? 'brand/logo-white.png' : 'brand/logo-color.png')} style={{position: 'absolute', left: (1080 - 180) / 2, top: 110, width: 180, opacity: prog(t, 0.3, 0.4)}} />
      )}
    </AbsoluteFill>
  );
};
