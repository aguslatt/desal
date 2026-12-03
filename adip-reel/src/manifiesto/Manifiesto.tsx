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
const SURP: {word: string; img: string; color: string; text?: string}[] = [
  {word: 'que las inviten.', img: 'b3', color: K.green},
  {word: 'que las escuchen.', img: 'n6', color: K.yellow},
  {word: 'que las esperen.', img: 'n7', color: K.orange},
  {word: 'que crean en ellas.', img: 'n95', color: K.violet, text: K.white},
  {word: 'que las abracen.', img: 'n8', color: K.pink, text: K.white},
];
const MONT = ['a1', 'n153', 'a2', 'a3'];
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
const SU = 1.5;
const SB2 = S4 + SURP.length * SU; // "no le falta capacidad. Nos sobran barreras."
const SM = SB2 + 4.4; // montaje: acompañar con amor
const MT = 1.3;
const S7 = SM + MONT.length * MT; // cierre
export const TOTAL = (S7 + 4.4) / SPEED;

// barrido de color entre escenas
const WIPES: [number, string][] = [
  [SQ, K.pink],
  [S4, K.violet],
  [SB2, K.yellow],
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
// Zonas seguras de Reels: margen lateral 100 px (derecha libre para los botones),
// nada de texto por encima de ~220 px ni por debajo de ~1500 px.
const LEFT = 100;
const head: React.CSSProperties = {fontSize: 112, fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.02, color: K.ink};
const center = (top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  ...abs(0, top, extra),
  width: 1080,
  textAlign: 'center',
});
// tamaño que entra en el ancho seguro según el largo de la frase
const fit = (w: string, max = 112) => Math.min(max, Math.floor(1500 / w.length));
// texto centrado en bloque: ancho máximo ~840 px
const fitC = (w: string, max = 100) => Math.min(max, Math.floor(1372 / w.length));

export const Manifiesto: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f / FPS) * SPEED;
  const closing = t >= S7;
  const flooded = t >= S4 && t < SB2;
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
          <div style={center(800, {...head, fontSize: 100})}>
            <span style={{display: 'inline-block', background: K.white, padding: '4px 22px', transform: `translateY(${(1 - prog(t, S3, 0.3)) * 30}px)`, opacity: prog(t, S3, 0.2)}}>{t >= S3E ? 'Personas' : 'Personas que'}</span>
          </div>
          {PLACES.map((pl, i) => {
            const a = S3 + i * PLACE;
            if (t < a || t >= a + PLACE) return null;
            const k = prog(t, a, 0.2, easeOut);
            return (
              <div key={pl.word} style={center(930, {...head, fontSize: fitC(pl.word)})}>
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
              <div key={w} style={center(930, {...head, fontSize: fitC(w)})}>
                <span style={{display: 'inline-block', background: bg, color: fg, padding: '4px 22px', transform: `translateY(${(1 - k) * 18}px)`}}>{w}</span>
              </div>
            );
          })}
          {t >= S3E && (
            <div style={center(930, {...head, fontSize: 112})}>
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
          <div style={abs(LEFT, 700, {...head, color: K.white, fontSize: 128})}>
            <Rise t={t} t0={SQ + 0.2} dur={0.35}>
              1 de cada 6
            </Rise>
          </div>
          <div style={abs(LEFT, 870, {...head, color: K.white, fontSize: 84})}>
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
          <div style={abs(LEFT, 1110, {fontSize: 34, fontWeight: 600, color: K.white, opacity: prog(t, SQ + 1.1, 0.3)})}>Fuente: Organización Mundial de la Salud</div>
        </>
      )}

      {/* ---------- 4 · Si todavía nos sorprende... ---------- */}
      {flooded && (
        <>
          {SURP.map((p, i) => {
            const a = S4 + i * SU;
            if (t < a || t >= a + SU) return null;
            return (
              <AbsoluteFill key={p.img} style={{transform: `scale(${lerp(1.1, 1.02, prog(t, a, SU, (x) => x))})`}}>
                <Img src={staticFile(`manifiesto/${p.img}.jpg`)} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
              </AbsoluteFill>
            );
          })}
          <AbsoluteFill style={{background: 'rgba(0,0,0,0.3)'}} />
          {['Quieren lo mismo', 'que vos:'].map((w, i) => {
            const k = prog(t, S4 + 0.1 + i * 0.15, 0.3, easeOut);
            return (
              <div key={w} style={center(1100 + i * 114, {...head, fontSize: 84})}>
                <span style={{display: 'inline-block', background: K.white, padding: '4px 22px', opacity: k, transform: `translateY(${(1 - k) * 28}px)`}}>{w}</span>
              </div>
            );
          })}
          {SURP.map((p, i) => {
            const a = S4 + i * SU;
            if (t < a || t >= a + SU) return null;
            const k = prog(t, a + (i === 0 ? 0.4 : 0), 0.2, easeOut);
            return (
              <div key={p.word} style={center(1330, {...head, fontSize: fitC(p.word, 84)})}>
                <span style={{display: 'inline-block', background: p.color, color: p.text ?? K.ink, padding: '4px 22px', opacity: k, transform: `translateY(${(1 - k) * 28}px)`}}>{p.word}</span>
              </div>
            );
          })}
        </>
      )}

      {/* ---------- 5 · Cuando alguien cree en vos, todo cambia. ---------- */}
      {t >= SB2 && t < SM && (
        <div style={abs(LEFT, 720, {...head, fontSize: 98})}>
          <div>
            <Rise t={t} t0={SB2 + 0.25} dur={0.45}>
              Cuando alguien
            </Rise>
          </div>
          <div>
            <Rise t={t} t0={SB2 + 0.45} dur={0.45}>
              cree en vos,
            </Rise>
          </div>
          <div style={{marginLeft: -20, marginTop: 50}}>
            <Marker t={t} t0={SB2 + 1.7} t1={SM + 1} color={K.yellow}>
              todo cambia.
            </Marker>
          </div>
        </div>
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
              <div key={w} style={center(1150 + i * 112, {...head, fontSize: fitC(w as string, 84)})}>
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
        <Img src={staticFile(placeIdx >= 0 || flooded || mont || sq || cv ? 'brand/logo-white.png' : 'brand/logo-color.png')} style={{position: 'absolute', left: (1080 - 180) / 2, top: 210, width: 180, opacity: prog(t, 0.1, 0.3)}} />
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
