/*
 * El cielo de Ánimo. Cada marca es un punto: cuánta agitación hay y qué tan bien se está. De ese punto salen el clima,
 * los colores de toda la escena, cuánto llueve y sopla, y el color de la lana con que se teje ese día.
 */

export interface Punto {
  /** 0 es calma y 1, agitación */
  viento: number;
  /** 0 es mal y 1, bien */
  altura: number;
}

export type Clima = 'despejado' | 'sol' | 'neblina' | 'nublado' | 'ventarron' | 'lluvia' | 'tormenta';

interface DatosClima extends Punto {
  nombre: string;
  dice: string;
  /** A la izquierda, lanas frías; a la derecha, cálidas. Entre peor el día, más oscuras: se entienden sin distinguir colores. */
  lana: string;
  /** Cielo: arriba, en la mitad y en el horizonte. Montañas: atrás, en la mitad y adelante. Nubes: su luz y su sombra. */
  dia: string;
  noche: string;
  /** De 0 a 1: sol, nubes, lluvia, viento, neblina y rayos */
  hay: readonly [number, number, number, number, number, number];
}

export const CLIMAS: Record<Clima, DatosClima> = {
  despejado: {
    viento: 0, altura: 1, nombre: 'Despejado', dice: 'Con calma', lana: '#8fd0e6', hay: [1, 0.15, 0, 0.06, 0, 0],
    dia: '#3aa6e2 #8dd4f3 #dcf5fb #9fcfe0 #6dbb98 #3f9a68 #ffffff #d2ecf7',
    noche: '#0b1636 #173362 #3b6a97 #264a70 #1b3f52 #102b35 #54759f #36547f',
  },
  sol: {
    viento: 1, altura: 1, nombre: 'Sol con viento', dice: 'Con energía', lana: '#f6bf3c', hay: [1, 0.25, 0, 0.8, 0, 0],
    dia: '#2796df #7fcdf3 #ffe9ad #a9cfc0 #8abf5f #4f9f3f #ffffff #ffeccb',
    noche: '#1b1d4f #80426f #f0935a #7c4763 #4d3653 #292541 #f3a772 #a85a70',
  },
  neblina: {
    viento: 0, altura: 0.5, nombre: 'Neblina', dice: 'Con cansancio', lana: '#7fae9f', hay: [0.3, 0.3, 0, 0.04, 1, 0],
    dia: '#a7bec3 #cbdada #f0f4f1 #cfdbda #aec4bf #86a89f #f7faf9 #d9e3e2',
    noche: '#19262d #2e4149 #5a7179 #465b62 #32484e #1f3338 #657c84 #445960',
  },
  nublado: {
    viento: 0.5, altura: 0.5, nombre: 'Nublado', dice: 'Ni bien ni mal', lana: '#b5b2aa', hay: [0.12, 0.8, 0, 0.3, 0.1, 0],
    dia: '#8da3b1 #b5c4cd #e1e8ea #a9b9bf #84a199 #5e8574 #f1f4f6 #c3ced5',
    noche: '#161f2b #293643 #4a5a67 #384752 #283943 #19272f #5d6d79 #3c4a56',
  },
  ventarron: {
    viento: 1, altura: 0.5, nombre: 'Ventarrón', dice: 'Con afán o nervios', lana: '#dd7d46', hay: [0.4, 0.45, 0, 1, 0, 0],
    dia: '#8aa0b4 #e0b183 #fbe0b4 #cfae8f #a9925f #7d7d45 #fdeedd #e2bd98',
    noche: '#1e1e35 #5f3d42 #b27145 #604847 #43353a #28232c #b07f63 #70504f',
  },
  lluvia: {
    viento: 0, altura: 0, nombre: 'Lluvia', dice: 'Con tristeza', lana: '#355f98', hay: [0, 0.9, 0.75, 0.1, 0.25, 0],
    dia: '#44698f #7c9fb9 #bfd2dc #8aa6b6 #58828d #396669 #d3dee6 #93aabb',
    noche: '#0c1b2d #1d3955 #3b5f7b #2b4a62 #1d384a #112531 #4f6a82 #304a60',
  },
  tormenta: {
    viento: 1, altura: 0, nombre: 'Tormenta', dice: 'Con rabia o estrés', lana: '#7a3b69', hay: [0, 1, 1, 0.95, 0, 1],
    dia: '#292340 #53466f #93829f #6d6284 #494668 #2d3150 #6a5f86 #433a60',
    noche: '#0e0b1e #271e41 #503f6b #362b52 #241f3b #151327 #4c3f6b #2e2547',
  },
};
export const CLIMAS_IDS = Object.keys(CLIMAS) as Clima[];
/** Lana sin teñir: un día sin marcar. */
export const CRUDA = '#efe4cf';

