import { diasEntre, fechaDe, sumarDias } from '../../base/fechas';

/* Los festivos de Colombia, los puentes y qué día es cuál. Todo se calcula en el celular, sin internet. */

export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
/** 0 es lunes y 6, domingo. */
export const diaSemana = (fecha: string) => (fechaDe(fecha).getDay() + 6) % 7;
export const nombreDe = (fecha: string) => DIAS[diaSemana(fecha)];

/** El Domingo de Pascua, del que salen cinco festivos. Es la cuenta de siempre, la de Meeus, Jones y Butcher. */
function pascua(ano: number): string {
  const [b, c, d] = [ano % 19, Math.floor(ano / 100), ano % 100];
  const h = (19 * b + c - Math.floor(c / 4) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (c % 4) + 2 * Math.floor(d / 4) - h - (d % 4)) % 7;
  const n = h + l - 7 * Math.floor((b + 11 * h + 22 * l) / 451) + 114;
  return `${ano}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String((n % 31) + 1).padStart(2, '0')}`;
}
/** Los que se corren pasan al lunes que sigue. Si caen lunes, se quedan. */
const alLunes = (fecha: string) => sumarDias(fecha, (7 - diaSemana(fecha)) % 7);

const DE_ANO = new Map<number, ReadonlyMap<string, string>>();
/** Los festivos de un año: los de la Ley 51 de 1983 y, desde 2026, el de la Ley 2578 de 2026 (notas/23-el-almanaque.md). */
export function festivos(ano: number): ReadonlyMap<string, string> {
  const ya = DE_ANO.get(ano);
  if (ya) return ya;
  const domingo = pascua(ano);
  const lista: [string, string][] = [
    [`${ano}-01-01`, 'Año Nuevo'],
    [alLunes(`${ano}-01-06`), 'Reyes Magos'],
    [alLunes(`${ano}-03-19`), 'San José'],
    [sumarDias(domingo, -3), 'Jueves Santo'],
    [sumarDias(domingo, -2), 'Viernes Santo'],
    [`${ano}-05-01`, 'Día del Trabajo'],
    [alLunes(sumarDias(domingo, 39)), 'Ascensión del Señor'],
    [alLunes(sumarDias(domingo, 60)), 'Corpus Christi'],
    [alLunes(sumarDias(domingo, 68)), 'Sagrado Corazón'],
    [alLunes(`${ano}-06-29`), 'San Pedro y San Pablo'],
    ...(ano >= 2026 ? [[alLunes(`${ano}-07-09`), 'Virgen de Chiquinquirá'] as [string, string]] : []),
    [`${ano}-07-20`, 'Día de la Independencia'],
    [`${ano}-08-07`, 'Batalla de Boyacá'],
    [alLunes(`${ano}-08-15`), 'Asunción de la Virgen'],
    [alLunes(`${ano}-10-12`), 'Día de la Raza'],
    [alLunes(`${ano}-11-01`), 'Todos los Santos'],
    [alLunes(`${ano}-11-11`), 'Independencia de Cartagena'],
    [`${ano}-12-08`, 'Inmaculada Concepción'],
    [`${ano}-12-25`, 'Navidad'],
  ];
  // Unos años caen dos el mismo día.
  const suyos = new Map<string, string>();
  for (const [f, nombre] of lista) suyos.set(f, suyos.has(f) ? `${suyos.get(f)} y ${nombre}` : nombre);
  DE_ANO.set(ano, suyos);
  return suyos;
}
export const festivo = (fecha: string) => festivos(Number(fecha.slice(0, 4))).get(fecha);
/** Va en rojo, como en los almanaques de papel. */
export const enRojo = (fecha: string) => diaSemana(fecha) === 6 || !!festivo(fecha);

const libre = (fecha: string) => diaSemana(fecha) > 4 || !!festivo(fecha);
/** El puente en el que cae un día: el primero y el último de los días seguidos sin trabajar, si son tres o más. */
export function puente(fecha: string): [string, string] | undefined {
  if (!libre(fecha)) return undefined;
  let [a, b] = [fecha, fecha];
  while (libre(sumarDias(a, -1))) a = sumarDias(a, -1);
  while (libre(sumarDias(b, 1))) b = sumarDias(b, 1);
  return diasEntre(a, b) > 1 ? [a, b] : undefined;
}

/** El primer festivo después de un día. */
export function proximoFestivo(fecha: string): { fecha: string; nombre: string } {
  const ano = Number(fecha.slice(0, 4));
  const [f, nombre] = [...festivos(ano), ...festivos(ano + 1)].filter(([x]) => x > fecha).sort(([a], [b]) => (a < b ? -1 : 1))[0];
  return { fecha: f, nombre };
}

/** Las hojas que le quedan al año después de esa. */
export const hojasQueQuedan = (fecha: string) => diasEntre(fecha, `${fecha.slice(0, 4)}-12-31`);
