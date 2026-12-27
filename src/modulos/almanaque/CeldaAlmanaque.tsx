import { useEffect, useRef } from 'react';
import { useCajon } from '../../base/cajon';
import { useAhora } from '../../base/useHoy';
import EnCelda from '../../piezas/EnCelda';
import Almanaquito, { type ControlAlmanaquito } from '../dibujos/Almanaquito';
import type { PropsInicio } from '../ficha';
import { enRojo } from './calendario';
import { useOtros } from './contexto';
import { caraDe, deLaHoja, laDelDia, paraInicio, sinTachar } from './cuentas';
import { almanaque } from './datos';

/** Lo que espera para mecerse: que primero se acomode la pantalla. */
const SE_MECE_MS = 700;

/** Lo de El almanaque que se ve en Inicio: el día, y cuántas cosas quedan en su hoja. Si ya se arrancó la de hoy, la de mañana. */
export default function CeldaAlmanaque({ hoy }: PropsInicio) {
  const datos = useCajon(almanaque);
  const otros = useOtros();
  const fecha = laDelDia(datos, hoy);
  const cosas = deLaHoja(datos, otros, fecha, hoy);
  const deManana = fecha > hoy;
  // Lo de hoy que ya pasó no falta, aunque no se haya tachado: arriba, en «Lo de hoy», tampoco sale.
  const ahora = useAhora();
  const quedan = (deManana ? sinTachar(cosas) : paraInicio(cosas, ahora)).length;
  const cara = caraDe(cosas, fecha);
  const dibujo = useRef<ControlAlmanaquito>(null);
  useEffect(() => {
    if (cara !== 'pesado') return;
    const t = setTimeout(() => dibujo.current?.mecer(), SE_MECE_MS);
    return () => clearTimeout(t);
  }, [cara]);
  return (
    <EnCelda
      de="almanaque"
      dibujo={<Almanaquito dia={Number(fecha.slice(8))} rojo={enRojo(fecha)} cara={cara} parte={cosas.length ? 1 - quedan / cosas.length : 1} control={dibujo} />}
      dato={quedan ? `${quedan} ${deManana ? 'mañana' : 'para hoy'}` : deManana ? 'Mañana, libre' : !cosas.length ? 'Día libre' : sinTachar(cosas).length ? 'Nada más hoy' : 'Todo listo'}
    />
  );
}
