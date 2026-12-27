/* La medición guiada, un paso a la vez. Cada medida se guarda al terminarla: si se sale a la mitad, lo que ya se midió queda. */
import { useEffect, useRef, useState } from 'react';
import { useSinApagarse } from '../../../base/despierta';
import Icono from '../../../piezas/Icono';
import { medir } from '../cambios';
import { useSalud } from '../contexto';
import { cuantoHace, deAntes, parDe } from '../cuentas';
import { Encima, Grande } from '../piezas';
import type { Id } from '../tipos';
import Paso from './Paso';
import { callar } from './senal';

const LISTO = 'Quedaron tus medidas de hoy';

export default function Medicion({ ids }: { ids: Id[] }) {
  const { datos, hoy, tapar, ir, cambiar } = useSalud();
  // En la silla y en la plancha nadie toca la pantalla: si se apaga, tampoco suena.
  useSinApagarse();
  useEffect(() => callar, []);
  const [lista, setLista] = useState(ids);
  const [paso, setPaso] = useState(ids.length > 1 ? -1 : 0);
  /** Lo que había antes de empezar: a eso se vuelve al deshacer. */
  const alEmpezar = useRef(datos);
  const midio = useRef(false);
  const id = lista[paso];
  const esLaUltima = paso + 1 === lista.length;

  const acabar = () => {
    tapar();
    if (midio.current) ir('voy');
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
        <div className="sa-van-pasos" role="img" aria-label={paso < 0 ? `${lista.length} medidas` : `Medida ${paso + 1} de ${lista.length}`}>
          {lista.length > 1 && lista.map((x, i) => <i key={x} data-ya={i < paso || undefined} data-va={i === paso || undefined} />)}
        </div>
        {paso >= 0 && lista.length > 1 ? (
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
                <b>Si el médico te pidió no hacer esfuerzo,</b> haz solo el pulso y la cintura.
              </li>
              <li>
                <b>Para</b> si algo te duele, te mareas o te falta el aire.
              </li>
              <li>
                <b>Ten a la mano</b> una silla sin brazos, contra la pared, y un metro.
              </li>
              <li>
                <b>Descansa 10 minutos</b> en la silla. El pulso va primero, por eso.
              </li>
            </ul>
          </div>
          <footer className="sa-botones">
            <button type="button" className="boton" onClick={() => setPaso(0)}>
              Ya descansé, empecemos
            </button>
            <button
              type="button"
              className="boton boton-suave"
              onClick={() => {
                setLista(['pulso', 'cintura']);
                setPaso(0);
              }}
            >
              Solo pulso y cintura
            </button>
          </footer>
        </>
      ) : (
        <Paso
          key={id}
          id={id}
          antes={antes && { n: antes[id]!, hace: cuantoHace(antes.fecha, hoy) }}
          ultimo={parDe(datos.tomas, id)?.ahora}
          dice={esLaUltima ? 'Guardar' : 'Guardar y seguir'}
          alSeguir={guardar}
        />
      )}
    </Encima>
  );
}
