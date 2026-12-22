import { enLista } from '../../base/formato';
import type { Alimento } from './tipos';

/** De dónde salieron los valores de un alimento. */
export default function Fuente({ alimento: a, deDiario }: { alimento: Alimento; deDiario: boolean }) {
  return (
    <details className="tabla">
      <summary>De dónde salen estos datos</summary>
      {a.propio ? (
        <p>Los escribiste tú al crear este alimento.</p>
      ) : a.lleva ? (
        <p>
          Es una receta casera promedio, calculada para esta app con datos del USDA. Lleva {enLista(a.lleva)}. La tuya puede ser distinta: si cambia mucho, crea la
          tuya.
        </p>
      ) : a.parecidoA ? (
        <p>
          Son aproximados. No hay una ficha de este alimento, así que se usó la de uno parecido: {a.parecidoA} (USDA, ficha {a.usda}).
        </p>
      ) : a.usda ? (
        <p>De FoodData Central, la base de alimentos del USDA, ficha {a.usda}. Es un promedio: la marca y la forma de prepararlo lo cambian.</p>
      ) : (
        <p>{deDiario ? 'Son los que quedaron en tu diario cuando lo anotaste.' : 'Son los de la última vez que lo anotaste.'}</p>
      )}
    </details>
  );
}
