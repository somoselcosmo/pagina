/*
 * Fechas del celular (hora local), siempre como texto: 'AAAA-MM-DD' para un día
 * y 'AAAA-MM' para un mes. Así se comparan y se ordenan sin enredos de zona horaria.
 */

export const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

const p2 = (n: number) => String(n).padStart(2, '0');
export const mayuscula = (t: string) => t.charAt(0).toLocaleUpperCase('es') + t.slice(1);

export const isoDe = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const hoyISO = () => isoDe(new Date());
/** '09:05' */
export const horaDe = (d: Date) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;

/** Convierte 'AAAA-MM-DD' o 'AAAA-MM' en fecha local. */
export function fechaDe(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, (m || 1) - 1, d || 1);
}

export const esFecha = (f: unknown): f is string => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f);

/** '09:05', de '00:00' a '23:59' */
export const esHora = (h: unknown): h is string => typeof h === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(h);

export function sumarDias(iso: string, dias: number): string {
  const d = fechaDe(iso);
  d.setDate(d.getDate() + dias);
  return isoDe(d);
}

/** 0 es lunes y 6, domingo. */
export const diaSemana = (iso: string) => (fechaDe(iso).getDay() + 6) % 7;
/** 'martes' */
export const nombreDe = (iso: string) => DIAS[diaSemana(iso)];

export const mesDe = (iso: string) => iso.slice(0, 7);

export function sumarMeses(mes: string, delta: number): string {
  const d = fechaDe(mes);
  d.setMonth(d.getMonth() + delta);
  return mesDe(isoDe(d));
}

/** Cuántos días tiene un mes: '2026-02' → 28 */
export const diasDelMes = (mes: string) => Number(sumarDias(`${sumarMeses(mes, 1)}-01`, -1).slice(8));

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

/** 'Martes, 22 de diciembre' */
export function nombreDia(iso: string): string {
  const d = fechaDe(iso);
  return `${mayuscula(nombreDe(iso))}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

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

/** '3:05 p. m.', con espacios que no se parten: queda en un solo renglón. */
export const laHora = (h: number, minutos: number) => `${h % 12 || 12}:${p2(minutos)}\u00a0${h < 12 ? 'a' : 'p'}.\u00a0m.`;

/** Momento exacto para las copias: '22 de diciembre, 3:05 p. m.' */
export function momento(instante: string, hoy: string): string {
  const d = new Date(instante);
  if (Number.isNaN(d.getTime())) return '';
  return `${fechaCorta(isoDe(d), hoy)}, ${laHora(d.getHours(), d.getMinutes())}`;
}
