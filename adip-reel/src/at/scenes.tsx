import React from 'react';
import {Img, staticFile} from 'remotion';
import {clamp, easeIO, easeIn, easeOut, lerp, prog} from '../ui';
import {K, Label, Marker, Rise, Wipe, abs} from '../charla/kit';
import {CERT_IN, COURSE_IN, CTA_IN, DATE_OUT, HOOK_END, HOURS_IN, JOB_IN, ROLE_IN, courseShift} from './camera';
import {OUTRO_AT, T, TE} from './data';

type P = {t: number};
const GRAY = '#EFEFEF';

/** Scale-in / scale-out wrapper. */
const Pop: React.FC<{t: number; t0: number; t1?: number; style?: React.CSSProperties; children?: React.ReactNode; from?: number; origin?: string}> = ({
  t,
  t0,
  t1,
  style,
  children,
  from = 0.6,
  origin = '50% 50%',
}) => {
  const p = prog(t, t0, 0.5, easeOut);
  const q = t1 !== undefined ? prog(t, t1, 0.3, easeIn) : 0;
  if (p <= 0 || q >= 1) return null;
  return (
    <div style={{...style, opacity: Math.min(1, p * 1.6) * (1 - q), transform: `${style?.transform ?? ''} scale(${lerp(from, 1, p) * lerp(1, 0.9, q)})`, transformOrigin: origin}}>{children}</div>
  );
};

/** Plain colour disc (the "cabeza" of the ADIP mark). */
const Disc: React.FC<{t: number; t0: number; t1?: number; cx: number; cy: number; r: number; color: string}> = ({t, t0, t1, cx, cy, r, color}) => {
  const p = prog(t, t0, 0.7, easeOut);
  const q = t1 !== undefined ? prog(t, t1, 0.35, easeIn) : 0;
  if (p <= 0 || q >= 1) return null;
  const k = p * (1 - q);
  return <div style={{position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, transform: `scale(${k})`}} />;
};

const Pill: React.FC<{bg: string; color: string; size?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({bg, color, size = 30, children, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 14,
      height: size * 2.1,
      padding: `0 ${size * 0.95}px`,
      borderRadius: size * 1.2,
      background: bg,
      color,
      fontSize: size,
      fontWeight: 800,
      letterSpacing: '0.06em',
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------- transition: a violet panel crosses the frame bottom-to-top; the layout swaps while it covers ----------
export const Sweep: React.FC<{t: number; at: number}> = ({t, at}) => {
  if (t < at - 0.34 || t > at + 0.55) return null;
  const a = prog(t, at - 0.32, 0.3, easeIn);
  const b = prog(t, at + 0.03, 0.46, easeOut);
  const y = (1 - a) * 1920 - b * 1990;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1990, transform: `translateY(${y}px)`}}>
      <div style={{position: 'absolute', inset: 0, bottom: 70, background: K.violet}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 46, height: 24, background: K.yellow}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 46, background: K.violet}} />
    </div>
  );
};

// =====================================================================================
// 1 · HOOK — "Si estás dudando en estudiar acompañamiento terapéutico"
// =====================================================================================
/** Sits on the wall, behind the speaker (rendered in the multiply group). */
export const HookBehind: React.FC<P> = ({t}) => {
  if (t > HOOK_END + 0.05) return null;
  return (
    <>
      <div style={abs(84, 384, {fontSize: 92, fontWeight: 300, color: K.ink, letterSpacing: '-0.02em', lineHeight: 1})}>
        <Rise t={t} t0={0} dur={0.4}>
          ¿Estás
        </Rise>
      </div>
      <div style={abs(70, 474, {fontSize: 200, fontWeight: 900, color: K.violet, letterSpacing: '-0.055em', lineHeight: 1})}>
        <Rise t={t} t0={T('dudando') - 0.1} dur={0.5}>
          dudando
        </Rise>
      </div>
    </>
  );
};
export const HookTop: React.FC<P> = ({t}) => {
  if (t > HOOK_END + 0.05) return null;
  const big: React.CSSProperties = {fontSize: 82, fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.12};
  return (
    <div style={abs(72, 946, {transform: 'rotate(-2.5deg)', transformOrigin: '0 50%'})}>
      <div>
        <Marker t={t} t0={T('en') - 0.06} color={K.ink} textColor={K.white} pad={[22, 8]}>
          <span style={{fontSize: 42, fontWeight: 600}}>en estudiar</span>
        </Marker>
      </div>
      <div style={{marginTop: 8}}>
        <Marker t={t} t0={T('acompañamiento') - 0.06} color={K.violet} textColor={K.white} pad={[24, 6]}>
          <span style={big}>ACOMPAÑAMIENTO</span>
        </Marker>
      </div>
      <div style={{marginTop: 8}}>
        <Marker t={t} t0={T('terapéutico') - 0.06} color={K.violet} textColor={K.yellow} pad={[24, 6]}>
          <span style={big}>TERAPÉUTICO?</span>
        </Marker>
      </div>
    </div>
  );
};

