/* Copia de src/modulos/habitos/Hoy.tsx con los huecos: solo para el boceto. */
import { useRef, useState, type ReactNode } from 'react';
import { mesDe, MESES, mayuscula, sumarDias, sumarMeses } from '../../src/base/fechas';
import { porciento } from '../../src/base/formato';
import { useLoVisto } from '../../src/base/movimiento';
import { useDeNoche } from '../../src/base/useHoy';
import Cifra from '../../src/piezas/Cifra';
import Icono, { type NombreIcono } from '../../src/piezas/Icono';
import Matera from '../../src/modulos/dibujos/Matera';
import { useHabitos, useSinEncoger, useSolos } from '../../src/modulos/habitos/contexto';
import { delDia, diaDeLaSemana, enLaSemana, materaDelMes, RATOS, todoListo, type DelDia, type UnDia } from '../../src/modulos/habitos/cuentas';
import { materaDe, materaPasada, pinturaDe } from '../../src/modulos/habitos/flores';
import Redondel from '../../src/modulos/habitos/Redondel';
import { sugerencias } from '../../src/modulos/habitos/sugerencias';
import { algunos, DIAS, LETRAS, notaDe } from '../../src/modulos/habitos/textos';
import type { Rato } from '../../src/modulos/habitos/tipos';
import { useMarcar } from '../../src/modulos/habitos/Vuelo';

import ConGrietas, { lasDelDia } from './Grietas';
import RenglonHueco, { IconoHueco, PrimerHueco } from './Hueco';
import { abiertosEl, activos, type Hueco } from './huecos';

type Grupo = Rato | 'descansan';

interface Props {
  huecos: readonly Hueco[];
  alCaer: (id: string, fecha: string) => void;
  alVer: (id: string) => void;
  /** Empezar a dejar algo */
  alDejar: () => void;
  invita: boolean;
  alNoInvitar: () => void;
}

