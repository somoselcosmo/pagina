import type { ReactNode } from 'react';

/** Una celda del panal: a lápiz si está vacía, y con miel si ya tiene algo. */
export default function Celda({ llena, sigue, children }: { llena?: boolean; sigue?: boolean; children?: ReactNode }) {
  return (
    <span className="cu-celda" data-llena={llena || undefined} data-sigue={sigue || undefined}>
      <svg viewBox="0 0 52 58" aria-hidden="true">
        <path d="M26 2.5 47 14a5 5 0 0 1 2.5 4.3v21.400A5 5 0 0 1 47 44L26 55.5 5 44a5 5 0 0 1-2.500-4.300V18.300A5 5 0 0 1 5 14z" />
      </svg>
      <b>{children}</b>
    </span>
  );
}
