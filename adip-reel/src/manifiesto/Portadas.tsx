import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {FONT, K, Trazo, abs} from '../charla/kit';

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

// ---------- Alternativas de estilo ----------
const big: React.CSSProperties = {fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.03};
const Shell: React.FC<{bg: string; children: React.ReactNode}> = ({bg, children}) => (
  <AbsoluteFill style={{background: bg, fontFamily: FONT, overflow: 'hidden'}}>
    <style>{fontCss}</style>
    {children}
  </AbsoluteFill>
);

// A · tipográfica sobre blanco
const Tipo: React.FC<{tag?: string; lines: string[]; hi: string; foot?: string[]; size: number}> = ({tag, lines, hi, foot, size}) => (
  <Shell bg={K.white}>
    <div style={abs(0, 0, {width: 1080, height: 36, background: `linear-gradient(90deg, ${K.violet} 0 16.6%, ${K.pink} 16.6% 33.3%, ${K.orange} 33.3% 50%, ${K.yellow} 50% 66.6%, ${K.green} 66.6% 83.3%, ${K.ink} 83.3% 100%)`})} />
    <Img src={staticFile('brand/logo-color.png')} style={{position: 'absolute', left: 100, top: 470, width: 260}} />
    <div style={abs(100, 720, {...big, fontSize: size, color: K.ink})}>
      {tag && <div style={{fontSize: 40, fontWeight: 800, letterSpacing: '0.14em', marginBottom: 28}}>{tag}</div>}
      {lines.map((l) => (
        <div key={l}>{l}</div>
      ))}
      <div style={{marginLeft: -20, marginTop: 8}}>
        <span style={{display: 'inline-block', background: K.yellow, padding: '2px 20px'}}>{hi}</span>
      </div>
      {foot && (
        <div style={{marginTop: 44, fontSize: 40, fontWeight: 600, letterSpacing: 0, lineHeight: 1.3}}>
          {foot.map((f) => (
            <div key={f}>{f}</div>
          ))}
        </div>
      )}
    </div>
  </Shell>
);

// B · color pleno
const Pleno: React.FC<{bg: string; tag?: string; lines: string[]; foot?: string[]; size: number}> = ({bg, tag, lines, foot, size}) => (
  <Shell bg={bg}>
    <Img src={staticFile('brand/logo-white.png')} style={{position: 'absolute', left: (1080 - 240) / 2, top: 470, width: 240}} />
    <div style={abs(0, 740, {...big, width: 1080, textAlign: 'center', fontSize: size, color: K.white})}>
      {tag && (
        <div style={{marginBottom: 34}}>
          <span style={{display: 'inline-block', background: K.white, color: K.ink, fontSize: 40, fontWeight: 800, letterSpacing: '0.14em', padding: '10px 24px 10px 28px'}}>{tag}</span>
        </div>
      )}
      {lines.map((l) => (
        <div key={l}>{l}</div>
      ))}
      {foot && (
        <div style={{marginTop: 48, fontSize: 40, fontWeight: 600, letterSpacing: 0, lineHeight: 1.3}}>
          {foot.map((f) => (
            <div key={f}>{f}</div>
          ))}
        </div>
      )}
    </div>
  </Shell>
);

// C · foto limpia arriba, texto en franja blanca
const Franja: React.FC<{img: string; tag?: string; lines: string[]; hi: string; hiBg: string; hiFg: string; size: number; pos?: string}> = ({img, tag, lines, hi, hiBg, hiFg, size, pos = '50% 30%'}) => (
  <Shell bg={K.white}>
    <Img src={staticFile(`manifiesto/${img}.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1060, objectFit: 'cover', objectPosition: pos}} />
    <div style={abs(80, 1100, {...big, fontSize: size, color: K.ink})}>
      {tag && <div style={{fontSize: 36, fontWeight: 800, letterSpacing: '0.14em', marginBottom: 18}}>{tag}</div>}
      {lines.map((l) => (
        <div key={l}>{l}</div>
      ))}
      <div style={{marginLeft: -18, marginTop: 8}}>
        <span style={{display: 'inline-block', background: hiBg, color: hiFg, padding: '2px 18px'}}>{hi}</span>
      </div>
    </div>
    <Img src={staticFile('brand/logo-color.png')} style={{position: 'absolute', right: 80, top: 1105, width: 170}} />
  </Shell>
);

const DIA_FOOT = ['Día Internacional de las', 'Personas con Discapacidad'];
export const PortadaDiaA: React.FC = () => <Tipo tag="3 DE DICIEMBRE" lines={['Personas']} hi="como vos." foot={DIA_FOOT} size={150} />;
export const PortadaDiaB: React.FC = () => <Pleno bg={K.violet} tag="3 DE DICIEMBRE" lines={['Personas', 'como vos.']} foot={DIA_FOOT} size={150} />;
export const PortadaDiaC: React.FC = () => <Franja img="baile" tag="3 DE DICIEMBRE" lines={['Personas']} hi="como vos." hiBg={K.pink} hiFg={K.white} size={120} pos="50% 20%" />;
export const PortadaCulturaA: React.FC = () => <Tipo lines={['Acompañar', 'con amor hace']} hi="la diferencia." size={112} />;
export const PortadaCulturaB: React.FC = () => <Pleno bg={K.pink} lines={['Acompañar', 'con amor hace', 'la diferencia.']} size={112} />;
export const PortadaCulturaC: React.FC = () => <Franja img="n153" lines={['Acompañar', 'con amor hace']} hi="la diferencia." hiBg={K.yellow} hiFg={K.ink} size={84} pos="50% 30%" />;

// ---------- Portada del reel "Mirame" (sin fecha) ----------
const Mirame: React.FC<{bg: string; fg: string; logo: string; dot: string}> = ({bg, fg, logo, dot}) => (
  <Shell bg={bg}>
    <Img src={staticFile(`brand/${logo}.png`)} style={{position: 'absolute', left: (1080 - 240) / 2, top: 500, width: 240}} />
    <div style={abs(0, 775, {...big, width: 1080, textAlign: 'center', fontSize: 186, color: fg})}>
      Mirame<span style={{color: dot}}>.</span>
    </div>
    <Trazo t={10} t0={0} left={240} top={1040} w={600} gradient={bg === K.white} id="tzM" />
    <div style={abs(0, 1250, {width: 1080, textAlign: 'center', fontSize: 44, fontWeight: 700, lineHeight: 1.3, color: fg})}>
      <div>Acompañar con amor</div>
      <div>hace la diferencia.</div>
    </div>
  </Shell>
);
export const PortadaMirameA: React.FC = () => <Mirame bg={K.white} fg={K.ink} logo="logo-color" dot={K.pink} />;
export const PortadaMirameB: React.FC = () => <Mirame bg={K.violet} fg={K.white} logo="logo-white" dot={K.yellow} />;
