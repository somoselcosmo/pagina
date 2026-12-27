/* Las cuentas de Salud: las semanas, qué cambió entre dos medidas y la respuesta de arriba. */
import { diasDelMes, fechaDe, mesDe, MESES, sumarDias, sumarMeses } from '../../src/base/fechas';
import type { Que } from './actividades';
import { IDS, type Id, type Mov, type Toma } from './datos';

export interface Dia {
  min: number;
  /** Cómo va el cuerpo en la carrera: 1 camina y 2 corre. */
  brio: number;
}
const BRIO: Record<Que, number> = { caminar: 1, correr: 2, bici: 1.7, bailar: 1.2, futbol: 1.9, gimnasio: 1, casa: 1.1, nadar: 1.3, otro: 0.9 };

export const lunesDe = (f: string) => sumarDias(f, -((fechaDe(f).getDay() + 6) % 7));
export function semana(movs: readonly Mov[], lunes: string, dias = 7): Dia[] {
  return Array.from({ length: dias }, (_, i) => {
    const suyos = movs.filter((m) => m.fecha === sumarDias(lunes, i)).toSorted((a, b) => b.min - a.min);
    return { min: suyos.reduce((t, m) => t + m.min, 0), brio: suyos.length ? BRIO[suyos[0].que] : 0 };
  });
}
/** '26 de enero' */
export const diaMes = (f: string) => `${fechaDe(f).getDate()} de ${MESES[fechaDe(f).getMonth()]}`;
/** El mismo día del otro mes, o el último si ese mes es más corto. */
export const enUnMes = (f: string) => { const mes = sumarMeses(mesDe(f), 1); return `${mes}-${String(Math.min(Number(f.slice(8)), diasDelMes(mes))).padStart(2, '0')}`; };
export const minutos = (dias: readonly Dia[]) => dias.reduce((t, d) => t + d.min, 0);
/** Un día cuenta si se movió 20 minutos o más. */
export const movidos = (dias: readonly Dia[]) => dias.filter((d) => d.min >= 20).length;

// ---------- Qué cambió ----------

export type Quedo = 'mejor' | 'igual' | 'casi' | 'peor';
export interface Cambio {
  queda: Quedo;
  dice: string;
}
/** Una diferencia de esto o menos no cuenta como cambio: medir a mano no es tan exacto. Son cálculo propio (notas/28-salud.md). */
const CASI: Record<Id, number> = { pulso: 2, silla: 1, plancha: 3, cintura: 1 };
const UNIDAD: Record<Id, (n: number, mas: string) => string> = {
  pulso: (n, mas) => `${n} ${n === 1 ? 'latido' : 'latidos'} ${mas} por minuto`,
  silla: (n, mas) => `${n} ${n === 1 ? 'vez' : 'veces'} ${mas} en 30 segundos`,
  plancha: (n, mas) => `${n} ${n === 1 ? 'segundo' : 'segundos'} ${mas}`,
  cintura: (n, mas) => `${n} ${n === 1 ? 'centímetro' : 'centímetros'} ${mas}`,
};
export const cifra = (n: number) => String(n).replace('.', ',');
export function compara(id: Id, antes: number, hoy: number): Cambio {
  const d = Math.round((hoy - antes) * 10) / 10;
  if (!d) return { queda: 'igual', dice: { pulso: `Los mismos ${hoy} latidos por minuto`, silla: `Las mismas ${hoy} veces`, plancha: `Los mismos ${hoy} segundos`, cintura: `Los mismos ${cifra(hoy)} centímetros` }[id] };
  const dice = UNIDAD[id](Math.abs(d), d > 0 ? 'más' : 'menos').replace('.', ',');
  if (Math.abs(d) <= CASI[id]) return { queda: 'casi', dice };
  return { queda: d > 0 === (id === 'silla' || id === 'plancha') ? 'mejor' : 'peor', dice };
}

/** Los latidos por minuto, según el segundo de cada toque. Cada hueco se compara con el del medio: así un latido que se pasó, o un toque doble, no daña la cuenta. */
export function pulsoDe(toques: readonly number[]): number | undefined {
  if (toques.length < 12) return undefined;
  const huecos = toques.slice(1).map((t, i) => t - toques[i]);
  const medio = huecos.toSorted((a, b) => a - b)[Math.floor(huecos.length / 2)];
  const latidos = huecos.reduce((van, h) => van + Math.round(h / medio), 0);
  return Math.round((latidos * 60) / (toques.at(-1)! - toques[0]));
}

const N = ['cero', 'una', 'dos', 'tres', 'cuatro'];
const SOLA: Record<Id, string> = { pulso: 'el pulso', silla: 'la silla', plancha: 'la plancha', cintura: 'la cintura' };
/** Lo que contesta la primera pantalla, en dos renglones. */
export function respuesta(tomas: readonly Toma[]): [string, string] {
  const [antes, hoy] = tomas.slice(-2);
  if (!antes) return ['Todavía', 'no sé'];
  const las = hoy ? IDS.filter((id) => antes[id] && hoy[id]) : [];
  if (!las.length) return ['En un mes', 'te cuento'];
  const quedo = las.map((id) => compara(id, antes[id]!, hoy[id]!).queda);
  const [si, no] = [quedo.filter((q) => q === 'mejor').length, quedo.filter((q) => q === 'peor').length];
  if (!si) return no ? ['Esta vez', 'no'] : ['Igual que', 'hace un mes'];
  if (las.length === 1) return ['Sí, en', SOLA[las[0]]];
  if (si === las.length) return ['Sí, en', `las ${N[si]}`];
  return si > no ? [`Sí, en ${N[si]}`, `de ${N[las.length]}`] : [`En ${N[si]} sí,`, `en ${N[no]} no`];
}
