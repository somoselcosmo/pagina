import { useEffect, useRef, useState } from 'react';
import { ajustes, ponerModulo, quitarModulo } from '../base/ajustes';
import { useCajon } from '../base/cajon';
import { useDatosDeAqui } from '../base/copia';
import { tomarPendiente } from '../base/version';
import { MODULOS, modulo, type IdModulo, type Modulo } from '../modulos/catalogo';
import BorrarAlimentacion from '../modulos/alimentacion/HojaBorrar';
import { estaVacio } from '../modulos/alimentacion/leer';
import Personaje from '../modulos/dibujos/Personaje';
import BorrarFinanzas from '../modulos/finanzas/HojaBorrar';
import { sinTocar } from '../modulos/finanzas/leer';
import { agregarModulo, useAgregando } from '../modulos/paquetes';
import { useGuardar } from '../piezas/avisos';
import Hoja from '../piezas/Hoja';
import Icono from '../piezas/Icono';

export default function Tienda({ alAbrir }: { alAbrir: (id: IdModulo) => void }) {
  const a = useCajon(ajustes);
  const guardar = useGuardar();
  const guardarNuevo = useGuardar(); // bajar un módulo puede demorarse, y mientras tanto lo demás sigue sirviendo
  const bajando = useAgregando();
  const [viendo, setViendo] = useState<IdModulo | null>(null);

  const aqui = useRef(true); // si la persona se va a otra pantalla, la app no se recarga sola

  /** Primero baja completo y después se agrega: nunca queda puesto a medias. */
  const agregar = (m: Modulo, primeraVez = true) =>
    guardarNuevo(() => agregarModulo(m.id, primeraVez, () => aqui.current), { texto: `${m.nombre} ya está en Inicio` });
  useEffect(() => {
    aqui.current = true;
    const id = tomarPendiente();
    if (id) agregar(modulo(id), false);
    return () => {
      aqui.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const quitar = async (m: Modulo) => {
    const ok = await guardar(() => ajustes.cambiar((x) => quitarModulo(x, m.id)), {
      texto: `Quitaste ${m.nombre}. Sus datos siguen guardados`,
      deshacer: () => ajustes.cambiar((x) => ponerModulo(x, m.id)),
    });
    if (ok) setViendo(null);
  };

  return (
    <>
      <header className="cabeza">
        <h1>Tienda</h1>
      </header>
      <main className="contenido pila">
        <p className="entrada">Agrega solo los módulos que vayas a usar. Los puedes quitar cuando quieras.</p>
        {MODULOS.map((m) => {
          const puesto = a.modulos.includes(m.id);
          return (
            <section key={m.id} className={`tarjeta en-tienda modulo-${m.id}`} aria-labelledby={`m-${m.id}`}>
              <div className="escena">
                <Personaje de={m.id} estado={puesto ? 'puesto' : bajando === m.id ? 'bajando' : 'boceto'} />
              </div>
              <div className="modulo-datos">
                <h2 id={`m-${m.id}`}>{m.nombre}</h2>
                <p>{m.frase}</p>
                <div className="fila-botones">
                  {m.estado === 'pronto' ? (
                    <span className="pronto">Pronto</span>
                  ) : puesto ? (
                    <button type="button" className="boton aparece" key="abrir" onClick={() => alAbrir(m.id)} aria-label={`Abrir ${m.nombre}`}>
                      Abrir
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="boton aparece"
                      key="agregar"
                      disabled={!!bajando}
                      onClick={() => agregar(m)}
                      aria-label={`${bajando === m.id ? 'Bajando' : 'Agregar'} ${m.nombre}`}
                    >
                      {bajando === m.id ? 'Bajando…' : 'Agregar'}
                    </button>
                  )}
                  <button type="button" className="boton boton-suave" onClick={() => setViendo(m.id)} aria-label={`Ver qué trae ${m.nombre}`}>
                    Ver qué trae
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </main>
      {viendo && (
        <Ficha
          m={modulo(viendo)}
          puesto={a.modulos.includes(viendo)}
          bajando={bajando === viendo}
          alAgregar={() => agregar(modulo(viendo))}
          alAbrir={() => alAbrir(viendo)}
          alQuitar={() => quitar(modulo(viendo))}
          alCerrar={() => setViendo(null)}
        />
      )}
    </>
  );
}

interface PropsFicha {
  m: Modulo;
  puesto: boolean;
  bajando: boolean;
  alAgregar: () => void;
  alAbrir: () => void;
  alQuitar: () => void;
  alCerrar: () => void;
}

/** Todo lo que conviene saber de un módulo antes de agregarlo, y cómo quitarlo. */
function Ficha({ m, puesto, bajando, alAgregar, alAbrir, alQuitar, alCerrar }: PropsFicha) {
  const [borrando, setBorrando] = useState(false);
  const datos = useDatosDeAqui();
  // Solo con el permiso de Alimentación ya hay algo que borrar.
  const conDatos = { finanzas: !sinTocar(datos.finanzas), alimentacion: !estaVacio(datos.alimentacion) || !!datos.alimentacion.permiso }[m.id];
  const HojaBorrar = m.id === 'finanzas' ? BorrarFinanzas : BorrarAlimentacion;
  return (
    <Hoja
      titulo={m.nombre}
      clase={`modulo-${m.id}`}
      cabeza={
        <div className="cabeza-detalle">
          <Personaje de={m.id} estado={puesto ? 'puesto' : bajando ? 'bajando' : 'boceto'} />
          <div>
            <h2>{m.nombre}</h2>
            <p className="suave">{m.frase}</p>
          </div>
        </div>
      }
      alCerrar={alCerrar}
      pie={
        m.estado === 'listo' && (
          <button type="button" className="boton" disabled={bajando} onClick={puesto ? alAbrir : alAgregar}>
            {puesto ? 'Abrir' : bajando ? 'Bajando…' : 'Agregar'}
          </button>
        )
      }
    >
      <section>
        <h3>Qué hace</h3>
        <ul className="lista-hace">
          {m.hace.map((h) => (
            <li key={h}>
              <Icono nombre="listo" tamano={20} /> {h}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3>Qué guarda</h3>
        <p>{m.guarda}</p>
      </section>
      <p className="ayuda">{m.estado === 'listo' ? 'Se baja una sola vez. Después funciona sin internet.' : 'Todavía lo estamos haciendo.'}</p>
      {(puesto || conDatos) && (
        <div className="acciones-ficha">
          {puesto && (
            <button type="button" className="boton boton-suave" onClick={alQuitar}>
              Quitar de Inicio
            </button>
          )}
          {conDatos && (
            <button type="button" className="boton boton-suave texto-peligro" onClick={() => setBorrando(true)}>
              Borrar sus datos
            </button>
          )}
          <p className="ayuda">Quitarlo no borra tus datos: si lo agregas otra vez, siguen ahí.</p>
        </div>
      )}
      {borrando && <HojaBorrar alCerrar={() => setBorrando(false)} />}
    </Hoja>
  );
}
