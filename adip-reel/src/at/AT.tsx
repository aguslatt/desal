import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeOut, prog} from '../ui';
import {FONT, K} from '../charla/kit';
import {COURSE_IN, HOOK_END, layoutAt, poseAt, videoTransform} from './camera';
import {CHUNKS, OUTRO_AT, VOICE_END} from './data';
import {Backing, CertBehind, Course, CourseBack, Cta, DateBack, DateFront, HookBehind, HookTop, Hours, Job, MomentBehind, Outro, Role, Sweep} from './scenes';

const fontCss = [300, 400, 500, 600, 700, 800, 900]
  .map(
    (w) =>
      `@font-face{font-family:'Montserrat';font-weight:${w};font-style:normal;src:url('${staticFile(
        `fonts/montserrat-latin-${w}-normal.woff2`,
      )}') format('woff2');}`,
  )
  .join('\n');
const pad = (n: number) => String(n).padStart(4, '0');
const LAST = Math.round(VOICE_END * 30) - 1;

/** Subtitles: one idea per card, word-by-word, key words in yellow. */
const Captions: React.FC<{t: number}> = ({t}) => {
  const chunk = CHUNKS.find((c) => t >= c.s && t < c.e);
  if (!chunk || t < HOOK_END || t > OUTRO_AT - 0.1) return null;
  const inP = prog(t, chunk.s, 0.18, easeOut);
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: 1372,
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
      <div style={{fontSize: 50, lineHeight: 1.5, fontWeight: 700, letterSpacing: '-0.01em'}}>
        <span style={{background: K.ink, padding: '8px 20px', borderRadius: 14, WebkitBoxDecorationBreak: 'clone', boxDecorationBreak: 'clone'}}>
          {chunk.words.map((w, i) => {
            const said = t >= w.s - 0.03;
            return (
              <React.Fragment key={i}>
                <span style={{color: w.k && said ? K.yellow : K.white, opacity: said ? 1 : 0.45, fontWeight: w.k ? 800 : 700}}>{w.w}</span>
                {i < chunk.words.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          })}
        </span>
      </div>
    </div>
  );
};

export const AT: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const vf = Math.min(frame, LAST);
  const lay = layoutAt(t);
  const pose = poseAt(t);
  const {tx, ty, s} = videoTransform(pose, vf, lay.rect.w, lay.rect.h);
  const live = t < OUTRO_AT + 0.6;
  const isFull = lay.rect.w > 1079 && lay.rect.h > 1919;
  const fit: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})`};

  return (
    <AbsoluteFill style={{background: K.ink, fontFamily: FONT}}>
      <style>{fontCss}</style>
      {live && (
        <>
          <DateBack t={t} />
          <CourseBack t={t} />
          {/* footage container: morphs between full frame, arc, panel and circle */}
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
            <OffthreadVideo src={staticFile('at/edit.mp4')} muted style={fit} />
            {/* type on the wall, behind the speaker: multiplied onto the footage, her matte painted white on top */}
            {isFull && (
              <div style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply'}}>
                <HookBehind t={t} />
                <MomentBehind t={t} />
                <CertBehind t={t} />
                <Img src={staticFile(`at/matte/m${pad(vf)}.png`)} style={fit} />
              </div>
            )}
          </div>

          <HookTop t={t} />
          <DateFront t={t} />
          <Role t={t} />
          <Course t={t} />
          <Backing t={t} />
          <Hours t={t} />
          <Job t={t} />
          <Cta t={t} />
          <Captions t={t} />
        </>
      )}
      <Sweep t={t} at={HOOK_END} />
      <Sweep t={t} at={COURSE_IN} />
      <Outro t={t} />
    </AbsoluteFill>
  );
};
