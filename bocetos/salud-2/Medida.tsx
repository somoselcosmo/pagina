/* Una medida, con sus dos trazos en la misma escala: arriba hace un mes y abajo hoy. */
import { useEffect, useRef, useState } from 'react';
import Icono from '../../src/piezas/Icono';
import type { Medida as LaMedida } from './datos';

const LARGO = 240;
/** El trazo de cada medida: lo que tardan los mismos 13 latidos, las veces que me paro, los segundos en plancha y los centímetros. */
function trazo(id: LaMedida['id'], n: number, y: number, alto: number): string {
  if (id === 'pulso') {
    const cada = (60 / n / 10.4) * LARGO;
    return Array.from({ length: 13 }, (_, i) => `M${(2 + i * cada).toFixed(1)} ${y}v${-alto}`).join('');
  }
  if (id === 'silla') {
    const cada = LARGO / 18;
    return `M2 ${y}${`c${cada * 0.25} 0 ${cada * 0.25} ${-alto} ${cada * 0.5} ${-alto}s${cada * 0.25} ${alto} ${cada * 0.5} ${alto}`.repeat(n)}`;
  }
  const fin = id === 'plancha' ? (n / 60) * LARGO : (n / 100) * LARGO;
  const paso = LARGO / (id === 'plancha' ? 6 : 10);
  return `M2 ${y}H${fin}${Array.from({ length: Math.floor(fin / paso) + 1 }, (_, i) => `M${2 + i * paso} ${y}v${-alto * 0.45}`).join('')}M${fin} ${y}v${-alto}`;
}

export default function Medida({ id, titulo, antes, hoy, cambio, largo, mejor }: LaMedida) {
  const caja = useRef<HTMLButtonElement>(null);
  const [vez, setVez] = useState(0);
  useEffect(() => {
    const mira = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVez((v) => v || 1); mira.disconnect(); } }, { threshold: 0.6 });
    mira.observe(caja.current!);
    return () => mira.disconnect();
  }, []);
  return (
    <button type="button" ref={caja} className="f-medida" data-corre={vez > 0 || undefined} onClick={() => setVez(vez + 1)}>
      <span className="f-medida-dice">
        <strong>{titulo}</strong>
        <span className="f-queda">{mejor ? 'Mejor' : 'Igual'}<Icono tamano={17} grosor={2.6}>{mejor ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : <path d="M6 9.5h12M6 14.5h12" />}</Icono></span>
        <span>{cambio}</span>
      </span>
      <svg key={vez} viewBox={`0 0 ${LARGO + 4} 46`} className={id} aria-hidden="true">
        <path className="antes" d={trazo(id, antes, 14, 11)} style={{ '--d': largo } as React.CSSProperties} />
        <path className="hoy" d={trazo(id, hoy, 42, 18)} />
      </svg>
      <span className="f-cifras"><span className="oculto">Hace un mes </span><span>{antes}</span><span className="oculto">. Hoy </span><b>{hoy}</b></span>
    </button>
  );
}
