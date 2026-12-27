import { useCajon } from '../../base/cajon';
import { porciento } from '../../base/formato';
import EnCelda from '../../piezas/EnCelda';
import Librito from '../dibujos/Librito';
import type { PropsInicio } from '../ficha';
import { laDeAhora, parteDe, porDevolver } from './cuentas';
import { estanteria } from './datos';

/** Con cuántos días se pone a pensar el librito que hay que devolver algo. */
const PRONTO = 3;

/** Lo de La estantería que se ve en Inicio: cuánto se lleva de lo que se está leyendo o viendo, que es hasta dónde va la cinta. */
export default function CeldaEstanteria({ hoy }: PropsInicio) {
  const { cosas } = useCajon(estanteria);
  const x = laDeAhora(cosas);
  return (
    <EnCelda
      de="estanteria"
      dibujo={<Librito cara={porDevolver(cosas, hoy, PRONTO).length ? 'pensando' : 'bien'} parte={x ? parteDe(x) : cosas.length ? 1 : 0} />}
      dato={x ? `Vas en ${porciento(parteDe(x))}` : cosas.length ? '¿Qué sigue?' : 'Nada aún'}
    />
  );
}
