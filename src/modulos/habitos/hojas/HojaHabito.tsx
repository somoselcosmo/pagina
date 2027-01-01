import { useState } from 'react';
import { diasDelMes, fechaCorta, mesDe, mesEnFrase, mayuscula, sumarDias, sumarMeses } from '../../../base/fechas';
import { cuantos } from '../../../base/formato';
import { useGiro } from '../../../base/movimiento';
import { useAviso, vibrar } from '../../../piezas/avisos';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import Flor, { Petalos } from '../../dibujos/Flor';
import { marcar, pausar, sumar } from '../cambios';
import { useHabitos } from '../contexto';
import { cuantoLleva, cumplido, diaDeLaSemana, estadoEn, planActual, noSeDevuelve, noSeDevuelveElDia, planEn, rachaDe } from '../cuentas';
import { useAnotar, useJuntos, useNocheDe } from '../enLosDos';
import { comoFue, cuando, deCuantas, LETRAS, SE_CORRIGE } from '../textos';
import type { Habito } from '../tipos';

/** Cómo va un hábito: su racha y el mes, día por día. Se toca un día para corregirlo. */
export default function HojaHabito({ h, alCerrar }: { h: Habito; alCerrar: () => void }) {
  const { hoy, abrir, cambiar } = useHabitos();
  const anotar = useAnotar(cambiar);
  const juntos = useJuntos()(h);
  const plan = planActual(h);
  const { meta } = plan;
  const lleva = cuantoLleva(h, hoy);
  const hecho = cumplido(h, hoy);
  const racha = rachaDe(h, hoy);
  const enSemanas = racha.en === 'semanas';
  /** A mano no se puede bajar de lo que ya vio en el otro módulo, si la cuenta no es la misma. */
  const deAlla = h.solo && !juntos ? (h.vistos[hoy] ?? 0) : 0;
  const contar = (cuanto: 1 | -1) => {
    anotar(h, hoy, (d) => sumar(d, h.id, hoy, cuanto));
    vibrar();
  };
  /** El de dormir se marca con la noche, que queda en Salud. */
  const noche = useNocheDe()(hoy);
  const conNoche = h.solo === 'sueno' && noche !== undefined && !h.hechos[hoy];
  const alternar = () => {
    if (conNoche) return abrir({ que: 'noche', fecha: hoy });
    anotar(h, hoy, (d) => marcar(d, h.id, hoy, hecho ? 0 : 1));
    vibrar();
  };
  return (
    <Hoja
      titulo={h.nombre}
      clase="modulo-habitos h-hoja-habito"
      alCerrar={alCerrar}
      cabeza={
        <div className="cabeza-detalle">
          <Flor forma={h.forma} color={h.color} />
          <div>
            <h2>{h.nombre}</h2>
            <p className="suave">{cuando(plan, h.rato, h.solo)}</p>
          </div>
        </div>
      }
      pie={
        <>
          {plan.pausa ? (
            <button type="button" className="boton" onClick={() => cambiar((d) => pausar(d, h.id, hoy, false), `${h.nombre} sigue desde hoy`)}>
              Seguir desde hoy
            </button>
          ) : meta > 1 ? (
            <div className="h-contar">
              <button type="button" onClick={() => contar(-1)} disabled={lleva <= deAlla} aria-label="Quitar uno">
                <Icono nombre="menos" grosor={2.6} />
              </button>
              <p aria-live="polite">
                <strong key={lleva}>{lleva}</strong> de {deCuantas(h, meta)} hoy
              </p>
              <button type="button" onClick={() => contar(1)} aria-label="Sumar uno">
                <Icono nombre="mas" grosor={2.6} />
              </button>
            </div>
          ) : (
            <button type="button" className={`boton${hecho ? ' boton-suave h-ya' : ''}`} aria-pressed={hecho} disabled={conNoche ? !!noche : noSeDevuelve(h, hoy, juntos)} onClick={alternar}>
              {hecho && <Icono nombre="listo" tamano={22} grosor={2.8} />}
              {conNoche ? (noche ? comoFue(h, noche, 'Anoche') : 'Anotar la noche') : hecho ? 'Hecho hoy' : 'Ya lo hice hoy'}
            </button>
          )}
          <div className="h-dos">
            <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'cambiar', id: h.id })}>
              Cambiar
            </button>
            {!plan.pausa && (
              <button type="button" className="boton boton-suave" onClick={() => cambiar((d) => pausar(d, h.id, hoy, true), `${h.nombre} queda en pausa: la racha se guarda`)}>
                Pausar
              </button>
            )}
          </div>
        </>
      }
    >
      <div className="h-dos h-rachas">
        <p>
          <b key={racha.van}>{racha.van}</b>
          <span>{enSemanas ? (racha.van === 1 ? 'semana de racha' : 'semanas de racha') : racha.van === 1 ? 'día de racha' : 'días de racha'}</span>
        </p>
        <p>
          <b>{racha.mejor}</b>
          <span>{racha.mejor > 0 ? `la más larga, en ${mesEnFrase(mesDe(racha.mejorFue), hoy)}` : 'la más larga'}</span>
        </p>
      </div>
      <ElMes h={h} />
      <p className="h-nota-racha">
        <Icono nombre="flor" tamano={22} />
        <span>
          <LaRacha h={h} />
        </span>
      </p>
    </Hoja>
  );
}

