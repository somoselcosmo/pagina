/*
 * Lo que se necesita para mirar por dentro algo que se escribió como uno habla: las palabras sin tildes, los números y los días de antes.
 * Lo usan Mensajería y los Registros de Salud.
 */
import { diaSemana, sumarDias } from './fechas';

/** Sin tildes ni mayúsculas, y cada letra en su mismo puesto: lo que se encuentra aquí está en el mismo sitio allá. */
export const plano = (t: string) =>
  t.replace(/[\s\S]/g, (c) => {
    const x = c.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
    return x.length === 1 ? x : c;
  });

const HECHAS = new Map<string, RegExp>();
/** Una expresión con las palabras completas. Se arma una sola vez: esto corre con cada letra que se escribe. */
export function con(patron: string, marcas = 'u'): RegExp {
  const cual = `${marcas}:${patron}`;
  let r = HECHAS.get(cual);
  if (!r) HECHAS.set(cual, (r = new RegExp(`(?<![\\p{L}\\d])(?:${patron})(?![\\p{L}\\d])`, marcas)));
  return r;
}
export const dice = (p: string, patron: string) => con(patron).test(p);

// ---------- Los números ----------

const VALE: Record<string, number> = {
  un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15,
  dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiun: 21, veintiuno: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24,
  veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90,
  cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400, cuatrocientas: 400, quinientos: 500, quinientas: 500,
  seiscientos: 600, seiscientas: 600, setecientos: 700, setecientas: 700, ochocientos: 800, ochocientas: 800, novecientos: 900, novecientas: 900,
};
const MIL = /^(?:mil|k|lucas?|barras?)$/;
const MILLON = /^(?:millon|millones|palos?|melones|melon)$/;
/** Lo que se cuenta y no es plata. */
const NO_ES_PLATA = 'pasos|metros|km|kilometros|kilos?|kg|libras?|gramos|litros?|vasos?|botellas?|minutos?|mins?|horas?|dias?|semanas?|meses|anos?|veces|paginas?|capitulos?|calorias|kcal|personas|palabras|gracias|latidos|cm|centimetros|segundos|cosas|cucharadas?|tazas?|platos?|tajadas?|sentadillas|flexiones|abdominales|pisos|grados|de la (?:manana|tarde|noche|madrugada)|[ap]\\.? ?m';

export interface Numero {
  i: number;
  f: number;
  v: number;
  /** Se sabe que es plata: dijo mil, millones, lucas, pesos, o viene con «$» o con puntos */
  plata: boolean;
  /** Cuenta otra cosa: minutos, vasos, pasos */
  deOtraCosa: boolean;
}

