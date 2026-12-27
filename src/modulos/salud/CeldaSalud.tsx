import { useMemo } from 'react';
import { useCajon } from '../../base/cajon';
import { useContando, useLoVisto } from '../../base/movimiento';
import EnCelda from '../../piezas/EnCelda';
import Corredor from '../dibujos/Corredor';
import type { PropsInicio } from '../ficha';
import { cifra, minutos, semanas } from './cuentas';
import { salud } from './datos';

/** Lo de Salud que se ve en Inicio: los minutos de esta semana. Nada de lo que se midió ni de lo del médico: Inicio lo ve cualquiera. */
export default function CeldaSalud({ hoy }: PropsInicio) {
  const { movs } = useCajon(salud);
  const llevo = useMemo(() => minutos(semanas(movs, hoy).at(-1)!.dias), [movs, hoy]);
  const cuenta = useContando(llevo, useLoVisto('salud', llevo));
  return <EnCelda de="salud" dibujo={<Corredor />} dato={`${cifra(cuenta)} min`} />;
}
