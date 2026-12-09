import edl from './edl.json';

export const FPS = 30;
export const VOICE_END = edl.total; // 33.9
export const OUTRO_AT = 33.95;
export const TOTAL = 39.0;

export type W = {w: string; s: number; e: number; k: boolean};
export const WORDS = edl.words as W[];
export const norm = (s: string) => s.toLowerCase().replace(/[.,¿?¡!]/g, '');

const find = (w: string, nth: number) => {
  const m = WORDS.filter((x) => norm(x.w) === w.toLowerCase());
  if (!m[nth]) throw new Error(`word not found: ${w}#${nth}`);
  return m[nth];
};
/** start / end of a spoken word on the edited timeline */
export const T = (w: string, nth = 0) => find(w, nth).s;
export const TE = (w: string, nth = 0) => find(w, nth).e;

/** joints between kept segments (jump cuts) */
export const CUTS: number[] = (edl.offsets as number[]).slice(1);

// captions: hand-phrased so each line reads as one idea
const PHRASES = [5, 2, 5, 6, 5, 2, 5, 3, 6, 5, 7, 5, 5, 3, 4, 3, 4, 4, 4, 2, 5, 5, 4, 6, 2, 5, 3, 6, 5, 6];
export type Chunk = {words: W[]; s: number; e: number};
export const CHUNKS: Chunk[] = (() => {
  const total = PHRASES.reduce((a, b) => a + b, 0);
  if (total !== WORDS.length) throw new Error(`phrases ${total} != words ${WORDS.length}`);
  let i = 0;
  const out: Chunk[] = PHRASES.map((n) => {
    const words = WORDS.slice(i, i + n);
    i += n;
    return {words, s: words[0].s - 0.05, e: words[words.length - 1].e + 0.25};
  });
  out.forEach((c, k) => {
    const nx = out[k + 1];
    if (nx) c.e = Math.min(c.e, nx.s - 0.02);
  });
  return out;
})();
