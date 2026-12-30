/* Una hora grande que se toca y se escribe con el reloj del celular. */
import { deReloj, hora } from './cuentas';

export default function LaHora({ titulo, min, alCambiar }: { titulo: string; min: number; alCambiar: (min: number) => void }) {
  return (
    <label className="so-la-hora">
      <span>{titulo}</span>
      <b aria-hidden="true">{hora(min)}</b>
      <input
        type="time"
        value={deReloj(min)}
        // En el computador el reloj se abre desde cualquier parte. Dentro de otra página el navegador no deja, y se escribe.
        onClick={(e) => {
          try {
            e.currentTarget.showPicker();
          } catch {
            /* se escribe */
          }
        }}
        onChange={(e) => {
          const [h, m] = e.target.value.split(':').map(Number);
          if (!Number.isNaN(m)) alCambiar(h * 60 + m);
        }}
      />
    </label>
  );
}
