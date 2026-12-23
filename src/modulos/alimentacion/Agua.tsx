import { useGuardar, vibrar } from '../../piezas/avisos';
import { sumarAgua } from './cambios';
import { enVasos, metaAgua, TOPE_AGUA, VASO } from './cuentas';
import { alimentacion } from './datos';
import Icono from './Icono';
import { litros } from './porciones';
import type { DatosAlimentacion } from './tipos';

/** El agua del día: un toque en «+» anota un vaso de 250 ml. */
export default function Agua({ datos, hoy, fecha }: { datos: DatosAlimentacion; hoy: string; fecha: string }) {
  const guardar = useGuardar({ seguidos: true });
  const ml = datos.agua[fecha] ?? 0;
  const meta = metaAgua(datos, hoy);
  const vasos = ml / VASO;
  const cumplida = ml >= meta;
  const cuenta = enVasos(datos, fecha, hoy);
  const sumar = async (cuanto: number) => {
    if ((await guardar(() => alimentacion.cambiar((d) => sumarAgua(d, fecha, cuanto)))) && cuanto > 0) vibrar();
  };

  return (
    <section className={`av-comida av-agua ${cumplida ? 'av-cumplida' : ''}`} aria-label="Agua">
      <header className="av-comida-cabeza">
        <span className="av-comida-icono av-agua-icono">
          <Icono nombre={cumplida ? 'check' : 'gota'} />
        </span>
        <div className="av-comida-titulo">
          <h2>Agua</h2>
          {/* Cada trozo de texto baja de renglón entero, nunca a la mitad. */}
          <p aria-live="polite">
            {cumplida && <strong>¡Meta cumplida!</strong>} <span>{cuenta}</span>{' '}
            {!cumplida && (
              <span>
                ({litros(ml)} de {litros(meta)} L)
              </span>
            )}
          </p>
        </div>
        <button type="button" className="av-boton-menos" disabled={ml <= 0} onClick={() => sumar(-VASO)} aria-label="Quitar un vaso de agua">
          <Icono nombre="menos" />
        </button>
        <button type="button" className="av-boton-mas" disabled={ml >= TOPE_AGUA} onClick={() => sumar(VASO)} aria-label="Agregar un vaso de agua de 250 ml">
          <Icono nombre="mas" />
        </button>
      </header>
      {/* Un trozo por cada vaso de la meta: se llenan a medida que se toma agua. */}
      <div className="av-vasos" role="img" aria-label={cuenta}>
        {Array.from({ length: Math.round(meta / VASO) }, (_, i) => (
          <span key={i} className={i < vasos ? 'av-lleno' : undefined} />
        ))}
      </div>
    </section>
  );
}
