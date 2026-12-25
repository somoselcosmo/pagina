/* Lo que el almanaque sabe sin internet: los festivos de Colombia, la luna y qué día es «el jueves que viene». */

const DIA = 86_400_000;
const p2 = (n: number) => String(n).padStart(2, '0');
const utc = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const mas = (fecha: string, dias: number) => iso(utc(fecha) + dias * DIA);
/** 0 es lunes; 6, domingo. */
export const diaSemana = (fecha: string) => (new Date(utc(fecha)).getUTCDay() + 6) % 7;
export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// ---------- Festivos ----------

/** El Domingo de Pascua, del que salen seis festivos. */
function pascua(a: number): string {
  const b = a % 19, c = Math.floor(a / 100), d = a % 100;
  const h = (19 * b + c - Math.floor(c / 4) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (c % 4) + 2 * Math.floor(d / 4) - h - (d % 4)) % 7;
  const m = Math.floor((b + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return `${a}-${p2(Math.floor(n / 31))}-${p2((n % 31) + 1)}`;
}
const alLunes = (fecha: string) => mas(fecha, (7 - diaSemana(fecha)) % 7);

const DE_ANO = new Map<number, Map<string, string>>();
/** Los festivos de un año: Ley 51 de 1983 y, desde 2026, Ley 2578 de 2026. */
export function festivos(ano: number): Map<string, string> {
  const ya = DE_ANO.get(ano);
  if (ya) return ya;
  const dom = pascua(ano);
  const lista: [string, string][] = [
    [`${ano}-01-01`, 'Año Nuevo'],
    [alLunes(`${ano}-01-06`), 'Reyes Magos'],
    [alLunes(`${ano}-03-19`), 'San José'],
    [mas(dom, -3), 'Jueves Santo'],
    [mas(dom, -2), 'Viernes Santo'],
    [`${ano}-05-01`, 'Día del Trabajo'],
    [alLunes(mas(dom, 39)), 'Ascensión del Señor'],
    [alLunes(mas(dom, 60)), 'Corpus Christi'],
    [alLunes(mas(dom, 68)), 'Sagrado Corazón'],
    [alLunes(`${ano}-06-29`), 'San Pedro y San Pablo'],
    [`${ano}-07-20`, 'Día de la Independencia'],
    [`${ano}-08-07`, 'Batalla de Boyacá'],
    [alLunes(`${ano}-08-15`), 'Asunción de la Virgen'],
    [alLunes(`${ano}-10-12`), 'Día de la Raza'],
    [alLunes(`${ano}-11-01`), 'Todos los Santos'],
    [alLunes(`${ano}-11-11`), 'Independencia de Cartagena'],
    [`${ano}-12-08`, 'Inmaculada Concepción'],
    [`${ano}-12-25`, 'Navidad'],
  ];
  if (ano >= 2026) lista.push([alLunes(`${ano}-07-09`), 'Virgen de Chiquinquirá']);
  const m = new Map<string, string>();
  for (const [f, n] of lista) m.set(f, m.has(f) ? `${m.get(f)} y ${n}` : n);
  DE_ANO.set(ano, m);
  return m;
}
export const festivo = (fecha: string) => festivos(+fecha.slice(0, 4)).get(fecha);
/** Va en rojo, como en los almanaques de papel. */
export const enRojo = (fecha: string) => diaSemana(fecha) === 6 || !!festivo(fecha);

/** El puente en el que cae un día: el primero y el último de los días seguidos sin trabajar, si son tres o más. */
export function puente(fecha: string): [string, string] | undefined {
  const libre = (f: string) => diaSemana(f) > 4 || !!festivo(f);
  if (!libre(fecha)) return undefined;
  let a = fecha, b = fecha;
  while (libre(mas(a, -1))) a = mas(a, -1);
  while (libre(mas(b, 1))) b = mas(b, 1);
  return (utc(b) - utc(a)) / DIA >= 2 ? [a, b] : undefined;
}

// ---------- La luna ----------

const sen = (g: number) => Math.sin((g * Math.PI) / 180);
/** Cuánto le ha dado la luna a la Tierra desde la última luna nueva, en grados: 180 es llena (Meeus, cap. 48). */
function vuelta(ms: number): number {
  const t = (ms / DIA + 2440587.5 - 2451545) / 36525;
  const d = 297.8501921 + 445267.1114034 * t, m = 357.5291092 + 35999.0502909 * t, n = 134.9633964 + 477198.8675055 * t;
  const x = d + 6.289 * sen(n) - 2.1 * sen(m) + 1.274 * sen(2 * d - n) + 0.658 * sen(2 * d) + 0.214 * sen(2 * n) + 0.11 * sen(d);
  return ((x % 360) + 360) % 360;
}
export interface Luna {
  /** Qué parte se ve alumbrada, de 0 a 1 */
  luz: number;
  crece: boolean;
  nombre: string;
}
export function luna(fecha: string): Luna {
  const amanece = utc(fecha) + 5 * 3_600_000; // medianoche en Colombia
  const a = vuelta(amanece), b = vuelta(amanece + DIA), v = vuelta(amanece + DIA * 0.8);
  const luz = (1 - Math.cos((v * Math.PI) / 180)) / 2;
  const pasa = (g: number) => (a <= g && b > g) || (g === 0 && b < a);
  const nombre = pasa(0) ? 'Luna nueva' : pasa(90) ? 'Cuarto creciente' : pasa(180) ? 'Luna llena' : pasa(270) ? 'Cuarto menguante' : v < 180 ? 'Creciente' : 'Menguante';
  return { luz, crece: v < 180, nombre };
}

// ---------- Entender lo que se escribe ----------

export type Repite = 'dia' | 'semana' | 'mes' | 'ano';
export interface Entendido {
  /** Lo que hay que hacer, ya sin la fecha ni la hora */
  que: string;
  fecha?: string;
  hora?: string;
  repite?: Repite;
}
const NUMEROS: Record<string, number> = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15 };
const cuanto = (t: string) => NUMEROS[t] ?? Number(t);
const N = `(\\d{1,2}|${Object.keys(NUMEROS).join('|')})`;
const SEMANA = '(lunes|martes|miercoles|jueves|viernes|sabado|domingo)s?';
const MES = '(ene(?:ro)?|feb(?:rero)?|mar(?:zo)?|abr(?:il)?|may(?:o)?|jun(?:io)?|jul(?:io)?|ago(?:sto)?|sep(?:tiembre)?|oct(?:ubre)?|nov(?:iembre)?|dic(?:iembre)?)';
const sinTildes = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const CORTOS = MESES.map((m) => m.slice(0, 3));
const existe = (a: number, m: number, d: number) => m >= 1 && m <= 12 && d >= 1 && d <= new Date(Date.UTC(a, m, 0)).getUTCDate();

/** «Odontólogo el jueves a las 3» → odontólogo, ese jueves, 15:00. Lo que no entiende lo deja escrito. */
export function entender(texto: string, hoy: string): Entendido {
  let queda = texto.normalize('NFC');
  const r: Entendido = { que: '' };
  const busca = (patron: string, usa: (m: RegExpMatchArray) => boolean | void) => {
    const m = sinTildes(queda).match(new RegExp(`(?<![\\p{L}\\d])(?:${patron})(?![\\p{L}\\d])`, 'u'));
    if (!m || usa(m) === false) return;
    queda = `${queda.slice(0, m.index)} ${queda.slice(m.index! + m[0].length)}`;
  };
  const elQueViene = (d: string) => mas(hoy, (DIAS.map(sinTildes).indexOf(d) - diaSemana(hoy) + 7) % 7 || 7);

  busca(`(?:cada|todos los|todas las|los) ${SEMANA}`, (m) => { r.repite = 'semana'; r.fecha = elQueViene(m[1]); });
  busca('(?:cada|todos los|todas las) (dia|semana|mes|ano)(?:e?s)?', (m) => { r.repite ??= m[1] as Repite; });

  busca(`(?:a|como a)? ?las? ${N}(?:(?::| y )(\\d{2}|media|cuarto))?(?: en punto)?(?: ?([ap])\\.? ?m\\.?| de la (manana|tarde|noche|madrugada)| del dia)?`, (m) => ponerHora(m[1], m[2], m[3], m[4]));
  busca(`(\\d{1,2})(?::(\\d{2}))? ?([ap])\\.? ?m\\.?`, (m) => ponerHora(m[1], m[2], m[3]));
  busca('(\\d{1,2}):(\\d{2})', (m) => ponerHora(m[1], m[2]));
  busca('(?:al |a )?mediodia', () => { r.hora ??= '12:00'; });
  function ponerHora(h: string, min?: string, ap?: string, parte?: string): boolean | void {
    let n = cuanto(h);
    if (r.hora || !(n >= 0 && n < 24)) return false;
    const tarde = ap === 'p' || parte === 'tarde' || parte === 'noche' || (!ap && !parte && n < 7);
    if (tarde && n < 12 && n > 0) n += 12;
    if (n === 12 && (ap === 'a' || parte === 'madrugada')) n = 0;
    r.hora = `${p2(n)}:${min === 'media' ? '30' : min === 'cuarto' ? '15' : (min ?? '00')}`;
  }

  if (!r.fecha) {
    const [a0] = [+hoy.slice(0, 4)];
    const deAno = (m: number, d: number, a?: string) => {
      const ano = a ? +a : a0;
      if (!existe(ano, m, d)) return false;
      const f = `${ano}-${p2(m)}-${p2(d)}`;
      r.fecha = !a && f < hoy ? `${ano + 1}${f.slice(4)}` : f;
    };
    busca(`(?:para )?(?:el )?(?:${SEMANA} )?(\\d{1,2})(?: de |/| )${MES}(?: del? (\\d{4}))?`, (m) => deAno(CORTOS.indexOf(m[3].slice(0, 3)) + 1, +m[2], m[4]));
    if (!r.fecha) busca('(?:para )?(?:el )?(\\d{1,2})/(\\d{1,2})', (m) => deAno(+m[2], +m[1]));
    if (!r.fecha) busca('(?:para )?(pasado manana|hoy|(?<!la )manana)', (m) => { r.fecha = mas(hoy, m[1] === 'hoy' ? 0 : m[1] === 'manana' ? 1 : 2); });
    if (!r.fecha) busca(`(?:para )?(?:(?:el|este) )?(?:proximo )?${SEMANA}(?: que viene| proximo)?`, (m) => { r.fecha = elQueViene(m[1]); });
    if (!r.fecha) busca(`(?:en|dentro de) ${N} (dia|semana|mes|ano)(?:e?s)?`, (m) => {
      const n = cuanto(m[1]);
      if (m[2] === 'dia' || m[2] === 'semana') r.fecha = mas(hoy, n * (m[2] === 'dia' ? 1 : 7));
      else {
        const t = +hoy.slice(5, 7) - 1 + (m[2] === 'mes' ? n : n * 12), a = a0 + Math.floor(t / 12), mm = (t % 12) + 1;
        r.fecha = `${a}-${p2(mm)}-${p2(Math.min(+hoy.slice(8), new Date(Date.UTC(a, mm, 0)).getUTCDate()))}`;
      }
    });
    if (!r.fecha) busca('(?:para )?el (\\d{1,2})', (m) => {
      const d = +m[1];
      let mm = +hoy.slice(5, 7), a = a0;
      if (d < +hoy.slice(8)) [mm, a] = mm === 12 ? [1, a + 1] : [mm + 1, a];
      if (!existe(a, mm, d)) return false;
      r.fecha = `${a}-${p2(mm)}-${p2(d)}`;
    });
  }
  if (/(?<!\p{L})cumplea[nñ]os(?!\p{L})/iu.test(queda)) r.repite ??= 'ano';

  queda = queda.replace(/\s+/g, ' ').replace(/^[\s,.;:-]+|[\s,;:-]+$/g, '').replace(/(?:^|\s)(?:el|la|a|en|para|y|de)$/iu, '').trim();
  r.que = queda.charAt(0).toLocaleUpperCase('es') + queda.slice(1);
  return r;
}
