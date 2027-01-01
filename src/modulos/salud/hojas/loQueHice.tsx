/* Lo que lleva la hoja de anotar lo que ya hice: se escoge qué, se lleva el cuerpo hasta los minutos y listo. */
import { useLayoutEffect, useRef, useState } from 'react';
import { mayuscula, sumarDias } from '../../../base/fechas';
import { limpiar } from '../../../base/formato';
import { CampoFecha, CampoTexto } from '../../../piezas/Campo';
import Pie from '../../../piezas/Pie';
import { anotar, borrar, corregir, descartar, loAnotado, terminar, type LoSuyo } from '../cambios';
import { useSalud } from '../contexto';
import { loQueVa, reloj } from '../cuentas';
import { Haciendo } from '../Hechos';
import { Chips, MasMenos } from '../piezas';
import { comoSuele, QUE } from '../ques';
import { dia, elDia } from '../textos';
import { LARGO, QUES, type Que } from '../tipos';
import type { UnaHoja } from './HojaAnotar';
import Pista from './Pista';

const MINI: [number, number] = [0.92, 1.22];
/** Lo que se propone la primera vez, y hasta cuánto se puede poner. */
const [DE_UNA, MAXIMO] = [30, 600];

interface Props {
  /** Sin él, es uno nuevo */
  id?: string;
  /** El día en que empieza escogido, si no es hoy */
  fecha?: string;
  borrador?: LoSuyo;
  /** Se quedó prendido: se pregunta cuánto fue de verdad */
  cronometro?: true;
}
export function useLoQueHice({ id, fecha, borrador, cronometro }: Props, alCerrar: () => void): UnaHoja {
  const { datos, hoy, que: escogida, setQue, cambiar } = useSalud();
  // Lo que se corrige se queda como estaba al abrir, aunque se quite.
  const [era] = useState(() => datos.movs.find((m) => m.id === id));
  const [marcha] = useState(() => (cronometro ? datos.marcha : null));
  const [lleva] = useState(() => marcha && reloj(loQueVa(marcha, Date.now())));
  const loDeSiempre = (que: Que) => ({ que, min: datos.movs.findLast((m) => m.que === que && m.min)?.min ?? DE_UNA, como: comoSuele(que) }) as const;
  const [primero] = useState<LoSuyo>(() => {
    if (era) {
      const { id: _, deHabito: __, ...suyo } = era;
      // Con series, los minutos pueden quedar sin decir.
      return { ...suyo, min: era.min || (era.detalle ? 0 : loDeSiempre(era.que).min) };
    }
    const deMarcha = marcha && loAnotado(datos, Date.now());
    return deMarcha ? { ...deMarcha, ...loDeSiempre(deMarcha.que) } : { fecha: fecha ?? hoy, ...loDeSiempre(escogida) };
  });
  const [x, setX] = useState(borrador ?? primero);
  const pon = (y: Partial<LoSuyo>) => setX((antes) => ({ ...antes, ...y }));
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(hoy, -i));
  const [otroDia, setOtroDia] = useState(!dias.includes(x.fecha));

  const guardar = async () => {
    const [nombre, detalle] = [x.nombre, x.detalle].map((t) => limpiar(t ?? ''));
    const suyo: LoSuyo = { fecha: x.fecha, que: x.que, min: x.min, como: x.como, ...(nombre && { nombre }), ...(detalle && { detalle }) };
    const hizo = `${QUE[x.que].hizo} ${x.min} ${x.min === 1 ? 'minuto' : 'minutos'} ${elDia(x.fecha, hoy)}`;
    const quedo = await (era ? cambiar((d) => corregir(d, era.id, suyo), 'Quedó corregido') : cambiar((d) => (marcha ? terminar(d, suyo) : anotar(d, suyo)), hizo));
    if (!quedo) return;
    setQue(x.que);
    alCerrar();
  };
  const quitar = async () => {
    if (await (era ? cambiar((d) => borrar(d, era.id), 'Quedó borrado') : cambiar(descartar, 'No quedó anotado'))) alCerrar();
  };
  return {
    titulo: era ? 'Corregir lo que anotaste' : marcha ? '¿Cuánto fue?' : '¿Qué hiciste?',
    subtitulo: marcha ? `El cronómetro va en ${lleva}. Parece que se quedó prendido.` : undefined,
    aMedias: JSON.stringify(x) !== JSON.stringify(primero),
    borrador: { que: 'anotar', id, fecha, borrador: x, ...(cronometro && { cronometro }) },
    pie: (
      <>
        <Pie texto={era ? 'Guardar' : `Anotar ${x.min} min`} alGuardar={guardar} eliminar={era && { etiqueta: 'Borrar', accion: quitar }} />
        {marcha && (
          <button type="button" className="enlace" onClick={quitar}>
            No anotarlo
          </button>
        )}
      </>
    ),
    campos: (
      <>
        {/* Cómo de duro ya no se pregunta: queda lo de siempre de cada uno, y lo que se había dicho no se toca. */}
        <Ques que={x.que} alCambiar={(q) => pon({ ...(era || marcha ? { que: q } : loDeSiempre(q)), ...(q !== x.que && { nombre: undefined }) })} />
        <MasMenos n={x.min} de="min" que="5 minutos" paso={5} min={limpiar(x.detalle ?? '') ? 0 : 1} max={MAXIMO} alCambiar={(min) => pon({ min })} />
        <Pista que={x.que} min={x.min} max={MAXIMO} alMin={(min) => pon({ min })} />
        {era && (
          <>
            {(era.nombre || x.que === 'otro') && <CampoTexto etiqueta="Cómo se llama" valor={x.nombre ?? ''} alCambiar={(nombre) => pon({ nombre })} maximo={LARGO.ejercicio} ejemplo="Pilates" />}
            <CampoTexto etiqueta="Series, kilos o distancia" valor={x.detalle ?? ''} alCambiar={(detalle) => pon({ detalle, ...(!limpiar(detalle) && !x.min && { min: 1 }) })} maximo={LARGO.detalle} ejemplo="3 series de 12" />
          </>
        )}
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
      </>
    ),
  };
}

function Ques({ que, alCambiar }: { que: Que; alCambiar: (q: Que) => void }) {
  // La que está escogida se ve desde el principio.
  const lista = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const [l, b] = [lista.current!, lista.current!.querySelector<HTMLElement>('[aria-pressed=true]')!];
    l.scrollLeft = b.offsetLeft - l.offsetLeft - (l.clientWidth - b.offsetWidth) / 2;
  }, []);
  return (
    <div className="sa-ques" ref={lista} role="group" aria-label="Qué hiciste">
      {QUES.map((q) => (
        <button
          type="button"
          key={q}
          aria-pressed={q === que}
          onClick={(e) => {
            alCambiar(q);
            e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          }}
        >
          <Haciendo que={q} cuadro={MINI} />
          <span>{QUE[q].nombre}</span>
        </button>
      ))}
    </div>
  );
}
