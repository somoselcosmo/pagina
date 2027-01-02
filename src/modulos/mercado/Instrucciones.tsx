/* Las instrucciones de Mercado: escribir lo que falta, echarlo a la bolsa y dónde está cada cosa. */
import { useMemo, useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { raiz } from '../../base/raiz';
import { useColorDeBarra } from '../../base/tema';
import { useGuardar, vibrar } from '../../piezas/avisos';
import DondeEsta, { type ParteDelModulo } from '../../piezas/DondeEsta';
import Icono from '../../piezas/Icono';
import Molde, { type PasoDeInstrucciones } from '../../piezas/Instrucciones';
import Bolsa, { type ControlBolsa } from '../dibujos/Bolsa';
import type { PropsInstrucciones } from '../ficha';
import { agregar } from './cambios';
import { BARRA } from './contexto';
import { pasillosDe } from './cuentas';
import { mercado } from './datos';
import Dibujo from './Dibujo';
import { entender, type Entendido } from './entender';
import { cuanto, pasilloDe } from './pasillos';
import { deTodasLasCasas } from './sugerencias';

// ---------- Escribir lo que falta ----------

interface PropsEscribir {
  texto: string;
  alEscribir: (t: string) => void;
  dicho: readonly Entendido[];
  comunes: readonly Entendido[];
  tocadas: readonly string[];
  alTocar: (nombre: string) => void;
}
function Escribir({ texto, alEscribir, dicho, comunes, tocadas, alTocar }: PropsEscribir) {
  return (
    <>
      <textarea className="ins-campo" rows={2} value={texto} onChange={(e) => alEscribir(e.target.value)} placeholder="2 leches, huevos y media libra de queso" aria-label="Qué falta" maxLength={600} autoComplete="off" autoCapitalize="sentences" />
      <div aria-live="polite">
        {dicho.length > 0 && (
          <>
            <p className="ins-rotulo">Así va a quedar</p>
            <ul className="ins-entendidas">
              {dicho.map((e, i) => (
                <li key={i}>
                  <span className="ficha" data-color={pasilloDe(e.pasillo).color}>
                    <Dibujo cosa={e} />
                  </span>
                  {e.nombre}
                  {e.cantidad > 0 && <b>{cuanto(e.cantidad, e.unidad)}</b>}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="opciones ins-propuestas" role="group" aria-label="Lo que se compra en casi todas las casas">
        {comunes.map((c) => {
          const escrito = dicho.some((e) => raiz(e.nombre) === raiz(c.nombre));
          const esta = escrito || tocadas.includes(c.nombre);
          return (
            <button type="button" key={c.nombre} className="opcion con-ficha" aria-pressed={esta} disabled={escrito} onClick={() => alTocar(c.nombre)}>
              <span className="ficha" data-color={pasilloDe(c.pasillo).color}>
                {esta ? <Icono nombre="listo" tamano={18} grosor={3} /> : <Dibujo cosa={c} />}
              </span>
              {c.nombre}
            </button>
          );
        })}
      </div>
    </>
  );
}

// ---------- Echarlo a la bolsa ----------

const DE_EJEMPLO = entender('leche, huevos, pan');
function Echar({ cosas }: { cosas: readonly Entendido[] }) {
  const [van, setVan] = useState<readonly string[]>([]);
  const control = useRef<ControlBolsa>(null);
  const [dentro, faltan] = [cosas.filter((c) => van.includes(c.nombre)), cosas.filter((c) => !van.includes(c.nombre))];
  const tocar = (nombre: string) => {
    const lleva = !van.includes(nombre);
    setVan(lleva ? [...van, nombre] : van.filter((x) => x !== nombre));
    vibrar();
    if (lleva) control.current?.brincar();
  };
  return (
    <>
      <div className="ins-bolsa">
        <Bolsa parte={dentro.length / cosas.length} cara={faltan.length ? 'bien' : 'feliz'} dentro={pasillosDe(dentro)} falta={pasillosDe(faltan)} control={control}>
          {faltan.length > 0 && (
            <>
              <strong key={faltan.length}>{faltan.length}</strong>
              <span>{faltan.length === 1 ? 'falta' : 'faltan'}</span>
            </>
          )}
        </Bolsa>
      </div>
      <ul className="ins-filas">
        {cosas.map((c) => {
          const lleva = van.includes(c.nombre);
          return (
            <li key={c.nombre} className={`renglon${lleva ? ' lleva' : ''}`}>
              <button type="button" className="marcar" role="checkbox" aria-checked={lleva} onClick={() => tocar(c.nombre)}>
                <svg className="chulo" viewBox="0 0 32 32" aria-hidden="true">
                  <circle cx="16" cy="16" r="14" />
                  <path d="M8.5 16.4 13.8 21.6 23.6 10.8" pathLength="1" />
                </svg>
                <span className="fila-texto">
                  <span className="fila-titulo">
                    <span>{c.nombre}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="ins-nota" aria-live="polite">
        {faltan.length ? 'Es una prueba: la lista de verdad sigue completa.' : '¡Ya está todo! Al pagar, toca «Terminar» y la compra queda guardada.'}
      </p>
    </>
  );
}

// ---------- Dónde está cada cosa ----------

const PARTES: readonly ParteDelModulo[] = [
  { texto: 'Lista', icono: 'mercado', para: 'Lo que falta, por pasillos. Lo tocas a medida que lo echas.' },
  { texto: 'Agregar', icono: 'mas', moneda: true, para: 'Escribes lo que se acabó, o tocas lo que siempre compras.' },
  { texto: 'Compras', icono: 'recibo', para: 'Lo que has comprado y cuánto costó. Una compra se puede repetir.' },
];

export default function Instrucciones({ alTerminar, alSalir }: PropsInstrucciones) {
  useColorDeBarra(BARRA);
  const datos = useCajon(mercado);
  const guardar = useGuardar();
  const [texto, setTexto] = useState('');
  const [tocadas, setTocadas] = useState<readonly string[]>([]);
  const [comunes] = useState(() => deTodasLasCasas(datos).slice(0, 8));
  const dicho = useMemo(() => entender(texto, datos.cosas), [texto, datos.cosas]);
  /** Lo escrito y lo tocado. Si algo está en los dos, vale lo escrito: dice cuánto. */
  const lista = [...dicho, ...comunes.filter((c) => tocadas.includes(c.nombre) && !dicho.some((e) => raiz(e.nombre) === raiz(c.nombre)))];
  const terminar = async () => {
    if (!lista.length || (await guardar(() => mercado.cambiar((d) => agregar(d, lista))))) alTerminar();
  };
  const pasos: PasoDeInstrucciones[] = [
    {
      id: 'escribir',
      titulo: '¿Qué falta hoy en la casa?',
      dice: 'Escribe todo de una vez, como se lo dirías a alguien. O toca.',
      que: <Escribir texto={texto} alEscribir={setTexto} dicho={dicho} comunes={comunes} tocadas={tocadas} alTocar={(n) => setTocadas(tocadas.includes(n) ? tocadas.filter((x) => x !== n) : [...tocadas, n])} />,
      boton: lista.length ? undefined : 'Ahora no',
    },
    { id: 'echar', titulo: 'Tócalo al echarlo a la bolsa', dice: 'Así sabes qué llevas y qué falta.', que: <Echar cosas={lista.length ? lista.slice(0, 3) : DE_EJEMPLO} /> },
    {
      id: 'donde',
      titulo: 'Dónde está cada cosa',
      dice: 'Toca los botones para ver qué hay en cada parte.',
      que: (
        <DondeEsta de="Mercado" partes={PARTES}>
          <p className="ins-nota">Si le pones precio a cada cosa, Mercado te va diciendo cuánto llevas.</p>
        </DondeEsta>
      ),
      boton: 'Entrar a Mercado',
    },
  ];
  return <Molde pasos={pasos} alTerminar={() => void terminar()} alSalir={alSalir} />;
}