/** «45.900,00», «72,5», «87400» */
function cifras(t: string): { v: number; larga: boolean } {
  if (/^\d{1,3}(?:[.,']\d{3})+(?:[.,]\d{1,2})?$/.test(t)) {
    const decimales = t.match(/[.,](\d{1,2})$/);
    return { v: Number((decimales ? t.slice(0, decimales.index) : t).replace(/\D/g, '')), larga: true };
  }
  if (/^\d+[.,]\d{1,2}$/.test(t)) return { v: Number(t.replace(',', '.')), larga: false };
  return { v: Number(t.replace(/\D/g, '')), larga: t.replace(/\D/g, '').length >= 4 };
}

/** Todos los números de una frase (ya en `plano`), dichos con cifras, con letras o revueltos: «12 mil quinientos», «un millón y medio». */
export function numeros(p: string): Numero[] {
  const palabras = [...p.matchAll(/\d+(?:[.,']\d+)*|[a-zñ]+/g)].map((m) => ({ t: m[0], i: m.index, f: m.index + m[0].length }));
  const juntas = (a: number, b: number) => /^\s*$/.test(p.slice(palabras[a].f, palabras[b].i));
  const salen: Numero[] = [];
  for (let k = 0; k < palabras.length; k++) {
    let [total, va, magnitud, j, conY, larga] = [0, 0, 0, k, false, false];
    let fin = -1;
    for (; j < palabras.length && (j === k || juntas(j - 1, j)); j++) {
      const { t } = palabras[j];
      const sigue = j + 1 < palabras.length && juntas(j, j + 1) ? palabras[j + 1].t : '';
      if (/^\d/.test(t)) {
        if (va) break;
        const c = cifras(t);
        [va, larga] = [c.v, larga || c.larga];
      } else if (t in VALE) {
        const x = VALE[t];
        if (!(va === 0 || (va >= 100 && va % 100 === 0 && x < 100) || (conY && va % 10 === 0 && x < 10))) break;
        va += x;
      } else if (t === 'y' && fin >= 0) {
        // «treinta y cinco», «72 y medio», «un millón y medio»; en «25 mil y 3 vasos» ya es otra cosa.
        if (/^medi[oa]$/.test(sigue) || (va >= 20 && va < 1000 && va % 10 === 0 && VALE[sigue] < 10)) {
          conY = true;
          continue;
        }
        break;
      } else if (/^medi[oa]$/.test(t)) {
        if (magnitud === 6 && !va) total += 500_000;
        else if (conY && va) va += 0.5;
        else if (j === k && MILLON.test(sigue)) {
          va = 0.5;
          continue;
        } else break;
      } else if (MIL.test(t) && (j > k || t === 'mil')) {
        [total, va, magnitud] = [total + (va || 1) * 1000, 0, 3];
      } else if (MILLON.test(t) && j > k) {
        [total, va, magnitud] = [total + (va || 1) * 1e6, 0, 6];
      } else break;
      conY = false;
      fin = j;
    }
    if (fin < 0) continue;
    // «Un millón doscientos» son un millón doscientos mil.
    const v = total + (magnitud === 6 && va > 0 && va < 1000 ? va * 1000 : va);
    let [i, f] = [palabras[k].i, palabras[fin].f];
    const [antes, luego] = [p.slice(0, i), p.slice(f)];
    // Ni las horas, ni las fechas, ni el número de una tarjeta.
    const suelto = /\d\s?[:/]\s?$|[*#]\s?$|\d[-–]$/.test(antes) || /^\s?[:/]\d/.test(luego);
    const peso = /\$\s?$/.exec(antes);
    if (peso) i = peso.index;
    const pesos = /^\s+pesos?(?![a-z])/.exec(luego);
    if (pesos) f += pesos[0].length;
    const deOtraCosa = suelto || (!peso && !pesos && new RegExp(`^\\s?(?:${NO_ES_PLATA})(?![a-zñ])`).test(luego));
    const esAno = !magnitud && !peso && v >= 1900 && v < 2100 && /(?:de|del|en|ano)\s$/.test(antes);
    salen.push({ i, f, v, plata: !deOtraCosa && !esAno && (!!peso || !!pesos || magnitud > 0 || larga), deOtraCosa: deOtraCosa || esAno });
    k = fin;
  }
  return salen;
}

// ---------- Los días de antes ----------

const SEMANA = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

/** «Ayer», «anoche», «el sábado» si se cuenta en pasado. null si no dice cuándo. */
export function diaDeAntes(p: string, hoy: string, enPasado: boolean): { fecha: string; i: number; f: number } | null {
  const m = con('(?<!desde (?:el )?)(?:antier|anteayer|antes de ayer|ayer|anoche|hoy|esta (?:manana|tarde|noche)|ahorita|hace un rato)').exec(p);
  if (m) return { fecha: sumarDias(hoy, /^(?:antier|antea|antes)/.test(m[0]) ? -2 : /^(?:ayer|anoche)/.test(m[0]) ? -1 : 0), i: m.index, f: m.index + m[0].length };
  const d = con(`(?<!desde )(?:el )?(?<!desde el )(${SEMANA.join('|')})(?: pasado)?`).exec(p);
  if (!d || !enPasado) return null;
  return { fecha: sumarDias(hoy, -((diaSemana(hoy) - SEMANA.indexOf(d[1]) + 7) % 7 || 7)), i: d.index, f: d.index + d[0].length };
}
