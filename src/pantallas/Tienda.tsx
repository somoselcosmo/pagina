import { useState } from 'react';
import { ajustes, ponerModulo, quitarModulo } from '../base/ajustes';
import { useCajon } from '../base/cajon';
import { useDatosDeAqui } from '../base/copia';
import { MODULOS, modulo, type IdModulo, type Modulo } from '../modulos/catalogo';
import BorrarAlimentacion from '../modulos/alimentacion/HojaBorrar';
import { estaVacio } from '../modulos/alimentacion/leer';
import BorrarFinanzas from '../modulos/finanzas/HojaBorrar';
import { sinTocar } from '../modulos/finanzas/leer';
import { useGuardar } from '../piezas/avisos';
import Hoja from '../piezas/Hoja';
import Icono from '../piezas/Icono';

export default function Tienda({ alAbrir }: { alAbrir: (id: IdModulo) => void }) {
  const a = useCajon(ajustes);
  const guardar = useGuardar();
  const [viendo, setViendo] = useState<IdModulo | null>(null);

  const agregar = (m: Modulo) => guardar(() => ajustes.cambiar((x) => ponerModulo(x, m.id)), { texto: `${m.nombre} ya está en Inicio` });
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
      <main className="contenido">
        <p className="entrada">Agrega solo los módulos que vayas a usar. Los puedes quitar cuando quieras.</p>
        {MODULOS.map((m) => {
          const puesto = a.modulos.includes(m.id);
          return (
            <section key={m.id} className={`panel modulo-tienda modulo-${m.id}`} aria-labelledby={`m-${m.id}`}>
              <div className={`muestra${puesto ? ' puesta' : ''}`} aria-hidden="true" />
              <div className="modulo-datos">
                <h2 id={`m-${m.id}`}>{m.nombre}</h2>
                <p>{m.frase}</p>
                <div className="fila-botones">
                  {m.estado === 'pronto' ? (
                    <span className="pronto">Pronto</span>
                  ) : puesto ? (
                    <button type="button" className="boton" onClick={() => alAbrir(m.id)} aria-label={`Abrir ${m.nombre}`}>
                      Abrir
                    </button>
                  ) : (
                    <button type="button" className="boton" onClick={() => agregar(m)} aria-label={`Agregar ${m.nombre}`}>
                      Agregar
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
  alAgregar: () => void;
  alAbrir: () => void;
  alQuitar: () => void;
  alCerrar: () => void;
}

/** Todo lo que conviene saber de un módulo antes de agregarlo, y cómo quitarlo. */
function Ficha({ m, puesto, alAgregar, alAbrir, alQuitar, alCerrar }: PropsFicha) {
  const [borrando, setBorrando] = useState(false);
  const datos = useDatosDeAqui();
  // Solo con el permiso de Alimentación ya hay algo que borrar.
  const conDatos = { finanzas: !sinTocar(datos.finanzas), alimentacion: !estaVacio(datos.alimentacion) || !!datos.alimentacion.permiso }[m.id];
  const HojaBorrar = m.id === 'finanzas' ? BorrarFinanzas : BorrarAlimentacion;
  return (
    <Hoja
      titulo={m.nombre}
      subtitulo={m.frase}
      alCerrar={alCerrar}
      pie={
        m.estado === 'listo' && (
          <button type="button" className="boton" onClick={puesto ? alAbrir : alAgregar}>
            {puesto ? 'Abrir' : 'Agregar'}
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
      <p className="ayuda">{m.estado === 'listo' ? 'Funciona sin internet.' : 'Todavía lo estamos haciendo.'}</p>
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
          <p className="ayuda">Quitarlo solo lo esconde: si lo agregas otra vez, tus datos siguen ahí.</p>
        </div>
      )}
      {borrando && <HojaBorrar alCerrar={() => setBorrando(false)} />}
    </Hoja>
  );
}
