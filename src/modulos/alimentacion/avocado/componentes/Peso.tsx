import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { calcularMeta } from '../lib/calculos';
import { diasEntre, fechaCercana, fechaCorta, fechaLarga, hoyISO } from '../lib/fechas';
import { decimal, entero } from '../lib/formato';
import { escalaPeso, listaPesos, pesosRecientes, ultimoPeso, type RegistroPeso } from '../lib/peso';
import type { Perfil, Pesos } from '../lib/tipos';
import Hoja from './Hoja';
import Icono from './Icono';
import { useAviso } from './aviso';
import { SelectorPeso } from './selectores';

interface Props {
  perfil: Perfil;
  pesos: Pesos;
  alAnotar: (fecha: string, kg: number) => void;
  alBorrar: (fecha: string) => void;
}

/** Cuántos registros se ven antes de tocar «Ver todos». */
const VISIBLES = 4;

/** "+1,6 kg" o "−0,4 kg", con el signo menos de verdad. */
function diferencia(kg: number): string {
  const r = Math.round(kg * 10) / 10;
  if (r === 0) return '0 kg';
  return `${r > 0 ? '+' : '−'}${decimal(Math.abs(r))} kg`;
}

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Tarjeta «Peso» de Progreso: el peso de ahora, cuánto ha cambiado, la gráfica y los registros. */
export default function TarjetaPeso({ perfil, pesos, alAnotar, alBorrar }: Props) {
  const avisar = useAviso();
  const hoy = hoyISO();
  const lista = useMemo(() => listaPesos(pesos), [pesos]);
  const recientes = useMemo(() => pesosRecientes(lista, hoy), [lista, hoy]);
  const [editando, setEditando] = useState<string | null>(null);
  const [verTodos, setVerTodos] = useState(false);

  const ultimo = ultimoPeso(lista, hoy);
  const primero = recientes[0];
  /** "hoy", "ayer" o "el 15 de diciembre" */
  const cuando = (fecha: string) => {
    const t = fechaCercana(fecha, hoy);
    return t === 'hoy' || t === 'ayer' ? t : `el ${t}`;
  };

  let detalle = 'Es el peso de tu perfil';
  if (ultimo && primero && primero.fecha < ultimo.fecha) {
    const cambio = Math.round((ultimo.kg - primero.kg) * 10) / 10;
    detalle = cambio === 0 ? `Igual que ${cuando(primero.fecha)}` : `${diferencia(cambio)} desde ${cuando(primero.fecha)}`;
  } else if (ultimo) {
    detalle = `Anotado ${cuando(ultimo.fecha)}`;
  }

  const guardar = (fecha: string, kg: number) => {
    // Solo el peso más reciente cambia la meta.
    const esElUltimo = !ultimo || fecha >= ultimo.fecha;
    const antes = calcularMeta(perfil).kcal;
    const despues = esElUltimo ? calcularMeta({ ...perfil, pesoKg: kg }).kcal : antes;
    alAnotar(fecha, kg);
    setEditando(null);
    avisar({ texto: despues !== antes ? `Peso guardado. Tu meta ahora es ${entero(despues)} kcal` : 'Peso guardado' });
  };

  const borrar = (fecha: string) => {
    const kg = pesos[fecha];
    alBorrar(fecha);
    setEditando(null);
    avisar({ texto: 'Peso borrado', deshacer: () => alAnotar(fecha, kg) });
  };

  const nuevosPrimero = [...lista].reverse();
  const mostrados = verTodos ? nuevosPrimero : nuevosPrimero.slice(0, VISIBLES);

  return (
    <section className="tarjeta-grafica tarjeta-peso" aria-labelledby="titulo-peso">
      <header className="peso-cabeza">
        <div className="peso-cifra">
          <h2 id="titulo-peso">Peso</h2>
          <p className="peso-actual">
            <strong>{decimal(ultimo?.kg ?? perfil.pesoKg)}</strong> kg
          </p>
        </div>
        <button className="boton-principal compacto" onClick={() => setEditando(hoy)}>
          <Icono nombre="mas" tamano={20} />
          Anotar
        </button>
        <p className="peso-detalle">{detalle}</p>
      </header>

      {recientes.length >= 2 ? (
        <GraficaPeso registros={recientes} hoy={hoy} />
      ) : (
        <p className="nota">
          {lista.length === 0
            ? 'Pésate una vez por semana, en ayunas, y anótalo aquí. Así verás en una gráfica cómo va cambiando tu peso.'
            : 'Cuando anotes tu peso otra vez, aquí verás la gráfica de cómo va cambiando.'}
        </p>
      )}

      {lista.length > 0 && (
        <div className="peso-registros">
          <h3>Registros</h3>
          <ul>
            {mostrados.map((r) => {
              const anterior = lista[lista.indexOf(r) - 1];
              const fecha = mayuscula(fechaCercana(r.fecha, hoy));
              return (
                <li key={r.fecha}>
                  <button
                    onClick={() => setEditando(r.fecha)}
                    aria-label={`${fecha}: ${decimal(r.kg)} kg${anterior ? `, ${diferencia(r.kg - anterior.kg)} desde el anterior` : ''}. Cambiar o borrar`}
                  >
                    <span className="peso-registro-fecha">{fecha}</span>
                    {anterior && <span className="peso-registro-cambio">{diferencia(r.kg - anterior.kg)}</span>}
                    <span className="peso-registro-kg">{decimal(r.kg)} kg</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {lista.length > VISIBLES && (
            <button className="boton-texto" onClick={() => setVerTodos((v) => !v)} aria-expanded={verTodos}>
              {verTodos ? 'Ver menos' : `Ver todos (${lista.length})`}
            </button>
          )}
        </div>
      )}

      {editando && (
        <HojaPeso
          titulo={`Tu peso ${editando === hoy ? 'de hoy' : cuando(editando) === 'ayer' ? 'de ayer' : `del ${fechaCercana(editando, hoy)}`}`}
          inicial={pesos[editando] ?? ultimo?.kg ?? perfil.pesoKg}
          existe={editando in pesos}
          alGuardar={(kg) => guardar(editando, kg)}
          alBorrar={() => borrar(editando)}
          alCerrar={() => setEditando(null)}
        />
      )}
    </section>
  );
}

function HojaPeso({
  titulo, inicial, existe, alGuardar, alBorrar, alCerrar,
}: {
  titulo: string;
  inicial: number;
  /** true si ese día ya tenía un peso (entonces se puede borrar) */
  existe: boolean;
  alGuardar: (kg: number) => void;
  alBorrar: () => void;
  alCerrar: () => void;
}) {
  const [kg, setKg] = useState(inicial);
  return (
    <Hoja
      titulo={titulo}
      subtitulo="Para comparar bien, pésate en ayunas y más o menos a la misma hora."
      alCerrar={alCerrar}
      pie={
        <button className="boton-principal" onClick={() => alGuardar(Math.round(kg * 10) / 10)}>
          Guardar
        </button>
      }
    >
      <SelectorPeso valor={kg} alCambiar={setKg} />
      {existe && (
        <button className="boton-texto peligro" onClick={alBorrar}>
          <Icono nombre="papelera" tamano={18} />
          Borrar este registro
        </button>
      )}
    </Hoja>
  );
}

/**
 * Línea del peso en el tiempo (los días van a escala: una semana sin pesarse se ve como un hueco).
 * Al tocar o arrastrar sobre la gráfica se ve el registro más cercano; con el teclado, con las flechas.
 */
function GraficaPeso({ registros, hoy }: { registros: RegistroPeso[]; hoy: string }) {
  const area = useRef<HTMLDivElement>(null);
  const [elegido, setElegido] = useState<number | null>(null);

  const inicio = registros[0].fecha;
  const largo = Math.max(1, diasEntre(inicio, hoy));
  const { desde, hasta, marcas } = escalaPeso(registros.map((r) => r.kg));
  const alto = (kg: number) => ((kg - desde) / (hasta - desde)) * 100;
  const puntos = registros.map((r) => ({ ...r, x: (diasEntre(inicio, r.fecha) / largo) * 100, y: alto(r.kg) }));
  const ultimo = puntos.length - 1;
  // Con muchos registros los puntos se amontonan: entonces solo se marca el último (y el que se toca).
  const todosLosPuntos = puntos.length <= 24;
  const linea = puntos.map((p) => `${p.x},${100 - p.y}`).join(' ');

  const elegirCerca = (clientX: number) => {
    const caja = area.current?.getBoundingClientRect();
    if (!caja || caja.width === 0) return;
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

  const p = elegido !== null ? puntos[elegido] : null;
  const actual = puntos[elegido ?? ultimo];

  return (
    <div className="grafica grafica-peso">
      <div
        ref={area}
        className="grafica-area"
        tabIndex={0}
        role="slider"
        aria-label="Gráfica de tu peso. Con las flechas pasas de un registro a otro"
        aria-valuemin={0}
        aria-valuemax={ultimo}
        aria-valuenow={elegido ?? ultimo}
        aria-valuetext={`${fechaLarga(actual.fecha)}: ${decimal(actual.kg)} kg`}
        onPointerDown={(e) => elegirCerca(e.clientX)}
        onPointerMove={(e) => (e.pointerType === 'mouse' || e.buttons > 0) && elegirCerca(e.clientX)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setElegido(null)}
        // Al tocar, el punto ya quedó elegido; con el teclado empieza en el último.
        onFocus={() => setElegido((i) => i ?? ultimo)}
        onBlur={() => setElegido(null)}
        onKeyDown={alTeclear}
      >
        {marcas.map((m) => (
          <div key={m} className="grafica-linea" style={{ bottom: `${alto(m)}%` }}>
            <span>{decimal(m)}</span>
          </div>
        ))}
        {/* Sin relleno debajo: el eje no empieza en 0 y el relleno exageraría los cambios. */}
        <svg className="peso-trazo" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline className="peso-linea" points={linea} />
        </svg>
        {p && <div className="peso-guia" style={{ left: `${p.x}%` }} aria-hidden="true" />}
        {puntos.map((q, i) =>
          todosLosPuntos || i === ultimo || i === elegido ? (
            <span
              key={q.fecha}
              className={`peso-punto ${i === elegido ? 'elegido' : ''}`}
              style={{ left: `${q.x}%`, bottom: `${q.y}%` }}
              aria-hidden="true"
            />
          ) : null,
        )}
        {p && (
          <div
            className="grafica-globo"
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
            <span>{fechaLarga(p.fecha)}</span>
          </div>
        )}
      </div>
      <div className="peso-eje-x" aria-hidden="true">
        <span>{fechaCorta(inicio)}</span>
        <span>Hoy</span>
      </div>
    </div>
  );
}
