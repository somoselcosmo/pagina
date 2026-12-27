import { Fragment, useRef, useState } from 'react';
import { useDatosDeAqui } from '../../base/copia';
import { useDespedir } from '../../base/movimiento';
import { useAhora } from '../../base/useHoy';
import { modulo, type IdModulo } from '../../modulos/catalogo';
import type { Paquete, Pendiente } from '../../modulos/ficha';
import { usePaquetes } from '../../modulos/paquetes';
import Sello from '../../modulos/Sello';
import { useGuardar } from '../../piezas/avisos';
import Icono from '../../piezas/Icono';
import { cuantasSeVen, enOrden, type DeHoy } from './hoy';

/** Las que caben sin que el panal se vaya de la pantalla. */
const CABEN = innerHeight >= 800 ? 3 : 2;

interface Props {
  hoy: string;
  modulos: readonly IdModulo[];
  /** Mientras se ordena el panal, aquí no se toca nada */
  quieto: boolean;
  alAbrir: (id: IdModulo, vista?: string) => void;
  alAnotar: (id: IdModulo) => void;
}

/** Lo que falta hoy, de todos los módulos, para resolverlo ahí mismo. Cada módulo dice lo suyo en su paquete (`paraHoy`). */
export default function LoDeHoy({ hoy, modulos, quieto, alAbrir, alAnotar }: Props) {
  const paquetes = usePaquetes(modulos);
  const datos = useDatosDeAqui();
  const ahora = useAhora();
  const guardar = useGuardar();
  const [todas, setTodas] = useState(false);

  /** Si un módulo se enreda con lo suyo, lo de los demás sale igual. */
  function preguntar<T>(id: IdModulo, que: (p: Paquete) => T | undefined, nada: T): T {
    try {
      return que(paquetes.get(id)!) ?? nada;
    } catch (e) {
      console.error(`Lo de hoy, en ${modulo(id).nombre}:`, e);
      return nada;
    }
  }
  const listos = modulos.filter((id) => paquetes.has(id));
  const filas = enOrden(listos.map((de) => preguntar<Pendiente[]>(de, (p) => p.paraHoy?.(datos[de], hoy, ahora), []).map((x) => ({ ...x, de }))));
  const seVen = todas ? filas.length : cuantasSeVen(filas.length, CABEN);
  const otras = filas.length - cuantasSeVen(filas.length, CABEN);

  /** Las que siguen faltando: una que ya no está aquí se resolvió, y se ve salir. */
  const faltan = useRef(new Set<string>());
  faltan.current = new Set(filas.map(clave));

  // Ánimo no tiene nada pendiente: si es el único, aquí no hay nada que decir.
  if (!listos.some((id) => paquetes.get(id)!.paraHoy || paquetes.get(id)!.Marcas)) return null;

  const resolver = ({ de, hacer, aviso, ir }: DeHoy) => {
    if (!hacer) {
      ir?.antes?.();
      return ir?.anotar ? alAnotar(de) : alAbrir(de, ir?.vista);
    }
    const { cajon } = modulo(de);
    const { sinCambio } = paquetes.get(de)!;
    let [antes, despues] = [cajon.valor(), cajon.valor()];
    void guardar(() => cajon.cambiar((d) => (despues = hacer((antes = d)))), { texto: aviso ?? 'Listo', deshacer: sinCambio && (() => cajon.cambiar((d) => sinCambio(d, antes, despues))) });
  };
  const porMarcar = listos.map((id) => preguntar(id, (p) => p.porMarcar?.(datos[id], hoy), '')).find(Boolean);
  return (
    <section className="tarjeta lo-de-hoy" aria-label="Lo de hoy" inert={quieto}>
      {!filas.length && (
        <p className="nada-hoy">
          {!porMarcar && <Icono nombre="listo" tamano={22} grosor={2.6} />}
          {porMarcar || 'No falta nada por hoy.'}
        </p>
      )}
      <ul className="filas afuera">
        {filas.slice(0, seVen).map((x) => (
          <Fila key={clave(x)} x={x} seFue={() => !faltan.current.has(clave(x))} alResolver={() => resolver(x)} />
        ))}
      </ul>
      {otras > 0 && (
        <button type="button" className="ver-otras" aria-expanded={todas} onClick={() => setTodas(!todas)}>
          {todas ? 'Ver menos' : `Ver las otras ${otras}`} <Icono nombre="abrir" tamano={18} grosor={2.6} />
        </button>
      )}
      {listos.map((id) => {
        const { Marcas } = paquetes.get(id)!;
        return <Fragment key={id}>{Marcas && <Marcas hoy={hoy} alAbrir={() => alAbrir(id)} />}</Fragment>;
      })}
    </section>
  );
}

const clave = (x: DeHoy) => `${x.de} ${x.id}`;

function Fila({ x, seFue, alResolver }: { x: DeHoy; seFue: () => boolean; alResolver: () => void }) {
  const li = useRef<HTMLLIElement>(null);
  useDespedir(li, seFue);
  return (
    <li ref={li}>
      <Sello de={x.aLapiz ? 'yo' : x.de} id={x.id} />
      <div>
        <b>{x.que}</b>
        {x.dato && <small className={x.mal && 'mal'}>{x.dato}</small>}
      </div>
      {/* El botón va con los colores de su módulo. */}
      <span className={`modulo-${x.de}`}>
        <button type="button" className="boton boton-suave boton-corto" onClick={alResolver} aria-label={x.que.startsWith(x.boton) ? x.que : `${x.boton}: ${x.que}`}>
          {x.boton}
        </button>
      </span>
    </li>
  );
}
