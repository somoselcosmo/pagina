import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

export const ALTO_ITEM = 44;

export interface OpcionRueda<T> {
  valor: T;
  texto: string;
}

interface Props<T> {
  opciones: OpcionRueda<T>[];
  valor: T;
  alCambiar: (v: T) => void;
  /** Cómo se llama para quien usa un lector de pantalla: «Día» */
  etiqueta: string;
  ancho?: number | string;
}

/**
 * Una rueda como la de la alarma del celular: se gira con el dedo, se ajusta sola al valor más
 * cercano y también funciona con las flechas del teclado.
 */
export default function Rueda<T extends string | number>({ opciones, valor, alCambiar, etiqueta, ancho }: Props<T>) {
  const lista = useRef<HTMLDivElement>(null);
  const indice = Math.max(0, opciones.findIndex((o) => o.valor === valor));
  const [centro, setCentro] = useState(indice);
  const ultimo = useRef({ valor, alCambiar, opciones });
  ultimo.current = { valor, alCambiar, opciones };
  const espera = useRef<number>(undefined);

  // Lleva la rueda al valor actual (al abrir o si cambia desde fuera).
  useLayoutEffect(() => {
    const el = lista.current;
    if (!el) return;
    if (Math.round(el.scrollTop / ALTO_ITEM) !== indice) el.scrollTop = indice * ALTO_ITEM;
    setCentro(indice);
  }, [indice, opciones.length]);

  useEffect(() => () => window.clearTimeout(espera.current), []);

  const confirmar = () => {
    const el = lista.current;
    if (!el) return;
    const { opciones: ops, valor: v, alCambiar: cambiar } = ultimo.current;
    const i = Math.min(ops.length - 1, Math.max(0, Math.round(el.scrollTop / ALTO_ITEM)));
    if (ops[i] && ops[i].valor !== v) cambiar(ops[i].valor);
  };

  const alDesplazar = () => {
    const el = lista.current;
    if (!el) return;
    setCentro(Math.min(opciones.length - 1, Math.max(0, Math.round(el.scrollTop / ALTO_ITEM))));
    window.clearTimeout(espera.current);
    espera.current = window.setTimeout(confirmar, 140);
  };

  const irA = (i: number, suave = true) => {
    const j = Math.min(opciones.length - 1, Math.max(0, i));
    lista.current?.scrollTo({ top: j * ALTO_ITEM, behavior: suave ? 'smooth' : 'auto' });
    if (opciones[j].valor !== valor) alCambiar(opciones[j].valor);
  };

  const alTeclear = (e: KeyboardEvent) => {
    const saltos: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 };
    if (e.key in saltos) irA(indice + saltos[e.key]);
    else if (e.key === 'Home') irA(0);
    else if (e.key === 'End') irA(opciones.length - 1);
    else return;
    e.preventDefault();
  };

  const id = `rueda-${etiqueta.replace(/\W/g, '')}`;
  return (
    <div className="av-rueda" style={{ width: ancho }}>
      <div className="av-rueda-banda" aria-hidden="true" />
      <div
        className="av-rueda-lista"
        ref={lista}
        role="listbox"
        tabIndex={0}
        aria-label={etiqueta}
        aria-activedescendant={`${id}-${indice}`}
        onScroll={alDesplazar}
        onKeyDown={alTeclear}
        onScrollEnd={confirmar}
      >
        {opciones.map((o, i) => (
          <div
            key={String(o.valor)}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === indice}
            className={`av-rueda-item ${i === centro ? 'av-activa' : ''}`}
            onClick={() => irA(i)}
          >
            {o.texto}
          </div>
        ))}
      </div>
    </div>
  );
}
