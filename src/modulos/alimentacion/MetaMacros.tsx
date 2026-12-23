import { redondo } from './porciones';
import type { Nutrientes } from './tipos';

/** Los gramos de cada macro que tocan en el día. */
export default function MetaMacros({ proteinas, carbohidratos, grasas }: Omit<Nutrientes, 'kcal'>) {
  const macros = [
    ['av-proteina', 'Proteínas', proteinas],
    ['av-carbo', 'Carbohidratos', carbohidratos],
    ['av-grasa', 'Grasas', grasas],
  ] as const;
  return (
    <div className="av-macros-meta">
      {macros.map(([clase, nombre, gramos]) => (
        <div key={clase} className={`av-macro-meta ${clase}`}>
          <strong>{redondo(gramos)} g</strong>
          <span>{nombre}</span>
        </div>
      ))}
    </div>
  );
}
