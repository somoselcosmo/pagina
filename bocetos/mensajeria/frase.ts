/*
 * Lo que se necesita para mirar una frase por dentro: los números dichos como uno los dice, los verbos en pasado, los
 * días de antes y por dónde se corta. No sabe nada de los módulos.
 */
import { diaSemana, sumarDias } from '../../src/base/fechas';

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

// ---------- Los verbos ----------

const RAROS: Record<string, string> = {
  hice: 'hacer', fui: 'ir', puse: 'poner', tuve: 'tener', di: 'dar', vi: 'ver', lei: 'leer', dije: 'decir', traje: 'traer', estuve: 'estar', quise: 'querer', vine: 'venir', cai: 'caer',
  oi: 'oir', dormi: 'dormir', sali: 'salir', pedi: 'pedir', anduve: 'andar', recai: 'caer', conduje: 'conducir',
};
/** De «lavé», «empecé», «leí» al verbo como va en el nombre de las cosas: lavar, empezar, leer. */
export function infinitivos(palabra: string): string[] {
  if (RAROS[palabra]) return [RAROS[palabra]];
  if (/(?:que|gue)$/.test(palabra)) return [`${palabra.slice(0, -3)}${palabra.endsWith('que') ? 'car' : 'gar'}`];
  if (/ce$/.test(palabra)) return [`${palabra.slice(0, -2)}zar`];
  if (/e$/.test(palabra)) return [`${palabra.slice(0, -1)}ar`];
  if (/i$/.test(palabra)) return [`${palabra.slice(0, -1)}er`, `${palabra.slice(0, -1)}ir`];
  return [];
}

/** Terminan como un verbo en pasado, y no lo son. */
const NO_SON = /^(?:cafes?|te|se|que|porque|aunque|asi|aqui|ahi|alli|casi|bebe|pure|jose|comite|bufe|chale|cliche|pate|mi|si|ni|ti|sushi|taxi|uni|bici|gripe|kiwi|ajonjoli|mani|esqui|jabali|colibri|rubi|noche|tarde|parque|leche|aceite|carne|dulce|padre|madre|doce|once|trece|quince|nueve|siete|este|ese|entre|sobre|desde|antes|donde|cuando|durante|grande|triste|feliz|coche|lave|garaje|viaje|traje|queque|bosque|cheque|tanque|dique|empaque|toque|ataque|remolque|baile|trote|pase|base|clase|frase|llave|nave|nieve|breve|leve|julio)$/;
/** Con tilde se sabe seguro: «lavé», «comí». */
const PASADO = /^\p{L}{1,}[éí]$/u;
/** Los que se reconocen aunque se escriban sin tilde. */
export const SEGUROS =
  'gaste|gastamos|abone|pague|pagamos|compre|compramos|transferi|consigne|gire|preste|ahorre|vendi|cobre|recibi|gane|retire|saque|camine|trote|corri|nade|baile|entrene|monte|jugue|pasee|tome|bebi|comi|almorce|desayune|cene|lave|limpie|cambie|arregle|barri|trapee|cocine|termine|acabe|empece|lei|vi|hice|fui|tuve|estuve|sali|dormi|cai|recai|fume|llame|envie|mande|pese|medite|estudie|estire|tendi|recogi|organice|escribi|practique|visite|hable|devolvi|preste|pedi|llore|discuti|pelee|madrugue|amaneci|llegue|deje|puse|compuse|me acoste|me levante|me bane|me encontre|me vi|me compre';

