/* Anotar lo que ya hice: se escoge qué, se lleva el cuerpo hasta los minutos y listo. */
import { useLayoutEffect, useRef, useState } from 'react';
import { mayuscula, sumarDias } from '../../../base/fechas';
import { CampoFecha } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Segmento from '../../../piezas/Segmento';
import { anotar, borrar, corregir, descartar, loAnotado, terminar, type LoSuyo } from '../cambios';
import { useSalud } from '../contexto';
import { loQueVa, reloj } from '../cuentas';
import { Haciendo } from '../Hechos';
import { Chips, MasMenos } from '../piezas';
import { comoSuele, QUE } from '../ques';
import { dia, elDia, HABLA } from '../textos';
import { COMOS, QUES, type Que } from '../tipos';
import Pista from './Pista';

const MINI: [number, number] = [0.92, 1.22];
/** Lo que se propone la primera vez, y hasta cuánto se puede poner. */
const [DE_UNA, MAXIMO] = [30, 600];
const COMO = COMOS.map((valor) => ({ valor, texto: mayuscula(valor) }));

interface Props {
  /** Sin él, es uno nuevo */
  id?: string;
  /** El día en que empieza escogido, si no es hoy */
  fecha?: string;
  borrador?: LoSuyo;
  /** Se quedó prendido: se pregunta cuánto fue de verdad */
  cronometro?: boolean;
  alCerrar: () => void;
}
export default function HojaAnotar({ id, fecha, borrador, cronometro, alCerrar }: Props) {
  const { datos, hoy, que: escogida, setQue, cambiar, dejar } = useSalud();
  // Lo que se corrige se queda como estaba al abrir, aunque se quite.
  const [era] = useState(() => datos.movs.find((m) => m.id === id));
  const [marcha] = useState(() => (cronometro ? datos.marcha : null));
  const [lleva] = useState(() => marcha && reloj(loQueVa(marcha, Date.now())));
  const loDeSiempre = (que: Que) => ({ que, min: datos.movs.findLast((m) => m.que === que && m.min)?.min ?? DE_UNA, como: comoSuele(que) }) as const;
  const [primero] = useState<LoSuyo>(() => {
    if (era) return { fecha: era.fecha, que: era.que, min: era.min || loDeSiempre(era.que).min, como: era.como };
    const deMarcha = marcha && loAnotado(datos, Date.now());
    return deMarcha ? { ...deMarcha, ...loDeSiempre(deMarcha.que) } : { fecha: fecha ?? hoy, ...loDeSiempre(escogida) };
  });
  const [x, setX] = useState(borrador ?? primero);
  const pon = (y: Partial<LoSuyo>) => setX((antes) => ({ ...antes, ...y }));
  const aMedias = JSON.stringify(x) !== JSON.stringify(primero);

  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(hoy, -i));
  const [otroDia, setOtroDia] = useState(!dias.includes(x.fecha));

  // La que está escogida se ve desde el principio.
  const lista = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const [l, b] = [lista.current!, lista.current!.querySelector<HTMLElement>('[aria-pressed=true]')!];
    l.scrollLeft = b.offsetLeft - l.offsetLeft - (l.clientWidth - b.offsetWidth) / 2;
  }, []);

  const cerrar = () => {
    if (aMedias) dejar({ que: 'anotar', id, fecha, borrador: x, ...(cronometro && { cronometro }) });
    alCerrar();
  };
  const guardar = async () => {
    const hizo = `${QUE[x.que].hizo} ${x.min} ${x.min === 1 ? 'minuto' : 'minutos'} ${elDia(x.fecha, hoy)}`;
    const quedo = await (era ? cambiar((d) => corregir(d, era.id, x), 'Quedó corregido') : cambiar((d) => (marcha ? terminar(d, x) : anotar(d, x)), hizo));
    if (!quedo) return;
    setQue(x.que);
    alCerrar();
  };
  const quitar = async () => {
    if (await (era ? cambiar((d) => borrar(d, era.id), 'Quedó borrado') : cambiar(descartar, 'No quedó anotado'))) alCerrar();
  };
  return (
    <Hoja
      titulo={era ? 'Corregir lo que anotaste' : marcha ? '¿Cuánto fue?' : '¿Qué hiciste?'}
      subtitulo={marcha && `El cronómetro va en ${lleva}. Parece que se quedó prendido.`}
      clase="modulo-salud"
      alCerrar={cerrar}
      aMedias={aMedias}
      pie={
        <>
          <button type="button" className="boton" onClick={guardar}>
            {era ? 'Guardar' : `Anotar ${x.min} min`}
          </button>
          {(era || marcha) && (
            <button type="button" className={`enlace${era ? ' sa-borrar' : ''}`} onClick={quitar}>
              {era ? 'Borrar' : 'No anotarlo'}
            </button>
          )}
        </>
      }
    >
      <div className="sa-ques" ref={lista} role="group" aria-label="Qué hiciste">
        {QUES.map((q) => (
          <button
            type="button"
            key={q}
            aria-pressed={q === x.que}
            onClick={(e) => {
              pon(era || marcha ? { que: q } : loDeSiempre(q));
              e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }}
          >
            <Haciendo que={q} cuadro={MINI} />
            <span>{QUE[q].nombre}</span>
          </button>
        ))}
      </div>
      <MasMenos n={x.min} de="min" que="5 minutos" paso={5} min={1} max={MAXIMO} alCambiar={(min) => pon({ min })} />
      <Pista que={x.que} min={x.min} max={MAXIMO} alMin={(min) => pon({ min })} />
      <h3>¿Qué tan duro?</h3>
      <Segmento etiqueta="Qué tan duro" valor={x.como} alCambiar={(como) => pon({ como })} opciones={COMO} />
      <p className="sa-bajo" aria-live="polite">
        {HABLA[x.como]}
      </p>
      <h3>¿Cuándo?</h3>
      <Chips
        titulo="Cuándo"
        valor={otroDia ? 'otro' : x.fecha}
        alCambiar={(f) => {
          setOtroDia(f === 'otro');
          if (f !== 'otro') pon({ fecha: f });
        }}
        opciones={[...dias.map((f) => [f, mayuscula(dia(f, hoy))] as const), ['otro', 'Otro día']]}
      />
      {otroDia && <CampoFecha etiqueta="El día" valor={x.fecha} alCambiar={(f) => pon({ fecha: f })} hasta={hoy} obligatoria />}
    </Hoja>
  );
}
