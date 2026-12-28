import { deLista, dePares } from '../../../base/deshacer';
import { diasEntre, sumarDias } from '../../../base/fechas';
import { poner, quitar } from '../../../base/listas';
import type { Receta } from './receta';
import { TOPE, type DatosCocina, type EnMenu, type RecetaMia } from './tipos';

/** Cada cambio devuelve otros datos: los de antes quedan iguales, para poder deshacer. */

/** Los días que se ven en el menú. */
export const DIAS = 7;
export const losDias = (hoy: string) => Array.from({ length: DIAS }, (_, i) => sumarDias(hoy, i));

/** Lo que ya pasó se guarda un mes: sirve para no proponer lo mismo. */
const SE_GUARDA = 30;

function conDias(c: DatosCocina, hoy: string, dias: Record<string, readonly EnMenu[]>): DatosCocina {
  const menu = Object.entries({ ...c.menu, ...dias }).filter(([fecha, l]) => l.length && diasEntre(fecha, hoy) <= SE_GUARDA);
  return { ...c, menu: Object.fromEntries(menu.sort(([a], [b]) => (a < b ? -1 : 1))) as DatosCocina['menu'] };
}

export const platosDe = (c: DatosCocina, dia: string): readonly EnMenu[] => c.menu[dia] ?? [];
export const conPersonas = (n: number) => Math.min(TOPE.personas, Math.max(1, n));

export const ponerPlato = (c: DatosCocina, hoy: string, dia: string, receta: string, personas: number, pedido: EnMenu['pedido'] = {}) =>
  conDias(c, hoy, { [dia]: [...platosDe(c, dia), { receta, personas: conPersonas(personas), hecho: '', pedido }] });

export const quitarPlato = (c: DatosCocina, hoy: string, dia: string, cual: number) => conDias(c, hoy, { [dia]: platosDe(c, dia).filter((_, i) => i !== cual) });

/** Para cuántos se hace un plato que ya está en el menú. */
export const cambiarPersonas = (c: DatosCocina, dia: string, receta: string, personas: number): DatosCocina =>
  c.menu[dia] ? { ...c, menu: { ...c.menu, [dia]: c.menu[dia].map((p) => (p.receta === receta ? { ...p, personas: conPersonas(personas) } : p)) } } : c;

/** Lo de un día pasa al otro, y lo del otro a este. Lo que se había dejado listo la noche antes era para el otro día. */
export function cambiarDias(c: DatosCocina, hoy: string, a: string, b: string): DatosCocina {
  const de = (dia: string) => platosDe(c, dia).map(({ listo: _, ...p }) => p);
  return conDias(c, hoy, { [a]: de(b), [b]: de(a) });
}

/** Marca que ya se dejó listo lo de la noche antes. */
export const dejarListo = (c: DatosCocina, dia: string, receta: string): DatosCocina => ({
  ...c, menu: { ...c.menu, [dia]: platosDe(c, dia).map((p) => (p.receta === receta ? { ...p, listo: true } : p)) },
});

/** Lo primero de hoy que falta por cocinar. */
export const loDeHoy = (c: DatosCocina, hoy: string, recetas: ReadonlyMap<string, Receta>) => platosDe(c, hoy).find((p) => !p.hecho && recetas.has(p.receta));

/** Marca el plato que se acaba de hacer. Si no estaba en el menú de ese día, no cambia nada. */
export function marcarHecho(c: DatosCocina, dia: string, receta: string, hecho: EnMenu['hecho']): DatosCocina {
  const l = platosDe(c, dia);
  const i = l.findIndex((p) => p.receta === receta && !p.hecho);
  return i === -1 ? c : { ...c, menu: { ...c.menu, [dia]: l.with(i, { ...l[i], hecho }) } };
}

/** Azar que con la misma semilla sale igual. */
function azar(semilla: string) {
  let n = [...semilla].reduce((t, x) => Math.imul(t ^ x.charCodeAt(0), 16_777_619), 2_166_136_261);
  return () => {
    n = Math.imul(n ^ (n >>> 15), 2_246_822_507) + 0x6d2b79f5;
    return ((n ^ (n >>> 13)) >>> 0) / 4_294_967_296;
  };
}

