import { useState, type MouseEvent, type ReactNode } from 'react';
import { mostrar } from '../../../base/pantalla';
import Icono from '../../../piezas/Icono';
import type { EstadoPresupuesto } from '../cuentas';
import Dibujo, { type NombreDibujo } from './Dibujo';

interface PropsSeccion {
  titulo: string;
  /** Un botón al lado del título */
  accion?: { texto: string; alTocar: () => void };
  /** Sin tarjeta: lo de adentro trae la suya */
  suelta?: boolean;
  clase?: string;
  children: ReactNode;
}

/** Lo que se dice debajo de un campo: el error o, si no hay, la ayuda. */
export const Debajo = ({ id, error, ayuda }: { id?: string; error?: string; ayuda?: ReactNode }) =>
  (error || ayuda) && (
    <p id={id} className={error ? 'error' : 'ayuda'} role={error ? 'alert' : undefined}>
      {error || ayuda}
    </p>
  );

/** Un título y, debajo, su tarjeta. */
export function Seccion({ titulo, accion, suelta, clase = '', children }: PropsSeccion) {
  return (
    <section className={`seccion ${clase}`}>
      <div className="seccion-cabeza">
        <h2>{titulo}</h2>
        {accion && (
          <button type="button" className="enlace" onClick={accion.alTocar}>
            {accion.texto}
          </button>
        )}
      </div>
      {suelta ? children : <div className="tarjeta">{children}</div>}
    </section>
  );
}

interface PropsFila {
  ficha?: ReactNode;
  titulo: ReactNode;
  nota?: ReactNode;
  monto?: ReactNode;
  /** Debajo del monto, en pequeño */
  detalle?: string;
  /** Ocupa el renglón de abajo, como una barra */
  abajo?: ReactNode;
  clase?: string;
  tonoMonto?: 'entro';
  /** La flecha que dice que ahí hay más */
  flecha?: boolean;
  alTocar?: () => void;
}

/** Un renglón de una lista. Si el nombre no cabe al lado de la cifra, la cifra baja al otro renglón. */
export function Fila({ ficha, titulo, nota, monto, detalle, abajo, clase = '', tonoMonto, flecha, alTocar }: PropsFila) {
  const adentro = (
    <>
      {ficha}
      <span className="fila-texto">
        <span className="fila-titulo">{titulo}</span>
        {nota && <span className="fila-nota">{nota}</span>}
      </span>
      {monto !== undefined && (
        <span className={`fila-monto${tonoMonto ? ` ${tonoMonto}` : ''}`}>
          {monto}
          {detalle && <small>{detalle}</small>}
        </span>
      )}
      {flecha && <Icono nombre="adelante" tamano={20} />}
      {abajo}
    </>
  );
  return alTocar ? (
    <button type="button" className={`fila ${clase}`} onClick={alTocar}>
      {adentro}
    </button>
  ) : (
    <div className={`fila ${clase}`}>{adentro}</div>
  );
}

const ESTADOS: Record<EstadoPresupuesto, { icono: 'listo' | 'alerta' | 'cerrar'; texto: string }> = {
  bien: { icono: 'listo', texto: 'Vas bien' },
  cerca: { icono: 'alerta', texto: 'Cerca del límite' },
  pasado: { icono: 'cerrar', texto: 'Te pasaste' },
};

/** El estado siempre lleva ícono y palabras: nunca depende solo del color. */
export function Estado({ estado, children }: { estado: EstadoPresupuesto; children?: ReactNode }) {
  const e = ESTADOS[estado];
  return (
    <span className={`estado estado-${estado}`}>
      <Icono nombre={e.icono} tamano={16} grosor={2.8} />
      <span>{children ?? e.texto}</span>
    </span>
  );
}

interface PropsCorta<T> {
  lista: T[];
  /** Cuántos se ven al principio */
  maximo: number;
  /** El botón que muestra los demás */
  verMas: string;
  clase?: string;
  children: (x: T) => ReactNode;
}

/** Una lista que empieza por lo primero y se abre con un botón. */
export function Corta<T>({ lista, maximo, verMas, clase = '', children }: PropsCorta<T>) {
  const [todo, setTodo] = useState(false);
  const sobran = lista.length > maximo + 1; // por uno solo no vale la pena el botón
  return (
    <>
      <ul className={`filas ${clase}`}>{(sobran && !todo ? lista.slice(0, maximo) : lista).map(children)}</ul>
      {sobran && (
        <button type="button" className="enlace" aria-expanded={todo} onClick={() => setTodo(!todo)}>
          {todo ? 'Ver menos' : verMas}
        </button>
      )}
    </>
  );
}

/** El encabezado de una hoja que muestra algo: su dibujo, su nombre y el lápiz para cambiarlo. */
export function CabezaDetalle({ ficha, titulo, nota, etiqueta, alCambiar }: { ficha: ReactNode; titulo: string; nota?: ReactNode; etiqueta: string; alCambiar: () => void }) {
  return (
    <div className="cabeza-detalle">
      {ficha}
      <div>
        <h2>{titulo}</h2>
        {nota && <p className="suave">{nota}</p>}
      </div>
      <button type="button" className="boton-icono" onClick={alCambiar} aria-label={etiqueta}>
        <Icono nombre="lapiz" tamano={22} />
      </button>
    </div>
  );
}

/** Lo que dice una lista cuando no tiene nada. */
export const Vacio = ({ children }: { children: ReactNode }) => <p className="vacio">{children}</p>;

/** Un botón a lo ancho, con su dibujo. */
export function BotonNuevo({ icono = 'mas', children, alTocar, peligro, ...props }: { icono?: NombreDibujo; children: ReactNode; alTocar: () => void; peligro?: boolean; disabled?: boolean }) {
  return (
    <button type="button" className={`boton boton-suave${peligro ? ' texto-peligro' : ''}`} onClick={alTocar} {...props}>
      <Dibujo nombre={icono} tamano={20} />
      <span>{children}</span>
    </button>
  );
}

/** Los botones del final de una hoja con campos. Si falta algo, llevan hasta lo primero que falta: ellos mismos lo podían tapar. */
export function Pie({ texto, alGuardar, eliminar }: { texto: string; alGuardar: () => void; eliminar?: { etiqueta: string; accion: () => void } }) {
  const guardar = (e: MouseEvent<HTMLButtonElement>) => {
    const hoja = e.currentTarget.closest('.hoja')!;
    alGuardar();
    requestAnimationFrame(() => {
      const error = hoja.querySelector('.error');
      if (error) mostrar(error.closest('.campo')?.querySelector('input, select') ?? error);
    });
  };
  return (
    <div className="pie-fila">
      {eliminar && (
        <button type="button" className="boton boton-suave boton-solo-icono" onClick={eliminar.accion} aria-label={eliminar.etiqueta}>
          <Icono nombre="basura" />
        </button>
      )}
      <button type="button" className="boton" onClick={guardar}>
        {texto}
      </button>
    </div>
  );
}
