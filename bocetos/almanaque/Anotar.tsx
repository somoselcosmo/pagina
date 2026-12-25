/* Anotar a futuro: se escribe como se habla, y la hoja chiquita se va pasando hasta ese día. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { mayuscula } from '../../src/base/fechas';
import Icono from '../../src/piezas/Icono';
import { DIAS, MESES, diaSemana, enRojo, entender, mas, type Repite } from './dias';
import { laHora, type Cosa } from './HojaDia';

const VUELVE: [Repite | undefined, string][] = [[undefined, 'Una vez'], ['semana', 'Cada semana'], ['mes', 'Cada mes'], ['ano', 'Cada año']];
const nombre = (f: string, hoy: string) => (f === hoy ? 'Hoy' : f === mas(hoy, 1) ? 'Mañana' : mayuscula(`${DIAS[diaSemana(f)]} ${+f.slice(8)}${f.slice(0, 7) === hoy.slice(0, 7) ? '' : ` de ${MESES[+f.slice(5, 7) - 1]}`}`));

export default function Anotar({ hoy, dia, cosas, empieza = '', cerrar, alGuardar }: { hoy: string; dia: string; cosas: readonly Cosa[]; empieza?: string; cerrar: () => void; alGuardar: (c: Omit<Cosa, 'id'>) => void }) {
  const [texto, setTexto] = useState(empieza);
  const [toque, setToque] = useState<{ fecha?: string; repite?: Repite | null }>({});
  const e = entender(texto, hoy);
  const fecha = toque.fecha ?? e.fecha ?? dia, repite = toque.repite === undefined ? e.repite : (toque.repite ?? undefined);
  const campo = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (!empieza) campo.current?.focus({ preventScroll: true }); }, []);
  const ese = cosas.filter((c) => c.fecha === fecha);
  const Pasa = ({ f, children }: { f: string; children: ReactNode }) => (
    <button type="button" aria-pressed={fecha === f} onClick={() => setToque({ ...toque, fecha: f })}>{children}</button>
  );
  const sabado = mas(hoy, (5 - diaSemana(hoy) + 7) % 7 || 7);
  return (
    <div className="hoja-fondo modulo-almanaque" onClick={(x) => x.target === x.currentTarget && cerrar()}>
      <section className="hoja a-anotar">
        <div className="hoja-cabeza">
          <div>
            <h2>Anotar</h2>
            <p className="suave">Escríbelo como lo dirías</p>
          </div>
          <button type="button" className="boton-icono" onClick={cerrar} aria-label="Cerrar">
            <Icono nombre="cerrar" />
          </button>
        </div>
        <div className="hoja-cuerpo">
          <div className="a-papel">
            <textarea ref={campo} rows={2} value={texto} onChange={(x) => { setTexto(x.target.value); setToque({}); }} placeholder="Odontólogo el jueves a las 3" aria-label="Qué vas a anotar" />
            <div className="a-chiquita" data-rojo={enRojo(fecha) || undefined} key={fecha}>
              <small>{MESES[+fecha.slice(5, 7) - 1].slice(0, 3)}</small>
              <b>{+fecha.slice(8)}</b>
              <span>{DIAS[diaSemana(fecha)]}</span>
            </div>
          </div>
          <p className="a-entendi" aria-live="polite">
            {e.que ? (
              <>
                Queda <b>{e.que}</b>, {nombre(fecha, hoy).toLowerCase().replace(/^(?!hoy|mañana)/, 'el ')}
                {e.hora && <> a {/^0?1:|^13:/.test(e.hora) ? 'la' : 'las'} {laHora(e.hora)}</>}
                {repite && <>, {VUELVE.find(([r]) => r === repite)?.[1].toLowerCase() ?? 'cada día'}</>}
                {(!e.hora || repite) && '.'}
              </>
            ) : 'Aquí ves cómo queda.'}
          </p>
          <h3>¿Qué día?</h3>
          <div className="a-pastillas">
            <Pasa f={hoy}>Hoy</Pasa>
            <Pasa f={mas(hoy, 1)}>Mañana</Pasa>
            {sabado !== mas(hoy, 1) && <Pasa f={sabado}>El sábado</Pasa>}
            {![hoy, mas(hoy, 1), sabado].includes(fecha) && <Pasa f={fecha}>{nombre(fecha, hoy)}</Pasa>}
            <button type="button"><Icono nombre="calendario" tamano={18} grosor={2.200} />Otro día</button>
          </div>
          {ese.length > 0 && <p className="suave a-hay">Ese día ya {ese.length === 1 ? 'hay una cosa' : `hay ${ese.length} cosas`}: {ese[0].que}{ese.length > 1 ? ` y ${ese.length - 1} más` : ''}.</p>}
          <h3>¿Se repite?</h3>
          <div className="a-pastillas">
            {VUELVE.map(([r, t]) => <button type="button" key={t} aria-pressed={repite === r} onClick={() => setToque({ ...toque, repite: r ?? null })}>{t}</button>)}
          </div>
        </div>
        <div className="pie-fijo">
          <button type="button" className="boton" disabled={!e.que} onClick={() => alGuardar({ fecha, hora: e.hora, que: e.que, de: 'yo', repite })}>Guardar</button>
        </div>
      </section>
    </div>
  );
}
