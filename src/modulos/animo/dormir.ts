import { azar, RARO } from '../../base/azar';
import { sumarDias } from '../../base/fechas';
import type { Clima } from '../dibujos/Cometa';
import { climaDe, CLIMAS_IDS, esBueno } from './climas';
import type { Marca, Punto } from './tipos';

/* Qué cielo hubo según cuánto se durmió. Las noches llegan de Salud, por la cartelera. */

export interface Noche {
  fecha: string;
  min: number;
}
/** Un día en que se sabe lo uno y lo otro. */
export interface DiaDormido extends Noche {
  punto: Punto;
  claro: boolean;
}

/** Se miran las últimas ocho semanas. */
export const DIAS = 56;
/** De cada lado, por lo menos una semana: igual que la corazonada de la cosecha. */
export const CADA_LADO = 7;
/** Una columna por hora: 4 o menos, 5, 6, 7, 8, y 9 o más. */
export const HORAS = [4, 5, 6, 7, 8, 9] as const;
export const columnaDe = (min: number) => Math.min(5, Math.max(0, Math.floor(min / 60) - 4));

const promedio = (l: readonly number[]) => l.reduce((s, x) => s + x, 0) / l.length;
export const puntoDe = (l: readonly Punto[]): Punto => ({ viento: promedio(l.map((p) => p.viento)), altura: promedio(l.map((p) => p.altura)) });

/** El cielo que más se repite en esos días, y cuántos fueron. Un promedio no sirve: entre un día de sol y uno de tormenta da «nublado», que no fue ninguno. */
export function elComun(l: readonly DiaDormido[]): { clima: Clima; punto: Punto; veces: number } | undefined {
  if (!l.length) return undefined;
  const medio = puntoDe(l.map((d) => d.punto));
  const lejos = (p: Punto) => Math.hypot(p.viento - medio.viento, p.altura - medio.altura);
  return [...new Set(l.map((d) => climaDe(d.punto)))]
    .map((clima) => {
      const suyos = l.filter((d) => climaDe(d.punto) === clima);
      return { clima, veces: suyos.length, punto: puntoDe(suyos.map((d) => d.punto)) };
    })
    // Si empatan, el que más se parece a los demás.
    .sort((a, b) => b.veces - a.veces || lejos(a.punto) - lejos(b.punto))[0];
}

/** La noche va con el día en que uno se despertó. Si ese día se marcó varias veces, vale el promedio. */
export function conNoche(marcas: readonly Marca[], noches: readonly Noche[], hoy: string): DiaDormido[] {
  const desde = sumarDias(hoy, 1 - DIAS);
  return noches.flatMap((n) => {
    const suyas = marcas.filter((m) => m.fecha === n.fecha);
    if (n.fecha < desde || !suyas.length) return [];
    const punto = puntoDe(suyas);
    return [{ ...n, punto, claro: esBueno(punto) }];
  });
}

/** Los días de un lado, y cuántos fueron claros. */
export interface Lado {
  dias: DiaDormido[];
  claros: number;
}
export interface Respuesta {
  es: 'si' | 'no' | 'falta';
  /** Los días en que se llegó a la meta de sueño, y los que no */
  largas: Lado;
  cortas: Lado;
}
/** Solo dice que se nota si es raro que salga así por casualidad. */
export function respuesta(dias: readonly DiaDormido[], meta: number): Respuesta {
  const lado = (larga: boolean): Lado => {
    // De lo más claro a lo más duro, cada clima junto: así se ve de una vez cuánto hay de cada cosa.
    const va = (d: DiaDormido) => CLIMAS_IDS.indexOf(climaDe(d.punto));
    const suyos = dias.filter((d) => d.min >= meta === larga).sort((a, b) => va(a) - va(b) || b.punto.altura - a.punto.altura);
    return { dias: suyos, claros: suyos.filter((d) => d.claro).length };
  };
  const [largas, cortas] = [lado(true), lado(false)];
  if (Math.min(largas.dias.length, cortas.dias.length) < CADA_LADO) return { es: 'falta', largas, cortas };
  const raro = azar(dias.map((d) => ({ fecha: d.fecha, hizo: d.min >= meta, paso: d.claro })));
  return { es: raro < RARO ? 'si' : 'no', largas, cortas };
}
