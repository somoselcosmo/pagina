/* Lo que usan varias pantallas de Salud. */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { despedir } from '../../base/movimiento';
import { volverA } from '../../base/pantalla';
import { useCapa } from '../../base/useCapa';
import Icono from '../../piezas/Icono';
import { cifra, loQueVa, reloj } from './cuentas';
import type { Marcha } from './tipos';

/** El fondo de Salud (porFuera.css), para la barra del celular. */
export const FONDO = { claro: '#EEF0F1', oscuro: '#121416' };

/** Tapa toda la pantalla: el cronómetro y la medición. Se deja con «atrás» o con Escape, además de con su botón. */
export function Encima({ titulo, alSalir, children }: { titulo: string; alSalir: () => void; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const salir = useRef(alSalir);
  salir.current = alSalir;
  useCapa(true, 'hoja', alSalir);
  useEffect(() => {
    const [raiz, antes] = [document.getElementById('raiz')!, document.activeElement];
    raiz.inert = true;
    caja.current!.focus({ preventScroll: true });
    const alTeclear = (e: KeyboardEvent) => e.key === 'Escape' && salir.current();
    window.addEventListener('keydown', alTeclear);
    return () => {
      window.removeEventListener('keydown', alTeclear);
      // Si al salir se abrió una hoja, ella se encarga.
      raiz.inert = document.documentElement.classList.contains('con-hoja');
      volverA(antes);
    };
  }, []);
  useLayoutEffect(() => {
    const yo = caja.current!;
    return () => despedir(yo);
  }, []);
  return createPortal(
    <div className="modulo-salud sa-letra sa-encima" ref={caja} tabIndex={-1} role="dialog" aria-modal="true" aria-label={titulo}>
      {children}
    </div>,
    document.getElementById('hojas')!,
  );
}

interface PropsMasMenos {
  n: number;
  /** Lo que va después del número: «min» */
  de?: string;
  /** Si el número se dice de otra forma: «7 h 15» */
  enLetras?: string;
  /** Lo que cambia cada toque: «5 minutos» */
  que: string;
  alCambiar: (n: number) => void;
  paso?: number;
  min?: number;
  max?: number;
  /** Si el número también se puede escribir, cómo se llama: «Cuántas te quedan» */
  escribir?: string;
}
/** Más y menos, con el número en la mitad. */
export function MasMenos({ n, de, enLetras, que, alCambiar, paso = 1, min = 0, max = 999, escribir }: PropsMasMenos) {
  // Si no va en un número redondo, el primer toque lo lleva al que sigue: de 32, a 35 o a 30.
  const va = (d: number) => alCambiar(Math.min(max, Math.max(min, (d > 0 ? Math.floor(n / paso) + 1 : Math.ceil(n / paso) - 1) * paso)));
  return (
    <div className="sa-masmenos">
      <button type="button" onClick={() => va(-1)} disabled={n <= min} aria-label={`Quitar ${que}`}>
        <Icono nombre="menos" grosor={2.4} />
      </button>
      {escribir ? (
        <Escrito n={n} etiqueta={escribir} alCambiar={(x) => alCambiar(Math.min(max, Math.max(min, x)))} cifras={String(max).length} />
      ) : (
        <p aria-live="polite">
          <b>{enLetras ?? cifra(n)}</b> {de}
        </p>
      )}
      <button type="button" onClick={() => va(1)} disabled={n >= max} aria-label={`Sumar ${que}`}>
        <Icono nombre="mas" grosor={2.4} />
      </button>
    </div>
  );
}

/** El número de la mitad, para escribirlo: de 30 a 120 no se llega de a uno. */
function Escrito({ n, etiqueta, alCambiar, cifras }: { n: number; etiqueta: string; alCambiar: (n: number) => void; cifras: number }) {
  // Mientras se escribe puede quedar vacío; al salir vuelve a mostrar el que quedó.
  const [texto, setTexto] = useState<string>();
  return (
    <input
      className="sa-escrito"
      inputMode="numeric"
      autoComplete="off"
      enterKeyHint="done"
      aria-label={etiqueta}
      value={texto ?? n}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        const t = e.target.value.replace(/\D/g, '').slice(0, cifras);
        setTexto(t);
        alCambiar(Number(t));
      }}
      onBlur={() => setTexto(undefined)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  );
}

export function Chips<T extends string>({ opciones, valor, alCambiar, titulo }: { opciones: readonly (readonly [T, string])[]; valor: T; alCambiar: (v: T) => void; titulo: string }) {
  const caja = useRef<HTMLDivElement>(null);
  // El que está escogido se ve desde el principio, sin mover la página.
  useLayoutEffect(() => {
    const [c, b] = [caja.current!, caja.current!.querySelector<HTMLElement>('[aria-pressed=true]')];
    if (b) c.scrollLeft = b.offsetLeft - c.offsetLeft - (c.clientWidth - b.offsetWidth) / 2;
  }, []);
  return (
    <div className="sa-chips" role="group" aria-label={titulo} ref={caja}>
      {opciones.map(([v, dice]) => (
        <button
          type="button"
          key={v}
          aria-pressed={v === valor}
          onClick={(e) => {
            alCambiar(v);
            e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          }}
        >
          {dice}
        </button>
      ))}
    </div>
  );
}

export const Fuente = ({ de: [quien, donde] }: { de: readonly [string, string] }) => (
  <p className="sa-fuente">
    Sale de:{' '}
    <a href={donde} target="_blank" rel="noreferrer">
      {quien}
    </a>
    .
  </p>
);

/** Un texto grande, en renglones que no se parten. */
export const Grande = ({ en, abre }: { en: readonly string[]; abre?: boolean }) => (
  <p className={`sa-respuesta${abre ? ' sa-abre' : ''}`}>
    {en.map((r) => (
      <span key={r}>{r} </span>
    ))}
  </p>
);

/** Lo que va en el cronómetro, segundo a segundo. */
export function Reloj({ marcha }: { marcha: Marcha }) {
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    setAhora(Date.now());
    if (!marcha.corre) return;
    const id = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [marcha]);
  return reloj(loQueVa(marcha, ahora));
}
