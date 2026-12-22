import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { ajustarCifra } from '../base/cifra';
import { conPuntos, leerMonto, MAX_CIFRAS } from '../base/formato';
import { useAncho } from './Cifra';
import Icono from './Icono';

interface PropsGrande {
  etiqueta: string;
  valor: number;
  alCambiar: (v: number) => void;
  /** Lo que hace Enter en un teclado de verdad */
  alEnter?: () => void;
  campo: RefObject<HTMLInputElement | null>;
  error?: string;
}

/**
 * El monto en grande. Se escribe con las teclas de la app (TeclasMonto), así que no abre
 * el teclado del celular; con un teclado de verdad también funciona.
 */
export function MontoGrande({ etiqueta, valor, alCambiar, alEnter, campo, error }: PropsGrande) {
  const caja = useRef<HTMLLabelElement>(null);
  const idError = useId();
  const ancho = useAncho(caja);
  const texto = conPuntos(valor) || '0';
  // El signo pesos y el espacio también ocupan: se cuentan para que nada se salga.
  const a = ajustarCifra(`$ ${texto}`, ancho - 8, 44);
  return (
    <div className="monto-grande">
      <label ref={caja} style={{ fontSize: a.tamano, fontStretch: `${a.estirado}%` }}>
        <span className="oculto">{etiqueta}</span>
        <span aria-hidden="true">$</span>
        <input
          ref={campo}
          inputMode="none"
          autoComplete="off"
          enterKeyHint="done"
          placeholder="0"
          value={conPuntos(valor)}
          aria-invalid={!!error}
          aria-describedby={error ? idError : undefined}
          onChange={(e) => alCambiar(leerMonto(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              alEnter?.();
            }
          }}
        />
      </label>
      {error && (
        <p className="error" id={idError} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0'] as const;

/** Teclas para escribir plata con el pulgar. La de «000» ahorra toques: aquí todo es en miles. */
export function TeclasMonto({ valor, alCambiar }: { valor: number; alCambiar: (v: number) => void }) {
  const escribir = (t: string) => {
    const nuevo = `${valor || ''}${t}`;
    if (nuevo.length <= MAX_CIFRAS) alCambiar(Number(nuevo));
  };
  return (
    <div className="teclas" role="group" aria-label="Teclas para escribir el monto">
      {TECLAS.map((t) => (
        <button type="button" key={t} onClick={() => escribir(t)} aria-label={t === '000' ? 'Tres ceros' : t}>
          {t}
        </button>
      ))}
      <button type="button" onClick={() => alCambiar(Math.floor(valor / 10))} aria-label="Borrar la última cifra">
        <Icono nombre="borrar" />
      </button>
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
          placeholder="0"
          value={conPuntos(valor)}
          aria-invalid={!!error}
          aria-describedby={error || ayuda ? `${id}-a` : undefined}
          onChange={(e) => {
            const desde = e.target.selectionStart ?? e.target.value.length;
            cursor.current = e.target.value.slice(desde).replace(/\D/g, '').length;
            alCambiar(leerMonto(e.target.value));
          }}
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
