import { DIAS, diaSemana, diasDelMes, mayuscula, mesDe, MESES, sumarDias, sumarMeses } from './fechas';
import { limpiar, sinTildes } from './formato';

/*
 * Entiende lo que se escribe como se habla: «Odontólogo el jueves a las 3» es odontólogo, ese jueves, a las 15:00. Todo
 * pasa en el celular. Lo que no entiende lo deja escrito, y la persona ve cómo queda antes de guardar.
 */

/** Cada cuánto se repite: `dos` es cada dos semanas. */
export type Repite = 'dia' | 'semana' | 'dos' | 'mes' | 'ano';

export interface Entendido {
  /** Lo que hay que hacer, ya sin el día ni la hora */
  que: string;
  fecha?: string;
  hora?: string;
  repite?: Repite;
  /** Si es cada semana, qué días: 0 es lunes */
  dias?: number[];
}

const NUMEROS: Record<string, number> = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15 };
const cuanto = (t: string) => NUMEROS[t] ?? Number(t);
const N = `(\\d{1,2}|${Object.keys(NUMEROS).join('|')})`;
const SEMANA = '(lunes|martes|miercoles|jueves|viernes|sabado|domingo)s?';
const MES = '(ene(?:ro)?|feb(?:rero)?|mar(?:zo)?|abr(?:il)?|may(?:o)?|jun(?:io)?|jul(?:io)?|ago(?:sto)?|sep(?:tiembre)?|oct(?:ubre)?|nov(?:iembre)?|dic(?:iembre)?)';
const CORTOS = MESES.map((m) => m.slice(0, 3));
const EN_SEMANA = DIAS.map(sinTildes);
const p2 = (n: number) => String(n).padStart(2, '0');

/** Sin tildes ni mayúsculas, pero con cada letra en su mismo puesto: así se sabe qué pedazo quitar de lo escrito. */
const plano = (t: string) =>
  t.replace(/[\s\S]/g, (c) => {
    const x = c.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
    return x.length === 1 ? x : c;
  });

/** Un cumpleaños o un aniversario: se anota una vez y sale todos los años. */
export const esFiesta = (que: string) => /(?<!\p{L})(cumplea[nñ]os|cumple (a[nñ]os|del?)|aniversario)(?!\p{L})/iu.test(que);

