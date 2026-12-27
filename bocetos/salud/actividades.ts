/* Lo que se puede hacer para moverse, y cómo se ve el cuerpo haciéndolo. */
import { alcanza, apoya, arma, corre, cuerpo, entre, type Angulos, type Cuerpo } from './cuerpo';

export type Que = 'caminar' | 'correr' | 'bici' | 'bailar' | 'futbol' | 'gimnasio' | 'casa' | 'nadar' | 'otro';
/** Lo que no es el cuerpo: la bicicleta, el balón, el agua. En estaturas, con el piso en y = 0. */
export interface Cosas {
  redondos?: { x: number; y: number; r: number }[];
  lineas?: [x: number, y: number][][];
}
export interface Actividad {
  nombre: string;
  /** «Caminaste 40 minutos.» */
  hizo: string;
  /** Lo que avanza en un segundo, en estaturas. */
  avanza: number;
  fuerte?: boolean;
  /** El cuerpo a los `t` segundos. */
  en: (t: number) => Cuerpo;
  /** El momento en que mejor se ve quieto. */
  foto: number;
  cosas?: (t: number) => Cosas;
}

const vaiven = (t: number, dura: number) => (1 - Math.cos((2 * Math.PI * t) / dura)) / 2;

const QUIETO: Angulos = { inclina: 0, cerca: { muslo: 1, rodilla: 2, tobillo: 1, brazo: 3, codo: 9 }, lejos: { muslo: 1, rodilla: 2, tobillo: 1, brazo: -4, codo: 9 } };
export const quieto = () => apoya(arma(QUIETO));

const AGACHADO: Angulos = { inclina: 34, cabeza: 14, cerca: { muslo: 84, rodilla: 108, tobillo: 24, brazo: 86, codo: 5 }, lejos: { muslo: 78, rodilla: 103, tobillo: 25, brazo: 92, codo: 5 } };
const BAILA: [Angulos, Angulos] = [
  { inclina: -3, cabeza: 4, cerca: { muslo: 34, rodilla: 66, tobillo: -14, brazo: 152, codo: 34 }, lejos: { muslo: -7, rodilla: 6, tobillo: 3, brazo: -34, codo: 74 } },
  { inclina: 6, cabeza: -4, cerca: { muslo: -9, rodilla: 7, tobillo: 5, brazo: -30, codo: 84 }, lejos: { muslo: 38, rodilla: 70, tobillo: -14, brazo: 148, codo: 38 } },
];
const BARRA: [Angulos, Angulos] = [
  { inclina: 1, cerca: { muslo: 6, rodilla: 10, tobillo: 5, brazo: 40, codo: 122 }, lejos: { muslo: -8, rodilla: 6, tobillo: 13, brazo: 34, codo: 128 } },
  { inclina: -2, cerca: { muslo: 8, rodilla: 4, tobillo: -3, brazo: 172, codo: 6 }, lejos: { muslo: -10, rodilla: 3, tobillo: 13, brazo: 168, codo: 10 } },
];
const PATEA: Angulos = { inclina: -7, cabeza: 10, cerca: { muslo: 52, rodilla: 20, tobillo: -22, brazo: -42, codo: 34 }, lejos: { muslo: -10, rodilla: 13, tobillo: 22, brazo: 58, codo: 42 } };

