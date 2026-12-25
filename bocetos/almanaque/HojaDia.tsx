/* Una hoja del almanaque. Por delante, lo que toca; por detrás, lo que pasó. */
import type { ReactNode } from 'react';
import { dinero } from '../../src/base/formato';
import Icono from '../../src/piezas/Icono';
import { DIAS, diaSemana, enRojo, festivo, luna, mas, puente } from './dias';
import { Cuadrito, Luna, Sello, Tachon, Torta, type De } from './dibujos';

export interface Cosa {
  id: string;
  fecha: string;
  hora?: string;
  que: string;
  de: De;
  /** Lo que se sabe de más: cuánto vale, cuántas faltan */
  dato?: string;
  cuanto?: number;
  hecha?: boolean;
  /** Cada cuánto vuelve */
  repite?: 'dia' | 'semana' | 'mes' | 'ano';
  /** No se tachó en su día y pasó a este */
  viene?: boolean;
}
export const laHora = (h: string) => {
  const n = +h.slice(0, 2);
  return n === 12 && h.endsWith('00') ? '12:00 m.' : `${n % 12 || 12}:${h.slice(3)} ${n < 12 ? 'a. m.' : 'p. m.'}`.replaceAll(' ', '\u00a0');
};
export const enOrden = (cosas: readonly Cosa[]) => cosas.toSorted((a, b) => (a.hora ?? (a.de === 'yo' ? '24' : '25')).localeCompare(b.hora ?? (b.de === 'yo' ? '24' : '25')));
/** Las hojas que le quedan al año después de esa. */
const quedan = (f: string) => Math.round((Date.UTC(+f.slice(0, 4), 11, 31) - Date.UTC(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8))) / 86_400_000);

/** Cada módulo gira su sello distinto, pero siempre igual en la misma cosa. */
const torcido = (id: string) => (([...id].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) % 17) + 17) % 17 - 8;

export function Renglon({ cosa, orden = 0, alTachar }: { cosa: Cosa; orden?: number; alTachar?: (id: string) => void }) {
  const mia = cosa.de === 'yo';
  const lado = cosa.hora ? laHora(cosa.hora) : cosa.cuanto ? dinero(cosa.cuanto) : cosa.dato;
  const dentro = (
    <>
      {/^cumplea/i.test(cosa.que) ? <Torta /> : cosa.de === 'yo' ? <Cuadrito marcado={!!cosa.hecha} /> : <Sello de={cosa.de} giro={torcido(cosa.id)} />}
      <span className="h-que">
        <span>
          {cosa.que}
          {cosa.hecha && <Tachon />}
        </span>
        {cosa.viene && <small>Viene de ayer</small>}
        {cosa.repite === 'ano' && <small>Cada año</small>}
      </span>
      {lado && <span className="h-lado">{lado}</span>}
    </>
  );
  return (
    <li className={mia ? 'h-mia' : 'h-suya'} data-de={cosa.de} data-hecha={cosa.hecha || undefined} style={{ '--n': orden } as never}>
      <button type="button" role={mia ? 'checkbox' : undefined} aria-checked={mia ? !!cosa.hecha : undefined} onClick={() => mia && alTachar?.(cosa.id)}>
        {dentro}
      </button>
    </li>
  );
}

interface Frente {
  fecha: string;
  hoy: string;
  cosas: readonly Cosa[];
  /** Lo que la hoja trae de más, al pie */
  dicho?: ReactNode;
  /** El día que sigue con algo anotado: se ve en la esquina doblada */
  sigue?: string;
  arrancable: boolean;
  alTachar: (id: string) => void;
  alEscribir: () => void;
  alArrancar: () => void;
  alIr: (fecha: string) => void;
}
export function Frente({ fecha, hoy, cosas, dicho, sigue, arrancable, alTachar, alEscribir, alArrancar, alIr }: Frente) {
  const fiesta = festivo(fecha), p = puente(fecha);
  const faltan = quedan(fecha);
  return (
    <div className="h-frente" data-rojo={enRojo(fecha) || undefined}>
      <i className="h-huecos" />
      <div className="h-fecha">
        <span className="h-luna">
          <Luna fecha={fecha} />
          {luna(fecha).nombre}
        </span>
        <b className="h-numero">{+fecha.slice(8)}</b>
        <span className="h-quedan">
          <b>{faltan}</b>
          {faltan === 1 ? 'hoja le queda al año' : 'hojas le quedan al año'}
        </span>
        <h2>{DIAS[diaSemana(fecha)]}</h2>
        {fiesta ? <p className="h-fiesta">{fiesta}{p && p[1] > fecha ? `, con puente hasta el ${DIAS[diaSemana(p[1])]}` : ''}</p> : <p className="h-cuando">{fecha === hoy ? 'Hoy' : fecha === mas(hoy, 1) ? 'Mañana' : ''}</p>}
      </div>
      <ul className="h-cosas">
        {enOrden(cosas).map((c, i) => <Renglon key={c.id} cosa={c} orden={i} alTachar={alTachar} />)}
        <li className="h-mia h-escribe">
          <button type="button" onClick={alEscribir}>
            <Icono nombre="lapiz" tamano={20} grosor={2.2} />
            <span className="h-que">{cosas.length ? 'Escribe algo más' : 'Nada todavía. Escribe algo'}</span>
          </button>
        </li>
      </ul>
      <footer className="h-pie">
        {dicho && <p>{dicho}</p>}
        {arrancable && (
          <button type="button" className="h-arrancar" onClick={alArrancar}>
            Arrancar la hoja
          </button>
        )}
      </footer>
      {sigue && (
        <button type="button" className="h-esquina" onClick={() => alIr(sigue)} aria-label={`Lo que sigue: el ${DIAS[diaSemana(sigue)]} ${+sigue.slice(8)}`}>
          <span>{+sigue.slice(8)}</span>
        </button>
      )}
    </div>
  );
}

export interface Linea {
  de: De;
  dice: ReactNode;
}
/** Detrás de la hoja: lo que pasó ese día, contado por los otros módulos. El número se transparenta. */
export function Respaldo({ fecha, lineas }: { fecha: string; lineas: readonly Linea[] }) {
  return (
    <div className="h-respaldo">
      <b className="h-transparenta" aria-hidden="true">{+fecha.slice(8)}</b>
      <p className="h-detras">El {DIAS[diaSemana(fecha)]} {+fecha.slice(8)} fue así</p>
      <ul>
        {lineas.map((l, i) => (
          <li key={i} data-de={l.de} className={l.de === 'yo' ? 'h-mia' : 'h-suya'}>
            {l.de === 'yo' ? <Cuadrito marcado /> : <Sello de={l.de} giro={((i * 7) % 13) - 6} />}
            <span className="h-que">{l.dice}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
