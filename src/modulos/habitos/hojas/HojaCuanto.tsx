import { useState } from 'react';
import Hoja from '../../../piezas/Hoja';
import type { Habito } from '../tipos';

const MINUTOS = [15, 20, 30, 45, 60, 90, 120];

/** Cuánto duró el ejercicio que se acaba de marcar. Con un toque queda en Salud. */
export default function HojaCuanto({ h, alGuardar, alCerrar }: { h: Habito; alGuardar: (min: number) => Promise<void>; alCerrar: () => void }) {
  const [va, setVa] = useState(0);
  return (
    <Hoja titulo="¿Cuánto duraste?" subtitulo={`${h.nombre}. Si fue otra cantidad, la cambias en Salud.`} clase="modulo-habitos" alCerrar={alCerrar}>
      <div className="opciones" role="group" aria-label="Minutos">
        {MINUTOS.map((min) => (
          <button
            type="button"
            key={min}
            className="opcion"
            aria-pressed={va === min}
            onClick={() => {
              setVa(min);
              alGuardar(min);
            }}
          >
            {min} min
          </button>
        ))}
      </div>
    </Hoja>
  );
}