export default function Hoy({ huecos, alCaer, alVer, alDejar, invita, alNoInvitar }: Props) {
  const { datos, hoy, cambiar } = useHabitos();
  /** El día que se está mirando, si no es hoy. */
  const [otro, setOtro] = useState('');
  const fecha = otro && otro < hoy ? otro : hoy;
  const esHoy = fecha === hoy;
  const sitio = useRef<HTMLDivElement>(null);
  const { marcar, vuelos, control, sonrie } = useMarcar(fecha, cambiar, sitio);
  const textos = useSinEncoger();
  const dia = delDia(datos, fecha, hoy);
  const listo = todoListo(dia);
  const parte = dia.total ? dia.hechos / dia.total : 0;
  const iba = useLoVisto('habitos.parte', parte, 0);
  const noche = useDeNoche();

  // Lo que ya estaba completo al entrar sale recogido: así se ve lo que falta. Lo que se completa ahora se queda en su sitio.
  const [recogidos, setRecogidos] = useState<ReadonlySet<Grupo>>(() => new Set([...RATOS.map((r) => r.id).filter((r) => todoListo(delRato(dia, r))), 'descansan' as const]));
  const recoger = (g: Grupo) => setRecogidos((s) => (s.has(g) ? new Set([...s].filter((x) => x !== g)) : new Set(s).add(g)));

  // La visita solo se ve llegar si se cumplió todo aquí mismo.
  const [habia, setHabia] = useState({ listo, llega: false });
  if (habia.listo !== listo) setHabia({ listo, llega: listo && esHoy });

  if (!datos.habitos.some((h) => !h.hasta) && !activos(huecos).length) return <Primero />;
  const matera = (
    <Matera
      flores={materaDe(datos, fecha, hoy)}
      parte={parte}
      desde={iba}
      cara={listo || sonrie ? 'feliz' : 'bien'}
      ventana={noche ? 'noche' : 'dia'}
      visita={listo && esHoy}
      llega={habia.llega}
      control={control}
    />
  );
  return (
    <>
      <section className="tarjeta h-frente" aria-label="Cómo va el día">
        <div className="h-frente-texto" ref={textos}>
          <ComoVa dia={dia} fecha={fecha} noche={noche} />
          {activos(huecos).length > 0 && <SeRiega cuantos={abiertosEl(huecos, fecha).length} esHoy={esHoy} />}
          {!esHoy && (
            <button type="button" className="enlace" onClick={() => setOtro('')}>
              Volver a hoy
            </button>
          )}
        </div>
        <div ref={sitio} className={vuelos.length ? 'h-llegando' : undefined}>
          <ConGrietas de={lasDelDia(huecos, fecha, hoy)}>{matera}</ConGrietas>
        </div>
        <Semana fecha={fecha} alEscoger={setOtro} huecos={huecos} />
      </section>

      <RecienGuardada />

      {RATOS.map(({ id, nombre, icono }) => {
        const suyo = delRato(dia, id);
        const plegado = esHoy && recogidos.has(id) && todoListo(suyo);
        return (
          <UnGrupo
            key={id}
            nombre={nombre}
            icono={icono}
            filas={suyo.filas}
            cuenta={suyo.total ? `${suyo.hechos} de ${suyo.total}` : ''}
            plegado={plegado}
            alPlegar={plegado ? () => recoger(id) : undefined}
          >
            {suyo.filas.map((x) => (
              <Renglon key={x.h.id} fila={x} fecha={fecha} alTocar={marcar} />
            ))}
          </UnGrupo>
        );
      })}
      {!huecos.length && invita && <PrimerHueco alDejar={alDejar} alCerrar={alNoInvitar} />}
      {activos(huecos).length > 0 && (
        <section className="h-grupo hu-grupo">
          <h2>
            <IconoHueco />
            Lo que estoy dejando
          </h2>
          <ul className="tarjeta h-lista">
            {activos(huecos).map((h) => (
              <RenglonHueco key={h.id} h={h} fecha={fecha} hoy={hoy} alCaer={() => alCaer(h.id, fecha)} alVer={() => alVer(h.id)} />
            ))}
          </ul>
        </section>
      )}
      <UnGrupo
        nombre={esHoy ? 'Hoy no tocan' : 'Ese día no tocaban'}
        icono="calendario"
        filas={dia.descansan}
        cuenta={String(dia.descansan.length)}
        plegado={recogidos.has('descansan')}
        alPlegar={() => recoger('descansan')}
      >
        {dia.descansan.map((x) => (
          <Renglon key={x.h.id} fila={x} fecha={fecha} />
        ))}
      </UnGrupo>
      {vuelos}
    </>
  );
}

const delRato = (dia: UnDia, rato: Rato): UnDia => {
  const filas = dia.filas.filter((x) => x.h.rato === rato);
  return { filas, descansan: [], hechos: filas.filter((x) => x.estado === 'hecho').length, total: filas.filter((x) => x.estado !== 'puede').length };
};

/** Lo primero que se lee: cuánto va y qué falta. */
function ComoVa({ dia, fecha, noche }: { dia: UnDia; fecha: string; noche: boolean }) {
  const { hoy } = useHabitos();
  const esHoy = fecha === hoy;
  const faltan = dia.filas.filter((x) => x.estado === 'falta').map((x) => x.h.nombre);
  const pueden = dia.filas.filter((x) => x.estado === 'puede').map((x) => x.h.nombre);
  const cual = fecha === sumarDias(hoy, -1) ? 'Ayer' : `El ${DIAS[diaDeLaSemana(fecha)]}`;
  if (todoListo(dia) && esHoy) {
    return (
      <>
        <h2>¡Todo listo por hoy!</h2>
        <p className="suave">Tu matera está florecida y {noche ? 'llegaron las luciérnagas' : 'llegó un colibrí'}.</p>
      </>
    );
  }
  if (!dia.total) {
    return (
      <>
        <h2>{esHoy ? 'Hoy no hay afán' : cual}</h2>
        <p className="suave">{esHoy ? (pueden.length ? `Si quieres, adelanta ${algunos(pueden, 2)}.` : 'Ningún hábito toca hoy.') : 'No había ningún hábito para ese día.'}</p>
      </>
    );
  }
  return (
    <>
      <p className="suave">{esHoy ? 'Hoy llevas' : `${cual} hiciste`}</p>
      <Cifra key={fecha} valor={dia.hechos} escribir={String} unidad={`de ${dia.total}`} tope="2.375rem" />
      <p className="suave">{faltan.length ? `${esHoy ? (faltan.length === 1 ? 'Falta' : 'Faltan') : faltan.length === 1 ? 'Faltó' : 'Faltaron'} ${algunos(faltan)}.` : '¡Todo listo!'}</p>
    </>
  );
}

