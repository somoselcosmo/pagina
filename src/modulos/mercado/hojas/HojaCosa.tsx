import { useRef, useState } from 'react';
import { fechaCercana, mayuscula } from '../../../base/fechas';
import { dinero, limpiar } from '../../../base/formato';
import { CampoLista, CampoTexto, Lista } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { CampoMonto } from '../../../piezas/Monto';
import Pie from '../../../piezas/Pie';
import { cambiarCosa, sacar } from '../cambios';
import { useMercado } from '../contexto';
import { precioDe } from '../cuentas';
import Dibujo from '../Dibujo';
import { cuanto, enOtraUnidad, esMenuda, PASILLOS, pasilloDe, seguida, sinDecir, UNIDADES } from '../pasillos';
import { raiz } from '../../../base/raiz';
import { LARGO, type Cosa, type Unidad } from '../tipos';

const OPCIONES = (Object.entries(UNIDADES) as [Unidad, [string, string]][]).map(([valor, [una]]) => ({ valor, texto: mayuscula(una) || 'Unidad' }));

/** Lo que se dijo de una cosa de la lista: cuánto, a cómo y la nota. */
export default function HojaCosa({ cosa, alCerrar }: { cosa: Cosa; alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useMercado();
  const [c, setC] = useState(cosa);
  const [falla, setFalla] = useState('');
  const campoNombre = useRef<HTMLInputElement>(null);
  const poner = (x: Partial<Cosa>) => setC((y) => ({ ...y, ...x }));
  const menuda = esMenuda(c.unidad);
  // Sin decir cuánto, es una.
  const cantidad = c.cantidad || sinDecir(c.unidad) || 1;
  const [una, varias] = UNIDADES[c.unidad];
  /** Lo que costó las últimas veces, dicho como se mide ahora. */
  const costaba = datos.compras
    .flatMap((x) => x.cosas.filter((y) => raiz(y.nombre) === raiz(cosa.nombre)).map((y) => ({ ...x, precio: enOtraUnidad(y.precio, y.unidad, c.unidad) * (menuda ? cantidad : 1) })))
    .filter((x) => x.precio > 0)
    .toReversed()
    .slice(0, 3);
  /** De libras a kilos el precio se sabe. De libras a bolsas no: hay que escribirlo otra vez. */
  const medirEn = (unidad: Unidad) =>
    poner({ unidad, cantidad: esMenuda(unidad) === menuda ? c.cantidad : esMenuda(unidad) ? 500 : 1, precio: enOtraUnidad(c.precio, c.unidad, unidad) });
  const guardar = async () => {
    const nombre = limpiar(c.nombre) || cosa.nombre;
    if (datos.cosas.some((x) => x.id !== cosa.id && x.lista && raiz(x.nombre) === raiz(nombre))) {
      setFalla(nombre);
      return campoNombre.current?.focus();
    }
    const { pasillo, unidad, precio } = c;
    if (await cambiar((d) => cambiarCosa(d, cosa.id, { nombre, pasillo, cantidad: menuda ? cantidad : c.cantidad, unidad, precio, nota: limpiar(c.nota) }))) alCerrar();
  };
  return (
    <Hoja
      titulo={cosa.nombre}
      clase="modulo-mercado hoja-cosa"
      alCerrar={alCerrar}
      cabeza={
        <div className="cabeza-detalle">
          <span className="ficha" data-color={pasilloDe(c.pasillo).color}>
            <Dibujo cosa={{ nombre: cosa.nombre, pasillo: c.pasillo }} />
          </span>
          <div>
            <h2>{cosa.nombre}</h2>
            <p className="suave">{pasilloDe(c.pasillo).nombre}</p>
          </div>
        </div>
      }
      pie={
        <Pie
          texto="Guardar"
          alGuardar={guardar}
          eliminar={{ etiqueta: 'Quitar de la lista', accion: () => cambiar((d) => sacar(d, cosa.id), `Quitaste ${cosa.nombre} de la lista`) }}
        />
      }
    >
      <div className="cuantas">
        <button type="button" onClick={() => poner({ cantidad: seguida(cantidad, c.unidad, -1) })} aria-label="Menos" disabled={cantidad <= seguida(cantidad, c.unidad, -1)}>
          <Icono nombre="menos" grosor={2.6} />
        </button>
        <p aria-live="polite">
          <strong key={cantidad}>{cuanto(cantidad, '')}</strong>
          <label>
            <span>{(cantidad > 1 ? varias : una) || (cantidad > 1 ? 'unidades' : 'unidad')}</span>
            <Icono nombre="abrir" tamano={16} grosor={2.6} />
            <Lista aria-label="En qué se mide" opciones={OPCIONES} valor={c.unidad} alCambiar={medirEn} />
          </label>
        </p>
        <button type="button" onClick={() => poner({ cantidad: seguida(cantidad, c.unidad, 1) })} aria-label="Más">
          <Icono nombre="mas" grosor={2.6} />
        </button>
      </div>
      {/* Lo que va por gramos se paga todo junto: nadie sabe a cómo es cada gramo. */}
      <CampoMonto
        etiqueta={menuda ? `Cuánto cuestan los ${cuanto(cantidad, c.unidad)}` : `Cuánto cuesta cada ${una || 'una'}`}
        valor={menuda ? precioDe({ cantidad, precio: c.precio }) : c.precio}
        alCambiar={(n) => poner({ precio: menuda ? n / cantidad : n })}
        ayuda={
          <>
            {c.precio > 0 && cantidad !== 1 && !menuda && (
              <span className="da">
                {cuanto(cantidad, c.unidad)}: <b>{dinero(precioDe({ cantidad, precio: c.precio }))}</b>
              </span>
            )}
            {costaba.length > 0 && (
              <span className="costaba">
                {costaba.map((a) => (
                  <span key={a.id}>
                    {fechaCercana(a.fecha, hoy)}, {a.lugar}: <b>{dinero(a.precio)}</b>
                  </span>
                ))}
              </span>
            )}
          </>
        }
      />
      <CampoTexto etiqueta="Nota" valor={c.nota} alCambiar={(nota) => poner({ nota })} maximo={LARGO.nota} ejemplo="Maduros, para hoy" />
      <CampoLista etiqueta="Pasillo" valor={c.pasillo} alCambiar={(pasillo) => poner({ pasillo })} opciones={PASILLOS.map((p) => ({ valor: p.id, texto: p.nombre }))} />
      <CampoTexto
        etiqueta="Nombre"
        valor={c.nombre}
        alCambiar={(nombre) => {
          poner({ nombre });
          setFalla('');
        }}
        maximo={LARGO.nombre}
        campo={campoNombre}
        error={falla && `${falla} ya está en la lista.`}
      />
    </Hoja>
  );
}
