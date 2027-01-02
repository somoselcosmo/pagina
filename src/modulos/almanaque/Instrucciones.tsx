/* Las instrucciones de Almanaque: escribir algo para un día, arrancar la hoja, el aviso y dónde está cada cosa. */
import { useMemo, useRef, useState } from 'react';
import { entender } from '../../base/entender';
import { mesCorto, mesDe, sumarDias } from '../../base/fechas';
import { useColorDeBarra } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import { useGuardar } from '../../piezas/avisos';
import DondeEsta, { type ParteDelModulo } from '../../piezas/DondeEsta';
import Molde, { DATOS_AQUI, LoImportante, type PasoDeInstrucciones } from '../../piezas/Instrucciones';
import type { PropsInstrucciones } from '../ficha';
import { diaSemana, enRojo, nombreDe } from './calendario';
import { enLimpio, nuevaNota, ponerNota, tachar, type Escrita } from './cambios';
import { Contexto, type EnElAlmanaque } from './contexto';
import { deLaHoja, NADIE } from './cuentas';
import { almanaque } from './datos';
import ElAviso from './ElAviso';
import { Frente, Respaldo } from './HojaDia';
import Taco, { type ControlTaco } from './Taco';
import { aLaHora, cadaCuanto, elDia } from './textos';
import { LARGO, type DatosAlmanaque } from './tipos';

/** El fondo de las instrucciones, para la barra del celular. */
const BARRA = { claro: '#F3EFFC', oscuro: '#141022' };

/** Lo que se escribió, como quedaría guardado. Sin decir qué día, es para hoy. */
function leer(texto: string, hoy: string): Escrita | undefined {
  const e = entender(texto, hoy);
  if (!e.que) return undefined;
  const fecha = e.fecha ?? hoy;
  return enLimpio({ que: e.que, fecha, hora: e.hora ?? '', repite: e.repite ?? '', dias: e.dias ?? [diaSemana(fecha)] });
}

// ---------- Escribir ----------

const EJEMPLOS = ['Odontólogo el jueves a las 3', 'Pagar la luz mañana', 'Sacar la basura cada martes'];
function Escribir({ texto, alEscribir, x, hoy }: { texto: string; alEscribir: (t: string) => void; x?: Escrita; hoy: string }) {
  const fecha = x?.fecha ?? hoy;
  return (
    <>
      <div className="al-papel">
        <textarea rows={2} value={texto} maxLength={LARGO.que + 40} onChange={(e) => alEscribir(e.target.value.replace(/\n/g, ' '))} placeholder="Odontólogo el jueves a las 3" aria-label="Qué vas a anotar" autoComplete="off" autoCapitalize="sentences" enterKeyHint="done" />
        <div className="al-chiquita" data-rojo={enRojo(fecha) || undefined} key={fecha} aria-hidden="true">
          <small>{mesCorto(mesDe(fecha))}</small>
          <b>{Number(fecha.slice(8))}</b>
          <span>{nombreDe(fecha)}</span>
        </div>
      </div>
      <p className="al-entendi" aria-live="polite">
        {x ? (
          <>
            Queda <b>{x.que}</b>, {elDia(x.fecha, hoy)}
            {x.hora && ` ${aLaHora(x.hora)}`}
            {x.repite && `, ${cadaCuanto(x)}`}
            {(!x.hora || x.repite) && '.'}
          </>
        ) : (
          'Aquí ves en qué hoja queda.'
        )}
      </p>
      <div className="al-pastillas ins-propuestas" role="group" aria-label="Ejemplos">
        {EJEMPLOS.map((e) => (
          <button type="button" className="al-pastilla" key={e} aria-pressed={texto === e} onClick={() => alEscribir(texto === e ? '' : e)}>
            {e}
          </button>
        ))}
      </div>
    </>
  );
}

// ---------- Arrancar ----------