// =====================================================================================
// 2 · THE OPPORTUNITY — "Este sábado 12 de diciembre arranca la nueva y última comisión…"
// =====================================================================================
const dateIn = HOOK_END + 0.18;
const dateOut = DATE_OUT - 0.1;
export const DateFront: React.FC<P> = ({t}) => {
  if (t < HOOK_END - 0.02 || t > DATE_OUT + 0.5) return null;
  const p = prog(t, dateIn, 0.6, easeOut);
  const q = prog(t, dateOut, 0.3, easeIn);
  const tn = T('12') - 0.26;
  const roll = prog(t, tn, 0.5, easeOut);
  const n = Math.round(lerp(1, 12, roll));
  const land = prog(t, tn + 0.42, 0.45, easeOut);
  const blk: React.CSSProperties = {fontSize: 72, fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.12};
  return (
    <>
      {/* calendar page: flips down from its top edge, the day rolls up to 12 */}
      {p > 0 && q < 1 && (
        <div style={{position: 'absolute', left: 80, top: 290, width: 300, height: 340, perspective: 1200, opacity: Math.min(1, p * 2.5) * (1 - q)}}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 32,
              overflow: 'hidden',
              background: K.white,
              transformOrigin: '50% 0%',
              transform: `rotateX(${(1 - p) * -88}deg) translateY(${q * -50}px) scale(${1 + 0.05 * Math.sin(Math.PI * land)})`,
              fontFamily: "'Montserrat', sans-serif",
              textAlign: 'center',
              color: K.ink,
            }}
          >
            <div style={{height: 86, background: K.violet, color: K.white, fontSize: 34, fontWeight: 800, letterSpacing: '0.12em', lineHeight: '86px'}}>DICIEMBRE</div>
            <div style={{fontSize: 190, fontWeight: 900, letterSpacing: '-0.06em', lineHeight: '186px', fontVariantNumeric: 'tabular-nums', transform: `translateY(${(1 - roll) * 14}px)`}}>{n}</div>
            <div style={{fontSize: 32, fontWeight: 800, letterSpacing: '0.18em', lineHeight: '44px'}}>SÁBADO</div>
          </div>
        </div>
      )}
      <div style={abs(410, 300, {transform: 'rotate(-2.5deg)', transformOrigin: '0 50%'})}>
        <div>
          <Marker t={t} t0={T('arranca') - 0.06} t1={dateOut} color={K.ink} textColor={K.white} pad={[20, 8]}>
            <span style={{fontSize: 38, fontWeight: 600}}>arranca la</span>
          </Marker>
        </div>
        <div style={{marginTop: 8}}>
          <Marker t={t} t0={T('última') - 0.08} t1={dateOut} color={K.yellow} textColor={K.ink} pad={[22, 4]}>
            <span style={blk}>ÚLTIMA</span>
          </Marker>
        </div>
        <div style={{marginTop: 8}}>
          <Marker t={t} t0={T('comisión') - 0.08} t1={dateOut} color={K.yellow} textColor={K.ink} pad={[22, 4]}>
            <span style={blk}>COMISIÓN</span>
          </Marker>
        </div>
        <div style={{marginTop: 8}}>
          <Marker t={t} t0={T('2026') - 0.1} t1={dateOut} color={K.violet} textColor={K.white} pad={[22, 4]}>
            <span style={blk}>2026</span>
          </Marker>
        </div>
      </div>
    </>
  );
};

