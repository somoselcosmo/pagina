import { useEffect, useRef, useState } from 'react';
import { limpiar } from '../../base/formato';
import { mostrar } from '../../base/pantalla';
import { useCapa } from '../../base/useCapa';
import Icono from '../../piezas/Icono';
import Agregar from './Agregar';
import { ponerTarea } from './cambios';
import { useCasa } from './contexto';
import { Suelta } from './Cosas';
import { caraDe, enLaCasa, faltan, polvoDe, porTurno } from './cuentas';
import Filas from './Filas';
import Frente from './Frente';
import { tareaDe } from './nueva';
import PorDentro from './PorDentro';
import { SURTIDO } from './surtido';
import { cuando, minuscula } from './textos';
import type { IdCosa, Tarea } from './tipos';

interface Props {
  agregando: boolean;
  /** El frente ya se abrió */
  abierta: boolean;
}

/** La casa por dentro y, debajo, lo que le toca o lo que se está agregando. La casa se queda quieta al pasar de uno a otro. */
export default function Adentro({ agregando, abierta }: Props) {
  const { datos, hoy, noche, abrir, cambiar, ir, volver, nueva, setNueva, agregar } = useCasa();
  const { tareas } = datos;
  const [falta, setFalta] = useState(false);
  const cual = nueva?.cosa;
  useCapa(!!nueva, 'hoja', volver);

  // Lo que se pregunta queda debajo de la casa: al escoger algo, sube hasta donde se ve completo.
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (cual) panel.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [cual, nueva?.abierta, nueva?.cuando]);

  const guardar = async () => {
    const t = tareaDe(nueva!, hoy);
    const nombre = limpiar(t.nombre);
    setFalta(!nombre);
    if (!nombre) {
      const campo = panel.current?.querySelector('input');
      campo?.focus();
      // Un cuadro después, cuando ya está lo que dice debajo: el botón lo tapaba.
      requestAnimationFrame(() => campo && mostrar(campo));
      return;
    }
    if (await cambiar((d) => ponerTarea(d, t), `Agregado: ${minuscula(nombre)}`)) setNueva(null);
  };

  const [cara] = useState(() => caraDe(tareas, hoy));
  const deCosa = (id: IdCosa) => tareas.filter((t) => t.cosa === id);
  const tocar = (id: IdCosa) => {
    const [t, otra] = deCosa(id);
    if (agregando || !t) {
      setFalta(false);
      agregar(id);
    } else if (otra) abrir({ que: 'varias', cosa: id });
    else abrir({ que: 'limpiar', tarea: t.id });
  };
  const comoSeLee = (id: IdCosa) => {
    const [t] = porTurno(deCosa(id), hoy);
    return `${SURTIDO[id].nombre}. ${t ? `${t.nombre}: ${minuscula(cuando(t, hoy))}` : 'No está en tu casa'}`;
  };
  const cosas = enLaCasa(tareas, hoy);
  if (cual && !cosas.some((c) => c.id === cual)) cosas.push({ id: cual, polvo: 0, tarde: false });

  return (
    <>
      <main className="contenido v-casa">
        <div className="v-escena" data-noche={noche || undefined}>
          <PorDentro cosas={cosas} noche={noche} recien={cual} comoSeLee={comoSeLee} alTocar={tocar}>
            <Frente abierto={abierta} cara={cara} />
          </PorDentro>
          <header className="cabeza">
            <button type="button" className="boton-icono" onClick={volver} aria-label="Volver">
              <Icono nombre="atras" />
            </button>
            <h1>{agregando ? 'Agregar' : 'La casa'}</h1>
          </header>
        </div>
        <div className="v-panel" ref={panel}>
          {nueva ? (
            <Agregar key={cual} nueva={nueva} alCambiar={setNueva} falta={falta} yaTiene={deCosa(nueva.cosa).map((t) => t.nombre)} />
          ) : agregando || !tareas.length ? (
            <div className="aparece">
              <h2>¿Qué hay en tu casa?</h2>
              <p className="suave">Toca lo que tengas y se pinta. Lo demás se queda a lápiz.</p>
            </div>
          ) : (
            <LoQueSigue tareas={porTurno(tareas, hoy)} />
          )}
        </div>
      </main>
      {agregando && (
        <footer className="pie-fijo">
          <button type="button" className="boton" onClick={nueva ? guardar : () => ir('casa')}>
            {nueva ? 'Agregar' : 'Listo'}
          </button>
        </footer>
      )}
    </>
  );
}

/** Lo que ya toca y, después, lo demás con su fecha. */
function LoQueSigue({ tareas }: { tareas: Tarea[] }) {
  const { hoy, abrir } = useCasa();
  const ya = tareas.filter((t) => faltan(t, hoy) <= 0);
  const ver = (t: Tarea) => abrir({ que: 'limpiar', tarea: t.id });
  return (
    <div className="aparece">
      {ya.length ? (
        <ul className="v-ya">
          {ya.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => ver(t)}>
                <span className="v-cuadro">
                  <Suelta id={t.cosa} polvo={polvoDe(t, hoy)} />
                </span>
                <span>
                  <b>{t.nombre}</b>
                  <small>{cuando(t, hoy)}</small>
                </span>
              </button>
              <button type="button" className="boton boton-corto" onClick={() => ver(t)} aria-label={`Ya lo hice: ${minuscula(t.nombre)}`}>
                Ya lo hice
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="v-al-dia">
          <b>La casa está al día.</b> Nada por hacer hoy.
        </p>
      )}
      {ya.length < tareas.length && (
        <>
          <h2>Lo que sigue</h2>
          <Filas tareas={tareas.slice(ya.length)} alTocar={ver} />
        </>
      )}
    </div>
  );
}
