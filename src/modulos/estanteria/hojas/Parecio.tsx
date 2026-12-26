import { PARECIO } from '../textos';
import { PARECIO_IDS, type IdParecio } from '../tipos';

/** Qué tal estuvo. */
export default function Parecio({ valor, alCambiar }: { valor: IdParecio | ''; alCambiar: (p: IdParecio) => void }) {
  return (
    <div className="e-parecio" role="group" aria-label="Cómo te pareció">
      {PARECIO_IDS.map((p) => (
        <button type="button" key={p} aria-pressed={valor === p} onClick={() => alCambiar(p)}>
          <strong>{PARECIO[p].digo}</strong>
          <small>{PARECIO[p].queda}</small>
        </button>
      ))}
    </div>
  );
}
