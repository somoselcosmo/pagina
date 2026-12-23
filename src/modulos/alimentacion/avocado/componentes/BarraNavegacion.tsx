import Icono, { type NombreIcono } from './Icono';

export type Pestana = 'hoy' | 'progreso' | 'ajustes';

const PESTANAS: { id: Pestana; texto: string; icono: NombreIcono }[] = [
  { id: 'hoy', texto: 'Hoy', icono: 'aguacate' },
  { id: 'progreso', texto: 'Progreso', icono: 'progreso' },
  { id: 'ajustes', texto: 'Ajustes', icono: 'ajustes' },
];

export default function BarraNavegacion({ actual, alCambiar }: { actual: Pestana; alCambiar: (p: Pestana) => void }) {
  return (
    <nav className="navegacion" aria-label="Secciones">
      {PESTANAS.map((p) => (
        <button
          key={p.id}
          className={`pestana ${actual === p.id ? 'activa' : ''}`}
          onClick={() => alCambiar(p.id)}
          aria-current={actual === p.id ? 'page' : undefined}
        >
          <span className="pestana-icono">
            <Icono nombre={p.icono} />
          </span>
          {p.texto}
        </button>
      ))}
    </nav>
  );
}
