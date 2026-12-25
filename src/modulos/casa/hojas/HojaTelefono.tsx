import { useRef, useState } from 'react';
import { limpiar, nuevoId } from '../../../base/formato';
import { CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Pie from '../../../piezas/Pie';
import { ponerContacto, quitarContacto } from '../cambios';
import { useCasa } from '../contexto';
import { paraLlamar } from '../cuentas';
import { Iman } from '../Imanes';
import { OFICIOS } from '../surtido';
import { LARGO, OFICIO_IDS, type IdOficio } from '../tipos';

interface Props {
  /** Sin él, es uno nuevo */
  id?: string;
  alGuardar?: (contacto: string) => void;
  alCerrar: () => void;
}

/** Poner un teléfono en la nevera, o corregirlo. */
export default function HojaTelefono({ id: cual, alGuardar, alCerrar }: Props) {
  const { datos, cambiar, cerrarTodo } = useCasa();
  // Lo que se corrige se queda como estaba al abrir, aunque se quite.
  const [era] = useState(() => datos.contactos.find((c) => c.id === cual));
  const [id] = useState(() => era?.id ?? nuevoId());
  const [oficio, setOficio] = useState<IdOficio | undefined>(era?.oficio);
  const [nombre, setNombre] = useState(era?.nombre ?? '');
  const [telefono, setTelefono] = useState(era?.telefono ?? '');
  const [reviso, setReviso] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const [faltaNombre, malTelefono] = [!limpiar(nombre), !!limpiar(telefono) && paraLlamar(telefono).length < 3];

  const guardar = async () => {
    setReviso(true);
    if (faltaNombre) campo.current?.focus();
    if (faltaNombre || malTelefono) return;
    if (await cambiar((d) => ponerContacto(d, { id, oficio: oficio ?? 'otro', nombre, telefono }), era ? 'Quedó corregido' : 'Quedó en la nevera')) {
      alGuardar?.(id);
      alCerrar();
    }
  };
  const quitar = async () => {
    if (await cambiar((d) => quitarContacto(d, id), `${era!.nombre} ya no está en la nevera`)) cerrarTodo();
  };
  return (
    <Hoja
      titulo={era ? 'Corregir' : 'Un teléfono'}
      subtitulo={era?.nombre}
      clase="modulo-casa"
      alCerrar={alCerrar}
      aMedias={nombre !== (era?.nombre ?? '') || telefono !== (era?.telefono ?? '') || oficio !== era?.oficio}
      pie={<Pie texto="Guardar" alGuardar={guardar} eliminar={era && { etiqueta: 'Quitar de la nevera', accion: quitar }} />}
    >
      <div className="v-oficios" role="group" aria-label="Qué hace">
        {OFICIO_IDS.map((o) => (
          <button type="button" key={o} aria-pressed={o === oficio} onClick={() => setOficio(o)}>
            <Iman oficio={o} />
            {OFICIOS[o]}
          </button>
        ))}
      </div>
      <CampoTexto etiqueta="Nombre" valor={nombre} alCambiar={setNombre} maximo={LARGO.nombre} campo={campo} error={reviso && faltaNombre ? 'Escribe cómo se llama.' : ''} />
      <CampoTexto etiqueta="Teléfono" valor={telefono} alCambiar={setTelefono} maximo={LARGO.telefono} esTelefono error={reviso && malTelefono ? 'A ese teléfono le faltan números.' : ''} />
    </Hoja>
  );
}
