/*
 * El molde de las instrucciones de un módulo (notas/44-instrucciones-de-cada-modulo.md). Salen la primera vez que se abre vacío.
 * Un paso por pantalla, con «Saltar». Si hay uno importante, «Saltar» lleva a él: es lo único que siempre se ve.
 * Cada módulo pone sus pasos, y los colores son los suyos. Los estilos están en src/estilos/instrucciones.css.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useCapa } from '../base/useCapa';
import Icono, { type NombreIcono } from './Icono';

export interface PasoDeInstrucciones {
  id: string;
  titulo: string;
  dice: string;
  que: ReactNode;
  /** Va fijo encima del botón: las teclas de la plata */
  pie?: ReactNode;
  /** No se salta */
  importante?: true;
  /** Si el botón no dice «Siguiente» */
  boton?: string;
}

interface Props {
  pasos: readonly PasoDeInstrucciones[];
  /** Se leyeron o se saltaron: sigue el módulo */
  alTerminar: () => void;
  /** Se devolvió desde el primer paso: la próxima vez vuelven a salir */
  alSalir: () => void;
}

export default function Instrucciones({ pasos, alTerminar, alSalir }: Props) {
  const [n, setN] = useState(0);
  const [atras, setAtras] = useState(false);
  /** Desde qué paso se saltó a lo importante. */
  const [salto, setSalto] = useState<number>();
  const titulo = useRef<HTMLHeadingElement>(null);
  const cuerpo = useRef<HTMLElement>(null);
  const paso = pasos[n];

  /** En un celular pequeño queda algo más abajo: se nota, y en lo importante el botón primero lleva hasta allá. */
  const [hayMas, setHayMas] = useState(false);
  useEffect(() => {
    const c = cuerpo.current!;
    const mira = () => setHayMas(c.scrollHeight - c.clientHeight - c.scrollTop > 24);
    const o = new ResizeObserver(mira);
    for (const x of [c, ...c.children]) o.observe(x);
    c.addEventListener('scroll', mira, { passive: true });
    return () => {
      o.disconnect();
      c.removeEventListener('scroll', mira);
    };
  }, [n]);

  const ir = (a: number) => {
    setAtras(a < n);
    setN(a);
    // Con lector de pantalla, se sigue leyendo desde el título nuevo.
    requestAnimationFrame(() => titulo.current?.focus({ preventScroll: true }));
  };
  const volver = () => {
    const a = salto ?? n - 1;
    setSalto(undefined);
    ir(a);
    return a > 0;
  };
  useCapa(n > 0, 'pantalla', volver);

  const importante = pasos.findIndex((p) => p.importante);
  const saltar = () => {
    if (importante <= n) return alTerminar();
    setSalto(n);
    ir(importante);
  };
  const ultimo = salto !== undefined || n === pasos.length - 1;
  const faltaLeer = !!paso.importante && hayMas;
  const seguir = () => {
    if (faltaLeer) cuerpo.current!.scrollBy({ top: cuerpo.current!.clientHeight * 0.8, behavior: 'smooth' });
    else if (ultimo) alTerminar();
    else ir(n + 1);
  };

  return (
    <>
      <header className="ins-cabeza">
        <button type="button" className="boton-icono" onClick={n > 0 ? volver : alSalir} aria-label={n > 0 ? 'Paso anterior' : 'Volver'}>
          <Icono nombre="atras" />
        </button>
        {pasos.length > 1 && (
          <div className="ins-pasos" role="progressbar" aria-label="Instrucciones" aria-valuemin={1} aria-valuemax={pasos.length} aria-valuenow={n + 1}>
            {pasos.map((p, i) => (
              <i key={p.id} className={i <= n ? 'ya' : ''} />
            ))}
          </div>
        )}
        {!paso.importante && n < pasos.length - 1 && (
          <button type="button" className="ins-saltar" onClick={saltar}>
            Saltar
          </button>
        )}
      </header>
      <main className={`ins-cuerpo ins-paso-${paso.id}${atras ? ' atras' : ''}`} key={paso.id} ref={cuerpo}>
        <h1 ref={titulo} tabIndex={-1}>
          {paso.titulo}
        </h1>
        <p className="ins-dice">{paso.dice}</p>
        {paso.que}
      </main>
      <footer className={`ins-pie${hayMas ? ' hay-mas' : ''}`}>
        {paso.pie}
        <button type="button" className="boton" onClick={seguir}>
          {faltaLeer ? 'Seguir leyendo' : salto !== undefined ? 'Entendido, entrar' : (paso.boton ?? 'Siguiente')}
        </button>
      </footer>
    </>
  );
}

/** Lo que vale para todos los módulos: nada sale del celular. */
export const DATOS_AQUI = ['celular', 'Tus datos se quedan aquí', 'Están solo en este celular. Si lo pierdes, se pierden: saca una copia en Ajustes.'] as const;

/** Las cosas que hay que leer, una debajo de la otra. La primera es la más importante: su dibujo va en rojo. */
export const LoImportante = ({ cosas }: { cosas: readonly (readonly [icono: NombreIcono, titulo: string, dice: string])[] }) => (
  <ul className="ins-importante">
    {cosas.map(([icono, titulo, dice]) => (
      <li key={titulo}>
        <Icono nombre={icono} tamano={26} />
        <div>
          <strong>{titulo}</strong>
          {dice}
        </div>
      </li>
    ))}
  </ul>
);
