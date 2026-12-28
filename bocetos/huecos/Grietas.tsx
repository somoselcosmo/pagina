/* Las grietas de la matera: una por cada cosa que se está dejando. Los días sin caer la sellan, de abajo hacia arriba; si hoy se cayó, por ahí se riega. */
import { abiertosEl, sellado, type Hueco } from './huecos';

/** Por dónde va cada una, por dónde sale el agua y a dónde cae. Ninguna le pasa por la cara. */
const DONDE = [
  { d: 'M203 245l-8 12 9 10-8 12 7 11-5 12', agua: 'M203 283C232 282 254 312 258 380', charco: 258 },
  { d: 'M97 245l8 12-9 10 8 12-7 11 5 12', agua: 'M97 283C68 282 46 312 42 380', charco: 42 },
  { d: 'M180 377l7-10-8-8 7-10', agua: 'M190 360C214 346 238 356 243 380', charco: 243 },
  { d: 'M120 377l-7-10 8-8-7-10', agua: 'M110 360C86 346 62 356 57 380', charco: 57 },
] as const;

/** Va encima de la matera, con las mismas medidas. */
export default function Grietas({ huecos, fecha, hoy }: { huecos: readonly Hueco[]; fecha: string; hoy: string }) {
  const abiertos = abiertosEl(huecos, fecha);
  return (
    <svg className="hu-grietas" viewBox="0 0 300 400" aria-hidden="true" focusable="false">
      {huecos.slice(0, DONDE.length).map((h, i) => {
        const { d, agua, charco } = DONDE[i];
        const p = sellado(h, hoy) * 100;
        const abierto = abiertos.includes(h);
        return (
          <g key={h.id} data-abierto={abierto || undefined}>
            <path className="hu-grieta" d={d} />
            {p > 0 && <path className="hu-sello" d={d} pathLength="100" strokeDasharray={`${p} 200`} strokeDashoffset={p - 100} />}
            {abierto && (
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
  );
}
