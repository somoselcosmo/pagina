import { diasEntre, mesDe, sumarDias } from '../../base/fechas';
import { porciento } from '../../base/formato';
import { usePlata } from '../../piezas/plata';
import type { Pendiente } from '../ficha';
import { ponerMovimiento } from './cambios';
import { presupuestosDelMes, type Presupuesto } from './cuentas';
import { alLlegar } from './contexto';
import { pendientes } from './fijos';
import { anotarFijo } from './Pendientes';
import type { DatosFinanzas } from './tipos';

/** Los límites que se pasaron hoy o ayer. Después ya se sabe: repetirlo todo el mes sería cantaleta. */
export function recienPasados(d: DatosFinanzas, hoy: string): Presupuesto[] {
  const [mes, ayer] = [mesDe(hoy), sumarDias(hoy, -1)];
  const pasados = (x: DatosFinanzas) => presupuestosDelMes(x, mes).conLimite.filter((p) => p.estado === 'pasado');
  const estaban = new Set(pasados({ ...d, movimientos: d.movimientos.filter((m) => m.fecha < ayer) }).map((p) => p.categoria));
  return pasados(d).filter((p) => !estaban.has(p.categoria));
}

/** La plata, tapada si la persona tapó sus cifras. */
function Cuanto({ monto, cuando }: { monto: number; cuando: string }) {
  const { plata } = usePlata();
  return [plata(monto), cuando].filter(Boolean).join(', ');
}

const desdeCuando = (fecha: string, hoy: string, mas: number) => {
  const van = diasEntre(fecha, hoy);
  if (van < 1) return '';
  return `era ${van === 1 ? 'ayer' : `hace ${van} días`}${mas ? ` y ${mas === 1 ? 'falta otro' : `faltan ${mas} más`}` : ''}`;
};

/** Lo que hay que pagar o recibir hoy, o que ya tocaba, y los límites que se acaban de pasar. */
export function paraHoy(d: DatosFinanzas, hoy: string): Pendiente<DatosFinanzas>[] {
  return [
    ...pendientes(d, hoy, hoy).map((x): Pendiente<DatosFinanzas> => {
      const suyo = { id: x.clave, que: x.nombre, dato: <Cuanto monto={x.monto} cuando={desdeCuando(x.fecha, hoy, x.mas)} />, boton: 'Anotar' };
      // De una deuda se paga lo que se pueda, no siempre la cuota: eso se dice en su hoja.
      if (x.de === 'deuda') return { ...suyo, ir: { vista: 'metas', antes: () => (alLlegar.hoja = { que: 'pago', id: x.id }) } };
      const m = anotarFijo(x, hoy, d.fijos.find((f) => f.id === x.id)?.cuenta);
      return { ...suyo, hacer: (a) => ponerMovimiento(a, m), aviso: x.tipo === 'gasto' ? `Pagaste ${x.nombre}` : `Te llegó ${x.nombre}` };
    }),
    ...recienPasados(d, hoy).map((p): Pendiente<DatosFinanzas> => ({
      id: `limite ${p.categoria}`, que: `${p.categoria} se pasó de su límite`, dato: `Va en ${porciento(p.gastado / p.limite)}`, mal: true, boton: 'Ver', ir: { vista: 'presupuestos' },
    })),
  ];
}
