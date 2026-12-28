/* Las grietas de la matera: una por cada cosa que se está dejando. Los días sin caer la sellan, de abajo hacia arriba; si ese día se cayó, por ahí se riega. */
import type { ReactNode } from 'react';
import { cayoEl, enMes, sellado, type Hueco } from './huecos';

/** Por dónde va cada una, por dónde sale el agua y a dónde cae. Ninguna le pasa por la cara. */
const DONDE = [
  { d: 'M203 245l-8 12 9 10-8 12 7 11-5 12', agua: 'M203 283C232 282 254 312 258 380', charco: 258 },
  { d: 'M97 245l8 12-9 10 8 12-7 11 5 12', agua: 'M97 283C68 282 46 312 42 380', charco: 42 },
  { d: 'M180 377l7-10-8-8 7-10', agua: 'M190 360C214 346 238 356 243 380', charco: 243 },
  { d: 'M120 377l-7-10 8-8-7-10', agua: 'M110 360C86 346 62 356 57 380', charco: 57 },
] as const;

interface Grieta {
  id: string;
  lugar: number;
  /** Qué tanto está sellada, de 0 a 1 */
  va: number;
  abierta?: boolean;
}

/** Las de un día: cómo van hoy, y por cuáles se regó ese día. */
export const lasDelDia = (l: readonly Hueco[], fecha: string, hoy: string): Grieta[] => l.map((h) => ({ id: h.id, lugar: h.lugar, va: sellado(h, hoy), abierta: cayoEl(h, fecha) }));
/** Las de una matera de la repisa: cada una quedó sellada según los días de ese mes en que no se cayó. */
export const lasDelMes = (l: readonly Hueco[], mes: string, hoy: string): Grieta[] =>
  l.flatMap((h) => {
    const m = enMes(h, mes, hoy);
    return m ? [{ id: h.id, lugar: h.lugar, va: 1 - m.cayo / m.dias }] : [];
  });

/** La matera, con sus grietas encima. */
export default function ConGrietas({ de, children }: { de: readonly Grieta[]; children: ReactNode }) {
  return (
    <div className="hu-matera">
      {children}
      <svg className="hu-grietas" viewBox="0 0 300 400" aria-hidden="true" focusable="false">
        {/* Si dos comparten sitio, se ve la que todavía se está dejando. */}
        {de.filter((g, i) => !de.some((x, k) => x.lugar === g.lugar && k > i)).map(({ id, lugar, va, abierta }) => {
          const { d, agua, charco } = DONDE[lugar];
          const p = va * 100;
          return (
            <g key={id}>
              <path className="hu-grieta" d={d} />
              {p > 0 && <path className="hu-sello" d={d} pathLength="100" strokeDasharray={`${p} 200`} strokeDashoffset={p - 100} />}
              {abierta && (
                <g className="hu-riega">
                  <ellipse className="hu-charco" cx={charco} cy="384" rx="25" ry="6" />
                  <path className="hu-chorro" d={agua} pathLength="100" />
                  <path className="hu-brillo" d={agua} pathLength="100" />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const LARGA = 'M6 26l14-12 13 17 15-19 12 15 16-11 11 16 15-18 14 15 13-12 15 17 14-19 13 14 15-11 12 17 15-17 14 14 13-13 14 16 15-17 13 13 14-9';
/** Una sola grieta, a lo ancho: cuánto lleva sellado. */
export function GrietaLarga({ va }: { va: number }) {
  return (
    <svg className="hu-larga" viewBox="0 0 320 44" aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <path className="hu-grieta" d={LARGA} />
      {va > 0 && <path className="hu-sello" d={LARGA} pathLength="100" strokeDasharray={`${va * 100} 200`} />}
    </svg>
  );
}
