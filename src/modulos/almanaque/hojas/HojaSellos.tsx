import { useEffect, useState } from 'react';
import { ajustes } from '../../../base/ajustes';
import { useCajon } from '../../../base/cajon';
import { horaDe, isoDe } from '../../../base/fechas';
import { NOMBRE } from '../../../nombre';
import { useAviso } from '../../../piezas/avisos';
import Hoja from '../../../piezas/Hoja';
import { modulo, type IdModulo } from '../../catalogo';
import Sello from '../../Sello';
import { apagar, aviso, prender, probar, type Falta } from '../aviso';
import { ponerSello } from '../cambios';
import { useAlmanaque } from '../contexto';
import { pone } from '../cuentas';
import { aLaHora, elDia } from '../textos';

/** Lo que cada uno pone en las hojas. Uno que no esté aquí sale sin explicación. */
const QUE_PONE: Partial<Record<IdModulo, string>> = {
  finanzas: 'Lo que hay que pagar y, por detrás, cuánto gastaste',
  alimentacion: 'Lo que vas a cocinar y, por detrás, el agua y las comidas que anotaste',
  mercado: 'El día de mercar y cuántas cosas faltan',
  habitos: 'Los días que te toca ejercicio y, por detrás, cuántos hábitos cumpliste',
  casa: 'Lo que toca limpiar o revisar',
  estanteria: 'Lo que hay que devolver y, por detrás, lo que terminaste',
  salud: 'Cuándo te mides otra vez y, por detrás, el ejercicio que hiciste',
};
const DE_ANIMO = 'Por detrás, cómo estuvo tu cielo; y a veces, al pie, algo de tu paraguas. Solo lo ve esta pantalla: no sale en Inicio ni en el aviso';

const FALTA: Record<Exclude<Falta, 'nada'>, string> = {
  navegador: 'Este navegador no sabe avisar con la app cerrada. Chrome, en Android, sí.',
  permiso: `El celular tiene bloqueados los avisos de ${NOMBRE}. Se prenden en los ajustes del celular, en Notificaciones.`,
  instalar: 'Para que avise con la app cerrada tiene que estar instalada en el celular. Si ya lo está, úsala un par de días y vuelve a intentarlo. Si sigue igual, es que tu navegador no lo permite.',
};

/** Quién pone su sello en las hojas, y el aviso de una vez al día. */
export default function HojaSellos({ alCerrar }: { alCerrar: () => void }) {
  const { datos, cambiar } = useAlmanaque();
  const { modulos } = useCajon(ajustes);
  const suyos = modulos.filter((id) => id !== 'almanaque');
  return (
    <Hoja titulo="Quién pone su sello" clase="modulo-almanaque" alCerrar={alCerrar}>
      {suyos.length ? (
        <ul className="al-sellos">
          {suyos.map((id) => {
            const { nombre } = modulo(id);
            const puesto = pone(datos.sellos, id);
            return (
              <li key={id} className="afuera">
                <label className="interruptor">
                  <Sello de={id} />
                  <span>
                    {nombre}
                    <small>{id === 'animo' ? DE_ANIMO : QUE_PONE[id]}</small>
                  </span>
                  <input type="checkbox" role="switch" checked={puesto} onChange={() => cambiar((d) => ponerSello(d, id, !puesto), puesto ? `${nombre} ya no pone su sello` : `${nombre} pone su sello`)} />
                </label>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="suave">Cuando agregues otros módulos, lo que toque en ellos sale en su hoja con un sello.</p>
      )}
      <ElAviso />
    </Hoja>
  );
}

/** Con la app cerrada no se puede saber a qué hora llega: lo escoge el celular. Por eso aquí se ve si de verdad la despierta. */
function ElAviso() {
  const { hoy } = useAlmanaque();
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
      <h3>El aviso</h3>
      <label className="interruptor">
        <span>
          Uno al día, con lo que toca
          <small>No tiene hora exacta: el celular escoge cuándo, entre las siete de la mañana y las nueve de la noche. Si no hay nada, no avisa.</small>
        </span>
        <input type="checkbox" role="switch" checked={prendido} disabled={ocupado} onChange={cambiar} />
      </label>
      {falta !== 'nada' && (
        <p className="error" role="alert">
          {FALTA[falta]}
        </p>
      )}
      {prendido && (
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
