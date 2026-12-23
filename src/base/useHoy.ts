import { useEffect, useState } from 'react';
import { hoyISO, saludo } from './fechas';

/** Algo que cambia con la hora, al día aunque la app se quede abierta. */
function useReloj(leer: () => string): string {
  const [dice, setDice] = useState(leer);
  useEffect(() => {
    const revisar = () => setDice(leer());
    const reloj = window.setInterval(revisar, 60_000);
    document.addEventListener('visibilitychange', revisar);
    window.addEventListener('focus', revisar);
    return () => {
      window.clearInterval(reloj);
      document.removeEventListener('visibilitychange', revisar);
      window.removeEventListener('focus', revisar);
    };
  }, [leer]);
  return dice;
}

/** La fecha de hoy. */
export const useHoy = () => useReloj(hoyISO);
/** «Buenos días», «Buenas tardes» o «Buenas noches». */
export const useSaludo = () => useReloj(saludo);
