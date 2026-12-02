import edl from './edl.json';

export const FPS = 30;
export const CUTS = edl.cuts as number[];
export const VOICE_END = edl.total as number; // 51.7
export const OUTRO_AT = VOICE_END - 0.25;
export const TOTAL = 56.0;
export const TRACK = edl.track as [number, number, number, number][];

// ---------- subtítulos: texto exacto del montaje, en unidades de sentido ----------
// [palabra, inicio (s), destacada?]
type Raw = [string, number, boolean?];
const C: {end: number; w: Raw[]}[] = [
  {end: 1.08, w: [['Mi', 0.06], ['nombre', 0.16], ['es', 0.36], ['Liliana,', 0.50, true]]},
  {end: 2.20, w: [['soy', 1.12], ['la', 1.30], ['directora', 1.42], ['de', 1.96], ['acá', 2.04]]},
  {end: 2.94, w: [['de', 2.24], ['Equipo', 2.40, true], ['ADIP.', 2.70, true]]},
  {end: 5.20, w: [['Estamos', 3.00], ['trabajando', 3.48], ['acá', 4.38]]},
  {end: 6.96, w: [['con', 5.38], ['los', 5.66], ['más', 5.84], ['chiquitines', 6.30, true]]},
  {end: 8.80, w: [['de', 7.00], ['nuestro', 7.20], ['CET.', 8.06, true]]},
  {end: 11.84, w: [['Acá', 8.92], ['todos', 10.00], ['los', 10.70], ['chiquitos', 11.48]]},
  {end: 13.20, w: [['que', 11.88], ['participan', 12.04], ['de', 12.70], ['esta', 12.78], ['sala', 12.90]]},
  {end: 16.80, w: [['tienen', 13.24], ['entre', 13.56], ['5', 13.88, true], ['y', 14.34, true], ['9', 15.14, true], ['añitos.', 16.08, true]]},
  {end: 19.18, w: [['Estamos', 16.96], ['en', 17.16], ['una', 17.48], ['etapa', 17.62], ['sensoriomotora,', 18.02, true]]},
  {end: 20.66, w: [['así', 19.24], ['que', 19.80], ['trabajamos', 19.96]]},
  {end: 22.45, w: [['a', 20.70], ['través', 20.88], ['de', 21.10], ['los', 21.26], ['estímulos.', 21.34, true]]},
  {end: 24.52, w: [['En', 22.74], ['esta', 22.84], ['sala', 23.08], ['contamos', 23.54]]},
  {end: 26.20, w: [['con', 24.58], ['diferentes', 24.88], ['talleres,', 25.26, true]]},
  {end: 29.10, w: [['como', 26.26], ['de', 27.14], ['terapia', 27.62, true], ['ocupacional,', 28.08, true]]},
  {end: 30.80, w: [['psicomotricidad,', 29.18, true]]},
  {end: 33.40, w: [['musicoterapia,', 30.88, true]]},
  {end: 34.74, w: [['psicopedagogía.', 33.61, true]]},
  {end: 35.80, w: [['Por', 34.78], ['ejemplo,', 34.94], ['en', 35.22], ['este', 35.36], ['momento', 35.48]]},
  {end: 37.16, w: [['llevan', 35.84], ['sus', 36.24], ['carpetas', 36.38, true]]},
  {end: 38.90, w: [['cada', 37.22], ['uno', 37.94], ['de', 38.24], ['los', 38.40], ['chicos', 38.50]]},
  {end: 42.06, w: [['y', 38.94], ['les', 39.76], ['bajamos', 40.34], ['los', 41.20], ['contenidos', 41.36, true]]},
  {end: 44.24, w: [['de', 42.12], ['acuerdo', 42.24], ['a', 42.72], ['las', 43.22], ['posibilidades', 43.54, true]]},
  {end: 45.25, w: [['de', 44.28], ['cada', 44.44, true], ['uno.', 44.62, true]]},
  {end: 47.9, w: [['Siempre', 46.2], ['mirando', 47.22]]},
  {end: 49.1, w: [['el', 47.96], ['potencial', 48.66, true]]},
  {end: 51.25, w: [['que', 49.2], ['puedan', 50.16], ['tener.', 50.54]]},
];
export type W = {w: string; s: number; e: number; k: boolean};
export type Chunk = {words: W[]; s: number; e: number};
export const CHUNKS: Chunk[] = C.map((c) => {
  const words = c.w.map(([w, s, k], i) => ({w, s, e: i < c.w.length - 1 ? c.w[i + 1][1] : c.end, k: !!k}));
  return {words, s: words[0].s - 0.06, e: c.end + 0.12};
});
CHUNKS.forEach((c, i) => {
  const nx = CHUNKS[i + 1];
  if (nx) c.e = Math.min(c.e, nx.s - 0.02);
});
const ALL = CHUNKS.flatMap((c) => c.words);
const norm = (s: string) => s.toLowerCase().replace(/[.,¿?¡!]/g, '');
/** inicio / fin de una palabra dicha en el montaje */
export const T = (w: string, nth = 0) => {
  const m = ALL.filter((x) => norm(x.w) === w.toLowerCase());
  if (!m[nth]) throw new Error(`word not found: ${w}#${nth}`);
  return m[nth].s;
};
export const TE = (w: string, nth = 0) => {
  const m = ALL.filter((x) => norm(x.w) === w.toLowerCase());
  if (!m[nth]) throw new Error(`word not found: ${w}#${nth}`);
  return m[nth].e;
};
