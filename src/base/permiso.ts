/*
 * El permiso para los datos de salud. Hay una sola puerta: todo lo que abra un módulo sensible o anote en él llama a `pedirPermiso`.
 * Aquí solo se guarda en el celular. Mandarlos a una cuenta es otra cosa, y necesita su propio permiso.
 */
import { useSyncExternalStore } from 'react';
import { modulo, MODULOS, type IdModulo } from '../modulos/catalogo';
import { ajustes, type Ajustes } from './ajustes';

/** El texto que se muestra hoy. Si cambia qué se guarda o para qué, sube en uno: a quien aceptó otro se le pregunta de nuevo. */
export const TEXTO_PERMISO = 1;

export const conPermisoDe = (a: Ajustes) => !!a.permiso?.dado && a.permiso.texto >= TEXTO_PERMISO;
export const esSensible = (id: IdModulo) => !!modulo(id).sensible;
/** Los que se pueden usar con lo que la persona contestó. */
export const permitidos = (a: Ajustes, ids: readonly IdModulo[]) => (conPermisoDe(a) ? ids : ids.filter((id) => !esSensible(id)));
/** Ya había anotado algo de salud, de antes de que se pidiera permiso, y no se le ha preguntado. */
export const debePreguntar = (a: Ajustes) => !a.permiso && MODULOS.some((m) => m.sensible && a.modulos.includes(m.id) && !m.vacio(m.cajon.valor()));

export const contestar = (dado: boolean) => ajustes.cambiar((a) => ({ ...a, permiso: { dado, fecha: new Date().toISOString(), texto: TEXTO_PERMISO } }));

/** Quién espera la respuesta. Mientras haya alguien, la pantalla se ve (Permiso.tsx, en App). */
let espera: { promesa: Promise<boolean>; listo: (si: boolean) => void } | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

/** Si ya lo dio, sigue de una. Si no, se lo pregunta, y dice si lo dio. */
export function pedirPermiso(): Promise<boolean> {
  if (conPermisoDe(ajustes.valor())) return Promise.resolve(true);
  if (!espera) {
    let listo!: (si: boolean) => void;
    const promesa = new Promise<boolean>((r) => (listo = r));
    espera = { promesa, listo };
    avisar();
  }
  return espera.promesa;
}
export function seContesto(si: boolean) {
  const e = espera;
  espera = null;
  avisar();
  e?.listo(si);
}
export const usePidiendo = () =>
  useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    () => !!espera,
  );
