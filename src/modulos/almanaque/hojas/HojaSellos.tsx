import { ajustes } from '../../../base/ajustes';
import { useCajon } from '../../../base/cajon';
import Hoja from '../../../piezas/Hoja';
import { modulo, type IdModulo } from '../../catalogo';
import Sello from '../../Sello';
import { ponerSello } from '../cambios';
import { useAlmanaque } from '../contexto';
import { pone } from '../cuentas';
import ElAviso from '../ElAviso';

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

/** Quién pone su sello en las hojas, y el aviso de una vez al día. */
export default function HojaSellos({ alCerrar }: { alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useAlmanaque();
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
      <ElAviso hoy={hoy} />
    </Hoja>
  );
}
