import { useState } from 'react';
import Icono, { type NombreIcono } from '../avocado/componentes/Icono';
import type { Pestana } from '../avocado/componentes/BarraNavegacion';
import { Trazo } from './Dibujos';
import { useLugar } from './lugar';

export type { Pestana };

/*
 * La barra de abajo de Avocado, con un botón más: «Cocina». Es lo único que se le agrega (copiar-avocado.mjs). Los
 * otros tres, con sus nombres y sus íconos, son los suyos.
 */
const PESTANAS: readonly (readonly [Pestana | 'cocina', string, NombreIcono?])[] = [
  ['hoy', 'Hoy', 'aguacate'],
  ['cocina', 'Cocina'],
  ['progreso', 'Progreso', 'progreso'],
  ['ajustes', 'Ajustes', 'ajustes'],
];

/** Si ya entró a la Cocina en este celular: mientras no, un punto dice que es nueva. */
const YA = 'alimentacion.cocina';
const yaEntro = () => window.localStorage.getItem(YA) !== null;

export default function BarraNavegacion({ actual, alCambiar }: { actual: Pestana; alCambiar: (p: Pestana) => void }) {
  const { abierta, abrir, cerrar } = useLugar();
  const [nueva, setNueva] = useState(() => !yaEntro());
  const ir = (id: Pestana | 'cocina') => {
    if (id !== 'cocina') {
      cerrar();
      return alCambiar(id);
    }
    window.localStorage.setItem(YA, 'si');
    setNueva(false);
    // Va encima de Hoy: así «atrás» vuelve ahí.
    alCambiar('hoy');
    abrir();
  };
  return (
    <nav className="navegacion" aria-label="Secciones">
      {PESTANAS.map(([id, texto, icono]) => {
        const activa = id === (abierta ? 'cocina' : actual);
        return (
          <button key={id} className={`pestana ${activa ? 'activa' : ''}`} onClick={() => ir(id)} aria-current={activa ? 'page' : undefined}>
            <span className={`pestana-icono${id === 'cocina' && nueva ? ' co-nueva' : ''}`}>{icono ? <Icono nombre={icono} /> : <Trazo nombre="olla" />}</span>
            {texto}
          </button>
        );
      })}
    </nav>
  );
}
