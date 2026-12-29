import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ajustes } from '../base/ajustes';
import { useCajon } from '../base/cajon';
import type { PorAbrir } from '../cosecha/cargar';
import Repisa from '../cosecha/Repisa';
import { useDatosDeAqui } from '../base/copia';
import { fechaCercana } from '../base/fechas';
import { useHoy } from '../base/useHoy';
import { esModulo } from '../modulos/catalogo';
import Personaje from '../modulos/dibujos/Personaje';
import { FORMA } from '../pantallas/inicio/celdas';
import { vibrar } from '../piezas/avisos';
import Icono from '../piezas/Icono';
import { CELDAS, DIAS_DE_USO, HECHOS, SITIOS, type IdCelda } from './celdas';
import { cuantasLlenas, esSecreta, laQueSigue, loQueLleva, metaDe, nombreDe } from './cuentas';
import { DibujoDeHecho } from './dibujos';
import { panal } from './guardado';
import { revisarPanal, yaSeVieron } from './vigilar';

interface Props {
  /** Se viene a ver los frascos */
  repisa?: true;
  alVolver: () => void;
  alCosecha: (que: PorAbrir) => void;
}

/** Mi panal: los logros, y los frascos de cada mes. Cada celda se va llenando de miel, y una llena no se vacía nunca. */
export default function MiPanal({ repisa, alVolver, alCosecha }: Props) {
  const p = useCajon(panal);
  const a = useCajon(ajustes);
  const hoy = useHoy();
  const lleva = loQueLleva(p, { datos: useDatosDeAqui(), ajustes: a, hoy });
  const [escogida, setEscogida] = useState<IdCelda | null>(p.nuevas[0] ?? null);
  /** Las que se llenaron desde la última vez que se entró: la miel les sube a la vista. */
  const [estrena, setEstrena] = useState<readonly IdCelda[]>(p.nuevas);
  const vistas = useRef(false);
  useEffect(() => {
    if (repisa) document.querySelector('.mis-cosechas')?.scrollIntoView({ block: 'center' });
  }, [repisa]);
  useEffect(() => {
    if (vistas.current) return;
    vistas.current = true;
    // Lo que se acaba de anotar todavía no se ha contado: aquí no se espera.
    revisarPanal()
      .then(async (l) => {
        if (l.length) {
          setEstrena((x) => [...x, ...l]);
          setEscogida((x) => x ?? l[0]);
        }
        if (l.length || p.nuevas.length) vibrar();
        await yaSeVieron();
      })
      .catch((e) => console.warn('Mi panal no se pudo poner al día:', e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sel = escogida ?? (laQueSigue(p, lleva) || 'todo');
  const oculta = (id: IdCelda) => esSecreta(id) && !p.llenas[id];
  const estado = (id: IdCelda) => (oculta(id) ? '' : p.llenas[id] ? ', llena' : lleva[id] ? `, lleva ${lleva[id]} de ${metaDe(id)}` : ', vacía');
  const dibujo = (id: IdCelda) =>
    oculta(id) ? <b className="mp-que" aria-hidden="true">?</b> : esModulo(id) ? <Personaje de={id} estado={p.llenas[id] ? 'puesto' : 'boceto'} /> : <DibujoDeHecho id={id} aLapiz={!p.llenas[id]} />;

  return (
    <>
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={alVolver} aria-label="Volver a Inicio">
          <Icono nombre="atras" />
        </button>
        <h1>Mi panal</h1>
        <span className="mp-cuenta">
          {cuantasLlenas(p)} de {CELDAS.length}
        </span>
      </header>
      <main className="contenido mi-panal">
        <section className="mp-panal" aria-label="Las celdas">
          {CELDAS.map((id) => {
            const parte = p.llenas[id] ? 1 : oculta(id) ? 0 : Math.min(1, lleva[id] / metaDe(id));
            return (
              <button
                key={id}
                type="button"
                className={`mp-celda${p.llenas[id] ? ' mp-llena' : parte > 0.45 ? ' mp-media' : ''}${estrena.includes(id) && p.llenas[id] ? ' mp-estrena' : ''}`}
                style={{ '--fila': SITIOS[id][0], '--columna': SITIOS[id][1], '--sube': `${p.llenas[id] ? -12 : parte ? (1 - parte) * 112 : 130}px` } as CSSProperties}
                aria-pressed={sel === id}
                aria-label={oculta(id) ? 'Celda secreta' : nombreDe(id) + estado(id)}
                onClick={() => setEscogida(id)}
              >
                <svg className="mp-forma" viewBox="-2.5 -2.5 105 120.47" aria-hidden="true" focusable="false">
                  <clipPath id={`mp-${id}`}>
                    <path d={FORMA} />
                  </clipPath>
                  <path className="mp-cera" d={FORMA} />
                  <g clipPath={`url(#mp-${id})`}>
                    <path className="mp-miel" d="M-10 6C10-2 25 12 50 5S90-1 110 6V160H-10Z" />
                  </g>
                  <path className="mp-orilla" d={FORMA} />
                  {p.llenas[id] && <path className="mp-brillo" d="M16 42V37Q16 34 19 32L38 21" />}
                </svg>
                <span className="mp-dibujo">{dibujo(id)}</span>
              </button>
            );
          })}
        </section>
        <Detalle id={sel} hoy={hoy} dia={p.llenas[sel]} lleva={lleva[sel]} oculta={oculta(sel)} sigue={sel === laQueSigue(p, lleva)} puesto={!esModulo(sel) || a.modulos.includes(sel)}>
          {dibujo(sel)}
        </Detalle>
        <Repisa alAbrir={alCosecha} />
        <p className="ayuda mp-ayuda">Un día cuenta cuando abres el módulo o anotas algo en él. Nadie más ve esto: se queda en tu celular y en tus copias.</p>
      </main>
    </>
  );
}

interface PropsDetalle {
  id: IdCelda;
  hoy: string;
  /** Cuándo se llenó, si ya */
  dia?: string;
  lleva: number;
  oculta: boolean;
  /** Es la que está más cerca de llenarse */
  sigue: boolean;
  puesto: boolean;
  children: ReactNode;
}

function Detalle({ id, hoy, dia, lleva, oculta, sigue, puesto, children }: PropsDetalle) {
  const meta = metaDe(id);
  const unidad = id === 'todo' ? 'módulos' : esModulo(id) ? 'días' : HECHOS[id].unidad;
  const dice = oculta
    ? 'Esta se encuentra sin buscarla.'
    : id === 'todo'
      ? dia ? 'Llenaste las celdas de todos los módulos.' : 'Se llena cuando estén llenas las de todos los módulos.'
      : esModulo(id)
        ? dia ? `Lo usaste ${DIAS_DE_USO} días.` : `${puesto ? '' : 'No lo tienes descargado. '}Úsalo ${DIAS_DE_USO} días. No tienen que ser seguidos.`
        : HECHOS[id].dice;
  return (
    <section className="tarjeta mp-detalle" aria-live="polite">
      <span className="mp-dibujo">{children}</span>
      <div>
        <small>{oculta ? 'Secreta' : dia ? `Llena desde ${desde(dia, hoy)}` : sigue && lleva ? 'La que sigue' : lleva ? 'Va llenándose' : 'Vacía'}</small>
        <h2>{oculta ? '¿Qué será?' : nombreDe(id)}</h2>
      </div>
      <p>{dice}</p>
      {!oculta && !dia && meta > 1 && (
        <div className="mp-va">
          <i style={{ '--parte': lleva / meta } as CSSProperties} />
          {lleva} de {meta} {unidad}
        </div>
      )}
    </section>
  );
}

/** 'hoy', 'ayer' o 'el 19 de diciembre' */
const desde = (dia: string, hoy: string) => {
  const t = fechaCercana(dia, hoy);
  return /^\d/.test(t) ? `el ${t}` : t.toLocaleLowerCase('es');
};
