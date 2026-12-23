import type { CSSProperties } from 'react';
import { useGuardar, vibrar } from '../../piezas/avisos';
import Icono from '../../piezas/Icono';
import { sumarAgua } from './cambios';
import { enVasos, metaAgua, TOPE_AGUA, VASO } from './cuentas';
import { alimentacion } from './datos';
import { litros } from './porciones';
import Tarjeta from './Tarjeta';
import type { DatosAlimentacion } from './tipos';

/** El agua del día. Un toque en «+» anota un vaso. */
export default function Agua({ datos, hoy, fecha }: { datos: DatosAlimentacion; hoy: string; fecha: string }) {
  const guardar = useGuardar({ seguidos: true });
  const ml = datos.agua[fecha] ?? 0;
  const meta = metaAgua(datos, hoy);
  const vasos = ml / VASO;
  const cumplida = ml >= meta;
  const sumar = async (cuanto: number) => {
    if ((await guardar(() => alimentacion.cambiar((d) => sumarAgua(d, fecha, cuanto)))) && cuanto > 0) vibrar();
  };
  return (
    <Tarjeta
      id="t-agua"
      icono={cumplida ? 'listo' : 'gota'}
      azul
      titulo="Agua"
      avisa
      detalle={
        // Cada trozo baja de renglón entero, nunca a la mitad.
        <>
          {cumplida && <strong className="entero agua-cumplida">¡Meta cumplida!</strong>} <span className="entero">{enVasos(datos, fecha, hoy)}</span>{' '}
          {!cumplida && (
            <span className="entero">
              ({litros(ml)} de {litros(meta)} L)
            </span>
          )}
        </>
      }
      botones={
        <>
          <button type="button" className="boton-redondo boton-menos" onClick={() => sumar(-VASO)} disabled={ml <= 0} aria-label="Quitar un vaso de agua">
            <Icono nombre="menos" />
          </button>
          <button type="button" className="boton-redondo" onClick={() => sumar(VASO)} disabled={ml >= TOPE_AGUA} aria-label="Agregar un vaso de agua, de 250 ml">
            <Icono nombre="mas" />
          </button>
        </>
      }
    >
      {/* Un trozo por cada vaso de la meta. */}
      <div className="vasos" aria-hidden="true">
        {Array.from({ length: Math.round(meta / VASO) }, (_, i) => (
          <i key={i} style={{ '--lleno': Math.min(1, Math.max(0, vasos - i)) } as CSSProperties} />
        ))}
      </div>
    </Tarjeta>
  );
}
