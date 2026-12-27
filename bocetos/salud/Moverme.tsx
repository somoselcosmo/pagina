/* Moverme: empezar ahora, lo que hice esta semana y cómo va semana por semana. */
import { useMemo, useRef, type CSSProperties } from 'react';
import { fechaDe, mayuscula, MESES, nombreDia, sumarDias } from '../../src/base/fechas';
import { conPuntos, enLista } from '../../src/base/formato';
import { ACTIVIDADES, QUES, type Que } from './actividades';
import { camino } from './camino';
import { minutos, movidos, type Dia } from './cuentas';
import { cuerpo } from './cuerpo';
import { CON_MAS, CON_POCOS, HOY, type Mov } from './datos';
import { CuerpoVivo, pinta, Quieto, useAncho } from './Dibujo';
import Escena from './Escena';
import { figura } from './figura';
import { Fuente, Grande } from './piezas';
import { UN_DIA } from './textos';

export const elDia = (f: string) => (f === HOY ? 'hoy' : f === sumarDias(HOY, -1) ? 'ayer' : nombreDia(f).split(',')[0].toLowerCase());
const MINI: [number, number] = [0.95, 1.3];

export function Chips<T extends string>({ opciones, valor, alCambiar, titulo }: { opciones: readonly (readonly [T, string])[]; valor: T; alCambiar: (v: T) => void; titulo: string }) {
  return (
    <div className="f-chips" role="group" aria-label={titulo}>
      {opciones.map(([v, dice]) => <button type="button" key={v} aria-pressed={v === valor} onClick={(e) => { alCambiar(v); e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); }}>{dice}</button>)}
    </div>
  );
}

