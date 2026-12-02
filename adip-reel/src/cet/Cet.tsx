import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {K, FONT} from '../charla/kit';
import {easeOut, prog} from '../ui';
import {cameraAt, layoutAt, ARC_OUT, PANEL2_OUT} from './camera';
import {CHUNKS, OUTRO_AT} from './data';
import {ArcOutline, ArcShapes, Carpetas, Cierre, Edades, Estimulos, Fotos, Outro, PanelBg, Posibilidades, Sala, Scribble, Talleres, TINT, Zocalo} from './scenes';

const fontCss = [300, 400, 500, 600, 700, 800, 900]
  .map(
    (w) =>
      `@font-face{font-family:'Montserrat';font-weight:${w};font-style:normal;src:url('${staticFile(
        `fonts/montserrat-latin-${w}-normal.woff2`,
      )}') format('woff2');}`,
  )
  .join('\n');

/** Subtítulos: franjas blancas, texto negro, palabra clave en violeta. Siempre en el mismo lugar. */
const Captions: React.FC<{t: number}> = ({t}) => {
  const chunk = CHUNKS.find((c) => t >= c.s && t < c.e);
  if (!chunk || t > OUTRO_AT - 0.05) return null;
  const inP = prog(t, chunk.s, 0.18, easeOut);
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 90,
        top: 1380,
        height: 160,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        textAlign: 'center',
        fontFamily: FONT,
        opacity: inP,
        transform: `translateY(${(1 - inP) * 16}px)`,
      }}
    >
      <div style={{fontSize: 50, lineHeight: 1.5, fontWeight: 700, letterSpacing: '-0.012em'}}>
        <span style={{background: K.white, padding: '7px 20px 8px', borderRadius: 16, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>
          {chunk.words.map((w, i) => {
            const said = t >= w.s - 0.03;
            return (
              <React.Fragment key={i}>
                <span style={{color: w.k ? K.violet : K.ink, opacity: said ? 1 : 0.34, fontWeight: w.k ? 800 : 700}}>{w.w}</span>
                {i < chunk.words.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          })}
        </span>
      </div>
    </div>
  );
};

// Imágenes del CET sobre la voz de Liliana (material propio de la carpeta compartida)
const BROLL: {from: number; to: number; src: string; z0: number; z1: number; photo?: boolean}[] = [
  {from: 2.967, to: 5.28, src: 'cet/b_trabajo.mp4', z0: 1.0, z1: 1.06},
  {from: 11.2, to: 12.98, src: 'cet/p_grupo.jpg', z0: 1.16, z1: 1.04, photo: true},
  {from: 19.22, to: 20.64, src: 'cet/b_manos.mp4', z0: 1.06, z1: 1.0},
  {from: 35.86, to: 38.88, src: 'cet/b_carpetas.mp4', z0: 1.12, z1: 1.18},
  {from: 47.133, to: 49.14, src: 'cet/b_mesa.mp4', z0: 1.0, z1: 1.08},
];

export const Cet: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const lay = layoutAt(t);
  const {tx, ty, s} = cameraAt(t, lay.rect.w, lay.rect.h);
  const live = t < OUTRO_AT + 0.42;

  return (
    <AbsoluteFill style={{background: TINT, fontFamily: FONT}}>
      <style>{fontCss}</style>
      {/* "boil": los bordes de las formas tiemblan apenas, como dibujados cuadro a cuadro */}
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="boil" x="-8%" y="-20%" width="116%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves={2} seed={3 + (Math.floor(frame / 4) % 4) * 7} />
          <feDisplacementMap in="SourceGraphic" scale={11} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="boilS" x="-12%" y="-12%" width="124%" height="124%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={5 + (Math.floor(frame / 4) % 4) * 5} />
          <feDisplacementMap in="SourceGraphic" scale={6} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {live && (
        <>
          <ArcShapes t={t} w={lay.arc} />
          {lay.info > 0.01 && (
            <div style={{position: 'absolute', left: -190, top: 1610 + (1 - lay.info) * 420, width: 560, height: 560, borderRadius: 560, background: K.orange}} />
          )}
          <div
            style={{
              position: 'absolute',
              left: lay.rect.x,
              top: lay.rect.y,
              width: lay.rect.w,
              height: lay.rect.h,
              overflow: 'hidden',
              borderRadius: `${lay.rect.rt}px ${lay.rect.rt}px ${lay.rect.rb}px ${lay.rect.rb}px`,
            }}
          >
            <OffthreadVideo
              src={staticFile('cet/edit.mp4')}
              muted
              style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})`}}
            />
            {BROLL.map((b) => {
              const f0 = Math.round(b.from * fps);
              const f1 = Math.round(b.to * fps);
              if (frame < f0 || frame >= f1) return null;
              const z = b.z0 + ((b.z1 - b.z0) * (frame - f0)) / (f1 - f0);
              return (
                b.photo ? (
                  <Img key={b.src} src={staticFile(b.src)} style={{position: 'absolute', left: (lay.rect.w - 1080) / 2, top: (lay.rect.h - 1920) / 2, width: 1080, height: 1920, transformOrigin: '50% 38%', transform: `scale(${z})`}} />
                ) : (
                <Sequence key={b.src} from={f0} durationInFrames={f1 - f0} layout="none">
                  <OffthreadVideo
                    src={staticFile(b.src)}
                    muted
                    style={{position: 'absolute', left: (lay.rect.w - 1080) / 2, top: (lay.rect.h - 1920) / 2, width: 1080, height: 1920, transformOrigin: '50% 30%', transform: `scale(${z})`}}
                  />
                </Sequence>
                )
              );
            })}
          </div>

          {lay.panel > 0.01 && <PanelBg h={lay.rect.y} color={K.orange} />}
          {lay.panel2 > 0.01 && <PanelBg h={lay.rect.y} color={TINT} />}
          <ArcOutline t={t} t0={0.15} t1={ARC_OUT - 0.2} />
          <Zocalo t={t} />
          <Sala t={t} />
          <Edades t={t} />
          <Estimulos t={t} />
          <Fotos t={t} />
          <Talleres t={t} />
          <Carpetas t={t} />
          <Posibilidades t={t} out={PANEL2_OUT - 0.1} />
          <Cierre t={t} />
          <Captions t={t} />
        </>
      )}

      {/* transiciones: la pantalla se pinta y se despinta con fibra */}
      <Scribble t={t} t0={0} dur={0.75} mode="reveal" color={K.orange} />
      <Scribble t={t} t0={OUTRO_AT - 0.3} dur={0.7} mode="cover" color={K.orange} flip />
      <Outro t={t} t0={OUTRO_AT + 0.42} />
    </AbsoluteFill>
  );
};
