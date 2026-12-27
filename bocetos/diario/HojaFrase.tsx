import { useState } from 'react';
import { nuevoId } from '../../src/base/formato';
import Hoja from '../../src/piezas/Hoja';
import Icono from '../../src/piezas/Icono';
import { guardarCosa } from '../../src/modulos/animo/cambios';
import { useAnimo } from '../../src/modulos/animo/contexto';
import { LARGO } from '../../src/modulos/animo/tipos';

const PARTE = new Intl.Segmenter('es', { granularity: 'sentence' });
export const frases = (t: string) => [...PARTE.segment(t)].map((x) => x.segment.trim()).filter(Boolean);

/** De lo que se escribió ese día, qué frase pasa al paraguas. Nada pasa sin escogerlo. */
export default function HojaFrase({ fecha, texto, alCerrar }: { fecha: string; texto: string; alCerrar: () => void }) {
  const { cambiar } = useAnimo();
  const todas = frases(texto);
  const [van, setVan] = useState<number[]>([]);
  const junto = todas.filter((_, i) => van.includes(i)).join(' ');
  const larga = junto.length > LARGO.texto;
  return (
    <Hoja titulo="Guardar en el paraguas" subtitulo="Toca lo que quieras volver a leer un día de lluvia." clase="modulo-animo" alCerrar={alCerrar}
      pie={
        <button type="button" className="boton" disabled={!junto || larga} onClick={async () => { if (await cambiar((d) => guardarCosa(d, { id: nuevoId(), fecha, texto: junto }), 'Quedó en tu paraguas')) alCerrar(); }}>
          Guardar
        </button>
      }
    >
      <ul className="d-frases">
        {todas.map((f, i) => (
          <li key={i}>
            <button type="button" aria-pressed={van.includes(i)} onClick={() => setVan((v) => (v.includes(i) ? v.filter((x) => x !== i) : [...v, i]))}>
              <span>{f}</span>
              <i>{van.includes(i) && <Icono nombre="listo" tamano={18} grosor={2.8} />}</i>
            </button>
          </li>
        ))}
      </ul>
      {larga && <p role="alert">Es muy largo para el paraguas. Quita una frase.</p>}
    </Hoja>
  );
}
