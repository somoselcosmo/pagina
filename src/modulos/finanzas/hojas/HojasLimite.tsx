import { useMemo, useState } from 'react';
import { diasDelMes, mesDe } from '../../../base/fechas';
import Hoja from '../../../piezas/Hoja';
import { usePlata } from '../../../piezas/plata';
import { useFinanzas } from '../contexto';
import { ponerLimite, ponerTope } from '../cambios';
import { delMes, total } from '../cuentas';
import { limitesDe, ponerLimites, topeCon } from '../escala';
import { Deslizar, Reparto } from '../piezas/Deslizar';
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
  const guardar = async (monto: number) => (await cambiar((d) => ponerLimite(d, categoria, monto), monto ? 'Tope guardado' : 'Tope quitado')) && alCerrar();
  return (
    <HojaMonto
      titulo={`Tope de ${categoria}`}
      subtitulo={suele ? `En promedio gastas ${suele} al mes. El tope es el mismo todos los meses.` : 'Es el mismo todos los meses.'}
      etiqueta={`Tope de ${categoria}, en pesos`}
      inicial={limite}
      accion="Guardar tope"
      revisar={(monto) => (monto > 0 ? '' : 'Escribe cuánto quieres gastar al mes.')}
      alGuardar={guardar}
      alCerrar={alCerrar}
      opciones={opciones}
      otro={
        limite > 0 && (
          <button type="button" className="boton boton-suave" onClick={() => guardar(0)}>
            Quitar tope
          </button>
        )
      }
    />
  );
}

export function HojaTope({ alCerrar }: { alCerrar: () => void }) {
  const { datos, cambiar } = useFinanzas();
  const { suele, opciones } = useSugeridos();
  const p = usePlata();
  const suman = Object.values(datos.presupuestos).reduce((t, v) => t + v, 0);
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
      opciones={[...(suman && suman !== datos.tope ? [{ texto: `La suma de tus topes: ${p.plata(suman)}`, monto: suman }] : []), ...opciones]}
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

/** Todos los topes de una vez, deslizando. Cada barra dice cuánto se suele gastar ahí. Nada cambia hasta guardar. */
export function HojaTopes({ alCerrar }: { alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useFinanzas();
  // Un tope es de todos los meses: se compara con el de hoy, aunque se esté viendo otro.
  const mes = mesDe(hoy);
  const pistas = useMemo(
    () =>
      Object.fromEntries(
        Object.keys(limitesDe(datos)).map((c) => [c, { suele: paraDecir(promedio(datos, mes, c) ?? 0), lleva: total(delMes(datos, mes).filter((m) => m.categoria === c), 'gasto') }]),
      ),
    [datos, mes],
  );
  /** Primero las que ya tienen, y después en lo que más se gasta. El orden no cambia mientras se desliza. */
  const [eran] = useState(() => {
    const pesa = (c: string) => Math.max(pistas[c].suele, pistas[c].lleva);
    return Object.fromEntries(Object.entries(limitesDe(datos)).sort(([a, x], [b, y]) => Number(y > 0) - Number(x > 0) || pesa(b) - pesa(a)));
  });
  const [limites, setLimites] = useState(eran);
  const cambiados = Object.fromEntries(Object.entries(limites).filter(([c, n]) => n !== eran[c]));
  const hayCambios = Object.keys(cambiados).length > 0;
  const tope = hayCambios ? topeCon(datos, limites) : datos.tope;
  const guardar = async () => (!hayCambios || (await cambiar((d) => ponerLimites(d, cambiados), 'Topes guardados'))) && alCerrar();
  return (
    <Hoja
      titulo="Topes por categoría"
      subtitulo="Desliza cada barra. Si quieres una cifra exacta, tócala."
      alCerrar={alCerrar}
      aMedias={hayCambios}
      pie={
        <>
          <Reparto datos={datos} limites={limites} tope={tope} alDia={paraDecir(tope / diasDelMes(mes))} />
          <button type="button" className="boton" onClick={() => void guardar()}>
            {hayCambios ? 'Guardar topes' : 'Listo'}
          </button>
        </>
      }
    >
      <Deslizar datos={datos} limites={limites} pistas={pistas} alCambiar={setLimites} />
    </Hoja>
  );
}
