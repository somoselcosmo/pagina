/* Dos grupos de noches, uno debajo del otro: qué se hizo, cuánto dio y el dibujo. */
import { useMemo, useRef, type ReactNode } from 'react';
import { useAncho } from '../Dibujo';
import { curva, figura } from '../figura';
import { hm } from './cuentas';
import { Acostado } from './LaNoche';
import type { Amanecio, Noche } from '../tipos';
import { cobija, levanta } from './noche';

const Uno = ({ dice, cuanto, clase, children }: { dice: string; cuanto: string; clase: 'yo' | 'otro'; children: ReactNode }) => (
  <div className={`so-uno ${clase}`}>
    <p>
      <span>{dice}</span>
      <b>{cuanto}</b>
    </p>
    {children}
  </div>
);

/** Cuánto durmió, como una cobija. `cabe` es la noche más larga de las dos. */
export function Dura({ dice, min, cabe, clase }: { dice: string; min: number; cabe: number; clase: 'yo' | 'otro' }) {
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const [alto, piso] = [50, 25];
  const c = useMemo(() => (w ? cobija({ hasta: ((min / cabe) * (w - 4)) / alto, cuantas: 5 }) : undefined), [w, min, cabe, alto]);
  return (
    <Uno {...{ dice, clase }} cuanto={hm(min)}>
      <div ref={caja} style={{ height: piso + 1 }}>
        {c && (
          <svg width={w} height={piso + 1} aria-hidden="true">
            <Acostado alto={alto} x={3} piso={piso} lineas={3}>
              <path className="so-tapa" d={`${curva(c.borde, alto, 3, piso)}Z`} />
              <path className="so-cobija" d={c.lineas.map((l) => curva(l, alto, 3, piso)).join('')} />
            </Acostado>
          </svg>
        )}
      </div>
    </Uno>
  );
}

const [ALTO, PISO] = [36, 46];
/** Lo de más atrás va aparte, para que se vea más claro. */
const TRAZO = Object.fromEntries(
  (['descansado', 'normal', 'cansado'] as const).map((como) => {
    const f = figura(levanta(1, como), 3);
    return [como, [f.lejos, [f.cuerpo, f.brazo]].map((ps) => ps.flatMap((p) => p.lineas.map((l) => curva(l, ALTO))).join(''))];
  }),
) as Record<Amanecio, [atras: string, cerca: string]>;
/** Cada mañana, un cuerpo: estirándose si amaneció descansado. Van primero: así se cuentan de una mirada. */
export function Amanece({ dice, noches, clase }: { dice: string; noches: readonly Noche[]; clase: 'yo' | 'otro' }) {
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const orden = noches.toSorted((a, b) => Number(b.amanecio === 'descansado') - Number(a.amanecio === 'descansado'));
  const cada = Math.min(15, (w - 16) / Math.max(1, noches.length - 1));
  return (
    <Uno {...{ dice, clase }} cuanto={`${noches.filter((n) => n.amanecio === 'descansado').length} de ${noches.length}`}>
      <div ref={caja} style={{ height: PISO + 1 }}>
        {w > 0 && (
          <svg width={w} height={PISO + 1} aria-hidden="true">
            {orden.map((n, i) => {
              const [atras, cerca] = TRAZO[n.amanecio ?? 'normal'];
              return (
                <g key={n.fecha} className={n.amanecio === 'descansado' ? 'bien' : 'mal'} transform={`translate(${(7 + i * cada).toFixed(1)} ${PISO})`}>
                  <path className="atras" d={atras} />
                  <path d={cerca} />
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </Uno>
  );
}
