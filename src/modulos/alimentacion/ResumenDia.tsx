import Icono from '../../piezas/Icono';
import Medidor from '../../piezas/Medidor';
import Aguacate from './Aguacate';
import type { MetaDia } from './cuentas';
import { MACROS } from './Macros';
import { redondo } from './porciones';
import type { Nutrientes } from './tipos';

interface Props {
  fecha: string;
  total: Nutrientes;
  meta: MetaDia | null;
  alPonerMeta: () => void;
}

/** Cómo va el día: lo comido, el aguacate con lo que queda, la meta y los tres nutrientes. */
export default function ResumenDia({ fecha, total, meta, alPonerMeta }: Props) {
  const kcal = Math.round(total.kcal);
  return (
    <section className="tarjeta resumen-dia" aria-label="Cómo va el día">
      <div className={meta ? 'resumen-tres' : undefined}>
        {meta && (
          <p className="resumen-lado">
            Comido
            <strong>{redondo(kcal)}</strong>
            <small>kcal</small>
          </p>
        )}
        <Aguacate key={fecha} fecha={fecha} kcal={kcal} meta={meta?.kcal ?? null} />
        {meta && (
          <button type="button" className="resumen-lado" onClick={alPonerMeta} aria-label={`Meta: ${redondo(meta.kcal)} kcal. Cambiarla`}>
            <span>
              Meta <Icono nombre="lapiz" tamano={16} />
            </span>
            <strong>{redondo(meta.kcal)}</strong>
            <small>kcal</small>
          </button>
        )}
      </div>
      <dl className="tres-macros">
        {MACROS.map((m) => {
          const [va, hasta] = [Math.round(total[m.id]), meta && meta[m.id]];
          return (
            <div key={m.id} className={hasta !== null && va > hasta ? 'de-mas' : undefined}>
              <dt>{m.nombre}</dt>
              <dd>
                {hasta !== null && <Medidor parte={hasta ? total[m.id] / hasta : 0} tono={m.id} />}
                {hasta === null ? <strong>{redondo(va)} g</strong> : `${redondo(va)} de ${redondo(hasta)} g`}
              </dd>
            </div>
          );
        })}
      </dl>
      {!meta && (
        <button type="button" className="boton boton-suave" onClick={alPonerMeta}>
          Poner una meta de calorías
        </button>
      )}
    </section>
  );
}
