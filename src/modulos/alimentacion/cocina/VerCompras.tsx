import { useState } from 'react';
import { enLista } from '../../../base/formato';
import Icono from '../avocado/componentes/Icono';
import { hayEnCasa, type Falta } from './compras';
import { COSAS, esCosa, PASILLOS } from './cosas';
import { BASICO, EN_CASI_TODAS } from './despensa';
import { Cosita, Trazo } from './Dibujos';
import type { Recetario } from './recetas';
import { useTaller } from './taller';

interface Props {
  lista: readonly Falta[];
  recetas: Recetario;
  /** Pasa lo que falta a Mercado. null si ese módulo no está agregado */
  alPasar: (() => void) | null;
  alMenu: () => void;
  /** Lo que siempre hay en la casa, y lo que no */
  alBasico: (hay: readonly string[], no: readonly string[]) => void;
}

const dice = ({ como, cuanto, para }: Falta) => {
  if (como === 'casa') return 'Ya hay en casa';
  if (como === 'pedido') return `Ya está en Mercado${cuanto && `: ${cuanto}`}`;
  return `${cuanto && `${cuanto}, `}para ${enLista(para)}`;
};

/** Lo que falta para el menú, por pasillos. */
export default function VerCompras({ lista, recetas, alPasar, alMenu, alBasico }: Props) {
  const { datos, marcar } = useTaller();
  /** El de las cosas de siempre, o el de la receta propia que la lleva */
  const dibujoDe = (clave: string) => (esCosa(clave) ? COSAS[clave].dibujo : [...recetas.values()].flatMap((r) => r.lleva).find((x) => x.compra(1).some((y) => y.clave === clave))?.dibujo) ?? 'libre';
  if (!lista.length) {
    return (
      <div className="co-nada">
        <Cosita dibujo="agua" tamano={84} />
        <h2>Todavía no hay qué comprar</h2>
        <p className="suave">Pon platos en el menú y aquí aparece todo lo que llevan, sumado.</p>
        <button className="boton-principal" onClick={alMenu}>
          Ir al menú
        </button>
      </div>
    );
  }
  return (
    <>
      {!datos.basico && <Basico alListo={alBasico} />}
      <p className="suave">Marca lo que ya hay en tu casa.{alPasar && ' Lo demás pasa a la lista de Mercado.'}</p>
      {PASILLOS.map(([pasillo, nombre]) => {
        const suyas = lista.filter((x) => x.pasillo === pasillo);
        return suyas.length ? (
          <section className="co-bloque" key={pasillo}>
            <h2>{nombre}</h2>
            <ul className="co-lista">
              {suyas.map((x) => (
                <li key={x.clave}>
                  <button aria-pressed={x.como === 'casa'} onClick={() => marcar([x.clave], x.como !== 'casa')}>
                    <Cosita dibujo={dibujoDe(x.clave)} />
                    <span className="co-n">
                      <b>{x.nombre}</b>
                      <small>{dice(x)}</small>
                    </span>
                    <span className="co-marca">
                      <Icono nombre="check" tamano={18} grosor={3} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null;
      })}
      {lista.some((x) => x.como === 'pedido') && !lista.some((x) => x.como === 'falta') && <p className="co-aclara">Si cambias el menú, aquí aparece solo lo nuevo.</p>}
      {!alPasar && <p className="co-aclara">Con el módulo Mercado, esta lista pasa allá de un solo toque.</p>}
    </>
  );
}

/** Una sola vez: lo que siempre hay se marca todo junto, y no se vuelve a pedir. */
function Basico({ alListo }: { alListo: Props['alBasico'] }) {
  const { datos, hoy } = useTaller();
  const [hay, setHay] = useState<readonly string[]>(() => BASICO.filter((id) => EN_CASI_TODAS.includes(id) || hayEnCasa(datos, { clave: id, pasillo: 'despensa' }, hoy)));
  return (
    <section className="co-basico" aria-labelledby="co-basico">
      <h2 id="co-basico">¿Qué hay siempre en tu casa?</h2>
      <p className="suave">Solo te lo pregunto una vez. No se pide hasta que lo desmarques.</p>
      <div className="chips envolver co-marcables">
        {BASICO.map((id) => {
          const si = hay.includes(id);
          return (
            <button key={id} className={`chip ${si ? 'activa' : ''}`} aria-pressed={si} onClick={() => setHay(si ? hay.filter((x) => x !== id) : [...hay, id])}>
              {COSAS[id].nombre}
            </button>
          );
        })}
      </div>
      <button className="boton-secundario" onClick={() => alListo(hay, BASICO.filter((id) => !hay.includes(id) && hayEnCasa(datos, { clave: id, pasillo: 'despensa' }, hoy)))}>
        {hay.length ? 'Esto siempre hay' : 'Nada de esto'}
      </button>
    </section>
  );
}

/** El botón fijo de abajo. */
export function PieCompras({ faltan, alPasar }: { faltan: number; alPasar: () => void }) {
  return (
    <div className="co-pie">
      <button className="boton-principal" onClick={alPasar} disabled={!faltan}>
        <Trazo nombre="bolsa" />
        {faltan ? `Pasar ${faltan === 1 ? 'una cosa' : `${faltan} cosas`} a Mercado` : 'Todo está listo'}
      </button>
    </div>
  );
}
