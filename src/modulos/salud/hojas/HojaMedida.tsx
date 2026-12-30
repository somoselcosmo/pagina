import type { CSSProperties } from 'react';
import { MESES } from '../../../base/fechas';
import Hoja from '../../../piezas/Hoja';
import { useSalud } from '../contexto';
import { cifra, diaCorto } from '../cuentas';
import { Fuente } from '../piezas';
import { MEDIDA } from '../textos';
import type { Id } from '../tipos';
import { LARGO, largoDe, loQueCabe, trazo } from '../trazos';

/** Cuántas se muestran: así cada una se ve entera. */
const CUANTAS = 6;
/** Del pulso hay tres mañanas cada vez. */
const MANANAS = 9;
const mes = (f: string) => MESES[Number(f.slice(5, 7)) - 1];

/** Una medida, mes por mes, y cómo se toma. Al tocar un mes se corrige. */
export default function HojaMedida({ id, alCerrar }: { id: Id; alCerrar: () => void }) {
  const { datos, abrir, tapar } = useSalud();
  const m = MEDIDA[id];
  const suyas = datos.tomas.flatMap((t) => (t[id] ? [{ fecha: t.fecha, n: t[id] }] : [])).slice(id === 'pulso' ? -MANANAS : -CUANTAS);
  const cabe = loQueCabe(id, suyas.map((t) => t.n));
  const mas = Math.max(...suyas.map((t) => largoDe(id, t.n)));
  // Si en un mes hay dos, se dice el día.
  const repetidos = new Set(suyas.map((t) => t.fecha.slice(0, 7))).size < suyas.length;
  return (
    <Hoja
      titulo={m.titulo}
      subtitulo={m.enQue}
      clase="modulo-salud sa-letra"
      alCerrar={alCerrar}
      pie={
        <button type="button" className="boton" onClick={() => tapar({ que: 'medicion', ids: [id] })}>
          Medirlo ahora
        </button>
      }
    >
      {suyas.length > 0 && (
        <ul className="sa-meses">
          {suyas.map((t, i) => {
            const esta = i === suyas.length - 1;
            return (
              <li key={t.fecha} style={{ '--i': i } as CSSProperties}>
                <button type="button" className={esta ? 'esta' : undefined} onClick={() => abrir({ que: 'corregir', id, fecha: t.fecha })}>
                  <span>{repetidos ? diaCorto(t.fecha) : mes(t.fecha)}</span>
                  <svg viewBox={`0 0 ${LARGO + 4} 22`} className={`sa-trazos ${id}`} aria-hidden="true">
                    <path className={esta ? 'hoy' : 'antes'} d={trazo(id, t.n, 19, esta ? 16 : 11, cabe)} style={{ '--d': largoDe(id, t.n) / mas } as CSSProperties} />
                  </svg>
                  <b>{cifra(t.n)}</b>
                  <span className="oculto">. Corregir</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <h3>Qué muestra</h3>
      <p>{m.muestra}</p>
      <h3>Cómo se mide</h3>
      <p>{m.como.join(' ')}</p>
      <Fuente de={m.fuente} />
    </Hoja>
  );
}
