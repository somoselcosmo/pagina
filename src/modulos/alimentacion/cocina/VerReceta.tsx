import { useRef, useState } from 'react';
import Icono from '../avocado/componentes/Icono';
import Hoja from '../avocado/componentes/Hoja';
import { entero } from '../avocado/lib/formato';
import { useCapa } from '../avocado/lib/useCapa';
import { conPersonas, losDias, marcarEnCasa, platosDe } from './cambios';
import { juntas, tituloDia } from './decir';
import { Cosita, Plato, Trazo } from './Dibujos';
import type { Falta } from './compras';
import { duracion, kcalDe, type Receta } from './receta';
import { useTaller } from './taller';
import { TOPE } from './tipos';
import { useTitulo } from './useTitulo';

interface Props {
  receta: Receta;
  personas: number;
  /** El día del menú desde el que se abrió, o ''. Si es de un día, para cuántos queda ahí mismo */
  dia: string;
  alCambiarPersonas: (n: number) => void;
  /** Lo que se compra para ella: lo que hay, lo que falta y lo que ya se pidió */
  lista: readonly Falta[];
  /** Pasa a Mercado lo que falta. null si ese módulo no está agregado */
  alPasar: (() => void) | null;
  alPonerEn: (dia: string) => void;
  alCocinar: () => void;
  /** Cambiar una propia, o hacer una propia a partir de una de la app */
  alCambiar: () => void;
  alCerrar: () => void;
}

