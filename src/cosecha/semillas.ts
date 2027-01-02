import { mesDe, sumarMeses } from '../base/fechas';
import { cuantos } from '../base/formato';
import { seUsa, type IdModulo } from '../modulos/catalogo';
import { asunto, cocino, cosasDeCasa, cuantosDias, diasCompletos, librosDe, seMovio, type Fuente } from './cuentas';
import { frascoDe, SEMILLAS, type Como, type DatosCosecha, type IdSemilla, type Semilla } from './guardado';

/** Las semillas que propone la app: se cuentan solas, con lo que se anote. */
interface Clase {
  texto: string;
  de: IdModulo;
  cuenta: (f: Fuente, mes: string) => number;
  /** Cuánto se propone, según lo que se hizo este mes: un poco más, sin pasarse */
  meta: (antes: number) => number;
  unidad: readonly [string, string];
  /** «Cocinaste» 7 días */
  hizo: string;
  /** Hay con qué: no se propone leer a quien no tiene un libro */
  sirve?: (f: Fuente) => boolean;
}
const DIAS = ['día', 'días'] as const;
const entre = (min: number, x: number, max: number) => Math.min(max, Math.max(min, x));

export const CLASE: Record<IdSemilla, Clase> = {
  cocinar: { texto: 'Cocinar más', de: 'alimentacion', cuenta: (f, mes) => cuantosDias(cocino(f), mes), meta: (n) => entre(8, n + 4, 20), unidad: DIAS, hizo: 'Cocinaste' },
  moverme: { texto: 'Moverme más', de: 'salud', cuenta: (f, mes) => cuantosDias(seMovio(f), mes), meta: (n) => entre(8, n + 4, 20), unidad: DIAS, hizo: 'Te moviste' },
  leer: { texto: 'Terminar un libro', de: 'estanteria', cuenta: librosDe, meta: () => 1, unidad: ['libro', 'libros'], hizo: 'Terminaste', sirve: (f) => f.datos.estanteria.cosas.some((x) => x.clase === 'libro' && (x.en === 'voy' || x.en === 'pila')) },
  habitos: { texto: 'Cumplir mis hábitos', de: 'habitos', cuenta: diasCompletos, meta: (n) => entre(10, n + 5, 25), unidad: DIAS, hizo: 'Los cumpliste todos', sirve: (f) => asunto(f, 'cumplidos').length > 0 },
  casa: { texto: 'Hacer lo de la casa', de: 'casa', cuenta: cosasDeCasa, meta: (n) => entre(3, n + 2, 8), unidad: ['cosa', 'cosas'], hizo: 'Hiciste', sirve: (f) => f.datos.casa.tareas.length > 0 },
  gastos: { texto: 'Anotar mis gastos', de: 'finanzas', cuenta: (f, mes) => cuantosDias(new Set(asunto(f, 'movimientos').map((m) => m.fecha)), mes), meta: (n) => entre(12, n + 5, 25), unidad: DIAS, hizo: 'Anotaste' },
};

/** Tres para escoger: lo que ya se hace y puede crecer va antes que lo que se empezaría de cero. */
export function sugeridas(f: Fuente, mes: string): Semilla[] {
  return SEMILLAS.filter((id) => f.modulos.includes(CLASE[id].de) && (CLASE[id].sirve?.(f) ?? true))
    .map((id): Semilla => {
      const antes = CLASE[id].cuenta(f, mes);
      return { id, texto: CLASE[id].texto, antes, meta: CLASE[id].meta(antes), fue: '' };
    })
    .filter((s) => s.antes < s.meta)
    .sort((a, b) => Number(b.antes > 0) - Number(a.antes > 0) || a.antes / a.meta - b.antes / b.meta)
    .slice(0, 3);
}

export const cuanto = (id: IdSemilla, n: number) => cuantos(n, ...CLASE[id].unidad);
/** «12 días en el mes» */
export const laMeta = (s: Semilla) => (s.id ? `${cuanto(s.id, s.meta)} en el mes` : '');

export interface Avance {
  lleva: number;
  /** Con lo que lleva, cómo le va. '' si es de la persona y no ha dicho */
  va: Como | '';
}
/** Cómo va lo que se sembró para ese mes. */
export function avanceDe(s: Semilla, f: Fuente, mes: string): Avance {
  if (!s.id) return { lleva: 0, va: s.fue };
  const lleva = f.modulos.includes(CLASE[s.id].de) ? CLASE[s.id].cuenta(f, mes) : 0;
  return { lleva, va: s.fue || (lleva >= s.meta ? 'flor' : lleva ? 'crece' : 'no') };
}

/** Todavía hay para qué sembrar: el mes que sigue no se ha acabado. */
export const sePuedeSembrar = (f: Fuente, mes: string) => sumarMeses(mes, 1) >= mesDe(f.hoy);
/** Lo que se sembró para ese mes: va en el frasco del anterior. Si su módulo se apagó ya no se cuenta sola: la persona dice cómo le fue, como con una suya. */
export const semillaPara = (d: DatosCosecha, mes: string): Semilla | null => {
  const f = frascoDe(d, sumarMeses(mes, -1));
  const s = f?.guardado ? f.semilla : null;
  return s?.id && !seUsa(CLASE[s.id].de) ? { ...s, id: '' } : s;
};
export const semillaDe = (d: DatosCosecha, mes: string) => frascoDe(d, mes)?.semilla ?? null;