const nada = () => {};
/** El taco de verdad, con unos datos que no se guardan. */
function Arrancar({ x, hoy }: { x?: Escrita; hoy: string }) {
  const taco = useRef<ControlTaco>(null);
  const [dia, setDia] = useState(hoy);
  const [datos, setDatos] = useState<DatosAlmanaque>(() => ({ version: 1, notas: [nuevaNota({ que: x?.que ?? 'Pagar la luz', fecha: hoy, hora: '', repite: '', dias: [] })], pegada: hoy, sellos: {} }));
  const valor: EnElAlmanaque = useMemo(
    () => ({ datos, otros: NADIE, hoy, dia, verDia: nada, vista: 'hoja', ir: nada, irA: nada, volver: nada, abrir: nada, dejar: nada, cambiar: async () => false, tachar: (id, hoja) => setDatos((d) => tachar(d, id, hoja)) }),
    [datos, hoy, dia],
  );
  const manana = sumarDias(hoy, 1);
  return (
    <Contexto value={valor}>
      <div className="contenido ins-taco">
        <Taco
          control={taco}
          dia={dia}
          debajo={sumarDias(dia, 1)}
          arrancable={dia === hoy}
          alPasar={nada}
          alArrancar={async () => {
            setDatos((d) => ({ ...d, pegada: manana }));
            setDia(manana);
            return true;
          }}
          pinta={(f) => (f < datos.pegada ? <Respaldo fecha={f} /> : <Frente fecha={f} cosas={deLaHoja(datos, NADIE, f, hoy)} alArrancar={f === hoy ? () => taco.current?.arrancar() : undefined} />)}
        />
      </div>
      <p className="ins-nota" aria-live="polite">
        {dia === hoy ? 'Es una prueba. Tacha lo que ya hiciste con un toque.' : 'Ya está la de mañana. Lo que no tachaste pasó a esta hoja: no se pierde.'}
      </p>
    </Contexto>
  );
}

// ---------- Lo importante, y dónde está cada cosa ----------

const IMPORTANTE = [['alerta', 'No es una alarma', 'El aviso no tiene hora exacta y puede no llegar. Para una medicina o una cita que no puedes perder, pon una alarma en el celular.'], DATOS_AQUI] as const;
const PARTES: readonly ParteDelModulo[] = [
  { texto: 'Hoja', icono: 'hoja', para: 'Lo que toca hoy. De lado la pasas, y hacia abajo la arrancas.' },
  { texto: 'Anotar', icono: 'lapiz', moneda: true, para: 'Escribes qué y cuándo, y queda en la hoja de ese día.' },
  { texto: 'Semana', icono: 'semana', para: 'Los siete días que vienen, para ver cuál está más lleno.' },
];

export default function Instrucciones({ alTerminar, alSalir }: PropsInstrucciones) {
  useColorDeBarra(BARRA);
  const hoy = useHoy();
  const guardar = useGuardar();
  const [texto, setTexto] = useState('');
  const x = leer(texto, hoy);
  const terminar = async () => {
    if (!x || (await guardar(() => almanaque.cambiar((d) => ponerNota(d, nuevaNota(x)))))) alTerminar();
  };
  const pasos: PasoDeInstrucciones[] = [
    { id: 'escribir', titulo: 'Escríbelo como lo dirías', dice: 'Almanaque entiende el día y la hora, y lo pone en su hoja.', que: <Escribir texto={texto} alEscribir={setTexto} x={x} hoy={hoy} />, boton: x ? undefined : 'Ahora no' },
    { id: 'arrancar', titulo: 'Cada día se arranca una hoja', dice: 'Jálala hacia abajo con el dedo.', que: <Arrancar x={x} hoy={hoy} /> },
    {
      id: 'importante',
      titulo: 'Un aviso al día, si quieres',
      dice: 'Te dice lo que toca, aunque la app esté cerrada.',
      que: (
        <>
          <LoImportante cosas={IMPORTANTE} />
          <ElAviso hoy={hoy} corto />
        </>
      ),
      importante: true,
      boton: 'Entendido',
    },
    {
      id: 'donde',
      titulo: 'Dónde está cada cosa',
      dice: 'Toca los botones para ver qué hay en cada parte.',
      que: (
        <DondeEsta de="Almanaque" partes={PARTES}>
          <p className="ins-nota">Lo que toca en tus otros módulos sale solo en la hoja, con su sello.</p>
        </DondeEsta>
      ),
      boton: 'Entrar a Almanaque',
    },
  ];
  return <Molde pasos={pasos} alTerminar={() => void terminar()} alSalir={alSalir} />;
}
