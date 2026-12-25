import Icono from '../../piezas/Icono';
import { useCasa } from './contexto';
import { sugeridos } from './cuentas';
import Pastillas from './Pastillas';
import type { Tarea } from './tipos';

interface Props {
  tarea: Tarea;
  valor: string;
  alEscoger: (quien: string) => void;
  /** Quién fue, si ya no está en la nevera */
  era?: string;
}

/** Quién lo hizo: yo, los que se suelen llamar para eso y, con el +, cualquier otro. */
export default function Quien({ tarea, valor, alEscoger, era }: Props) {
  const { datos, abrir } = useCasa();
  const primeros = sugeridos(datos, tarea);
  const otro = datos.contactos.find((c) => c.id === valor);
  if (otro && !primeros.includes(otro)) primeros.push(otro);
  const buscar = () => abrir(datos.contactos.length > primeros.length ? { que: 'quien', menos: primeros.map((c) => c.id), alEscoger } : { que: 'telefono', alGuardar: alEscoger });
  return (
    <Pastillas
      etiqueta="Quién lo hizo"
      opciones={[{ id: 'yo', texto: 'Yo' }, ...primeros.map((c) => ({ id: c.id, texto: c.nombre })), ...(era ? [{ id: '', texto: era }] : [])]}
      valor={valor}
      alEscoger={alEscoger}
    >
      <button type="button" className="v-otra" onClick={buscar} aria-label="Otra persona">
        <Icono nombre="mas" tamano={20} />
      </button>
    </Pastillas>
  );
}
