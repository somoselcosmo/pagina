/* La noche, dibujada: el cuerpo acostado, la cobija de líneas que llega hasta donde se despertó, y el cuerpo que se levanta. Todo en estaturas, con la cama en y = 0. */
import { apoya, arma, corre, entre, MIDE, type Angulos, type Cuerpo, type Miembros, type Punto } from '../cuerpo';
import { curva, figura } from '../figura';
import type { Amanecio } from '../tipos';

const ACOSTADO: Angulos = { inclina: -90, cabeza: -74, cerca: { muslo: 93, rodilla: 8, tobillo: -24, brazo: 84, codo: 34 }, lejos: { muslo: 91, rodilla: 4, tobillo: -20, brazo: 82, codo: 46 } };
/** Cómo se para al levantarse: descansado se estira, y cansado va encorvado. */
const DE_PIE: Record<Amanecio, Angulos> = {
  descansado: { inclina: -7, cabeza: -17, cerca: { muslo: -4, rodilla: 1, tobillo: 4, brazo: 152, codo: 9 }, lejos: { muslo: 5, rodilla: 3, tobillo: -2, brazo: 197, codo: 9 } },
  normal: { inclina: 0, cerca: { muslo: 1, rodilla: 2, tobillo: 1, brazo: 3, codo: 9 }, lejos: { muslo: 1, rodilla: 2, tobillo: 1, brazo: -4, codo: 9 } },
  cansado: { inclina: 15, cabeza: 48, cerca: { muslo: 9, rodilla: 16, tobillo: 7, brazo: 5, codo: 12 }, lejos: { muslo: 4, rodilla: 12, tobillo: 8, brazo: 0, codo: 12 } },
};

/** De 0 a 1, despacio al empezar y al terminar. */
export const suave = (u: number) => {
  const t = Math.min(1, Math.max(0, u));
  return t * t * (3 - 2 * t);
};

/** Acostado, con la coronilla en x = 0 y la espalda en la cama. `aire` es la respiración, de 0 a 1. */
export function acostado(aire = 0): Cuerpo {
  const c = arma({ ...ACOSTADO, cerca: { ...ACOSTADO.cerca, codo: ACOSTADO.cerca.codo + aire * 4 } });
  const xs = figura(c, 2)
    .cuerpo.lineas.flat()
    .map((p) => p.x);
  return corre(c, -Math.min(...xs), -0.073);
}
export const largoAcostado = (() => {
  const f = figura(acostado(), 2);
  return Math.max(...f.cuerpo.pie!.map((p) => p.x));
})();