/** Los huecos, en un renglón: cuántos se están regando ese día. */
function SeRiega({ cuantos, esHoy }: { cuantos: number; esHoy: boolean }) {
  return (
    <p className="hu-dice" data-abierto={cuantos > 0 || undefined} aria-live="polite">
      <Icono nombre="gota" tamano={18} />
      <span>{cuantos ? `Se ${esHoy ? 'riega' : 'regó'} por ${cuantos === 1 ? 'un hueco' : `${cuantos} huecos`}` : esHoy ? 'Hoy no se riega' : 'No se regó'}</span>
    </p>
  );
}

const VUELTA = 2 * Math.PI * 10;

/** De lunes a domingo. Se toca un día que ya pasó para corregirlo. */
function Semana({ fecha, alEscoger, huecos }: { fecha: string; alEscoger: (f: string) => void; huecos: readonly Hueco[] }) {
  const { datos, hoy } = useHabitos();
  const lunes = sumarDias(hoy, -diaDeLaSemana(hoy));
  return (
    <div className="h-semana" role="group" aria-label="Esta semana">
      {LETRAS.map((letra, i) => {
        const f = sumarDias(lunes, i);
        const dia = f <= hoy ? delDia(datos, f, hoy) : null;
        const parte = dia?.total ? dia.hechos / dia.total : null;
        const riega = f <= hoy ? abiertosEl(huecos, f).length : 0;
        const dice = dia?.total ? `${dia.hechos} de ${dia.total}` : f > hoy ? 'todavía no llega' : 'nada para ese día';
        return (
          <button type="button" key={f} aria-pressed={f === fecha} disabled={f > hoy} onClick={() => alEscoger(f === hoy ? '' : f)} aria-label={`${mayuscula(DIAS[i])}: ${dice}${riega ? `, y caí en ${riega}` : ''}`}>
            {letra}
            <svg viewBox="-13 -13 26 26" aria-hidden="true">
              {parte === null ? (
                <circle className="h-sin" r="10" />
              ) : parte === 1 ? (
                <g className="h-lleno" key="lleno">
                  <circle r="11.5" />
                  <path d="M-4.8.4l3.3 3.4L5-3.9" />
                </g>
              ) : (
                <>
                  <circle className="h-pista" r="10" />
                  {parte > 0 && <circle className="h-va" r="10" strokeDasharray={`${VUELTA * parte} ${VUELTA}`} transform="rotate(-90)" />}
                </>
              )}
              {riega > 0 && <path className="hu-dia" d="M9 2.5c3.2 4 4.6 6 4.6 8.4a4.6 4.6 0 0 1-9.2 0C4.4 8.5 5.8 6.5 9 2.5Z" />}
            </svg>
          </button>
        );
      })}
    </div>
  );
}

/** Los primeros días del mes se cuenta que la matera anterior ya está en la repisa. */
function RecienGuardada() {
  const { datos, hoy, abrir } = useHabitos();
  const mes = sumarMeses(mesDe(hoy), -1);
  const pasada = Number(hoy.slice(8)) <= 3 ? materaDelMes(datos, mes, hoy) : null;
  if (!pasada?.parte) return null;
  return (
    <button type="button" className="tarjeta h-guardada" onClick={() => abrir({ que: 'mes', mes })}>
      <Matera flores={materaPasada(pasada, hoy)} cara="feliz" {...pinturaDe(mes)} />
      <span className="fila-texto">
        <span className="fila-titulo">La matera de {MESES[Number(mes.slice(5)) - 1]} ya está en tu repisa</span>
        <span className="fila-nota">Cumpliste {porciento(pasada.parte)}. Esta empieza de cero.</span>
      </span>
      <Icono nombre="adelante" tamano={20} />
    </button>
  );
}

interface PropsGrupo {
  nombre: string;
  icono: NombreIcono;
  filas: readonly DelDia[];
  cuenta: string;
  plegado: boolean;
  /** Se puede abrir o recoger */
  alPlegar?: () => void;
  children: ReactNode;
}

