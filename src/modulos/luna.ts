/* La luna de cada día, calculada en el celular (Jean Meeus, «Astronomical Algorithms», capítulo 48). */

const DIA_MS = 86_400_000;
const sen = (grados: number) => Math.sin((grados * Math.PI) / 180);

/** Cuánto lleva desde la última luna nueva, en grados: 90 es cuarto creciente y 180, llena. */
function vuelta(ms: number): number {
  const t = (ms / DIA_MS + 2440587.5 - 2451545) / 36525;
  const [d, m, n] = [297.8501921 + 445267.1114034 * t, 357.5291092 + 35999.0502909 * t, 134.9633964 + 477198.8675055 * t];
  const x = d + 6.289 * sen(n) - 2.1 * sen(m) + 1.274 * sen(2 * d - n) + 0.658 * sen(2 * d) + 0.214 * sen(2 * n) + 0.11 * sen(d);
  return ((x % 360) + 360) % 360;
}

export interface FaseLuna {
  /** Qué parte se ve alumbrada, de 0 a 1 */
  luz: number;
  crece: boolean;
  nombre: string;
}

const FASES = [[0, 'Luna nueva'], [90, 'Cuarto creciente'], [180, 'Luna llena'], [270, 'Cuarto menguante']] as const;

/** Cómo se ve esa noche en Colombia. El día en que llega a una fase lleva su nombre. */
export function luna(fecha: string): FaseLuna {
  const medianoche = Date.parse(`${fecha}T00:00:00-05:00`);
  const [empieza, termina, deNoche] = [vuelta(medianoche), vuelta(medianoche + DIA_MS), vuelta(medianoche + DIA_MS * 0.8)];
  const fase = FASES.find(([g]) => (g ? empieza <= g && termina > g : termina < empieza));
  return { luz: (1 - Math.cos((deNoche * Math.PI) / 180)) / 2, crece: deNoche < 180, nombre: fase?.[1] ?? (deNoche < 180 ? 'Creciente' : 'Menguante') };
}