/** Lo alta que es la cama: sentado en el borde, los pies llegan justo al piso. */
export const CAMA = 0.21;
/** De la cadera a la cama, acostado o sentado. */
const COJIN = 0.073;
/** Los momentos de levantarse, y dónde va la cadera contando desde el borde de la cama. Ya de pie, mandan los pies. */
type Momento = [en: number, cadera: number, a: Angulos];
const [SENTADO, ESTIRA] = [0.54, 0.8];
const EN_EL_BORDE: Angulos = { inclina: 7, cabeza: 14, cerca: { muslo: 90, rodilla: 90, tobillo: 0, brazo: 8, codo: 34 }, lejos: { muslo: 86, rodilla: 82, tobillo: -4, brazo: -4, codo: 34 } };
const MOMENTOS: Momento[] = [
  [0, -0.56, ACOSTADO],
  // Se apoya en los codos, sube el pecho y estira los brazos.
  [0.09, -0.56, { inclina: -72, cabeza: -44, cerca: { muslo: 94, rodilla: 10, tobillo: -22, brazo: 24, codo: 60 }, lejos: { muslo: 92, rodilla: 5, tobillo: -20, brazo: 20, codo: 66 } }],
  [0.17, -0.55, { inclina: -52, cabeza: -22, cerca: { muslo: 98, rodilla: 20, tobillo: -18, brazo: 5, codo: 62 }, lejos: { muslo: 94, rodilla: 10, tobillo: -18, brazo: 1, codo: 68 } }],
  [0.26, -0.52, { inclina: -26, cabeza: -4, cerca: { muslo: 107, rodilla: 42, tobillo: -20, brazo: -42, codo: 66 }, lejos: { muslo: 102, rodilla: 30, tobillo: -20, brazo: -48, codo: 70 } }],
  // Queda sentado, con las rodillas recogidas.
  [0.35, -0.44, { inclina: 4, cabeza: 16, cerca: { muslo: 121, rodilla: 72, tobillo: -22, brazo: -30, codo: 42 }, lejos: { muslo: 112, rodilla: 52, tobillo: -22, brazo: -36, codo: 46 } }],
  // Baja los pies al piso.
  [SENTADO, -0.13, EN_EL_BORDE],
  // Se echa hacia adelante, y con eso se para.
  [0.655, 0, { inclina: 38, cabeza: 26, cerca: { muslo: 74, rodilla: 92, tobillo: 18, brazo: 16, codo: 30 }, lejos: { muslo: 70, rodilla: 88, tobillo: 18, brazo: 8, codo: 30 } }],
  [ESTIRA, 0, { inclina: 5, cabeza: 8, cerca: { muslo: 9, rodilla: 15, tobillo: 6, brazo: 8, codo: 14 }, lejos: { muslo: 6, rodilla: 13, tobillo: 7, brazo: 0, codo: 14 } }],
];
/** Sube las manos cerca de la cara, con los codos doblados. */
const ESTIRANDOSE: Momento = [0.9, 0, { inclina: 0, cabeza: -4, cerca: { muslo: 2, rodilla: 6, tobillo: 5, brazo: 34, codo: 136 }, lejos: { muslo: 6, rodilla: 6, tobillo: 1, brazo: 46, codo: 136 } }];
const enLista = ({ inclina, cabeza = inclina * 1.2, cerca, lejos }: Angulos) => [inclina, cabeza, ...[cerca, lejos].flatMap((m) => [m.muslo, m.rodilla, m.tobillo, m.brazo, m.codo])];
const deLista = ([inclina, cabeza, ...n]: number[]): Angulos => {
  const m = (i: number) => ({ muslo: n[i], rodilla: n[i + 1], tobillo: n[i + 2], brazo: n[i + 3], codo: n[i + 4] });
  return { inclina, cabeza, cerca: m(0), lejos: m(5) };
};
/** Pasa por todos los puntos sin frenar en cada uno ni pasarse de ellos. */
function seguido(xs: number[], ys: number[], x: number): number {
  const i = Math.max(0, Math.min(xs.length - 2, xs.findLastIndex((v) => v <= x)));
  const m = (j: number) => (ys[j + 1] - ys[j]) / (xs[j + 1] - xs[j]);
  const pasa = (j: number) => (j < 1 || j > xs.length - 2 || m(j - 1) * m(j) <= 0 ? 0 : (2 * m(j - 1) * m(j)) / (m(j - 1) + m(j)));
  const h = xs[i + 1] - xs[i];
  const u = Math.min(1, Math.max(0, (x - xs[i]) / h));
  return (2 * u ** 3 - 3 * u ** 2 + 1) * ys[i] + (u ** 3 - 2 * u ** 2 + u) * h * pasa(i) + (3 * u ** 2 - 2 * u ** 3) * ys[i + 1] + (u ** 3 - u ** 2) * h * pasa(i + 1);
}
const PIES = -0.13 + arma(EN_EL_BORDE).cerca.tobillo.x;
const pasos = (como: Amanecio) => {
  const alFinal = DE_PIE[como];
  // Cansado, no alcanza a enderezarse.
  const l: Momento[] = [...MOMENTOS.map((m): Momento => (m[0] === ESTIRA && como === 'cansado' ? [ESTIRA, 0, entre(m[2], alFinal, 0.7)] : m)), ...(como === 'descansado' ? [ESTIRANDOSE] : []), [1, 0, alFinal]];
  const xs = l.map(([en]) => en);
  const angulos = l.map(([, , a]) => enLista(a));
  const deCada = angulos[0].map((_, k) => angulos.map((a) => a[k]));
  return { xs, cadera: l.map(([, x]) => x), deCada };
};
const PASOS = { descansado: pasos('descansado'), normal: pasos('normal'), cansado: pasos('cansado') };

