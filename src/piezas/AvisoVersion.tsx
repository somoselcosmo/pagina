import { useEffect, useRef } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

const CADA = 60 * 60 * 1000; // buscar versión nueva cada hora, como mucho

/**
 * En GitHub Pages la dirección se comparte con Mis Finanzas que, al instalarse, borra lo que las
 * demás apps guardaron para abrir sin internet. Si pasó, esta se suelta aquí y se guarda completa
 * la próxima vez que se abra: el navegador no deja hacer las dos cosas en la misma apertura.
 */
async function revisarGuardado(r: ServiceWorkerRegistration) {
  if (r.active && !(await caches.keys()).some((c) => c.endsWith(r.scope))) await r.unregister();
}

/**
 * Prepara la app para funcionar sin internet y avisa cuando hay una versión nueva.
 * No se recarga sola: la persona decide cuándo, para no perder algo a medio escribir.
 */
export default function AvisoVersion() {
  const registro = useRef<ServiceWorkerRegistration | undefined>(undefined);
  const ultima = useRef(Date.now());
  const {
    needRefresh: [hayNueva],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW: (_url, r) => {
      registro.current = r;
      if (r) revisarGuardado(r).catch(() => {});
    },
    onRegisterError: (e) => console.warn('Sin modo sin internet:', e),
  });

  useEffect(() => {
    const buscar = () => {
      if (document.visibilityState !== 'visible' || Date.now() - ultima.current < CADA) return;
      ultima.current = Date.now();
      registro.current?.update().catch(() => {
        /* sin internet: se intenta después */
      });
    };
    document.addEventListener('visibilitychange', buscar);
    return () => document.removeEventListener('visibilitychange', buscar);
  }, []);

  if (!hayNueva) return null;
  const actualizar = () => {
    const recargar = () => location.reload();
    navigator.serviceWorker.addEventListener('controllerchange', recargar, { once: true });
    updateServiceWorker();
    window.setTimeout(recargar, 3000); // por si el celular no avisa del cambio
  };
  return (
    <div className="version-nueva" role="status">
      <span>Hay una versión nueva.</span>
      <button type="button" onClick={actualizar}>
        Actualizar
      </button>
    </div>
  );
}