/** Lo que se comió hace menos de estos días va de último, aunque haya con qué hacerlo: si no, saldría siempre lo mismo. */
const RECIENTE = 14;

/**
 * Pone un plato en cada día vacío: de los que no están en la semana, primero los que no se han comido hace poco; de esos,
 * los que más se pueden hacer con lo que hay en la casa y, si van igual, los que hace más que no se comen. Sin dos
 * parecidos seguidos. Los desayunos no: el menú es de lo que se cocina con calma.
 * `hay` dice qué parte de lo que lleva una receta ya está en la casa, de 0 a 1 (`parteQueHay`, en compras.ts).
 */
export function llenarSemana(c: DatosCocina, hoy: string, recetas: Iterable<Receta>, semilla: string, hay: (r: Receta) => number = () => 0): DatosCocina {
  const alAzar = azar(semilla);
  const ultima = (id: string) => Object.entries(c.menu).findLast(([, l]) => l.some((p) => p.receta === id))?.[0] ?? '';
  const ideas = [...recetas]
    .filter((r) => r.comida !== 'desayuno')
    .map((r) => {
      const cuando = ultima(r.id);
      return { r, suerte: alAzar(), cuando, reciente: cuando && diasEntre(cuando, hoy) < RECIENTE ? 1 : 0, hay: hay(r) };
    })
    .sort((a, b) => a.reciente - b.reciente || b.hay - a.hay || (a.cuando < b.cuando ? -1 : a.cuando > b.cuando ? 1 : a.suerte - b.suerte))
    .map((x) => x.r);
  const dias = losDias(hoy);
  const puestas = new Set(dias.flatMap((d) => platosDe(c, d).map((p) => p.receta)));
  const grupoDe = (p: EnMenu | undefined) => ideas.find((r) => r.id === p?.receta)?.grupo;
  const nuevos: Record<string, readonly EnMenu[]> = {};
  for (const [i, dia] of dias.entries()) {
    if (platosDe(c, dia).length) continue;
    const libres = ideas.filter((r) => !puestas.has(r.id));
    const ayer = i ? grupoDe((nuevos[dias[i - 1]] ?? platosDe(c, dias[i - 1]))[0]) : undefined;
    const r = libres.find((x) => x.grupo !== ayer) ?? libres[0];
    if (!r) break;
    puestas.add(r.id);
    nuevos[dia] = [{ receta: r.id, personas: c.personas, hecho: '', pedido: {} }];
  }
  return conDias(c, hoy, nuevos);
}

export function marcarEnCasa(c: DatosCocina, clave: string, hoy: string | null): DatosCocina {
  const { [clave]: _, ...resto } = c.casa;
  return { ...c, casa: hoy ? { ...resto, [clave]: hoy } : resto };
}

export const guardarReceta = (c: DatosCocina, r: RecetaMia): DatosCocina => ({ ...c, recetas: poner(c.recetas, r, 0) });

/** También la quita del menú, desde hoy: ya no se puede cocinar. */
export function borrarReceta(c: DatosCocina, hoy: string, id: string): DatosCocina {
  const suyos = Object.entries(c.menu).filter(([dia, l]) => dia >= hoy && l.some((p) => p.receta === id));
  return { ...conDias(c, hoy, Object.fromEntries(suyos.map(([dia, l]) => [dia, l.filter((p) => p.receta !== id)]))), recetas: quitar(c.recetas, id) };
}

/** Devuelve solo lo que cambió de `antes` a `despues`. Lo que se hizo entretanto se queda. */
export const sinCambio = (ahora: DatosCocina, antes: DatosCocina, despues: DatosCocina): DatosCocina => ({
  menu: dePares(ahora.menu, antes.menu, despues.menu),
  recetas: deLista(ahora.recetas, antes.recetas, despues.recetas),
  casa: dePares(ahora.casa, antes.casa, despues.casa),
  acabado: dePares(ahora.acabado, antes.acabado, despues.acabado),
  basico: antes.basico === despues.basico ? ahora.basico : antes.basico,
  personas: antes.personas === despues.personas ? ahora.personas : antes.personas,
});