/** Lo que pasa si se falla, dicho con lo que pasó. */
function LaRacha({ h }: { h: Habito }) {
  const { hoy } = useHabitos();
  const { van, en, espera, perdono } = rachaDe(h, hoy);
  if (planActual(h).pausa) {
    return (
      <>
        <b>Está en pausa.</b> {van > 0 ? 'La racha te espera, y estos días no cuentan.' : 'Estos días no cuentan.'}
      </>
    );
  }
  if (en === 'semanas') {
    if (espera) {
      return (
        <>
          <b>La semana pasada no alcanzaste, y la racha te está esperando.</b> Vuelve a empezar si esta tampoco.
        </>
      );
    }
    return <>Si una semana no alcanzas, la racha te espera. Solo vuelve a empezar si son dos seguidas.</>;
  }
  if (espera) {
    return (
      <>
        <b>La última vez no lo hiciste, y la racha te está esperando.</b> Vuelve a empezar si hoy tampoco.
      </>
    );
  }
  // Solo si fue hace poco: lo de hace meses ya no viene al caso.
  if (perdono > sumarDias(hoy, -30)) {
    return (
      <>
        <b>El {mesDe(perdono) === mesDe(hoy) ? Number(perdono.slice(8)) : fechaCorta(perdono, hoy)} no lo hiciste, y la racha te esperó.</b> Solo vuelve a empezar si fallas dos días seguidos.
      </>
    );
  }
  return <>Si fallas un día, la racha te espera. Solo vuelve a empezar si fallas dos seguidos.</>;
}

function ElMes({ h }: { h: Habito }) {
  const { hoy, abrir, cambiar } = useHabitos();
  const nocheDe = useNocheDe();
  const avisar = useAviso();
  const anotar = useAnotar(cambiar);
  const juntos = useJuntos()(h);
  const [mes, setMes] = useState(mesDe(hoy));
  const giro = useGiro(mes);
  const primero = [h.planes[0].desde, ...Object.keys(h.hechos), ...Object.keys(h.vistos)].reduce((a, b) => (a < b ? a : b));
  const dias = Array.from({ length: diasDelMes(mes) }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`);
  const hechos = dias.filter((f) => f <= hoy && cumplido(h, f)).length;
  const tocarDia = (f: string) => {
    const noche = h.solo === 'sueno' && !h.hechos[f] ? nocheDe(f) : undefined;
    if (noche !== undefined) return noche ? avisar({ texto: `${comoFue(h, noche, f === hoy ? 'Anoche' : 'Esa noche')}. ${SE_CORRIGE.sueno.hoy}` }) : abrir({ que: 'noche', fecha: f });
    if (h.solo && noSeDevuelveElDia(h, f, juntos)) return avisar({ texto: SE_CORRIGE[h.solo].eseDia });
    const si = !cumplido(h, f);
    anotar(h, f, (d) => marcar(d, h.id, f, si ? (planEn(h, f) ?? h.planes[0]).meta : 0));
    vibrar();
  };
  return (
    <div>
      <div className="h-mes-cabeza">
        <button type="button" className="boton-icono" onClick={() => setMes(sumarMeses(mes, -1))} disabled={mes <= sumarMeses(mesDe(primero), -1)} aria-label="Mes anterior">
          <Icono nombre="atras" tamano={20} />
        </button>
        <h3 aria-live="polite">
          {mayuscula(mesEnFrase(mes, hoy))}: {cuantos(hechos, 'día', 'días')}
        </h3>
        <button type="button" className="boton-icono" onClick={() => setMes(sumarMeses(mes, 1))} disabled={mes >= mesDe(hoy)} aria-label="Mes siguiente">
          <Icono nombre="adelante" tamano={20} />
        </button>
      </div>
      <div className="h-mes h-mes-letras" aria-hidden="true">
        {LETRAS.map((l, i) => (
          <small key={i}>{l}</small>
        ))}
      </div>
      <div className="h-mes" key={mes} data-giro={giro}>
        {dias.map((f, i) => {
          const columna = i === 0 ? { gridColumnStart: diaDeLaSemana(f) + 1 } : undefined;
          if (f > hoy) {
            return (
              <span className="h-dia" key={f} style={columna}>
                {i + 1}
              </span>
            );
          }
          const estado = estadoEn(h, f, hoy);
          const parte = Math.min(1, cuantoLleva(h, f) / (planEn(h, f) ?? h.planes[0]).meta);
          const dice = estado === 'hecho' ? 'hecho' : parte > 0 ? 'a medias' : estado === 'pausa' ? 'en pausa' : estado === null || estado === 'descansa' || estado === 'cumplida' ? 'no tocaba' : f === hoy ? 'todavía no' : 'sin hacer';
          return (
            <button type="button" className={`h-dia${estado === 'hecho' ? ' hecho' : ''}${f === hoy ? ' es-hoy' : ''}`} key={f} style={columna} onClick={() => tocarDia(f)} aria-pressed={estado === 'hecho'} aria-label={`${fechaCorta(f, hoy)}: ${dice}`}>
              {estado === 'hecho' ? (
                <svg viewBox="-42 -42 84 84" aria-hidden="true" data-color={h.color}>
                  <Petalos forma={h.forma} color={h.color} linea={2.6}>
                    <circle className="h-centro" r="19.5" />
                  </Petalos>
                </svg>
              ) : (
                parte > 0 && (
                  <svg viewBox="-42 -42 84 84" aria-hidden="true" data-color={h.color}>
                    <circle className="h-aro-va" r="34" pathLength="100" strokeDasharray={`${parte * 100} 100`} transform="rotate(-90)" />
                  </svg>
                )
              )}
              <span>{i + 1}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
