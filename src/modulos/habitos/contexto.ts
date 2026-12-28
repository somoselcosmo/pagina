import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useCajon } from '../../base/cajon';
import { useCartelera } from '../cartelera';
import { habitos } from './datos';
import type { DatosHabitos, Solo } from './tipos';
import { conLoVisto } from './vistos';

export type VistaHabitos = 'hoy' | 'jardin';

export type HojaHabitos =
  /** Uno nuevo, para sembrar o para dejar. `texto` es lo que ya va escrito */
  | { que: 'sembrar'; texto?: string; modo?: 'dejar' }
  /** Cómo va: su racha y su mes */
  | { que: 'habito'; id: string }
  | { que: 'cambiar'; id: string }
  /** Lo mismo, de algo que se está dejando o ya se dejó */
  | { que: 'hueco'; id: string }
  | { que: 'cambiarHueco'; id: string }
  /** Una matera de la repisa */
  | { que: 'mes'; mes: string };

export type Cambiar = (hacer: (d: DatosHabitos) => DatosHabitos, aviso?: string) => Promise<boolean>;

export interface EnHabitos {
  datos: DatosHabitos;
  hoy: string;
  abrir: (h: HojaHabitos) => void;
  /** Guarda un cambio. Con `aviso`, lo dice y deja deshacerlo. Devuelve true solo si quedó guardado. */
  cambiar: Cambiar;
  ir: (v: VistaHabitos) => void;
  /** Lo que se acaba de sembrar: se ve pintado un momento */
  recien: ReadonlySet<string>;
}

export const Contexto = createContext<EnHabitos>(null!);
export const useHabitos = () => useContext(Contexto);

/** Los hábitos, al día con lo que se anota en los otros módulos. */
export function useDatos(hoy: string): DatosHabitos {
  const guardados = useCajon(habitos);
  const agua = useCartelera('agua');
  const ejercicio = useCartelera('ejercicio');
  const movimientos = useCartelera('movimientos');
  const datos = useMemo(() => conLoVisto(guardados, { agua, ejercicio, movimientos }, hoy), [guardados, agua, ejercicio, movimientos, hoy]);
  useEffect(() => {
    // Se ve de una vez, y se guarda para que siga ahí si el otro módulo se quita. Si no se pudo, se vuelve a mirar al abrir.
    if (datos !== guardados) habitos.cambiar((d) => conLoVisto(d, { agua, ejercicio, movimientos }, hoy)).catch(console.error);
  }, [datos, guardados, agua, ejercicio, movimientos, hoy]);
  return datos;
}

/** Lo que otro módulo agregado podría marcar solo. */
export function useSolos(): readonly Solo[] {
  const [agua, ejercicio, gastos] = [useCartelera('agua') !== null, useCartelera('ejercicio') !== null, useCartelera('movimientos') !== null];
  return useMemo(() => [...(agua ? (['agua'] as const) : []), ...(ejercicio ? (['ejercicio'] as const) : []), ...(gastos ? (['gastos'] as const) : [])], [agua, ejercicio, gastos]);
}

/** Al marcar uno, el texto se acorta. Su sitio no se encoge con él: nada se corre debajo del dedo. */
export function useSinEncoger() {
  const sitio = useRef<HTMLDivElement>(null);
  const mayor = useRef({ ancho: 0, alto: 0 });
  useLayoutEffect(() => {
    const el = sitio.current;
    if (!el) return;
    if (mayor.current.ancho !== el.offsetWidth) {
      el.style.minHeight = '';
      mayor.current = { ancho: el.offsetWidth, alto: 0 };
    }
    mayor.current.alto = Math.max(mayor.current.alto, el.offsetHeight);
    el.style.minHeight = `${mayor.current.alto}px`;
  });
  return sitio;
}