/** La bicicleta: el eje de los pedales, lo que mide la biela y el piso, contando desde la cadera. */
const [EJE, BIELA, SUELO, LLANTA] = [{ x: 0.09, y: 0.385 }, 0.098, 0.565, 0.2];
const enBici = (t: number): Cuerpo => {
  const pierna = (vuelta: number) => {
    const a = 2 * Math.PI * vuelta;
    const { muslo, rodilla } = alcanza({ x: EJE.x - 0.035 + BIELA * Math.sin(a), y: EJE.y - 0.03 - BIELA * Math.cos(a) });
    return { muslo, rodilla, tobillo: rodilla - muslo - 12 + 10 * Math.cos(a) };
  };
  return corre(arma({ inclina: 40, cabeza: 14, cerca: { ...pierna(t * 1.1 + 0.2), brazo: 50, codo: 14 }, lejos: { ...pierna(t * 1.1 + 0.7), brazo: 55, codo: 12 } }), 0, -SUELO);
};
const bici = (t: number): Cosas => {
  const [atras, adelante] = [{ x: EJE.x - 0.25, y: SUELO - LLANTA }, { x: EJE.x + 0.4, y: SUELO - LLANTA }];
  const a = 2 * Math.PI * (t * 1.1 + 0.2);
  const pedal = (s: number): [number, number] => [EJE.x + s * BIELA * Math.sin(a), EJE.y - s * BIELA * Math.cos(a) - SUELO];
  const p = (x: number, y: number): [number, number] => [x, y - SUELO];
  return {
    redondos: [atras, adelante].map(({ x, y }) => ({ x, y: y - SUELO, r: LLANTA })).concat({ x: EJE.x, y: EJE.y - SUELO, r: 0.035 }),
    lineas: [
      [p(-0.07, 0.074), p(0.055, 0.068)], [p(0, 0.075), p(EJE.x, EJE.y), p(atras.x, atras.y), p(0.018, 0.14), p(0.4, 0.11), p(EJE.x, EJE.y)],
      ...[atras, adelante].flatMap(({ x, y }) => [0, 1, 2].map((k) => { const g = -t * 7 + (k * Math.PI) / 3; const [dx, dy] = [LLANTA * Math.cos(g), LLANTA * Math.sin(g)]; return [p(x - dx, y - dy), p(x + dx, y + dy)]; })),
      [p(0.46, -0.03), p(0.375, 0.0), p(0.4, 0.11), p(adelante.x, adelante.y)], [pedal(1), pedal(-1)],
    ],
  };
};

const ALTO_AGUA = -0.34;
const enAgua = (t: number): Cuerpo => {
  const brazo = (v: number) => { const g = 95 - 360 * (t * 0.55 + v); return { brazo: g, codo: 8 + 46 * Math.max(0, Math.sin(((g + 100) * Math.PI) / 180) * -1) }; };
  const pata = (s: number) => ({ muslo: -86 + 7 * s, rodilla: 9 - 5 * s, tobillo: -52 });
  const s = Math.sin(2 * Math.PI * t * 1.8);
  return corre(arma({ inclina: 86, cabeza: 78, cerca: { ...pata(s), ...brazo(0) }, lejos: { ...pata(-s), ...brazo(0.5) } }), 0, ALTO_AGUA);
};
const agua = (t: number): Cosas => ({ lineas: [0.035, 0.13].map((y, i) => Array.from({ length: 33 }, (_, k): [number, number] => { const x = -0.72 + k * 0.045; return [x, ALTO_AGUA + y + 0.011 * Math.sin(x * 17 + t * 5 + i * 2)]; }).slice(i * 5, 33 - i * 6)) });

export const ACTIVIDADES: Record<Que, Actividad> = {
  caminar: { nombre: 'Caminar', hizo: 'Caminaste', avanza: 0.8, en: (t) => cuerpo(t * 0.95, 1), foto: 0 },
  correr: { nombre: 'Trotar', hizo: 'Trotaste', avanza: 1.9, fuerte: true, en: (t) => cuerpo(t * 1.4, 2), foto: 0.43 / 1.4 },
  bici: { nombre: 'Bici', hizo: 'Montaste en bici', avanza: 2.2, en: enBici, foto: 0, cosas: bici },
  bailar: { nombre: 'Bailar', hizo: 'Bailaste', avanza: 0, en: (t) => apoya(arma(entre(...BAILA, vaiven(t, 1.1)))), foto: 0 },
  futbol: {
    nombre: 'Fútbol', hizo: 'Jugaste fútbol', avanza: 1.9, fuerte: true, foto: -1,
    en: (t) => (t < 0 ? apoya(arma(PATEA)) : cuerpo(t * 1.4, 1.9)),
    cosas: (t) => ({ redondos: [{ x: t < 0 ? 0.5 : 0.42 + 0.07 * Math.sin(t * 8.8), y: t < 0 ? -0.2 : -0.066, r: 0.066 }] }),
  },
  gimnasio: {
    nombre: 'Gimnasio', hizo: 'Fuiste al gimnasio', avanza: 0, en: (t) => apoya(arma(entre(...BARRA, vaiven(t, 2.2)))), foto: 1.1,
    cosas: (t) => { const { mano } = apoya(arma(entre(...BARRA, vaiven(t, 2.2)))).cerca; return { redondos: [0.098, 0.03].map((r) => ({ x: mano.x, y: mano.y + 0.012, r })) }; },
  },
  casa: { nombre: 'En casa', hizo: 'Hiciste ejercicio en casa', avanza: 0, en: (t) => { const c = apoya(arma(entre(QUIETO, AGACHADO, vaiven(t, 2)))); return corre(c, 0.02 - c.cerca.tobillo.x, 0); }, foto: 1 },
  nadar: { nombre: 'Nadar', hizo: 'Nadaste', avanza: 0.7, en: enAgua, foto: 0, cosas: agua },
  otro: { nombre: 'Otra cosa', hizo: 'Te moviste', avanza: 0.6, en: (t) => (t < 0 ? quieto() : cuerpo(t * 0.85, 0.8)), foto: -1 },
};
export const QUES = Object.keys(ACTIVIDADES) as Que[];

