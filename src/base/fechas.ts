/*
 * Fechas del celular (hora local), siempre como texto: 'AAAA-MM-DD' para un día
 * y 'AAAA-MM' para un mes. Así se comparan y se ordenan sin enredos de zona horaria.
 */

export const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

const p2 = (n: number) => String(n).padStart(2, '0');
export const mayuscula = (t: string) => t.charAt(0).toLocaleUpperCase('es') + t.slice(1);

export const isoDe = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const hoyISO = () => isoDe(new Date());

/** Convierte 'AAAA-MM-DD' o 'AAAA-MM' en fecha local. */
export function fechaDe(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, (m || 1) - 1, d || 1);
}

export const esFecha = (f: unknown): f is string => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f);

export function sumarDias(iso: string, dias: number): string {
  const d = fechaDe(iso);
  d.setDate(d.getDate() + dias);
  return isoDe(d);
}

/** Los siete días de su semana, de lunes a domingo. */
export function semanaDe(iso: string): string[] {
  const lunes = sumarDias(iso, -((fechaDe(iso).getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
}

export const mesDe = (iso: string) => iso.slice(0, 7);

export function sumarMeses(mes: string, delta: number): string {
  const d = fechaDe(mes);
  d.setMonth(d.getMonth() + delta);
  return mesDe(isoDe(d));
}

/** Meses de calendario entre dos meses: de '2026-11' a '2027-01' son 2. */
export function mesesEntre(desde: string, hasta: string): number {
  const a = fechaDe(desde);
  const b = fechaDe(hasta);
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
}

/** Días completos entre dos fechas (negativo si `hasta` va antes). */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((fechaDe(hasta).getTime() - fechaDe(desde).getTime()) / 86_400_000);
}

/** 'Diciembre de 2026' */
export function nombreMes(mes: string): string {
  const d = fechaDe(mes);
  return `${mayuscula(MESES[d.getMonth()])} de ${d.getFullYear()}`;
}

/** 'diciembre' si es de este año; 'diciembre de 2025' si no. */
export function mesEnFrase(mes: string, hoy: string): string {
  const d = fechaDe(mes);
  return hoy.slice(0, 4) === mes.slice(0, 4) ? MESES[d.getMonth()] : `${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

/** 'dic' */
export const mesCorto = (mes: string) => MESES_CORTOS[fechaDe(mes).getMonth()];

/** '22 dic' */
export const diaCorto = (iso: string) => `${fechaDe(iso).getDate()} ${mesCorto(iso)}`;

/** 'Buenas tardes', según la hora */
export function saludo(d = new Date()): string {
  const hora = d.getHours();
  return hora >= 5 && hora < 12 ? 'Buenos días' : hora >= 12 && hora < 19 ? 'Buenas tardes' : 'Buenas noches';
}

/** 'Martes, 22 de diciembre' */
export function nombreDia(iso: string): string {
  const d = fechaDe(iso);
  return `${mayuscula(DIAS[d.getDay()])}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

/** 'L', 'M', 'M', 'J', 'V', 'S', 'D' */
export const inicialDia = (iso: string) => mayuscula(DIAS[fechaDe(iso).getDay()][0]);

/** 'Hoy', 'Ayer' o 'Lunes, 21 de diciembre' */
export function diaCercano(iso: string, hoy: string): string {
  if (iso === hoy) return 'Hoy';
  if (iso === sumarDias(hoy, -1)) return 'Ayer';
  return nombreDia(iso);
}

/** '22 de diciembre', con el año solo si es otro. */
export function fechaCorta(iso: string, hoy: string): string {
  const d = fechaDe(iso);
  const base = `${d.getDate()} de ${MESES[d.getMonth()]}`;
  return iso.slice(0, 4) === hoy.slice(0, 4) ? base : `${base} de ${d.getFullYear()}`;
}

/** '3 de octubre a 22 de diciembre', o solo una si es el mismo día. */
export const deFechaAFecha = (desde: string, hasta: string, hoy: string) =>
  desde === hasta ? fechaCorta(desde, hoy) : `${fechaCorta(desde, hoy)} a ${fechaCorta(hasta, hoy)}`;

/** 'Hoy', 'Ayer' o '19 de diciembre' */
export const fechaCercana = (iso: string, hoy: string) => (iso === hoy || iso === sumarDias(hoy, -1) ? diaCercano(iso, hoy) : fechaCorta(iso, hoy));

/** Momento exacto para las copias: '22 de diciembre, 3:05 p. m.' */
export function momento(instante: string, hoy: string): string {
  const d = new Date(instante);
  if (Number.isNaN(d.getTime())) return '';
  const h = d.getHours();
  return `${fechaCorta(isoDe(d), hoy)}, ${h % 12 || 12}:${p2(d.getMinutes())} ${h < 12 ? 'a. m.' : 'p. m.'}`;
}
