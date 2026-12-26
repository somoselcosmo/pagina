import { useEffect, useState } from 'react';
import { fechaCercana } from '../base/fechas';
import { useHoy } from '../base/useHoy';
import Personaje from '../modulos/dibujos/Personaje';
import { NOVEDADES, sinVer, type Novedad } from '../novedades';
import Hoja from './Hoja';
import Icono from './Icono';

/** La última versión de la que se vieron las novedades en este celular. */
const VISTA = 'novedades-vistas';
const AHORA = NOVEDADES[0].version;

function leerVista(): string | null {
  try {
    return localStorage.getItem(VISTA);
  } catch {
    return AHORA; // si no se puede guardar, el punto no se queda prendido para siempre
  }
}

function guardarVista() {
  try {
    localStorage.setItem(VISTA, AHORA);
  } catch {
    /* no se puede guardar: tampoco sale el punto */
  }
}

/** La campana de Inicio: lo que trajo cada versión. Tiene un punto si hay una que no se ha visto. */
export default function Campana({ estrena }: { /** Todavía no usa la app: para esa persona nada es nuevo */ estrena: boolean }) {
  const [nuevas, setNuevas] = useState(() => {
    const vista = leerVista();
    return estrena && !vista ? [] : sinVer(vista);
  });
  const [abierta, setAbierta] = useState(false);
  useEffect(() => {
    if (estrena && !leerVista()) guardarVista();
  }, [estrena]);
  const hay = nuevas.length > 0 && !abierta;
  return (
    <>
      <button
        type="button"
        className={`boton-icono campana${hay ? ' con-nuevas' : ''}`}
        aria-label={hay ? 'Novedades: hay algo que no has visto' : 'Novedades'}
        onClick={() => {
          guardarVista();
          setAbierta(true);
        }}
      >
        <Icono nombre="campana" />
      </button>
      {abierta && (
        <Hoja
          titulo="Novedades"
          subtitulo="Lo que trae cada versión"
          alCerrar={() => {
            setAbierta(false);
            setNuevas([]);
          }}
        >
          <ul className="novedades">
            {NOVEDADES.map((n, i) => (
              <Version key={n.version} n={n} nueva={nuevas.includes(n.version)} abierta={!i || nuevas.includes(n.version)} />
            ))}
          </ul>
        </Hoja>
      )}
    </>
  );
}

/** Lo de una versión. Las que ya se vieron vienen recogidas, y se abren con un toque. */
function Version({ n, nueva, abierta }: { n: Novedad; nueva: boolean; abierta: boolean }) {
  const hoy = useHoy();
  return (
    <li>
      <details open={abierta} className={n.modulo && `modulo-${n.modulo}`}>
        <summary>
          <span className="novedad-dibujo">
            {n.modulo ? (
              <Personaje de={n.modulo} estado="puesto" />
            ) : (
              <span className="ficha">
                <Icono nombre={n.icono} tamano={22} />
              </span>
            )}
          </span>
          <span className="novedad-nombre">
            <b>
              {n.titulo}
              {nueva && <span className="nuevo">Nuevo</span>}
            </b>
            <small>
              {fechaCercana(n.fecha, hoy)}, {`versión\u00a0${n.version}`}
            </small>
          </span>
          <Icono nombre="abrir" tamano={20} grosor={2.4} />
        </summary>
        <ul>
          {n.cosas.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </details>
    </li>
  );
}
