/*
 * En el boceto nada se guarda en el celular: los datos son inventados y viven solo mientras la página está abierta. Es lo
 * mismo que src/base/almacen.ts, pero en la memoria: la app de verdad no se da cuenta.
 */
import { hoyISO, sumarDias } from '../../src/base/fechas';
import type { Registro } from '../../src/base/almacen';
import { losDatos } from './datos';

export type { Registro };

const hoy = hoyISO();
const cambio = new Date().toISOString();
/** Este no lo tiene: así se ve qué pasa cuando se dice algo de un módulo que no se ha agregado. */
const SIN = 'estanteria';
const { [SIN]: _, ...datos } = losDatos(hoy);
const guardado = new Map<string, Registro>(
  Object.entries({ ...datos, ajustes: { version: 1, nombre: '', modulos: Object.keys(datos), desde: `${sumarDias(hoy, -200)}T12:00:00.000Z`, ultimaCopia: cambio } }).map(([clave, valor]) => [clave, { valor, cambio }]),
);
const copia = <T>(x: T): T => structuredClone(x);

export const leerCajon = async (clave: string): Promise<Registro | undefined> => copia(guardado.get(clave));

export async function cambiarCajones(claves: readonly string[], decidir: (guardado: Record<string, unknown>) => Record<string, unknown>): Promise<Record<string, Registro | undefined>> {
  const quedo: Record<string, Registro | undefined> = {};
  const cambios = decidir(Object.fromEntries(claves.map((k) => [k, copia(guardado.get(k)?.valor)])));
  for (const [clave, valor] of Object.entries(cambios)) {
    quedo[clave] = valor === undefined ? undefined : { valor: copia(valor), cambio: new Date().toISOString() };
    if (quedo[clave]) guardado.set(clave, quedo[clave]!);
    else guardado.delete(clave);
  }
  return copia(quedo);
}

export const pedirPersistencia = () => {};
