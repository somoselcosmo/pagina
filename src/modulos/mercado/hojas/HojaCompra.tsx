import { nombreDia } from '../../../base/fechas';
import { cuantos, dinero } from '../../../base/formato';
import Cifra from '../../../piezas/Cifra';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { DibujoPasillo } from '../../dibujos/Bolsa';
import { quitarCompra, repetir } from '../cambios';
import { useSigueAnotado } from '../conFinanzas';
import { useMercado } from '../contexto';
import { porPasillo, precioDe } from '../cuentas';
import { cuanto } from '../pasillos';
import type { Compra } from '../tipos';

export default function HojaCompra({ compra: c, alCerrar }: { compra: Compra; alCerrar: () => void }) {
  const { cambiar, ir } = useMercado();
  const anotada = useSigueAnotado(c.gasto);
  const otraVez = async () => {
    if (await cambiar((d) => repetir(d, c), 'Quedó todo en la lista')) {
      alCerrar();
      ir('lista');
    }
  };
  // El gasto es de Finanzas: aquí no se borra, y hay que decirlo.
  const eliminar = () => cambiar((d) => quitarCompra(d, c.id), anotada ? 'Compra eliminada. El gasto sigue en Finanzas' : 'Compra eliminada');
  return (
    <Hoja
      titulo={c.lugar}
      subtitulo={`${nombreDia(c.fecha)}. ${cuantos(c.cosas.length, 'cosa', 'cosas')}`}
      clase="modulo-mercado hoja-compra"
      alCerrar={alCerrar}
      pie={
        <div className="pie-fila">
          <button type="button" className="boton boton-suave boton-solo-icono" onClick={eliminar} aria-label="Eliminar esta compra">
            <Icono nombre="basura" />
          </button>
          <button type="button" className="boton" onClick={otraVez}>
            Poner todo en la lista
          </button>
        </div>
      }
    >
      <Cifra valor={c.total} escribir={dinero} tope="2.25rem" />
      {anotada && (
        <p className="estado estado-bien">
          <Icono nombre="listo" tamano={16} grosor={2.8} />
          <span>Anotado en Finanzas</span>
        </p>
      )}
      {porPasillo(c.cosas).map((p) => (
        <section key={p.id} data-color={p.color} className="compra-pasillo">
          <h3>
            <span className="ficha">
              <DibujoPasillo de={p.id} />
            </span>
            {p.nombre}
          </h3>
          <ul>
            {p.cosas.map((x, i) => (
              <li key={i}>
                <span>
                  {x.nombre}
                  {(x.cantidad > 1 || (x.cantidad > 0 && x.unidad)) && <small> {cuanto(x.cantidad, x.unidad)}</small>}
                </span>
                {x.precio > 0 && <b>{dinero(precioDe(x))}</b>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Hoja>
  );
}
