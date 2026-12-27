/* El cuerpo con volumen, dibujado solo con líneas que bajan de la coronilla al tobillo. Cada parte es un eje que se dobla
   suave, con lo que mide por delante y por detrás. */
import { MIDE, type Cuerpo, type Lado, type Punto } from './cuerpo';

/** Lo que mide un miembro a lo largo de su eje: por delante y por detrás. */
type Perfil = readonly (readonly [en: number, delante: number, detras: number])[];

/** Coronilla, base del cráneo, hombros, cadera, rodilla y tobillo: una sola línea que baja. */
const ENTERO: Perfil = [
  [0, 0.012, 0.012], [0.1, 0.034, 0.036], [0.3, 0.047, 0.055], [0.55, 0.049, 0.057], [0.8, 0.045, 0.043], [1, 0.03, 0.031],
  [1.35, 0.025, 0.029], [1.75, 0.031, 0.043], [2, 0.047, 0.053], [2.22, 0.061, 0.058], [2.42, 0.057, 0.051], [2.62, 0.05, 0.045], [2.82, 0.051, 0.06], [3, 0.05, 0.071],
  [3.22, 0.054, 0.063], [3.5, 0.05, 0.047], [3.8, 0.037, 0.032], [4, 0.032, 0.026], [4.14, 0.026, 0.031], [4.32, 0.022, 0.043], [4.55, 0.02, 0.033], [4.8, 0.016, 0.018], [5, 0.016, 0.017],
];
const PIERNA: Perfil = ENTERO.filter(([t]) => t >= 3).map(([t, d, a]) => [t - 3, d, a] as const);
const BRAZO: Perfil = [[-0.14, 0.004, 0.004], [-0.04, 0.026, 0.026], [0.12, 0.034, 0.032], [0.35, 0.031, 0.028], [0.7, 0.024, 0.023], [1, 0.02, 0.021], [1.25, 0.023, 0.021], [1.7, 0.015, 0.014], [2, 0.012, 0.012], [2.5, 0.015, 0.013], [3, 0.005, 0.005]];

/** La cara: solo en la línea de adelante, cuánto se sale de la cabeza. */
const CARA: readonly (readonly [en: number, sale: number])[] = [[0, 0], [0.42, 0], [0.5, -0.004], [0.6, 0.011], [0.66, 0.002], [0.74, 0.005], [0.8, 0.001], [0.88, 0.007], [0.97, 0], [5, 0]];
const cara = (t: number) => {
  const i = Math.max(1, CARA.findIndex(([x]) => x >= t));
  const [[x0, a], [x1, b]] = [CARA[i - 1], CARA[i]];
  return a + ((b - a) * (t - x0)) / (x1 - x0);
};

const ancho = (perfil: Perfil, t: number, de: 1 | 2) => {
  const i = Math.max(1, perfil.findIndex(([x]) => x >= t - 1e-9));
  const [a, b] = [perfil[i - 1], perfil[i]];
  const u = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
  return a[de] + (b[de] - a[de]) * (u * u * (3 - 2 * u));
};

/** Un punto del eje que pasa por `ps`, redondeando cada articulación lo que diga `redondos`. */
function enEje(ps: Punto[], t: number, redondos: number[]): Punto {
  const n = ps.length - 1;
  const j = Math.round(t);
  const tramo = (i: number, u: number): Punto => ({ x: ps[i].x + (ps[i + 1].x - ps[i].x) * u, y: ps[i].y + (ps[i + 1].y - ps[i].y) * u });
  const r = redondos[j] ?? 0.17;
  if (j > 0 && j < n && Math.abs(t - j) < r) {
    const [a, b, c] = [tramo(j - 1, 1 - r), ps[j], tramo(j, r)];
    const u = (t - j + r) / (2 * r);
    return { x: (1 - u) ** 2 * a.x + 2 * u * (1 - u) * b.x + u * u * c.x, y: (1 - u) ** 2 * a.y + 2 * u * (1 - u) * b.y + u * u * c.y };
  }
  const i = Math.min(n - 1, Math.max(0, Math.floor(t)));
  return tramo(i, t - i);
}

/** Las líneas de un miembro, de atrás hacia adelante. La primera y la última son su borde. */
function lineas(ps: Punto[], perfil: Perfil, puntos: number, cuantas: number, redondos: number[] = [], conCara = false): Punto[][] {
  const [de, a] = [perfil[0][0], perfil.at(-1)![0]];
  const salen: Punto[][] = Array.from({ length: cuantas }, () => []);
  for (let k = 0; k <= puntos; k++) {
    const t = de + (k / puntos) * (a - de);
    const [p, antes, despues] = [enEje(ps, t, redondos), enEje(ps, t - 0.012, redondos), enEje(ps, t + 0.012, redondos)];
    const l = Math.hypot(despues.x - antes.x, despues.y - antes.y) || 1;
    const [nx, ny] = [(despues.y - antes.y) / l, -(despues.x - antes.x) / l];
    const [f, d] = [ancho(perfil, t, 1), ancho(perfil, t, 2)];
    salen.forEach((linea, i) => {
      const s = -d + (i / (cuantas - 1)) * (f + d) + (conCara && i === cuantas - 1 ? cara(t) : 0);
      linea.push({ x: p.x + nx * s, y: p.y + ny * s });
    });
  }
  return salen;
}

