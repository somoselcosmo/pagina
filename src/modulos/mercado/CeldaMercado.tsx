import { useCajon } from '../../base/cajon';
import { useContando, useLoVisto } from '../../base/movimiento';
import EnCelda from '../../piezas/EnCelda';
import Bolsa from '../dibujos/Bolsa';
import { cuentas, pasillosDe } from './cuentas';
import { mercado } from './datos';

/** Lo de Mercado que se ve en Inicio: cuántas cosas faltan, y en el contorno de la bolsa, cuánto ya se llevó. */
export default function CeldaMercado() {
  const { todas, llevas, faltan } = cuentas(useCajon(mercado));
  const parte = todas.length ? llevas.length / todas.length : 0;
  const iba = useLoVisto('mercado.parte', parte, 0);
  const cuenta = useContando(faltan.length, useLoVisto('mercado.faltan', faltan.length));
  return (
    <EnCelda
      de="mercado"
      dibujo={<Bolsa parte={parte} desde={iba} cara={!todas.length ? 'dormido' : faltan.length ? 'bien' : 'feliz'} dentro={pasillosDe(llevas)} falta={pasillosDe(faltan)} />}
      dato={!todas.length ? 'Lista vacía' : !faltan.length ? 'Lo llevas todo' : `${cuenta === 1 ? 'Falta' : 'Faltan'} ${cuenta}`}
    />
  );
}