// "…si querés sumarte, es tu momento" — on the wall, behind her
export const MomentBehind: React.FC<P> = ({t}) => {
  const t0 = T('es') - 0.1;
  const t1 = ROLE_IN - 0.1;
  if (t < t0 - 0.05 || t > t1 + 0.4) return null;
  return (
    <>
      <div style={abs(84, 420, {fontSize: 96, fontWeight: 300, color: K.ink, letterSpacing: '-0.02em', lineHeight: 1})}>
        <Rise t={t} t0={t0} t1={t1} dur={0.4}>
          es tu
        </Rise>
      </div>
      <div style={abs(70, 500, {fontSize: 184, fontWeight: 900, color: K.violet, letterSpacing: '-0.055em', lineHeight: 1})}>
        <Rise t={t} t0={T('momento') - 0.12} t1={t1} dur={0.45}>
          momento
        </Rise>
      </div>
    </>
  );
};

// =====================================================================================
// 3 · THE PROFESSION — "Un AT acompaña a una persona en su día a día…"
// =====================================================================================
const Duo: React.FC<{kind: 'home' | 'out'; size?: number}> = ({kind, size = 46}) => {
  const s = {fill: 'none', stroke: K.ink, strokeWidth: 3.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg viewBox="0 0 48 48" width={size} height={size}>
      {kind === 'home' ? (
        <>
          <path d="M7 23 24 8l17 15" {...s} />
          <path d="M11 20v19h26V20" {...s} />
          <rect x="20" y="27" width="8" height="12" rx="1.5" fill={K.violet} stroke={K.ink} strokeWidth={3.4} />
        </>
      ) : (
        <>
          <path d="M24 43s13-11.5 13-21a13 13 0 0 0-26 0c0 9.500 13 21 13 21z" {...s} />
          <circle cx="24" cy="21" r="5" fill={K.violet} stroke={K.ink} strokeWidth={3.4} />
        </>
      )}
    </svg>
  );
};

export const Role: React.FC<P> = ({t}) => {
  const t0 = ROLE_IN + 0.2;
  const t1 = COURSE_IN - 0.28;
  if (t < t0 - 0.05 || t > COURSE_IN + 0.1) return null;
  const tTeam = T('junto') - 0.12;
  const heads = [K.white, K.violet, K.yellow, K.white];
  const line = prog(t, tTeam + 0.1, 0.7, easeIO);
  return (
    <>
      <Disc t={t} t0={t0 - 0.1} t1={t1} cx={1010} cy={1760} r={400} color={K.violet} />
      <div style={abs(80, 762, {fontSize: 62, fontWeight: 300, color: K.white, letterSpacing: '-0.015em'})}>
        <Rise t={t} t0={T('acompaña') - 0.1} t1={t1}>
          Acompaña a una persona
        </Rise>
      </div>
      <div style={abs(76, 836, {fontSize: 120, fontWeight: 900, color: K.white, letterSpacing: '-0.04em', lineHeight: 1.05})}>
        <Rise t={t} t0={T("persona") + 0.12} t1={t1}>
          en su <span style={{color: K.yellow}}>día a día</span>
        </Rise>
      </div>
      {/* dentro / fuera de casa */}
      <div style={abs(80, 1000, {display: 'flex', gap: 16})}>
        <Pop t={t} t0={T('dentro') - 0.1} t1={tTeam - 0.05} origin="0% 50%">
          <Pill bg={K.white} color={K.ink} size={36}>
            <Duo kind="home" size={50} /> DENTRO DE CASA
          </Pill>
        </Pop>
        <Pop t={t} t0={T('fuera') - 0.1} t1={tTeam} origin="0% 50%">
          <Pill bg={K.yellow} color={K.ink} size={36}>
            <Duo kind="out" size={50} /> Y FUERA
          </Pill>
        </Pop>
      </div>
      {/* junto a un equipo tratante: heads joined by one line, like the ADIP mark */}
      {t > tTeam - 0.05 && t < t1 + 0.4 && (
        <div style={{...abs(80, 992), opacity: 1 - prog(t, t1, 0.3, easeIn)}}>
          <div style={{position: 'absolute', left: 30, top: 41, height: 10, width: 300 * line, background: K.white, borderRadius: 10, opacity: 0.9}} />
          {heads.map((c, i) => {
            const p = prog(t, tTeam + i * 0.09, 0.45, easeOut);
            return <div key={i} style={{position: 'absolute', left: i * 96, top: 0, width: 92, height: 92, borderRadius: '50%', background: c, border: `6px solid ${K.ink}`, transform: `scale(${p})`}} />;
          })}
          <div style={{position: 'absolute', left: 410, top: -8, fontSize: 46, fontWeight: 800, color: K.white, lineHeight: 1.08, letterSpacing: '-0.01em'}}>
            <Rise t={t} t0={tTeam + 0.2}>
              junto a un
            </Rise>
            <br />
            <Rise t={t} t0={T('equipo') - 0.05} style={{color: K.yellow}}>
              equipo tratante
            </Rise>
          </div>
        </div>
      )}
    </>
  );
};

