import { useCajon } from '../../base/cajon';
import EnCelda from '../../piezas/EnCelda';
import Cometa from '../dibujos/Cometa';
import type { PropsInicio } from '../ficha';
import { climaDe, CLIMAS } from './climas';
import { colaDe } from './cuentas';
import { animo } from './datos';

/** Lo de Ánimo que se ve en Inicio: el cielo de hoy o, si la persona la cerró, una cortina que no deja saber nada. */
export default function CeldaAnimo({ hoy }: PropsInicio) {
  const { marcas, cortina } = useCajon(animo);
  if (cortina) {
    return (
      <EnCelda
        de="animo"
        dibujo={
          <span className="a-ventanita">
            <i className="a-palo" />
            <i className="a-cortina" />
            <i className="a-cortina" />
          </span>
        }
        dato="Con cortina"
      />
    );
  }
  const ultima = marcas.findLast((m) => m.fecha === hoy);
  return <EnCelda de="animo" dibujo={<Cometa clima={ultima ? climaDe(ultima) : 'despejado'} cola={colaDe(marcas, hoy)} />} dato={ultima ? CLIMAS[climaDe(ultima)].nombre : '¿Cómo vas?'} />;
}
