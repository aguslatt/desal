import edl from './edl.json';

export const FPS = 30;
export const CUTS = edl.cuts as number[];
export const VOICE_END = edl.total as number; // 50.9
export const OUTRO_AT = VOICE_END - 0.05;
export const TOTAL = 55.2;
export const TRACK = edl.track as [number, number, number, number][];

// ---------- subtítulos: texto exacto del montaje, en unidades de sentido ----------
// [palabra, inicio (s), destacada?]
type Raw = [string, number, boolean?];
const C: {end: number; w: Raw[]}[] = [
  {end: 1.72, w: [['Siempre', 0.0], ['mirando', 1.02]]},
  {end: 2.92, w: [['el', 1.78], ['potencial', 2.48, true]]},
  {end: 5.15, w: [['que', 2.96], ['puedan', 4.02], ['tener.', 4.34]]},
  {end: 6.58, w: [['Mi', 5.56], ['nombre', 5.66], ['es', 5.86], ['Liliana,', 6.0, true]]},
  {end: 7.7, w: [['soy', 6.62], ['la', 6.8], ['directora', 6.92], ['de', 7.46], ['acá', 7.54]]},
  {end: 8.44, w: [['de', 7.74], ['Equipo', 7.9, true], ['ADIP.', 8.2, true]]},
  {end: 10.7, w: [['Estamos', 8.5], ['trabajando', 8.98], ['acá', 9.88]]},
  {end: 12.46, w: [['con', 10.88], ['los', 11.16], ['más', 11.34], ['chiquitines', 11.8, true]]},
  {end: 14.3, w: [['de', 12.5], ['nuestro', 12.7], ['CET.', 13.56, true]]},
  {end: 17.34, w: [['Acá', 14.42], ['todos', 15.5], ['los', 16.2], ['chiquitos', 16.98]]},
  {end: 18.7, w: [['que', 17.38], ['participan', 17.54], ['de', 18.2], ['esta', 18.28], ['sala', 18.4]]},
  {end: 22.3, w: [['tienen', 18.74], ['entre', 19.06], ['5', 19.38, true], ['y', 19.84, true], ['9', 20.64, true], ['añitos.', 21.58, true]]},
  {end: 24.68, w: [['Estamos', 22.46], ['en', 22.66], ['una', 22.98], ['etapa', 23.12], ['sensoriomotora,', 23.52, true]]},
  {end: 26.16, w: [['así', 24.74], ['que', 25.3], ['trabajamos', 25.46]]},
  {end: 27.95, w: [['a', 26.2], ['través', 26.38], ['de', 26.6], ['los', 26.76], ['estímulos.', 26.84, true]]},
  {end: 30.02, w: [['En', 28.24], ['esta', 28.34], ['sala', 28.58], ['contamos', 29.04]]},
  {end: 31.7, w: [['con', 30.08], ['diferentes', 30.38], ['talleres,', 30.76, true]]},
  {end: 34.6, w: [['como', 31.76], ['de', 32.64], ['terapia', 33.12, true], ['ocupacional,', 33.58, true]]},
  {end: 36.3, w: [['psicomotricidad,', 34.68, true]]},
  {end: 38.9, w: [['musicoterapia,', 36.38, true]]},
  {end: 40.24, w: [['psicopedagogía.', 39.11, true]]},
  {end: 41.3, w: [['Por', 40.28], ['ejemplo,', 40.44], ['en', 40.72], ['este', 40.86], ['momento', 40.98]]},
  {end: 42.66, w: [['llevan', 41.34], ['sus', 41.74], ['carpetas', 41.88, true]]},
  {end: 44.4, w: [['cada', 42.72], ['uno', 43.44], ['de', 43.74], ['los', 43.9], ['chicos', 44.0]]},
  {end: 47.56, w: [['y', 44.44], ['les', 45.26], ['bajamos', 45.84], ['los', 46.7], ['contenidos', 46.86, true]]},
  {end: 49.74, w: [['de', 47.62], ['acuerdo', 47.74], ['a', 48.22], ['las', 48.72], ['posibilidades', 49.04, true]]},
  {end: 50.75, w: [['de', 49.78], ['cada', 49.94, true], ['uno.', 50.12, true]]},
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
