/* Todo inventado: cinco semanas de noches, y lo que se movió y se midió. El día del boceto es el jueves 14 de enero de 2027. */
import { diaSemana, sumarDias } from '../../src/base/fechas';
import { NADA as SIN_NADA, type DatosSalud, type Que } from '../../src/modulos/salud/tipos';
import type { Noche } from './cuentas';
import type { Amanecio } from './noche';

export const HOY = '2027-01-14';
export const META = 420;
/** A qué hora se levanta entre semana */
export const LEVANTA = 360;
const hace = (d: number) => sumarDias(HOY, -d);

const MOVIO: [number, Que, number][] = [
  [39, 'caminar', 20], [32, 'caminar', 25], [28, 'caminar', 35], [25, 'caminar', 30], [23, 'bailar', 35], [21, 'caminar', 30], [19, 'caminar', 30],
  [17, 'correr', 25], [15, 'caminar', 40], [13, 'bici', 45], [12, 'caminar', 40], [10, 'correr', 30], [8, 'futbol', 60], [5, 'caminar', 40], [4, 'correr', 30], [3, 'caminar', 35], [1, 'bailar', 45], [0, 'caminar', 25],
];
const MIDIO: [number, number, number, number, number][] = [[91, 82, 12, 20, 91], [61, 80, 13, 28, 90], [31, 78, 14, 35, 88], [0, 72, 17, 48, 88]];
export const SALUD: DatosSalud = {
  ...SIN_NADA,
  movs: MOVIO.map(([d, que, min]) => ({ id: `m${d}`, fecha: hace(d), que, min, como: que === 'correr' || que === 'futbol' ? 'fuerte' : 'medio' })),
  tomas: MIDIO.map(([d, pulso, silla, plancha, cintura]) => ({ id: hace(d), fecha: hace(d), pulso, silla, plancha, cintura })),
};

/** La última semana, de anoche hacia atrás. */
const SEMANA: [number, number, Amanecio][] = [[-75, 370, 'descansado'], [-65, 365, 'normal'], [-10, 360, 'cansado'], [-70, 365, 'descansado'], [10, 485, 'normal'], [-20, 440, 'normal'], [5, 360, 'cansado']];
/** Un número que parece al azar, pero siempre es el mismo. */
const azar = (n: number) => { const x = Math.sin(n * 91.7 + 4.1) * 1e4; return x - Math.floor(x); };
const antes = (d: number): Noche => {
  const fecha = hace(d);
  const finde = diaSemana(fecha) >= 5;
  const seMovio = MOVIO.some(([m]) => m === d + 1);
  // Hace un mes se acostaba más tarde, y las noches después de moverse, un poco antes.
  const dormi = Math.round(((finde ? 5 : -48) + d * 1.5 + azar(d) * 60 - 24 - (seMovio ? 34 : 0)) / 5) * 5;
  const desperto = Math.round(((finde ? 455 : 362) + azar(d + 50) * 24 - 10) / 5) * 5;
  const horas = desperto - dormi;
  const x = azar(d + 99);
  return { fecha, dormi, desperto, amanecio: dormi < -55 ? (x < 0.86 ? 'descansado' : 'normal') : horas < 390 ? (x < 0.8 ? 'cansado' : 'normal') : x < 0.25 ? 'descansado' : 'normal' };
};
/** De la más vieja a la más nueva. */
export const NOCHES: Noche[] = Array.from({ length: 42 }, (_, d): Noche => (d < 7 ? { fecha: hace(d), dormi: SEMANA[d][0], desperto: SEMANA[d][1], amanecio: SEMANA[d][2] } : antes(d))).reverse();