/** Dónde empieza un verbo en pasado, con lo que lleva pegado: «ya me gasté». */
export function verbos(t: string, p: string): { i: number; f: number; v: string }[] {
  const salen: { i: number; f: number; v: string }[] = [];
  const seguros = con(SEGUROS);
  for (const m of t.matchAll(/\p{L}+/gu)) {
    const suyo = p.slice(m.index, m.index + m[0].length);
    const conTilde = PASADO.test(m[0]) && !NO_SON.test(suyo) && suyo.length > 2;
    if (!conTilde && (!seguros.test(suyo) || (NO_SON.test(suyo) && !conTilde && !/^(?:trote|baile|lave)$/.test(suyo)))) continue;
    // «El trote», «un baile» no son verbos.
    const antes = p.slice(0, m.index);
    if (!conTilde && /(?:el|un|la|una|de|mi|al|del)\s$/.test(antes)) continue;
    const pegado = /(?:(?<![\p{L}])(?:otra vez|ya|hoy|no|si|yo|tambien|solo|me|nos|le|les|lo|la|los|las|se)\s+)+$/u.exec(antes);
    salen.push({ i: pegado ? pegado.index : m.index, f: m.index + m[0].length, v: suyo });
  }
  return salen;
}

// ---------- Lo de varios y lo de otros ----------

const ENTRE_VARIOS: Record<string, string> = { fuimos: 'fui', hicimos: 'hice', tuvimos: 'tuve', estuvimos: 'estuve', pusimos: 'puse', vimos: 'vi' };
const VARIOS = /(^|[.,;:!?\n]\s*|(?<!\p{L})(?:y|e|pero|luego|despues|entonces|tambien|hoy|ayer|anoche|ya|ahorita|temprano|(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)|esta (?:manana|tarde|noche))\s+)((?:(?:(?:con |mi |el |la )?\p{L}+ y )?yo |nosotr[oa]s )?)((?:nos )?)(\p{L}+[ai]mos)(?!\p{L})/gu;
/**
 * «Nos comimos», «almorzamos»: lo que se hizo entre varios también es de uno, y se lee como si lo hubiera hecho solo.
 * `aca` dice en qué puesto de lo escrito estaba cada letra.
 */
export function enSingular(t: string): { t: string; aca: (k: number) => number } {
  const cambios: { i: number; f: number; por: string }[] = [];
  for (const m of plano(t).matchAll(VARIOS)) {
    const [, antes, , nos, v] = m;
    const r = v.slice(0, -4);
    const uno = ENTRE_VARIOS[v] ?? (v.endsWith('imos') ? `${r}í` : `${r.replace(/c$/, 'qu').replace(/g$/, 'gu').replace(/z$/, 'c')}é`);
    // Solo los verbos que se conocen: «necesitamos» y «gramos» se quedan como están.
    if (!con(SEGUROS).test(plano(uno))) continue;
    cambios.push({ i: m.index + antes.length, f: m.index + m[0].length, por: `${nos && 'me '}${uno}` });
  }
  if (!cambios.length) return { t, aca: (k) => k };
  let [sale, va] = ['', 0];
  const mapa: number[] = [];
  const poner = (letra: string, de: number) => {
    mapa[sale.length] = de;
    sale += letra;
  };
  const copiar = (hasta: number) => {
    for (; va < hasta; va++) poner(t[va], va);
  };
  for (const x of cambios) {
    copiar(x.i);
    // El final de lo cambiado es el final de lo que decía.
    [...x.por].forEach((l, k) => poner(l, k ? x.f - 1 : x.i));
    va = x.f;
  }
  copiar(t.length);
  return { t: sale, aca: (k) => mapa[k] ?? t.length };
}

const GENTE =
  '(?:(?:mam|pap)(?:a|i|ita|ito|as)|bebes?|mujer|marido|pareja|gente|familia|padres|profes?|jef[ea]s?|(?:herman|hij|espos|novi|abuel|ti|prim|sobrin|suegr|cunad|amig|vecin|companer|parcer|nin|niet|padrin|gat|perr|hermanit|hijit|abuelit|gatit|perrit)[oa]s?|(?:senor|doctor|profesor)(?:as?|es)?)';
/** Lo que hacen las cosas, o le pasa a uno: «el almuerzo costó», «la plomera cobró», «se acabó». */
const COSA = /^(?:cost|vali|sali|lleg|cobr|subi|baj|cay|entr|qued|falt|dañ|dan|dur|pas|gust|encant|toc|descont|clav|quit|consign|sirvi|son|rompi|fundi)$/;

