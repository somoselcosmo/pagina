import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { conPuntos, leerMonto } from '../../../base/formato';
import Icono from '../../../piezas/Icono';
import { conSignos, escrita, pulsar, SIGNOS, valorDe, type Signo } from '../calculadora';
import { emes } from './Grande';

/** Lo que se va escribiendo como monto, que puede ser una suma: '12000+3500' (calculadora.ts). */
export interface Escrito {
  cuenta: string;
  /** Cuánto da, o el que había si no se ha tocado: así no se pierden los centavos de los datos traídos */
  monto: number;
  /** Todavía es el que había: la primera cifra que se teclee lo reemplaza */
  intacto: boolean;
  tocar: (tecla: string) => void;
  poner: (monto: number) => void;
}

export function useMonto(inicial = 0): Escrito {
  const escribir = (n: number) => String(Math.round(n) || '');
  const [cuenta, setCuenta] = useState(() => escribir(inicial));
  const [intacto, setIntacto] = useState(inicial > 0);
  return {
    cuenta,
    monto: intacto ? inicial : Math.max(0, valorDe(cuenta)),
    intacto,
    tocar(tecla) {
      setCuenta((c) => pulsar(intacto && /^\d/.test(tecla) ? '' : c, tecla));
      setIntacto(false);
    },
    poner(n) {
      setCuenta(escribir(n));
      setIntacto(false);
    },
  };
}

interface PropsGrande {
  etiqueta: string;
  escrito: Escrito;
  /** Lo que hace Enter en un teclado de verdad */
  alEnter?: () => void;
  campo: RefObject<HTMLInputElement | null>;
  error?: string;
}

/**
 * El monto en grande. Se escribe con las teclas de la app (TeclasMonto), así que no abre el teclado del celular;
 * con un teclado de verdad también funciona. Si se hace una cuenta, arriba va lo que da y abajo lo que se escribió.
 */
export function MontoGrande({ etiqueta, escrito, alEnter, campo, error }: PropsGrande) {
  const idError = useId();
  const { cuenta, intacto, tocar, poner } = escrito;
  const suma = conSignos(cuenta);
  const texto = conPuntos(Math.max(0, valorDe(cuenta)));
  const teclear = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') alEnter?.();
    else if (e.key === 'Backspace') tocar('borrar');
    else if (/^\d$/.test(e.key) || e.key in SIGNOS) tocar(e.key);
    else return;
    e.preventDefault();
  };
  return (
    <div className={`monto-grande${intacto ? ' intacto' : ''}`}>
      <label style={{ '--em': (emes(texto || '0') + 0.9).toFixed(2) } as CSSProperties}>
        <span className="oculto">{etiqueta}</span>
        <span aria-hidden="true">$</span>
        <input
          ref={campo}
          inputMode="none"
          autoComplete="off"
          enterKeyHint="done"
          placeholder="0"
          value={texto}
          aria-invalid={!!error}
          aria-describedby={error ? idError : undefined}
          onChange={(e) => poner(leerMonto(e.target.value))}
          onKeyDown={teclear}
        />
      </label>
      {error ? (
        <p className="error" id={idError} role="alert">
          {error}
        </p>
      ) : (
        suma && <p className="cuenta-escrita">{escrita(cuenta)}</p>
      )}
    </div>
  );
}

const TECLAS = ['1', '2', '3', 'borrar', '4', '5', '6', '/', '7', '8', '9', '*', '000', '0', '-', '+'] as const;
const EN_VOZ: Record<string, string> = { '000': 'Tres ceros', '/': 'Dividir entre', '*': 'Multiplicar por', '-': 'Menos', '+': 'Más' };

/** Teclas para escribir plata con el pulgar. La de «000» ahorra toques, y los signos evitan abrir la calculadora. */
export function TeclasMonto({ escrito: { tocar, poner } }: { escrito: Escrito }) {
  const espera = useRef(0);
  const soltar = () => window.clearTimeout(espera.current);
  return (
    <div className="teclas" role="group" aria-label="Teclas para escribir el monto">
      {TECLAS.map((t) =>
        t === 'borrar' ? (
          // Con el dedo puesto un momento, borra todo.
          <button
            type="button"
            key={t}
            className="tecla-signo"
            aria-label="Borrar la última cifra"
            onClick={() => tocar(t)}
            onPointerDown={() => (espera.current = window.setTimeout(() => poner(0), 500))}
            onPointerUp={soltar}
            onPointerLeave={soltar}
            onPointerCancel={soltar}
          >
            <Icono nombre="borrar" />
          </button>
        ) : (
          <button type="button" key={t} className={t in SIGNOS ? 'tecla-signo' : undefined} onClick={() => tocar(t)} aria-label={EN_VOZ[t]}>
            {t in SIGNOS ? SIGNOS[t as Signo] : t}
          </button>
        ),
      )}
    </div>
  );
}

interface PropsCampo {
  etiqueta: string;
  valor: number;
  alCambiar: (v: number) => void;
  ayuda?: ReactNode;
  error?: string;
  campo?: RefObject<HTMLInputElement | null>;
}

/** Un monto dentro de un formulario, con el teclado de números del celular. */
export function CampoMonto({ etiqueta, valor, alCambiar, ayuda, error, campo }: PropsCampo) {
  const propio = useRef<HTMLInputElement>(null);
  const ref = campo ?? propio;
  const cursor = useRef<number | null>(null);
  const id = useId();
  // Al poner los puntos de miles el cursor se correría: se deja con las mismas cifras a su derecha.
  useLayoutEffect(() => {
    const el = ref.current;
    if (cursor.current === null || !el) return;
    let i = el.value.length;
    for (let faltan = cursor.current; i > 0 && faltan > 0; i--) if (/\d/.test(el.value[i - 1])) faltan--;
    el.setSelectionRange(i, i);
    cursor.current = null;
  });
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="campo-monto">
        <span aria-hidden="true">$</span>
        <input
          id={id}
          ref={ref}
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="done"
          placeholder="0"
          value={conPuntos(valor)}
          aria-invalid={!!error}
          aria-describedby={error || ayuda ? `${id}-a` : undefined}
          onChange={(e) => {
            const desde = e.target.selectionStart ?? e.target.value.length;
            cursor.current = e.target.value.slice(desde).replace(/\D/g, '').length;
            alCambiar(leerMonto(e.target.value));
          }}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
      </div>
      {(error || ayuda) && (
        <p id={`${id}-a`} className={error ? 'error' : 'ayuda'} role={error ? 'alert' : undefined}>
          {error || ayuda}
        </p>
      )}
    </div>
  );
}
