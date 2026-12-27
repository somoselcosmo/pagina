/* Lo que la comida cuenta de moverse. Solo sale si Alimentación está agregada y su meta no se puso a mano. */
import { conPuntos } from '../../base/formato';
import { useGuardar } from '../../piezas/avisos';
import { loQueDijo, loQueHizo, otraMeta, type Nivel } from '../comidaYEjercicio';
import { useCartelera } from '../cartelera';
import { encargar } from '../encargos';
import { contarSemana } from './cambios';
import { comparte } from './comparte';
import { useSalud } from './contexto';
import { diaMes, porPreguntar } from './cuentas';
import { salud } from './datos';

export default function Comida() {
  const { datos, hoy, abrir, cambiar } = useSalud();
  const niveles = useCartelera('metasDeComida');
  const guardar = useGuardar();
  const de = niveles?.find((n) => n.es);
  if (!de || !datos.movs.length) return null;

  const semanas = comparte.movidos!(datos, hoy);
  const vacia = porPreguntar(datos, hoy);
  const otra = otraMeta(niveles, semanas, hoy);
  const contestar = (nivel: Nivel, texto: string) => {
    let alReves: Awaited<ReturnType<typeof encargar<typeof datos, 'metaDeComida'>>>;
    guardar(async () => void (alReves = await encargar(salud, (d) => d, 'metaDeComida', { id: 'meta', nivel: nivel.id, fecha: hoy })), { texto, deshacer: () => alReves((d) => d) });
  };
  return (
    <section className="sa-parte sa-comida">
      <h3>Tu comida lo tiene en cuenta</h3>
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
        <>
          <p>
            En Alimentación dijiste que {loQueDijo(otra.de)}. {loQueHizo(otra)} {otra.sube ? 'Puedes comer un poco más.' : 'Tu meta cuenta con más ejercicio del que haces ahora.'}
          </p>
          <button type="button" className="boton boton-suave" onClick={() => contestar(otra.a, `Tu meta de comida ${otra.sube ? 'subió' : 'bajó'} a ${conPuntos(otra.a.kcal)} kcal`)}>
            {otra.sube ? 'Subir' : 'Bajar'} mi meta a {conPuntos(otra.a.kcal)} kcal
          </button>
          <button type="button" className="enlace" onClick={() => contestar(otra.de, `Tu meta de comida sigue en ${conPuntos(otra.de.kcal)} kcal`)}>
            Dejarla en {conPuntos(otra.de.kcal)}
          </button>
        </>
      ) : (
        <p>
          Tu meta es de {conPuntos(de.kcal)} kcal y cuenta con que {loQueDijo(de, 'te mueves', 'no haces ejercicio')}. {semanas.length < 4 ? 'Con cuatro semanas anotadas te digo si toca cambiarla.' : 'Si eso cambia, aquí te aviso.'}
        </p>
      )}
    </section>
  );
}
