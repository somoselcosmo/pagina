import { useState } from 'react';
import { descargar } from '../../base/archivos';
import { mesEnFrase } from '../../base/fechas';
import { enLista } from '../../base/formato';
import { useAviso } from '../../piezas/avisos';
import BorrarDatos from '../../piezas/BorrarDatos';
import Icono from '../../piezas/Icono';
import Seccion from '../../piezas/Seccion';
import Segmento from '../../piezas/Segmento';
import { Ficha, FichaCategoria } from './categorias';
import { useFinanzas } from './contexto';
import { csvMovimientos } from './excel';
import { BotonNuevo, Fila } from './piezas/partes';
import type { TipoMovimiento } from './tipos';

const TIPOS = [
  { valor: 'gasto', texto: 'De gasto' },
  { valor: 'ingreso', texto: 'De ingreso' },
] as const;

export default function Opciones({ alTraer }: { alTraer: () => void }) {
  const { datos, hoy, mes, abrir } = useFinanzas();
  const [tipo, setTipo] = useState<TipoMovimiento>('gasto');
  const [borrando, setBorrando] = useState(false);
  const avisar = useAviso();

  const bajarTabla = (deMes = '') => {
    const nombre = `movimientos-${deMes || hoy}.csv`;
    descargar(nombre, csvMovimientos(datos, deMes), 'text/csv;charset=utf-8');
    avisar({ texto: `Tabla guardada en Descargas: ${nombre}` });
  };
  const hayDe = (deMes: string) => [...datos.movimientos, ...datos.traslados].some((r) => r.fecha.startsWith(deMes));

  return (
    <>
      <Seccion titulo="Cuentas">
        <ul className="filas">
          <li>
            <Fila
              ficha={<Ficha nombre="" icono="banco" color="azul" />}
              titulo={datos.cuentas.length > 1 ? enLista(datos.cuentas.map((c) => c.nombre)) : 'Toda tu plata está junta'}
              nota={datos.cuentas.length > 1 ? 'Ver, cambiar o agregar cuentas' : 'Sepárala en efectivo, Nequi, el banco o una tarjeta'}
              flecha
              alTocar={() => abrir({ que: 'cuentas' })}
            />
          </li>
        </ul>
      </Seccion>

      <Seccion titulo="Categorías">
        <Segmento etiqueta="Tipo de categoría" opciones={TIPOS} valor={tipo} alCambiar={setTipo} />
        <p className="ayuda">Toca una para cambiarle el nombre, el dibujo o el color, o para quitarla.</p>
        <div className="opciones aparece" key={tipo}>
          {datos.categorias[tipo].map((c) => (
            <button type="button" key={c} className="opcion con-ficha" onClick={() => abrir({ que: 'editar-categoria', tipo, nombre: c })}>
              <FichaCategoria tipo={tipo} nombre={c} tamano={17} />
              {c}
            </button>
          ))}
          <button type="button" className="opcion opcion-nueva" onClick={() => abrir({ que: 'editar-categoria', tipo })}>
            <Icono nombre="mas" tamano={18} />
            Nueva categoría
          </button>
        </div>
      </Seccion>

      <Seccion titulo="Tabla para Excel">
        <p>Tus movimientos en un archivo que se abre en Excel o en Hojas de cálculo.</p>
        <BotonNuevo icono="tabla" alTocar={() => bajarTabla()} disabled={!hayDe('')}>
          Descargar tabla
        </BotonNuevo>
        <BotonNuevo icono="calendario" alTocar={() => bajarTabla(mes)} disabled={!hayDe(mes)}>
          Solo lo de {mesEnFrase(mes, hoy)}
        </BotonNuevo>
      </Seccion>

      <Seccion titulo="Tus datos">
        <BotonNuevo icono="traer" alTocar={alTraer}>
          Traer datos de Mis Finanzas
        </BotonNuevo>
        <BotonNuevo icono="basura" peligro alTocar={() => setBorrando(true)}>
          Borrar los datos de Finanzas
        </BotonNuevo>
      </Seccion>
      {borrando && <BorrarDatos de="finanzas" alCerrar={() => setBorrando(false)} />}
    </>
  );
}