/** «Mi hija se tomó dos vasos de agua», «Juan compró una moto»: lo que hizo otro no es de uno. */
export function loHizoOtro(t: string, p: string): boolean {
  for (const m of t.matchAll(/(?<!\p{L})(\p{L}+)ó(?!\p{L})/gu)) {
    const antes = p.slice(0, m.index);
    const raiz = plano(m[1]);
    if (/(?<![a-z])(?:me|nos|le|les|te) $/.test(antes) || COSA.test(raiz) || (/^(?:acab|termin)$/.test(raiz) && /(?<![a-z])se $/.test(antes))) continue;
    return true;
  }
  return dice(p, 'se (?:tomo|comio|bebio|gasto|compro|gano|leyo|vio)') || dice(p, `(?:(?:mi|mis|el|la|los|las|un|una|don) ${GENTE}|ell[oa]s?) (?:${QUE_HACE})`) || con('(?:(?:mi|el|la|los|las) )?(?!yo|hoy|ya|no|ayer)\\p{L}+ (?:esta|estan) (?:a|\\p{L}+[aei]ndo)(?= )').test(p);
}
const QUE_HACE = 'esta(?! (?:manana|tarde|noche|semana|vez))|estan|estaba|estaban|va|van|anda|andan|tiene|tienen|quiere|quieren|vende|venden|gasto|compro|tomo|comio|camino|leyo|pago|dice|cree|hace|fue|gana|cobra';

const NO_PASAN = /^(?:domino|bongo|capo|paleto)$/;
/** «Me echaron», «se dañó la nevera», «ganó Nacional», «está carísimo»: cuenta algo, con su propio verbo. No es más de lo de antes. */
export function cuentaAlgo(t: string, p: string): boolean {
  if ([...t.matchAll(/(?<!\p{L})\p{L}+ó(?!\p{L})/gu)].some((m) => !NO_PASAN.test(plano(m[0])))) return true;
  return con(
    '(?:me|se|nos|le|les|te|lo|la) \\p{L}+(?:o|a|aron|eron|an|en)(?= |$)(?<!(?:lo|la) \\p{L}+[oa])|\\p{L}+(?:aron|eron)|esta|estan|estaba|estaban|es|son|fue|fueron|era|eran|estuvo|tuvo|tiene|tienen|dijo|vino|quiere|quieren|puso|pudo|hizo|puede|pueden|va|van|paso|estamos|vamos|tenemos|habia|tenia|parece|hacia (?:mucho|un|sol|frio|calor)',
  ).test(p);
}

/** Quién estaba así: «mi jefe estaba de mal genio», «vi a Camila y estaba cansada». Si no se sabe, no es de uno. */
export function estabaOtro(t: string, p: string, desde: number): boolean {
  const antes = p.slice(0, desde).replace(/(?:(?<![a-z])(?:hoy|ayer|anoche|ya|no|todavia|aun|tambien)\s+)+$/, '').trimEnd();
  if (!antes || /(?<![a-z])(?:yo|porque|cuando|aunque)$/.test(antes)) return false;
  if (!/[.,;:!?\n]$|(?<![a-z])(?:y|pero|que|entonces|luego|despues)$/.test(antes)) return true;
  const cerca = Math.max(0, antes.length - 70);
  const [suyo, plan] = [t.slice(cerca, antes.length), antes.slice(cerca)];
  if (dice(plan, `(?:mi|mis|el|la|los|las|un|una) ${GENTE}|ell[oa]s?`) || /[^.!?\n\s]\s+\p{Lu}\p{Ll}+/u.test(suyo)) return true;
  // «Vi a camila y estaba…», escrito sin mayúsculas.
  const quien = /(?<![a-z])(?:a|con|donde) ([a-zñ]+)[\s.,;]*(?:y|pero)?$/.exec(plan)?.[1];
  return !!quien && !/(?:ar|er|ir)$|^(?:casa|clase|misa|cine|todo|todos|pie|la|el)$/.test(quien);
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
