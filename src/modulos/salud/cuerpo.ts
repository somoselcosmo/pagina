/*
 * Un cuerpo de adulto visto de lado, por los ángulos de sus articulaciones. Las medidas son partes de su estatura.
 * Un ángulo de 0 cuelga, 90 mira al frente y 180 va hacia arriba.
 */

export interface Punto {
  x: number;
  y: number;
}

/** Cuánto mide cada parte de una persona, si su estatura es 1 (tablas de biomecánica). */
export const MIDE = { muslo: 0.245, pierna: 0.246, tronco: 0.288, brazo: 0.186, antebrazo: 0.146, mano: 0.06, cuello: 0.052, cabeza: 0.066 };

type Curva = readonly (readonly [en: number, grados: number])[];
const CAMINA: Record<'cadera' | 'rodilla' | 'tobillo', Curva> = {
  cadera: [[0, 30], [0.1, 26], [0.2, 17], [0.3, 7], [0.4, -3], [0.5, -11], [0.6, -5], [0.7, 14], [0.8, 28], [0.9, 33]],
  rodilla: [[0, 4], [0.08, 14], [0.15, 18], [0.3, 8], [0.4, 5], [0.5, 10], [0.6, 35], [0.7, 60], [0.8, 48], [0.9, 14], [0.96, 3]],
  tobillo: [[0, 0], [0.07, -6], [0.2, 4], [0.4, 9], [0.48, 10], [0.55, 0], [0.62, -18], [0.7, -8], [0.8, 0], [0.9, 1]],
};
const CORRE: typeof CAMINA = {
  cadera: [[0, 36], [0.1, 28], [0.2, 14], [0.3, 0], [0.38, -9], [0.45, -7], [0.55, 12], [0.65, 34], [0.75, 48], [0.82, 52], [0.9, 47]],
  rodilla: [[0, 14], [0.08, 32], [0.16, 42], [0.25, 36], [0.35, 20], [0.4, 18], [0.5, 48], [0.6, 88], [0.67, 100], [0.75, 90], [0.85, 52], [0.93, 20]],
  tobillo: [[0, 6], [0.1, 18], [0.2, 26], [0.28, 18], [0.38, -20], [0.45, -14], [0.6, 0], [0.8, 2]],
};

const resto = (p: number) => p - Math.floor(p);

/** El valor de una curva que da la vuelta, pasando suave por sus puntos. */
function en(curva: Curva, p: number): number {
  const n = curva.length;
  const t = resto(p);
  let i = curva.findLastIndex(([x]) => x <= t);
  if (i < 0) i = n - 1;
  const punto = (j: number) => ({ x: curva[((j % n) + n) % n][0] + Math.floor(j / n), y: curva[((j % n) + n) % n][1] });
  const [a, b, c, d] = [punto(i - 1), punto(i), punto(i + 1), punto(i + 2)];
  const h = c.x - b.x;
  const u = (t - b.x) / h;
  const m1 = ((c.y - a.y) / (c.x - a.x)) * h;
  const m2 = ((d.y - b.y) / (d.x - b.x)) * h;
  return (2 * u ** 3 - 3 * u ** 2 + 1) * b.y + (u ** 3 - 2 * u ** 2 + u) * m1 + (3 * u ** 2 - 2 * u ** 3) * c.y + (u ** 3 - u ** 2) * m2;
}

const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;
/** De quieto (0) a caminar (1) y a correr (2). */
const segun = (brio: number, quieto: number, camina: number, corre: number) => (brio < 1 ? mezcla(quieto, camina, brio) : mezcla(camina, corre, brio - 1));
const RAD = Math.PI / 180;
/** Un punto a `largo` de otro, en esa dirección. */
const desde = ({ x, y }: Punto, largo: number, grados: number): Punto => ({ x: x + largo * Math.sin(grados * RAD), y: y + largo * Math.cos(grados * RAD) });

export interface Miembros {
  muslo: number;
  rodilla: number;
  tobillo: number;
  brazo: number;
  codo: number;
}
export interface Angulos {
  /** Cuánto se inclina el tronco hacia adelante. */
  inclina: number;
  /** Cuánto se inclina la cabeza, si no sigue al tronco. */
  cabeza?: number;
  cerca: Miembros;
  lejos: Miembros;
}
export interface Lado {
  hombro: Punto;
  codo: Punto;
  muneca: Punto;
  mano: Punto;
  cadera: Punto;
  rodilla: Punto;
  tobillo: Punto;
  talon: Punto;
  punta: Punto;
}
export interface Cuerpo {
  cerca: Lado;
  lejos: Lado;
  cadera: Punto;
  hombros: Punto;
  cuello: Punto;
  /** Hacia dónde va la cabeza. */
  cabeza: number;
}

