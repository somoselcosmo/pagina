/* El cuerpo acostado con su almohada: así se toma el pulso. */
import type { ReactNode } from 'react';
import { borde, curva, figura, type Parte } from '../figura';
import { acostado, ALMOHADA } from './noche';

/** El cuerpo acostado, con más o menos líneas. El brazo es angosto: con pocas no se empasta. */
const CON = Object.fromEntries([3, 6].map((n) => [n, { ...figura(acostado(), n), brazo: figura(acostado(), 4).brazo }]));

export const Partes = ({ ps, alto, x, piso, lejos }: { ps: Parte[]; alto: number; x: number; piso: number; lejos?: boolean }) =>
  ps.map((p, i) => (
    <g key={i} className={lejos ? 'lejos' : 'cerca'}>
      {p.pie && <path className="pie" d={curva(p.pie, alto, x, piso, true)} />}
      <path className="tapa" d={curva(borde(p), alto, x, piso, true)} />
      <path d={p.lineas.map((l) => curva(l, alto, x, piso)).join('')} />
    </g>
  ));

interface Lecho {
  /** Se ve el corazón, despacio */
  late?: boolean;
  alto: number;
  x: number;
  piso: number;
}
/** El cuerpo acostado con su almohada y, encima, lo que vaya en `children`: el brazo queda por fuera de la cobija. */
export function Acostado({ alto, x, piso, lineas = 6, late, children }: Lecho & { lineas?: 3 | 6; children?: ReactNode }) {
  const f = CON[lineas];
  return (
    <>
      <path className="so-almohada" d={curva(ALMOHADA, alto, x, piso)} />
      <g className="sa-cuerpo">
        <Partes ps={f.lejos} {...{ alto, x, piso }} lejos />
        <Partes ps={[f.cuerpo]} {...{ alto, x, piso }} />
      </g>
      {children}
      <g className="sa-cuerpo">
        <Partes ps={[f.brazo]} {...{ alto, x, piso }} />
      </g>
      {late && (
        <g className="sa-cuerpo yo so-late" transform={`translate(${x + f.corazon.x * alto} ${piso + f.corazon.y * alto})`}>
          <circle className="late" r={Math.max(2.4, alto * 0.021)} />
        </g>
      )}
    </>
  );
}