// ---------- Mezclar ----------

type Lab = readonly [number, number, number];

/** En OKLab, a mitad de camino entre dos colores hay un color, no un gris sucio. */
function lab(hex: string): Lab {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
const css = ([l, a, b]: Lab) => `oklab(${l.toFixed(3)} ${a.toFixed(3)} ${b.toFixed(3)})`;

const aLab = (cual: 'dia' | 'noche') => CLIMAS_IDS.map((c) => CLIMAS[c][cual].split(' ').map(lab));
const COLORES = { dia: aLab('dia'), noche: aLab('noche') };
const LANAS = CLIMAS_IDS.map((c) => lab(CLIMAS[c].lana));

/** Cuánto pesa cada clima en un punto. Entre más fuerza, más se parece al que está más cerca. */
function pesos({ viento, altura }: Punto, fuerza: number) {
  const w = CLIMAS_IDS.map((c) => 1 / (Math.hypot(viento - CLIMAS[c].viento, altura - CLIMAS[c].altura) ** fuerza + 1e-5));
  const total = w.reduce((a, b) => a + b);
  return w.map((x) => x / total);
}
const sumar = (w: readonly number[], de: (i: number) => number) => w.reduce((s, x, i) => s + x * de(i), 0);
const mezcla = (w: readonly number[], de: (i: number) => Lab): Lab => [0, 1, 2].map((k) => sumar(w, (i) => de(i)[k])) as unknown as Lab;

export function climaDe(p: Punto): Clima {
  const w = pesos(p, 2);
  return CLIMAS_IDS[w.indexOf(Math.max(...w))];
}

export const lanaDe = (p: Punto) => {
  const w = pesos(p, 5);
  return css(mezcla(w, (i) => LANAS[i]));
};

/** Lo que la escena necesita, como variables de CSS. */
export function escena(p: Punto, noche: boolean): Record<string, string> {
  const w = pesos(p, 3);
  const de = COLORES[noche ? 'noche' : 'dia'];
  const c = de[0].map((_, k) => mezcla(w, (i) => de[i][k]));
  const [sol, nubes, lluvia, sopla, niebla, rayo] = [0, 1, 2, 3, 4, 5].map((k) => sumar(w, (i) => CLIMAS[CLIMAS_IDS[i]].hay[k]));
  /** Lo que queda detrás del título: el cielo, o las nubes que lo tapan */
  const detras = nubes > 0.6 ? c[6][0] : c[0][0];
  return {
    ...Object.fromEntries(c.map((x, i) => [`--c${i + 1}`, css(x)])),
    '--sol': (noche ? Math.max(0, sol * p.viento * 1.6 - 0.6) : sol).toFixed(3),
    '--luna': (noche ? Math.max(0, sol * (1 - p.viento) * 1.3 - 0.3) : 0).toFixed(3),
    '--estrellas': (noche ? Math.max(0, 1 - nubes * 1.15 - niebla * 0.7) : 0).toFixed(3),
    '--nubes': nubes.toFixed(3),
    '--lluvia': Math.max(0, lluvia * 1.15 - 0.15).toFixed(3),
    '--sopla': sopla.toFixed(3),
    '--rafagas': Math.max(0, sopla * 1.5 - 0.5).toFixed(3),
    '--niebla': Math.max(0, niebla * 1.25 - 0.25).toFixed(3),
    '--rayo': rayo > 0.55 ? '1' : '0',
    '--viento': p.viento.toFixed(3),
    '--altura': p.altura.toFixed(3),
    '--tinta': detras > 0.6 ? '#0c2733' : '#ffffff',
    '--lana': lanaDe(p),
  };
}
