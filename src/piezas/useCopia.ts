import { useCallback } from 'react';
import { guardarCopia, type Via } from '../base/guardarCopia';
import { useAviso } from './avisos';

/** Guarda la copia y cuenta cómo salió. */
export function useCopia() {
  const avisar = useAviso();
  return useCallback(
    async (via: Via = 'descargar') => {
      try {
        const nombre = await guardarCopia(via);
        if (nombre) avisar({ texto: via === 'descargar' ? `Copia guardada en Descargas: ${nombre}` : 'Copia enviada. Mira que haya quedado allá' });
      } catch (e) {
        console.error(e);
        avisar({ texto: 'No se pudo guardar la copia. Vuelve a intentarlo.', error: true });
      }
    },
    [avisar],
  );
}
