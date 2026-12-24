import { tablaExcel } from '../../base/tablas';
import { cuentaDe, delMes, esTraslado, ordenar, type Renglon } from './cuentas';
import { FUERA, type DatosFinanzas } from './tipos';

/** Los movimientos en una tabla, todos o los de un mes. La columna de la cuenta solo va si hay más de una. */
export function csvMovimientos(d: DatosFinanzas, mes = ''): string {
  const conCuentas = d.cuentas.length > 1;
  const nombre = (id: string) => d.cuentas.find((c) => c.id === id)?.nombre ?? '';
  const l: Renglon[] = [...delMes(d, mes), ...d.traslados.filter((t) => t.fecha.startsWith(mes))];
  return tablaExcel([
    ['Fecha', 'Tipo', 'Categoría', 'Monto', 'Nota', ...(conCuentas ? ['Cuenta'] : [])],
    ...ordenar(l).map((r) => {
      if (!esTraslado(r)) return [r.fecha, r.tipo === 'gasto' ? 'Gasto' : 'Ingreso', r.categoria, r.monto, r.nota, ...(conCuentas ? [nombre(cuentaDe(r))] : [])];
      const ajuste = r.de === FUERA || r.a === FUERA;
      const lugar = ajuste ? nombre(r.de || r.a) : `De ${nombre(r.de)} a ${nombre(r.a)}`;
      return [r.fecha, ajuste ? 'Ajuste de saldo' : 'Traslado', '', r.a === FUERA ? -r.monto : r.monto, r.nota, ...(conCuentas ? [lugar] : [])];
    }),
  ]);
}
