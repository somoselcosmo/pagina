import { cuantos, enLista, sinTildes } from '../../../base/formato';
import Hoja from '../avocado/componentes/Hoja';
import Icono from '../avocado/componentes/Icono';
import { marcarEnCasa } from './cambios';
import { hayEnCasa, leFalta } from './compras';
import { COSAS, PASILLOS, type IdCosa } from './cosas';
import { cualDia, datosDe } from './decir';
import { Plato } from './Dibujos';
import type { Grupo, Receta } from './receta';
import { useTaller } from './taller';

export type Filtro = Grupo | 'todas' | 'tengo';
const FILTROS: readonly (readonly [Filtro, string])[] = [
  ['todas', 'Todas'], ['tengo', 'Con lo que tengo'], ['mias', 'Las mías'], ['sopas', 'Sopas'], ['secos', 'Platos fuertes'], ['granos', 'Granos'], ['desayunos', 'Desayunos'],
];

export interface Busqueda {
  texto: string;
  filtro: Filtro;
}

interface Props {
  busqueda: Busqueda;
  alBuscar: (b: Busqueda) => void;
  /** Si se está escogiendo el plato de un día */
  para: string | null;
  alNoEscoger: () => void;
  alAbrir: (r: Receta) => void;
  alEscribir: () => void;
  /** Abre la hoja de lo que hay en la casa */
  alMarcar: () => void;
}

const loQueFalta = (faltan: readonly { nombre: string }[]) => {
  if (!faltan.length) return 'Tienes todo';
  return faltan.length < 3 ? `Te falta${faltan.length > 1 ? 'n' : ''} ${enLista(faltan.map((x) => x.nombre.toLowerCase()))}` : `Te faltan ${faltan.length} cosas`;
};

export default function VerRecetas({ busqueda: { texto, filtro }, alBuscar, para, alNoEscoger, alAbrir, alEscribir, alMarcar }: Props) {
  const { datos, recetas, hoy } = useTaller();
  const busca = sinTildes(texto);
  const tiene = (r: Receta) => !busca || [r.nombre, ...r.lleva.map((x) => x.nombre)].some((t) => sinTildes(t).includes(busca));
  let l = [...recetas.values()].filter((r) => tiene(r) && (filtro === 'todas' || filtro === 'tengo' || r.grupo === filtro)).map((r) => ({ r, faltan: leFalta(datos, r, hoy) }));
  if (filtro === 'tengo') l = l.toSorted((a, b) => a.faltan.length - b.faltan.length).slice(0, 8);
  const hay = Object.keys(COSAS).filter((id) => COSAS[id as IdCosa].pasillo && hayEnCasa(datos, { clave: id, pasillo: COSAS[id as IdCosa].pasillo! }, hoy)).length;

  return (
    <>
      {para && (
        <div className="co-para">
          <span>Escoge para {cualDia(para, hoy)}</span>
          <button className="boton-icono" onClick={alNoEscoger} aria-label="Ya no">
            <Icono nombre="cerrar" />
          </button>
        </div>
      )}
      <label className="buscador">
        <Icono nombre="buscar" tamano={22} />
        <input type="search" placeholder="Un plato, o algo que tengas" aria-label="Buscar recetas" value={texto} autoComplete="off" enterKeyHint="search" onChange={(e) => alBuscar({ texto: e.target.value, filtro })} />
      </label>
      <div className="chips co-chips" role="group" aria-label="Qué recetas ver">
        {FILTROS.filter(([id]) => id !== 'mias' || datos.recetas.length).map(([id, nombre]) => (
          <button key={id} className={`chip ${filtro === id ? 'activa' : ''}`} aria-pressed={filtro === id} onClick={() => alBuscar({ texto, filtro: id })}>
            {nombre}
          </button>
        ))}
      </div>
      {filtro === 'tengo' && (
        <button className="boton-secundario co-en-casa" onClick={alMarcar}>
          {hay ? `En tu casa hay ${cuantos(hay, 'cosa', 'cosas')}` : 'Marcar lo que hay en mi casa'}
        </button>
      )}
      {l.length ? (
        <ul className="co-platos">
          {l.map(({ r, faltan }) => (
            <li key={r.id}>
              <button onClick={() => alAbrir(r)}>
                <Plato receta={r} />
                <b>{r.nombre}</b>
                {filtro === 'tengo' ? <small className={faltan.length < 3 ? 'co-casi' : undefined}>{loQueFalta(faltan)}</small> : <small>{datosDe(r)}</small>}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="co-nada">
          <h2>{texto ? `No hay recetas con «${texto.trim()}»` : 'Todavía no hay recetas aquí'}</h2>
          <p className="suave">Prueba con un ingrediente, o escribe la tuya.</p>
        </div>
      )}
      <div className="co-debajo">
        <button className="boton-secundario" onClick={alEscribir}>
          <Icono nombre="mas" />
          Escribir una receta mía
        </button>
      </div>
    </>
  );
}

/** Lo que hay en la casa, de lo que llevan las recetas. */
export function EnCasa({ alCerrar }: { alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useTaller();
  return (
    <Hoja titulo="¿Qué hay en tu casa?" subtitulo="Lo fresco se desmarca solo a la semana." alCerrar={alCerrar} pie={<button className="boton-principal" onClick={alCerrar}>Listo</button>}>
      {PASILLOS.map(([pasillo, nombre]) => {
        const suyas = (Object.keys(COSAS) as IdCosa[]).filter((id) => COSAS[id].pasillo === pasillo);
        return suyas.length ? (
          <section key={pasillo}>
            <h3 className="etiqueta">{nombre}</h3>
            <div className="chips envolver co-marcables">
              {suyas.map((id) => {
                const hay = hayEnCasa(datos, { clave: id, pasillo }, hoy);
                return (
                  <button key={id} className={`chip ${hay ? 'activa' : ''}`} aria-pressed={hay} onClick={() => void cambiar((c) => marcarEnCasa(c, id, hay ? null : hoy))}>
                    {COSAS[id].nombre}
                  </button>
                );
              })}
            </div>
          </section>
        ) : null;
      })}
    </Hoja>
  );
}
