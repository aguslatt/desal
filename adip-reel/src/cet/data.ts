import edl from './edl.json';

export const FPS = 30;
export const CUTS = edl.cuts as number[];
export const VOICE_END = edl.total as number; // 49.37
export const OUTRO_AT = VOICE_END - 0.25;
export const TOTAL = 53.7;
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
  {end: 9.52, w: [['Todos', 8.90], ['los', 9.03], ['chiquitos', 9.14]]},
  {end: 10.87, w: [['que', 9.55], ['participan', 9.71], ['de', 10.37], ['esta', 10.45], ['sala', 10.57]]},
  {end: 14.47, w: [['tienen', 10.91], ['entre', 11.23], ['5', 11.55, true], ['y', 12.01, true], ['9', 12.81, true], ['añitos.', 13.75, true]]},
  {end: 16.85, w: [['Estamos', 14.63], ['en', 14.83], ['una', 15.15], ['etapa', 15.29], ['sensoriomotora,', 15.69, true]]},
  {end: 18.33, w: [['así', 16.91], ['que', 17.47], ['trabajamos', 17.63]]},
  {end: 20.12, w: [['a', 18.37], ['través', 18.55], ['de', 18.77], ['los', 18.93], ['estímulos.', 19.01, true]]},
  {end: 22.19, w: [['En', 20.41], ['esta', 20.51], ['sala', 20.75], ['contamos', 21.21]]},
  {end: 23.87, w: [['con', 22.25], ['diferentes', 22.55], ['talleres,', 22.93, true]]},
  {end: 26.77, w: [['como', 23.93], ['de', 24.81], ['terapia', 25.29, true], ['ocupacional,', 25.75, true]]},
  {end: 28.47, w: [['psicomotricidad,', 26.85, true]]},
  {end: 31.07, w: [['musicoterapia,', 28.55, true]]},
  {end: 32.41, w: [['psicopedagogía.', 31.28, true]]},
  {end: 33.47, w: [['Por', 32.45], ['ejemplo,', 32.61], ['en', 32.89], ['este', 33.03], ['momento', 33.15]]},
  {end: 34.83, w: [['llevan', 33.51], ['sus', 33.91], ['carpetas', 34.05, true]]},
  {end: 36.57, w: [['cada', 34.89], ['uno', 35.61], ['de', 35.91], ['los', 36.07], ['chicos', 36.17]]},
  {end: 39.73, w: [['y', 36.61], ['les', 37.43], ['bajamos', 38.01], ['los', 38.87], ['contenidos', 39.03, true]]},
  {end: 41.91, w: [['de', 39.79], ['acuerdo', 39.91], ['a', 40.39], ['las', 40.89], ['posibilidades', 41.21, true]]},
  {end: 42.92, w: [['de', 41.95], ['cada', 42.11, true], ['uno.', 42.29, true]]},
  {end: 45.57, w: [['Siempre', 43.87], ['mirando', 44.89]]},
  {end: 46.77, w: [['el', 45.63], ['potencial', 46.33, true]]},
  {end: 48.92, w: [['que', 46.87], ['puedan', 47.83], ['tener.', 48.21]]},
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
