/* Anotar lo que ya hice: se escoge qué, se lleva el cuerpo hasta los minutos y listo. */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { mayuscula, sumarDias } from '../../src/base/fechas';
import Segmento from '../../src/piezas/Segmento';
import { ACTIVIDADES, QUES, type Que } from './actividades';
import { HOY, type Como, type Mov } from './datos';
import { CuerpoVivo, dCosas, pinta, Quieto, quieto, useAncho } from './Dibujo';
import { curva, figura } from './figura';
import { Chips, elDia } from './Moverme';
import { Hoja, MasMenos } from './piezas';

const [ALTO, X0, PISO] = [88, 30, 116];
const HABLA: Record<Como, string> = { suave: 'Podía hablar y hasta cantar.', medio: 'Podía hablar, pero no cantar.', fuerte: 'Solo me salían unas palabras.' };

function Pista({ que, min, alMin }: { que: Que; min: number; alMin: (n: number) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const cuerpoRef = useRef<SVGGElement>(null);
  const cosasRef = useRef<SVGPathElement>(null);
  const huellas = useRef<SVGGElement>(null);
  const linea = useRef<SVGPathElement>(null);
  const x = useRef<number>(X0);
  const w = useAncho(caja);
  const a = ACTIVIDADES[que];
  const tope = Math.max(120, Math.ceil(min / 30) * 30);
  const k = (w - X0 - 40) / tope;
  const en = (px: number) => { const s = (px - X0) / (ALTO * (a.avanza || 0.8)); return a.foto < 0 ? s : a.foto + s; };
  const estela = useMemo(() => (w ? Array.from({ length: Math.floor((w - X0 - 40) / 7) + 1 }, (_, i) => X0 + i * 7).map((px) => ({ px, d: figura(a.en(Math.max(0, en(px))), 2).estela.map((l) => curva(l, ALTO, px, PISO)).join('') })) : []), [w, que]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!w) return;
    const meta = X0 + min * k;
    let id = 0;
    const cuadro = () => {
      const falta = meta - x.current;
      x.current = Math.abs(falta) < 0.4 || quieto() ? meta : x.current + falta * 0.24;
      const llego = x.current === meta;
      const t = llego && a.foto < 0 ? a.foto : Math.max(0, en(x.current));
      pinta(cuerpoRef.current!, figura(a.en(t)), ALTO, x.current, PISO);
      cosasRef.current!.setAttribute('d', dCosas(a.cosas?.(t), ALTO, x.current, PISO));
      linea.current!.setAttribute('d', `M${X0} ${PISO + 0.5}H${x.current.toFixed(1)}`);
      estela.forEach(({ px }, i) => huellas.current!.children[i].setAttribute('opacity', px < x.current - 5 ? String(0.12 + 0.38 * ((px - X0) / (x.current - X0 || 1)) ** 1.5) : '0'));
      if (!llego) id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  }, [w, min, que, k]); // eslint-disable-line react-hooks/exhaustive-deps

  const lleva = (e: PointerEvent<HTMLDivElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    alMin(Math.min(tope, Math.max(5, Math.round((px - X0) / k / 5) * 5)));
  };
  const tecla = (e: KeyboardEvent) => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (d) { e.preventDefault(); alMin(Math.min(300, Math.max(5, min + d))); } };
  return (
    <div
      className="f-pista" ref={caja} style={{ height: PISO + 30 }} role="slider" tabIndex={0} aria-label="Minutos" aria-valuemin={5} aria-valuemax={tope} aria-valuenow={min} onKeyDown={tecla}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); lleva(e); }} onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && lleva(e)}
    >
      {w > 0 && (
        <svg width={w} height={PISO + 30} aria-hidden="true">
          <path className="piso" d={`M0 ${PISO + 0.5}H${w}${Array.from({ length: tope / 5 + 1 }, (_, i) => `M${(X0 + i * 5 * k).toFixed(1)} ${PISO + 1}v${i % 6 ? 5 : 10}`).join('')}`} />
          {Array.from({ length: tope / 30 + 1 }, (_, i) => <text key={i} x={X0 + i * 30 * k} y={PISO + 26} textAnchor="middle">{i * 30}</text>)}
          <g ref={huellas} className="f-deja">{estela.map((e) => <path key={e.px} d={e.d} opacity="0" />)}</g>
          <path ref={linea} className="f-recorrido" />
          <path ref={cosasRef} className="f-cosas" />
          <CuerpoVivo ref={cuerpoRef} alto={ALTO} className="yo" />
        </svg>
      )}
    </div>
  );
}

const MINI: [number, number] = [0.92, 1.22];
export default function Anotar({ mov, que: empieza, movs, alCerrar, alGuardar, alBorrar }: { mov?: Mov; que: Que; movs: readonly Mov[]; alCerrar: () => void; alGuardar: (m: Omit<Mov, 'id'>) => void; alBorrar: () => void }) {
  const ultimo = (q: Que) => movs.findLast((m) => m.que === q)?.min ?? 30;
  const [que, setQue] = useState<Que>(mov?.que ?? empieza);
  const [min, setMin] = useState(mov?.min ?? ultimo(empieza));
  const [como, setComo] = useState<Como>(mov?.como ?? (ACTIVIDADES[empieza].fuerte ? 'fuerte' : 'medio'));
  const [fecha, setFecha] = useState(mov?.fecha ?? HOY);
  const lista = useRef<HTMLDivElement>(null);
  useEffect(() => { lista.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, []);
  const escoge = (q: Que) => { setQue(q); if (!mov) { setMin(ultimo(q)); setComo(ACTIVIDADES[q].fuerte ? 'fuerte' : 'medio'); } };
  return (
    <Hoja
      titulo={mov ? 'Cambiar lo que anotaste' : '¿Qué hiciste?'} clase="f-anotar" alCerrar={alCerrar}
      pie={<><button type="button" className="boton" onClick={() => alGuardar({ que, min, como, fecha })}>{mov ? 'Guardar' : `Anotar ${min} min`}</button>{mov && <button type="button" className="enlace f-borrar" onClick={alBorrar}>Borrar</button>}</>}
    >
      <div className="f-ques" ref={lista} role="group" aria-label="Qué hiciste">
        {QUES.map((q) => (
          <button type="button" key={q} aria-pressed={q === que} onClick={(e) => { escoge(q); e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); }}>
            <Quieto c={ACTIVIDADES[q].en(ACTIVIDADES[q].foto)} cosas={ACTIVIDADES[q].cosas?.(ACTIVIDADES[q].foto)} cuadro={MINI} />
            <span>{ACTIVIDADES[q].nombre}</span>
          </button>
        ))}
      </div>
      <MasMenos n={min} de="min" que="5 minutos" paso={5} min={5} max={300} alCambiar={setMin} />
      <Pista {...{ que, min }} alMin={setMin} />
      <h3>¿Qué tan duro?</h3>
      <Segmento etiqueta="Qué tan duro" valor={como} alCambiar={setComo} opciones={[{ valor: 'suave', texto: 'Suave' }, { valor: 'medio', texto: 'Medio' }, { valor: 'fuerte', texto: 'Fuerte' }]} />
      <p className="f-bajo" aria-live="polite">{HABLA[como]}</p>
      <h3>¿Cuándo?</h3>
      <Chips titulo="Cuándo" valor={fecha} alCambiar={setFecha} opciones={Array.from({ length: 7 }, (_, i) => sumarDias(HOY, -i)).map((f) => [f, mayuscula(elDia(f))] as const)} />
    </Hoja>
  );
}
