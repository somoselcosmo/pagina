import type { CSSProperties } from 'react';

interface Props {
  /** Qué parte va llena, de 0 a 1 */
  parte: number;
  /** 'bien', 'cerca' o 'pasado'. Sin él va en azul, o en el color de la categoría donde esté. */
  tono?: string;
  /** Dónde va el mes, de 0 a 1: una rayita para comparar */
  marca?: number;
}

/** Cuánto va de un total. Siempre va junto a las cifras, así que un lector de pantalla se la salta. */
export default function Barra({ parte, tono = '', marca }: Props) {
  const lleno = Math.min(1, Math.max(0, parte));
  return (
    <span className={`medidor${tono && ` tono-${tono}`}`} aria-hidden="true">
      {lleno > 0 && <span style={{ width: `${lleno * 100}%` }} />}
      {marca !== undefined && <i style={{ '--donde': `${marca * 100}%` } as CSSProperties} />}
    </span>
  );
}
