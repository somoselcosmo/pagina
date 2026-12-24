import { mayuscula } from '../../../base/fechas';
import { aspecto, COLORES, Ficha, ICONOS, type Color } from '../categorias';
import { useFinanzas } from '../contexto';
import { COLOR_CUENTA, DIBUJO_CUENTA } from '../frases';
import type { Apariencia } from '../tipos';
import Dibujo from './Dibujo';

/** De qué cuenta sale, o a cuál llega. */
export function EscogerCuenta({ etiqueta, valor, alCambiar }: { etiqueta: string; valor: string; alCambiar: (cuenta: string) => void }) {
  const { datos } = useFinanzas();
  return (
    <div className="opciones" role="group" aria-label={etiqueta}>
      {datos.cuentas.map((c) => (
        <button type="button" key={c.id} className="opcion con-ficha" aria-pressed={c.id === valor} onClick={() => alCambiar(c.id)}>
          <Ficha nombre={c.nombre} icono={DIBUJO_CUENTA[c.clase]} color={COLOR_CUENTA[c.clase]} tamano={17} />
          {c.nombre}
        </button>
      ))}
    </div>
  );
}

const NOMBRES: Partial<Record<Color, string>> = { cafe: 'Café' };

/** El dibujo y el color de una categoría o de una meta. Sin escogerlos, salen de su nombre. */
export function EscogerAspecto({ nombre, valor, alCambiar }: { nombre: string; valor: Apariencia; alCambiar: (a: Apariencia) => void }) {
  const visto = aspecto(nombre, valor);
  const suyo = aspecto(nombre);
  return (
    <>
      <div>
        <p className="etiqueta">Color</p>
        <div className="colores" role="group" aria-label="Color">
          {COLORES.map((c) => (
            <button type="button" key={c} data-color={c} aria-label={NOMBRES[c] ?? mayuscula(c)} aria-pressed={c === visto.color} onClick={() => alCambiar({ ...valor, color: c })} />
          ))}
        </div>
      </div>
      <div>
        <p className="etiqueta">Dibujo</p>
        <div className="dibujos" role="group" aria-label="Dibujo" data-color={visto.color}>
          {!suyo.icono && (
            <button type="button" aria-label="La primera letra" aria-pressed={!visto.icono} onClick={() => alCambiar({ ...valor, icono: undefined })}>
              <Ficha nombre={nombre || 'A'} icono="" color={visto.color} />
            </button>
          )}
          {ICONOS.map((x) => (
            <button type="button" key={x} aria-label={mayuscula(x)} aria-pressed={x === visto.icono} onClick={() => alCambiar({ ...valor, icono: x === suyo.icono ? undefined : x })}>
              <span>
                <Dibujo nombre={x} tamano={24} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
