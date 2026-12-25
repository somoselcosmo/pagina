import { deLista, dePares } from '../../base/deshacer';
import type { DatosHabitos, Habito } from './tipos';

/** Devuelve solo lo que cambió de `antes` a `despues`. Lo que se marcó entretanto se queda, también en el mismo hábito. */
export function sinCambio(ahora: DatosHabitos, antes: DatosHabitos, despues: DatosHabitos): DatosHabitos {
  const buscar = (d: DatosHabitos, id: string) => d.habitos.find((h) => h.id === id);
  return {
    version: 1,
    habitos: deLista(ahora.habitos, antes.habitos, despues.habitos).map((h) => {
      const [es, era, quedo] = [ahora, antes, despues].map((d) => buscar(d, h.id));
      if (!es || !era || !quedo || era === quedo) return h;
      const suyo = Object.fromEntries((Object.keys(era) as (keyof Habito)[]).map((k) => [k, era[k] === quedo[k] ? es[k] : era[k]])) as unknown as Habito;
      return { ...suyo, hechos: dePares(es.hechos, era.hechos, quedo.hechos), vistos: dePares(es.vistos, era.vistos, quedo.vistos) };
    }),
  };
}
