import { useState } from 'react';
import { descargar } from '../../base/archivos';
import Icono from '../../piezas/Icono';
import Segmento from '../../piezas/Segmento';
import { useAviso, useGuardar } from '../../piezas/avisos';
import { ponerCategoria, ponerLimite, quitarCategoria } from './cambios';
import { finanzas } from './datos';
import { csvMovimientos } from './excel';
import HojaBorrar from './HojaBorrar';
import type { Abrir } from './hojas';
import IconoCategoria from './iconoCategoria';
import type { DatosFinanzas, TipoMovimiento } from './tipos';

const TIPOS = [
  { valor: 'gasto', texto: 'De gasto' },
  { valor: 'ingreso', texto: 'De ingreso' },
] as const;

export default function Opciones({ datos, hoy, abrir, alTraer }: { datos: DatosFinanzas; hoy: string; abrir: Abrir; alTraer: () => void }) {
  const [tipo, setTipo] = useState<TipoMovimiento>('gasto');
  const [borrando, setBorrando] = useState(false);
  const guardar = useGuardar();
  const avisar = useAviso();
  const lista = datos.categorias[tipo];

  const quitar = (nombre: string) => {
    if (lista.length <= 1) {
      avisar({ texto: 'Tiene que quedar al menos una categoría' });
      return;
    }
    const lugar = lista.indexOf(nombre);
    const limite = Object.hasOwn(datos.presupuestos, nombre) ? datos.presupuestos[nombre] : 0;
    guardar(() => finanzas.cambiar((d) => quitarCategoria(d, tipo, nombre)), {
      texto: `Quitaste ${nombre}. Sus movimientos siguen ahí`,
      deshacer: () =>
        finanzas.cambiar((d) => {
          const con = ponerCategoria(d, tipo, nombre, lugar);
          return tipo === 'gasto' && limite > 0 ? ponerLimite(con, nombre, limite) : con;
        }),
    });
  };

  const bajarTabla = () => {
    const nombre = `movimientos-${hoy}.csv`;
    descargar(nombre, csvMovimientos(datos.movimientos), 'text/csv;charset=utf-8');
    avisar({ texto: `Tabla guardada en Descargas: ${nombre}` });
  };

  return (
    <>
      <section className="panel">
        <h2>Categorías</h2>
        <Segmento etiqueta="Tipo de categoría" opciones={TIPOS} valor={tipo} alCambiar={setTipo} />
        <ul className="categorias">
          {lista.map((c) => (
            <li key={c}>
              <span className="ficha-icono">
                <IconoCategoria nombre={c} />
              </span>
              <span className="fila-titulo">{c}</span>
              <button type="button" className="boton-icono" onClick={() => quitar(c)} aria-label={`Quitar ${c}`}>
                <Icono nombre="cerrar" tamano={20} />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="boton boton-suave boton-con-icono" onClick={() => abrir({ que: 'categoria', tipo })}>
          <Icono nombre="mas" tamano={20} /> Nueva categoría
        </button>
        <p className="ayuda">Al quitar una categoría, los movimientos que ya la usan se quedan como están.</p>
      </section>

      <section className="panel">
        <h2>Tabla para Excel</h2>
        <p>Todos tus movimientos en un archivo que se abre en Excel o en Hojas de cálculo.</p>
        <button type="button" className="boton boton-suave boton-con-icono" onClick={bajarTabla} disabled={datos.movimientos.length === 0}>
          <Icono nombre="tabla" tamano={20} /> Descargar tabla
        </button>
      </section>

      <section className="panel">
        <h2>Datos</h2>
        <button type="button" className="boton boton-suave boton-con-icono" onClick={alTraer}>
          <Icono nombre="traer" tamano={20} /> Traer datos de Mis Finanzas
        </button>
        <button type="button" className="boton boton-suave boton-con-icono texto-peligro" onClick={() => setBorrando(true)}>
          <Icono nombre="basura" tamano={20} /> Borrar los datos de Finanzas
        </button>
      </section>
      {borrando && <HojaBorrar alCerrar={() => setBorrando(false)} />}
    </>
  );
}
