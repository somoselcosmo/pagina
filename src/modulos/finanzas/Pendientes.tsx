import { useRef } from 'react';
import { mesDe, sumarDias } from '../../base/fechas';
import { nuevoId } from '../../base/formato';
import { useDespedir } from '../../base/movimiento';
import Icono from '../../piezas/Icono';
import { usePlata } from '../../piezas/plata';
import Seccion from '../../piezas/Seccion';
import { ponerMovimiento } from './cambios';
import { Ficha, FichaCategoria } from './categorias';
import { useFinanzas } from './contexto';
import { pendientes, type Pendiente } from './fijos';
import { cuandoToca } from './frases';
import { Corta } from './piezas/partes';
import type { Movimiento } from './tipos';

/** El movimiento que sale de un pago fijo. Si está atrasado queda con la fecha que le tocaba; si no, con la de hoy. */
export function anotarFijo(x: Pendiente, hoy: string, cuenta?: string): Movimiento {
  return {
    id: nuevoId(), tipo: x.tipo, monto: x.monto, categoria: x.categoria, fecha: x.fecha < hoy ? x.fecha : hoy,
    nota: x.nombre === x.categoria ? '' : x.nombre, fijo: { id: x.id, fecha: x.fecha }, ...(cuenta && { cuenta }),
  };
}

/** Lo que falta por pagar o por recibir en los próximos días. Se anota con un toque, y nunca solo. */
export default function Pendientes({ dias, maximo }: { dias: number; maximo: number }) {
  const { datos, hoy } = useFinanzas();
  const l = pendientes(datos, hoy, sumarDias(hoy, dias));
  if (!l.length) return null;
  return (
    <Seccion titulo="Lo que viene">
      <Corta lista={l} maximo={maximo} verMas={`Ver los ${l.length}`} clase="pendientes">
        {(x) => <FilaPendiente key={x.clave} x={x} />}
      </Corta>
    </Seccion>
  );
}

function FilaPendiente({ x }: { x: Pendiente }) {
  const { datos, hoy, mes, abrir, cambiar, anotado } = useFinanzas();
  const p = usePlata();
  const li = useRef<HTMLLIElement>(null);
  useDespedir(li, () => true);
  const cuenta = datos.fijos.find((f) => f.id === x.id)?.cuenta;
  const alistar = () =>
    x.de === 'deuda'
      ? abrir({ que: 'pago', id: x.id })
      : abrir({ que: 'anotar', tipo: x.tipo, como: anotarFijo(x, hoy, cuenta) });
  const listo = async () => {
    if (x.de === 'deuda') return alistar();
    const m = anotarFijo(x, hoy, cuenta);
    const ok = await cambiar((d) => ponerMovimiento(d, m), m.tipo === 'gasto' ? `Pagaste ${x.nombre}` : `Te llegó ${x.nombre}`);
    // Uno atrasado puede quedar en el mes pasado: el aviso ya lo dice, y la persona sigue donde estaba.
    if (ok && mesDe(m.fecha) === mes) anotado(m.id, m.fecha, m.tipo === 'gasto' ? 'sale' : 'entra');
  };
  return (
    <li ref={li} className="con-boton">
      <button type="button" className="fila" onClick={alistar}>
        {x.de === 'deuda' ? <Ficha nombre={x.nombre} icono="tarjeta" color="rojo" /> : <FichaCategoria tipo={x.tipo} nombre={x.categoria} />}
        <span className="fila-texto">
          <span className="fila-titulo">{x.nombre}</span>
          <span className={`fila-nota${x.fecha < hoy ? ' atrasado' : ''}`}>
            {cuandoToca(x.fecha, hoy)}
            {x.mas > 0 && (x.mas === 1 ? ' y falta otro' : ` y faltan ${x.mas} más`)}
          </span>
        </span>
        <span className={`fila-monto${x.tipo === 'ingreso' ? ' entro' : ''}`}>{p.conSigno(x.tipo === 'ingreso' ? x.monto : -x.monto)}</span>
      </button>
      <button type="button" className="boton-hecho" onClick={listo} aria-label={x.tipo === 'gasto' ? `Ya pagué ${x.nombre}` : `Ya me llegó ${x.nombre}`}>
        <Icono nombre="listo" tamano={22} grosor={2.6} />
      </button>
    </li>
  );
}
