import { useCajon } from '../../base/cajon';
import Cifra from '../../piezas/Cifra';
import { metaAgua, VASO_ML } from './avocado/lib/agua';
import { calcularMeta } from './avocado/lib/calculos';
import { decimal, entero } from './avocado/lib/formato';
import { sumar } from './avocado/lib/nutricion';
import { perfilDe } from './cuentas';
import { alimentacion } from './datos';
import { estaVacio } from './leer';

/** Cuánto falta para la meta del día, sin regaños si uno se pasó. */
function loQueQueda(kcal: number, meta: number): string {
  const faltan = meta - kcal;
  if (faltan === 0) return 'Justo en la meta';
  return faltan < 0 ? `${entero(-faltan)} kcal por encima de la meta` : `Te quedan ${entero(faltan)} kcal`;
}

/** Lo de Alimentación que se ve en Inicio, sin entrar al módulo. */
export default function TarjetaAlimentacion({ hoy, alAbrir, alAnotar }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const datos = useCajon(alimentacion);
  const kcal = Math.round(sumar(datos.registros.filter((r) => r.fecha === hoy)).kcal);
  const perfil = perfilDe(datos);
  return (
    <section className="panel tarjeta-modulo modulo-alimentacion" aria-labelledby="t-alimentacion">
      <h2 id="t-alimentacion" className="tarjeta-abrir">
        <button type="button" onClick={alAbrir}>
          <span className="baldosas" aria-hidden="true" />
          Alimentación
        </button>
      </h2>
      {estaVacio(datos) ? (
        <p>Todavía no has anotado nada.</p>
      ) : (
        <>
          <p className="suave">Comido hoy</p>
          <Cifra texto={entero(kcal)} tamano={46} unidad="kcal" />
          {perfil && (
            <p>
              <strong>{loQueQueda(kcal, calcularMeta(perfil).kcal)}. </strong>
              Agua: {decimal((datos.agua[hoy] ?? 0) / VASO_ML)} de {Math.round(metaAgua(perfil).ml / VASO_ML)} vasos.
            </p>
          )}
        </>
      )}
      <div className="fila-botones">
        <button type="button" className="boton" onClick={alAnotar}>
          Anotar
        </button>
        <button type="button" className="boton boton-suave" onClick={alAbrir}>
          Abrir Alimentación
        </button>
      </div>
    </section>
  );
}
