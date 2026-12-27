import { useEffect, useRef, useState } from 'react';
import { MESES } from '../../src/base/fechas';
import { cuantos } from '../../src/base/formato';
import { laHora } from '../../src/modulos/almanaque/textos';
import Icono from '../../src/piezas/Icono';
import Corazon, { quieto, type ControlCorazon } from './Corazon';
import { Curitas, Muneco } from './Cuerpo';
import { conFecha, diasEntre, elDe, FUERZA, HOY, letra, sumarDias, type Dolor, type Momento, type Remedio } from './datos';
import { Blister, Pastilla } from './dibujos';

export interface Cita {
  id: string;
  que: string;
  fecha: string;
  hora?: string;
  donde?: string;
}
const MOMENTOS = [
  { id: 'manana', dice: 'En la mañana', icono: 'amanecer' },
  { id: 'noche', dice: 'En la noche', icono: 'luna' },
] as const;
export const EN: Record<Momento, string> = { manana: 'en la mañana', noche: 'en la noche' };

/** Hasta qué día alcanza, tomando una diaria desde la próxima que toca. */
export const alcanza = (r: Remedio, tomas: ReadonlySet<string>) => sumarDias(HOY, r.quedan - (tomas.has(`${HOY} ${r.momento}`) ? 0 : 1));

/** Una pastilla sale de su cajita y cae en la boca del corazón. Vuela una copia: la de verdad ya no está en la caja. */
function volar(de: Element, boca: DOMRect, espera: number, alLlegar: () => void) {
  if (quieto()) return alLlegar();
  const a = de.getBoundingClientRect();
  const copia = de.cloneNode(true) as SVGElement;
  Object.assign(copia.style, { position: 'fixed', left: `${a.x}px`, top: `${a.y}px`, width: `${a.width}px`, height: `${a.height}px`, zIndex: '30', pointerEvents: 'none' });
  de.closest('.app')!.append(copia);
  const [dx, dy] = [boca.x + boca.width / 2 - a.x - a.width / 2, boca.y + boca.height * 0.78 - a.y - a.height / 2];
  copia
    .animate(
      [
        { transform: 'none', easing: 'cubic-bezier(.2,.6,.5,1)' },
        { transform: `translate(${dx * 0.55}px,${dy - 58}px) scale(1.5) rotate(210deg)`, offset: 0.6, easing: 'cubic-bezier(.5,0,.9,.5)' },
        { transform: `translate(${dx}px,${dy}px) scale(.45) rotate(400deg)` },
      ],
      { duration: 720, delay: espera },
    )
    .finished.then(() => {
      copia.remove();
      alLlegar();
    });
}

interface PropsPastillero {
  dias: readonly string[];
  remedios: readonly Remedio[];
  tomas: ReadonlySet<string>;
  alTomar: (toma: string, si: boolean) => void;
  boca: () => DOMRect | undefined;
  alTragar: (como: 'traga' | 'feliz') => void;
}

