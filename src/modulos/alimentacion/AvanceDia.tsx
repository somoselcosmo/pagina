import { useEffect, useState, type CSSProperties } from 'react';
import { BALDOSAS, baldosasPuestas } from './cuentas';

/** Las que ya se habían visto puestas: al volver de anotar, solo se ponen las nuevas. */
let vistas = { fecha: '', puestas: 0 };

/**
 * La fila de baldosas del módulo, que se va poniendo a medida que se llega a la meta del
 * día. Las cifras están al lado: un lector de pantalla se la salta.
 */
export default function AvanceDia({ fecha, kcal, meta }: { fecha: string; kcal: number; meta: number | null }) {
  const van = baldosasPuestas(kcal, meta);
  const [fila, setFila] = useState({ puestas: vistas.fecha === fecha ? vistas.puestas : van, pasos: 1 });
  useEffect(() => {
    vistas = { fecha, puestas: van };
    // Un momento después, para que se alcance a ver cómo se ponen.
    const t = window.setTimeout(() => setFila((f) => (f.puestas === van ? f : { puestas: van, pasos: Math.abs(van - f.puestas) })), 150);
    return () => window.clearTimeout(t);
  }, [fecha, van]);
  return (
    <div
      className="cenefa avance-dia"
      aria-hidden="true"
      style={{ '--faltan': (BALDOSAS - fila.puestas) / BALDOSAS, '--pasos': fila.pasos } as CSSProperties}
    />
  );
}
