/* El historial: una barra por noche, desde que uno se duerme (arriba) hasta que se despierta (abajo). Se toca o se arrastra el dedo para ver cada una, y un día vacío se toca para anotarlo. */
import { useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { DIAS, diaSemana, mayuscula, sumarDias } from '../../../base/fechas';
import Icono from '../../../piezas/Icono';
import Segmento from '../../../piezas/Segmento';
import { diaCorto } from '../cuentas';
import { cualNoche, dura, enHoras, hm, hora, horaCorta, las, promedio } from './cuentas';
import type { Noche } from '../tipos';

type Largo = '7' | '28';
interface Props {
  /** Las anotadas hasta hoy: por lo menos una */
  noches: readonly Noche[];
  meta: number;
  hoy: string;
  cual?: string;
  alVer: (fecha: string) => void;
  /** Los días que ya se pueden anotar */
  yaPaso: (fecha: string) => boolean;
  alAnotar: (fecha: string) => void;
}
export default function Historial({ noches, meta, hoy, cual, alVer, yaPaso, alAnotar }: Props) {
  const [largo, setLargo] = useState<Largo>('7');
  const [atras, setAtras] = useState(0);
  const n = Number(largo);
  const tramo = (a: number) => { const fin = sumarDias(hoy, -a * n); const ini = sumarDias(fin, 1 - n); return noches.filter((x) => x.fecha >= ini && x.fecha <= fin); };
  const fechas = Array.from({ length: n }, (_, i) => sumarDias(hoy, i + 1 - n - atras * n));
  const estas = tramo(atras);
  const otras = tramo(atras + 1);
  const hayMas = noches.some((x) => x.fecha < fechas[0]);
  // La misma escala en todo el historial: así dos semanas se pueden comparar.
  const [arriba, abajo] = useMemo(() => [Math.floor(Math.min(...noches.map((x) => x.dormi)) / 60) * 60 - 20, Math.ceil(Math.max(...noches.map((x) => x.desperto)) / 60) * 60 + 20], [noches]);
  const pct = (min: number) => (100 * (min - arriba)) / (abajo - arriba);
  const horas = Array.from({ length: 13 }, (_, i) => (i - 4) * 120).filter((h) => h > arriba && h < abajo);
  const media = Math.round(promedio(estas.map(dura)));
  const cambio = estas.length > 2 && otras.length > 2 ? media - Math.round(promedio(otras.map(dura))) : undefined;
  const periodo = largo === '7' ? 'los siete días de antes' : 'las cuatro semanas de antes';
  const cortas = estas.filter((x) => dura(x) < meta).length;

  const ver = (f: string) => { if (f !== cual && noches.some((x) => x.fecha === f)) alVer(f); };
  const vacio = (f: string) => largo === '7' && yaPaso(f) && !estas.some((x) => x.fecha === f);
  const hayVacios = fechas.some(vacio);
  const enCual = (e: MouseEvent<HTMLDivElement>) => {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    return fechas[Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - left) / width) * n)))];
  };
  /** El día donde se puso el dedo. Si se arrastra a otro, no se abre la hoja al soltar. */
  const puso = useRef<string>(undefined);
  const dedo = (e: PointerEvent<HTMLDivElement>) => {
    const f = enCual(e);
    if (e.type === 'pointerdown') puso.current = f;
    else if (!e.buttons) return;
    if (puso.current !== f) puso.current = undefined;
    ver(f);
  };
  const tocar = (e: MouseEvent<HTMLDivElement>) => {
    const f = enCual(e);
    if (puso.current === f && vacio(f)) alAnotar(f);
  };
  const aLado = (e: KeyboardEvent) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const i = estas.findIndex((x) => x.fecha === cual);
    const va = estas[Math.max(0, Math.min(estas.length - 1, i < 0 ? estas.length - 1 : i + d))];
    if (va) alVer(va.fecha);
  };
  const elegida = estas.find((x) => x.fecha === cual);
  const mover = (a: number) => {
    setAtras(a);
    const u = tramo(a).at(-1);
    if (u) alVer(u.fecha);
  };
  return (
    <section className="sa-parte hi">
      <div className="hi-cabeza">
        <h3>Historial</h3>
        <Segmento etiqueta="Cuánto ver" valor={largo} alCambiar={(v) => { setLargo(v); setAtras(0); alVer(noches.at(-1)!.fecha); }} opciones={[{ valor: '7', texto: '7 noches' }, { valor: '28', texto: '4 semanas' }]} />
      </div>
      <div className="hi-cuando">
        <button type="button" className="boton-icono" aria-label="Más atrás" disabled={!hayMas} onClick={() => mover(atras + 1)}><Icono nombre="atras" tamano={20} /></button>
        <p aria-live="polite"><b>{estas.length ? hm(media) : 'Sin anotar'}</b><span>{estas.length ? 'por noche, ' : ''}{diaCorto(fechas[0])} a {diaCorto(fechas[n - 1])}</span></p>
        <button type="button" className="boton-icono" aria-label="Más adelante" disabled={!atras} onClick={() => mover(atras - 1)}><Icono nombre="adelante" tamano={20} /></button>
      </div>
      <div className={`hi-cuadro de-${largo}`}>
        <div className="hi-horas" aria-hidden="true">
          {horas.map((h) => <span key={h} style={{ top: `${pct(h)}%` }}><i>{horaCorta(h).replace(':00', '')}{h === horas[0] ? ' p.' : h === 0 ? ' a.' : ''}</i></span>)}
        </div>
        <div className="hi-barras" role="slider" tabIndex={0} aria-label="Noche" aria-valuemin={0} aria-valuemax={n - 1} aria-valuenow={Math.max(0, fechas.indexOf(cual ?? ''))}
          aria-valuetext={elegida ? `${mayuscula(cualNoche(elegida.fecha, hoy))}: ${hm(dura(elegida))}, de ${hora(elegida.dormi)} a ${hora(elegida.desperto)}` : 'Ninguna'}
          onPointerDown={dedo} onPointerMove={dedo} onClick={tocar} onKeyDown={aLado}>
          {fechas.map((f, i) => {
            const x = estas.find((y) => y.fecha === f);
            return (
              <div key={i} className={`hi-noche${f === cual ? ' esta' : ''}`}>
                <div className="hi-riel">
                  {x && <i className={dura(x) < meta ? 'corta' : ''} style={{ top: `${pct(x.dormi)}%`, height: `${pct(x.desperto) - pct(x.dormi)}%`, transitionDelay: `${i * (largo === '7' ? 28 : 8)}ms` }} />}
                </div>
                {largo === '7' ? <><b>{x ? hm(dura(x)).replace(/\u00a0h\u00a0?/, ':').replace(/:$/, ':00') : vacio(f) ? '+' : '–'}</b><span>{DIAS[diaSemana(sumarDias(f, -1))].slice(0, 3)}</span></> : <span>{(n - 1 - i) % 7 === 3 ? diaCorto(f) : ''}</span>}
              </div>
            );
          })}
        </div>
      </div>
      {estas.length > 0 && (
        <p className="sa-bajo hi-dice">
          {cortas ? <><i aria-hidden="true" />Las grises no llegaron a {enHoras(meta)}. </> : `Todas llegaron a ${enHoras(meta)}. `}
          Te dormiste entre {las(Math.min(...estas.map((x) => x.dormi)))} y {las(Math.max(...estas.map((x) => x.dormi)))}.
          {cambio !== undefined && (Math.abs(cambio) < 10 ? ` Dormiste casi lo mismo que en ${periodo}.` : ` Son ${Math.abs(cambio)} minutos ${cambio > 0 ? 'más' : 'menos'} por noche que en ${periodo}.`)}
        </p>
      )}
      {hayVacios && <p className="sa-bajo hi-dice">{estas.length ? 'Toca un + para anotar esa noche.' : 'De esos días no hay nada. Toca un + si quieres anotar una noche.'}</p>}
    </section>
  );
}
