import { cuantos } from '../../base/formato';
import { useGuardar, vibrar } from '../../piezas/avisos';
import { marcarToma } from './cambios';
import { racha, tomado } from './cuentas';
import { alimentacion } from './datos';
import type { DatosAlimentacion } from './tipos';

/** Los suplementos del día: un toque marca lo que ya se tomó. */
export default function Suplementos({ datos, hoy, fecha }: { datos: DatosAlimentacion; hoy: string; fecha: string }) {
  const guardar = useGuardar({ seguidos: true });
  const { suplementos, tomas } = datos;
  if (!suplementos.length) return null;
  const van = suplementos.filter((s) => tomado(tomas, fecha, s.id)).length;
  return (
    <section className="panel" aria-labelledby="t-suplementos">
      <div className="cabeza-fila">
        <div>
          <h2 id="t-suplementos">Suplementos</h2>
          <p aria-live="polite">{van === suplementos.length ? <strong className="cumplida">Todos tomados</strong> : `Tomados: ${van} de ${suplementos.length}`}</p>
        </div>
      </div>
      <ul className="filas">
        {suplementos.map((s) => {
          const si = tomado(tomas, fecha, s.id);
          const seguidos = racha((dia) => tomado(tomas, dia, s.id), hoy);
          return (
            <li key={s.id}>
              <label className="fila fila-marcar">
                <input
                  type="checkbox"
                  checked={si}
                  onChange={async () => {
                    if ((await guardar(() => alimentacion.cambiar((d) => marcarToma(d, fecha, s.id, !si)))) && !si) vibrar();
                  }}
                />
                <span className="fila-texto">
                  <span className="fila-titulo">{s.nombre}</span>
                  {s.cantidad && <span className="fila-nota">{s.cantidad}</span>}
                </span>
                {seguidos > 1 && <span className="fila-nota">{cuantos(seguidos, 'día seguido', 'días seguidos')}</span>}
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
