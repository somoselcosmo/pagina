import { useSyncExternalStore } from 'react';

/** Instalar la app en el celular: botón en Android, pasos en iPhone. */

interface PedidoInstalar extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type FormaDeInstalar = 'instalada' | 'boton' | 'iphone' | 'no';

let pedido: PedidoInstalar | null = null;
let recienInstalada = false;
const oyentes = new Set<() => void>();
const avisar = () => {
  for (const f of oyentes) f();
};

const enVentanaPropia = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

const esIphone = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function vigilarInstalacion() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // la app muestra su propio botón
    pedido = e as PedidoInstalar;
    avisar();
  });
  window.addEventListener('appinstalled', () => {
    pedido = null;
    recienInstalada = true;
    avisar();
  });
}

function forma(): FormaDeInstalar {
  if (recienInstalada || enVentanaPropia()) return 'instalada';
  if (pedido) return 'boton';
  return esIphone() ? 'iphone' : 'no';
}

export async function instalar() {
  if (!pedido) return;
  const p = pedido;
  pedido = null;
  await p.prompt();
  await p.userChoice;
  avisar();
}

export const useInstalar = () =>
  useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    forma,
  );
