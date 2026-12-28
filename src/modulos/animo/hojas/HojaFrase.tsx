import { useState } from 'react';
import { nuevoId } from '../../../base/formato';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { guardarCosa } from '../cambios';
import { useAnimo } from '../contexto';
import { frases } from '../delDiario';
import { LARGO } from '../tipos';

/** De lo que se escribió ese día, qué frase pasa al paraguas. Nada pasa sin escogerlo. */
export default function HojaFrase({ fecha, texto, alCerrar }: { fecha: string; texto: string; alCerrar: () => void }) {
  const { cambiar } = useAnimo();
  const [todas] = useState(() => frases(texto));
  const [van, setVan] = useState<readonly number[]>([]);
  const junto = todas.filter((_, i) => van.includes(i)).join(' ');
  const larga = junto.length > LARGO.texto;
  const guardar = async () => {
    if (await cambiar((d) => guardarCosa(d, { id: nuevoId(), fecha, texto: junto }), 'Quedó en tu paraguas')) alCerrar();
  };
  return (
    <Hoja
      titulo="Guardar en el paraguas"
      subtitulo="Toca lo que quieras volver a leer un día de lluvia."
      clase="modulo-animo"
      alCerrar={alCerrar}
      pie={
        <>
          {larga && (
            <p className="ad-larga" role="alert">
              Es muy largo para el paraguas. Escoge menos, o una frase más corta.
            </p>
          )}
          <button type="button" className="boton" onClick={guardar} disabled={!junto || larga}>
            Guardar
          </button>
        </>
      }
    >
      <ul className="ad-frases">
        {todas.map((f, i) => {
          const va = van.includes(i);
          return (
            <li key={i}>
              <button type="button" aria-pressed={va} onClick={() => setVan(va ? van.filter((x) => x !== i) : [...van, i])}>
                <span>{f}</span>
                <i>{va && <Icono nombre="listo" tamano={18} grosor={2.8} />}</i>
              </button>
            </li>
          );
        })}
      </ul>
    </Hoja>
  );
}
