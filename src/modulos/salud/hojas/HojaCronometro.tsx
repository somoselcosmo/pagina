/* Para contar mientras se hace: se escoge qué, y el reloj arranca. */
import Hoja from '../../../piezas/Hoja';
import { ACTIVIDADES } from '../actividades';
import { arrancar } from '../cambios';
import { useSalud } from '../contexto';
import Escena from '../Escena';
import { Chips } from '../piezas';
import { QUE } from '../ques';
import { QUES } from '../tipos';

export default function HojaCronometro({ alCerrar }: { alCerrar: () => void }) {
  const { que, setQue, cambiar, tapar } = useSalud();
  const empezar = async () => {
    if (await cambiar((d) => (d.marcha ? d : arrancar(d, que, Date.now())))) tapar({ que: 'marcha' });
  };
  return (
    <Hoja
      titulo="¿Qué vas a hacer?"
      subtitulo="Sigue contando aunque apagues la pantalla."
      clase="modulo-salud sa-letra"
      alCerrar={alCerrar}
      pie={
        <button type="button" className="boton" onClick={empezar}>
          Empezar ahora
        </button>
      }
    >
      <Escena que={ACTIVIDADES[que]} alto={132} en={0.46} />
      <Chips titulo="Qué vas a hacer" opciones={QUES.map((q) => [q, QUE[q].nombre] as const)} valor={que} alCambiar={setQue} />
    </Hoja>
  );
}
