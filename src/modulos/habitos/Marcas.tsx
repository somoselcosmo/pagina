import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useGuardar } from '../../piezas/avisos';
import type { PropsMarcas } from '../ficha';
import { useDatos, type Cambiar } from './contexto';
import { delDia, losQueSalen, RATOS } from './cuentas';
import { habitos } from './datos';
import { contarVuelo, laMatera } from './enInicio';
import Redondel from './Redondel';
import { useMarcar } from './Vuelo';

/** Los que caben en un renglón, con el dedo. */
const CABEN = 5;
/** Lo que se queda uno recién marcado antes de darle su puesto a otro: alcanza a verse la flor, y a devolverlo si fue sin querer. */
const SE_QUEDA_MS = 1600;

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
  const [{ dia, salen, llegaron }, setPuestos] = useState(() => ({ dia: hoy, salen: losQueSalen(enOrden, CABEN), llegaron: [] as string[] }));
  const aLaVista = salen.flatMap((id) => enOrden.find((x) => x.h.id === id) ?? []);
  const demas = enOrden.filter((x) => x.estado !== 'hecho' && !salen.includes(x.h.id)).length;
  const siguen = losQueSalen(enOrden, CABEN, salen);
  // Esto no espera: es otro día, apenas llegaron, o con «+N» ya no caben.
  if (dia !== hoy || (!salen.length && siguen.length) || (demas && salen.length === CABEN)) setPuestos({ dia: hoy, salen: dia === hoy ? siguen : losQueSalen(enOrden, CABEN), llegaron: [] });

  // El que se cumplió le da su puesto a uno que falta y no se ve. Mientras se siga marcando, nada cambia debajo del dedo.
  const grupo = useRef<HTMLDivElement>(null);
  const elegido = useRef(-1);
  const cambian = siguen.join() !== salen.join();
  const comoVan = enOrden.map((x) => `${x.h.id} ${x.lleva}`).join();
  useEffect(() => {
    if (!cambian || llegando) return;
    const t = window.setTimeout(() => {
      elegido.current = [...(grupo.current?.children ?? [])].indexOf(document.activeElement!);
      setPuestos({ dia: hoy, salen: siguen, llegaron: siguen.filter((id) => !salen.includes(id)) });
    }, SE_QUEDA_MS);
    return () => window.clearTimeout(t);
  }, [cambian, llegando, comoVan]);
  // Quien va con el teclado, o con el lector de pantalla, sigue en el mismo puesto.
  useLayoutEffect(() => {
    const boton = grupo.current?.children[elegido.current];
    elegido.current = -1;
    if (boton && boton !== document.activeElement) (boton as HTMLElement).focus({ preventScroll: true });
  }, [salen]);

  if (!aLaVista.length) return null;
  return (
    <div ref={grupo} className="h-marcas modulo-habitos" role="group" aria-label="Marcar los hábitos de hoy">
      {aLaVista.map((x) => (
        <button
          type="button"
          key={x.h.id}
          className={llegaron.includes(x.h.id) ? 'h-llega' : undefined}
          onClick={(e) => marcar(x, e.currentTarget)}
          {...(x.meta > 1 ? { 'aria-label': `${x.h.nombre}: ${x.lleva} de ${x.meta}. ${x.estado === 'hecho' ? 'Quitar uno' : 'Sumar uno'}` } : { role: 'checkbox', 'aria-checked': x.estado === 'hecho', 'aria-label': x.h.nombre })}
        >
          <Redondel h={x.h} hecho={x.estado === 'hecho'} lleva={x.lleva} meta={x.meta} />
        </button>
      ))}
      {demas > 0 && (
        <button type="button" onClick={alAbrir} aria-label={demas > 1 ? `Ver los otros ${demas} que faltan` : 'Ver el otro que falta'}>
          <span className="h-demas">+{demas}</span>
        </button>
      )}
      {vuelos}
    </div>
  );
}
