import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { diaCorto, diasEntre, fechaCercana, nombreDia } from '../../base/fechas';
import EscogerFecha from '../../piezas/EscogerFecha';
import Hoja from '../../piezas/Hoja';
import { aceptarPeso, ponerPeso, quitarPeso } from './cambios';
import { escalaPeso, listaPesos, pesoDe, pesosRecientes, ultimoPeso, type PesoDia } from './cuentas';
import Icono from './Icono';
import { decimal } from './porciones';
import { PESO_INICIAL, SelectorPeso } from './selectores';
import type { DatosAlimentacion } from './tipos';
import { useCambios } from './useCambios';

/** Cuántos registros se ven antes de tocar «Ver todos». */
const VISIBLES = 4;

/** «+1,6 kg» o «−0,4 kg», con el signo menos de verdad. */
function diferencia(kg: number): string {
  const r = Math.round(kg * 10) / 10;
  return r === 0 ? '0 kg' : `${r > 0 ? '+' : '−'}${decimal(Math.abs(r))} kg`;
}

/** El peso de ahora, cuánto ha cambiado, la gráfica y los registros. */
export default function Peso({ datos, hoy }: { datos: DatosAlimentacion; hoy: string }) {
  const { cambiarMetas } = useCambios(datos, hoy);
  const { pesos } = datos;
  const lista = useMemo(() => listaPesos(pesos), [pesos]);
  const recientes = useMemo(() => pesosRecientes(lista, hoy), [lista, hoy]);
  /** El día que se está anotando o cambiando */
  const [editando, setEditando] = useState<string | null>(null);
  const [verTodos, setVerTodos] = useState(false);

  const actual = pesoDe(datos, hoy);
  const ultimo = ultimoPeso(lista, hoy);
  const primero = recientes[0];
  /** «hoy», «ayer» o «el 15 de diciembre» */
  const cuando = (fecha: string) => {
    const t = fechaCercana(fecha, hoy);
    return t === 'Hoy' || t === 'Ayer' ? t.toLowerCase() : `el ${t}`;
  };

  let detalle = actual === null ? 'Todavía no lo has anotado' : 'Es el peso con el que empezaste';
  if (ultimo && primero && primero.fecha < ultimo.fecha) {
    const cambio = Math.round((ultimo.kg - primero.kg) * 10) / 10;
    detalle = cambio === 0 ? `Igual que ${cuando(primero.fecha)}` : `${diferencia(cambio)} desde ${cuando(primero.fecha)}`;
  } else if (ultimo) {
    detalle = `Anotado ${cuando(ultimo.fecha)}`;
  }

  const guardar = async (fecha: string, kg: number) => {
    const ahora = new Date().toISOString();
    if (await cambiarMetas((d) => ponerPeso(aceptarPeso(d, ahora), fecha, kg), 'Peso guardado')) setEditando(null);
  };
  const borrar = async (fecha: string) => {
    if (await cambiarMetas((d) => quitarPeso(d, fecha), 'Peso borrado')) setEditando(null);
  };

  const nuevosPrimero = lista.toReversed();

  return (
    <section className="av-tarjeta-grafica av-tarjeta-peso" aria-labelledby="titulo-peso">
      <header className="av-peso-cabeza">
        <div className="av-peso-cifra">
          <h2 id="titulo-peso">Peso</h2>
          {actual !== null && (
            <p className="av-peso-actual">
              <strong>{decimal(actual)}</strong> kg
            </p>
          )}
        </div>
        <button type="button" className="av-boton-principal av-compacto" onClick={() => setEditando(hoy)} aria-label="Anotar el peso">
          <Icono nombre="mas" tamano={20} />
          Anotar
        </button>
        <p className="av-peso-detalle">{detalle}</p>
      </header>

      {recientes.length >= 2 ? (
        <GraficaPeso registros={recientes} hoy={hoy} />
      ) : (
        <p className="av-nota">
          {lista.length === 0
            ? 'Pésate una vez por semana, en ayunas, y anótalo aquí. Así verás en una gráfica cómo va cambiando tu peso.'
            : 'Cuando anotes tu peso otra vez, aquí verás la gráfica de cómo va cambiando.'}
        </p>
      )}

      {lista.length > 0 && (
        <div className="av-peso-registros">
          <h3>Registros</h3>
          <ul>
            {(verTodos ? nuevosPrimero : nuevosPrimero.slice(0, VISIBLES)).map((r) => {
              const anterior = lista[lista.indexOf(r) - 1];
              const fecha = fechaCercana(r.fecha, hoy);
              const cambio = anterior && diferencia(r.kg - anterior.kg);
              return (
                <li key={r.fecha}>
                  <button
                    type="button"
                    onClick={() => setEditando(r.fecha)}
                    aria-label={`${fecha}: ${decimal(r.kg)} kg${cambio ? `, ${cambio} desde el anterior` : ''}. Cambiar o borrar`}
                  >
                    <span className="av-peso-registro-fecha">{fecha}</span>
                    <span className="av-peso-registro-cifras">
                      {cambio && <span className="av-peso-registro-cambio">{cambio}</span>}
                      <span className="av-peso-registro-kg">{decimal(r.kg)} kg</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {lista.length > VISIBLES && (
            <button type="button" className="av-boton-texto" onClick={() => setVerTodos((v) => !v)} aria-expanded={verTodos}>
              {verTodos ? 'Ver menos' : `Ver todos (${lista.length})`}
            </button>
          )}
        </div>
      )}

      {editando && <HojaPeso datos={datos} hoy={hoy} fecha={editando} alGuardar={guardar} alBorrar={borrar} alCerrar={() => setEditando(null)} />}
    </section>
  );
}

interface PropsHoja {
  datos: DatosAlimentacion;
  hoy: string;
  fecha: string;
  alGuardar: (fecha: string, kg: number) => void;
  alBorrar: (fecha: string) => void;
  alCerrar: () => void;
}

/** Anotar el peso de un día, o cambiar uno que ya estaba. */
function HojaPeso({ datos, hoy, fecha: inicial, alGuardar, alBorrar, alCerrar }: PropsHoja) {
  /** Lo que ya tiene ese día o, si no, el último peso hasta entonces: casi siempre cambia poco. */
  const sugerido = (f: string) => datos.pesos[f] ?? listaPesos(datos.pesos).findLast((p) => p.fecha <= f)?.kg ?? pesoDe(datos, hoy) ?? PESO_INICIAL;
  const [fecha, setFecha] = useState(inicial);
  const [escogido, setEscogido] = useState<number | null>(null);
  const kg = escogido ?? sugerido(fecha);
  const cerca = fechaCercana(fecha, hoy);
  const anotado = Object.hasOwn(datos.pesos, fecha) ? datos.pesos[fecha] : null;

  return (
    <Hoja
      titulo={`Tu peso ${cerca === 'Hoy' || cerca === 'Ayer' ? `de ${cerca.toLowerCase()}` : `del ${cerca}`}`}
      subtitulo="Para comparar bien, pésate en ayunas y más o menos a la misma hora."
      alCerrar={alCerrar}
      pie={
        <button type="button" className="av-boton-principal" onClick={() => alGuardar(fecha, Math.round(kg * 10) / 10)}>
          Guardar
        </button>
      }
    >
      <SelectorPeso valor={kg} alCambiar={setEscogido} />
      <div className="av-otro-dia">
        <EscogerFecha fecha={fecha} hoy={hoy} hasta={hoy} alCambiar={setFecha} />
      </div>
      {anotado !== null && escogido !== null && escogido !== anotado && <p className="av-nota av-centro">Ese día ya tenía {decimal(anotado)} kg: este lo reemplaza.</p>}
      {anotado !== null && (
        <button type="button" className="av-boton-texto av-peligro" onClick={() => alBorrar(fecha)}>
          <Icono nombre="papelera" tamano={18} />
          Borrar este registro
        </button>
      )}
    </Hoja>
  );
}

/**
 * La línea del peso en el tiempo. Los días van a escala: una semana sin pesarse se ve como un hueco.
 * Al tocar o arrastrar se ve el registro más cercano; con el teclado, con las flechas.
 */
function GraficaPeso({ registros, hoy }: { registros: PesoDia[]; hoy: string }) {
  const area = useRef<HTMLDivElement>(null);
  const [elegido, setElegido] = useState<number | null>(null);

  const inicio = registros[0].fecha;
  const largo = Math.max(1, diasEntre(inicio, hoy));
  const marcas = escalaPeso(registros.map((r) => r.kg));
  const [desde, hasta] = [marcas[0], marcas[marcas.length - 1]];
  const alto = (kg: number) => ((kg - desde) / (hasta - desde)) * 100;
  const puntos = registros.map((r) => ({ ...r, x: (diasEntre(inicio, r.fecha) / largo) * 100, y: alto(r.kg) }));
  const ultimo = puntos.length - 1;
  // Con muchos registros los puntos se amontonan: entonces solo se marca el último y el que se toca.
  const todosLosPuntos = puntos.length <= 24;

  const elegirCerca = (clientX: number) => {
    const caja = area.current?.getBoundingClientRect();
    if (!caja?.width) return;
    const x = ((clientX - caja.left) / caja.width) * 100;
    let cerca = 0;
    puntos.forEach((p, i) => {
      if (Math.abs(p.x - x) < Math.abs(puntos[cerca].x - x)) cerca = i;
    });
    setElegido(cerca);
  };

  const alTeclear = (e: KeyboardEvent) => {
    const mover: Record<string, (i: number) => number> = {
      ArrowLeft: (i) => Math.max(0, i - 1),
      ArrowDown: (i) => Math.max(0, i - 1),
      ArrowRight: (i) => Math.min(ultimo, i + 1),
      ArrowUp: (i) => Math.min(ultimo, i + 1),
      Home: () => 0,
      End: () => ultimo,
    };
    const paso = mover[e.key];
    if (!paso) return;
    e.preventDefault();
    setElegido((i) => paso(i ?? ultimo));
  };

  const p = elegido === null ? null : puntos[elegido];
  const actual = puntos[elegido ?? ultimo];

  return (
    <div className="av-grafica av-grafica-peso">
      <div
        ref={area}
        className="av-grafica-area"
        tabIndex={0}
        role="slider"
        aria-label="Gráfica de tu peso. Con las flechas pasas de un registro a otro"
        aria-valuemin={0}
        aria-valuemax={ultimo}
        aria-valuenow={elegido ?? ultimo}
        aria-valuetext={`${nombreDia(actual.fecha)}: ${decimal(actual.kg)} kg`}
        onPointerDown={(e) => elegirCerca(e.clientX)}
        onPointerMove={(e) => (e.pointerType === 'mouse' || e.buttons > 0) && elegirCerca(e.clientX)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setElegido(null)}
        // Al tocar, el punto ya quedó elegido; con el teclado empieza en el último.
        onFocus={() => setElegido((i) => i ?? ultimo)}
        onBlur={() => setElegido(null)}
        onKeyDown={alTeclear}
      >
        {marcas.map((m) => (
          <div key={m} className="av-grafica-linea" style={{ bottom: `${alto(m)}%` }}>
            <span>{decimal(m)}</span>
          </div>
        ))}
        {/* Sin relleno debajo: el eje no empieza en 0 y el relleno exageraría los cambios. */}
        <svg className="av-peso-trazo" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline className="av-peso-linea" points={puntos.map((q) => `${q.x},${100 - q.y}`).join(' ')} />
        </svg>
        {p && <div className="av-peso-guia" style={{ left: `${p.x}%` }} aria-hidden="true" />}
        {puntos.map(
          (q, i) =>
            (todosLosPuntos || i === ultimo || i === elegido) && (
              <span
                key={q.fecha}
                className={`av-peso-punto ${i === elegido ? 'av-elegido' : ''}`}
                style={{ left: `${q.x}%`, bottom: `${q.y}%` }}
                aria-hidden="true"
              />
            ),
        )}
        {p && (
          <div
            className="av-grafica-globo"
            aria-hidden="true"
            style={{
              left: `${p.x}%`,
              // En las orillas el globo se corre hacia adentro para no salirse de la tarjeta.
              transform: `translateX(-${p.x}%)`,
              // Si el punto está arriba, el globo va debajo para no taparlo.
              ...(p.y < 60 ? { bottom: `calc(${p.y}% + 14px)` } : { top: `calc(${100 - p.y}% + 14px)` }),
            }}
          >
            <strong>{decimal(p.kg)} kg</strong>
            <span>{nombreDia(p.fecha)}</span>
          </div>
        )}
      </div>
      <div className="av-peso-eje-x" aria-hidden="true">
        <span>{diaCorto(inicio)}</span>
        <span>Hoy</span>
      </div>
    </div>
  );
}