function Semanas({ semanas, meta }: { semanas: readonly { lunes: string; dias: Dia[] }[]; meta: number }) {
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const [alto, fila, x0] = [44, 66, 15];
  const plan = useMemo(() => {
    if (!w) return undefined;
    const porMinuto = (w - 100 - x0) / Math.max(meta * 1.1, ...semanas.map((s) => minutos(s.dias)));
    return { meta: x0 + meta * porMinuto, caminos: semanas.map((s, i) => camino(s.dias, { alto, piso: 18 + alto + i * fila, x0, porMinuto, sigue: i === semanas.length - 1, cada: 3.2 })) };
  }, [w, semanas, meta]);
  const h = 18 + alto + (semanas.length - 1) * fila + 4;
  const corto = (f: string) => `${fechaDe(f).getDate()} de ${MESES[fechaDe(f).getMonth()].slice(0, 3)}`;
  return (
    <div className="f-semanas" ref={caja} style={{ height: h }}>
      {plan && (
        <svg width={w} height={h} role="img" aria-label={`Minutos por semana: ${semanas.map((s) => minutos(s.dias)).join(', ')}. La meta es ${meta}.`}>
          <g className="meta"><path d={`M${plan.meta} 18V${h - 4}`} /><text x={plan.meta} y="11" textAnchor="middle">meta</text></g>
          {plan.caminos.map((c, i) => {
            const esta = i === semanas.length - 1;
            const { x, paso, brio } = c.en(99);
            return (
              <g key={semanas[i].lunes} className={esta ? 'yo' : 'otro'}>
                <path className={`piso${esta ? ' fuerte' : ''}`} d={`M0 ${c.piso + 0.5}H${w}`} />
                <path className="f-huella" d={c.estela.map((e) => e.d).join('')} />
                <CuerpoVivo alto={alto} className={esta ? 'yo' : 'otro'} ref={(g) => { if (g) pinta(g, figura(cuerpo(paso, brio), 4), alto, x, c.piso); }} />
                <text x={w} y={c.piso - 24} textAnchor="end" className="f-numero">{minutos(semanas[i].dias)}</text>
                <text x={w} y={c.piso - 8} textAnchor="end" className="dice">{esta ? 'esta semana' : `desde el ${corto(semanas[i].lunes)}`}</text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

interface Props {
  movs: readonly Mov[];
  semanas: readonly { lunes: string; dias: Dia[] }[];
  meta: number;
  que: Que;
  comida: 'falta' | 'subio' | 'igual';
  alQue: (q: Que) => void;
  alEmpezar: () => void;
  alMeta: () => void;
  alMov: (m: Mov) => void;
  alComida: (c: 'subio' | 'igual') => void;
}
export default function Moverme({ movs, semanas, meta, que, comida, alQue, alEmpezar, alMeta, alMov, alComida }: Props) {
  const esta = semanas.at(-1)!;
  const llevo = minutos(esta.dias);
  const suyos = movs.filter((m) => m.fecha >= esta.lunes).toSorted((a, b) => b.fecha.localeCompare(a.fecha));
  const mas = Math.max(60, ...suyos.map((m) => m.min));
  const dias = semanas.slice(-4).map((s) => movidos(s.dias));
  return (
    <>
      <Grande en={[`${llevo} min`]} />
      <p className="f-bajo">{llevo > meta ? `Esta semana, ${llevo - meta} más que tu meta.` : llevo === meta ? 'Esta semana. Justo tu meta.' : `Esta semana. Te faltan ${meta - llevo} para la meta.`} <button type="button" className="enlace" onClick={alMeta}>Cambiar la meta</button></p>

      <section className="f-ahora">
        <Escena que={ACTIVIDADES[que]} alto={132} en={0.46} />
        <Chips titulo="Qué vas a hacer" opciones={QUES.map((q) => [q, ACTIVIDADES[q].nombre] as const)} valor={que} alCambiar={alQue} />
        <button type="button" className="boton" onClick={alEmpezar}>Empezar ahora</button>
      </section>

      <section className="f-parte">
        <h3>Lo que hiciste esta semana</h3>
        {suyos.length ? (
          <ul className="f-hechos">
            {suyos.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => alMov(m)} style={{ '--p': m.min / mas } as CSSProperties}>
                  <span className="f-carril"><i /><Quieto c={ACTIVIDADES[m.que].en(ACTIVIDADES[m.que].foto)} cosas={ACTIVIDADES[m.que].cosas?.(ACTIVIDADES[m.que].foto)} cuadro={MINI} /></span>
                  <span className="f-hizo"><b>{ACTIVIDADES[m.que].nombre}</b>{elDia(m.fecha)}, {m.min} min</span>
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="f-bajo">Aquí va quedando lo que hagas. Si ya te moviste hoy, toca Anotar.</p>}
        {suyos.some((m) => m.fecha === HOY && m.como !== 'suave') && <><p className="f-dato">Lo de hoy ya sirve: una sola sesión ayuda a dormir mejor y baja la ansiedad.</p><Fuente de={UN_DIA} /></>}
      </section>

      {semanas.length > 1 && (
        <section className="f-parte">
          <h3>Semana por semana</h3>
          <Semanas {...{ semanas, meta }} />
        </section>
      )}

      {semanas.length > 1 && (
        <section className="f-parte f-comida">
          <h3>Tu comida lo tiene en cuenta</h3>
          {comida === 'falta' ? (
            <>
              <p>En Alimentación dijiste que te movías 1 o 2 días por semana. En las últimas cuatro fueron {enLista(dias.map(String))}: puedes comer un poco más.</p>
              <button type="button" className="boton boton-suave" onClick={() => alComida('subio')}>Subir mi meta a {conPuntos(CON_MAS)} kcal</button>
              <button type="button" className="enlace" onClick={() => alComida('igual')}>Dejarla en {conPuntos(CON_POCOS)}</button>
            </>
          ) : <p>{comida === 'subio' ? `Tu meta de comida es de ${conPuntos(CON_MAS)} kcal, porque te mueves de 3 a 5 días por semana.` : `Tu meta de comida sigue en ${conPuntos(CON_POCOS)} kcal.`} {mayuscula('si')} eso cambia, aquí te aviso.</p>}
        </section>
      )}
    </>
  );
}
