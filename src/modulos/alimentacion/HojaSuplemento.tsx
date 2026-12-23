import { useRef, useState } from 'react';
import { limpiar, nuevoId, sinTildes } from '../../base/formato';
import Hoja from '../../piezas/Hoja';
import Icono from './Icono';
import { LARGO, type Suplemento } from './tipos';

/** Solo nombres, para no escribirlos: la cantidad la pone la persona. */
const IDEAS = ['Creatina', 'Multivitamínico', 'Omega 3', 'Vitamina D', 'Magnesio', 'Colágeno'];

interface Props {
  /** null para agregar uno nuevo */
  suplemento: Suplemento | null;
  /** Los que ya están en la lista */
  lista: Suplemento[];
  alGuardar: (s: Suplemento) => void;
  alQuitar: (s: Suplemento) => void;
  alCerrar: () => void;
}

export default function HojaSuplemento({ suplemento: s, lista, alGuardar, alQuitar, alCerrar }: Props) {
  const [id] = useState(() => s?.id ?? nuevoId());
  const [nombre, setNombre] = useState(s?.nombre ?? '');
  const [cantidad, setCantidad] = useState(s?.cantidad ?? '');
  const [intento, setIntento] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const esta = (n: string) => lista.some((x) => x.id !== id && sinTildes(x.nombre) === sinTildes(n));
  const limpio = limpiar(nombre);
  const error = !limpio ? 'Escribe el nombre del suplemento.' : esta(limpio) ? 'Ese ya está en tu lista.' : '';
  // Las ideas que todavía no están en la lista.
  const ideas = s ? [] : IDEAS.filter((i) => !esta(i));

  const guardar = () => {
    if (!error) return alGuardar({ id, nombre: limpio, cantidad: limpiar(cantidad) });
    setIntento(true);
    campo.current?.focus();
  };

  return (
    <Hoja
      titulo={s ? 'Cambiar suplemento' : 'Agregar un suplemento'}
      alCerrar={alCerrar}
      aMedias={nombre !== (s?.nombre ?? '') || cantidad !== (s?.cantidad ?? '')}
      pie={
        <button type="button" className="av-boton-principal" onClick={guardar}>
          {s ? 'Guardar' : 'Agregar'}
        </button>
      }
    >
      {ideas.length > 0 && (
        <div className="av-chips av-envolver" role="group" aria-label="Ideas">
          {ideas.map((i) => (
            <button type="button" key={i} className={`av-chip ${nombre === i ? 'av-activa' : ''}`} aria-pressed={nombre === i} onClick={() => setNombre(i)}>
              {i}
            </button>
          ))}
        </div>
      )}
      <form
        className="av-formulario"
        onSubmit={(e) => {
          e.preventDefault();
          guardar();
        }}
        // «Siguiente» en el teclado pasa a la cantidad; en la cantidad, guarda.
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || !(e.target instanceof HTMLInputElement)) return;
          e.preventDefault();
          const campos = [...e.currentTarget.querySelectorAll('input')];
          const i = campos.indexOf(e.target);
          if (i < campos.length - 1) return campos[i + 1].focus();
          e.target.blur();
          guardar();
        }}
      >
        <label className="av-campo-etiqueta">
          <span>Nombre</span>
          <input
            ref={campo}
            className="av-campo"
            value={nombre}
            maxLength={LARGO.suplemento}
            enterKeyHint="next"
            autoComplete="off"
            autoCapitalize="sentences"
            placeholder="Ej. Creatina"
            onChange={(e) => setNombre(e.target.value)}
          />
          {intento && error && (
            <small className="av-error" role="alert">
              {error}
            </small>
          )}
        </label>
        <label className="av-campo-etiqueta">
          <span>Cuánto tomas (opcional)</span>
          <input
            className="av-campo"
            value={cantidad}
            maxLength={LARGO.cantidad}
            enterKeyHint="done"
            autoComplete="off"
            autoCapitalize="none"
            placeholder="Ej. 5 g, 1 cápsula"
            onChange={(e) => setCantidad(e.target.value)}
          />
        </label>
      </form>
      <p className="av-nota">Los batidos de proteína tienen calorías: anótalos como comida en Hoy.</p>
      {s && (
        <button type="button" className="av-boton-texto av-peligro" onClick={() => alQuitar(s)}>
          <Icono nombre="papelera" tamano={18} />
          Quitar de la lista
        </button>
      )}
    </Hoja>
  );
}