function pie({ tobillo: a, talon: h, punta: p }: Lado): Punto[] {
  const e = (q: number, alto: number): Punto => ({ x: h.x + (p.x - h.x) * q + (p.y - h.y) * alto, y: h.y + (p.y - h.y) * q - (p.x - h.x) * alto });
  const [dx, dy] = [(p.x - h.x) * 0.11, (p.y - h.y) * 0.11];
  return [{ x: a.x - dx, y: a.y - dy }, e(0.02, 0.13), e(0.03, 0.01), e(0.2, 0), e(0.6, 0.015), e(0.95, 0.01), e(1.03, 0.07), e(0.9, 0.15), e(0.66, 0.21), { x: a.x + dx * 1.15, y: a.y + dy * 1.15 }];
}

export interface Parte {
  lineas: Punto[][];
  pie?: Punto[];
}
export interface Figura {
  /** El brazo y la pierna de allá, el cuerpo con la pierna de acá, y el brazo de acá. */
  lejos: Parte[];
  cuerpo: Parte;
  brazo: Parte;
  corazon: Punto;
  /** Atrás y adelante, a la altura del metro. */
  cintura: [Punto, Punto];
  /** Lo que deja a su paso: el eje del cuerpo con la pierna y el pie, y el del brazo. */
  estela: Punto[][];
}

export function figura(c: Cuerpo, cuantas = 6): Figura {
  const alza = ({ x, y }: Punto, cuanto: number): Punto => ({ x: x + Math.sin((c.cabeza * Math.PI) / 180) * cuanto, y: y - Math.cos((c.cabeza * Math.PI) / 180) * cuanto });
  const eje = [alza(c.cuello, 0.146), alza(c.cuello, 0.014), c.hombros, c.cadera, c.cerca.rodilla, c.cerca.tobillo];
  const redondos = [0, 0.4, 0.3, 0.32, 0.17];
  const brazo = (l: Lado): Parte => ({ lineas: lineas([l.hombro, l.codo, l.muneca, l.mano], BRAZO, 18, cuantas - 1) });
  const [tx, ty] = [(c.hombros.x - c.cadera.x) / MIDE.tronco, (c.hombros.y - c.cadera.y) / MIDE.tronco];
  const cuerpo: Parte = { lineas: lineas(eje, ENTERO, 50, cuantas, redondos, true), pie: pie(c.cerca) };
  return {
    lejos: [brazo(c.lejos), { lineas: lineas([c.lejos.cadera, c.lejos.rodilla, c.lejos.tobillo], PIERNA, 20, cuantas), pie: pie(c.lejos) }],
    cuerpo,
    brazo: brazo(c.cerca),
    // A tres cuartos del tronco, un poco hacia el pecho.
    corazon: { x: c.cadera.x + tx * 0.213 - ty * 0.022, y: c.cadera.y + ty * 0.213 + tx * 0.022 },
    // La cintura, donde va el metro: justo encima del hueso de la cadera.
    cintura: [27, 27].map((k, i) => cuerpo.lineas.at(-i)![k]) as [Punto, Punto],
    estela: [
      [...Array.from({ length: 23 }, (_, k) => enEje(eje, 0.5 + (k / 22) * 4.5, redondos)), c.cerca.punta],
      [c.cerca.hombro, c.cerca.codo, c.cerca.mano],
    ],
  };
}

const n = (x: number) => x.toFixed(1);
/** Una curva suave que pasa por los puntos, lista para el atributo `d`. */
export function curva(ps: Punto[], alto: number, x0 = 0, y0 = 0, cierra = false): string {
  const q = ps.length;
  const en = (i: number) => (cierra ? ps[(i + q) % q] : ps[Math.min(q - 1, Math.max(0, i))]);
  const p = (x: number, y: number) => `${n(x0 + x * alto)} ${n(y0 + y * alto)}`;
  let d = `M${p(ps[0].x, ps[0].y)}`;
  for (let i = 0; i < (cierra ? q : q - 1); i++) {
    const [a, b, c, e] = [en(i - 1), en(i), en(i + 1), en(i + 2)];
    d += `C${p(b.x + (c.x - a.x) / 6, b.y + (c.y - a.y) / 6)} ${p(c.x - (e.x - b.x) / 6, c.y - (e.y - b.y) / 6)} ${p(c.x, c.y)}`;
  }
  return cierra ? `${d}Z` : d;
}
/** El borde de una parte, para taparle lo que queda detrás. */
export const borde = ({ lineas: ls }: Parte) => [...ls.at(-1)!, ...ls[0].toReversed()];
