import { hoyISO } from '../lib/fechas';
import { racha, tomado } from '../lib/suplementos';
import type { Suplemento, Tomas } from '../lib/tipos';
import Icono from './Icono';
import { vibrar } from './aviso';

interface Props {
  suplementos: Suplemento[];
  tomas: Tomas;
  /** El día que se ve en Hoy */
  fecha: string;
  alAlternar: (id: string) => void;
}

/** Tarjeta «Suplementos» de Hoy: un toque marca lo que ya tomaste, con los días seguidos que llevas. */
export default function TarjetaSuplementos({ suplementos, tomas, fecha, alAlternar }: Props) {
  const hoy = hoyISO();
  const tomados = suplementos.filter((s) => tomado(tomas, fecha, s.id)).length;
  const listo = tomados === suplementos.length;

  return (
    <section className={`comida suplementos ${listo ? 'cumplida' : ''}`} aria-labelledby="titulo-suplementos">
      <header className="comida-cabeza">
        <span className="comida-icono suplemento-icono">
          <Icono nombre={listo ? 'check' : 'pastilla'} />
        </span>
        <div className="comida-titulo">
          <h2 id="titulo-suplementos">Suplementos</h2>
          <p aria-live="polite">
            {listo ? <strong>{fecha === hoy ? '¡Listo por hoy!' : '¡Todo tomado!'}</strong> : `Tomados: ${tomados} de ${suplementos.length}`}
          </p>
        </div>
      </header>
      <ul className="suplementos-lista">
        {suplementos.map((s) => {
          const marcado = tomado(tomas, fecha, s.id);
          const dias = racha(tomas, s.id, hoy);
          return (
            <li key={s.id}>
              <label className={`suplemento ${marcado ? 'tomado' : ''}`}>
                <input
                  type="checkbox"
                  className="oculto"
                  checked={marcado}
                  onChange={() => {
                    alAlternar(s.id);
                    if (!marcado) vibrar();
                  }}
                />
                <span className="suplemento-marca" aria-hidden="true">
                  <Icono nombre="check" tamano={18} grosor={3} />
                </span>
                <span className="suplemento-texto">
                  <strong>{s.nombre}</strong>
                  {s.cantidad && <small>{s.cantidad}</small>}
                </span>
                {dias > 0 && (
                  <span className="suplemento-racha">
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