/** El brazo se apoya en la cama en vez de atravesarla. `alto` es lo que hay del hombro a la cama. */
function apoyado(m: Miembros, alto: number): Miembros {
  const tope = (largo: number, h: number) => (Math.acos(Math.min(1, Math.max(0, h) / largo)) * 180) / Math.PI;
  const abre = tope(MIDE.brazo, alto - 0.022);
  const brazo = Math.abs(m.brazo) < abre ? abre * (m.brazo < 0 ? -1 : 1) : m.brazo;
  const queda = tope(MIDE.antebrazo + MIDE.mano, alto - 0.014 - MIDE.brazo * Math.cos((brazo * Math.PI) / 180));
  const sigue = m.brazo + m.codo;
  return { ...m, brazo, codo: (Math.abs(sigue) < queda ? queda : sigue) - brazo };
}

/** Levantándose: 0 es acostado y 1, de pie. El piso está en y = 0, la cama en y = -CAMA y su borde en x = 0. */
export function levanta(u: number, como: Amanecio): Cuerpo {
  const { xs, cadera, deCada } = PASOS[como];
  const a = deLista(deCada.map((ys) => seguido(xs, ys, u)));
  const c = arma(a);
  if (u < SENTADO) {
    // Acostado y al sentarse, los brazos van sobre la cama. Ya casi en el borde pasan a las piernas.
    const alto = COJIN - c.hombros.y;
    const enLaCama = u ? arma({ ...a, cerca: apoyado(a.cerca, alto), lejos: apoyado(a.lejos, alto) }) : c;
    return corre(enLaCama, seguido(xs, cadera, u), -CAMA - COJIN);
  }
  const parado = apoya(c);
  return corre(parado, PIES - parado.cerca.tobillo.x, 0);
}
/** Ya de pie, con los pies en x = 0. */
export const dePie = (como: Amanecio): Cuerpo => {
  const c = levanta(1, como);
  return corre(c, -c.cerca.talon.x - 0.05, 0);
};
/** Dónde queda el borde si el cuerpo está acostado con la coronilla en x = 0. */
export const BORDE = acostado().cadera.x - MOMENTOS[0][1];
/** El colchón, con las puntas redondas, y las patas. Va de un poco antes de la almohada a `hasta`, en pixeles. */
export function laCama(alto: number, x: number, y: number, hasta: number): string {
  const [de, grueso, r] = [Math.max(3, x - 0.07 * alto), 0.08 * alto, 0.03 * alto];
  const punta = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx * r} ${dy * r}`;
  const pata = (px: number) => `M${px} ${y + grueso}V${y + CAMA * alto}`;
  return `M${de + r} ${y}H${hasta - r}${punta(1, 1)}V${y + grueso - r}${punta(-1, 1)}H${de + r}${punta(-1, -1)}V${y + r}${punta(1, -1)}${pata(de + 0.06 * alto)}${pata(hasta - 0.06 * alto)}`;
}

/** Lo alto que va el cuerpo acostado, de la coronilla a los pies: por ahí pasa la cobija. */
const encima = (() => {
  const f = figura(acostado(), 6);
  const puntos = [f.cuerpo, ...f.lejos].flatMap((p) => [...p.lineas.flat(), ...(p.pie ?? [])]).filter((p) => p.x > 0.2);
  const N = 60;
  const crudo = Array.from({ length: N + 1 }, (_, i) => {
    const x = (i / N) * largoAcostado;
    return Math.max(0.03, ...puntos.filter((p) => Math.abs(p.x - x) < 0.02).map((p) => -p.y));
  });
  return (x: number) => {
    const k = Math.min(N, Math.max(0, (x / largoAcostado) * N));
    const cerca = crudo.slice(Math.max(0, Math.round(k) - 2), Math.round(k) + 3);
    return cerca.reduce((a, b) => a + b, 0) / cerca.length;
  };
})();

export interface Cobija {
  /** De abajo hacia arriba */
  lineas: Punto[][];
  doblez: Punto[];
  /** Lo que tapa */
  borde: Punto[];
}
interface ComoVa {
  /** Desde dónde tapa, contando desde la coronilla */
  desde?: number;
  /** Hasta dónde llega: lo que duró la noche */
  hasta: number;
  cuantas?: number;
  /** Se levanta en la punta, donde salió el cuerpo */
  abierta?: boolean;
  /** Tendida: todavía no hay nadie */
  tendida?: boolean;
}
/** La cobija: sigue el cuerpo, baja después de los pies y sigue tranquila hasta donde terminó la noche. */
export function cobija({ desde = 0.31, hasta, cuantas = 6, abierta, tendida }: ComoVa): Cobija {
  const PASO = 0.03;
  const pies = largoAcostado;
  const alto = (x: number) => {
    if (tendida) return 0.062;
    const cuerpo = x < pies ? encima(x) + 0.014 : 0;
    const despues = 0.062 + (encima(pies - 0.02) + 0.014 - 0.062) * Math.exp(-Math.max(0, x - pies + 0.02) / 0.1);
    const punta = abierta ? 0.09 * suave((x - hasta + 0.3) / 0.3) : 0;
    return Math.max(cuerpo, x > pies - 0.02 ? despues : 0) + punta;
  };
  const lineas = Array.from({ length: cuantas }, (_, j): Punto[] => {
    const q = j / (cuantas - 1);
    const salen: Punto[] = [];
    for (let x = desde; ; x += PASO) {
      const y = Math.min(x, hasta);
      const lejos = suave((y - pies + 0.1) / 0.5);
      const ola = lejos * 0.011 * Math.sin(y * 6.2 + j * 0.75) * (0.35 + 0.65 * q);
      salen.push({ x: y, y: -(alto(y) * (0.06 + 0.94 * q)) - ola });
      if (x >= hasta) break;
    }
    return salen;
  });
  const h = alto(desde);
  // El doblez de arriba: baja redondo hasta la cama.
  const doblez: Punto[] = [0, 0.25, 0.5, 0.75, 1].map((q) => ({ x: desde - 0.034 * Math.sin(Math.PI * Math.min(1, q * 1.05)) ** 0.7, y: -h * (1 - q) }));
  return { lineas, doblez, borde: [...lineas.at(-1)!, ...lineas[0].toReversed(), ...doblez.toReversed()] };
}
/** El camino del corazón: tranquilo por la noche, y después el del cuerpo que se levanta en `hasta`. */
export function delCorazon(hasta: number, como: Amanecio): Punto[] {
  const de = figura(acostado(), 2).corazon;
  const sube = Array.from({ length: SUBE + 1 }, (_, k): Punto => {
    const { x, y } = figura(levanta(k / SUBE, como), 2).corazon;
    return { x: hasta + x, y: y + CAMA };
  });
  const salen: Punto[] = [];
  for (let x = de.x; x < sube[0].x - 0.05; x += 0.07) salen.push({ x, y: de.y });
  return [...salen, ...sube.filter((p) => p.x > de.x)];
}
/** Los puntos del corazón mientras se levanta. */
export const SUBE = 24;
/** La almohada: levanta un poco la cabeza. */
export const ALMOHADA: Punto[] = [
  { x: 0.2, y: -0.002 },
  { x: 0.185, y: -0.03 },
  { x: 0.1, y: -0.05 },
  { x: 0, y: -0.052 },
  { x: -0.055, y: -0.03 },
  { x: -0.05, y: -0.002 },
];
export const linea = (ps: Punto[], alto: number, x: number, y: number) => curva(ps, alto, x, y);
