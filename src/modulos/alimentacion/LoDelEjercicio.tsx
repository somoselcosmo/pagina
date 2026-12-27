import { useCajon } from '../../base/cajon';
import { useGuardar } from '../../piezas/avisos';
import { useCartelera } from '../cartelera';
import { otraMeta, type Nivel } from '../comidaYEjercicio';
import OtraMeta from '../OtraMeta';
import { alimentacion } from './datos';
import { losNiveles } from './nivelDeEjercicio';
import { recibe } from './recibe';
import './tarjeta.css';

/**
 * Lo que la persona se movió, si tiene Salud: hoy se lo reconoce y, si su meta ya no cuadra con lo que hace, le ofrece
 * cambiarla. Nunca cambia sola (notas/28-salud.md).
 */
export default function LoDelEjercicio({ hoy }: { hoy: string }) {
  const datos = useCajon(alimentacion);
  const [hecho, semanas] = [useCartelera('ejercicio'), useCartelera('movidos')];
  const guardar = useGuardar();
  const niveles = losNiveles(datos);
  const otra = otraMeta(niveles, semanas, hoy);
  const contestar = (nivel: Nivel, texto: string) => {
    const { anotar, quitar } = recibe.metaDeComida!;
    const x = { id: 'meta', nivel: nivel.id, fecha: hoy };
    let [antes, despues] = [datos, datos];
    guardar(() => alimentacion.cambiar((d) => (despues = anotar((antes = d), x))), { texto, deshacer: () => alimentacion.cambiar((d) => quitar(d, x, antes, despues)) });
  };
  if (otra) {
    return (
      <div className="co-otra-meta">
        <OtraMeta otra={otra} dijiste="Dijiste" alContestar={contestar} />
      </div>
    );
  }
  const min = (hecho ?? []).reduce((t, x) => t + (x.fecha === hoy ? x.min : 0), 0);
  if (!min) return null;
  const cuenta = niveles.some((n) => n.es && n.hasta > 0);
  return (
    <p>
      Hoy te moviste {min} {min === 1 ? 'minuto' : 'minutos'}.{cuenta && ' Ya está en tu meta.'}
    </p>
  );
}
