/*
 * Lo que se necesita para mirar una frase por dentro: los verbos en pasado, lo que hizo otro y por dónde se corta. Los números y los
 * días de antes están en base/dicho.ts. No sabe nada de los módulos.
 */
import { con, dice, plano } from '../base/dicho';

export * from '../base/dicho';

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
