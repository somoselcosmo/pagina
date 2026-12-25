import { usePlata } from '../../../piezas/plata';
import { useFinanzas } from '../contexto';
import { ponerLimite, ponerTope } from '../cambios';
import HojaMonto from '../piezas/HojaMonto';
import { paraDecir, promedio, redondo } from '../ritmo';

/** Lo que se suele gastar, para escoger con un toque un límite que se pueda cumplir. */
function useSugeridos(categoria?: string) {
  const { datos, mes } = useFinanzas();
  const p = usePlata();
  const suele = promedio(datos, mes, categoria);
  if (!suele) return { suele: null, opciones: [] };
  const [igual, menos] = [redondo(suele), redondo(suele * 0.85)];
  return {
    suele: p.plata(paraDecir(suele)),
    opciones: [...(menos < igual ? [{ texto: `Bajarle un poco: ${p.plata(menos)}`, monto: menos }] : []), { texto: `Lo de siempre: ${p.plata(igual)}`, monto: igual }],
  };
}

export function HojaLimite({ categoria, alCerrar }: { categoria: string; alCerrar: () => void }) {
  const { datos, cambiar } = useFinanzas();
  const { suele, opciones } = useSugeridos(categoria);
  const limite = Object.hasOwn(datos.presupuestos, categoria) ? datos.presupuestos[categoria] : 0;
  const guardar = async (monto: number) => (await cambiar((d) => ponerLimite(d, categoria, monto), monto ? 'Límite guardado' : 'Límite quitado')) && alCerrar();
  return (
    <HojaMonto
      titulo={`Límite de ${categoria}`}
      subtitulo={suele ? `En promedio gastas ${suele} al mes. El límite es el mismo todos los meses.` : 'Es el mismo todos los meses.'}
      etiqueta="Límite al mes, en pesos"
      inicial={limite}
      accion="Guardar límite"
      revisar={(monto) => (monto > 0 ? '' : 'Escribe cuánto quieres gastar al mes.')}
      alGuardar={guardar}
      alCerrar={alCerrar}
      opciones={opciones}
      otro={
        limite > 0 && (
          <button type="button" className="boton boton-suave" onClick={() => guardar(0)}>
            Quitar límite
          </button>
        )
      }
    />
  );
}

export function HojaTope({ alCerrar }: { alCerrar: () => void }) {
  const { datos, cambiar } = useFinanzas();
  const { suele, opciones } = useSugeridos();
  const guardar = async (monto: number) => (await cambiar((d) => ponerTope(d, monto), monto ? 'Tope guardado' : 'Tope quitado')) && alCerrar();
  return (
    <HojaMonto
      titulo="Tope del mes"
      subtitulo={suele ? `En promedio gastas ${suele} al mes, en todo.` : 'Lo máximo que quieres gastar en todo el mes.'}
      etiqueta="Tope al mes, en pesos"
      inicial={datos.tope}
      accion="Guardar tope"
      revisar={(monto) => (monto > 0 ? '' : 'Escribe cuánto quieres gastar al mes, como máximo.')}
      alGuardar={guardar}
      alCerrar={alCerrar}
      opciones={opciones}
      otro={
        datos.tope > 0 && (
          <button type="button" className="boton boton-suave" onClick={() => guardar(0)}>
            Quitar tope
          </button>
        )
      }
    />
  );
}
