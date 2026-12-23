import { useState } from 'react';
import { ponerLaNueva, useHayNueva } from '../base/version';

/**
 * Avisa cuando hay una versión nueva. No se recarga sola: la persona decide cuándo, para no perder
 * algo a medio escribir. Va encima de la barra de abajo, al alcance del pulgar: ahí tapa una franja,
 * pero no corre de sitio nada de lo que se esté mirando o tocando.
 */
export default function AvisoVersion({ tapado }: { tapado?: boolean }) {
  const hay = useHayNueva();
  const [yaEstaba] = useState(hay); // al pasar de una pantalla a otra ya no se abre poco a poco
  if (!hay) return null;
  return (
    <div className={`version-nueva${yaEstaba ? '' : ' llega'}`} role={yaEstaba ? undefined : 'status'} inert={tapado}>
      <span>Hay una versión nueva.</span>
      <button type="button" onClick={ponerLaNueva}>
        Actualizar
      </button>
    </div>
  );
}
