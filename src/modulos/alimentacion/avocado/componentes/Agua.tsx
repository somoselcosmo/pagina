import { litros, MAXIMO_DIA_ML, VASO_ML } from '../lib/agua';
import { decimal } from '../lib/formato';
import Icono from './Icono';
import { vibrar } from './aviso';

interface Props {
  /** Agua anotada en el día, en ml */
  ml: number;
  metaMl: number;
  alCambiar: (ml: number) => void;
}

/** Tarjeta «Agua» de Hoy: un toque en «+» anota un vaso de 250 ml. */
export default function TarjetaAgua({ ml, metaMl, alCambiar }: Props) {
  const vasos = ml / VASO_ML;
  const metaVasos = Math.round(metaMl / VASO_ML);
  const cumplida = ml >= metaMl;
  const cuenta = `${decimal(vasos, 1)} de ${metaVasos} vasos`;

  return (
    <section className={`comida agua ${cumplida ? 'cumplida' : ''}`} aria-label="Agua">
      <header className="comida-cabeza">
        <span className="comida-icono agua-icono">
          <Icono nombre={cumplida ? 'check' : 'gota'} />
        </span>
        <div className="comida-titulo">
          <h2>Agua</h2>
          {/* Cada trozo de texto baja de renglón entero, nunca a la mitad. */}
          <p aria-live="polite">
            {cumplida && <strong>¡Meta cumplida!</strong>} <span>{cuenta}</span>{' '}
            {!cumplida && <span>({litros(ml)} de {litros(metaMl)} L)</span>}
          </p>
        </div>
        <button
          className="boton-menos"
          disabled={ml <= 0}
          onClick={() => alCambiar(Math.max(0, ml - VASO_ML))}
          aria-label="Quitar un vaso de agua"
        >
          <Icono nombre="menos" />
        </button>
        <button
          className="boton-mas"
          disabled={ml + VASO_ML > MAXIMO_DIA_ML}
          onClick={() => {
            alCambiar(ml + VASO_ML);
            vibrar();
          }}
          aria-label="Agregar un vaso de agua de 250 ml"
        >
          <Icono nombre="mas" />
        </button>
      </header>
      {/* Un trozo por vaso de la meta; se llenan a medida que tomas agua. */}
      <div className="vasos" role="img" aria-label={cuenta}>
        {Array.from({ length: metaVasos }, (_, i) => (
          <span key={i} className={i < vasos ? 'lleno' : undefined} />
        ))}
      </div>
    </section>
  );
}
