import { useRef, type CSSProperties } from 'react';
import AvisoVersion from './AvisoVersion';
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
  // La raya cuenta también el botón del medio. Si no se está en ninguna, se borra donde iba.
  const donde = botones.findIndex((b) => b.id === actual);
  const raya = useRef(0);
  if (donde >= 0) raya.current = donde + (central && donde >= mitad ? 1 : 0);
  const boton = (b: Boton<T>) => (
    <button type="button" key={b.id} aria-current={b.id === actual ? 'page' : undefined} onClick={() => alIr(b.id)}>
      <Icono nombre={b.icono} />
      <span>{b.texto}</span>
    </button>
  );
  return (
    <>
      <AvisoVersion />
      <nav className="barra-abajo" aria-label={etiqueta}>
        <i
          className={`barra-raya${donde < 0 ? ' sin-nada' : ''}`}
          aria-hidden="true"
          style={{ '--de': botones.length + (central ? 1 : 0), '--cual': raya.current } as CSSProperties}
        />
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
    </>
  );
}
