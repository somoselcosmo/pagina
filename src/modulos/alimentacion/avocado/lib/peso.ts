import { sumarDias } from './fechas';
import type { Pesos } from './tipos';

export interface RegistroPeso {
  /** AAAA-MM-DD */
  fecha: string;
  kg: number;
}

/** La gráfica muestra los últimos 3 meses. */
export const DIAS_GRAFICA = 90;

/** Los pesos anotados, del más viejo al más nuevo. */
export function listaPesos(pesos: Pesos): RegistroPeso[] {
  return Object.keys(pesos)
    .sort()
    .map((fecha) => ({ fecha, kg: pesos[fecha] }));
}

/**
 * El peso anotado más reciente, si hay alguno. Es el que usa el perfil para la meta y el agua.
 * Un registro con fecha futura (celular con la fecha mal puesta) solo cuenta si no hay otro.
 */
export function ultimoPeso(lista: RegistroPeso[], hoy: string): RegistroPeso | undefined {
  const hastaHoy = lista.filter((r) => r.fecha <= hoy);
  return hastaHoy[hastaHoy.length - 1] ?? lista[lista.length - 1];
}

/** Los pesos de los últimos 3 meses (hasta hoy), para la gráfica. */
export function pesosRecientes(lista: RegistroPeso[], hoy: string): RegistroPeso[] {
  const desde = sumarDias(hoy, -(DIAS_GRAFICA - 1));
  return lista.filter((r) => r.fecha >= desde && r.fecha <= hoy);
}

/**
 * Eje del peso: marcas redondas cada 0,5, 1, 2, 5 o 10 kg, de 2 a 5 tramos.
 * No empieza en 0: lo que importa es cómo cambia el peso.
 */
export function escalaPeso(valores: number[]): { desde: number; hasta: number; marcas: number[] } {
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const paso = [0.5, 1, 2, 5, 10].find((p) => Math.max(max - min, 1) / p <= 4) ?? 10;
  let desde = Math.floor(min / paso) * paso;
  let hasta = Math.ceil(max / paso) * paso;
  // Con un solo tramo la línea queda pegada a los bordes: se abre un tramo arriba y otro abajo.
  if ((hasta - desde) / paso < 2) {
    desde -= paso;
    hasta += paso;
  }
  const tramos = Math.round((hasta - desde) / paso);
  return { desde, hasta, marcas: Array.from({ length: tramos + 1 }, (_, i) => desde + i * paso) };
}
