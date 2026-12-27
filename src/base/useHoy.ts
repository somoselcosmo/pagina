import { useEffect, useState } from 'react';
import { horaDe, hoyISO } from './fechas';

/** Llama cada minuto y al volver a la app, para mirar otra vez lo que depende del día. Devuelve la función para parar. */
export function cadaMinuto(revisar: () => void): () => void {
  const reloj = window.setInterval(revisar, 60_000);
  document.addEventListener('visibilitychange', revisar);
  window.addEventListener('focus', revisar);
  return () => {
    window.clearInterval(reloj);
    document.removeEventListener('visibilitychange', revisar);
    window.removeEventListener('focus', revisar);
  };
}

/** La fecha de hoy, al día aunque la app se quede abierta. */
export function useHoy(): string {
  const [hoy, setHoy] = useState(hoyISO);
  useEffect(() => cadaMinuto(() => setHoy(hoyISO())), []);
  return hoy;
}

/** La hora de ahora, '15:04'. */
export function useAhora(): string {
  const [ahora, setAhora] = useState(() => horaDe(new Date()));
  useEffect(() => cadaMinuto(() => setAhora(horaDe(new Date()))), []);
  return ahora;
}

/** En los dibujos con cielo amanece a las seis y anochece a las seis. */
const esDeNoche = () => {
  const hora = new Date().getHours();
  return hora < 6 || hora >= 18;
};
export function useDeNoche(): boolean {
  const [noche, setNoche] = useState(esDeNoche);
  useEffect(() => cadaMinuto(() => setNoche(esDeNoche())), []);
  return noche;
}
