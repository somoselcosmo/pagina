/*
 * El permiso para los datos de salud: qué se guarda, para qué, quién lo ve, y que se puede quitar. Las dos casillas las marca la persona.
 * Sale una sola vez, encima de todo, cuando algo llama a `pedirPermiso`. Si cambia lo que dice, hay que subir TEXTO_PERMISO.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { contestar, seContesto } from '../base/permiso';
import { useCapa } from '../base/useCapa';
import { A_LA_VISTA, type Modulo } from '../modulos/catalogo';
import Personaje from '../modulos/dibujos/Personaje';
import { useGuardar } from '../piezas/avisos';
import Casilla from '../piezas/Casilla';
import Hoja from '../piezas/Hoja';
import { LoImportante } from '../piezas/Instrucciones';

export const SENSIBLES = A_LA_VISTA.filter((m) => m.sensible);
const LIBRES = A_LA_VISTA.filter((m) => !m.sensible);
const Dibujos = ({ de }: { de: readonly Modulo[] }) => (
  <ul className="permiso-modulos">
    {de.map((m) => (
      <li key={m.id} className={`modulo-${m.id}`}>
        <Personaje de={m.id} estado="puesto" />
        {m.nombre}
      </li>
    ))}
  </ul>
);
const QUE = [
  ['libreta', 'Qué se guarda', 'Lo que tú anotes: tu peso y tus medidas, lo que comes, cómo duermes, cómo te sientes, lo que tomas y lo que estás dejando. Son datos de salud.'],
  ['metas', 'Para qué', 'Para mostrarte cómo vas y calcular tus metas. Nada más.'],
  ['celular', 'Quién lo ve', 'Solo tú. Se queda en este celular y no se manda a ninguna parte, a menos que tú saques una copia.'],
  ['basura', 'Puedes arrepentirte', 'Nada es obligatorio. En Ajustes lo borras todo o quitas este permiso cuando quieras.'],
] as const;

export default function Permiso() {
  const [si, setSi] = useState({ edad: false, acepta: false });
  const [falta, setFalta] = useState(false);
  const [no, setNo] = useState(false);
  const guardar = useGuardar();
  const cuerpo = useRef<HTMLElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => titulo.current?.focus({ preventScroll: true }), []);
  useCapa(true, 'hoja', () => {
    setNo(true);
    return true;
  });
  const responder = async (dado: boolean) => {
    if (await guardar(() => contestar(dado))) seContesto(dado);
  };
  const aceptar = () => {
    if (si.edad && si.acepta) return void responder(true);
    setFalta(true);
    requestAnimationFrame(() => cuerpo.current?.scrollTo({ top: cuerpo.current.scrollHeight, behavior: 'smooth' }));
  };
  return createPortal(
    <div className="permiso" role="dialog" aria-modal="true" aria-label="Tu permiso">
      <main className="ins-cuerpo" ref={cuerpo}>
        <h1 ref={titulo} tabIndex={-1}>
          Antes de empezar, tu permiso
        </h1>
        <p className="ins-dice">Vale para estos cuatro módulos, y se pide una sola vez.</p>
        <Dibujos de={SENSIBLES} />
        <LoImportante cosas={QUE} />
        <div className="permiso-casillas">
          <Casilla marcada={si.edad} alCambiar={(edad) => setSi({ ...si, edad })} error={falta && !si.edad ? 'Estos módulos son solo para mayores de 18.' : ''}>
            Tengo 18 años o más.
          </Casilla>
          <Casilla marcada={si.acepta} alCambiar={(acepta) => setSi({ ...si, acepta })} error={falta && !si.acepta ? 'Sin esto no se puede guardar nada.' : ''}>
            Acepto que la app guarde en este celular los datos de salud que yo anote.
          </Casilla>
        </div>
      </main>
      <footer className="ins-pie">
        <button type="button" className="boton" onClick={aceptar}>
          Dar permiso y seguir
        </button>
        <button type="button" className="enlace" onClick={() => setNo(true)}>
          Ahora no
        </button>
      </footer>
      {no && (
        <Hoja
          titulo="No pasa nada"
          subtitulo="Sin permiso puedes usar estos. Los otros te lo preguntan cuando los abras."
          alCerrar={() => setNo(false)}
          pie={
            <div className="pie-fila">
              <button type="button" className="boton boton-suave" onClick={() => setNo(false)}>
                Leer otra vez
              </button>
              <button type="button" className="boton" onClick={() => void responder(false)}>
                Seguir sin permiso
              </button>
            </div>
          }
        >
          <Dibujos de={LIBRES} />
        </Hoja>
      )}
    </div>,
    document.getElementById('hojas')!,
  );
}
