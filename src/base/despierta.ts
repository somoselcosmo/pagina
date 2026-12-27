import { useEffect } from 'react';

/** Mientras esté activo, la pantalla no se apaga. Si el celular no deja, no pasa nada. */
export function useSinApagarse(activo = true) {
  useEffect(() => {
    if (!activo || !navigator.wakeLock) return;
    let suyo: WakeLockSentinel | undefined;
    let sigue = true;
    const pedir = () => {
      if (document.hidden) return;
      navigator.wakeLock.request('screen').then(
        (w) => {
          if (sigue) suyo = w;
          else w.release();
        },
        () => {},
      );
    };
    pedir();
    // Al salir de la app el celular la suelta: al volver se pide otra vez.
    document.addEventListener('visibilitychange', pedir);
    return () => {
      sigue = false;
      document.removeEventListener('visibilitychange', pedir);
      suyo?.release().catch(() => {});
    };
  }, [activo]);
}
