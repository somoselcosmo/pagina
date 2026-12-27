/* El trazo de cada medida: los mismos 13 latidos, las veces que me paro, los segundos en plancha y los centímetros. */
import type { Id } from './tipos';

export const LARGO = 240;
/** Cuánto cabe en el ancho: lo que tardan 13 latidos, las veces, los segundos y los centímetros. */
const CABE: Record<Id, (n: number[]) => number> = {
  pulso: (n) => Math.max(...n.map((x) => 720 / x)) * 1.03,
  silla: (n) => Math.max(18, ...n),
  plancha: (n) => Math.max(60, ...n),
  cintura: (n) => Math.max(100, ...n),
};
export const loQueCabe = (id: Id, n: number[]) => CABE[id](n);
/** Cuánto ocupa, para que el más largo tarde más en dibujarse. */
export const largoDe = (id: Id, n: number) => (id === 'pulso' ? 720 / n : n);

export function trazo(id: Id, n: number, y: number, alto: number, cabe: number): string {
  if (id === 'pulso') return Array.from({ length: 13 }, (_, i) => `M${(2 + ((i * 60) / n / cabe) * LARGO).toFixed(1)} ${y}v${-alto}`).join('');
  if (id === 'silla') {
    const c = LARGO / cabe;
    return `M2 ${y}${`c${(c * 0.25).toFixed(2)} 0 ${(c * 0.25).toFixed(2)} ${-alto} ${(c * 0.5).toFixed(2)} ${-alto}s${(c * 0.25).toFixed(2)} ${alto} ${(c * 0.5).toFixed(2)} ${alto}`.repeat(n)}`;
  }
  const fin = (n / cabe) * LARGO;
  // Una rayita cada diez. Si son muchísimos segundos, cada minuto.
  const paso = ((cabe > 400 ? 60 : 10) / cabe) * LARGO;
  return `M2 ${y}H${fin.toFixed(1)}${Array.from({ length: Math.max(0, Math.floor((fin - 2) / paso)) + 1 }, (_, i) => `M${(2 + i * paso).toFixed(1)} ${y}v${-alto * 0.45}`).join('')}M${fin.toFixed(1)} ${y}v${-alto}`;
}
