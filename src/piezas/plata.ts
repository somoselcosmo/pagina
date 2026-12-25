import { useSyncExternalStore } from 'react';
import { conSigno, dinero } from '../base/formato';

/*
 * Esconder las cifras, para mirar la app en el bus sin que el de al lado las lea. Se tapan en Finanzas y se quedan así
 * hasta que se vuelvan a mostrar, también en Inicio y en lo que otro módulo diga de esa plata. Vale solo en este
 * celular: no va en la copia.
 */

const CLAVE = 'finanzas.oculta';
const oyentes = new Set<() => void>();

const leer = () => {
  try {
    return localStorage.getItem(CLAVE) === 'si';
  } catch {
    return false;
  }
};
let tapada = leer();

const poner = (si: boolean) => {
  tapada = si;
  for (const avisar of oyentes) avisar();
};

if (typeof window !== 'undefined') window.addEventListener('storage', (e) => e.key === CLAVE && poner(leer()));

export function taparCifras(si: boolean) {
  poner(si);
  try {
    if (si) localStorage.setItem(CLAVE, 'si');
    else localStorage.removeItem(CLAVE);
  } catch {
    /* se tapan igual, solo que no se recuerda */
  }
}

const TAPADO = '$\u00a0••••';
const visibles = { tapada: false, plata: dinero, conSigno };
const tapadas = { tapada: true, plata: () => TAPADO, conSigno: () => TAPADO };

/** Cómo se escriben las cifras ahora: completas o tapadas. */
export const usePlata = (): { tapada: boolean; plata: (n: number) => string; conSigno: (n: number) => string } =>
  useSyncExternalStore(
    (alCambiar) => {
      oyentes.add(alCambiar);
      return () => oyentes.delete(alCambiar);
    },
    () => (tapada ? tapadas : visibles),
  );
