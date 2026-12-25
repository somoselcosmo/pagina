import type { MouseEvent } from 'react';
import { mostrar } from '../base/pantalla';
import Icono from './Icono';

/** Los botones del final de una hoja con campos. Si falta algo, llevan hasta lo primero que falta: ellos mismos lo podían tapar. */
export default function Pie({ texto, alGuardar, eliminar }: { texto: string; alGuardar: () => void; eliminar?: { etiqueta: string; accion: () => void } }) {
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