// =====================================================================================
// 4 · THE COURSE — "…6 meses con clases en vivo todos los sábados"
// =====================================================================================
const courseIn = COURSE_IN + 0.12;
const courseOut = CERT_IN - 0.2;
export const CourseBack: React.FC<P> = ({t}) => {
  if (t < COURSE_IN - 0.02 || t > CERT_IN + 0.45) return null;
  return (
    <>
      <Disc t={t} t0={courseIn} t1={courseOut} cx={830} cy={470 + courseShift(t)} r={290} color={K.violet} />
      <Disc t={t} t0={courseIn + 0.1} t1={courseOut} cx={70} cy={1760} r={400} color={K.violet} />
    </>
  );
};
const Tile: React.FC<{p: number; host?: boolean}> = ({p, host}) => (
  <div
    style={{
      width: 112,
      height: 88,
      borderRadius: 18,
      background: host ? K.violet : GRAY,
      position: 'relative',
      overflow: 'hidden',
      transform: `scale(${p})`,
      boxShadow: host ? `0 0 0 5px ${K.yellow}` : 'none',
    }}
  >
    <div style={{position: 'absolute', left: 40, top: 16, width: 32, height: 32, borderRadius: '50%', background: host ? K.yellow : K.ink}} />
    <div style={{position: 'absolute', left: 23, top: 54, width: 66, height: 66, borderRadius: '50%', background: host ? K.yellow : K.ink}} />
  </div>
);
export const Course: React.FC<P> = ({t}) => {
  if (t < COURSE_IN - 0.02 || t > CERT_IN + 0.45) return null;
  const t6 = courseIn + 0.15;
  const ring = prog(t, courseIn + 0.2, T('6') + 0.12 - courseIn - 0.2, easeIO);
  const n = Math.min(6, Math.floor(ring * 6 + 0.02));
  const dy = courseShift(t);
  const ringOut = prog(t, courseOut, 0.3, easeIn);
  const tCard = T('clases') - 0.22;
  const cp = prog(t, tCard, 0.6, easeOut);
  const cq = prog(t, courseOut - 0.05, 0.32, easeIn);
  const tSat = T('sábados') - 0.08;
  const live = 0.55 + 0.45 * Math.sin(Math.max(0, t - tCard) * 9);
  const R = 226;
  return (
    <>
      {/* duration ring: fills while she says "una duración de 6 meses" */}
      <svg width={640} height={640} style={{position: 'absolute', left: 770 - 320, top: 500 - 320 + dy, opacity: 1 - ringOut}}>
        <circle cx={320} cy={320} r={R} fill="none" stroke={K.yellow} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={`${ring} 2`} transform="rotate(-90 320 320)" />
      </svg>
      <div style={abs(64, 250 + dy, {fontSize: 390, fontWeight: 900, color: K.white, letterSpacing: '-0.06em', lineHeight: 1})}>
        <Rise t={t} t0={t6} t1={courseOut} dur={0.5}>
          {n}
        </Rise>
      </div>
      <div style={abs(80, 612 + dy, {fontSize: 88, fontWeight: 900, color: K.yellow, letterSpacing: '-0.035em', lineHeight: 1})}>
        <Rise t={t} t0={T('meses') - 0.1} t1={courseOut}>
          MESES
        </Rise>
      </div>

      {/* live classes card */}
      {cp > 0 && cq < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 80,
            top: 728,
            width: 920,
            height: 352,
            borderRadius: 32,
            background: K.white,
            opacity: Math.min(1, cp * 2) * (1 - cq),
            transform: `translateY(${(1 - cp) * 120 + cq * 60}px)`,
            fontFamily: "'Montserrat', sans-serif",
          }}
        >
          <div style={{position: 'absolute', left: 36, top: 34, width: 370, display: 'flex', flexWrap: 'wrap', gap: 14}}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Tile key={i} p={prog(t, tCard + 0.18 + i * 0.07, 0.4, easeOut)} host={i === 0} />
            ))}
          </div>
          <div style={{position: 'absolute', left: 36, top: 254}}>
            <Pill bg={K.ink} color={K.white} size={30} style={{transform: `scale(${prog(t, T('vivo') - 0.12, 0.4, easeOut)})`, transformOrigin: '0 50%'}}>
              <span style={{width: 20, height: 20, borderRadius: '50%', background: K.yellow, opacity: live}} /> EN VIVO
            </Pill>
          </div>
          <div style={{position: 'absolute', left: 450, top: 28, color: K.ink, lineHeight: 1}}>
            <div style={{fontSize: 44, fontWeight: 300}}>
              <Rise t={t} t0={tCard + 0.2}>
                Clases
              </Rise>
            </div>
            <div style={{fontSize: 84, fontWeight: 900, color: K.violet, letterSpacing: '-0.04em', marginTop: 0}}>
              <Rise t={t} t0={T('vivo') - 0.18}>
                en vivo
              </Rise>
            </div>
            <div style={{fontSize: 36, fontWeight: 600, marginTop: 4}}>
              <Rise t={t} t0={T('vivo') + 0.02}>
                por Zoom
              </Rise>
            </div>
          </div>
          {/* the week: Saturday lights up */}
          <div style={{position: 'absolute', left: 450, top: 222, display: 'flex', gap: 9}}>
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => {
              const p = prog(t, T('todos') - 0.1 + i * 0.04, 0.35, easeOut);
              const on = i === 5 ? prog(t, tSat, 0.35, easeOut) : 0;
              return (
                <div
                  key={i}
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 26,
                    fontWeight: 800,
                    background: on > 0.01 ? K.violet : GRAY,
                    color: on > 0.01 ? K.white : K.ink,
                    transform: `scale(${p * (1 + 0.28 * Math.sin(Math.PI * on))})`,
                  }}
                >
                  {d}
                </div>
              );
            })}
          </div>
          <div style={{position: 'absolute', left: 450, top: 290, fontSize: 32, fontWeight: 700, color: K.ink}}>
            <Rise t={t} t0={tSat + 0.05}>
              Una clase por semana
            </Rise>
          </div>
        </div>
      )}
    </>
  );
};

