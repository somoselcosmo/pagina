/* Una medida, de principio a fin: se lee cómo es, corre el tiempo y queda el número. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSinApagarse } from '../../../base/despierta';
import { conMetro, conPulso, laSilla, plancha, silla, type Actividad } from '../actividades';
import { compara, SUAVES } from '../cuentas';
import { Quieto } from '../Dibujo';
import Escena from '../Escena';
import { Queda, Trazos } from '../Medida';
import Metro, { parteDe, tieneRegla } from '../Metro';
import { MasMenos } from '../piezas';
import { POSE } from '../poses';
import { MEDIDA, queQuiereDecir } from '../textos';
import { TOPE, type Id } from '../tipos';
import { Aguante, CuentaAtras, DURA, Latidos, Silla, type Antes } from './enVivo';
import { avisa } from './senal';

type Fase = 'lee' | 'cuenta' | 'corre' | 'queda';
/** Lo que se propone la primera vez. */
const EMPIEZA: Record<Id, number> = { pulso: 72, silla: 14, plancha: 30, cintura: 85 };
/** Lo que ocupan la barra de arriba y el botón de abajo. */
const LO_FIJO = 130;
/** Qué parte de lo que queda ocupa el cuerpo, hasta cuántos pixeles, y cuánto aire lleva encima. */
const CUADRO: Record<Id, { parte: number; tope: number; cielo: number; en: number }> = {
  pulso: { parte: 0.3, tope: 216, cielo: 0.86, en: 0.46 },
  silla: { parte: 0.3, tope: 216, cielo: 1.06, en: 0.46 },
  plancha: { parte: 0.46, tope: 270, cielo: 0.42, en: 0.5 },
  cintura: { parte: 0.265, tope: 190, cielo: 1, en: 0.5 },
};
/** Lo que hay que saber antes de una que pide fuerza. */
export const Cuidado = () => (
  <>
    <b>Para</b> si algo te duele, te mareas o te falta el aire.
  </>
);
/** De 0 a 1 y de vuelta. */
const vaiven = (t: number, dura: number) => (1 - Math.cos((2 * Math.PI * t) / dura)) / 2;

