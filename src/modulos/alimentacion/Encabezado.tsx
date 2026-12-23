import Icono from './Icono';

/** El título de cada pestaña, con la flecha para volver a Inicio. */
export default function Encabezado({ titulo, alSalir }: { titulo: string; alSalir: () => void }) {
  return (
    <header className="av-encabezado">
      <button type="button" className="av-boton-icono" onClick={alSalir} aria-label="Volver a Inicio">
        <Icono nombre="atras" />
      </button>
      <h1>{titulo}</h1>
    </header>
  );
}
