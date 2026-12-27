import { useCajon } from '../../base/cajon';
import { mesDe } from '../../base/fechas';
import { useContando, useLoVisto } from '../../base/movimiento';
import EnCelda from '../../piezas/EnCelda';
import { usePlata } from '../../piezas/plata';
import Marranito from '../dibujos/Marranito';
import type { PropsInicio } from '../ficha';
import { saldo } from './cuentas';
import { finanzas } from './datos';
import { estaVacio } from './leer';
import { marcha } from './ritmo';

/** Lo de Finanzas que se ve en Inicio: cuánto hay, y en el contorno del marranito, lo que queda del mes. */
export default function CeldaFinanzas({ hoy }: PropsInicio) {
  const datos = useCajon(finanzas);
  const m = marcha(datos, mesDe(hoy), hoy);
  const parte = m.estado === 'pasado' ? 1 : m.parte;
  const iba = useLoVisto('finanzas.parte', parte, 0);
  const tienes = saldo(datos, hoy);
  const cuenta = useContando(tienes, useLoVisto('finanzas.saldo', tienes));
  const { plata } = usePlata();
  return (
    <EnCelda
      de="finanzas"
      dibujo={<Marranito parte={parte} desde={iba} cara={m.estado === 'vacio' ? 'dormido' : m.estado === 'pasado' ? 'mal' : 'bien'} />}
      dato={estaVacio(datos) ? 'Nada aún' : plata(cuenta)}
    />
  );
}
