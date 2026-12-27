import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import Aguacate from '../../src/modulos/dibujos/Aguacate';
import Icono from '../../src/piezas/Icono';
import { Figura, PISO, PUNTA, quieto, type Cara } from './Corazon';
import { conFecha, diaSemana, horas, HOY, letra, media, type Dia } from './datos';
import { Clima24, Luna } from './dibujos';

/*
 * La semana en una tira de papel de registro, con una columna para cada día. Arriba, los minutos que se movió. Un día
 * sin anotar va punteado, porque no es lo mismo que descansar. Debajo, en las mismas columnas, lo que durmió, lo que
 * comió y cómo se sintió.
 */

/** Dónde va el piso. Un cuadrito mide 20. */
export const BASE = 400;
/** Lo más alto que se dibuja: más arriba no cabe el corazón. */
const TOPE = 262;
/** Cuánto mide un minuto: el doble, si con eso caben todos. Un cuadrito son cinco minutos, o diez. */
export const escala = (semanas: readonly (readonly Dia[])[]) => {
  const dias = semanas.flat();
  const hoy = dias.find((d) => d.fecha === HOY)?.min ?? 0;
  return hoy <= 65 && Math.max(...dias.map((d) => d.min ?? 0)) <= 80 ? 4 : 2;
};
const alto = (min: number, k: number, tope = 330) => Math.min(min * k, tope);

/** Un latido de `h` de alto en una columna de 100. */
export const latido = (x: number, h: number, base = BASE) =>
  h < 1
    ? `M${x} ${base}H${x + 100}`
    : `M${x} ${base}h17q7-11 14 0h8l4 ${Math.min(10, h / 8)}L${x + 50} ${base - h}l8 ${h + Math.min(17, h / 5)}l5-${Math.min(17, h / 5)}h6q9-19 18 0h13`;

/** De qué tamaño va el corazón en la tira. */
const TALLA = 0.44;

