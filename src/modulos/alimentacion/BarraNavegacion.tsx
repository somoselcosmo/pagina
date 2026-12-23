import AvisoVersion from '../../piezas/AvisoVersion';
import Icono, { type NombreIcono } from './Icono';

export type Pestana = 'diario' | 'progreso' | 'opciones';

const PESTANAS: { id: Pestana; texto: string; icono: NombreIcono }[] = [
  { id: 'diario', texto: 'Hoy', icono: 'aguacate' },
  { id: 'progreso', texto: 'Progreso', icono: 'progreso' },
  { id: 'opciones', texto: 'Ajustes', icono: 'ajustes' },
];

interface Props {
  actual: Pestana;
  alCambiar: (p: Pestana) => void;
  /** Hay algo encima: no se puede tocar */
  tapada: boolean;
}

export default function BarraNavegacion({ actual, alCambiar, tapada }: Props) {
  return (
    <>
      <AvisoVersion tapado={tapada} />
      <nav className="av-navegacion" aria-label="Secciones de Alimentación" inert={tapada}>
        {PESTANAS.map((p) => (
          <button
            type="button"
            key={p.id}
            className={`av-pestana ${actual === p.id ? 'av-activa' : ''}`}
            onClick={() => alCambiar(p.id)}
            aria-current={actual === p.id ? 'page' : undefined}
          >
            <span className="av-pestana-icono">
              <Icono nombre={p.icono} />
            </span>
            {p.texto}
          </button>
        ))}
      </nav>
    </>
  );
}
