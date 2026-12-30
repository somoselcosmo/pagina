import { useMemo } from 'react';
import { useAhora } from '../../../base/useHoy';
import { useSalud } from '../contexto';
import { comoVa } from './cuentas';

/** Lo del sueño, y qué está pasando a esta hora. */
export function useSueno() {
  const { datos, hoy } = useSalud();
  const ahora = useAhora();
  return useMemo(() => ({ noches: datos.noches, ...datos.sueno, ...comoVa(datos, hoy, ahora), ahora }), [datos, hoy, ahora]);
}