function Pulso({ dias, k, cara, camina }: { dias: readonly Dia[]; k: number; cara: Cara; camina: boolean }) {
  const hoy = dias.findIndex((d) => d.fecha === HOY);
  const min = hoy < 0 ? null : dias[hoy].min;
  const metas = dias.map((d, i) => alto(d.min ?? 0, k, i === hoy ? TOPE : undefined));
  const [corazon, corte, caminos] = [useRef<SVGGElement>(null), useRef<SVGRectElement>(null), useRef<(SVGPathElement | null)[]>([])];
  /** Lo que se ve ahora: qué tan alto va cada pico, y si ya se sentó en la punta. */
  const va = useRef({ picos: metas, sienta: 0, llego: false });

  const pintar = (picos: number[]) => {
    va.current.picos = picos;
    picos.forEach((h, i) => caminos.current[i]?.setAttribute('d', i === hoy && min === null && h < 1 ? `M${i * 100} ${BASE}h50` : latido(i * 100, h)));
  };
  const poner = (x: number, y: number, anda = false) => {
    const g = corazon.current;
    if (!g) return;
    g.setAttribute('transform', `translate(${x} ${BASE - y}) scale(${TALLA}) translate(-150 ${-(PISO + (PUNTA - PISO) * va.current.sienta)})`);
    g.dataset.va = anda ? 'anda' : va.current.sienta > 0.5 ? 'sentado' : 'parado';
  };

  useLayoutEffect(() => {
    const [x, meta] = [hoy * 100 + 50, metas[hoy] ?? 0];
    const inicio = performance.now();
    let cuadro = 0;
    if (hoy < 0 || quieto() || (!camina && !va.current.llego)) {
      corte.current!.setAttribute('width', '720');
      va.current = { picos: metas, sienta: meta ? 1 : 0, llego: true };
      pintar(metas);
      return poner(x, meta);
    }
    if (va.current.llego) {
      // Se anotó algo: el pico sube y se lleva al corazón. Se pasa un poquito y se devuelve, como un resorte.
      const de = va.current.picos;
      cuadro = requestAnimationFrame(function paso(ahora) {
        const t = Math.min(1, Math.max(0, ahora - inicio) / 1100);
        const e = t < 1 ? 1 - Math.exp(-6.5 * t) * Math.cos(9 * t) : 1;
        va.current.sienta = meta ? Math.min(1, Math.max(va.current.sienta, t * 5)) : 1 - Math.min(1, t * 5);
        pintar(de.map((h, i) => Math.max(0, h + (metas[i] - h) * e)));
        poner(x, va.current.picos[hoy]);
        if (t < 1) cuadro = requestAnimationFrame(paso);
      });
      return () => cancelAnimationFrame(cuadro);
    }
    // Llega caminando desde el lunes, y la línea sale detrás de él. Los picos los brinca.
    const dura = 700 + hoy * 260;
    pintar(metas);
    cuadro = requestAnimationFrame(function paso(ahora) {
      const t = Math.min(1, Math.max(0, ahora - inicio - 200) / dura);
      const ya = -30 + (x + 30) * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
      const cual = Math.min(hoy, Math.max(0, Math.floor(ya / 100)));
      const lejos = Math.min(1, Math.abs(ya - cual * 100 - 50) / 46);
      const brinco = metas[cual] && (metas[cual] + (cual < hoy ? 16 : 0)) * Math.cos((lejos * Math.PI) / 2) ** 1.4;
      if (meta) va.current.sienta = Math.min(1, Math.max(0, (t - 0.86) / 0.14));
      poner(ya, t < 1 ? brinco : meta, t < 1);
      corte.current?.setAttribute('width', String(t < 1 ? Math.max(0, ya) : 720));
      if (t < 1) cuadro = requestAnimationFrame(paso);
      else va.current.llego = true;
    });
    return () => cancelAnimationFrame(cuadro);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [`${metas} ${min}`]);

  return (
    <svg className="s-pulso" viewBox="0 40 700 406" aria-hidden="true">
      <defs>
        <clipPath id={`corte${dias[0].fecha}`}>
          <rect ref={corte} x="-10" y="-60" width="0" height="560" />
        </clipPath>
      </defs>
      {hoy >= 0 && <path className="s-falta" d={`M${hoy * 100 + (min === null ? 50 : 100)} ${BASE}H700`} />}
      <g clipPath={`url(#corte${dias[0].fecha})`} className="s-trazo">
        {dias.map((d, i) =>
          d.min !== null || i === hoy
            ? <path key={i} ref={(e) => void (caminos.current[i] = e)} />
            : d.fecha < HOY && <path key={i} className="s-punteado" d={`M${i * 100 + 12} ${BASE}h80`} />,
        )}
      </g>
      <g clipPath={`url(#corte${dias[0].fecha})`}>
        {dias.map((d, i) => (d.min || (d.min === null && d.fecha < HOY)) && <text key={i} x={i * 100 + 50} y={BASE + 41} className={d.min ? undefined : 's-nada'}>{d.min || '?'}</text>)}
      </g>
      {hoy >= 0 && (
        <g ref={corazon} className="s-camina">
          <Figura cara={cara} />
        </g>
      )}
    </svg>
  );
}

const VACIA = <i className="s-vacia" />;

interface PropsSemana {
  dias: readonly Dia[];
  k: number;
  dia: string;
  alEscoger: (f: string) => void;
  alDormir: () => void;
  conAnimo: boolean;
  cara: Cara;
  camina: boolean;
}
function Semana({ dias, k, dia, alEscoger, alDormir, conAnimo, cara, camina }: PropsSemana) {
  const dormidas = dias.flatMap((d) => d.dormi ?? []);
  const comidos = dias.filter((d) => d.come && d.fecha < HOY);
  const cual = dias.findIndex((d) => d.fecha === dia);
  return (
    <div className="s-semana">
      {cual >= 0 && <i className="s-columna" style={{ '--cual': cual } as CSSProperties} />}
      <p className="s-canal s-canal-pulso"><b>Me moví</b><span>en minutos</span></p>
      <Pulso {...{ dias, k, cara, camina }} />
      <p className="s-canal"><b>Dormí</b><span>{dormidas.length ? `${horas(media(dormidas))} por noche` : 'Sin anotar'}</span></p>
      <div className="s-siete">
        {dias.map((d) =>
          d.dormi ? (
            <figure key={d.fecha} data-hoy={d.fecha === HOY || undefined}><Luna horas={d.dormi} /><small>{Math.floor(d.dormi)}{d.dormi % 1 ? '½' : ''}</small></figure>
          ) : d.fecha === HOY ? (
            <button type="button" key={d.fecha} className="s-anota-luna" onClick={alDormir} aria-label="Anotar cuánto dormiste anoche"><i><Icono nombre="mas" tamano={16} grosor={3} /></i></button>
          ) : (
            <figure key={d.fecha}>{d.fecha < HOY && VACIA}</figure>
          ),
        )}
      </div>
      <p className="s-canal"><b>Comí</b><span>{comidos.filter((d) => d.come! <= 1.03).length} de {comidos.length} días en mi meta</span></p>
      <div className="s-siete s-comidas">
        {dias.map((d) => <figure key={d.fecha}>{d.come ? <Aguacate parte={d.come} pasado={d.come > 1.03} /> : d.fecha < HOY && VACIA}</figure>)}
      </div>
      {conAnimo && (
        <>
          <p className="s-canal"><b>Me sentí</b><span>de Ánimo</span></p>
          <div className="s-siete">{dias.map((d) => <figure key={d.fecha}>{d.clima ? <Clima24 de={d.clima} /> : d.fecha < HOY && VACIA}</figure>)}</div>
        </>
      )}
      <div className="s-dias">
        {dias.map((d) => (
          <button type="button" key={d.fecha} aria-pressed={d.fecha === dia} disabled={d.fecha > HOY} data-hoy={d.fecha === HOY || undefined} onClick={() => alEscoger(d.fecha)} aria-label={`Ver el ${conFecha(d.fecha)}`}>
            <b>{letra(d.fecha)}</b>
            <span>{Number(d.fecha.slice(8))}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

interface Props extends Omit<PropsSemana, 'dias' | 'k'> {
  semanas: readonly (readonly Dia[])[];
  cual: number;
  alCambiar: (cual: number) => void;
}

/** Las últimas semanas, una detrás de otra: se corre con el dedo para mirar las de antes. */
export default function Tira({ semanas, cual, alCambiar, ...lo }: Props) {
  const k = escala(semanas);
  const rollo = useRef<HTMLDivElement>(null);
  const visto = useRef(cual);
  useLayoutEffect(() => {
    rollo.current!.scrollLeft = cual * rollo.current!.clientWidth;
  }, []);
  useEffect(() => {
    if (cual === visto.current) return;
    visto.current = cual;
    rollo.current!.scrollTo({ left: cual * rollo.current!.clientWidth, behavior: quieto() ? 'instant' : 'smooth' });
  }, [cual]);
  return (
    <div
      className="s-tira"
      ref={rollo}
      onScroll={(e) => {
        const n = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
        if (n !== visto.current) alCambiar((visto.current = n));
      }}
    >
      {semanas.map((dias, i) => <Semana key={i} {...{ dias, k }} {...lo} />)}
    </div>
  );
}

/** Una semana de antes, chiquita. */
export function MiniPulso({ dias }: { dias: readonly Dia[] }) {
  const ultimo = dias.reduce((u, d, i) => (d.fecha <= HOY ? i : u), 0);
  return (
    <svg className="s-mini" viewBox="0 0 700 190" preserveAspectRatio="none" aria-hidden="true">
      {dias.map((d, i) => i <= ultimo && (d.min === null ? d.fecha < HOY && <path key={i} className="s-punteado" d={`M${i * 100 + 12} 160h80`} /> : <path key={i} d={latido(diaSemana(d.fecha) * 100, alto(d.min, 2, 150), 160)} />))}
    </svg>
  );
}
