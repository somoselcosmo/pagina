/* Dos cobijas en la misma escala: arriba la de antes y abajo la de ahora. Es lo mismo que los dos trazos de cada medida. */
import { useMemo, useRef } from 'react';
import { useAncho } from '../Dibujo';
import { curva } from '../figura';
import { hm } from './cuentas';
import { cobija } from './noche';
import { Acostado } from './LaNoche';

const [CHICO, GRANDE, PISO_A, PISO_B] = [34, 54, 15, 47];
export default function DosCobijas({ antes, ahora, dice }: { antes: number; ahora: number; dice: [string, string] }) {
  const caja = useRef<HTMLSpanElement>(null);
  const w = useAncho(caja);
  const plan = useMemo(() => {
    if (!w) return undefined;
    const k = (w - 4) / Math.max(antes, ahora);
    const una = (min: number, alto: number, piso: number, cuantas: number) => {
      const c = cobija({ hasta: (min * k) / alto, cuantas });
      return { alto, x: 0, piso, tapa: `${curva(c.borde, alto, 0, piso)}Z`, lineas: c.lineas.map((l) => curva(l, alto, 0, piso)).join('') };
    };
    return [
      { ...una(antes, CHICO, PISO_A, 3), clase: 'otro' },
      { ...una(ahora, GRANDE, PISO_B, 5), clase: 'yo' },
    ];
  }, [w, antes, ahora]);
  return (
    <>
      <span className="so-dos" ref={caja}>
        {plan && (
          <svg width={w} height={PISO_B + 2} aria-hidden="true">
            {plan.map((c) => (
              <g key={c.clase} className={c.clase}>
                <Acostado {...c} lineas={3}>
                  <path className="so-tapa" d={c.tapa} />
                  <path className="so-cobija" d={c.lineas} />
                </Acostado>
              </g>
            ))}
          </svg>
        )}
      </span>
      <span className="sa-cifras so-cifras">
        <span className="oculto">{dice[0]} </span>
        <span>{hm(antes)}</span>
        <span className="oculto">. {dice[1]} </span>
        <b>{hm(ahora)}</b>
      </span>
    </>
  );
}
