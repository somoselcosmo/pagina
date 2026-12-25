import type { ClaseCuenta } from '../modulos/asuntos';
import Icono, { type NombreIcono } from './Icono';

const COMO_SE_VE: Record<ClaseCuenta, { icono: NombreIcono; color: string }> = {
  efectivo: { icono: 'billete', color: 'verde' },
  banco: { icono: 'banco', color: 'azul' },
  ahorro: { icono: 'ahorro', color: 'dorado' },
  tarjeta: { icono: 'tarjeta', color: 'morado' },
};

/** El dibujo de una cuenta, según de qué clase es. */
export function FichaCuenta({ clase, tamano = 22 }: { clase: ClaseCuenta; tamano?: number }) {
  const { icono, color } = COMO_SE_VE[clase];
  return (
    <span className="ficha" data-color={color} aria-hidden="true">
      <Icono nombre={icono} tamano={tamano} />
    </span>
  );
}

interface Props {
  etiqueta: string;
  cuentas: readonly { id: string; nombre: string; clase: ClaseCuenta }[];
  valor: string;
  alCambiar: (cuenta: string) => void;
  clase?: string;
}

/** De qué cuenta sale la plata, o a cuál llega. */
export default function EscogerCuenta({ etiqueta, cuentas, valor, alCambiar, clase = 'opciones' }: Props) {
  return (
    <div className={clase} role="group" aria-label={etiqueta}>
      {cuentas.map((c) => (
        <button type="button" key={c.id} className="opcion con-ficha" aria-pressed={c.id === valor} onClick={() => alCambiar(c.id)}>
          <FichaCuenta clase={c.clase} tamano={17} />
          {c.nombre}
        </button>
      ))}
    </div>
  );
}
