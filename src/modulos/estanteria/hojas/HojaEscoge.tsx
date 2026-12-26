import { useState } from 'react';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { useEstanteria } from '../contexto';
import { cabeEn, enLugar, escoger } from '../cuentas';
import { lo, tiempoDe } from '../textos';
import { useEmpezar } from '../useEmpezar';
import { Dato, Sacada } from './Partes';

/** La que salió de la pila. Si no provoca, sale otra. */
export default function HojaEscoge({ id, alCerrar }: { id: string; alCerrar: () => void }) {
  const { datos, rato } = useEstanteria();
  const empezar = useEmpezar();
  const [ya, setYa] = useState([id]);
  const x = datos.cosas.find((y) => y.id === ya.at(-1));
  if (!x) return null;
  const hayOtra = enLugar(datos.cosas, 'pila').filter((y) => cabeEn(y, rato)).length > 1;
  const a = lo(x) === 'la' ? 'a' : 'o';
  return (
    <Hoja
      titulo="¿Qué tal esto?"
      clase="modulo-estanteria"
      alCerrar={alCerrar}
      pie={
        <div className="fila-botones">
          <button type="button" className="boton" onClick={() => empezar(x)}>
            Dale, est{a === 'a' ? 'a' : 'e'}
          </button>
          {hayOtra && (
            <button type="button" className="boton boton-suave" onClick={() => setYa((l) => [...l, escoger(datos.cosas, rato, l)!.id])}>
              Otr{a}
            </button>
          )}
        </div>
      }
    >
      <Sacada x={x} key={ya.length} />
      <div className="e-salio" aria-live="polite">
        <h3>{x.titulo}</h3>
        {x.de && <p className="suave">{x.de}</p>}
      </div>
      <Dato icono={<Icono nombre="reloj" tamano={22} />}>
        <p>
          Son {tiempoDe(x)}
          {x.reco && `, y te ${lo(x)} recomendó ${x.reco}`}.
        </p>
      </Dato>
    </Hoja>
  );
}
