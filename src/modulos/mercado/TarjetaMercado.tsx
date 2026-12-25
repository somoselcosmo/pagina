import { useMemo } from 'react';
import { useCajon } from '../../base/cajon';
import { cuantos, dinero, enLista } from '../../base/formato';
import { useLoVisto } from '../../base/movimiento';
import Cifra from '../../piezas/Cifra';
import TarjetaModulo from '../../piezas/TarjetaModulo';
import Bolsa from '../dibujos/Bolsa';
import { cuentas, pasillosDe } from './cuentas';
import { mercado } from './datos';
import { loDeSiempre } from './sugerencias';

/** Lo de Mercado que se ve en Inicio, sin entrar al módulo. */
export default function TarjetaMercado({ hoy, ...botones }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const datos = useCajon(mercado);
  const c = cuentas(datos);
  const parte = c.todas.length ? c.llevas.length / c.todas.length : 0;
  const iba = useLoVisto('mercado.parte', parte, 0);
  const faltaban = useLoVisto('mercado.faltan', c.faltan.length);
  const vacia = c.todas.length === 0;
  const { acabando } = useMemo(() => loDeSiempre(datos, hoy), [datos, hoy]);
  const nombres = c.faltan.slice(0, 3).map((x) => x.nombre);
  const mas = c.faltan.length - nombres.length;
  return (
    <TarjetaModulo
      id="mercado"
      accion="Agregar"
      {...botones}
      dibujo={<Bolsa parte={parte} desde={iba} cara={vacia ? 'dormido' : c.faltan.length ? 'bien' : 'feliz'} dentro={pasillosDe(c.llevas)} falta={pasillosDe(c.faltan)} />}
      frente={
        vacia ? (
          <p className="suave">La lista está vacía.</p>
        ) : (
          <>
            <p className="suave">{c.faltan.length === 1 ? 'Falta' : 'Faltan'}</p>
            <Cifra valor={c.faltan.length} desde={faltaban} escribir={String} unidad={c.faltan.length === 1 ? 'cosa' : 'cosas'} tope="2.25rem" />
          </>
        )
      }
    >
      {!vacia && c.faltan.length > 0 && (
        <p>
          {enLista(mas > 0 ? [...nombres, `${mas} más`] : nombres)}.{' '}
          {c.total > 0 && (
            <span className="junto">
              Más o menos <strong>{dinero(c.total)}</strong>.
            </span>
          )}
        </p>
      )}
      {vacia && acabando.length > 0 && (
        <p>
          Se debe estar acabando: <strong>{enLista(acabando.slice(0, 3).map((x) => x.nombre))}</strong>.
        </p>
      )}
      {!vacia && c.faltan.length === 0 && <p>Ya está todo en la bolsa: {cuantos(c.llevas.length, 'cosa', 'cosas')}.</p>}
    </TarjetaModulo>
  );
}
