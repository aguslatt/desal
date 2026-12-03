import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {easeOut, lerp, prog} from '../ui';
import {FONT, K, PaletteBar, Rise, Trazo, abs} from '../charla/kit';

// 3 de diciembre · versión emotiva: primera persona, ritmo lento, fundidos.
// Zonas seguras de Reels: texto entre x 100–960 e y 220–1500.
export const FPS = 30;
const fr = (sec: number) => Math.round(sec * FPS);

type Shot = {src: string; video?: boolean; dur: number; fade?: number};
const SHOTS: Shot[] = [
  {src: '', dur: 2.4}, // Mirame. (fondo liso)
  {src: 'cuaderno', video: true, dur: 2.8}, // No soy mi diagnóstico.
  {src: 'juego', video: true, dur: 1.3, fade: 0.2},
  {src: 'collares', video: true, dur: 1.3, fade: 0.2},
  {src: 'baile', dur: 1.3, fade: 0.2},
  {src: 'aula', video: true, dur: 1.3, fade: 0.2},
  {src: 'p1', dur: 1.5, fade: 0.2},
  {src: 'musica', dur: 2.6}, // Y quiero lo mismo que vos
  {src: 'b3', dur: 1.8},
  {src: 'n7', dur: 1.8},
  {src: 'n95', dur: 1.8},
  {src: 'n8', dur: 2.1},
  {src: 'a1', dur: 4.2}, // Cuando alguien cree en mí, todo cambia.
  {src: 'n153', dur: 1.6},
  {src: 'a2', dur: 1.6},
  {src: 'a3', dur: 1.8},
];
const START: number[] = [];
{
  let a = 0;
  SHOTS.forEach((s) => {
    START.push(a);
    a += s.dur;
  });
  START.push(a);
}
const S7 = START[SHOTS.length]; // cierre
export const TOTAL = S7 + 4.6;

type Txt = {from: number; to: number; lines: string[]; size?: number; accent?: {text: string; at: number; bg: string; fg: string}};
const at = (i: number) => START[i];
const TEXTS: Txt[] = [
  {from: at(0), to: at(1), lines: ['Mirame.'], size: 150},
  {from: at(1), to: at(2), lines: ['No soy', 'mi diagnóstico.'], size: 96},
  {from: at(2), to: at(3), lines: ['Juego.'], size: 120},
  {from: at(3), to: at(4), lines: ['Creo.'], size: 120},
  {from: at(4), to: at(5), lines: ['Bailo.'], size: 120},
  {from: at(5), to: at(6), lines: ['Aprendo.'], size: 120},
  {from: at(6), to: at(7), lines: ['Me río.'], size: 120},
  {from: at(7), to: at(8), lines: ['Y quiero', 'lo mismo que vos:'], size: 80},
  {from: at(8), to: at(9), lines: ['que me inviten.'], size: 92},
  {from: at(9), to: at(10), lines: ['que me esperen.'], size: 92},
  {from: at(10), to: at(11), lines: ['que crean en mí.'], size: 92},
  {from: at(11), to: at(12), lines: ['que me abracen.'], size: 92},
  {from: at(12), to: at(13), lines: ['Cuando alguien', 'cree en mí,'], size: 92, accent: {text: 'todo cambia.', at: 1.7, bg: K.yellow, fg: K.ink}},
  {from: at(13), to: S7, lines: ['Acompañar', 'con amor'], size: 92, accent: {text: 'hace la diferencia.', at: 0.6, bg: K.pink, fg: K.white}},
];

const fontCss = [300, 400, 500, 600, 700, 800, 900]
  .map(
    (w) =>
      `@font-face{font-family:'Montserrat';font-weight:${w};font-style:normal;src:url('${staticFile(
        `fonts/montserrat-latin-${w}-normal.woff2`,
      )}') format('woff2');}`,
  )
  .join('\n');

const LEFT = 100;
const head: React.CSSProperties = {fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.08};

