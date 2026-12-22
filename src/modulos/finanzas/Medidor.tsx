import type { ReactNode } from 'react';
import Icono, { type NombreIcono } from '../../piezas/Icono';
import type { EstadoPresupuesto } from './cuentas';

/** Cuánto va de un total. La barra nunca se sale; lo que se pasa se dice con palabras. */
export function Medidor({ etiqueta, parte, tono = 'normal' }: { etiqueta: string; parte: number; tono?: 'normal' | EstadoPresupuesto }) {
  const lleno = Math.min(1, Math.max(0, parte));
  return (
    <span className={`medidor tono-${tono}`} role="img" aria-label={`${etiqueta}: ${Math.round(parte * 100)} %`}>
      {lleno > 0 && <span style={{ width: `${lleno * 100}%` }} />}
    </span>
  );
}

const ESTADOS: Record<EstadoPresupuesto, { icono: NombreIcono; texto: string }> = {
  bien: { icono: 'listo', texto: 'Vas bien' },
  cerca: { icono: 'alerta', texto: 'Cerca del límite' },
  pasado: { icono: 'cerrar', texto: 'Te pasaste' },
};

/** El estado siempre lleva ícono y palabras: nunca depende solo del color. */
export function Estado({ estado, children }: { estado: EstadoPresupuesto; children?: ReactNode }) {
  const e = ESTADOS[estado];
  return (
    <span className={`estado estado-${estado}`}>
      <Icono nombre={e.icono} tamano={16} grosor={2.6} />
      {children ?? e.texto}
    </span>
  );
}
