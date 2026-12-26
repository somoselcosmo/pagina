import { useLayoutEffect, useRef, type RefObject } from 'react';
import { sinMovimiento } from '../../base/movimiento';
import type { Llega } from './contexto';

/** Desde dónde cae lo nuevo, y lo más lejos de donde se ve venir algo: más allá sale de la pantalla. */
const [CAE, LEJOS] = [240, 420];

/** Dónde está algo dentro del mueble. Lo que se está moviendo cuenta en su sitio, no por donde va. */
function sitio(e: HTMLElement, mueble: HTMLElement) {
  let [x, y] = [0, 0];
  for (let p: HTMLElement | null = e; p && p !== mueble; p = p.offsetParent as HTMLElement | null) [x, y] = [x + p.offsetLeft, y + p.offsetTop];
  return { x, y };
}

/**
 * Cuando algo cambia, cada cosa se corre desde donde estaba hasta su sitio nuevo. La que llega se trae a la vista y cae
 * en la repisa. El mueble tiene que estar posicionado, y cada cosa llevar `data-cosa` con su id.
 */
export function useMudanza(mueble: RefObject<HTMLElement | null>, datos: unknown, llega: RefObject<Llega | null>) {
  const antes = useRef<{ datos: unknown; sitios: Map<string, { x: number; y: number }> }>({ datos, sitios: new Map() });
  useLayoutEffect(() => {
    const raiz = mueble.current;
    const cosas = raiz ? [...raiz.querySelectorAll<HTMLElement>('[data-cosa]')] : [];
    const era = antes.current;
    const sitios = new Map(cosas.map((e) => [e.dataset.cosa!, sitio(e, raiz!)]));
    antes.current = { datos, sitios };

    const nueva = llega.current && llega.current.antes !== datos ? cosas.find((e) => e.dataset.cosa === llega.current!.id) : undefined;
    if (nueva) {
      llega.current = null;
      nueva.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    // Al girar el celular, o al buscar, todo se acomoda de una vez.
    if (sinMovimiento() || (!nueva && era.datos === datos)) return;
    for (const e of cosas) {
      const [de, a] = [era.sitios.get(e.dataset.cosa!), sitios.get(e.dataset.cosa!)!];
      const [dx, dy] = de ? [de.x - a.x, de.y - a.y] : [0, 0];
      if (e === nueva) {
        const desde = de && (dx || dy) ? `translate(${dx}px, ${Math.max(-LEJOS, Math.min(LEJOS, dy))}px)` : `translateY(-${CAE}px)`;
        e.animate(
          [{ transform: `${desde} rotate(-8deg)`, zIndex: 5 }, { transform: 'translateY(-12px) rotate(2deg)', zIndex: 5, offset: 0.72 }, { transform: 'none', zIndex: 5 }],
          { duration: 760, easing: 'cubic-bezier(.3, .7, .3, 1)' },
        );
      } else if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3, .8, .3, 1)' });
      }
    }
  });
}
