/* Anota de una sola vez todo lo que se repartió: o queda cada cosa en su módulo, o no cambia nada. */
import { leerAjustes, quitarModulo } from '../base/ajustes';
import { cambiarVarios, type Cajon } from '../base/cajon';
import { deLista, dePares } from '../base/deshacer';
import type { DatosAlimentacion } from '../modulos/alimentacion/tipos';
import { sinCambio as almanaque } from '../modulos/almanaque/deshacer';
import { sinCambio as animo } from '../modulos/animo/deshacer';
import { sinCambio as casa } from '../modulos/casa/deshacer';
import { modulo, type DatosDe, type IdModulo } from '../modulos/catalogo';
import { sinCambio as estanteria } from '../modulos/estanteria/deshacer';
import { sinCambio as finanzas } from '../modulos/finanzas/deshacer';
import { sinCambio as habitos } from '../modulos/habitos/deshacer';
import { sinCambio as mercado } from '../modulos/mercado/deshacer';
import { sinCambio as salud } from '../modulos/salud/deshacer';
import { entregar } from './entregar';
import { mensajeria, type DatosMensajeria } from './guardado';
import type { Contexto, Sale } from './tipos';

/** De Alimentación, lo que se puede anotar desde aquí. Si entretanto se tomó más agua, esa se queda. */
function alimentacion(ahora: DatosAlimentacion, antes: DatosAlimentacion, despues: DatosAlimentacion): DatosAlimentacion {
  const agua = { ...ahora.agua };
  for (const [dia, ml] of Object.entries(despues.agua)) {
    const queda = (agua[dia] ?? 0) - (ml - (antes.agua[dia] ?? 0));
    if (queda > 0) agua[dia] = queda;
    else delete agua[dia];
  }
  return { ...ahora, agua, registros: deLista(ahora.registros, antes.registros, despues.registros), pesos: dePares(ahora.pesos, antes.pesos, despues.pesos) };
}
type Deshace = { [M in IdModulo]: (ahora: DatosDe<M>, antes: DatosDe<M>, despues: DatosDe<M>) => DatosDe<M> };
/** Cómo se devuelve en cada módulo solo lo que se anotó aquí. */
const SIN_CAMBIO: Deshace = { finanzas, alimentacion, mercado, habitos, animo, casa, almanaque, estanteria, salud };

/**
 * `alFinal` dice cómo quedan lo aprendido y lo que sobra, que se guardan con lo demás. Devuelve cómo deshacerlo: quita solo
 * esto, y los módulos que se agregaron por esto (`nuevos`).
 */
export async function anotar(encargos: readonly Sale[], c: Contexto, nuevos: readonly IdModulo[], alFinal: (d: DatosMensajeria) => DatosMensajeria): Promise<() => Promise<void>> {
  const van = [...new Set(encargos.map((e) => e.a))];
  const cajon = (id: IdModulo) => modulo(id).cajon as Cajon<unknown>;
  const de = (x: Contexto) => Object.fromEntries(van.map((id) => [id, x[id]]));
  let [antes, despues] = [c, c];
  let sabia = mensajeria.valor();
  let supo = sabia;
  await cambiarVarios([...van, mensajeria.clave], (guardado) => {
    // Con lo que hay guardado en este momento: pudo cambiar en otra ventana.
    antes = { ...c, ...Object.fromEntries(van.map((id) => [id, cajon(id).leer(guardado[id])])) };
    despues = encargos.reduce<Contexto>((x, e) => ({ ...x, ...entregar(e, x) }), antes);
    supo = alFinal((sabia = mensajeria.leer(guardado.mensajeria)));
    return { ...de(despues), [mensajeria.clave]: supo };
  });
  return () =>
    cambiarVarios([...van, mensajeria.clave, 'ajustes'], (guardado) => {
      const d = mensajeria.leer(guardado.mensajeria);
      return {
        ...Object.fromEntries(van.map((id) => [id, (SIN_CAMBIO[id] as (...x: unknown[]) => unknown)(cajon(id).leer(guardado[id]), antes[id], despues[id])])),
        // Lo escrito vuelve, a menos que ya se haya empezado a escribir otra cosa.
        [mensajeria.clave]: { ...d, veces: sabia.veces, aprendido: sabia.aprendido, ...(d.borrador.texto === supo.borrador.texto && { borrador: sabia.borrador }) },
        ...(nuevos.length > 0 && { ajustes: nuevos.reduce(quitarModulo, leerAjustes(guardado.ajustes)) }),
      };
    });
}
