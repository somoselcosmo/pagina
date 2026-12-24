import { ajustes } from '../base/ajustes';
import { useCajon } from '../base/cajon';
import { borrarDatos } from '../base/copia';
import { modulo, type IdModulo } from '../modulos/catalogo';
import { useGuardar } from './avisos';
import Confirmar from './Confirmar';
import { useCopia } from './useCopia';

/** Pregunta antes de borrar los datos de un módulo y dice exactamente qué se va. */
export default function BorrarDatos({ de, alCerrar }: { de: IdModulo; alCerrar: () => void }) {
  const m = modulo(de);
  const datos = useCajon(m.cajon);
  const { nombre } = useCajon(ajustes);
  const guardar = useGuardar();
  const copiar = useCopia();
  const { hay, dice, luego } = m.alBorrar(datos, nombre);
  const borrar = async () => {
    const eran = m.cajon.valor();
    const ok = await guardar(() => borrarDatos(de), {
      texto: `Datos de ${m.nombre} borrados`,
      deshacer: async () => {
        await m.cajon.cambiar(() => eran);
        if (m.conNombre) await ajustes.cambiar((a) => ({ ...a, nombre }));
      },
    });
    if (ok) alCerrar();
  };
  return (
    <Confirmar titulo={`Borrar los datos de ${m.nombre}`} accion="Borrar los datos" peligro alAceptar={borrar} alCerrar={alCerrar}>
      <p>{dice} Después no hay cómo recuperarlo, a menos que tengas una copia.</p>
      {luego && <p>{luego}</p>}
      {hay.length > 0 && (
        <button type="button" className="boton boton-suave" onClick={() => copiar()}>
          Guardar una copia antes
        </button>
      )}
    </Confirmar>
  );
}