/** Los de la mañana, los del día o los de la noche. Recogido es un solo renglón, con sus flores. */
function UnGrupo({ nombre, icono, filas, cuenta, plegado, alPlegar, children }: PropsGrupo) {
  if (!filas.length) return null;
  if (plegado) {
    return (
      <button type="button" className="tarjeta h-recogido" aria-expanded={false} onClick={alPlegar}>
        <Icono nombre={icono} tamano={22} />
        <span>{nombre}</span>
        <span className="h-recogido-flores">
          {filas.slice(0, 5).map(({ h, estado }) => estado === 'hecho' && <Redondel key={h.id} h={h} hecho />)}
        </span>
        <span className="suave">{cuenta}</span>
        <Icono nombre="abrir" tamano={20} />
      </button>
    );
  }
  return (
    <section className="h-grupo">
      <h2>
        <Icono nombre={icono} tamano={22} />
        {nombre}
        {cuenta && (
          <span className="suave" key={cuenta}>
            {cuenta}
          </span>
        )}
      </h2>
      <ul className="tarjeta h-lista">{children}</ul>
    </section>
  );
}

/** Un hábito: se toca para marcarlo, y la flecha muestra cómo va. */
function Renglon({ fila, fecha, alTocar }: { fila: DelDia; fecha: string; alTocar?: (x: DelDia, boton: HTMLElement) => void }) {
  const { hoy, abrir, recien } = useHabitos();
  const { h, estado, lleva, meta } = fila;
  const hecho = estado === 'hecho';
  const nota = notaDe(fila, hoy, fecha === hoy, enLaSemana(h, fecha));
  const texto = (
    <>
      <Redondel h={h} hecho={hecho} lleva={lleva} meta={meta} />
      <span className="fila-texto">
        <span className="fila-titulo">{h.nombre}</span>
        <span className="fila-nota">{nota}</span>
      </span>
    </>
  );
  return (
    <li className={`h-renglon${recien.has(h.id) ? ' fila-nueva' : ''}`}>
      {!alTocar ? (
        <span className="h-marca">{texto}</span>
      ) : meta > 1 ? (
        <button type="button" className="h-marca" onClick={(e) => alTocar(fila, e.currentTarget)} aria-label={`${hecho ? 'Quitar uno' : 'Sumar uno'} a ${h.nombre}: ${nota}`}>
          {texto}
        </button>
      ) : (
        <button type="button" className="h-marca" role="checkbox" aria-checked={hecho} onClick={(e) => alTocar(fila, e.currentTarget)}>
          {texto}
        </button>
      )}
      <button type="button" className="boton-icono" onClick={() => abrir({ que: 'habito', id: h.id })} aria-label={`Ver ${h.nombre}`}>
        <Icono nombre="adelante" tamano={20} />
      </button>
    </li>
  );
}

/** Todavía no hay nada sembrado: la matera duerme. */
function Primero() {
  const { datos, abrir } = useHabitos();
  const noche = useDeNoche();
  return (
    <section className="tarjeta comienzo h-primero">
      <Matera flores={[]} cara="dormido" ventana={noche ? 'noche' : 'dia'} />
      <h2>{datos.habitos.length ? 'Siembra un hábito' : 'Siembra tu primer hábito'}</h2>
      <p>Cada hábito es una flor. Se abre el día que lo cumples, y crece con el mes.</p>
      <Propuestas cuantas={6} alEscoger={(texto) => abrir({ que: 'sembrar', texto })} datos={datos} />
    </section>
  );
}

function Propuestas({ datos, cuantas, alEscoger }: { datos: Parameters<typeof sugerencias>[0]; cuantas: number; alEscoger: (texto: string) => void }) {
  const l = sugerencias(datos, useSolos(), cuantas);
  if (!l.length) return null;
  return (
    <div className="opciones" role="group" aria-label="Para empezar">
      {l.map((s) => (
        <button type="button" key={s.texto} className="opcion" onClick={() => alEscoger(s.texto)}>
          <Icono nombre="mas" tamano={16} grosor={3} />
          {s.corto}
        </button>
      ))}
    </div>
  );
}
