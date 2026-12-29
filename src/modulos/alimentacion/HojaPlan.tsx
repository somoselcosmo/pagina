import { useEffect, useState, type ReactNode } from 'react';
import { conPuntos } from '../../base/formato';
import { hoyISO } from '../../base/fechas';
import { useCajon } from '../../base/cajon';
import { useCartelera } from '../cartelera';
import { encargar } from '../encargos';
import Hoja from './avocado/componentes/Hoja';
import { useAviso } from './avocado/componentes/aviso';
import { alimentacion } from './datos';
import { claveDelPlan, conActividad, enPantalla, enRango, preguntar } from './plan';

const enDias = (n: number) => (n === 1 ? '1 día' : `${n} días`);

interface Props {
  guardar: (cambio: () => Promise<unknown>) => Promise<boolean>;
  alCerrar: () => void;
}

/** Pregunta cuál es el plan de ejercicio, si en Hábitos dice una cosa y aquí otra. Con un toque quedan iguales. */
export default function HojaPlan({ guardar, alCerrar }: Props) {
  const datos = useCajon(alimentacion);
  const plan = useCartelera('planDeEjercicio');
  const avisar = useAviso();
  const [ocupada, setOcupada] = useState(false);
  const p = preguntar(datos, plan);
  // Ya no hay qué preguntar: si después cambia otra cosa, no sale sola.
  useEffect(() => {
    if (!p) alCerrar();
  }, [!p]);
  if (!p) return null;
  const hoy = hoyISO();

  const contestar = async (cambio: () => Promise<unknown>, texto: string) => {
    if (ocupada) return;
    setOcupada(true);
    const quedo = await guardar(cambio);
    setOcupada(false);
    if (!quedo) return;
    // Al decir que el trabajo no es físico puede faltar la otra pregunta: sigue en la misma hoja, sin nada que la tape.
    if (p.que === 'trabajo' && preguntar(alimentacion.valor(), plan)) return;
    avisar({ texto });
    alCerrar();
  };
  const conComida = () => contestar(() => alimentacion.cambiar((d) => conActividad(d, p.a.actividad, hoy)), `Tu meta quedó en ${conPuntos(p.a.kcal)} kcal`);
  const comoEsta = () => {
    enPantalla.noEsDeAvocado?.();
    return contestar(() => alimentacion.cambiar((d) => ({ ...d, planVisto: p.que === 'dias' ? claveDelPlan(p.de.actividad, p.dias) : p.de.actividad })), `Tu meta sigue en ${conPuntos(p.de.kcal)} kcal`);
  };

  if (p.que === 'trabajo') {
    return (
      <Hoja titulo="¿Tu trabajo es físico?" subtitulo="Con eso cambia bastante cuánto comes al día." alCerrar={alCerrar}>
        <div className="opciones">
          <Boton titulo="Sí, me muevo casi todo el día" ocupada={ocupada} alTocar={comoEsta}>
            Construcción, cargar, repartir en bici. Tu meta sigue en {conPuntos(p.de.kcal)} kcal
          </Boton>
          <Boton titulo="No tanto" ocupada={ocupada} alTocar={conComida}>
            Tu meta cuenta solo tu ejercicio: {conPuntos(p.a.kcal)} kcal
          </Boton>
        </div>
      </Hoja>
    );
  }
  const { dias, pasarA } = p;
  return (
    <Hoja titulo="¿Cuál es tu plan de ejercicio?" subtitulo={`En Hábitos pusiste ${enDias(dias)} por semana, y tu comida cuenta con ${p.de.actividad === 'sedentario' ? 'que no haces' : `${enRango(p.de.actividad)} días`}.`} alCerrar={alCerrar}>
      <div className="opciones">
        <Boton titulo={`${enDias(dias)}, como en Hábitos`} ocupada={ocupada} alTocar={conComida}>
          Tu meta {p.a.kcal > p.de.kcal ? 'sube' : 'baja'} de {conPuntos(p.de.kcal)} a {conPuntos(p.a.kcal)} kcal
        </Boton>
        {pasarA !== null && (
          <Boton
            titulo={pasarA === 7 ? 'Todos los días' : `${enDias(pasarA)} por semana`}
            ocupada={ocupada}
            alTocar={() => {
              enPantalla.noEsDeAvocado?.();
              return contestar(() => encargar(alimentacion, (d) => ({ ...d, nivelVisto: hoy, planVisto: '' }), 'planDeEjercicio', { id: 'plan', dias: pasarA, fecha: hoy }), `Tu hábito quedó en ${enDias(pasarA)} por semana`);
            }}
          >
            Cambia tu hábito. Tu meta sigue en {conPuntos(p.de.kcal)} kcal
          </Boton>
        )}
        <Boton titulo="Dejar los dos como están" ocupada={ocupada} alTocar={comoEsta}>
          No te vuelvo a preguntar, a menos que cambies uno
        </Boton>
      </div>
    </Hoja>
  );
}

function Boton({ titulo, ocupada, alTocar, children }: { titulo: string; ocupada: boolean; alTocar: () => unknown; children: ReactNode }) {
  return (
    <button type="button" className="opcion" disabled={ocupada} onClick={alTocar}>
      <span>
        <strong>{titulo}</strong>
        <small>{children}</small>
      </span>
    </button>
  );
}