interface Props {
  id: Id;
  antes?: Antes;
  /** El último número que se anotó: de ahí se empieza a corregir */
  ultimo?: number;
  /** Se mide solo esta: nadie avisó antes de empezar */
  sola: boolean;
  /** Lo que dice el botón de guardar */
  dice: string;
  alSeguir: (n: number) => void;
}
export default function Paso({ id, antes, ultimo, sola, dice, alSeguir }: Props) {
  const m = MEDIDA[id];
  const [fase, setFase] = useState<Fase>(id === 'cintura' ? 'queda' : 'lee');
  const [n, setN] = useState(ultimo ?? EMPIEZA[id]);
  const [pocos, setPocos] = useState(false);
  const [toques, setToques] = useState(0);
  const empezo = useRef(0);
  // En la silla y en la plancha nadie toca la pantalla: si se apaga, tampoco suena.
  useSinApagarse(fase === 'cuenta' || fase === 'corre');
  const veces = antes?.n;
  const viva = useMemo((): Pick<Actividad, 'en' | 'cosas' | 'foto' | 'avanza' | 'soloEje'> => {
    const quieta = { foto: 0, avanza: 0, soloEje: true };
    if (id === 'pulso') return { ...quieta, en: conPulso, cosas: laSilla };
    if (id === 'plancha') return { ...quieta, en: (t) => plancha(Math.sin(t * 1.9)) };
    if (id === 'cintura') return { ...quieta, en: conMetro };
    // Mientras corre el tiempo es el cuerpo de la otra vez, a su ritmo. Si no hay, espera sentado.
    const sube = (t: number) => (!empezo.current ? vaiven(t, 2.8) : veces ? vaiven((performance.now() - empezo.current) / 1000, DURA / veces) : 0);
    return { ...quieta, en: (t) => silla(sube(t)), cosas: laSilla };
  }, [id, veces]);

  // Al pasar de una parte a otra se va el botón que se tocó: se sigue leyendo desde el título.
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => titulo.current!.focus({ preventScroll: true }), [fase]);

  const pasaA = (f: Fase) => {
    empezo.current = f === 'corre' ? performance.now() : 0;
    setFase(f);
  };
  const listo = (cuantos?: number) => {
    setPocos(!cuantos);
    if (cuantos) setN(Math.min(TOPE[id][1], Math.max(TOPE[id][0], cuantos)));
    pasaA(cuantos ? 'queda' : 'lee');
  };
  const empezar = () => {
    avisa();
    setPocos(false);
    pasaA(id === 'pulso' ? 'corre' : 'cuenta');
  };
  const cambio = antes && compara(id, antes.n, n);
  const quiereDecir = queQuiereDecir(id, n, !antes);
  const { parte, tope, cielo, en } = CUADRO[id];
  const alto = Math.min((window.innerHeight - LO_FIJO) * parte, tope);
  return (
    <>
      <div className="sa-paso" data-sombra={(fase === 'corre' && id === 'silla' && !!antes) || undefined} data-par={fase === 'corre' && id === 'pulso' ? toques % 2 : undefined}>
        <h2 ref={titulo} tabIndex={-1}>
          {m.titulo}
        </h2>
        {id === 'cintura' ? (
          <div className="sa-escena sa-con-metro" style={{ height: alto }}>
            <Quieto {...POSE.cintura} className="yo" lineas={7} />
          </div>
        ) : (
          <Escena que={viva} alto={alto} cielo={cielo} en={en} sigue />
        )}
        {fase === 'lee' && (
          <>
            {pocos && (
              <p className="sa-como sa-otra" role="alert">
                No alcancé a contar suficientes latidos. Inténtalo otra vez.
              </p>
            )}
            <ol className="sa-ojo">
              {sola && !SUAVES.includes(id) && (
                <li>
                  <Cuidado /> Si el médico te pidió no hacer esfuerzo, esta no la hagas.
                </li>
              )}
              {m.como.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ol>
          </>
        )}
        {fase === 'cuenta' && <CuentaAtras de={id === 'plancha' ? 5 : 3} alFin={() => pasaA('corre')} />}
        {fase === 'corre' && id === 'plancha' && <Aguante antes={antes} alFin={listo} />}
        {fase === 'corre' && id === 'silla' && <Silla antes={antes} alFin={() => pasaA('queda')} />}
        {fase === 'corre' && id === 'pulso' && <Latidos antes={antes} alFin={listo} alTocar={() => setToques((t) => t + 1)} />}
        {fase === 'queda' && (
          <>
            {id === 'cintura' && <p className="sa-como">{m.como.join(' ')}</p>}
            {id === 'silla' && <p className="sa-como sa-otra">¿Cuántas veces te paraste?</p>}
            <MasMenos n={n} de={m.unidad} que={m.toque} paso={parteDe(id)} min={TOPE[id][0]} max={TOPE[id][1]} alCambiar={setN} />
            {tieneRegla(id) && <Metro id={id} n={n} alCambiar={setN} />}
            {quiereDecir && <p className="sa-como">{quiereDecir}</p>}
            {cambio && (
              <div className="sa-medida" data-corre>
                <span className="sa-medida-dice">
                  <strong>Contra hace {antes.hace}</strong>
                  <Queda queda={cambio.queda} />
                  <span>{cambio.dice}</span>
                </span>
                <Trazos id={id} antes={antes.n} ahora={n} hace={antes.hace} />
              </div>
            )}
          </>
        )}
      </div>
      <footer className="sa-botones">
        {fase === 'lee' && (
          <button type="button" className="boton" onClick={empezar}>
            {id === 'plancha' ? 'Empezar' : 'Empezar los 30 segundos'}
          </button>
        )}
        {fase === 'queda' && (
          <>
            <button type="button" className="boton" onClick={() => alSeguir(n)}>
              {dice}
            </button>
            {id !== 'cintura' && (
              <button type="button" className="enlace" onClick={() => pasaA('lee')}>
                Repetir
              </button>
            )}
          </>
        )}
      </footer>
    </>
  );
}
