import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {FONT, K, abs} from '../charla/kit';

// Portadas de los dos reels. Todo lo importante queda dentro del recorte
// central que muestra la grilla del perfil (aprox. y 420–1500).
const fontCss = [500, 600, 700, 800, 900]
  .map(
    (w) =>
      `@font-face{font-family:'Montserrat';font-weight:${w};font-style:normal;src:url('${staticFile(
        `fonts/montserrat-latin-${w}-normal.woff2`,
      )}') format('woff2');}`,
  )
  .join('\n');

type Line = {text: string; bg: string; fg: string};
const Cover: React.FC<{img: string; tag?: string; lines: Line[]; size: number; foot?: string[]; top: number; logoTop?: number}> = ({img, tag, lines, size, foot, top, logoTop = 450}) => (
  <AbsoluteFill style={{background: K.ink, fontFamily: FONT, overflow: 'hidden'}}>
    <style>{fontCss}</style>
    <Img src={staticFile(`manifiesto/${img}.jpg`)} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.12) 35%, rgba(0,0,0,0.5) 60%, rgba(0,0,0,0.6) 100%)'}} />
    <Img src={staticFile('brand/logo-white.png')} style={{position: 'absolute', left: (1080 - 220) / 2, top: logoTop, width: 220}} />
    <div style={abs(0, top, {width: 1080, textAlign: 'center'})}>
      {tag && (
        <div style={{marginBottom: 26}}>
          <span style={{display: 'inline-block', background: K.yellow, color: K.ink, fontSize: 40, fontWeight: 800, letterSpacing: '0.14em', padding: '10px 24px 10px 28px'}}>{tag}</span>
        </div>
      )}
      {lines.map((l) => (
        <div key={l.text} style={{fontSize: size, fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.02, marginBottom: 14}}>
          <span style={{display: 'inline-block', background: l.bg, color: l.fg, padding: '6px 26px'}}>{l.text}</span>
        </div>
      ))}
      {foot && (
        <div style={{marginTop: 30, fontSize: 40, fontWeight: 700, lineHeight: 1.25, color: K.white, textShadow: '0 2px 18px rgba(0,0,0,0.5)'}}>
          {foot.map((f) => (
            <div key={f}>{f}</div>
          ))}
        </div>
      )}
    </div>
  </AbsoluteFill>
);

export const PortadaDia: React.FC = () => (
  <Cover
    img="p1"
    tag="3 DE DICIEMBRE"
    top={1010}
    size={128}
    lines={[
      {text: 'Personas', bg: K.white, fg: K.ink},
      {text: 'como vos.', bg: K.pink, fg: K.white},
    ]}
    foot={['Día Internacional de las', 'Personas con Discapacidad']}
  />
);

export const PortadaCultura: React.FC = () => (
  <Cover
    img="n8"
    top={1040}
    logoTop={1380}
    size={88}
    lines={[
      {text: 'Acompañar', bg: K.white, fg: K.ink},
      {text: 'con amor', bg: K.white, fg: K.ink},
      {text: 'hace la diferencia.', bg: K.pink, fg: K.white},
    ]}
  />
);
