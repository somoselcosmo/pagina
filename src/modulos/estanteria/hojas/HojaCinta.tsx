import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { mayuscula } from '../../../base/fechas';
import { sinRodar } from '../../../base/dedo';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { dejar as dejarla, mover } from '../cambios';
import { CLASES } from '../clases';
import { useEstanteria } from '../contexto';
import { Cinta, Tapa } from '../Cosas';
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

/** La tapa, con la cinta que se agarra. Con el teclado se mueve con las flechas. */
function Agarrable({ x, va, ir }: { x: Cosa; va: number; ir: (n: number) => void }) {
  const { paso } = CLASES[x.clase];
  const agarre = useRef<HTMLDivElement>(null);
  const dedo = useRef<{ y: number; va: number; alto: number } | null>(null);
  const [agarrada, setAgarrada] = useState(false);
  useEffect(() => sinRodar(agarre.current!, () => !!dedo.current), []);

  const agarrar = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dedo.current = { y: e.clientY, va, alto: e.currentTarget.parentElement!.offsetHeight };
    setAgarrada(true);
  };
  const soltar = () => {
    dedo.current = null;
    setAgarrada(false);
  };
  const conTecla = (e: KeyboardEvent) => {
    const corre = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, PageDown: paso * 2, PageUp: -paso * 2 }[e.key];
    const a = e.key === 'Home' ? 0 : e.key === 'End' ? x.largo : corre && va + corre;
    if (a === undefined) return;
    e.preventDefault();
    ir(a);
  };
  const { largo, de } = dondeVa(x, va);
  return (
    <Tapa x={x} conCinta>
      <Cinta parte={va / x.largo} />
      <div
        className="e-agarre"
        ref={agarre}
        data-agarrada={agarrada || undefined}
        style={{ '--va': va / x.largo } as CSSProperties}
        role="slider"
        tabIndex={0}
        aria-label="La cinta: hasta dónde vas"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={x.largo}
        aria-valuenow={va}
        aria-valuetext={`${largo} ${de}`}
        onPointerDown={agarrar}
        onPointerMove={(e) => dedo.current && ir(dedo.current.va + ((e.clientY - dedo.current.y) / dedo.current.alto) * x.largo)}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onKeyDown={conTecla}
      />
    </Tapa>
  );
}
