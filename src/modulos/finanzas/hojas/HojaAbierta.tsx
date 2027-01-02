import { useFinanzas, type HojaFinanzas } from '../contexto';
import { PRINCIPAL, type DatosFinanzas } from '../tipos';
import HojaAnotar from './HojaAnotar';
import { HojaCategoria, HojaEditarCategoria } from './HojasCategoria';
import { HojaCuenta, HojaCuentas, HojaEditarCuenta, HojaSaldo } from './HojasCuenta';
import { HojaDeuda, HojaEditarDeuda, HojaPago } from './HojasDeuda';
import HojaFijo from './HojaFijo';
import HojaCuentasClaras from './HojaCuentasClaras';
import { HojaLimite, HojaTope, HojaTopes } from './HojasLimite';
import { HojaAporte, HojaEditarMeta, HojaMeta } from './HojasMeta';

const renglonDe = (d: DatosFinanzas, id: string) => d.movimientos.find((m) => m.id === id) ?? d.traslados.find((t) => t.id === id);

/** ¿Sigue estando lo que muestra una hoja? Si se eliminó, la hoja se va con él. */
export function sigueAhi(d: DatosFinanzas, h: HojaFinanzas): boolean {
  const esta = (l: { id: string }[], id: string | undefined) => id === undefined || l.some((x) => x.id === id);
  switch (h.que) {
    case 'movimiento':
      return !!renglonDe(d, h.id);
    case 'fijo':
      return esta(d.fijos, h.id);
    case 'cuenta':
    case 'editar-cuenta':
      return esta(d.cuentas, h.id);
    case 'saldo':
      return h.cuenta === PRINCIPAL || esta(d.cuentas, h.cuenta);
    case 'meta':
    case 'editar-meta':
      return esta(d.metas, h.id);
    case 'aporte': {
      const meta = d.metas.find((m) => m.id === h.id);
      return !!meta && (h.cual === undefined || h.cual < meta.aportes.length);
    }
    case 'deuda':
    case 'editar-deuda':
      return esta(d.deudas, h.id);
    case 'pago': {
      const deuda = d.deudas.find((x) => x.id === h.id);
      return !!deuda && (h.cual === undefined || h.cual < deuda.abonos.length);
    }
    default:
      return true;
  }
}

/** Dibuja la hoja que se pidió. */
export default function HojaAbierta({ hoja: h, alCerrar }: { hoja: HojaFinanzas; alCerrar: () => void }) {
  const { datos: d } = useFinanzas();
  const una = <T extends { id: string }>(l: T[], id: string | undefined) => l.find((x) => x.id === id);
  switch (h.que) {
    case 'anotar':
      return <HojaAnotar tipo={h.tipo} como={h.como} alCerrar={alCerrar} />;
    case 'movimiento':
      return <HojaAnotar renglon={renglonDe(d, h.id)} alCerrar={alCerrar} />;
    case 'categoria':
      return <HojaCategoria tipo={h.tipo} nombre={h.nombre} alCerrar={alCerrar} />;
    case 'editar-categoria':
      return <HojaEditarCategoria tipo={h.tipo} nombre={h.nombre} alTerminar={h.alTerminar} alCerrar={alCerrar} />;
    case 'limite':
      return <HojaLimite categoria={h.categoria} alCerrar={alCerrar} />;
    case 'tope':
      return <HojaTope alCerrar={alCerrar} />;
    case 'topes':
      return <HojaTopes alCerrar={alCerrar} />;
    case 'cuentas-claras':
      return <HojaCuentasClaras alCerrar={alCerrar} />;
    case 'fijo':
      return <HojaFijo fijo={una(d.fijos, h.id)} como={h.como} alCerrar={alCerrar} />;
    case 'cuentas':
      return <HojaCuentas alCerrar={alCerrar} />;
    case 'cuenta':
      return <HojaCuenta cuenta={una(d.cuentas, h.id)!} alCerrar={alCerrar} />;
    case 'editar-cuenta':
      return <HojaEditarCuenta cuenta={una(d.cuentas, h.id)} alCerrar={alCerrar} />;
    case 'saldo':
      return <HojaSaldo cuenta={h.cuenta} alCerrar={alCerrar} />;
    case 'meta':
      return <HojaMeta meta={una(d.metas, h.id)!} alCerrar={alCerrar} />;
    case 'editar-meta':
      return <HojaEditarMeta meta={una(d.metas, h.id)} alCerrar={alCerrar} />;
    case 'aporte':
      return <HojaAporte meta={una(d.metas, h.id)!} retirar={h.retirar} cual={h.cual} alCerrar={alCerrar} />;
    case 'deuda':
      return <HojaDeuda deuda={una(d.deudas, h.id)!} alCerrar={alCerrar} />;
    case 'editar-deuda':
      return <HojaEditarDeuda deuda={una(d.deudas, h.id)} alCerrar={alCerrar} />;
    case 'pago':
      return <HojaPago deuda={una(d.deudas, h.id)!} cual={h.cual} alCerrar={alCerrar} />;
  }
}
