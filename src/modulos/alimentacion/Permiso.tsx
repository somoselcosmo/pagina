/* Lo que se dice antes de traer datos de salud de un archivo. */

/** Lo que la app no es. Se lee antes de dar el permiso. */
export const AvisoSalud = () => (
  <section className="tarjeta">
    <h2>No reemplaza a un profesional</h2>
    <p>Las calorías son aproximadas y las metas son estimaciones, no un diagnóstico. Es solo para mayores de 18 años.</p>
    <p>
      No la uses para guiarte si estás en embarazo o tienes, o has tenido, un trastorno de la alimentación. En esos casos, o si tienes una enfermedad, habla primero
      con un médico o un nutricionista.
    </p>
  </section>
);

export const TextoPermisoPeso = () => (
  <>
    Acepto que la app guarde en este celular mi peso y, si los escribo, mi estatura, mi sexo y mi fecha de nacimiento. Son datos de salud: darlos es opcional, sirven
    para calcular mis metas y ver cómo cambia mi peso, y los puedo borrar cuando quiera.
  </>
);

export const FALTA_PERMISO = 'Sin marcar esta casilla no se puede guardar.';