/** Una receta: para cuántos, lo que lleva y cómo se hace. */
export default function VerReceta({ receta: r, personas: n, dia, lista, alCambiarPersonas, alPasar, alPonerEn, alCocinar, alCambiar, alCerrar }: Props) {
  const { datos, hoy, cambiar } = useTaller();
  const [escoge, setEscoge] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  useTitulo(titulo);
  useCapa(true, alCerrar);
  const kcal = kcalDe(r);
  const faltan = lista.filter((x) => x.como === 'falta').length;
  const como = (clave: string) => lista.find((x) => x.clave === clave)?.como;

  return (
    <div className="pantalla-completa co-llena">
      <header className="co-cabeza">
        <button className="boton-icono" onClick={alCerrar} aria-label="Volver">
          <Icono nombre="atras" />
        </button>
        <button className="boton-texto" onClick={alCambiar}>
          <Icono nombre="lapiz" tamano={18} />
          {r.mia ? 'Cambiarla' : 'Hacerla a mi manera'}
        </button>
      </header>
      <div className="co-rueda">
        <div className="co-grande">
          <Plato receta={r} />
          <h1 ref={titulo} tabIndex={-1}>
            {r.nombre}
          </h1>
          <p className="co-datos">
            {r.minutos > 0 && (
              <span>
                <Trazo nombre="reloj" tamano={19} />
                {duracion(r.minutos)}
              </span>
            )}
            {kcal !== null && (
              <span>
                <Icono nombre="racha" tamano={19} />
                {entero(kcal)} kcal cada plato
              </span>
            )}
          </p>
        </div>
        <section className="co-bloque">
          <h2>¿Para cuántos?</h2>
          <Cuantos receta={r} n={n} alCambiar={alCambiarPersonas} />
        </section>
        {r.lleva.length > 0 && (
          <section className="co-bloque">
            <h2>Lo que lleva</h2>
            <ul className="co-lista">
              {r.lleva.map((x) => {
                const claves = x.compra(n).map((y) => y.clave);
                const hay = claves.every((y) => como(y) === 'casa');
                const dice = hay ? 'Hay en casa' : claves.every((y) => como(y) !== 'falta') && 'Ya está en Mercado';
                // El agua no se compra: no hay qué marcar.
                return (
                  <li key={x.id}>
                    {claves.length ? (
                      <button aria-pressed={hay} onClick={() => void cambiar((c) => claves.reduce((d, y) => marcarEnCasa(d, y, hay ? null : hoy), c))}>
                        <Cosita dibujo={x.dibujo} />
                        <span className="co-n">
                          {x.cuanto(n)}
                          {dice && <small>{dice}</small>}
                        </span>
                        <span className="co-marca">
                          <Icono nombre="check" tamano={18} grosor={3} />
                        </span>
                      </button>
                    ) : (
                      <>
                        <Cosita dibujo={x.dibujo} />
                        <span className="co-n">{x.cuanto(n)}</span>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
            {lista.length > 0 && (
              <>
                {alPasar && faltan > 0 && (
                  <button className="boton-secundario co-pasar" onClick={alPasar}>
                    <Trazo nombre="bolsa" />
                    {faltan === 1 ? 'Pasar a Mercado lo que falta' : `Pasar a Mercado las ${faltan} que faltan`}
                  </button>
                )}
                <p className="co-aclara" role="status">
                  {!faltan
                    ? lista.some((x) => x.como === 'pedido') ? 'Lo que falta ya está en Mercado.' : 'Tienes todo.'
                    : `Marca lo que ya hay en tu casa.${alPasar ? '' : ' Con el módulo Mercado, lo que falta pasa allá de un solo toque.'}`}
                </p>
              </>
            )}
          </section>
        )}
        <section className="co-bloque">
          <h2>Cómo se hace</h2>
          <ol className="co-pasos">
            {r.pasos.map((p, i) => (
              <li key={i}>
                <b>{i + 1}</b>
                <span>
                  {p.texto} {p.minutos ? <strong>{p.minutos === 1 ? 'Un minuto.' : `${p.minutos} minutos.`}</strong> : null}
                </span>
              </li>
            ))}
          </ol>
        </section>
        <p className="co-aclara">
          {!r.mia
            ? 'Las cantidades y las calorías son un cálculo. Si en tu casa es distinto, toca «Hacerla a mi manera».'
            : kcal === null
              ? 'Esta es tuya. Si sabes cuántas calorías tiene un plato, agrégalas en «Cambiarla».'
              : 'Esta es tuya.'}
        </p>
      </div>
      <div className="co-pie co-fila">
        {!dia && (
          <button className="boton-secundario" onClick={() => setEscoge(true)}>
            Al menú
          </button>
        )}
        <button className="boton-principal" onClick={alCocinar}>
          <Trazo nombre="olla" />
          Cocinar
        </button>
      </div>
      {escoge && (
        <Hoja titulo="¿Qué día lo cocinas?" alCerrar={() => setEscoge(false)}>
          <ul className="co-dias">
            {losDias(hoy).map((d) => {
              const ya = platosDe(datos, d);
              return (
                <li key={d}>
                  <button
                    onClick={() => {
                      setEscoge(false);
                      alPonerEn(d);
                    }}
                  >
                    {ya.length ? <Trazo nombre="olla" /> : <Icono nombre="mas" />}
                    <span>
                      {tituloDia(d, hoy)}
                      {ya.length > 0 && <Junto platos={ya.map((p) => p.receta)} />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Hoja>
      )}
    </div>
  );
}

function Junto({ platos }: { platos: readonly string[] }) {
  const { recetas } = useTaller();
  const suyas = platos.flatMap((id) => recetas.get(id) ?? []);
  return suyas.length ? <small>Junto con {juntas(suyas)}</small> : null;
}

/** Más o menos platos en la mesa. */
export function Cuantos({ receta, n, alCambiar }: { receta: Pick<Receta, 'dibujo'>; n: number; alCambiar: (n: number) => void }) {
  return (
    <div className="co-cuantos">
      <button className="boton-redondo" onClick={() => alCambiar(conPersonas(n - 1))} disabled={n <= 1} aria-label="Uno menos">
        <Icono nombre="menos" />
      </button>
      <div className="co-mesa" aria-live="polite">
        {Array.from({ length: n }, (_, i) => (
          <Plato key={i} receta={receta} />
        ))}
        <p>{n === 1 ? 'Para uno' : `Para ${n}`}</p>
      </div>
      <button className="boton-redondo" onClick={() => alCambiar(conPersonas(n + 1))} disabled={n >= TOPE.personas} aria-label="Uno más">
        <Icono nombre="mas" />
      </button>
    </div>
  );
}
