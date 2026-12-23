import { useGuardar, vibrar } from '../../piezas/avisos';
import { marcarToma } from './cambios';
import { racha, tomado } from './cuentas';
import { alimentacion } from './datos';
import Icono from './Icono';
import type { DatosAlimentacion } from './tipos';

/** Los suplementos del día: un toque marca lo que ya se tomó, con los días seguidos que lleva. */
export default function Suplementos({ datos, hoy, fecha }: { datos: DatosAlimentacion; hoy: string; fecha: string }) {
  const guardar = useGuardar({ seguidos: true });
  const { suplementos, tomas } = datos;
  if (!suplementos.length) return null;
  const tomados = suplementos.filter((s) => tomado(tomas, fecha, s.id)).length;
  const listo = tomados === suplementos.length;

  return (
    <section className={`av-comida av-suplementos ${listo ? 'av-cumplida' : ''}`} aria-labelledby="titulo-suplementos">
      <header className="av-comida-cabeza">
        <span className="av-comida-icono av-suplemento-icono">
          <Icono nombre={listo ? 'check' : 'pastilla'} />
        </span>
        <div className="av-comida-titulo">
          <h2 id="titulo-suplementos">Suplementos</h2>
          <p aria-live="polite">
            {listo ? <strong>{fecha === hoy ? '¡Listo por hoy!' : '¡Todo tomado!'}</strong> : `Tomados: ${tomados} de ${suplementos.length}`}
          </p>
        </div>
      </header>
      <ul className="av-suplementos-lista">
        {suplementos.map((s) => {
          const marcado = tomado(tomas, fecha, s.id);
          const dias = racha((dia) => tomado(tomas, dia, s.id), hoy);
          return (
            <li key={s.id}>
              <label className={`av-suplemento ${marcado ? 'av-tomado' : ''}`}>
                <input
                  type="checkbox"
                  className="oculto"
                  checked={marcado}
                  onChange={async () => {
                    if ((await guardar(() => alimentacion.cambiar((d) => marcarToma(d, fecha, s.id, !marcado)))) && !marcado) vibrar();
                  }}
                />
                <span className="av-suplemento-marca" aria-hidden="true">
                  <Icono nombre="check" tamano={18} grosor={3} />
                </span>
                <span className="av-suplemento-texto">
                  <strong>{s.nombre}</strong>
                  {s.cantidad && <small>{s.cantidad}</small>}
                </span>
                {dias > 0 && (
                  <span className="av-suplemento-racha">
                    <Icono nombre="racha" tamano={16} />
                    {dias} {dias === 1 ? 'día' : 'días'}
                    <span className="oculto"> {dias === 1 ? 'seguido' : 'seguidos'}</span>
                  </span>
                )}
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
