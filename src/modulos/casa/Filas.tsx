import { useCasa } from './contexto';
import { Suelta } from './Cosas';
import { polvoDe } from './cuentas';
import { cadaCuanto, cuando } from './textos';
import type { Tarea } from './tipos';

/** Un renglón por cada cosa que hay que hacer, con su fecha. */
export default function Filas({ tareas, alTocar }: { tareas: readonly Tarea[]; alTocar: (t: Tarea) => void }) {
  const { hoy } = useCasa();
  return (
    <ul className="filas">
      {tareas.map((t) => (
        <li key={t.id}>
          <button type="button" className="fila" onClick={() => alTocar(t)}>
            <span className="ficha v-ficha">
              <Suelta id={t.cosa} polvo={polvoDe(t, hoy)} />
            </span>
            <span className="fila-texto">
              <span className="fila-titulo">{t.nombre}</span>
              <span className="fila-nota">
                {cuando(t, hoy)}, {cadaCuanto(t.cada)}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
