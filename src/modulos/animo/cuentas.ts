import { diasEntre, sumarDias } from '../../base/fechas';
import { CRUDA, type Clima } from '../dibujos/Cometa';
import { climaDe, CLIMAS_IDS, esBueno, esDuro, lanaDe } from './climas';
import type { DatosAnimo, Marca } from './tipos';

export interface Dia {
  fecha: string;
  /** Lo que se marcó, en orden. Vacío: ese día no se marcó */
  marcas: readonly Marca[];
}

/** Los días de un tramo, uno por uno, con lo que se marcó en cada uno. */
export function diasDe(marcas: readonly Marca[], desde: string, hasta: string): Dia[] {
  const suyas = new Map<string, Marca[]>();
  for (const m of marcas) {
    const l = suyas.get(m.fecha);
    if (l) l.push(m);
    else suyas.set(m.fecha, [m]);
  }
  const dias: Dia[] = [];
  for (let fecha = desde; fecha <= hasta; fecha = sumarDias(fecha, 1)) dias.push({ fecha, marcas: suyas.get(fecha) ?? [] });
  return dias;
}

/** Hasta dónde va el tejido: la hilera de hoy se teje al marcar. */
export const ultimoTejido = (marcas: readonly Marca[], hoy: string) => (marcas.some((m) => m.fecha === hoy) ? hoy : sumarDias(hoy, -1));

/** Los últimos días, del más nuevo al más viejo. */
export function losUltimos(marcas: readonly Marca[], hoy: string, cuantos: number): Dia[] {
  const fin = ultimoTejido(marcas, hoy);
  return diasDe(marcas, sumarDias(fin, 1 - cuantos), fin).reverse();
}

/** Los moños de la cola: cómo terminó cada uno de los siete últimos días. */
export const colaDe = (marcas: readonly Marca[], hoy: string): string[] => losUltimos(marcas, hoy, 7).map((d) => (d.marcas.length ? lanaDe(d.marcas.at(-1)!) : CRUDA));

/** Los climas de un día, en el orden en que llegaron. */
export const climasDe = ({ marcas }: Pick<Dia, 'marcas'>): Clima[] => [...new Set(marcas.map(climaDe))];

// ---------- La ruana ----------

export const HILERAS = 365;

export interface Ruana {
  desde: string;
  /** El día en que se teje la última hilera */
  termina: string;
}

/** Una por cada año desde la primera marca, de la más vieja a la de ahora. */
export function ruanas(marcas: readonly Marca[], hoy: string): Ruana[] {
  const primera = marcas[0]?.fecha;
  const fin = ultimoTejido(marcas, hoy);
  if (!primera || primera > fin) return [];
  return Array.from({ length: Math.floor(diasEntre(primera, fin) / HILERAS) + 1 }, (_, i) => {
    const desde = sumarDias(primera, i * HILERAS);
    return { desde, termina: sumarDias(desde, HILERAS - 1) };
  });
}

/** Lo que va tejido de una ruana. */
export function hileras(marcas: readonly Marca[], { desde, termina }: Ruana, hoy: string): Dia[] {
  const fin = ultimoTejido(marcas, hoy);
  return diasDe(marcas, desde, termina < fin ? termina : fin);
}

/** Cuántos días hubo de cada clima, del que más al que menos. Un día con dos climas cuenta en los dos. */
export function contar(dias: readonly Dia[]): { clima: Clima; dias: number }[] {
  const cuenta = Object.fromEntries(CLIMAS_IDS.map((c) => [c, 0])) as Record<Clima, number>;
  for (const d of dias) for (const c of climasDe(d)) cuenta[c]++;
  return CLIMAS_IDS.map((clima) => ({ clima, dias: cuenta[clima] })).sort((a, b) => b.dias - a.dias);
}

// ---------- El paraguas ----------

export interface Guardada {
  id: string;
  fecha: string;
  texto: string;
  /** Cómo estaba el cielo cuando se escribió. Si se guardó directamente en el paraguas, no se sabe */
  clima?: Clima;
}

/** Lo que se escribió en los ratos buenos, para los malos. */
export const enElParaguas = (d: DatosAnimo): Guardada[] => [
  ...d.marcas.filter((m) => m.texto && !m.fuera && esBueno(m)).map((m) => ({ id: m.id, fecha: m.fecha, texto: m.texto, clima: climaDe(m) })),
  ...d.cosas,
];

const SEGUIDOS = 5;
/**
 * Los últimos cinco días marcados fueron solo de lluvia o tormenta, y todos son de esta semana. No se diagnostica
 * nada: apenas se sugiere contarle a alguien.
 */
export function vanDuros(marcas: readonly Marca[], hoy: string): boolean {
  const dias = diasDe(marcas, sumarDias(hoy, -6), hoy).filter((d) => d.marcas.length).slice(-SEGUIDOS);
  return dias.length === SEGUIDOS && dias.every((d) => d.marcas.every(esDuro));
}
