/* Lo que la comida cuenta de moverse. Solo sale si Alimentación está agregada y su meta no se puso a mano. */
import { useEffect, useRef } from 'react';
import { conPuntos } from '../../base/formato';
import { useGuardar } from '../../piezas/avisos';
import { useCartelera } from '../cartelera';
import { loQueDijo, otraMeta, type Nivel } from '../comidaYEjercicio';
import { encargar } from '../encargos';
import OtraMeta from '../OtraMeta';
import { contarSemana } from './cambios';
import { comparte } from './comparte';
import { alLlegar, useSalud } from './contexto';
import { diaMes, porPreguntar } from './cuentas';
import { salud } from './datos';

export default function Comida() {
  const { datos, hoy, abrir, cambiar } = useSalud();
  const niveles = useCartelera('metasDeComida');
  const plan = useCartelera('planDeEjercicio')?.[0]?.dias ?? 0;
  const guardar = useGuardar();
  const yo = useRef<HTMLElement>(null);
  useEffect(() => {
    if (alLlegar.enComida) yo.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    delete alLlegar.enComida;
  }, []);
  const de = niveles?.find((n) => n.es);
  if (!de || !datos.movs.length) return null;

  // Lo de hoy ya se le sumó a la comida: se dice, para que no se anote dos veces.
  const min = datos.movs.reduce((t, m) => t + (m.fecha === hoy ? m.min : 0), 0);
  const semanas = comparte.movidos!(datos, hoy);
  const vacia = porPreguntar(datos, hoy);
  const otra = otraMeta(niveles, semanas, hoy);
  const contestar = (nivel: Nivel, aviso: string) => {
    let alReves: Awaited<ReturnType<typeof encargar<typeof datos, 'metaDeComida'>>>;
    guardar(async () => void (alReves = await encargar(salud, (d) => d, 'metaDeComida', { id: 'meta', nivel: nivel.id, fecha: hoy, plan })), { texto: aviso, deshacer: () => alReves((d) => d) });
  };
  return (
    <section ref={yo} className="sa-parte sa-comida">
      <h3>Tu comida lo tiene en cuenta</h3>
      {min > 0 && de.hasta > 0 && (
        <p>
          Hoy te moviste {min} {min === 1 ? 'minuto' : 'minutos'}. Tu meta de comida ya cuenta con eso.
        </p>
      )}
      {vacia ? (
        <>
          <p>De la semana del {diaMes(vacia)} no hay nada. ¿No te moviste, o no lo anotaste?</p>
          <div className="fila-botones">
            <button type="button" className="boton boton-suave" onClick={() => cambiar((d) => contarSemana(d, vacia, 'quieto'), 'Listo, esa semana cuenta')}>
              No me moví
            </button>
            <button
              type="button"
              className="boton boton-suave"
              onClick={async () => {
                if (await cambiar((d) => contarSemana(d, vacia, 'olvido'), 'Listo, esa semana no cuenta')) abrir({ que: 'semana', lunes: vacia });
              }}
            >
              No lo anoté
            </button>
          </div>
        </>
      ) : otra ? (
        <OtraMeta otra={otra} dijiste="En Alimentación dijiste" alContestar={contestar} />
      ) : (
        <p>
          Tu meta de comida es de {conPuntos(de.kcal)} kcal y cuenta con que {loQueDijo(de, 'te mueves', 'no haces ejercicio')}. {semanas.length < 4 ? 'Con cuatro semanas anotadas te digo si toca cambiarla.' : 'Si eso cambia, aquí te aviso.'}
        </p>
      )}
    </section>
  );
}
