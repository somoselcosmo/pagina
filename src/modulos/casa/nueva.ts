import { nuevoId } from '../../base/formato';
import { masMeses } from './cuentas';
import { SURTIDO } from './surtido';
import type { IdCosa, Tarea, Vez } from './tipos';

/** Lo que se puede contestar sin buscar una fecha. */
export const CUANDO_FUE = [
  { id: 'este-mes', texto: 'Este mes' },
  { id: 'tres-meses', texto: 'Hace unos 3 meses' },
  { id: 'mas', texto: 'Hace más' },
  { id: 'no-se', texto: 'No me acuerdo' },
] as const;

/** Lo que se está agregando a la casa. */
export interface Nueva {
  cosa: IdCosa;
  nombre: string;
  cada: number;
  cuando: (typeof CUANDO_FUE)[number]['id'];
  /** Con «Hace más»: el día que se escogió. '' mientras sea el que se propone */
  fecha: string;
  /** Se están cambiando el nombre y el tiempo */
  abierta: boolean;
}

/** Trae lo que se le suele hacer. Si ya está en la casa, lo escribe la persona: es otra cosa. */
export function nuevaDe(cosa: IdCosa, yaEsta: boolean): Nueva {
  const { tarea, cada } = SURTIDO[cosa];
  const nombre = yaEsta ? '' : tarea;
  return { cosa, nombre, cada, cuando: 'no-se', fecha: '', abierta: !nombre };
}

/** El día que se propone con «Hace más»: el de lo que ya toca. */
export const haceMas = (n: Pick<Nueva, 'cada'>, hoy: string): string => masMeses(hoy, -Math.max(6, n.cada));

function ultimaDe(n: Nueva, hoy: string): Pick<Vez, 'fecha' | 'aprox'> | null {
  if (n.cuando === 'no-se') return null;
  if (n.fecha && n.cuando === 'mas') return { fecha: n.fecha };
  return { fecha: n.cuando === 'este-mes' ? hoy : n.cuando === 'tres-meses' ? masMeses(hoy, -3) : haceMas(n, hoy), aprox: true };
}

/** Como queda guardada. */
export function tareaDe(n: Nueva, hoy: string): Tarea {
  const ultima = ultimaDe(n, hoy);
  return { id: nuevoId(), cosa: n.cosa, nombre: n.nombre, cada: n.cada, desde: hoy, veces: ultima ? [{ id: nuevoId(), quien: '', costo: 0, ...ultima }] : [] };
}
