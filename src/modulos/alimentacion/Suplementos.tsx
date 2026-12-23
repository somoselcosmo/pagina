import { useGuardar, vibrar } from '../../piezas/avisos';
import Icono from '../../piezas/Icono';
import { marcarToma } from './cambios';
import { racha, tomado } from './cuentas';
import { alimentacion } from './datos';
import Tarjeta from './Tarjeta';
import type { DatosAlimentacion } from './tipos';

/** Los suplementos del día: un toque marca lo que ya se tomó, con los días seguidos que lleva. */
export default function Suplementos({ datos, hoy, fecha }: { datos: DatosAlimentacion; hoy: string; fecha: string }) {
  const guardar = useGuardar({ seguidos: true });
  const { suplementos, tomas } = datos;
  if (!suplementos.length) return null;
  const van = suplementos.filter((s) => tomado(tomas, fecha, s.id)).length;
  const todos = van === suplementos.length;
  return (
    <Tarjeta
      id="t-suplementos"
      icono={todos ? 'listo' : 'pastilla'}
      titulo="Suplementos"
      avisa
      detalle={todos ? <strong>{fecha === hoy ? '¡Listo por hoy!' : '¡Todo tomado!'}</strong> : `Tomados: ${van} de ${suplementos.length}`}
    >
      <ul className="marcar">
        {suplementos.map((s) => {
          const si = tomado(tomas, fecha, s.id);
          const seguidos = racha((dia) => tomado(tomas, dia, s.id), hoy);
          return (
            <li key={s.id}>
              <label>
                <input
                  type="checkbox"
                  checked={si}
                  onChange={async () => {
                    if ((await guardar(() => alimentacion.cambiar((d) => marcarToma(d, fecha, s.id, !si)))) && !si) vibrar();
                  }}
                />
                <span className="marcar-texto">
                  <strong>{s.nombre}</strong>
                  {s.cantidad && <small>{s.cantidad}</small>}
                </span>
                {seguidos > 0 && (
                  <span className="racha">
                    <Icono nombre="llama" tamano={16} />
                    {seguidos} {seguidos === 1 ? 'día' : 'días'} <span className="oculto">{seguidos === 1 ? 'seguido' : 'seguidos'}</span>
                  </span>
                )}
              </label>
            </li>
          );
        })}
      </ul>
    </Tarjeta>
  );
}