export function entender(texto: string, hoy: string): Entendido {
  let queda = texto.normalize('NFC');
  const r: Entendido = { que: '' };
  /** Si lo escrito dice algo así, lo usa y lo quita. `usa` devuelve false si no sirve: entonces se queda. */
  const busca = (patron: string, usa: (m: RegExpMatchArray) => boolean | void) => {
    const m = plano(queda).match(new RegExp(`(?<![\\p{L}\\d])(?:${patron})(?![\\p{L}\\d])`, 'u'));
    if (m && usa(m) !== false) queda = `${queda.slice(0, m.index)} ${queda.slice(m.index! + m[0].length)}`;
  };
  const elQueViene = (dia: string) => sumarDias(hoy, (EN_SEMANA.indexOf(dia) - diaSemana(hoy) + 7) % 7 || 7);

  // ---- Cada cuánto ----
  const cadaSemana = (dias: number[]) => {
    [r.repite, r.dias] = ['semana', dias];
    // Si uno de los días es hoy, empieza hoy.
    r.fecha = [0, 1, 2, 3, 4, 5, 6].map((i) => sumarDias(hoy, i)).find((f) => dias.includes(diaSemana(f)));
  };
  busca('(?:todos los dias )?de lunes a viernes', () => cadaSemana([0, 1, 2, 3, 4]));
  busca('(?:cada|todos los|los) fin(?:es)? de semana', () => r.dias ? false : cadaSemana([5, 6]));
  busca(`(?:cada|todos los|todas las|los) ${SEMANA}(?:(?:, ?| y | e )(?:los )?${SEMANA})*`, (m) => {
    if (r.dias) return false;
    cadaSemana(EN_SEMANA.flatMap((d, i) => (m[0].includes(d) ? [i] : [])));
  });
  // «Gimnasio lunes, miércoles y viernes» es cada semana. Con dos, «Viaje sábado y domingo», es ese sábado, y se deja como está.
  busca(`${SEMANA}(?:(?:, ?| y | e )${SEMANA})+`, (m) => {
    if (r.dias) return false;
    const dias = EN_SEMANA.flatMap((d, i) => (m[0].includes(d) ? [i] : []));
    if (dias.length > 2) return cadaSemana(dias);
    r.fecha = elQueViene(m[1]);
    return false;
  });
  // «Cada ocho días» es cada semana y «cada quince», cada dos.
  busca('cada (?:8|ocho) dias', () => void (r.repite ??= 'semana'));
  busca('cada (?:(?:15|quince) dias|(?:2|dos) semanas)', () => void (r.repite ??= 'dos'));
  busca('(?:cada|todos los|todas las) (dia|semana|mes|ano)(?:e?s)?', (m) => void (r.repite ??= m[1] as Repite));

  // ---- A qué hora ----
  const ponerHora = (h: string, min?: string, ap?: string, parte?: string): boolean | void => {
    let n = cuanto(h);
    if (r.hora || !(n >= 0 && n < 24) || Number(min) > 59) return false;
    // «A las 3», sin decir más, es por la tarde; de las siete en adelante, por la mañana.
    const tarde = ap === 'p' || parte === 'tarde' || parte === 'noche' || (!ap && !parte && n < 7);
    if (tarde && n < 12 && n > 0) n += 12;
    if (n === 12 && (ap === 'a' || parte === 'madrugada')) n = 0;
    r.hora = `${p2(n)}:${min === 'media' ? '30' : min === 'cuarto' ? '15' : (min ?? '00')}`;
  };
  busca(
    `(?:(?:(?:como )?a|sobre|hacia|tipo) las?|tipo) ${N}(?:(?::| y )(\\d{2}|media|cuarto))?(?: en punto)?(?: ?([ap])\\.? ?m\\.?| de la (manana|tarde|noche|madrugada)| del dia)?`,
    (m) => ponerHora(m[1], m[2], m[3], m[4]),
  );
  busca('(\\d{1,2})(?::(\\d{2}))? ?([ap])\\.? ?m\\.?', (m) => ponerHora(m[1], m[2], m[3]));
  busca('(\\d{1,2}):(\\d{2})', (m) => ponerHora(m[1], m[2]));
  busca('(?:al |a )?mediodia', () => void (r.hora ??= '12:00'));

  // ---- Qué día ----
  const ano = Number(hoy.slice(0, 4));
  /** El primero que cumpla, mes por mes, desde este. */
  const enUnMes = (dia: number, sirve = (_: string) => true): boolean | void => {
    for (let i = 0; i < 14 && dia >= 1; i++) {
      const mes = sumarMeses(mesDe(hoy), i);
      const f = `${mes}-${p2(dia)}`;
      if (dia <= diasDelMes(mes) && f >= hoy && sirve(f)) return void (r.fecha = f);
    }
    return false;
  };
  const deAno = (mes: number, dia: number, cual?: string): boolean | void => {
    if (!(mes >= 1 && mes <= 12 && dia >= 1)) return false;
    // El 29 de febrero espera al bisiesto.
    for (const a of cual ? [Number(cual)] : [0, 1, 2, 3, 4, 5, 6, 7, 8].map((x) => ano + x)) {
      const f = `${a}-${p2(mes)}-${p2(dia)}`;
      if (dia <= diasDelMes(mesDe(f)) && (cual || f >= hoy)) return void (r.fecha = f);
    }
    return false;
  };
  const mesNumero = (m: string) => CORTOS.indexOf(m.slice(0, 3)) + 1;
  const DIAS_ANTES: [string, (m: RegExpMatchArray) => boolean | void][] = [
    [`(?:para )?(?:el )?(?:${SEMANA} )?(\\d{1,2})(?: de |/| )${MES}(?: del? (\\d{4}))?`, (m) => deAno(mesNumero(m[3]), Number(m[2]), m[4])],
    [`(?:para )?(?:el )?(?:${SEMANA} )?(${MESES.join('|')}) (\\d{1,2})`, (m) => deAno(mesNumero(m[2]), Number(m[3]))],
    ['(?:para )?(?:el )?(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}))?', (m) => deAno(Number(m[2]), Number(m[1]), m[3])],
    ['(?:para )?(pasado manana|hoy|(?<!la )manana)', (m) => void (r.fecha = sumarDias(hoy, m[1] === 'hoy' ? 0 : m[1] === 'manana' ? 1 : 2))],
    // «Esta noche» dice qué día, y se queda escrito: también dice cuándo.
    ['esta (?:noche|tarde|manana)', () => ((r.fecha = hoy), false)],
    [`(?:para )?(?:el |este )?${SEMANA} (\\d{1,2})`, (m) => enUnMes(Number(m[2]), (f) => EN_SEMANA[diaSemana(f)] === m[1])],
    [`(?:para )?el otro ${SEMANA}`, (m) => void (r.fecha = sumarDias(elQueViene(m[1]), 7))],
    [`(?:para )?(?:(?:el|este) )?(?:proximo )?${SEMANA}(?: que viene| proximo)?`, (m) => void (r.fecha = elQueViene(m[1]))],
    ['(?:para )?(?:el |este )?(?:fin de semana|finde)', () => void (r.fecha = diaSemana(hoy) > 4 ? hoy : elQueViene('sabado'))],
    ['(?:para |en )?la (?:(?:proxima|otra) semana|semana (?:que viene|entrante|proxima))', () => void (r.fecha = elQueViene('lunes'))],
    ['(?:para |en )?el (?:(?:proximo|otro) mes|mes (?:que viene|entrante|proximo))', () => void (r.fecha = `${sumarMeses(mesDe(hoy), 1)}-01`)],
    [`(?:en|dentro de) ${N} (dia|semana|mes|ano)(?:e?s)?`, (m) => {
      const n = cuanto(m[1]);
      // Aquí, «en ocho días» es en una semana y «en quince», en dos.
      if (m[2] === 'dia') r.fecha = sumarDias(hoy, n === 8 ? 7 : n === 15 ? 14 : n);
      else if (m[2] === 'semana') r.fecha = sumarDias(hoy, n * 7);
      else {
        const mes = sumarMeses(mesDe(hoy), m[2] === 'mes' ? n : n * 12);
        r.fecha = `${mes}-${p2(Math.min(Number(hoy.slice(8)), diasDelMes(mes)))}`;
      }
    }],
    ['(?:para )?el (\\d{1,2})', (m) => enUnMes(Number(m[1]))],
  ];
  for (const [patron, usa] of DIAS_ANTES) if (!r.fecha) busca(patron, usa);
  if (esFiesta(queda)) r.repite ??= 'ano';

  queda = limpiar(queda).replace(/ ([,;:.])/g, '$1').replace(/^[\s,.;:-]+|[\s,;:-]+$/g, '').replace(/(?:^|\s)(?:el|la|a|en|para|y|de)$/iu, '').trim();
  r.que = mayuscula(queda);
  return r;
}