// ---------- Para medirme ----------

const SENTADO: Angulos = { inclina: -2, cabeza: 2, cerca: { muslo: 88, rodilla: 88, tobillo: 0, brazo: 36, codo: 166 }, lejos: { muslo: 83, rodilla: 80, tobillo: -3, brazo: 44, codo: 158 } };
const PARADO: Angulos = { inclina: 0, cabeza: 0, cerca: { muslo: 1, rodilla: 2, tobillo: 1, brazo: 36, codo: 166 }, lejos: { muslo: -1, rodilla: 1, tobillo: 2, brazo: 44, codo: 158 } };
/** Pararse de la silla: 0 es sentado y 1, de pie. Primero se inclina y después sube. */
export function silla(s: number): Cuerpo {
  const u = Math.min(1, Math.max(0, (s - 0.18) / 0.82));
  const a = entre(SENTADO, PARADO, u * u * (3 - 2 * u));
  const lado = (m: Angulos['cerca']) => { const rodilla = m.rodilla + 13 * Math.sin(Math.PI * Math.min(1, s * 1.05)); return { ...m, rodilla, tobillo: rodilla - m.muslo }; };
  const c = apoya(arma({ ...a, inclina: a.inclina + 34 * Math.sin(Math.PI * Math.min(1, s * 1.05)) ** 1.2, cabeza: a.cabeza! + 12 * Math.sin(Math.PI * s), cerca: lado(a.cerca), lejos: lado(a.lejos) }));
  return corre(c, 0.23 - c.cerca.tobillo.x, 0);
}
/** La silla, donde queda la cadera al sentarse. */
export const laSilla = (): Cosas => { const { cadera } = silla(0); const [x, y] = [cadera.x, cadera.y + 0.074]; return { lineas: [[[x - 0.13, y - 0.33], [x - 0.1, y], [x + 0.17, y]], [[x - 0.09, y], [x - 0.115, 0]], [[x + 0.15, y], [x + 0.165, 0]]] }; };

/** Sentado, con dos dedos en el cuello. */
export const conPulso = (): Cuerpo => { const c = apoya(arma({ ...SENTADO, cerca: { ...SENTADO.cerca, brazo: 64, codo: 157 }, lejos: { ...SENTADO.lejos, brazo: 22, codo: 66 } })); return corre(c, 0.23 - c.cerca.tobillo.x, 0); };

/** En plancha, sobre los antebrazos. `aire` es la respiración, de −1 a 1. */
export function plancha(aire = 0): Cuerpo {
  const s = 9.4 + aire * 0.35;
  const lado = (d: number) => ({ muslo: s - 90 + d * 0.4, rodilla: 0.5, tobillo: -4, brazo: -1 - d, codo: 91 + d });
  const c = arma({ inclina: 90 - s, cabeza: 94 - s, cerca: lado(0), lejos: lado(2) });
  return corre(c, -0.1, -Math.max(c.cerca.punta.y + 0.014, c.cerca.codo.y + 0.022));
}
/** De pie, con los brazos atrás para que se vea la cintura. */
export const conMetro = () => apoya(arma({ ...QUIETO, cerca: { ...QUIETO.cerca, brazo: -30, codo: 22 }, lejos: { ...QUIETO.lejos, brazo: -36, codo: 26 } }));
