import { useState, type CSSProperties } from 'react';
import { mayuscula } from '../../../base/fechas';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import Agarrable from '../Agarrable';
import { dejar as dejarla, mover } from '../cambios';
import { CLASES } from '../clases';
import { useEstanteria } from '../contexto';
import { seAcaba } from '../cuentas';
import { conUnidad, dondeVa, enFrase, lo } from '../textos';
import type { Cosa } from '../tipos';
import { Ajena, Cabeza, Dato, Reco, Sacada } from './Partes';

/** Lo que se está leyendo: la cinta se baja con el dedo hasta donde se va. */
export default function HojaCinta({ x, va: iba, alCerrar }: { x: Cosa; va?: number; alCerrar: () => void }) {
  const { hoy, cambiar, abrir, cerrarTodo, dejar } = useEstanteria();
  const [va, setVa] = useState(iba ?? x.va);
  const { paso, uno, unidad, ella } = CLASES[x.clase];
  const [movio, acabo] = [va !== x.va, va >= x.largo];
  const ir = (n: number) => setVa(Math.min(x.largo, Math.max(0, Math.round(n) || 0)));
  const donde = dondeVa(x, va);
  const dia = seAcaba(x, hoy, va);

  const cerrar = () => {
    if (movio) dejar({ que: 'cosa', id: x.id, va });
    alCerrar();
  };
  const guardar = async () => {
    if (await cambiar((d) => mover(d, x.id, va, hoy), va ? `La cinta quedó en: ${dondeVa(x, va).largo.toLocaleLowerCase('es')}` : 'La cinta volvió al comienzo')) cerrarTodo();
  };
  const porAhora = async () => {
    // Si ya se había acabado antes, vuelve a su repisa.
    const aviso = x.finales.length ? 'Volvió a su repisa' : 'Queda en la caja, con su cinta';
    if (await cambiar((d) => dejarla(mover(d, x.id, va, hoy), x.id), aviso, x.id)) cerrarTodo();
  };
  return (
    <Hoja
      titulo={x.titulo}
      clase="modulo-estanteria"
      cabeza={<Cabeza x={x} />}
      alCerrar={cerrar}
      aMedias={movio}
      pie={
        movio && !acabo ? (
          <button type="button" className="boton" onClick={guardar}>
            Guardar
          </button>
        ) : (
          <div className="fila-botones">
            <button type="button" className="boton" onClick={() => abrir({ que: 'terminar', id: x.id })}>
              {mayuscula(lo(x))} terminé
            </button>
            <button type="button" className="boton boton-suave" onClick={porAhora}>
              {mayuscula(lo(x))} dejo por ahora
            </button>
          </div>
        )
      }
    >
      <Sacada x={x}>
        <Agarrable x={x} va={va} ir={ir} />
      </Sacada>
      <div className="e-donde">
        <button type="button" className="boton-icono" onClick={() => ir(va - paso)} disabled={!va} aria-label={`${conUnidad(x, paso)} menos`}>
          <Icono nombre="menos" />
        </button>
        <div>
          {paso > 1 ? (
            <label className="e-numero">
              {x.clase === 'libro' && `${mayuscula(unidad[0])} `}
              <span className="oculto">{x.clase === 'libro' ? 'en la que vas' : `Cuántos ${unidad[1]} llevas`}</span>
              <input type="text" inputMode="numeric" enterKeyHint="done" autoComplete="off" maxLength={4} value={va} style={{ '--cifras': String(va).length } as CSSProperties} onFocus={(e) => e.target.select()} onChange={(e) => ir(Number(e.target.value.replace(/\D/g, '')))} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
              {x.clase !== 'libro' && ` ${va === 1 ? unidad[0] : unidad[1]}`}
            </label>
          ) : (
            <strong>{donde.largo}</strong>
          )}
          <p className="suave">{donde.de}</p>
        </div>
        <button type="button" className="boton-icono" onClick={() => ir(va + paso)} disabled={acabo} aria-label={`${conUnidad(x, paso)} más`}>
          <Icono nombre="mas" />
        </button>
        <p className="oculto" aria-live="polite">
          {movio && `${donde.largo} ${donde.de}`}
        </p>
      </div>
      <div className="e-datos">
        <Dato icono={<Icono nombre="reloj" tamano={22} />}>
          <p>
            {acabo ? `Llegaste al final ${ella ? 'de la' : 'del'} ${uno === 'Otra cosa' ? 'todo' : uno.toLocaleLowerCase('es')}.` : `Te falta${x.largo - va === 1 ? '' : 'n'} ${conUnidad(x, x.largo - va)}.`}
            {dia && ` A tu paso, ${lo(x)} acabas ${enFrase(dia, hoy)}.`}
          </p>
        </Dato>
        <Ajena x={x} va={va} />
        <Reco x={x} />
      </div>
    </Hoja>
  );
}
