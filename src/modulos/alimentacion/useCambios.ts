import { useGuardar } from '../../piezas/avisos';
import {
  anotar, metasDe, ponerPropio, ponerRegistro, ponerSuplemento, quitarPropio, quitarRegistros, quitarSuplemento,
} from './cambios';
import { metaDe } from './cuentas';
import { alimentacion } from './datos';
import { redondo } from './porciones';
import { fraseComida, type Alimento, type DatosAlimentacion, type Registro, type Suplemento } from './tipos';

type D = DatosAlimentacion;

/**
 * Lo que se cambia desde las pantallas. Cada función guarda, avisa con «Deshacer» y dice si quedó
 * guardado: así, una hoja se cierra solo cuando es verdad.
 */
export function useCambios(datos: D, hoy: string) {
  const guardar = useGuardar();
  const seguir = useGuardar({ seguidos: true });

  const cambiar = (hacer: (d: D) => D, texto: string, revertir: (d: D) => D) =>
    guardar(() => alimentacion.cambiar(hacer), { texto, deshacer: () => alimentacion.cambiar(revertir) });

  /** Cambia las metas, el peso o los datos del cuerpo, y dice en cuánto quedó la meta si eso la movió. */
  const cambiarMetas = (hacer: (d: D) => D, texto = 'Guardado') => {
    const [antes, despues] = [metaDe(datos, hoy)?.kcal, metaDe(hacer(datos), hoy)?.kcal];
    const eran = metasDe(datos);
    const cambio = despues && despues !== antes ? `. Tu meta ahora es ${redondo(despues)} kcal` : '';
    return cambiar(hacer, texto + cambio, (d) => ({ ...d, ...eran }));
  };

  // ---------- El diario ----------

  /** Con `seguidos`, cada toque cuenta: para el «+» de la lista. */
  const agregar = (r: Registro, { seguidos = false } = {}) =>
    (seguidos ? seguir : guardar)(() => alimentacion.cambiar((d) => anotar(d, [r])), {
      texto: `${r.nombre}: agregado ${fraseComida(r.comida)}`,
      deshacer: () => alimentacion.cambiar((d) => quitarRegistros(d, [r.id])),
    });
  const cambiarRegistro = (era: Registro, r: Registro) => cambiar((d) => ponerRegistro(d, r), 'Cambios guardados', (d) => ponerRegistro(d, era));
  const quitarRegistro = (r: Registro) => {
    const lugar = datos.registros.findIndex((x) => x.id === r.id);
    return cambiar((d) => quitarRegistros(d, [r.id]), `${r.nombre}: quitado del diario`, (d) => ponerRegistro(d, r, lugar));
  };

  // ---------- Los alimentos propios ----------

  const guardarPropio = (a: Alimento, alDeshacer?: () => void) => {
    const era = datos.propios.find((x) => x.id === a.id);
    return guardar(() => alimentacion.cambiar((d) => ponerPropio(d, a)), {
      texto: era ? 'Cambios guardados' : `${a.nombre}: guardado en tus alimentos`,
      deshacer: async () => {
        await alimentacion.cambiar((d) => (era ? ponerPropio(d, era) : quitarPropio(d, a.id)));
        alDeshacer?.();
      },
    });
  };
  const borrarPropio = (a: Alimento) => {
    const lugar = datos.propios.findIndex((x) => x.id === a.id);
    return cambiar((d) => quitarPropio(d, a.id), `${a.nombre}: borrado de tu lista. En tu diario sigue igual`, (d) => ponerPropio(d, a, lugar));
  };

  // ---------- Los suplementos ----------

  const guardarSuplemento = (s: Suplemento) => {
    const era = datos.suplementos.find((x) => x.id === s.id);
    return cambiar(
      (d) => ponerSuplemento(d, s),
      era ? 'Cambios guardados' : `${s.nombre}: agregado a tus suplementos`,
      (d) => (era ? ponerSuplemento(d, era) : quitarSuplemento(d, s.id)),
    );
  };
  const quitarElSuplemento = (s: Suplemento) => {
    const lugar = datos.suplementos.findIndex((x) => x.id === s.id);
    return cambiar((d) => quitarSuplemento(d, s.id), `${s.nombre}: quitado de la lista`, (d) => ponerSuplemento(d, s, lugar));
  };

  return { cambiar, cambiarMetas, agregar, cambiarRegistro, quitarRegistro, guardarPropio, borrarPropio, guardarSuplemento, quitarSuplemento: quitarElSuplemento };
}

export type Cambios = ReturnType<typeof useCambios>;
