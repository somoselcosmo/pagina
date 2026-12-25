import { useRef, useState } from 'react';
import { hoyISO } from '../../../base/fechas';
import { nuevoId } from '../../../base/formato';
import Hoja from '../../../piezas/Hoja';
import { guardarCosa } from '../cambios';
import { esBueno } from '../climas';
import { useAnimo } from '../contexto';
import { LARGO } from '../tipos';

/** Un sitio para escribir. Es corto: una frase basta. */
export function Papel({ de, valor, alCambiar, ejemplo, campo }: { de: string; valor: string; alCambiar: (t: string) => void; ejemplo?: string; campo?: React.Ref<HTMLTextAreaElement> }) {
  return <textarea ref={campo} className="nota a-papel" aria-label={de} value={valor} onChange={(e) => alCambiar(e.target.value)} maxLength={LARGO.texto} rows={4} placeholder={ejemplo} enterKeyHint="enter" />;
}

/** Lo que se escribe con la marca de ahora. */
export function HojaEscribir({ alCerrar }: { alCerrar: () => void }) {
  const { borrador, setBorrador } = useAnimo();
  const [dice, setDice] = useState(borrador?.texto ?? '');
  const campo = useRef<HTMLTextAreaElement>(null);
  const bueno = !!borrador && esBueno(borrador);
  return (
    <Hoja
      titulo="Escribir algo"
      subtitulo={bueno ? 'Queda en tu paraguas, para cuando llueva.' : 'Queda en este día, solo para ti.'}
      clase="modulo-animo"
      alCerrar={alCerrar}
      foco={campo}
      aMedias={dice.trim() !== (borrador?.texto ?? '')}
      pie={
        <button
          type="button"
          className="boton"
          onClick={() => {
            setBorrador((b) => b && { ...b, texto: dice.trim() });
            alCerrar();
          }}
        >
          Listo
        </button>
      }
    >
      <Papel campo={campo} de={bueno ? 'Qué te hizo bien' : 'Qué pasó'} valor={dice} alCambiar={setDice} ejemplo={bueno ? '¿Qué te hizo bien?' : '¿Qué pasó?'} />
    </Hoja>
  );
}

/** Algo para el paraguas, sin marcar el cielo: una persona, un sitio, una canción. */
export function HojaCosa({ alCerrar }: { alCerrar: () => void }) {
  const { cambiar } = useAnimo();
  const [dice, setDice] = useState('');
  const campo = useRef<HTMLTextAreaElement>(null);
  const guardar = async () => {
    if (!dice.trim()) return campo.current?.focus();
    if (await cambiar((d) => guardarCosa(d, { id: nuevoId(), fecha: hoyISO(), texto: dice }), 'Quedó en tu paraguas')) alCerrar();
  };
  return (
    <Hoja
      titulo="Guardar en el paraguas"
      subtitulo="Algo que te hace bien, para cuando llueva."
      clase="modulo-animo"
      alCerrar={alCerrar}
      foco={campo}
      aMedias={!!dice.trim()}
      pie={
        <button type="button" className="boton" onClick={guardar}>
          Guardar
        </button>
      }
    >
      <Papel campo={campo} de="Algo que te hace bien" valor={dice} alCambiar={setDice} ejemplo="Una persona, un sitio, una canción…" />
    </Hoja>
  );
}
