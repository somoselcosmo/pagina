/**
 * Cuánto va de un total. Siempre va junto a las cifras, así que un lector de pantalla se la
 * salta. El color sale de la clase `tono-…`; sin ella es azul.
 */
export default function Medidor({ parte, tono = '' }: { parte: number; tono?: string }) {
  const lleno = Math.min(1, Math.max(0, parte));
  return (
    <span className={`medidor${tono && ` tono-${tono}`}`} aria-hidden="true">
      {lleno > 0 && <span style={{ width: `${lleno * 100}%` }} />}
    </span>
  );
}
