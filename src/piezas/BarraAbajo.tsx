import Icono, { type NombreIcono } from './Icono';

interface Boton<T extends string> {
  id: T;
  texto: string;
  icono: NombreIcono;
}

interface Props<T extends string> {
  etiqueta: string;
  botones: readonly Boton<T>[];
  actual: T | null;
  alIr: (id: T) => void;
  /** El botón del medio, el que más se usa */
  central?: { texto: string; icono: NombreIcono; accion: () => void };
}

/** Las secciones, al alcance del pulgar. */
export default function BarraAbajo<T extends string>({ etiqueta, botones, actual, alIr, central }: Props<T>) {
  const mitad = Math.ceil(botones.length / 2);
  const boton = (b: Boton<T>) => (
    <button type="button" key={b.id} aria-current={b.id === actual ? 'page' : undefined} onClick={() => alIr(b.id)}>
      <Icono nombre={b.icono} />
      <span>{b.texto}</span>
    </button>
  );
  return (
    <nav className="barra-abajo" aria-label={etiqueta}>
      {central ? (
        <>
          {botones.slice(0, mitad).map(boton)}
          <button type="button" className="barra-central" onClick={central.accion}>
            <i>
              <Icono nombre={central.icono} tamano={26} grosor={2.6} />
            </i>
            <span>{central.texto}</span>
          </button>
          {botones.slice(mitad).map(boton)}
        </>
      ) : (
        botones.map(boton)
      )}
    </nav>
  );
}