// =====================================================================================
// 5 · THE CERTIFICATE — "…te llevarás un certificado emitido por el Centro PsicoSocial Argentino"
// =====================================================================================
const tCertWord = T('certificado') - 0.12;
const tIssued = T('emitido') - 0.15;
export const CertBehind: React.FC<P> = ({t}) => {
  if (t < CERT_IN || t > tIssued + 0.5) return null;
  return (
    <>
      <div style={abs(84, 300, {fontSize: 70, fontWeight: 300, color: K.ink, letterSpacing: '-0.02em', lineHeight: 1})}>
        <Rise t={t} t0={T('llevarás') - 0.12} t1={tIssued} dur={0.4}>
          Te llevarás un
        </Rise>
      </div>
      <div style={abs(70, 368, {fontSize: 132, fontWeight: 900, color: K.violet, letterSpacing: '-0.05em', lineHeight: 1})}>
        <Rise t={t} t0={tCertWord} t1={tIssued} dur={0.45}>
          certificado
        </Rise>
      </div>
    </>
  );
};
/** Both institutions, side by side on a white card. */
export const Backing: React.FC<P> = ({t}) => {
  const t1 = HOURS_IN - 0.05;
  const p = prog(t, tIssued + 0.05, 0.6, easeOut);
  const q = prog(t, t1, 0.3, easeIn);
  if (p <= 0 || q >= 1) return null;
  const hi = prog(t, T('centro') - 0.1, 0.4, easeOut);
  const col = (left: number, label: string, src: string, w: number, h: number, on: number) => (
    <div style={{position: 'absolute', left, top: 0, width: 460, height: 250}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', fontSize: 26, fontWeight: 800, letterSpacing: '0.16em', color: K.ink, opacity: 0.55 + 0.45 * on}}>{label}</div>
      <Img src={staticFile(src)} style={{position: 'absolute', left: (460 - w) / 2, top: 70 + (160 - h) / 2, width: w, height: h}} />
    </div>
  );
  return (
    <div
      style={{
        position: 'absolute',
        left: 80,
        top: 276,
        width: 920,
        height: 250,
        borderRadius: 32,
        background: K.white,
        opacity: Math.min(1, p * 2) * (1 - q),
        transform: `translateY(${(1 - p) * -70 - q * 50}px)`,
        fontFamily: "'Montserrat', sans-serif",
        overflow: 'hidden',
      }}
    >
      {col(0, 'DICTA', 'brand/logo-color.png', 314, 140, 1)}
      <div style={{position: 'absolute', left: 459, top: 40, width: 2, height: 170, background: '#D9D9D9'}} />
      {col(460, 'CERTIFICA', 'brand/cpsa.png', 340, 156, 1)}
      <div style={{position: 'absolute', left: 460, bottom: 0, height: 10, width: 460 * hi, background: K.violet}} />
    </div>
  );
};

// "…representativo de 180 horas cátedra y válido a lo largo de todo el país"
export const Hours: React.FC<P> = ({t}) => {
  const t0 = HOURS_IN + 0.3;
  const t1 = JOB_IN - 0.15;
  if (t < t0 - 0.05 || t > JOB_IN + 0.45) return null;
  const tn = T('180') + 0.42;
  const k = clamp((t - (t0 + 0.05)) / (tn - t0 - 0.05), 0, 1);
  const n = Math.round(180 * (1 - Math.pow(1 - k, 2.4)));
  const land = prog(t, tn - 0.04, 0.5, easeOut);
  const pv = prog(t, T('válido') - 0.12, 0.5, easeOut);
  const q = prog(t, t1, 0.3, easeIn);
  return (
    <>
      <Disc t={t} t0={t0 - 0.1} t1={t1} cx={1010} cy={1760} r={400} color={K.violet} />
      <div
        style={abs(60, 632, {
          fontSize: 300,
          fontWeight: 900,
          color: K.white,
          letterSpacing: '-0.065em',
          lineHeight: 1,
          fontVariantNumeric: 'tabular-nums',
          transform: `scale(${1 + 0.05 * Math.sin(Math.PI * land)})`,
          transformOrigin: '10% 60%',
        })}
      >
        <Rise t={t} t0={t0} t1={t1} dur={0.5}>
          {n}
        </Rise>
      </div>
      <div style={abs(80, 900, {fontSize: 74, fontWeight: 900, color: K.yellow, letterSpacing: '-0.035em', lineHeight: 1})}>
        <Rise t={t} t0={T('horas') - 0.1} t1={t1}>
          HORAS CÁTEDRA
        </Rise>
      </div>
      {pv > 0 && q < 1 && (
        <div style={{...abs(80, 990), opacity: Math.min(1, pv * 2) * (1 - q), transform: `translateX(${(1 - pv) * -60}px)`}}>
          <Pill bg={K.white} color={K.ink} size={30}>
            <Duo kind="out" size={40} /> VÁLIDO EN TODO EL PAÍS
          </Pill>
        </div>
      )}
      <div style={abs(80, 1062, {fontSize: 24, fontWeight: 500, color: K.white, opacity: 0.8 * prog(t, t0 + 0.6, 0.5) * (1 - q)})}>
        Certificación sujeta al cumplimiento de los requisitos de aprobación.
      </div>
    </>
  );
};

// =====================================================================================
// 6 · THE EXTRA — "…entrás automáticamente a nuestra bolsa de empleo"
// =====================================================================================
export const Job: React.FC<P> = ({t}) => {
  const t0 = JOB_IN + 0.3;
  const t1 = CTA_IN - 0.12;
  if (t < t0 - 0.05 || t > CTA_IN + 0.4) return null;
  const big: React.CSSProperties = {fontSize: 112, fontWeight: 900, letterSpacing: '-0.045em', lineHeight: 1.1};
  return (
    <>
      <Pop t={t} t0={t0} t1={t1} style={abs(80, 280)} origin="0% 50%">
        <Pill bg={K.yellow} color={K.ink} size={30}>
          ADEMÁS
        </Pill>
      </Pop>
      <div style={abs(72, 372, {transform: 'rotate(-2.5deg)', transformOrigin: '0 50%'})}>
        <div>
          <Marker t={t} t0={T('entrás') - 0.08} t1={t1} color={K.ink} textColor={K.white} pad={[22, 8]}>
            <span style={{fontSize: 40, fontWeight: 600}}>Entrás automáticamente a nuestra</span>
          </Marker>
        </div>
        <div style={{marginTop: 8}}>
          <Marker t={t} t0={T('bolsa') - 0.1} t1={t1} color={K.violet} textColor={K.white} pad={[24, 2]}>
            <span style={big}>BOLSA DE</span>
          </Marker>
        </div>
        <div style={{marginTop: 8}}>
          <Marker t={t} t0={T('empleo') - 0.1} t1={t1} color={K.yellow} textColor={K.ink} pad={[24, 2]}>
            <span style={big}>EMPLEO</span>
          </Marker>
        </div>
      </div>
    </>
  );
};

// =====================================================================================
// 7 · CTA — "Quedan pocos días… comentanos abajo y te mandamos toda la info"
// =====================================================================================
export const Cta: React.FC<P> = ({t}) => {
  const t0 = T('quedan') - 0.08;
  const tC = T('comentanos') - 0.12;
  const t1 = OUTRO_AT - 0.05;
  if (t < t0 - 0.05 || t > OUTRO_AT + 0.5) return null;
  const fp = prog(t, tC + 0.12, 0.55, easeOut);
  const typed = 'AT'.slice(0, clamp(Math.floor((t - (T('abajo') - 0.05)) / 0.16) + 1, 0, 2));
  const caret = Math.floor(t * 3) % 2 === 0;
  const send = prog(t, T('video') - 0.05, 0.5, easeOut);
  return (
    <>
      <div style={abs(72, 300, {transform: 'rotate(-2.5deg)', transformOrigin: '0 50%'})}>
        <div>
          <Marker t={t} t0={t0} t1={tC} color={K.ink} textColor={K.white} pad={[24, 6]}>
            <span style={{fontSize: 74, fontWeight: 800, letterSpacing: '-0.03em'}}>Quedan pocos</span>
          </Marker>
        </div>
        <div style={{marginTop: 8}}>
          <Marker t={t} t0={T('días') - 0.1} t1={tC} color={K.violet} textColor={K.yellow} pad={[28, 0]}>
            <span style={{fontSize: 190, fontWeight: 900, letterSpacing: '-0.05em', lineHeight: 1.08}}>DÍAS</span>
          </Marker>
        </div>
      </div>

      {/* comment field: she asks to comment below */}
      <div style={abs(80, 290, {fontSize: 112, fontWeight: 900, color: K.white, letterSpacing: '-0.04em'})}>
        <Marker t={t} t0={tC + 0.05} t1={t1} color={K.violet} textColor={K.white} pad={[26, 0]}>
          COMENTÁ
        </Marker>
      </div>
      {fp > 0 && t < t1 + 0.3 && (
        <div
          style={{
            position: 'absolute',
            left: 80,
            top: 456,
            width: 780,
            height: 124,
            borderRadius: 62,
            background: K.white,
            opacity: Math.min(1, fp * 2) * (1 - prog(t, t1, 0.25, easeIn)),
            transform: `translateY(${(1 - fp) * 60}px)`,
            fontFamily: "'Montserrat', sans-serif",
          }}
        >
          <div style={{position: 'absolute', left: 18, top: 18, width: 88, height: 88, borderRadius: '50%', background: K.violet}} />
          <div style={{position: 'absolute', left: 134, top: 0, height: 124, display: 'flex', alignItems: 'center', fontSize: 58, fontWeight: 800, color: K.ink}}>
            {typed}
            <span style={{display: 'inline-block', width: 5, height: 62, marginLeft: 6, background: K.violet, opacity: caret && send < 0.5 ? 1 : 0}} />
          </div>
          <div
            style={{
              position: 'absolute',
              right: 18,
              top: 18,
              width: 88,
              height: 88,
              borderRadius: '50%',
              background: K.ink,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${1 + 0.22 * Math.sin(Math.PI * send)})`,
            }}
          >
            <svg viewBox="0 0 48 48" width={46} height={46}>
              <path d="M24 38V11M12 22l12-12 12 12" fill="none" stroke={K.white} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      )}
      <div style={abs(80, 606, {})}>
        <Marker t={t} t0={T('mandamos') - 0.1} t1={t1} color={K.yellow} textColor={K.ink} pad={[22, 8]}>
          <span style={{fontSize: 44, fontWeight: 800, letterSpacing: '-0.01em'}}>y te mandamos toda la info</span>
        </Marker>
      </div>
    </>
  );
};

// =====================================================================================
// 8 · END CARD
// =====================================================================================
export const Outro: React.FC<P> = ({t}) => {
  const t0 = OUTRO_AT;
  if (t < t0 - 0.2) return null;
  const a = prog(t, t0 - 0.16, 0.5, easeIO);
  const b = prog(t, t0 - 0.02, 0.5, easeIO);
  const s = t0 + 0.42;
  const card = prog(t, s, 0.7, easeOut);
  const btn = prog(t, s + 1.45, 0.6, easeOut);
  const pulse = t > s + 2.2 ? 0.025 * Math.sin((t - s - 2.2) * 5.2) : 0;
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: K.violet, transform: `translateY(${(1 - a) * 1920}px)`}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: K.ink, transform: `translateY(${(1 - b) * 1920}px)`}} />
      {b >= 0.6 && (
        <>
          <Disc t={t} t0={s - 0.1} cx={1010} cy={1760} r={400} color={K.violet} />
          {/* both official logos on one white card */}
          <div
            style={{
              position: 'absolute',
              left: 80,
              top: 272,
              width: 920,
              height: 204,
              borderRadius: 32,
              background: K.white,
              opacity: Math.min(1, card * 2),
              transform: `translateY(${(1 - card) * 60}px)`,
            }}
          >
            <Img src={staticFile('brand/logo-color.png')} style={{position: 'absolute', left: 78, top: 30, width: 323, height: 144}} />
            <div style={{position: 'absolute', left: 459, top: 36, width: 2, height: 132, background: '#D9D9D9'}} />
            <Img src={staticFile('brand/cpsa.png')} style={{position: 'absolute', left: 532, top: 30, width: 314, height: 144}} />
          </div>

          <div style={abs(80, 512, {fontSize: 36, fontWeight: 800, letterSpacing: '0.24em', color: K.yellow})}>
            <Rise t={t} t0={s + 0.3}>
              FORMACIÓN DE
            </Rise>
          </div>
          <div style={abs(74, 558, {fontSize: 108, fontWeight: 900, letterSpacing: '-0.045em', color: K.white, lineHeight: 1.08})}>
            <Rise t={t} t0={s + 0.42}>
              ACOMPAÑANTE
            </Rise>
          </div>
          <div style={abs(74, 668, {fontSize: 108, fontWeight: 900, letterSpacing: '-0.045em', color: K.white, lineHeight: 1.08})}>
            <Rise t={t} t0={s + 0.54}>
              TERAPÉUTICO
            </Rise>
          </div>
          <div style={abs(80, 800, {fontSize: 37, fontWeight: 600, color: K.white})}>
            <Wipe t={t} t0={s + 0.8} dur={0.6}>
              Equipo ADIP <span style={{color: K.yellow, fontWeight: 800}}>+</span> Centro PsicoSocial Argentino
            </Wipe>
          </div>
          <div style={abs(72, 880, {transform: 'rotate(-2.5deg)', transformOrigin: '0 50%'})}>
            <div>
              <Marker t={t} t0={s + 1.2} color={K.yellow} textColor={K.ink} pad={[24, 2]}>
                <span style={{fontSize: 88, fontWeight: 900, letterSpacing: '-0.045em', lineHeight: 1.1}}>INSCRIPCIONES</span>
              </Marker>
            </div>
            <div style={{marginTop: 8}}>
              <Marker t={t} t0={s + 1.32} color={K.yellow} textColor={K.ink} pad={[24, 2]}>
                <span style={{fontSize: 88, fontWeight: 900, letterSpacing: '-0.045em', lineHeight: 1.1}}>ABIERTAS</span>
              </Marker>
            </div>
          </div>

          <div
            style={abs(80, 1124, {
              height: 108,
              padding: '0 20px 0 52px',
              borderRadius: 58,
              background: K.white,
              color: K.ink,
              fontSize: 42,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              opacity: Math.min(1, btn * 2),
              transform: `scale(${lerp(0.88, 1, btn) + pulse})`,
              transformOrigin: '0% 50%',
            })}
          >
            Solicitá más información
            <div style={{width: 80, height: 80, borderRadius: '50%', background: K.violet, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg viewBox="0 0 48 48" width={40} height={40}>
                <path d="M10 24h27M26 12l12 12-12 12" fill="none" stroke={K.white} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </>
      )}
    </>
  );
};
export const _u = {TE, CERT_IN};
