/* La moneda: lo que me moví o lo que dormí. Es la hoja de hoy, sin «¿Qué tan duro?». */
import { useLayoutEffect, useRef, useState } from 'react';
import { mayuscula, sumarDias } from '../../src/base/fechas';
import { useSalud } from '../../src/modulos/salud/contexto';
import { anotar, borrar, corregir, type LoSuyo } from '../../src/modulos/salud/cambios';
import { Haciendo } from '../../src/modulos/salud/Hechos';
import Pista from '../../src/modulos/salud/hojas/Pista';
import { Chips, MasMenos } from '../../src/modulos/salud/piezas';
import { comoSuele, QUE } from '../../src/modulos/salud/ques';
import { dia, elDia } from '../../src/modulos/salud/textos';
import { QUES, type Que } from '../../src/modulos/salud/tipos';
import Hoja from '../../src/piezas/Hoja';
import Pie from '../../src/piezas/Pie';
import Segmento from '../../src/piezas/Segmento';
import HojaNoche from './HojaNoche';

const CUAL = [{ valor: 'movi', texto: 'Me moví' }, { valor: 'dormi', texto: 'Dormí' }] as const;
interface Props {
  cual: 'movi' | 'dormi';
  id?: string;
  fecha?: string;
  alCerrar: () => void;
}
export default function HojaAnotar({ cual: primero, id, fecha, alCerrar }: Props) {
  const [cual, setCual] = useState(primero);
  const arriba = !id && <Segmento etiqueta="Qué anotar" opciones={CUAL} valor={cual} alCambiar={setCual} />;
  return cual === 'dormi' ? <HojaNoche arriba={arriba} alCerrar={alCerrar} /> : <LoQueMeMovi arriba={arriba} {...{ id, fecha, alCerrar }} />;
}

function LoQueMeMovi({ arriba, id, fecha, alCerrar }: { arriba: React.ReactNode } & Omit<Props, 'cual'>) {
  const { datos, hoy, que, setQue, cambiar } = useSalud();
  const [era] = useState(() => datos.movs.find((m) => m.id === id));
  const loDeSiempre = (q: Que) => ({ que: q, min: datos.movs.findLast((m) => m.que === q && m.min)?.min ?? 30, como: comoSuele(q) }) as const;
  const [x, setX] = useState<LoSuyo>(() => (era ? { fecha: era.fecha, que: era.que, min: era.min, como: era.como } : { fecha: fecha ?? hoy, ...loDeSiempre(que) }));
  const pon = (y: Partial<LoSuyo>) => setX((antes) => ({ ...antes, ...y }));
  const lista = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const [l, b] = [lista.current!, lista.current!.querySelector<HTMLElement>('[aria-pressed=true]')!];
    l.scrollLeft = b.offsetLeft - l.offsetLeft - (l.clientWidth - b.offsetWidth) / 2;
  }, []);
  const guardar = async () => {
    await cambiar((d) => (era ? corregir(d, era.id, x) : anotar(d, x)), era ? 'Quedó corregido' : `${QUE[x.que].hizo} ${x.min} minutos ${elDia(x.fecha, hoy)}`);
    setQue(x.que);
    alCerrar();
  };
  const quitar = async () => {
    await cambiar((d) => borrar(d, era!.id), 'Quedó borrado');
    alCerrar();
  };
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(hoy, -i));
  return (
    <Hoja titulo={era ? 'Corregir lo que anotaste' : '¿Qué hiciste?'} clase="modulo-salud sa-letra" alCerrar={alCerrar} pie={<Pie texto={era ? 'Guardar' : `Anotar ${x.min} min`} alGuardar={guardar} eliminar={era && { etiqueta: 'Borrar', accion: quitar }} />}>
      {arriba}
      <div className="sa-ques" ref={lista} role="group" aria-label="Qué hiciste">
        {QUES.map((q) => (
          <button type="button" key={q} aria-pressed={q === x.que} onClick={(e) => { pon(era ? { que: q } : loDeSiempre(q)); e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); }}>
            <Haciendo que={q} cuadro={[0.92, 1.22]} />
            <span>{QUE[q].nombre}</span>
          </button>
        ))}
      </div>
      <MasMenos n={x.min} de="min" que="5 minutos" paso={5} min={1} max={600} alCambiar={(min) => pon({ min })} />
      <Pista que={x.que} min={x.min} max={600} alMin={(min) => pon({ min })} />
      <h3>¿Cuándo?</h3>
      <Chips titulo="Cuándo" valor={x.fecha} alCambiar={(f) => pon({ fecha: f })} opciones={dias.map((f) => [f, mayuscula(dia(f, hoy))] as const)} />
    </Hoja>
  );
}
