import Icono from '../../piezas/Icono';

interface Props {
  alAceptar: () => void;
  alSalir: () => void;
  alTraer: () => void;
}

/** Lo primero que se ve al abrir el módulo: qué guarda, para qué, y que no es obligatorio. */
export default function Permiso({ alAceptar, alSalir, alTraer }: Props) {
  return (
    <>
      <section className="panel bienvenida">
        <h2>Primero, tu permiso</h2>
        <p>
          Lo que comes, el agua y los suplementos que anotes son <strong>datos de salud</strong>. La ley los llama sensibles, y por eso esta app no los guarda sin
          preguntarte.
        </p>
        <ul className="lista-hace">
          <li>
            <Icono nombre="listo" tamano={20} />
            <span>Se usan solo para mostrarte tu diario y hacer tus cuentas.</span>
          </li>
          <li>
            <Icono nombre="listo" tamano={20} />
            <span>Se quedan en este celular. Nadie más los recibe.</span>
          </li>
          <li>
            <Icono nombre="listo" tamano={20} />
            <span>No es obligatorio darlos. Si dices que no, el resto de la app sigue igual.</span>
          </li>
          <li>
            <Icono nombre="listo" tamano={20} />
            <span>El peso, la estatura, el sexo y la edad son opcionales y se piden aparte. Se puede usar todo sin ellos.</span>
          </li>
          <li>
            <Icono nombre="listo" tamano={20} />
            <span>Los descargas o los borras cuando quieras, en las opciones de Alimentación.</span>
          </li>
        </ul>
      </section>
      <AvisoSalud />
      <section className="panel" aria-label="Tu decisión">
        <button type="button" className="boton" onClick={alAceptar}>
          Acepto y soy mayor de 18
        </button>
        <button type="button" className="boton boton-suave" onClick={alSalir}>
          Ahora no
        </button>
        <button type="button" className="enlace enlace-centro" onClick={alTraer}>
          Ya uso Avocado: traer mis datos
        </button>
      </section>
    </>
  );
}

/** Lo que la app no es. Se lee antes de dar el permiso. */
export const AvisoSalud = () => (
  <section className="panel">
    <h2>No reemplaza a un profesional</h2>
    <p>Las calorías son aproximadas y las metas son estimaciones, no un diagnóstico. Es solo para mayores de 18 años.</p>
    <p>
      No la uses para guiarte si estás en embarazo o tienes, o has tenido, un trastorno de la alimentación. En esos casos, o si tienes una enfermedad, habla primero
      con un médico o un nutricionista.
    </p>
  </section>
);

/** El mismo texto en todas partes donde se pide el peso. */
export const TextoPermisoPeso = () => (
  <>
    Acepto que la app guarde en este celular mi peso y, si los escribo, mi estatura, mi sexo y mi fecha de nacimiento. Son datos de salud: darlos es opcional, sirven
    para calcular mis metas y ver cómo cambia mi peso, y los puedo borrar cuando quiera.
  </>
);

export const FALTA_PERMISO = 'Sin marcar esta casilla no se puede guardar.';
