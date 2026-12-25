import { mesDe, sumarDias } from '../../base/fechas';
import type { Comparte } from '../asuntos';
import { cuentaDe, presupuestosDelMes } from './cuentas';
import { nombreFijo, pendientes } from './fijos';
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
  // De lo que la app recuerda pagar, lo que ya se pagó. Un abono no tiene id: es su puesto en la lista.
  hechos: (d) => [
    ...d.movimientos.flatMap((m) => (m.fijo ? [{ id: m.id, fecha: m.fecha, nombre: nombreFijo(d.fijos.find((f) => f.id === m.fijo?.id) ?? m) }] : [])),
    ...d.deudas.flatMap((x) => (x.pago ? x.abonos.flatMap((a, i) => (a.monto > 0 && !a.previo ? [{ id: `${x.id} ${i}`, fecha: a.fecha, nombre: x.nombre }] : [])) : [])),
  ],
  cuentas: (d) => d.cuentas.map(({ id, nombre, clase }) => ({ id, nombre, clase })),
};
