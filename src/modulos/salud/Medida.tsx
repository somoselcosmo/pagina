/* Una medida, con sus dos trazos en la misma escala: arriba el de antes y abajo el de ahora. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Icono from '../../piezas/Icono';
import { cifra, compara, cuantoHace, type Par, type Quedo } from './cuentas';
import { MEDIDA } from './textos';
import type { Id } from './tipos';
import { LARGO, largoDe, loQueCabe, trazo } from './trazos';

const IGUAL = <path d="M6 9.5h12M6 14.5h12" />;
const QUEDA: Record<Quedo, [string, ReactNode]> = {
  mejor: ['Mejor', <path d="m5 12.5 4.5 4.5L19 7.5" />],
  igual: ['Igual', IGUAL],
  casi: ['Casi igual', IGUAL],
  peor: ['Peor', <path d="M12 5.5v13M6 12.5l6 6 6-6" />],
};
export const Queda = ({ queda }: { queda: Quedo }) => (
  <span className="sa-queda">
    {QUEDA[queda][0]}
    <Icono tamano={17} grosor={2.6}>
      {QUEDA[queda][1]}
    </Icono>
  </span>
);

/** `hace` es de cuándo es la de antes: «un mes». */
export function Trazos({ id, antes, ahora, hace }: { id: Id; antes?: number; ahora: number; hace?: string }) {
  const cabe = loQueCabe(id, antes ? [antes, ahora] : [ahora]);
  const mas = Math.max(largoDe(id, antes ?? ahora), largoDe(id, ahora));
  return (
    <>
      <svg viewBox={antes ? `0 0 ${LARGO + 4} 46` : `0 20 ${LARGO + 4} 26`} className={`sa-trazos ${id}`} aria-hidden="true">
        {antes && <path className="antes" d={trazo(id, antes, 14, 11, cabe)} style={{ '--d': largoDe(id, antes) / mas } as CSSProperties} />}
        <path className="hoy" d={trazo(id, ahora, 42, 18, cabe)} style={{ '--d': largoDe(id, ahora) / mas } as CSSProperties} />
      </svg>
      <span className="sa-cifras">
        {antes && (
          <>
            <span className="oculto">Hace {hace} </span>
            <span>{cifra(antes)}</span>
            <span className="oculto">. Ahora </span>
          </>
        )}
        <b>{cifra(ahora)}</b>
      </span>
    </>
  );
}

interface Props {
  par: Par;
  /** Las otras ya se comparan y esta todavía no: se dice por qué */
  suelta: boolean;
  alTocar: () => void;
}
export default function Medida({ par: { id, antes, ahora, desde, fecha }, suelta, alTocar }: Props) {
  const caja = useRef<HTMLButtonElement>(null);
  const [corre, setCorre] = useState(false);
  // Los trazos se dibujan cuando se llega a ellos.
  useEffect(() => {
    const mira = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setCorre(true);
        mira.disconnect();
      },
      { threshold: 0.6 },
    );
    mira.observe(caja.current!);
    return () => mira.disconnect();
  }, []);
  const cambio = antes ? compara(id, antes, ahora) : undefined;
  return (
    <button type="button" ref={caja} className="sa-medida" data-corre={corre || undefined} onClick={alTocar}>
      <span className="sa-medida-dice">
        <strong>{MEDIDA[id].titulo}</strong>
        {cambio && <Queda queda={cambio.queda} />}
        <span>{cambio?.dice ?? `${MEDIDA[id].enQue}${suelta ? '. De aquí sales' : ''}`}</span>
      </span>
      <Trazos {...{ id, antes, ahora }} hace={desde && cuantoHace(desde, fecha)} />
    </button>
  );
}
