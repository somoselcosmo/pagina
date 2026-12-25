import { useEffect, type RefObject } from 'react';

/** Lo que se sigue moviendo sin que nadie toque la pantalla. */
const DESPIERTA_MS = 20_000;

/**
 * La ropa colgada, el ventilador y los bombillos se mueven siempre: si nadie toca nada se quedan quietos, para no gastar
 * batería. Pone `data-dormida` y el resto lo hace el CSS de cada módulo.
 */
export function useSeDuerme(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current!;
    let t = 0;
    const despertar = () => {
      clearTimeout(t);
      delete el.dataset.dormida;
      t = window.setTimeout(() => (el.dataset.dormida = ''), DESPIERTA_MS);
    };
    const alVolver = () => document.hidden || despertar();
    despertar();
    document.addEventListener('pointerdown', despertar);
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      clearTimeout(t);
      document.removeEventListener('pointerdown', despertar);
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [ref]);
}