/** El cuerpo armado, con la cadera en 0, 0. */
export function arma({ inclina, cabeza = inclina * 1.2, cerca, lejos }: Angulos): Cuerpo {
  const O = { x: 0, y: 0 };
  const hombros = desde(O, MIDE.tronco, 180 - inclina);
  const lado = (m: Miembros): Lado => {
    const rodilla = desde(O, MIDE.muslo, m.muslo);
    const tobillo = desde(rodilla, MIDE.pierna, m.muslo - m.rodilla);
    const pie = m.muslo - m.rodilla + 90 + m.tobillo;
    const codo = desde(hombros, MIDE.brazo, m.brazo);
    const muneca = desde(codo, MIDE.antebrazo, m.brazo + m.codo);
    return {
      hombro: hombros, codo, muneca, mano: desde(muneca, MIDE.mano, m.brazo + m.codo + 6),
      cadera: O, rodilla, tobillo,
      talon: desde(desde(tobillo, 0.036, pie - 90), -0.042, pie),
      punta: desde(desde(tobillo, 0.034, pie - 90), 0.106, pie),
    };
  };
  return { cerca: lado(cerca), lejos: lado(lejos), cadera: O, hombros, cuello: desde(hombros, MIDE.cuello, 180 - (inclina + cabeza) * 0.55), cabeza };
}

/** El mismo cuerpo, corrido. */
export function corre({ cerca, lejos, cadera, hombros, cuello, cabeza }: Cuerpo, dx: number, dy: number): Cuerpo {
  const p = ({ x, y }: Punto): Punto => ({ x: x + dx, y: y + dy });
  const l = (x: Lado) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, p(v as Punto)])) as unknown as Lado;
  return { cerca: l(cerca), lejos: l(lejos), cadera: p(cadera), hombros: p(hombros), cuello: p(cuello), cabeza };
}
/** Con el pie que va más abajo en el piso, que está en y = 0. */
export const apoya = (c: Cuerpo, vuela = 0) => corre(c, 0, -Math.max(...[c.cerca, c.lejos].flatMap((l) => [l.talon.y, l.punta.y])) - vuela);

/** De una postura a otra: 0 es la primera y 1, la segunda. */
export function entre(a: Angulos, b: Angulos, t: number): Angulos {
  const m = (x: Miembros, y: Miembros) => Object.fromEntries(Object.keys(x).map((k) => [k, mezcla(x[k as keyof Miembros], y[k as keyof Miembros], t)])) as unknown as Miembros;
  return { inclina: mezcla(a.inclina, b.inclina, t), cabeza: mezcla(a.cabeza ?? a.inclina * 1.2, b.cabeza ?? b.inclina * 1.2, t), cerca: m(a.cerca, b.cerca), lejos: m(a.lejos, b.lejos) };
}

/** Un paso completo: 0 es cuando la pierna de acá toca el piso adelante, y 1, cuando vuelve a hacerlo. */
export function paso(p: number, brio: number): Angulos {
  const lado = (q: number): Miembros => {
    const vuelta = Math.cos(2 * Math.PI * q);
    return {
      muslo: segun(brio, 1, en(CAMINA.cadera, q), en(CORRE.cadera, q)),
      rodilla: segun(brio, 2, en(CAMINA.rodilla, q), en(CORRE.rodilla, q)),
      tobillo: segun(brio, 0, en(CAMINA.tobillo, q), en(CORRE.tobillo, q)),
      brazo: segun(brio, 2, -5 - 19 * vuelta, -9 - 38 * vuelta),
      codo: segun(brio, 8, 22 - 10 * vuelta, 94 - 9 * vuelta),
    };
  };
  return { inclina: segun(brio, 0, 3, 9), cerca: lado(p), lejos: lado(p + 0.5) };
}
/** Al correr hay un momento en que ningún pie toca el piso. */
const vuela = (p: number, brio: number) => {
  const q = resto(p * 2) / 2;
  return brio > 1 && q > 0.36 ? (brio - 1) * 0.034 * Math.sin((Math.PI * (q - 0.36)) / 0.14) : 0;
};
/** El cuerpo en un momento del paso: quieto (0), caminando (1) o corriendo (2). */
export const cuerpo = (p: number, brio: number) => apoya(arma(paso(p, brio)), vuela(p, brio));

/** Los ángulos de una pierna para que el tobillo quede en ese punto. */
export function alcanza({ x, y }: Punto): { muslo: number; rodilla: number } {
  const [a, b] = [MIDE.muslo, MIDE.pierna];
  const d = Math.min(Math.hypot(x, y), a + b - 1e-4);
  const grados = (c: number) => Math.acos(Math.min(1, Math.max(-1, c))) / RAD;
  return { muslo: Math.atan2(x, y) / RAD + grados((a * a + d * d - b * b) / (2 * a * d)), rodilla: 180 - grados((a * a + b * b - d * d) / (2 * a * b)) };
}
