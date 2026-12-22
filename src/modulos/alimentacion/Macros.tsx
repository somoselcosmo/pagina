import { redondo } from './porciones';
import Medidor from '../../piezas/Medidor';
import type { Nutrientes } from './tipos';

/** Cada uno con sus calorías por gramo. */
export const MACROS = [
  { id: 'proteinas', nombre: 'Proteínas', kcal: 4 },
  { id: 'carbohidratos', nombre: 'Carbohidratos', kcal: 4 },
  { id: 'grasas', nombre: 'Grasas', kcal: 9 },
] as const;

export const kcalDeMacros = (n: Omit<Nutrientes, 'kcal'>) => MACROS.reduce((t, m) => t + n[m.id] * m.kcal, 0);

/** Los tres nutrientes, uno al lado del otro. Con meta, cada uno lleva su barra. */
export default function Macros({ n, meta }: { n: Nutrientes; meta: Nutrientes | null }) {
  return (
    <dl className="macros">
      {MACROS.map((m) => (
        <div key={m.id}>
          <dt>{m.nombre}</dt>
          <dd>
            <span>
              <strong>{redondo(n[m.id])}</strong> {meta && `de ${redondo(meta[m.id])} `}g
            </span>
            {meta && <Medidor parte={meta[m.id] ? n[m.id] / meta[m.id] : 0} tono={m.id} />}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** De qué nutriente vienen las calorías: una barra partida, con los gramos de cada uno. */
export function Reparto({ n }: { n: Nutrientes }) {
  const total = kcalDeMacros(n);
  // Menos del 1 % no se alcanza a ver: queda solo en las cifras.
  const partes = MACROS.map((m) => ({ ...m, parte: total > 0 ? (n[m.id] * m.kcal) / total : 0 })).filter((m) => m.parte >= 0.01);
  return (
    <div className="reparto">
      {partes.length > 0 && (
        <div className="reparto-barra" aria-hidden="true">
          {partes.map((m) => (
            <span key={m.id} className={`color-${m.id}`} style={{ flexGrow: m.parte }} />
          ))}
        </div>
      )}
      <dl>
        {MACROS.map((m) => (
          <div key={m.id}>
            <dt>
              <i className={`color-${m.id}`} /> {m.nombre}
            </dt>
            <dd>{redondo(n[m.id])} g</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Los tres en una frase: «Proteínas 18 g, carbohidratos 40 g y grasas 12 g». */
export const macrosEnFrase = (n: Nutrientes) =>
  `Proteínas ${redondo(n.proteinas)} g, carbohidratos ${redondo(n.carbohidratos)} g y grasas ${redondo(n.grasas)} g`;
