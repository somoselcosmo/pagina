import { useEffect, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { horaDe, isoDe } from '../../base/fechas';
import { NOMBRE } from '../../nombre';
import { useAviso } from '../../piezas/avisos';
import { apagar, aviso, prender, probar, type Falta } from './aviso';
import { aLaHora, elDia } from './textos';

const FALTA: Record<Exclude<Falta, 'nada'>, string> = {
  navegador: 'Este navegador no sabe avisar con la app cerrada. Chrome, en Android, sí.',
  permiso: `El celular tiene bloqueados los avisos de ${NOMBRE}. Se prenden en los ajustes del celular, en Notificaciones.`,
  instalar: 'Para que avise con la app cerrada tiene que estar instalada en el celular. Si ya lo está, úsala un par de días y vuelve a intentarlo. Si sigue igual, es que tu navegador no lo permite.',
};

/** Con la app cerrada no se puede saber a qué hora llega: lo escoge el celular. Por eso aquí se ve si de verdad la despierta. `corto`: solo prenderlo, para las instrucciones. */
export default function ElAviso({ hoy, corto }: { hoy: string; corto?: boolean }) {
  const { prendido, desperto } = useCajon(aviso);
  const avisar = useAviso();
  // El permiso se puede quitar después, en los ajustes del celular.
  const [falta, setFalta] = useState<Falta>(() => (prendido && Notification.permission !== 'granted' ? 'permiso' : 'nada'));
  const [ocupado, setOcupado] = useState(false);
  // Mientras la app estaba cerrada, el celular la pudo haber despertado.
  useEffect(() => void aviso.cargar().catch(console.error), []);

  const cambiar = async () => {
    setOcupado(true);
    try {
      if (prendido) await apagar();
      else setFalta(await prender());
    } catch (e) {
      console.error(e);
      avisar({ texto: 'No se pudo cambiar el aviso. Vuelve a intentarlo.', error: true });
    } finally {
      setOcupado(false);
    }
  };
  const ultima = desperto.at(-1);
  const cuando = ultima && new Date(ultima);
  return (
    <section className="al-aviso">
      {!corto && <h3>El aviso</h3>}
      <label className="interruptor">
        <span>
          Uno al día, con lo que toca
          <small>{corto ? 'Entre' : 'No tiene hora exacta: el celular escoge cuándo, entre'} las siete de la mañana y las nueve de la noche. Si no hay nada, no avisa.</small>
        </span>
        <input type="checkbox" role="switch" checked={prendido} disabled={ocupado} onChange={cambiar} />
      </label>
      {falta !== 'nada' && (
        <p className="error" role="alert">
          {FALTA[falta]}
        </p>
      )}
      {prendido && !corto && (
        <>
          <p className="suave">
            {cuando ? `El celular despertó a ${NOMBRE} por última vez ${elDia(isoDe(cuando), hoy)} ${aLaHora(horaDe(cuando))}.` : `El celular todavía no ha despertado a ${NOMBRE}. Se puede demorar uno o dos días.`}{' '}
            Se puede leer con la pantalla bloqueada: no dice cuánta plata es, ni nada de Ánimo.
          </p>
          <button type="button" className="boton boton-suave" onClick={() => probar().then(() => setFalta('nada'), () => setFalta('permiso'))}>
            Probar el aviso
          </button>
        </>
      )}
    </section>
  );
}
