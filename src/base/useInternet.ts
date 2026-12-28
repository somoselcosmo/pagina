import { useSyncExternalStore } from 'react';

const suscribir = (f: () => void) => {
  window.addEventListener('online', f);
  window.addEventListener('offline', f);
  return () => {
    window.removeEventListener('online', f);
    window.removeEventListener('offline', f);
  };
};

/** Si el celular dice que hay internet. Puede creer que sí y que no funcione: lo que se baje igual puede fallar. */
export const useInternet = () => useSyncExternalStore(suscribir, () => navigator.onLine);
