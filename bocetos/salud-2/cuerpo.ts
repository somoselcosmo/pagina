/*
 * Un cuerpo de adulto que camina y corre, hecho de líneas. Las medidas son partes de su estatura, y los ángulos de cada
 * articulación siguen un paso completo: 0 es cuando la pierna de este lado toca el piso adelante, y 1, cuando vuelve a hacerlo.
 */

export interface Punto {
  x: number;
  y: number;
}

/** Cuánto mide cada parte de una persona, si su estatura es 1 (tablas de biomecánica). */
const MIDE = { muslo: 0.245, pierna: 0.246, tronco: 0.288, brazo: 0.186, antebrazo: 0.146, mano: 0.06, cuello: 0.052, cabeza: 0.066 };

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
/** Un punto a `largo` de otro. El ángulo sale de abajo hacia adelante: 0 cuelga, 90 mira al frente y 180 va hacia arriba. */
const desde = ({ x, y }: Punto, largo: number, grados: number): Punto => ({ x: x + largo * Math.sin(grados * RAD), y: y + largo * Math.cos(grados * RAD) });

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
  cintura: Punto;
  pecho: Punto;
  hombros: Punto;
  cuello: Punto;
  cabeza: Punto;
  inclina: number;
}

/** El cuerpo en un momento del paso, con la cadera en x = 0, el piso en y = 0 y una estatura de 1. */
export function cuerpo(paso: number, brio: number): Cuerpo {
  const inclina = segun(brio, 0, 3, 9);
  const O = { x: 0, y: 0 };
  const hombros = desde(O, MIDE.tronco, 180 - inclina);
  const lado = (p: number): Lado => {
    const muslo = segun(brio, 1, en(CAMINA.cadera, p), en(CORRE.cadera, p));
    const rodilla = segun(brio, 2, en(CAMINA.rodilla, p), en(CORRE.rodilla, p));
    const tobillo = segun(brio, 0, en(CAMINA.tobillo, p), en(CORRE.tobillo, p));
    const r = desde(O, MIDE.muslo, muslo);
    const a = desde(r, MIDE.pierna, muslo - rodilla);
    const pie = muslo - rodilla + 90 + tobillo;
    const vuelta = Math.cos(2 * Math.PI * p);
    const brazo = segun(brio, 2, -5 - 19 * vuelta, -9 - 38 * vuelta);
    const codo = segun(brio, 8, 22 - 10 * vuelta, 94 - 9 * vuelta);
    const c = desde(hombros, MIDE.brazo, brazo);
    const m = desde(c, MIDE.antebrazo, brazo + codo);
    return {
      hombro: hombros,
      codo: c,
      muneca: m,
      mano: desde(m, MIDE.mano, brazo + codo + 6),
      cadera: O,
      rodilla: r,
      tobillo: a,
      talon: desde(desde(a, 0.036, pie - 90), -0.042, pie),
      punta: desde(desde(a, 0.034, pie - 90), 0.106, pie),
    };
  };
  const [cerca, lejos] = [lado(paso), lado(paso + 0.5)];
  // El pie que va más abajo toca el piso. Al correr hay un momento en que ninguno lo toca.
  const q = resto(paso * 2) / 2;
  const vuela = brio > 1 && q > 0.36 ? (brio - 1) * 0.034 * Math.sin((Math.PI * (q - 0.36)) / 0.14) : 0;
  const sube = Math.max(...[cerca, lejos].flatMap((l) => [l.talon.y, l.punta.y])) + vuela;
  const baja = <T extends object>(l: T) => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, { x: v.x, y: v.y - sube }])) as T;
  const cuello = desde(hombros, MIDE.cuello, 180 - inclina * 1.4);
  return {
    cerca: baja(cerca),
    lejos: baja(lejos),
    ...baja({ cadera: O, cintura: desde(O, MIDE.tronco * 0.4, 180 - inclina), pecho: desde(O, MIDE.tronco * 0.76, 180 - inclina), hombros, cuello, cabeza: desde(cuello, MIDE.cabeza, 172 - inclina) }),
    inclina,
  };
}
