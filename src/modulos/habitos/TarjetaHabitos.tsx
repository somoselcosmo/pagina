import { useCallback, useRef, useState } from 'react';
import { useLoVisto } from '../../base/movimiento';
import { useGuardar } from '../../piezas/avisos';
import Cifra from '../../piezas/Cifra';
import TarjetaModulo from '../../piezas/TarjetaModulo';
import Matera from '../dibujos/Matera';
import { useDatos, useSinEncoger, type Cambiar } from './contexto';
import { delDia, RATOS, todoListo } from './cuentas';
import { habitos } from './datos';
import { materaDe } from './flores';
import Redondel from './Redondel';
import { algunos } from './textos';
import { useMarcar } from './Vuelo';

/** Los que caben en un renglón, con el dedo. */
const CABEN = 5;

/** Lo de Hábitos que se ve en Inicio. Los redondeles se marcan ahí mismo, sin entrar. */
export default function TarjetaHabitos({ hoy, ...botones }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const datos = useDatos(hoy);
  const guardar = useGuardar({ seguidos: true });
  const cambiar = useCallback<Cambiar>((hacer) => guardar(() => habitos.cambiar(hacer)), [guardar]);
  const sitio = useRef<HTMLDivElement>(null);
  const { marcar, vuelos, control, sonrie } = useMarcar(hoy, cambiar, sitio);
  const textos = useSinEncoger();

  const dia = delDia(datos, hoy, hoy);
  const listo = todoListo(dia);
  const parte = dia.total ? dia.hechos / dia.total : 0;
  const iba = useLoVisto('habitos.parte', parte, 0);
  const llevaba = useLoVisto('habitos.hechos', dia.hechos);
  const faltan = dia.filas.filter((x) => x.estado === 'falta').map((x) => x.h.nombre);
  const hay = datos.habitos.some((h) => !h.hasta);

  const enOrden = RATOS.flatMap((r) => dia.filas.filter((x) => x.h.rato === r.id));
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

  return (
    <TarjetaModulo
      id="habitos"
      accion="Sembrar"
      {...botones}
      dibujo={
        <div ref={sitio} className={`h-sitio${vuelos.length ? ' h-llegando' : ''}`}>
          <Matera flores={materaDe(datos, hoy, hoy)} parte={parte} desde={iba} cara={!hay ? 'dormido' : listo || sonrie ? 'feliz' : 'bien'} control={control} />
        </div>
      }
      frente={
        !hay ? (
          <p className="suave">Todavía no has sembrado nada.</p>
        ) : !dia.total ? (
          <p className="suave">Hoy no hay afán.</p>
        ) : (
          <div ref={textos}>
            <p className="suave">Hoy llevas</p>
            <Cifra valor={dia.hechos} desde={llevaba} escribir={String} unidad={`de ${dia.total}`} tope="2.25rem" />
            <p className="h-faltan">{listo ? <b>¡Todo listo por hoy!</b> : `${faltan.length === 1 ? 'Falta' : 'Faltan'} ${algunos(faltan)}.`}</p>
          </div>
        )
      }
      abajo={
        aLaVista.length > 0 && (
          <div className="h-marcas" role="group" aria-label="Marcar los de hoy">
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
              <button type="button" onClick={botones.alAbrir} aria-label={`Ver ${demas} más`}>
                <span className="h-demas">+{demas}</span>
              </button>
            )}
          </div>
        )
      }
    >
      {vuelos}
    </TarjetaModulo>
  );
}
