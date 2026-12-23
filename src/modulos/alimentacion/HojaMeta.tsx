import { useRef, useState } from 'react';
import Hoja from '../../piezas/Hoja';
import { META_BAJA } from './cuentas';
import { redondo } from './porciones';
import { ListaOpciones } from './selectores';
import { dentro, LIMITES } from './tipos';

interface Props {
  /** La que sale de los datos del cuerpo, o null si no los ha dado */
  calculada: number | null;
  /** La que ya puso a mano, si puso una */
  aMano: number | null;
  /** null: volver a la calculada */
  alGuardar: (kcal: number | null) => void;
  /** Seguir sin ninguna meta */
  alQuitar?: () => void;
  alCerrar: () => void;
}

/** La meta de calorías: la calculada, o una puesta a mano. */
export default function HojaMeta({ calculada, aMano, alGuardar, alQuitar, alCerrar }: Props) {
  const [propia, setPropia] = useState(calculada === null || aMano !== null);
  const [texto, setTexto] = useState(String(aMano ?? calculada ?? ''));
  const [intento, setIntento] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const valor = Number(texto);
  const sirve = !propia || dentro(valor, LIMITES.metaKcal);

  const guardar = () => {
    if (sirve) return alGuardar(propia ? valor : null);
    setIntento(true);
    campo.current?.focus();
  };

  return (
    <Hoja
      titulo="Tu meta de calorías"
      alCerrar={alCerrar}
      foco={calculada === null ? campo : undefined}
      pie={
        <button type="button" className="av-boton-principal" onClick={guardar}>
          Guardar
        </button>
      }
    >
      {calculada !== null && (
        <ListaOpciones
          etiqueta="Cómo poner la meta"
          opciones={[
            { valor: 'calculada', titulo: `Usar la calculada: ${redondo(calculada)}\u00a0kcal`, detalle: 'Se ajusta sola si cambias tu peso o tu ejercicio' },
            { valor: 'propia', titulo: 'Poner mi propia meta', detalle: 'Por ejemplo, la que te dio tu nutricionista' },
          ]}
          valor={propia ? 'propia' : 'calculada'}
          alElegir={(v) => setPropia(v === 'propia')}
        />
      )}
      {propia && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            guardar();
          }}
        >
          <label className="av-campo-etiqueta">
            <span>Calorías al día</span>
            <span className="av-campo-con-unidad">
              <input
                ref={campo}
                className="av-campo"
                inputMode="numeric"
                enterKeyHint="done"
                autoComplete="off"
                maxLength={5}
                placeholder="2000"
                value={texto}
                onChange={(e) => setTexto(e.target.value.replace(/\D/g, ''))}
              />
              <span>kcal</span>
            </span>
            {intento && !sirve && (
              <small className="av-error" role="alert">
                Escribe un número entre 1.000 y 6.000.
              </small>
            )}
          </label>
        </form>
      )}
      {propia && sirve && valor < META_BAJA && (
        <p className="av-nota" role="status">
          Es muy poco para la mayoría de los adultos. Úsala solo si te la dio un médico o un nutricionista.
        </p>
      )}
      <p className="av-nota">Los macros se reparten solos a partir de esta meta.</p>
      {alQuitar && (
        <button type="button" className="av-boton-texto av-peligro" onClick={alQuitar}>
          Quitar la meta
        </button>
      )}
    </Hoja>
  );
}
