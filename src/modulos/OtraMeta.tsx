import { conPuntos } from '../base/formato';
import { loQueDijo, loQueHizo, type Nivel, type OtraMeta as Otra } from './comidaYEjercicio';

interface Props {
  otra: Otra;
  /** 'Dijiste', o 'En Alimentación dijiste' si se lee en otra parte */
  dijiste: string;
  /** Con cuál se queda, y cómo se le avisa */
  alContestar: (nivel: Nivel, aviso: string) => void;
}

/** La meta de comida no cuadra con el ejercicio que se hace: lo cuenta, y la persona decide. Sale igual en Salud y en la tarjeta de Alimentación. */
export default function OtraMeta({ otra, dijiste, alContestar }: Props) {
  const { de, a, sube } = otra;
  return (
    <>
      <p>
        {dijiste} que {loQueDijo(de)}. {loQueHizo(otra)} {sube ? 'Puedes comer un poco más.' : 'Tu meta cuenta con más ejercicio del que haces ahora.'}
      </p>
      <button type="button" className="boton boton-suave" onClick={() => alContestar(a, `Tu meta de comida ${sube ? 'subió' : 'bajó'} a ${conPuntos(a.kcal)} kcal`)}>
        {sube ? 'Subir' : 'Bajar'} mi meta a {conPuntos(a.kcal)} kcal
      </button>
      <button type="button" className="enlace" onClick={() => alContestar(de, `Tu meta de comida sigue en ${conPuntos(de.kcal)} kcal`)}>
        Dejarla en {conPuntos(de.kcal)}
      </button>
    </>
  );
}
