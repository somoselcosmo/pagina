import { useRef, useState } from 'react';
import { mayuscula } from '../../../base/fechas';
import Confirmar from '../avocado/componentes/Confirmar';
import Icono from '../avocado/componentes/Icono';
import { useCapa } from '../avocado/lib/useCapa';
import { aReceta, conRenglones, loQueSeEcha, minutosDelPaso, pasoVacio, sinPaso, type Borrador, type PasoBorrador } from './borrador';
import { Cosita, Trazo } from './Dibujos';
import { dibujoDe, entenderRenglon, nombreDe } from './renglon';
import { LARGO, TOPE, type RecetaMia } from './tipos';
import { useTitulo } from './useTitulo';
import { Cuantos } from './VerReceta';

interface Props {
  empieza: Borrador;
  /** Ya está guardada: se puede borrar */
  existe: boolean;
  alGuardar: (r: RecetaMia) => void;
  alBorrar: () => void;
  alCerrar: () => void;
}

/** Escribir una receta propia, como en un cuaderno. */
export default function Escribir({ empieza, existe, alGuardar, alBorrar, alCerrar }: Props) {
  const [b, setB] = useState(empieza);
  const [error, setError] = useState('');
  const [sale, setSale] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const nombre = useRef<HTMLInputElement>(null);
  const pasos = useRef<HTMLOListElement>(null);
  useTitulo(titulo);
  const salir = () => {
    // Sin haber escrito nada no hay qué perder.
    if (b === empieza) return alCerrar();
    setSale(true);
    return true;
  };
  useCapa(true, salir);

  const cambiar = (x: Partial<Borrador>) => setB((y) => ({ ...y, ...x }));
  const cambiarPaso = (i: number, x: Partial<PasoBorrador>) => setB((y) => ({ ...y, pasos: y.pasos.with(i, { ...y.pasos[i], ...x }) }));
  const cosas = b.lleva.map((x) => {
    const dicho = entenderRenglon(x.texto);
    return { id: x.id, nombre: nombreDe(dicho), dibujo: dibujoDe(dicho) };
  });
  const echa = loQueSeEcha(b);
  const sueltas = sinPaso(b).map((x) => x.id);

  /** Pone o quita algo de un paso. Lo que el texto ya había puesto ahí se queda. */
  const tocar = (i: number, id: string) => {
    const l = echa[i];
    cambiarPaso(i, { echa: l.includes(id) ? l.filter((x) => x !== id) : [...l, id] });
  };
  const otroPaso = () => {
    cambiar({ pasos: [...b.pasos, pasoVacio()] });
    requestAnimationFrame(() => pasos.current?.querySelector<HTMLElement>('li:last-child textarea')?.focus());
  };
  const guardar = () => {
    if (!b.nombre.trim()) {
      setError('Ponle un nombre a la receta.');
      nombre.current?.focus();
      return;
    }
    const r = aReceta(b);
    alGuardar({ ...r, nombre: mayuscula(r.nombre) });
  };

  return (
    <div className="pantalla-completa co-llena">
      <header className="co-cabeza">
        <button className="boton-icono" onClick={salir} aria-label="Cerrar">
          <Icono nombre="cerrar" />
        </button>
        <h1 ref={titulo} tabIndex={-1}>
          {existe ? 'Cambiar la receta' : 'Mi receta'}
        </h1>
      </header>
      <div className="co-rueda co-escribir">
        <label>
          <b>¿Cómo se llama?</b>
          <input ref={nombre} className="campo" value={b.nombre} maxLength={LARGO.nombre} autoComplete="off" enterKeyHint="next" onChange={(e) => cambiar({ nombre: e.target.value })} aria-invalid={!!error} aria-describedby="co-error" />
          <span id="co-error" className="error" role="alert">
            {!b.nombre.trim() && error}
          </span>
        </label>

        <section>
          <h2>¿Para cuántos alcanza?</h2>
          <Cuantos receta={{ dibujo: cosas.map((x) => x.dibujo) }} n={b.personas} alCambiar={(personas) => cambiar({ personas })} />
        </section>

        <label>
          <b>¿Qué lleva?</b>
          <span className="suave">Una cosa por renglón, con cuánto lleva.</span>
          <textarea className="campo" rows={5} value={b.texto} placeholder={'2 tazas de garbanzos\n1 chorizo\n1 cebolla cabezona\nsal al gusto'} onChange={(e) => cambiar({ texto: e.target.value, lleva: conRenglones(e.target.value, b.lleva) })} />
        </label>
        {cosas.length > 0 && (
          <div className="co-alacena" aria-hidden="true">
            {cosas.map((x) => (
              <Cosita key={x.id} dibujo={x.dibujo} />
            ))}
          </div>
        )}

        <section>
          <h2>¿Cómo se hace?</h2>
          <div className="segmentado co-de-a-dos" role="group" aria-label="En qué se cocina">
            {([[false, 'En olla'], [true, 'En sartén']] as const).map(([sarten, t]) => (
              <button key={t} className={b.sarten === sarten ? 'activa' : ''} aria-pressed={b.sarten === sarten} onClick={() => cambiar({ sarten })}>
                {t}
              </button>
            ))}
          </div>
          <ol className="co-hojas" ref={pasos}>
            {b.pasos.map((p, i) => (
              <li key={p.id}>
                <div className="co-fila-paso">
                  <b aria-hidden="true">{i + 1}</b>
                  <textarea className="campo" rows={2} maxLength={LARGO.paso} value={p.texto} aria-label={`Paso ${i + 1}`} placeholder={i ? '' : 'Sofríe la cebolla y el chorizo 5 minutos.'} onChange={(e) => cambiarPaso(i, { texto: e.target.value })} />
                </div>
                {cosas.some((x) => echa[i].includes(x.id) || sueltas.includes(x.id)) && (
                  <div className="chips envolver" role="group" aria-label={`Lo que se echa en el paso ${i + 1}`}>
                    {cosas
                      .filter((x) => echa[i].includes(x.id) || sueltas.includes(x.id))
                      .map((x) => (
                        <button key={x.id} className={`chip co-con-dibujo ${echa[i].includes(x.id) ? 'activa' : ''}`} aria-pressed={echa[i].includes(x.id)} onClick={() => tocar(i, x.id)}>
                          <Cosita dibujo={x.dibujo} tamano={24} />
                          {x.nombre}
                        </button>
                      ))}
                  </div>
                )}
                <div className="co-minutos">
                  <Trazo nombre="reloj" tamano={20} />
                  <label>
                    <input
                      className="campo"
                      inputMode="numeric"
                      value={p.minutos ?? (minutosDelPaso(p) || '')}
                      placeholder="0"
                      aria-label={`Minutos del paso ${i + 1}`}
                      onChange={(e) => cambiarPaso(i, { minutos: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                    />
                    minutos de espera
                  </label>
                  {b.pasos.length > 1 && (
                    <button className="boton-icono chico" onClick={() => cambiar({ pasos: b.pasos.filter((x) => x.id !== p.id) })} aria-label={`Quitar el paso ${i + 1}`}>
                      <Icono nombre="papelera" tamano={20} />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ol>
          {b.pasos.length < TOPE.pasos && (
            <button className="boton-secundario" onClick={otroPaso}>
              <Icono nombre="mas" />
              Otro paso
            </button>
          )}
          {cosas.length > 0 && <p className="co-aclara">{sueltas.length ? 'Toca en cada paso lo que se echa ahí. Lo que quede suelto se echa en el primero.' : 'Lo que está en verde es lo que se echa en ese paso.'}</p>}
        </section>

        <label>
          <b>Calorías de un plato</b>
          <span className="suave">Solo si las sabes. Sin ellas, se anota en tu diario sin sumar.</span>
          <input className="campo" inputMode="numeric" value={b.kcal} placeholder="Por ejemplo, 450" onChange={(e) => cambiar({ kcal: e.target.value.replace(/\D/g, '').slice(0, 4) })} />
        </label>
        {existe && (
          <button className="boton-texto peligro" onClick={alBorrar}>
            <Icono nombre="papelera" tamano={20} />
            Borrar esta receta
          </button>
        )}
      </div>
      <div className="co-pie">
        <button className="boton-principal" onClick={guardar}>
          Guardar la receta
        </button>
      </div>
      {sale && <Confirmar titulo="¿Salir sin guardar?" texto="Se pierde lo que escribiste en esta receta." accion="Salir sin guardar" peligro alConfirmar={alCerrar} alCerrar={() => setSale(false)} />}
    </div>
  );
}
