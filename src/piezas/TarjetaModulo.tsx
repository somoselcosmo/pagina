import type { ReactNode } from 'react';
import { modulo, type IdModulo } from '../modulos/catalogo';
import Icono from './Icono';

interface Props {
  id: IdModulo;
  /** El personaje del módulo, que muestra cómo va lo de hoy */
  dibujo: ReactNode;
  /** Lo que va al lado del dibujo, debajo del nombre */
  frente?: ReactNode;
  children?: ReactNode;
  /** Lo que más se hace, si no es anotar */
  accion?: string;
  /** Lo que se puede hacer aquí mismo, sin entrar. Va en lugar de los botones, por encima de lo que abre la tarjeta */
  abajo?: ReactNode;
  alAbrir: () => void;
  alAnotar: () => void;
}

/** Un módulo en Inicio: cómo va, sin entrar. Se abre tocándola en cualquier parte. */
export default function TarjetaModulo({ id, dibujo, frente, children, accion = 'Anotar', abajo, alAbrir, alAnotar }: Props) {
  const { nombre } = modulo(id);
  return (
    <section className={`tarjeta tarjeta-modulo modulo-${id}`} aria-labelledby={`t-${id}`}>
      <div className="tarjeta-frente">
        <div>
          <h2 id={`t-${id}`}>
            <button type="button" className="tarjeta-abrir" onClick={alAbrir} aria-label={abajo ? `Abrir ${nombre}` : undefined}>
              {nombre}
              <Icono nombre="adelante" tamano={18} grosor={2.6} />
            </button>
          </h2>
          {frente}
        </div>
        <div className="tarjeta-dibujo">{dibujo}</div>
      </div>
      {children}
      {abajo ? (
        <div className="tarjeta-abajo">{abajo}</div>
      ) : (
        <div className="fila-botones">
          <button type="button" className="boton" onClick={alAnotar}>
            {accion}
          </button>
          <button type="button" className="boton boton-suave" onClick={alAbrir} aria-label={`Abrir ${nombre}`}>
            Abrir
          </button>
        </div>
      )}
    </section>
  );
}
