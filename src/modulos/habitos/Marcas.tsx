import { useCallback, useEffect, useState } from 'react';
import { useGuardar } from '../../piezas/avisos';
import type { PropsMarcas } from '../ficha';
import { useDatos, type Cambiar } from './contexto';
import { delDia, RATOS } from './cuentas';
import { habitos } from './datos';
import { contarVuelo, laMatera } from './enInicio';
import Redondel from './Redondel';
import { useMarcar } from './Vuelo';

/** Los que caben en un renglón, con el dedo. */
const CABEN = 5;

/** Los hábitos de hoy en «Lo de hoy»: se marcan ahí mismo, sin entrar. */
export default function Marcas({ hoy, alAbrir }: PropsMarcas) {
  const datos = useDatos(hoy);
  const guardar = useGuardar({ seguidos: true });
  const cambiar = useCallback<Cambiar>((hacer) => guardar(() => habitos.cambiar(hacer)), [guardar]);
  const { marcar, vuelos, sonrie } = useMarcar(hoy, cambiar, laMatera.sitio, laMatera.control);
  const llegando = vuelos.length > 0;
  useEffect(() => contarVuelo({ llegando, sonrie }), [llegando, sonrie]);
  useEffect(() => () => contarVuelo({ llegando: false, sonrie: false }), []);

  const { filas } = delDia(datos, hoy, hoy);
  const enOrden = RATOS.flatMap((r) => filas.filter((x) => x.h.rato === r.id));
  // Si no caben todos, salen los que faltan. Se escogen al llegar a Inicio: al marcar uno, ninguno se mueve.
  const [[elDia, escogidos], setEscogidos] = useState(() => [hoy, primeros()]);
  function primeros() {
    if (enOrden.length <= CABEN) return null;
    const l = [...enOrden.filter((x) => x.estado !== 'hecho'), ...enOrden.filter((x) => x.estado === 'hecho')];
    return l.slice(0, CABEN - 1).map((x) => x.h.id);
  }
  if (elDia !== hoy || (!escogidos && enOrden.length > CABEN)) setEscogidos([hoy, primeros()]);
  const aLaVista = escogidos ? enOrden.filter((x) => escogidos.includes(x.h.id)) : enOrden.slice(0, CABEN);
  const demas = enOrden.length - aLaVista.length;

  if (!aLaVista.length) return null;
  return (
    <div className="h-marcas modulo-habitos" role="group" aria-label="Marcar los hábitos de hoy">
      {aLaVista.map((x) => (
        <button
          type="button"
          key={x.h.id}
          onClick={(e) => marcar(x, e.currentTarget)}
          {...(x.meta > 1 ? { 'aria-label': `${x.h.nombre}: ${x.lleva} de ${x.meta}. ${x.estado === 'hecho' ? 'Quitar uno' : 'Sumar uno'}` } : { role: 'checkbox', 'aria-checked': x.estado === 'hecho', 'aria-label': x.h.nombre })}
        >
          <Redondel h={x.h} hecho={x.estado === 'hecho'} lleva={x.lleva} meta={x.meta} />
        </button>
      ))}
      {demas > 0 && (
        <button type="button" onClick={alAbrir} aria-label={`Ver ${demas} más`}>
          <span className="h-demas">+{demas}</span>
        </button>
      )}
      {vuelos}
    </div>
  );
}
