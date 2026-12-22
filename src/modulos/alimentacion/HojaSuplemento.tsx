import { useRef, useState } from 'react';
import { limpiar, nuevoId, sinTildes } from '../../base/formato';
import { Campos, CampoTexto } from '../../piezas/Campo';
import Hoja from '../../piezas/Hoja';
import Icono from '../../piezas/Icono';
import { LARGO, type Suplemento } from './tipos';

/** Solo nombres, para no escribirlos: la cantidad la pone la persona. */
const COMUNES = ['Creatina', 'Multivitamínico', 'Omega 3', 'Vitamina D', 'Magnesio', 'Colágeno'];

interface Props {
  suplemento?: Suplemento;
  /** Los que ya están en la lista */
  otros: Suplemento[];
  alGuardar: (s: Suplemento) => void;
  alQuitar: (s: Suplemento) => void;
  alCerrar: () => void;
}

export default function HojaSuplemento({ suplemento: s, otros, alGuardar, alQuitar, alCerrar }: Props) {
  const [id] = useState(() => s?.id ?? nuevoId());
  const [nombre, setNombre] = useState(s?.nombre ?? '');
  const [cantidad, setCantidad] = useState(s?.cantidad ?? '');
  const [error, setError] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const esta = (n: string) => otros.some((x) => x.id !== id && sinTildes(x.nombre) === sinTildes(n));
  const ideas = COMUNES.filter((c) => !esta(c));

  const guardar = () => {
    const n = limpiar(nombre);
    if (n && !esta(n)) return alGuardar({ id, nombre: n, cantidad: limpiar(cantidad) });
    setError(n ? 'Ese ya está en tu lista.' : 'Escribe el nombre del suplemento.');
    campo.current?.focus();
  };

  return (
    <Hoja
      titulo={s ? 'Cambiar suplemento' : 'Agregar suplemento'}
      subtitulo="Sale al final del diario para marcarlo cada día."
      alCerrar={alCerrar}
      aMedias={nombre !== (s?.nombre ?? '') || cantidad !== (s?.cantidad ?? '')}
      pie={
        <div className="pie-fila">
          {s && (
            <button type="button" className="boton boton-suave boton-solo-icono" onClick={() => alQuitar(s)} aria-label="Quitar de la lista">
              <Icono nombre="basura" />
            </button>
          )}
          <button type="button" className="boton" onClick={guardar}>
            {s ? 'Guardar cambios' : 'Agregar suplemento'}
          </button>
        </div>
      }
    >
      {!s && ideas.length > 0 && (
        <div className="opciones" role="group" aria-label="Los más comunes">
          {ideas.map((c) => (
            <button
              type="button"
              key={c}
              className="opcion"
              aria-pressed={nombre === c}
              onClick={() => {
                setNombre(c);
                setError('');
              }}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      <Campos alTerminar={guardar}>
        <CampoTexto
          etiqueta="Nombre"
          campo={campo}
          valor={nombre}
          alCambiar={(v) => {
            setNombre(v);
            setError('');
          }}
          maximo={LARGO.suplemento}
          error={error}
        />
        <CampoTexto etiqueta="Cuánto tomas (opcional)" valor={cantidad} alCambiar={setCantidad} maximo={LARGO.cantidad} ejemplo="5 g, 1 cápsula…" mayuscula={false} />
      </Campos>
      <p className="ayuda">La app solo lleva la cuenta: no recomienda suplementos ni cantidades. Los batidos de proteína tienen calorías: anótalos como comida.</p>
    </Hoja>
  );
}
