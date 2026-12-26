import { mayuscula } from '../../../base/fechas';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { useEstanteria } from '../contexto';
import { sePuedePrestar, ultimoFinal } from '../cuentas';
import { comoFue, conUnidad, lo, tiempoDe, vasEn } from '../textos';
import type { Cosa } from '../tipos';
import { useEmpezar } from '../useEmpezar';
import { Ajena, Cabeza, Dato, Reco, Sacada } from './Partes';

/** Una que está quieta: en la pila, en la caja o en su repisa. */
export default function HojaGuardada({ x, alCerrar }: { x: Cosa; alCerrar: () => void }) {
  const { hoy, abrir } = useEstanteria();
  const empezar = useEmpezar();
  const f = ultimoFinal(x);
  const [enRepisa, enCaja] = [x.en === 'repisa', x.en === 'caja'];
  const dice = enRepisa ? comoFue(x, hoy) : enCaja ? `Ibas en ${vasEn(x)}, de ${x.largo}. La cinta sigue ahí.` : `${x.aprox ? 'Más o menos' : 'Son'} ${conUnidad(x, x.largo)}: ${tiempoDe(x)}.`;
  return (
    <Hoja
      titulo={x.titulo}
      clase="modulo-estanteria"
      cabeza={<Cabeza x={x} />}
      alCerrar={alCerrar}
      pie={
        <div className="fila-botones">
          {sePuedePrestar(x) && (
            <button type="button" className="boton" onClick={() => abrir({ que: 'prestar', id: x.id })}>
              Prestar{lo(x)}
            </button>
          )}
          <button type="button" className={enRepisa ? 'boton boton-suave' : 'boton'} onClick={() => empezar(x)}>
            {enRepisa ? 'Empezar otra vez' : `${enCaja ? 'Retomar' : 'Empezar'}${lo(x)}`}
          </button>
        </div>
      }
    >
      <Sacada x={x} />
      {f?.dejo && <p className="e-dejo">{mayuscula(f.dejo)}</p>}
      <div className="e-datos">
        <Dato icono={<Icono nombre="reloj" tamano={22} />}>
          <p>{dice}</p>
        </Dato>
        <Ajena x={x} />
        <Reco x={x} />
      </div>
    </Hoja>
  );
}
