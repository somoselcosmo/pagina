import { deLista, deNombres, dePares, dePartes } from '../../base/deshacer';
import { conHuecos } from './losHuecos';
import type { DatosHabitos } from './tipos';

/** Devuelve solo lo que cambió de `antes` a `despues`. Lo que se marcó entretanto se queda, también en el mismo hábito. */
export function sinCambio(ahora: DatosHabitos, antes: DatosHabitos, despues: DatosHabitos): DatosHabitos {
  const buscar = (d: DatosHabitos, id: string) => d.habitos.find((h) => h.id === id);
  const habitos = deLista(ahora.habitos, antes.habitos, despues.habitos).map((h) => {
    const [es, era, quedo] = [ahora, antes, despues].map((d) => buscar(d, h.id));
    if (!es || !era || !quedo || era === quedo) return h;
    return { ...dePartes(es, era, quedo), hechos: dePares(es.hechos, era.hechos, quedo.hechos), vistos: dePares(es.vistos, era.vistos, quedo.vistos) };
  });
  const huecos = deLista(ahora.huecos, antes.huecos, despues.huecos, (es, era, quedo) => ({ ...dePartes(es, era, quedo), caidas: deNombres(es.caidas, era.caidas, quedo.caidas).sort() }));
  return conHuecos({ habitos }, huecos);
}
