/* La medición guiada, un paso a la vez. Cada medida se guarda al terminarla: si se sale a la mitad, lo que ya se midió queda. */
import { useEffect, useRef, useState } from 'react';
import Icono from '../../../piezas/Icono';
import { medir } from '../cambios';
import { useSalud } from '../contexto';
import { cuantoHace, deAntes, parDe, tocaPulso } from '../cuentas';
import { Encima, Grande } from '../piezas';
import type { Id } from '../tipos';
import Paso, { Cuidado } from './Paso';
import { callar } from './senal';

export default function Medicion({ ids }: { ids: Id[] }) {
  const { datos, hoy, tapar, ir, cambiar } = useSalud();
  useEffect(() => callar, []);
  const [paso, setPaso] = useState(ids.length > 1 ? -1 : 0);
  /** Lo que había antes de empezar: a eso se vuelve al deshacer. */
  const alEmpezar = useRef(datos);
  const midio = useRef(false);
  const id = ids[paso];
  const esLaUltima = paso + 1 === ids.length;

  // El pulso se toma tres mañanas seguidas: si faltan, lo dice.
  const soloPulso = ids.join() === 'pulso';
  const [cual] = useState(() => tocaPulso(datos.tomas, hoy) || (datos.tomas.some((t) => t.pulso) ? 0 : 1));
  const LISTO = !soloPulso ? 'Quedaron tus medidas de hoy' : cual === 1 || cual === 2 ? 'Quedó tu pulso. Mañana otra vez, al despertar' : 'Quedó tu pulso de hoy';

  const acabar = () => {
    tapar();
    // El pulso se toma desde donde se estaba, recién despierto: ahí se queda.
    if (midio.current && !soloPulso) ir('voy');
  };
  const salir = async () => {
    if (midio.current) await cambiar((d) => d, LISTO, alEmpezar.current);
    acabar();
  };
  const guardar = async (n: number) => {
    if (!(await cambiar((d) => medir(d, hoy, { [id]: n }), esLaUltima ? LISTO : undefined, alEmpezar.current))) return;
    midio.current = true;
    if (esLaUltima) acabar();
    else setPaso(paso + 1);
  };
  const antes = id && deAntes(datos.tomas, id, hoy);
  return (
    <Encima titulo="Medirme" alSalir={salir}>
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={salir} aria-label="Salir. Lo que ya mediste queda guardado">
          <Icono nombre="cerrar" />
        </button>
        <div className="sa-van-pasos" role="img" aria-label={paso < 0 ? `${ids.length} medidas` : `Medida ${paso + 1} de ${ids.length}`}>
          {ids.length > 1 && ids.map((x, i) => <i key={x} data-ya={i < paso || undefined} data-va={i === paso || undefined} />)}
        </div>
        {paso >= 0 && ids.length > 1 ? (
          <button type="button" className="enlace" onClick={() => (esLaUltima ? salir() : setPaso(paso + 1))}>
            Saltar
          </button>
        ) : (
          <span className="sa-hueco" />
        )}
      </header>
      {paso < 0 ? (
        <>
          <div className="sa-paso">
            <Grande en={['Antes de', 'empezar']} />
            <ul className="sa-ojo">
              <li>
                <b>Si el médico te pidió no hacer esfuerzo,</b> estas no las hagas.
              </li>
              <li>
                <Cuidado />
              </li>
              <li>
                <b>Ten a la mano</b> una silla sin brazos, contra la pared.
              </li>
            </ul>
          </div>
          <footer className="sa-botones">
            <button type="button" className="boton" onClick={() => setPaso(0)}>
              Empecemos
            </button>
          </footer>
        </>
      ) : (
        <Paso
          key={id}
          id={id}
          antes={antes && { n: antes[id]!, hace: cuantoHace(antes.fecha, hoy) }}
          ultimo={parDe(datos.tomas, id)?.ahora}
          sola={ids.length === 1}
          dice={esLaUltima ? 'Guardar' : 'Guardar y seguir'}
          alSeguir={guardar}
        />
      )}
    </Encima>
  );
}
