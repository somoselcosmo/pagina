import { useEffect, useRef, useState } from 'react';
import { sinMovimiento } from '../../base/movimiento';
import { vibrar } from '../../piezas/avisos';
import Icono from '../../piezas/Icono';
import { caer } from './cambios';
import { useHabitos } from './contexto';
import { cayoEl, losDelDia, notaDelHueco, sellado } from './losHuecos';
import { IconoDeHueco } from './iconos';
import type { Hueco } from './tipos';

/** El aro de algo que se está dejando: tiene un hueco abajo, que se cierra con los días sin caer. Si se cae, por ahí se riega. */
export function Aro({ nombre, sello, abierto }: { nombre: string; sello: number; abierto?: boolean }) {
  const p = sello * 100;
  const suyo = { r: 34, pathLength: 100, strokeDasharray: `${p} 100`, transform: `rotate(${90 + (100 - p) * 1.8})` };
  return (
    <svg className="hu-aro" viewBox="-42 -42 84 84" aria-hidden="true" focusable="false">
      <circle className="hu-aro-fondo" r="34" />
      {p > 0 && (
        <>
          <circle className="hu-aro-va" {...suyo} />
          <circle className="hu-aro-va hu-claro" {...suyo} />
        </>
      )}
      <g className="hu-aro-icono" transform="translate(-21.6 -21.6) scale(1.8)">
        <IconoDeHueco nombre={nombre} />
      </g>
      {abierto && <path className="hu-gota" d="M0 27C6 35 9 39 9 44a9 9 0 0 1-18 0C-9 39-6 35 0 27Z" />}
    </svg>
  );
}

/** Lo que se estaba dejando ese día. Se marca solo si se cayó. */
export function LoQueDejo({ fecha }: { fecha: string }) {
  const { datos, hoy } = useHabitos();
  const suyos = losDelDia(datos.huecos, fecha, hoy);
  if (!suyos.length) return null;
  return (
    <section className="h-grupo hu-grupo">
      <h2>
        <Icono nombre="hueco" tamano={22} />
        Lo que estoy dejando
      </h2>
      <ul className="tarjeta h-lista">
        {suyos.map((h) => (
          <Renglon key={h.id} h={h} fecha={fecha} />
        ))}
      </ul>
    </section>
  );
}

function Renglon({ h, fecha }: { h: Hueco; fecha: string }) {
  const { hoy, abrir, cambiar, recien } = useHabitos();
  const cayo = cayoEl(h, fecha);
  const nuevo = recien.has(h.id);
  const li = useRef<HTMLLIElement>(null);
  // El que se acaba de agregar queda al final: que se vea llegar.
  useEffect(() => {
    if (nuevo) li.current?.scrollIntoView({ block: 'nearest', behavior: sinMovimiento() ? 'auto' : 'smooth' });
  }, [nuevo]);
  const alCaer = () => {
    cambiar((d) => caer(d, h.id, fecha, !cayo), cayo ? undefined : 'Anotado. Lo demás que llevas sigue ahí');
    vibrar();
  };
  return (
    <li ref={li} className={`h-renglon hu-renglon${nuevo ? ' fila-nueva' : ''}`}>
      <button type="button" className="h-marca" onClick={() => abrir({ que: 'hueco', id: h.id })} aria-label={`Ver ${h.nombre}: ${notaDelHueco(h, fecha, hoy)}`}>
        <Aro nombre={h.nombre} sello={sellado(h, hoy)} abierto={cayo} />
        <span className="fila-texto">
          <span className="fila-titulo">{h.nombre}</span>
          <span className="fila-nota">{notaDelHueco(h, fecha, hoy)}</span>
        </span>
      </button>
      <button type="button" className="hu-cai" aria-pressed={cayo} onClick={alCaer} aria-label={`${fecha === hoy ? 'Hoy caí' : 'Ese día caí'}: ${h.nombre}`}>
        Caí
      </button>
    </li>
  );
}

/** Por cuántos huecos se riega ese día, en un renglón. */
export function SeRiega({ cuantos, esHoy }: { cuantos: number; esHoy: boolean }) {
  return (
    <p className="hu-dice" data-abierto={cuantos > 0 || undefined}>
      <Icono nombre="gota" tamano={18} />
      <span>{cuantos ? `Se ${esHoy ? 'riega' : 'regó'} por ${cuantos === 1 ? 'un hueco' : `${cuantos} huecos`}` : esHoy ? 'Hoy no se riega' : 'No se regó'}</span>
    </p>
  );
}

const SIN_DEJAR = 'habitos.sin-dejar';

/** La primera vez se cuenta para qué es. Si se dice «Ahora no», no vuelve a salir. */
export function Invitacion() {
  const { abrir } = useHabitos();
  const [cerrada, setCerrada] = useState(() => {
    try {
      return localStorage.getItem(SIN_DEJAR) === '1';
    } catch {
      return false;
    }
  });
  if (cerrada) return null;
  const cerrar = () => {
    setCerrada(true);
    try {
      localStorage.setItem(SIN_DEJAR, '1');
    } catch {
      /* la próxima vez vuelve a salir */
    }
  };
  return (
    <section className="tarjeta hu-primero">
      <Icono nombre="hueco" tamano={30} />
      <div>
        <h2>¿Hay algo que quieras dejar?</h2>
        <p className="suave">Tu matera es como una cubeta. Lo bueno la llena, y los malos hábitos son los huecos por donde se riega.</p>
        <div className="hu-primero-botones">
          <button type="button" className="boton boton-corto" onClick={() => abrir({ que: 'sembrar', modo: 'dejar' })}>
            Tapar un hueco
          </button>
          <button type="button" className="boton boton-suave boton-corto" onClick={cerrar}>
            Ahora no
          </button>
        </div>
      </div>
    </section>
  );
}
