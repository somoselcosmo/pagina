/* Una noche para corregirla con el dedo: se corre la cabeza hasta la hora en que se durmió, o la punta de la cobija hasta la hora en que se despertó. */
import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useAncho } from '../Dibujo';
import { useDeLado } from '../deLado';
import { curva } from '../figura';
import { dura, enPalabras, hm, hora, horaCorta } from './cuentas';
import { NOCHE } from '../tipos';
import type { LoDeNoche } from '../cambios';
import { Acostado } from './LaNoche';
import { cobija } from './noche';

type Punta = 'dormi' | 'desperto';
const [MIN, MAX] = NOCHE;
/** De a 5 minutos. Se despierta en el día de esa noche: de las 12:00 a las 11:55. */
const [PASO, TARDE, PISO, LADOS] = [5, 1435, 112, 24];
/** Las puntas se agarran por arriba: así el dedo no tapa ni el cuerpo ni la cobija. */
const MANGO = 24;
/** Lo que se ve: once horas, o más si la noche fue más larga. */
const vistaDe = ({ dormi, desperto }: Pick<LoDeNoche, Punta>): [number, number] => {
  const ancho = Math.max(690, desperto - dormi + 200);
  const medio = (dormi + desperto) / 2;
  return [medio - ancho / 2, medio + ancho / 2];
};
/** Lleva una punta a esa hora, sin cruzarse con la otra. */
export const llevar = (n: LoDeNoche, cual: Punta, min: number): LoDeNoche => {
  const m = Math.round(min / PASO) * PASO;
  return { ...n, [cual]: cual === 'dormi' ? Math.min(n.desperto - MIN, Math.max(n.desperto - MAX, m)) : Math.max(n.dormi + MIN, 0, Math.min(n.dormi + MAX, TARDE, m)) };
};
/** La hora que se escribió, en el día que le toca: antes de despertarse, o después de dormirse. */
export const escribir = (n: LoDeNoche, cual: Punta, enElDia: number): LoDeNoche => {
  const nueva = { ...n, [cual]: enElDia };
  if (nueva.dormi >= nueva.desperto) nueva.dormi -= 1440;
  else if (dura(nueva) > 1440) nueva.dormi += 1440;
  if (dura(nueva) >= MIN && dura(nueva) <= MAX) return nueva;
  // Si no queda bien ni al principio ni al final del día, manda la hora que se escribió.
  if (cual === 'desperto' && nueva.dormi + MIN > TARDE) return { ...nueva, dormi: nueva.desperto - MIN };
  return llevar({ ...nueva, [cual]: n[cual] }, cual, nueva[cual]);
};

export default function UnaNoche({ n, alCambiar }: { n: LoDeNoche; alCambiar: (n: LoDeNoche) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const [vista, setVista] = useState(() => vistaDe(n));
  // Si la hora se escribió y queda por fuera, se mueve lo que se ve. Con el dedo no: se correría debajo de él.
  if (n.dormi < vista[0] || n.desperto > vista[1]) setVista(vistaDe(n));
  const k = (w - 2 * LADOS) / (vista[1] - vista[0]);
  const x = (min: number) => LADOS + (min - vista[0]) * k;
  const agarro = useRef<{ cual: Punta; de: number } | undefined>(undefined);
  const cerca = (px: number): Punta => (Math.abs(px - x(n.dormi)) < Math.abs(px - x(n.desperto)) ? 'dormi' : 'desperto');
  const enLaVista = (min: number) => Math.min(vista[1], Math.max(vista[0], min));
  const dedo = useDeLado(caja, {
    agarrar: () => void (agarro.current = undefined),
    mover: (px, corrio) => {
      agarro.current ??= { cual: cerca(px - corrio), de: n[cerca(px - corrio)] };
      alCambiar(llevar(n, agarro.current.cual, enLaVista(agarro.current.de + corrio / k)));
    },
    tocar: (px) => alCambiar(llevar(n, cerca(px), enLaVista(vista[0] + (px - LADOS) / k))),
  });
  const conTecla = (cual: Punta) => (e: KeyboardEvent) => {
    const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[e.key];
    if (!d) return;
    e.preventDefault();
    alCambiar(llevar(n, cual, n[cual] + d));
  };
  const plan = useMemo(() => {
    if (!w) return undefined;
    const largo = dura(n) * k;
    const alto = Math.min(74, largo / 1.14);
    const c = cobija({ hasta: largo / alto, cuantas: 5 });
    return { alto, tapa: `${curva(c.borde, alto, x(n.dormi), PISO)}Z`, lineas: c.lineas.map((l) => curva(l, alto, x(n.dormi), PISO)).join('') };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, n.dormi, n.desperto, k]);
  // El tiempo va en la mitad o, si no cabe, al lado donde haya campo.
  const [a, b] = [x(n.dormi), x(n.desperto)];
  const son = b - a > 136 ? ({ x: (a + b) / 2, textAnchor: 'middle' } as const) : b < w - 120 ? ({ x: b + 24, textAnchor: 'start' } as const) : ({ x: a - 24, textAnchor: 'end' } as const);
  const horas = Array.from({ length: Math.ceil((vista[1] - vista[0]) / 60) + 1 }, (_, i) => (Math.ceil(vista[0] / 60) + i) * 60).filter((m) => m <= vista[1]);
  return (
    <div className="so-una" ref={caja} style={{ height: PISO + 44 }} {...dedo}>
      {plan && (
        <svg width={w} height={PISO + 44} aria-hidden="true">
          <path className="piso" d={`M0 ${PISO + 0.5}H${w}${horas.map((m) => `M${x(m).toFixed(1)} ${PISO + 1}v${(m / 60) % 3 ? 5 : 10}`).join('')}`} />
          {horas
            .filter((m) => !((m / 60) % 3))
            .map((m) => (
              <text key={m} x={x(m)} y={PISO + 38} textAnchor="middle">
                {horaCorta(m).replace(':00', '')}
              </text>
            ))}
          <Acostado alto={plan.alto} x={x(n.dormi)} piso={PISO} lineas={6}>
            <path className="so-tapa" d={plan.tapa} />
            <path className="so-cobija" d={plan.lineas} />
          </Acostado>
          <text className="so-son" {...son} y={MANGO + 9}>
            {hm(dura(n))}
          </text>
          {(['dormi', 'desperto'] as const).map((cual) => (
            <g key={cual} className="so-punta" transform={`translate(${x(n[cual]).toFixed(1)} ${MANGO})`}>
              <path d={`M0 0V${PISO - MANGO}`} />
              <circle r="15" />
              <path className="so-flechas" d="M-2.6 -4.2 -6.4 0l3.8 4.2M2.6 -4.2 6.4 0 2.6 4.2" />
            </g>
          ))}
        </svg>
      )}
      {w > 0 &&
        (['dormi', 'desperto'] as const).map((cual) => (
          <i
            key={cual}
            className="so-mango"
            role="slider"
            tabIndex={0}
            aria-label={cual === 'dormi' ? 'Me dormí' : 'Me desperté'}
            aria-valuemin={cual === 'dormi' ? n.desperto - MAX : Math.max(0, n.dormi + MIN)}
            aria-valuemax={cual === 'dormi' ? n.desperto - MIN : Math.min(TARDE, n.dormi + MAX)}
            aria-valuenow={n[cual]}
            aria-valuetext={`${hora(n[cual])}. Son ${enPalabras(dura(n))}`}
            style={{ left: x(n[cual]), top: MANGO }}
            onKeyDown={conTecla(cual)}
          />
        ))}
    </div>
  );
}
