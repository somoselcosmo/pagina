import { deFechaAFecha } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import { entero } from './avocado/lib/formato';
import { metaKcalDe, totales } from './cuentas';
import type { Junta } from './juntar';
import type { Descartados } from './leer';
import type { DatosAlimentacion } from './tipos';

/** Lo de Alimentación que se muestra al traer un archivo. */

const anotados = (n: number) => (n ? [cuantos(n, 'alimento anotado', 'alimentos anotados')] : []);
const creados = (n: number) => (n ? [cuantos(n, 'alimento creado por ti', 'alimentos creados por ti')] : []);
const deAgua = (n: number) => (n ? [cuantos(n, 'día de agua', 'días de agua')] : []);
const dePeso = (n: number) => (n ? [cuantos(n, 'peso', 'pesos')] : []);
const suplementos = (n: number) => (n ? [cuantos(n, 'suplemento', 'suplementos')] : []);

/** Lo que el archivo agrega. */
export const loNuevo = (n: Junta['nuevos']): string[] => [
  ...anotados(n.registros), ...creados(n.propios), ...deAgua(n.agua), ...dePeso(n.pesos), ...suplementos(n.suplementos),
  ...(n.tomas ? [cuantos(n.tomas, 'toma de un suplemento', 'tomas de suplementos')] : []),
  ...(n.metas ? [cuantos(n.metas, 'meta', 'metas')] : []),
];

/** Lo que venía dañado y no se puede traer. */
export const loDanado = (d: Descartados): string[] => [
  ...anotados(d.registros), ...creados(d.propios), ...deAgua(d.agua), ...dePeso(d.pesos), ...suplementos(d.suplementos),
];

/** Todo lo que hay guardado, para decir qué se borra. */
export function loQueHay(d: DatosAlimentacion): string[] {
  const t = totales(d);
  return [...anotados(t.registros), ...creados(t.propios), ...deAgua(t.agua), ...dePeso(t.pesos), ...suplementos(t.suplementos)];
}

export function filasTotales(d: DatosAlimentacion, hoy: string): [string, string][] {
  const t = totales(d);
  const meta = metaKcalDe(d);
  const o = (n: number) => (n ? entero(n) : 'Ninguno');
  return [
    ['Alimentos anotados', o(t.registros)],
    ...(t.registros
      ? ([
          ['Calorías en total', `${entero(t.kcal)} kcal`],
          ['Fechas', deFechaAFecha(t.primera, t.ultima, hoy)],
        ] as [string, string][])
      : []),
    ['Meta de calorías', meta ? `${entero(meta)} kcal al día` : 'Ninguna'],
    ['Alimentos creados por ti', o(t.propios)],
    ['Días con agua', o(t.agua)],
    ['Pesos', o(t.pesos)],
    ['Suplementos', o(t.suplementos)],
  ];
}
