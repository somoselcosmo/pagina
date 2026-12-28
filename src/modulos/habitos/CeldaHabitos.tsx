import { useContando, useLoVisto } from '../../base/movimiento';
import EnCelda from '../../piezas/EnCelda';
import Matera from '../dibujos/Matera';
import type { PropsInicio } from '../ficha';
import { useDatos } from './contexto';
import { delDia, todoListo } from './cuentas';
import { laMatera, useVuelo } from './enInicio';
import { materaDe } from './flores';
import { activos, grietasDe } from './losHuecos';

/** Lo de Hábitos que se ve en Inicio: cuántos van hoy. Se marcan arriba, en «Lo de hoy», y la flor vuela hasta esta matera. */
export default function CeldaHabitos({ hoy }: PropsInicio) {
  const datos = useDatos(hoy);
  const { llegando, sonrie } = useVuelo();
  const dia = delDia(datos, hoy, hoy);
  const hay = datos.habitos.some((h) => !h.hasta) || activos(datos.huecos).length > 0;
  const parte = dia.total ? dia.hechos / dia.total : 0;
  const iba = useLoVisto('habitos.parte', parte, 0);
  const cuenta = useContando(dia.hechos, useLoVisto('habitos.hechos', dia.hechos));
  return (
    <EnCelda
      de="habitos"
      dibujo={
        <span ref={laMatera.sitio} className={llegando ? 'h-llegando' : undefined}>
          <Matera flores={materaDe(datos, hoy, hoy)} grietas={grietasDe(datos.huecos, hoy, hoy)} parte={parte} desde={iba} cara={!hay ? 'dormido' : todoListo(dia) || sonrie ? 'feliz' : 'bien'} control={laMatera.control} />
        </span>
      }
      dato={!hay ? 'Nada aún' : !dia.total ? 'Hoy, sin afán' : `${cuenta} de ${dia.total}`}
    />
  );
}
