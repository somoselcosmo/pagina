import { mesDe, sumarDias } from '../../base/fechas';
import type { Comparte } from '../asuntos';
import { cuentaDe, presupuestosDelMes } from './cuentas';
import { pendientes } from './fijos';
import type { DatosFinanzas } from './tipos';

/** Hasta dónde se busca el próximo pago: alcanza para los que van una vez al año. */
const DIAS = 400;

/** Lo que Finanzas les deja ver a los demás módulos. Sale de sus mismas cuentas: en todas partes da lo mismo. */
export const comparte: Comparte<DatosFinanzas> = {
  movimientos: (d) =>
    d.movimientos.map((m) => {
      const { id, fecha, tipo, monto, categoria, nota } = m;
      return { id, fecha, tipo, monto, categoria, nota, cuenta: d.cuentas.length ? cuentaDe(m) : '' };
    }),
  limites: (d, hoy) =>
    presupuestosDelMes(d, mesDe(hoy)).conLimite.map(({ categoria, limite, gastado, queda }) => ({ id: categoria, categoria, limite, gastado, queda })),
  pagos: (d, hoy) =>
    pendientes(d, hoy, sumarDias(hoy, DIAS)).map(({ clave, fecha, nombre, tipo, monto }) => ({ id: clave, fecha, nombre, tipo, monto })),
  cuentas: (d) => d.cuentas.map(({ id, nombre, clase }) => ({ id, nombre, clase })),
};
