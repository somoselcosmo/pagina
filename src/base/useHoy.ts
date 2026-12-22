import { useEffect, useState } from 'react';
import { hoyISO } from './fechas';

/** La fecha de hoy, al día aunque la app se quede abierta de un día para otro. */
export function useHoy(): string {
  const [hoy, setHoy] = useState(hoyISO);
  useEffect(() => {
    const revisar = () => setHoy(hoyISO());
    const reloj = window.setInterval(revisar, 60_000);
    document.addEventListener('visibilitychange', revisar);
    window.addEventListener('focus', revisar);
    return () => {
      window.clearInterval(reloj);
      document.removeEventListener('visibilitychange', revisar);
      window.removeEventListener('focus', revisar);
    };
  }, []);
  return hoy;
}
