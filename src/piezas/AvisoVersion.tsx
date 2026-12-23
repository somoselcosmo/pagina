import { ponerLaNueva, useHayNueva } from '../base/version';

/**
 * Avisa cuando hay una versión nueva. No se recarga sola: la persona decide cuándo, para no perder
 * algo a medio escribir.
 */
export default function AvisoVersion() {
  if (!useHayNueva()) return null;
  return (
    <div className="version-nueva" role="status">
      <span>Hay una versión nueva.</span>
      <button type="button" onClick={ponerLaNueva}>
        Actualizar
      </button>
    </div>
  );
}
