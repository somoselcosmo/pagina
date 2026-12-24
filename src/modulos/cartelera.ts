import { useCallback, useSyncExternalStore } from 'react';
import { ajustes } from '../base/ajustes';
import { hoyISO } from '../base/fechas';
import { cadaMinuto } from '../base/useHoy';
import type { Asunto, Asuntos } from './asuntos';
import { MODULOS, type IdModulo, type Modulo } from './catalogo';

/*
 * La cartelera: por aquí los módulos se cuentan cosas sin conocerse. Cada uno cuelga lo que les sirve a los demás
 * (su comparte.ts), y cualquiera lo mira y se entera cuando cambia.
 *
 * - Solo se mira: desde aquí ningún módulo puede cambiar lo de otro.
 * - No guarda nada ni manda mensajes: muestra lo que hay ahora. Por eso un módulo que estaba cerrado no se pierde de
 *   nada: al abrir mira cómo quedó. El aviso sirve para mirar otra vez, no para llevar la cuenta de lo que pasó.
 * - Un módulo que se quita de Inicio descuelga lo suyo. Si se agrega otra vez, vuelve.
 * - Si lo de un módulo falla, lo de los demás sigue ahí.
 */

/** Lo que hay de un asunto, cada cosa con el módulo que la puso. null: ningún módulo agregado lleva eso. */
export type Colgado<T extends Asunto> = readonly (Asuntos[T] & { readonly de: IdModulo })[] | null;

/** Lo último que se vio de cada asunto, y de dónde salió. */
const vistos = new Map<Asunto, { sale: unknown[]; hay: Colgado<Asunto> }>();

const mismos = (a: unknown[], b: unknown[]) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
/** Dicen lo mismo, aunque sean otras listas. Cada cosa es plana: basta con mirar sus partes. */
const iguales = (a: Colgado<Asunto>, b: Colgado<Asunto>) =>
  a === b ||
  (a?.length === b?.length &&
    !!a?.every((x, i) => {
      const [y, partes] = [b![i], Object.keys(x) as (keyof typeof x)[]];
      return partes.length === Object.keys(y).length && partes.every((k) => Object.is(x[k], y[k]));
    }));

function loDe(m: Modulo, asunto: Asunto, hoy: string) {
  try {
    return m.comparte![asunto]!(m.cajon.valor(), hoy).map((x) => ({ ...x, de: m.id }));
  } catch (e) {
    console.error(`Lo que comparte «${m.id}» falló:`, e);
    return [];
  }
}

/** Lo que hay ahora de un asunto. Mientras no cambie, es la misma lista. */
export function verCartelera<T extends Asunto>(asunto: T): Colgado<T> {
  const hoy = hoyISO();
  const { modulos } = ajustes.valor();
  const quienes = MODULOS.filter((m) => m.comparte?.[asunto] && modulos.includes(m.id));
  const sale = [hoy, ...quienes.flatMap((m) => [m, m.cajon.valor()])];
  const antes = vistos.get(asunto);
  if (antes && mismos(antes.sale, sale)) return antes.hay as Colgado<T>;
  const ahora = quienes.length ? quienes.flatMap((m) => loDe(m, asunto, hoy)) : null;
  // Si en el módulo cambió otra cosa, y no esto, se deja la lista de antes: no hay nada que avisar.
  const hay = antes && iguales(antes.hay, ahora) ? antes.hay : ahora;
  vistos.set(asunto, { sale, hay });
  return hay as Colgado<T>;
}

interface Vigilante {
  asunto: Asunto;
  vio: Colgado<Asunto>;
  alCambiar: (ahora: Colgado<Asunto>, antes: Colgado<Asunto>) => void;
}
const vigilantes = new Set<Vigilante>();
let soltar: (() => void)[] = [];
let porMirar = false;

/** Al traer una copia cambian varios módulos de una vez: se mira cuando ya cambiaron todos, y se avisa una sola vez. */
function mirarPronto() {
  if (porMirar) return;
  porMirar = true;
  queueMicrotask(() => {
    porMirar = false;
    for (const v of [...vigilantes]) {
      const [antes, ahora] = [v.vio, verCartelera(v.asunto)];
      if (ahora === antes || !vigilantes.has(v)) continue;
      v.vio = ahora;
      try {
        v.alCambiar(ahora, antes);
      } catch (e) {
        console.error(e); // los demás también se tienen que enterar
      }
    }
  });
}

/**
 * Avisa cuando cambia lo que hay de un asunto, ya guardado: porque se anotó algo, aquí o en otra ventana, se trajo una
 * copia, se agregó o se quitó un módulo, o cambió el día. Devuelve la función para dejar de avisar.
 */
export function vigilarCartelera<T extends Asunto>(asunto: T, alCambiar: (ahora: Colgado<T>, antes: Colgado<T>) => void): () => void {
  const yo = { asunto, vio: verCartelera(asunto), alCambiar } as unknown as Vigilante;
  // Si nadie mira, no hay nada prendido.
  if (!vigilantes.size) soltar = [ajustes.suscribir(mirarPronto), ...MODULOS.map((m) => m.cajon.suscribir(mirarPronto)), cadaMinuto(mirarPronto)];
  vigilantes.add(yo);
  return () => {
    if (!vigilantes.delete(yo) || vigilantes.size) return;
    for (const f of soltar) f();
    soltar = [];
  };
}

/** Para una pantalla: lo que hay de un asunto, siempre al día. */
export function useCartelera<T extends Asunto>(asunto: T): Colgado<T> {
  const suscribir = useCallback((f: () => void) => vigilarCartelera(asunto, f), [asunto]);
  return useSyncExternalStore(suscribir, () => verCartelera(asunto));
}
