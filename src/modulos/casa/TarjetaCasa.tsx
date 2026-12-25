import { useEffect, useRef } from 'react';
import { useCajon } from '../../base/cajon';
import { cuantos } from '../../base/formato';
import TarjetaModulo from '../../piezas/TarjetaModulo';
import Casita, { type ControlCasita } from '../dibujos/Casita';
import { alDia, caraDe, cuandoSePueda, faltan, laQueSigue, porTurno } from './cuentas';
import { casa } from './datos';
import { cuando, esVerbo, minuscula } from './textos';

/** Lo que espera para estornudar: que primero se acomode la pantalla. */
const ESTORNUDA_MS = 700;

/** Lo de La casa que se ve en Inicio: si algo ya toca, la casita está empolvada y estornuda. */
export default function TarjetaCasa({ hoy, ...botones }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const { tareas } = useCajon(casa);
  const casita = useRef<ControlCasita>(null);
  const cara = caraDe(tareas, hoy);
  const sucia = cara === 'estornudo';
  useEffect(() => {
    if (!sucia) return;
    const t = setTimeout(() => casita.current?.brincar(), ESTORNUDA_MS);
    return () => clearTimeout(t);
  }, [sucia]);

  const [t] = porTurno(tareas, hoy);
  const otras = tareas.filter((x) => faltan(x, hoy) <= 0).length - 1;
  return (
    <TarjetaModulo
      id="casa"
      accion={laQueSigue(tareas, hoy) ? 'Ya lo hice' : 'Agregar'}
      {...botones}
      dibujo={<Casita parte={alDia(tareas, hoy)} polvo={sucia ? 0.66 : 0} cara={cara} control={casita} />}
      frente={
        t ? (
          <>
            <p className="suave">{sucia ? (esVerbo(t.nombre) ? 'Ya es hora de' : 'Ya toca') : cuandoSePueda(t, hoy) ? 'Cuando puedas, toca' : `Está al día. ${cuando(t, hoy)} toca`}</p>
            <strong className="v-en-inicio">{minuscula(t.nombre)}</strong>
            {otras > 0 && <p className="suave">y {cuantos(otras, 'cosa más', 'cosas más')}</p>}
          </>
        ) : (
          <p className="suave">Dibuja lo que hay en ella, y aquí sale cuándo le toca a cada cosa.</p>
        )
      }
    />
  );
}
