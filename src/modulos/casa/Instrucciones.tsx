/* Las instrucciones de Casa: qué hay en la casa, cuándo se hizo la última vez, pasar el trapo y dónde está cada cosa. */
import { useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { mayuscula } from '../../base/fechas';
import { useColorDeBarra } from '../../base/tema';
import { useDeNoche, useHoy } from '../../base/useHoy';
import { useGuardar } from '../../piezas/avisos';
import DondeEsta, { type ParteDelModulo } from '../../piezas/DondeEsta';
import Molde, { type PasoDeInstrucciones } from '../../piezas/Instrucciones';
import type { PropsInstrucciones } from '../ficha';
import { ponerTarea } from './cambios';
import { BARRA } from './contexto';
import { Suelta } from './Cosas';
import { casa } from './datos';
import { CUANDO_FUE, nuevaDe, tareaDe, type Nueva } from './nueva';
import Pastillas from './Pastillas';
import { SURTIDO } from './surtido';
import { cadaCuanto } from './textos';
import { COSA_IDS, type IdCosa } from './tipos';
import Trapo, { type ControlTrapo } from './Trapo';

// ---------- Qué hay ----------

function QueHay({ hay, nuevas, alTocar }: { hay: readonly IdCosa[]; nuevas: readonly Nueva[]; alTocar: (id: IdCosa) => void }) {
  return (
    <div className="ins-cosas" role="group" aria-label="Lo que hay en la casa">
      {hay.map((id) => (
        <button type="button" key={id} aria-pressed={nuevas.some((n) => n.cosa === id)} onClick={() => alTocar(id)}>
          <Suelta id={id} polvo={0} />
          {SURTIDO[id].nombre}
        </button>
      ))}
    </div>
  );
}

// ---------- Cuándo fue la última vez ----------

function Cuando({ nuevas, alCambiar }: { nuevas: readonly Nueva[]; alCambiar: (n: Nueva) => void }) {
  return (
    <ul className="ins-cuando">
      {nuevas.map((n) => (
        <li key={n.cosa}>
          <div>
            <Suelta id={n.cosa} polvo={0} />
            <span>
              <strong>{n.nombre}</strong>
              {mayuscula(cadaCuanto(n.cada))}
            </span>
          </div>
          <Pastillas etiqueta={`${n.nombre}: cuándo fue la última vez`} opciones={CUANDO_FUE} valor={n.cuando} alEscoger={(cuando) => alCambiar({ ...n, cuando })} />
        </li>
      ))}
    </ul>
  );
}

// ---------- El trapo ----------

function PasarElTrapo({ id }: { id: IdCosa }) {
  const noche = useDeNoche();
  const trapo = useRef<ControlTrapo>(null);
  const [limpia, setLimpia] = useState(false);
  return (
    <>
      <Trapo id={id} noche={noche} polvo={0.85} tarde control={trapo} alTerminar={() => setLimpia(true)} />
      <p className="ins-nota" aria-live="polite">
        {limpia ? '¡Quedó brillando! Se vuelve a empolvar sola, a medida que se acerca el día en que toca otra vez.' : 'Es una prueba. De verdad lo haces después de limpiar, y ahí mismo dices quién lo hizo y cuánto costó.'}
      </p>
      {!limpia && (
        <button type="button" className="enlace" onClick={() => trapo.current?.solo()}>
          Que limpie solo
        </button>
      )}
    </>
  );
}

// ---------- Dónde está cada cosa ----------

const PARTES: readonly ParteDelModulo[] = [
  { texto: 'Casa', icono: 'casa', para: 'Tu casa por dentro. Lo que está empolvado ya toca: lo tocas y le pasas el trapo.' },
  { texto: 'Agregar', icono: 'mas', moneda: true, para: 'Algo más que haya que hacer, y cada cuánto.' },
  { texto: 'Nevera', icono: 'nevera', para: 'Las garantías de lo que compraste, y los teléfonos de quien arregla.' },
];

export default function Instrucciones({ alTerminar, alSalir }: PropsInstrucciones) {
  useColorDeBarra(BARRA);
  const datos = useCajon(casa);
  const hoy = useHoy();
  const guardar = useGuardar();
  /** Lo que todavía no está. «Otras cosas» se agrega adentro, porque hay que escribirlo. */
  const [hay] = useState(() => COSA_IDS.filter((id) => id !== 'otros' && !datos.tareas.some((t) => t.cosa === id)));
  const [nuevas, setNuevas] = useState<readonly Nueva[]>([]);
  const terminar = async () => {
    if (!nuevas.length || (await guardar(() => casa.cambiar((d) => nuevas.reduce((x, n) => ponerTarea(x, tareaDe(n, hoy)), d))))) alTerminar();
  };
  const pasos: PasoDeInstrucciones[] = [
    ...(hay.length
      ? [
          {
            id: 'hay',
            titulo: '¿Qué hay en tu casa?',
            dice: 'Toca lo que tengas. Casa se acuerda de cuándo hay que limpiarlo o revisarlo.',
            que: <QueHay hay={hay} nuevas={nuevas} alTocar={(id) => setNuevas(nuevas.some((n) => n.cosa === id) ? nuevas.filter((n) => n.cosa !== id) : [...nuevas, nuevaDe(id, false)])} />,
            boton: nuevas.length ? undefined : 'Ahora no',
          },
        ]
      : []),
    ...(nuevas.length
      ? [
          {
            id: 'cuando',
            titulo: '¿Cuándo fue la última vez?',
            dice: 'Más o menos sirve. De ahí sale cuándo toca otra vez.',
            que: <Cuando nuevas={nuevas} alCambiar={(n) => setNuevas(nuevas.map((x) => (x.cosa === n.cosa ? n : x)))} />,
          },
        ]
      : []),
    { id: 'trapo', titulo: 'Cuando lo hagas, pásale el trapo', dice: 'Con el dedo, hasta que brille.', que: <PasarElTrapo id={nuevas[0]?.cosa ?? 'nevera'} /> },
    { id: 'donde', titulo: 'Dónde está cada cosa', dice: 'Toca los botones para ver qué hay en cada parte.', que: <DondeEsta de="Casa" partes={PARTES} />, boton: 'Entrar a Casa' },
  ];
  return <Molde pasos={pasos} alTerminar={() => void terminar()} alSalir={alSalir} />;
}
