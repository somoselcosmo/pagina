import { vibrar } from '../../piezas/avisos';
import Icono from '../../piezas/Icono';
import { agregar, sacar } from './cambios';
import { useMercado } from './contexto';
import Dibujo from './Dibujo';
import type { Entendido } from './entender';
import { pasilloDe } from './pasillos';
import { raiz } from '../../base/raiz';
import type { Sugerida } from './sugerencias';

/** Cosas que se ponen en la lista con un toque, y se quitan con otro. Se quedan en su sitio: así se pueden tocar varias seguidas. */
export default function Pastillas({ cosas, deADos = false }: { cosas: readonly (Entendido | Sugerida)[]; deADos?: boolean }) {
  const { datos, cambiar } = useMercado();
  const enLista = new Map(datos.cosas.filter((c) => c.lista).map((c) => [raiz(c.nombre), c]));
  return (
    <div className={`opciones${deADos ? ' de-a-dos' : ''}`}>
      {cosas.map((s) => {
        const esta = enLista.get(raiz(s.nombre));
        return (
          <button
            type="button"
            key={s.nombre}
            className="opcion con-ficha"
            aria-pressed={!!esta}
            onClick={() => {
              cambiar((d) => (esta ? sacar(d, esta.id) : agregar(d, [s])));
              if (!esta) vibrar();
            }}
          >
            <span className="ficha" data-color={pasilloDe(s.pasillo).color}>
              {esta ? <Icono nombre="listo" tamano={18} grosor={3} /> : <Dibujo cosa={s} />}
            </span>
            <span>
              {s.nombre}
              {'porque' in s && s.porque && <small>{s.porque}</small>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