/** El pastillero de la semana. Contesta lo que uno siempre se pregunta: ¿ya me la tomé? */
function Pastillero({ dias, remedios, tomas, alTomar, boca, alTragar }: PropsPastillero) {
  const tocar = (e: React.MouseEvent<HTMLButtonElement>, toma: string, como: string) => {
    const caja = e.currentTarget;
    if (como === 'viene') {
      if (!quieto()) caja.animate([{ transform: 'none' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], { duration: 220 });
      return;
    }
    const pastillas = caja.querySelectorAll('.s-pastilla');
    const donde = boca();
    if (como !== 'tomada' && donde && pastillas.length) {
      alTragar('traga');
      pastillas.forEach((p, i) => volar(p, donde, i * 90, () => i === pastillas.length - 1 && alTragar('feliz')));
    }
    alTomar(toma, como !== 'tomada');
  };
  return (
    <div className="s-pastillero">
      {MOMENTOS.map(({ id, dice, icono }) => (
        <div key={id} className="s-turno" data-momento={id}>
          <p><Icono nombre={icono} tamano={18} grosor={2.2} />{dice}</p>
          <div className="s-cajas">
            {dias.map((f) => {
              const van = remedios.filter((r) => r.momento === id);
              const toma = `${f} ${id}`;
              const como = !van.length ? 'nada' : tomas.has(toma) ? 'tomada' : f < HOY ? 'falta' : f === HOY ? 'toca' : 'viene';
              const lee = { nada: 'no hay nada', tomada: 'ya te la tomaste', falta: 'se te pasó', toca: 'te falta', viene: 'todavía no toca' }[como];
              return (
                <button type="button" key={f} data-como={como} disabled={como === 'nada'} aria-label={`${conFecha(f)} ${EN[id]}: ${lee}`} onClick={(e) => tocar(e, toma, como)}>
                  <i className="s-caja">
                    {como === 'tomada' ? <Icono nombre="listo" tamano={16} grosor={3} /> : van.map((r) => <Pastilla key={r.id} forma={r.forma} />)}
                  </i>
                  <i className="s-tapa" />
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="s-letras" aria-hidden="true">{dias.map((f) => <b key={f} data-hoy={f === HOY || undefined}>{letra(f)}</b>)}</div>
    </div>
  );
}

interface Props extends Omit<PropsPastillero, 'boca' | 'alTragar'> {
  dolores: readonly Dolor[];
  citas: readonly Cita[];
  enMercado: ReadonlySet<string>;
  alRemedio: (id: string) => void;
  alMercado: (id: string) => void;
  alNuevo: (que: 'remedio' | 'cita' | 'duele') => void;
  alPaso: (id: string) => void;
  alMedico: (id: string) => void;
  alEmergencia: () => void;
}

export default function Cuidarme({ dias, remedios, tomas, alTomar, dolores, citas, enMercado, alRemedio, alMercado, alNuevo, alPaso, alMedico, alEmergencia }: Props) {
  const corazon = useRef<ControlCorazon>(null);
  const [cara, setCara] = useState<'traga' | 'feliz'>();
  const [despega, setDespega] = useState<string>();
  useEffect(() => {
    if (cara !== 'feliz') return;
    corazon.current?.brincar();
    const t = setTimeout(() => setCara(undefined), 1500);
    return () => clearTimeout(t);
  }, [cara]);

  const faltan = remedios.filter((r) => !tomas.has(`${HOY} ${r.momento}`));
  const duelen = dolores.filter((d) => !d.hasta);
  const lado = duelen.find((d) => d.sitio)?.sitio?.lado ?? 'frente';
  return (
    <>
      <section className="s-cuido">
        <div aria-live="polite">
          <h2>{faltan.length ? `Te falta la de ${EN[faltan[0].momento].slice(3)}` : 'Listo por hoy'}</h2>
          <p className="suave">{faltan.length ? `${faltan.map((r) => r.nombre).join(' y ')}. Tócala cuando te la tomes.` : 'Ya te tomaste las de hoy.'}</p>
        </div>
        <Corazon control={corazon} cara={cara ?? (duelen.some((d) => d.fuerza === 'duele') ? 'duele' : 'bien')} curita={duelen.length > 0} />
      </section>
      <Pastillero {...{ dias, remedios, tomas, alTomar }} boca={() => corazon.current?.boca()} alTragar={setCara} />

      <section className="seccion">
        <div className="seccion-cabeza"><h2>Mis remedios</h2></div>
        <div className="tarjeta s-remedios">
          {remedios.map((r) => {
            const poco = r.quedan <= 5;
            return (
              <div key={r.id}>
                <button type="button" onClick={() => alRemedio(r.id)}>
                  <Blister de={r} />
                  <span><b>{r.nombre}</b>{r.dice}</span>
                  <Icono nombre="adelante" tamano={18} grosor={2.6} />
                </button>
                <p className={poco ? 'estado estado-cerca' : 'estado suave'}>
                  <Icono nombre={poco ? 'alerta' : 'calendario'} tamano={18} grosor={2.2} />
                  {cuantos(r.quedan, 'pastilla. Alcanza', 'pastillas. Alcanzan')} hasta el {elDe(alcanza(r, tomas))}
                </p>
                {poco && (enMercado.has(r.id)
                  ? <p className="estado estado-bien"><Icono nombre="listo" tamano={18} grosor={2.6} />Ya está en tu lista de Mercado</p>
                  : <button type="button" className="boton boton-suave boton-corto" onClick={() => alMercado(r.id)}><Icono nombre="mercado" tamano={20} />Anotar en Mercado</button>)}
              </div>
            );
          })}
          <button type="button" className="enlace" onClick={() => alNuevo('remedio')}>Agregar un remedio</button>
        </div>
      </section>

      <section className="seccion">
        <div className="seccion-cabeza"><h2>¿Qué sientes?</h2></div>
        <div className="tarjeta s-siento">
          <button type="button" className="s-chiquito" onClick={() => alNuevo('duele')} aria-label="Poner una curita donde te duele">
            <Muneco lado={lado}><Curitas {...{ lado, despega }} dolores={duelen} /></Muneco>
          </button>
          <div>
            {duelen.length === 0 && <p><b>Nada, por ahora.</b> Si algo te duele, pon una curita. Queda el día y cuánto duró, para contárselo al médico.</p>}
            {duelen.map((d) => (
              <div key={d.id} className={d.id === despega ? 's-se-va' : undefined}>
                <p><b>{d.que}</b>{FUERZA[d.fuerza]}, desde {d.desde === HOY ? 'hoy' : `el ${conFecha(d.desde)}`}</p>
                <button type="button" className="boton boton-suave boton-corto" onClick={() => { setDespega(d.id); setTimeout(() => { setDespega(undefined); alPaso(d.id); }, quieto() ? 0 : 480); }}>Ya se me pasó</button>
              </div>
            ))}
            <button type="button" className="enlace" onClick={() => alNuevo('duele')}>{duelen.length ? 'Me duele algo más' : 'Me duele algo'}</button>
          </div>
        </div>
      </section>

      <section className="seccion">
        <div className="seccion-cabeza"><h2>Mis citas</h2></div>
        <div className="tarjeta s-citas">
          {citas.map((c) => {
            const faltan = diasEntre(HOY, c.fecha);
            return (
              <div key={c.id}>
                <span className="s-hojita"><small>{MESES[Number(c.fecha.slice(5, 7)) - 1].slice(0, 3)}</small><b>{Number(c.fecha.slice(8))}</b></span>
                <p><b>{c.que}</b>{faltan === 0 ? 'Hoy' : faltan === 1 ? 'Mañana' : `En ${faltan} días`}{c.hora ? `, a las ${laHora(c.hora)}` : ''}{c.donde && <small>{c.donde}</small>}</p>
                <button type="button" className="boton" onClick={() => alMedico(c.id)}><Icono nombre="hoja" tamano={20} />La hoja para el médico</button>
              </div>
            );
          })}
          <button type="button" className="enlace" onClick={() => alNuevo('cita')}>Agregar una cita</button>
        </div>
      </section>

      <button type="button" className="s-emergencia" onClick={alEmergencia}>
        <Icono nombre="telefono" tamano={26} />
        <span><b>Si hay una emergencia</b>Mi sangre, mis alergias y a quién llamar</span>
        <Icono nombre="adelante" tamano={18} grosor={2.6} />
      </button>
    </>
  );
}