export const Emocion: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const closing = t >= S7;

  return (
    <AbsoluteFill style={{background: K.ink, fontFamily: FONT, overflow: 'hidden'}}>
      <style>{fontCss}</style>

      {/* imágenes con fundido y acercamiento lento */}
      {SHOTS.map((s, i) => {
        const a = START[i];
        const fade = s.fade ?? 0.45;
        const end = START[i + 1] + 0.5;
        if (t < a || t >= end) return null;
        if (!s.src) return <AbsoluteFill key={i} style={{background: K.white}} />;
        const style: React.CSSProperties = {width: 1080, height: 1920, objectFit: 'cover'};
        return (
          <AbsoluteFill key={i} style={{opacity: i === 0 ? prog(t, 0, 0.5) : prog(t, a, fade), transform: `scale(${lerp(1.03, 1.12, (t - a) / (s.dur + 0.5))})`}}>
            {s.video ? (
              <Sequence from={fr(a)} layout="none">
                <OffthreadVideo src={staticFile(`manifiesto/${s.src}.mp4`)} muted style={style} />
              </Sequence>
            ) : (
              <Img src={staticFile(`manifiesto/${s.src}.jpg`)} style={style} />
            )}
          </AbsoluteFill>
        );
      })}
      {!closing && <AbsoluteFill style={{opacity: prog(t, START[1], 0.45), background: 'linear-gradient(180deg, rgba(0,0,0,0.30) 0%, rgba(0,0,0,0.10) 30%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.55) 100%)'}} />}

      {/* textos */}
      {!closing &&
        TEXTS.map((x, i) => {
          if (t < x.from || t >= x.to) return null;
          const out = 1 - prog(t, x.to - 0.25, 0.25);
          const size = x.size ?? 92;
          const n = x.lines.length + (x.accent ? 1 : 0);
          const plain = i === 0;
          const top = (plain ? 940 : 1240) - (n * size * 1.12) / 2;
          return (
            <div key={i} style={abs(0, top, {...head, width: 1080, textAlign: 'center', fontSize: size, color: plain ? K.ink : K.white, textShadow: plain ? 'none' : '0 4px 30px rgba(0,0,0,0.45)', opacity: out})}>
              {x.lines.map((w, j) => {
                const k = prog(t, x.from + 0.2 + j * 0.18, 0.45, easeOut);
                return (
                  <div key={w} style={{opacity: k, transform: `translateY(${(1 - k) * 26}px)`}}>
                    {w}
                  </div>
                );
              })}
              {x.accent &&
                (() => {
                  const k = prog(t, x.from + x.accent.at, 0.45, easeOut);
                  const sz = Math.min(size, Math.floor(1372 / x.accent.text.length));
                  return (
                    <div style={{marginTop: 18, fontSize: sz, opacity: k, transform: `translateY(${(1 - k) * 26}px)`, textShadow: 'none'}}>
                      <span style={{display: 'inline-block', background: x.accent.bg, color: x.accent.fg, padding: '6px 24px'}}>{x.accent.text}</span>
                    </div>
                  );
                })()}
            </div>
          );
        })}

      {/* cierre */}
      {closing && (
        <AbsoluteFill style={{background: K.white, opacity: prog(t, S7, 0.5)}}>
          <PaletteBar t={t} t0={S7 + 0.2} left={0} top={0} width={1080} height={36} />
          <Img src={staticFile('brand/logo-color.png')} style={{position: 'absolute', left: (1080 - 300) / 2, top: 320, width: 300, opacity: prog(t, S7 + 0.3, 0.5)}} />
          <div style={abs(LEFT, 660, {...head, lineHeight: 1.02, color: K.ink, fontSize: 104})}>
            {['Todo lo bueno', 'empieza', 'sin barreras.'].map((w, i) => (
              <div key={w}>
                <Rise t={t} t0={S7 + 0.6 + i * 0.16}>
                  {w}
                </Rise>
              </div>
            ))}
          </div>
          <Trazo t={t} t0={S7 + 1.3} left={LEFT} top={1010} w={600} gradient id="tzE" />
          <div style={abs(LEFT, 1260, {fontSize: 46, fontWeight: 700, color: K.ink})}>
            <Rise t={t} t0={S7 + 1.6}>
              3 de diciembre
            </Rise>
          </div>
          <div style={abs(LEFT, 1326, {fontSize: 40, fontWeight: 500, color: K.ink, lineHeight: 1.3})}>
            <div>
              <Rise t={t} t0={S7 + 1.75}>
                Día Internacional de las
              </Rise>
            </div>
            <div>
              <Rise t={t} t0={S7 + 1.85}>
                Personas con Discapacidad
              </Rise>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {!closing && <Img src={staticFile(t < START[1] + 0.2 ? 'brand/logo-color.png' : 'brand/logo-white.png')} style={{position: 'absolute', left: (1080 - 180) / 2, top: 210, width: 180, opacity: prog(t, 0.3, 0.5)}} />}
    </AbsoluteFill>
  );
};
