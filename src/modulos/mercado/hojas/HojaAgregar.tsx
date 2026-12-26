import { useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { dinero, sinTildes } from '../../../base/formato';
import { vibrar } from '../../../piezas/avisos';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { useCartelera } from '../../cartelera';
import { DibujoPasillo } from '../../dibujos/Bolsa';
import { agregar } from '../cambios';
import { useMercado } from '../contexto';
import { precioDe } from '../cuentas';
import { aMedias, entender, type Entendido } from '../entender';
import Dibujo from '../Dibujo';
import { cuanto, PASILLOS, pasilloDe } from '../pasillos';
import Pastillas from '../Pastillas';
import { raiz } from '../../../base/raiz';
import { deTodasLasCasas, loDeSiempre, loQueMasComes } from '../sugerencias';
import { TODO } from '../surtido';
import type { Pasillo } from '../tipos';

const POR_PASILLO = 14;

/** Escribir lo que falta, como se le escribe a alguien, o tocar lo de siempre. */
export default function HojaAgregar({ alCerrar }: { alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useMercado();
  const comidas = useCartelera('comidas');
  const [texto, setTexto] = useState('');
  const [pasillo, setPasillo] = useState<Pasillo | null>(null);
  /** Lo que se ha ido agregando sin cerrar la hoja, lo último primero */
  const [puestas, setPuestas] = useState<string[]>([]);

  // Se calculan al abrir: lo que se toca queda marcado en su sitio, no desaparece.
  const [{ acabando, siempre, masComes }] = useState(() => {
    const l = loDeSiempre(datos, hoy);
    const [acabando, demas] = [l.acabando.slice(0, 6), [...l.acabando.slice(6), ...l.demas].slice(0, 10).map(({ porque: _, ...s }) => s)];
    const siempre = demas.length || datos.compras.length ? demas : deTodasLasCasas(datos);
    return { acabando, siempre, masComes: loQueMasComes(comidas, datos, hoy, [...acabando, ...siempre]).slice(0, 6) };
  });
  const enLista = useMemo(() => new Map(datos.cosas.filter((c) => c.lista).map((c) => [raiz(c.nombre), c])), [datos]);

  const entendidas = useMemo(() => entender(texto, datos.cosas), [texto, datos.cosas]);
  const parecidas = useMemo(() => {
    const { nombre, antes } = aMedias(texto, datos.cosas);
    const busca = sinTildes(nombre);
    if (busca.length < 2) return [];
    // Lo que ya se escribió completo no se propone.
    const nombres = [...new Set([...datos.cosas.map((c) => c.nombre), ...TODO.map((x) => x.nombre)])].filter((n) => sinTildes(n) !== busca);
    const empieza = (n: string) => sinTildes(n).startsWith(busca);
    const adentro = (n: string) => sinTildes(n).includes(` ${busca}`);
    return [...nombres.filter(empieza), ...nombres.filter((n) => !empieza(n) && adentro(n))].slice(0, 6).map((n) => ({ nombre: n, completo: antes + n }));
  }, [texto, datos.cosas]);

  const poner = async (l: Entendido[]) => {
    if (!l.length) return;
    if (!(await cambiar((d) => agregar(d, l)))) return;
    vibrar();
    setPuestas((p) => [...l.map((e) => raiz(e.nombre)).toReversed(), ...p.filter((x) => !l.some((e) => raiz(e.nombre) === x))]);
    setTexto('');
  };
  // Al escribir varias seguidas se ve la última. Una lista pegada se mira desde arriba.
  const campo = useRef<HTMLTextAreaElement>(null);
  const eran = useRef(0);
  useLayoutEffect(() => {
    const nuevas = entendidas.length - eran.current;
    eran.current = entendidas.length;
    const cuerpo = campo.current!.closest('.hoja')!.querySelector('.hoja-cuerpo')!;
    if (!entendidas.length) cuerpo.scrollTop = 0;
    else if (nuevas < 2) cuerpo.scrollTop = cuerpo.scrollHeight;
  }, [texto]);
  /** Lo que se toca mientras se escribe no cierra el teclado. */
  const sigueEscribiendo = (e: MouseEvent) => e.preventDefault();
  const recientes = puestas.map((r) => enLista.get(r)).filter((c) => !!c);
  /** Con mayúscula, Enter baja de renglón. */
  const conMayuscula = useRef(false);

  return (
    <Hoja
      titulo="¿Qué falta en la casa?"
      clase="modulo-mercado hoja-agregar"
      alCerrar={alCerrar}
      aMedias={texto.trim() !== ''}
      pie={
        <div className="redactar">
          {/* Con varios renglones: en uno solo, el celular junta todo lo que se pega y se pierde dónde termina cada cosa. */}
          <textarea
            ref={campo}
            rows={1}
            aria-label="Qué falta"
            placeholder="2 libras de arroz, leche…"
            value={texto}
            autoComplete="off"
            autoCapitalize="sentences"
            enterKeyHint="done"
            maxLength={5000}
            onChange={(e) => {
              // Algunos teclados de celular no avisan que se tocó Enter: solo ponen el renglón nuevo.
              const enter = (e.nativeEvent as InputEvent).inputType === 'insertLineBreak' && !conMayuscula.current;
              if (enter) poner(entendidas);
              else setTexto(e.target.value);
            }}
            onKeyDown={(e) => {
              conMayuscula.current = e.shiftKey;
              if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              poner(entendidas);
            }}
          />
          <button type="button" disabled={!entendidas.length} onMouseDown={sigueEscribiendo} onClick={() => poner(entendidas)} aria-label="Agregar a la lista">
            <Icono nombre="mas" tamano={26} grosor={2.8} />
          </button>
        </div>
      }
    >
      {texto.trim() ? (
        <div className="se-entendio" aria-live="polite">
          {parecidas.length > 0 && (
            <div className="filtros parecidas" role="group" aria-label="Parecidas">
              {parecidas.map((s) => (
                <button type="button" key={s.nombre} className="opcion" onMouseDown={sigueEscribiendo} onClick={() => poner(entender(s.completo, datos.cosas))}>
                  <Icono nombre="mas" tamano={16} grosor={3} />
                  {s.nombre}
                </button>
              ))}
            </div>
          )}
          {entendidas.length > 0 && <p className="ayuda">{entendidas.length === 1 ? 'Así va a quedar:' : `Así van a quedar las ${entendidas.length}:`}</p>}
          <ul className="entendidas">
            {/* Por puesto y no por nombre: el nombre cambia con cada letra, y la fila parpadearía. */}
            {entendidas.map((e, i) => (
              <li key={i}>
                <span className="ficha" data-color={pasilloDe(e.pasillo).color}>
                  <Dibujo cosa={e} />
                </span>
                <span className="fila-texto">
                  <span className="fila-titulo">{e.nombre}</span>
                  <span className="fila-nota">
                    {pasilloDe(e.pasillo).nombre}
                    {e.precio > 0 && `, ${dinero(precioDe(e))}`}
                    {enLista.has(raiz(e.nombre)) && ', ya está en la lista'}
                  </span>
                </span>
                {e.cantidad > 0 && <strong key={e.cantidad + e.unidad}>{cuanto(e.cantidad, e.unidad)}</strong>}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          {recientes.length > 0 && (
            <div>
              <h3>Ya quedó en la lista</h3>
              <Pastillas cosas={recientes.slice(0, 8)} />
            </div>
          )}
          {acabando.length > 0 && (
            <div>
              <h3>Se debe estar acabando</h3>
              <Pastillas cosas={acabando} deADos />
            </div>
          )}
          {siempre.length > 0 && (
            <div>
              <h3>{datos.compras.length ? 'Lo de siempre' : 'Lo de todas las casas'}</h3>
              <Pastillas cosas={siempre} />
            </div>
          )}
          {masComes.length > 0 && (
            <div>
              <h3>Lo que más comes</h3>
              <Pastillas cosas={masComes} />
            </div>
          )}
          <div>
            <h3>Por pasillo</h3>
            <div className="por-pasillo" role="group" aria-label="Pasillos">
              {PASILLOS.map((p) => (
                <button type="button" key={p.id} data-color={p.color} aria-pressed={pasillo === p.id} onClick={() => setPasillo(pasillo === p.id ? null : p.id)}>
                  <span className="ficha">
                    <DibujoPasillo de={p.id} />
                  </span>
                  {p.corto}
                </button>
              ))}
            </div>
            {pasillo && (
              <div className="aparece" key={pasillo}>
                <Pastillas cosas={TODO.filter((x) => x.pasillo === pasillo).slice(0, POR_PASILLO).map((x) => entender(x.nombre, datos.cosas)[0])} />
              </div>
            )}
          </div>
        </>
      )}
    </Hoja>
  );
}
