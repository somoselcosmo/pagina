import { useEffect, useRef } from 'react';
import { useCajon } from '../../base/cajon';
import EnCelda from '../../piezas/EnCelda';
import Casita, { type ControlCasita } from '../dibujos/Casita';
import type { PropsInicio } from '../ficha';
import { alDia, caraDe, faltan } from './cuentas';
import { casa } from './datos';

/** Lo que espera para estornudar: que primero se acomode la pantalla. */
const ESTORNUDA_MS = 700;

/** Lo de La casa que se ve en Inicio: cuántas cosas ya tocan. Si hay alguna, la casita está empolvada y estornuda. */
export default function CeldaCasa({ hoy }: PropsInicio) {
  const { tareas } = useCajon(casa);
  const casita = useRef<ControlCasita>(null);
  const cara = caraDe(tareas, hoy);
  const sucia = cara === 'estornudo';
  useEffect(() => {
    if (!sucia) return;
    const t = setTimeout(() => casita.current?.brincar(), ESTORNUDA_MS);
    return () => clearTimeout(t);
  }, [sucia]);
  const tocan = tareas.filter((t) => faltan(t, hoy) <= 0).length;
  return (
    <EnCelda
      de="casa"
      dibujo={<Casita parte={alDia(tareas, hoy)} polvo={sucia ? 0.66 : 0} cara={cara} control={casita} />}
      dato={!tareas.length ? 'Nada aún' : tocan ? `${tocan} por hacer` : 'Al día'}
    />
  );
}
