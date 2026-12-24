import type { ReactNode } from 'react';

/** Un avance en redondo, con un dibujo o una cifra en el centro. */
export default function Anillo({ parte, tono = '', children }: { parte: number; tono?: string; children?: ReactNode }) {
  const lleno = Math.min(1, Math.max(0, parte));
  return (
    <span className={`anillo${tono && ` tono-${tono}`}`} aria-hidden="true">
      <svg viewBox="0 0 64 64" focusable="false">
        <circle cx="32" cy="32" r="28" />
        {lleno > 0 && <circle className="anillo-avance" cx="32" cy="32" r="28" pathLength="100" strokeDasharray={`${lleno * 100} 100`} />}
      </svg>
      {children}
    </span>
  );
}
