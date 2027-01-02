import type { Ajustes } from '../base/ajustes';
import { sumarDias } from '../base/fechas';
import { A_LA_VISTA, esModulo, modulo, MODULOS, type IdModulo } from '../modulos/catalogo';
import { CELDAS, DIAS_DE_USO, HECHOS, type IdCelda } from './celdas';
import type { DatosPanal } from './guardado';

/** De dónde salen las cuentas. */
export interface DeDonde {
  /** Los datos de cada módulo */
  datos: Readonly<Record<IdModulo, unknown>>;
  ajustes: Pick<Ajustes, 'ultimaCopia'>;
  hoy: string;
  /** Es de madrugada, y la app está abierta */
  madrugada?: boolean;
}

/** El menú se borra al mes. Lo cocinado de menos días que estos todavía está ahí: si ya no aparece, se deshizo. */
const SIGUE_EN_EL_MENU = 25;

/** Si lo de un módulo falla, las celdas de los demás siguen. */
function sinFallar<T>(id: IdModulo, hacer: () => T, siFalla: T): T {
  try {
    return hacer();
  } catch (e) {
    console.error(`Lo que «${id}» cuenta para Mi panal falló:`, e);
    return siFalla;
  }
}

/** Los días en que se usó: cuando se abrió, y los de lo que hay anotado. Los primeros que hacen falta. */
function diasDe(p: DatosPanal, id: IdModulo, { datos, hoy }: DeDonde): string[] {
  const anotados = sinFallar(id, () => modulo(id).panal.dias(datos[id]), []);
  return [...new Set([...(p.dias[id] ?? []), ...anotados])].filter((f) => f.length === 10 && f <= hoy).sort().slice(0, DIAS_DE_USO);
}

/** Todo lo que se ha cocinado. */
export function platosDe(p: DatosPanal, { datos, hoy }: Pick<DeDonde, 'datos' | 'hoy'>): string[] {
  const hay = MODULOS.flatMap((m) => sinFallar(m.id, () => m.panal.platos?.(datos[m.id]) ?? [], [])).filter((x) => x.slice(0, 10) <= hoy);
  const limite = sumarDias(hoy, -SIGUE_EN_EL_MENU);
  return [...new Set([...p.platos.filter((x) => x.slice(0, 10) < limite), ...hay])].sort();
}
/** Las veces que se ha cocinado el que más. */
const elMasRepetido = (platos: readonly string[]) => {
  const veces = new Map<string, number>();
  for (const x of platos) veces.set(x.slice(11), (veces.get(x.slice(11)) ?? 0) + 1);
  return Math.max(0, ...veces.values());
};

export const metaDe = (id: IdCelda) => (id === 'todo' ? A_LA_VISTA.length : esModulo(id) ? DIAS_DE_USO : HECHOS[id].meta);

/** Cuánto lleva cada celda. Una llena lo lleva todo, aunque lo anotado ya no esté. */
export function loQueLleva(p: DatosPanal, de: DeDonde): Record<IdCelda, number> {
  const platos = platosDe(p, de);
  const deModulos = Object.assign({}, ...MODULOS.map((m) => sinFallar(m.id, () => m.panal.lleva?.(de.datos[m.id]) ?? {}, {}))) as Partial<Record<IdCelda, number>>;
  const suelto: Partial<Record<IdCelda, number>> = {
    ...deModulos,
    platos: platos.length,
    pez: elMasRepetido(platos),
    copia: de.ajustes.ultimaCopia ? 1 : 0,
    luna: de.madrugada ? 1 : 0,
  };
  const lleva = {} as Record<IdCelda, number>;
  for (const id of CELDAS) {
    if (id === 'todo') continue;
    const va = p.llenas[id] ? Infinity : esModulo(id) ? diasDe(p, id, de).length : (suelto[id] ?? 0);
    lleva[id] = Math.min(metaDe(id), va);
  }
  lleva.todo = p.llenas.todo ? metaDe('todo') : A_LA_VISTA.filter((m) => lleva[m.id] >= DIAS_DE_USO).length;
  return lleva;
}

/** Con lo que hay anotado, cómo queda el panal. Si no cambia nada, es el mismo. */
export function alDia(p: DatosPanal, de: DeDonde): DatosPanal {
  const lleva = loQueLleva(p, de);
  const recien = CELDAS.filter((id) => !p.llenas[id] && lleva[id] >= metaDe(id));
  const platos = platosDe(p, de);
  const mismos = platos.length === p.platos.length && platos.every((x, i) => x === p.platos[i]);
  if (!recien.length && mismos) return p;
  const llenas = { ...p.llenas };
  const dias = { ...p.dias };
  for (const id of recien) {
    // La de un módulo se llenó el séptimo día, aunque la app se entere después.
    llenas[id] = esModulo(id) ? diasDe(p, id, de).at(-1)! : de.hoy;
    if (esModulo(id)) delete dias[id];
  }
  return { ...p, llenas, dias, nuevas: [...p.nuevas, ...recien], platos };
}

/** Se abrió un módulo. */
export function usado(p: DatosPanal, id: IdModulo, hoy: string): DatosPanal {
  const l = p.dias[id] ?? [];
  return p.llenas[id] || l.includes(hoy) ? p : { ...p, dias: { ...p.dias, [id]: [...l, hoy].sort().slice(0, DIAS_DE_USO) } };
}

export const cuantasLlenas = (p: DatosPanal) => CELDAS.filter((id) => p.llenas[id]).length;
export const esSecreta = (id: IdCelda) => id !== 'todo' && !esModulo(id) && !!HECHOS[id].secreta;
/** La que está más cerca de llenarse. Las secretas no se cuentan. '' si no falta ninguna */
export const laQueSigue = (p: DatosPanal, lleva: Record<IdCelda, number>): IdCelda | '' =>
  CELDAS.filter((id) => !p.llenas[id] && id !== 'todo' && !esSecreta(id)).sort((a, b) => lleva[b] / metaDe(b) - lleva[a] / metaDe(a))[0] ?? '';
export const nombreDe = (id: IdCelda) => (id === 'todo' ? 'La Colmena completa' : esModulo(id) ? modulo(id).nombre : HECHOS[id].nombre);
