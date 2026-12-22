import type { CSSProperties } from 'react';
import { useGuardar, vibrar } from '../../piezas/avisos';
import Icono from '../../piezas/Icono';
import { sumarAgua } from './cambios';
import { enVasos, metaAgua, TOPE_AGUA, VASO } from './cuentas';
import { alimentacion } from './datos';
import { decimal } from './porciones';
import type { DatosAlimentacion } from './tipos';

/** El agua del día. Un toque en «+» anota un vaso. */
export default function Agua({ datos, hoy, fecha }: { datos: DatosAlimentacion; hoy: string; fecha: string }) {
  const guardar = useGuardar({ seguidos: true });
  const ml = datos.agua[fecha] ?? 0;
  const meta = metaAgua(datos, hoy);
  const vasos = ml / VASO;
  const cuenta = enVasos(datos, fecha, hoy);
  const sumar = async (cuanto: number) => {
    if ((await guardar(() => alimentacion.cambiar((d) => sumarAgua(d, fecha, cuanto)))) && cuanto > 0) vibrar();
  };
  return (
    <section className="panel" aria-labelledby="t-agua">
      <div className="cabeza-fila">
        <div>
          <h2 id="t-agua">Agua</h2>
          <p aria-live="polite">
            {ml >= meta ? (
              <>
                <strong className="cumplida">Meta cumplida:</strong> {cuenta}
              </>
            ) : (
              `${cuenta} (${decimal(ml / 1000)} de ${decimal(meta / 1000)} L)`
            )}
          </p>
        </div>
        <button type="button" className="boton-mas" onClick={() => sumar(-VASO)} disabled={ml <= 0} aria-label="Quitar un vaso de agua">
          <Icono nombre="menos" />
        </button>
        <button type="button" className="boton-mas" onClick={() => sumar(VASO)} disabled={ml >= TOPE_AGUA} aria-label="Agregar un vaso de agua, de 250 ml">
          <Icono nombre="mas" />
        </button>
      </div>
      <div className="vasos" aria-hidden="true">
        {Array.from({ length: Math.round(meta / VASO) }, (_, i) => (
          <i key={i} style={{ '--lleno': Math.min(1, Math.max(0, vasos - i)) } as CSSProperties} />
        ))}
      </div>
    </section>
  );
}
