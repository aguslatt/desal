// Historias del CET · Ep. 02 — Matías. Tiempos en segundos sobre el montaje (public/historias/base.mp4).
export const FPS = 30;
export const VIDEO_END = 44.2; // fin del material; despues se congela el ultimo cuadro
export const TOTAL = 46.2;
export const OUTRO = 43.05;

export type Shot = {a: number; b: number; z: [number, number]; o: [number, number]; d?: [number, number]};
// z: escala inicio/fin · o: origen de la escala (%) · d: desplazamiento px
export const SHOTS: Shot[] = [
  {a: 0, b: 1.767, z: [1.13, 1.17], o: [58, 0]},
  {a: 1.767, b: 2.867, z: [1.13, 1.16], o: [58, 0]},
  {a: 2.867, b: 5.0, z: [1.0, 1.03], o: [50, 45]},
  {a: 5.0, b: 6.833, z: [1.04, 1.08], o: [54, 45]},
  {a: 6.833, b: 8.8, z: [1.08, 1.12], o: [58, 0]},
  {a: 8.8, b: 11.9, z: [1.0, 1.04], o: [58, 22], d: [-90, 460]},
  {a: 11.9, b: 13.467, z: [1.0, 1.03], o: [44, 35], d: [70, 170]},
  {a: 13.467, b: 16.2, z: [1.0, 1.05], o: [50, 44]},
  {a: 16.2, b: 17.86, z: [1.16, 1.2], o: [50, 44]},
  {a: 17.86, b: 20.7, z: [1.03, 1.08], o: [50, 44]},
  {a: 20.7, b: 24.41, z: [1.0, 1.04], o: [48, 43]},
  {a: 24.41, b: 28.1, z: [1.03, 1.08], o: [48, 43]},
  {a: 28.1, b: 29.87, z: [1.0, 1.02], o: [50, 44]},
  {a: 29.87, b: 31.8, z: [1.03, 1.06], o: [50, 44]},
  {a: 31.8, b: 36.87, z: [1.0, 1.06], o: [52, 43]},
  {a: 36.87, b: 37.8, z: [1.04, 1.06], o: [52, 43]},
  {a: 37.8, b: 38.367, z: [1.08, 1.1], o: [46, 0]},
  {a: 38.367, b: 39.867, z: [1.04, 1.08], o: [50, 43]},
  {a: 39.867, b: 42.067, z: [1.0, 1.06], o: [52, 44]},
  {a: 42.067, b: 99, z: [1.0, 1.03], o: [50, 45]},
];

// Bloque "arco": el video baja y queda enmarcado en un arco sobre crema.
export const ARCH_A = 8.8;
export const ARCH_B = 13.467;

export type Cap = {s: number; e: number; who: 'M' | 'E'; text: string; w?: number[]};
// who: M = Matías · E = entrevistadora. w = inicio de cada palabra.
export const CAPS: Cap[] = [
  {s: 0.0, e: 0.7, who: 'M', text: 'Hola, ¿qué tal?', w: [0.0, 0.46, 0.6]},
  {s: 0.72, e: 1.7, who: 'M', text: 'Me llamo Matías,', w: [0.72, 1.06, 1.32]},
  {s: 1.7, e: 2.84, who: 'M', text: 'tengo 24 años.', w: [1.7, 2.02, 2.4]},
  {s: 2.94, e: 4.8, who: 'E', text: '¿Hace cuántos años estás acá en el CET?'},
  {s: 4.88, e: 5.62, who: 'M', text: 'Hace mucho.', w: [4.88, 5.18]},
  {s: 5.7, e: 6.83, who: 'M', text: 'Desde que era chiquito.', w: [5.7, 5.92, 6.08, 6.28]},
  {s: 6.84, e: 8.76, who: 'M', text: 'Me gusta mucho venir a ADIP, al CET.', w: [6.84, 7.04, 7.3, 7.56, 7.8, 7.9, 8.28, 8.44]},
  {s: 8.9, e: 10.5, who: 'M', text: 'Me gusta mucho hacer música,', w: [8.9, 9.0, 9.32, 9.58, 9.84]},
  {s: 10.68, e: 11.86, who: 'M', text: 'vendo pulseras.', w: [10.68, 11.0]},
  {s: 12.02, e: 13.32, who: 'M', text: 'Me divierto mucho.', w: [12.02, 12.46, 12.88]},
  {s: 13.5, e: 16.15, who: 'M', text: 'El año que viene empiezo secundaria.', w: [13.5, 13.66, 13.88, 14.1, 14.42, 15.2]},
  {s: 16.2, e: 17.82, who: 'M', text: 'Una meta, un objetivo.', w: [16.2, 16.46, 16.9, 17.1]},
  {s: 17.86, e: 19.54, who: 'M', text: 'Así que vamos a ver… vamos a ver…', w: [17.86, 18.06, 18.16, 18.36, 18.44, 18.68, 19.0, 19.34]},
  {s: 19.58, e: 20.68, who: 'M', text: 'vamos a ver qué onda.', w: [19.58, 19.74, 19.78, 19.94, 20.2]},
  {s: 20.88, e: 23.1, who: 'E', text: 'Y Mati, nos estás contando que te encantan los animales.'},
  {s: 23.28, e: 24.28, who: 'M', text: 'Sí, tengo mascotas:', w: [23.28, 23.48, 23.62]},
  {s: 24.32, e: 25.6, who: 'M', text: 'tengo peces,', w: [24.32, 24.58]},
  {s: 25.66, e: 26.6, who: 'M', text: 'tortugas', w: [25.66]},
  {s: 26.6, e: 28.05, who: 'M', text: 'y un lorito.', w: [26.6, 26.96, 27.62]},
  {s: 28.14, e: 29.8, who: 'E', text: '¿Qué es lo que más te gusta hacer acá en el CET?'},
  {s: 29.8, e: 31.25, who: 'M', text: 'Me gusta mucho aprender.', w: [29.8, 29.98, 30.12, 30.42]},
  {s: 31.64, e: 33.9, who: 'M', text: 'Me gusta compartir con muchos,', w: [31.64, 31.86, 32.06, 32.44, 33.4]},
  {s: 34.04, e: 35.5, who: 'M', text: 'con todos los profesionales.', w: [34.04, 34.2, 34.52, 34.64]},
  {s: 35.5, e: 36.86, who: 'M', text: 'Y tomo mate.', w: [35.5, 35.98, 36.58]},
  {s: 36.9, e: 38.34, who: 'M', text: 'Me gusta el mate con azúcar.', w: [36.9, 36.98, 37.14, 37.32, 37.58, 37.88]},
  {s: 38.42, e: 39.82, who: 'M', text: 'Buena onda todos.', w: [38.42, 38.68, 39.24]},
  {s: 39.88, e: 41.12, who: 'M', text: 'Recomiendo mucho a ADIP.', w: [39.88, 40.38, 40.72, 40.84]},
  {s: 41.22, e: 42.02, who: 'M', text: 'Buena onda.', w: [41.22, 41.58]},
  {s: 42.38, e: 43.0, who: 'M', text: '¡Chau, chau!', w: [42.4, 42.62]},
];
