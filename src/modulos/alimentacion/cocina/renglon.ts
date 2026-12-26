import { mayuscula } from '../../../base/fechas';
import { limpiar, sinTildes } from '../../../base/formato';
import { raiz } from '../../../base/raiz';
import { quebrado } from './cantidades';
import { COSAS, TAMBIEN, type IdCosa, type Pasillo } from './cosas';

/*
 * Lo que lleva una receta propia se escribe como en un cuaderno, una cosa por renglón: «2 tazas de garbanzos», «1 chorizo»,
 * «sal al gusto». Aquí se entiende cuánto es y de qué, para dibujarlo, multiplicarlo y pedirlo. Lo que no se entiende se
 * deja como se escribió.
 */

/** [una, varias, los gramos o mililitros si se saben, si así se vende] */
export type Medida = readonly [una: string, varias: string, gramos: number, seVende: boolean];
const MEDIDAS: readonly (readonly [RegExp, Medida])[] = [
  [/^(libras?|lbs?)$/, ['libra', 'libras', 500, true]],
  [/^(kilos?|kgs?|kilogramos?)$/, ['kilo', 'kilos', 1000, true]],
  [/^(gramos?|grs?|g)$/, ['g', 'g', 1, true]],
  [/^(litros?|lts?|l)$/, ['litro', 'litros', 1000, true]],
  [/^(mililitros?|ml|cc)$/, ['ml', 'ml', 1, true]],
  [/^(paquetes?|paqs?)$/, ['paquete', 'paquetes', 0, true]],
  [/^latas?$/, ['lata', 'latas', 0, true]],
  [/^(frascos?|tarros?)$/, ['frasco', 'frascos', 0, true]],
  [/^bolsas?$/, ['bolsa', 'bolsas', 0, true]],
  [/^cajas?$/, ['caja', 'cajas', 0, true]],
  [/^(atados?|manojos?)$/, ['atado', 'atados', 0, true]],
  [/^botellas?$/, ['botella', 'botellas', 0, true]],
  [/^barras?$/, ['barra', 'barras', 0, true]],
  [/^(tazas?|tzs?)$/, ['taza', 'tazas', 0, false]],
  [/^pocillos?$/, ['pocillo', 'pocillos', 0, false]],
  [/^vasos?$/, ['vaso', 'vasos', 0, false]],
  [/^(cucharadas?|cdas?)$/, ['cucharada', 'cucharadas', 0, false]],
  [/^(cucharaditas?|cdtas?|cditas?)$/, ['cucharadita', 'cucharaditas', 0, false]],
  [/^pizcas?$/, ['pizca', 'pizcas', 0, false]],
  [/^chorr(o|ito)s?$/, ['chorrito', 'chorritos', 0, false]],
  [/^punados?$/, ['puñado', 'puñados', 0, false]],
  [/^dientes?$/, ['diente', 'dientes', 0, false]],
  [/^ram(a|ita)s?$/, ['ramita', 'ramitas', 0, false]],
  [/^hojas?$/, ['hoja', 'hojas', 0, false]],
  [/^tallos?$/, ['tallo', 'tallos', 0, false]],
  [/^tajadas?$/, ['tajada', 'tajadas', 0, false]],
  [/^(trozos?|pedazos?)$/, ['trozo', 'trozos', 0, false]],
  [/^presas?$/, ['presa', 'presas', 0, false]],
];
const medidaDe = (p = '') => MEDIDAS.find(([r]) => r.test(sinTildes(p).replace(/\.$/, '')))?.[1];

const NUMEROS: Record<string, number> = {
  un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, medio: 0.5, media: 0.5,
  '1/2': 0.5, '1/4': 0.25, '3/4': 0.75, '1/3': 1 / 3, '2/3': 2 / 3,
};
const numeroDe = (p = '') => NUMEROS[p.toLowerCase()] ?? (/^\d+([.,]\d+)?$/.test(p) ? Number(p.replace(',', '.')) : undefined);

export interface Dicho {
  /** 0: no se dijo cuánto */
  cantidad: number;
  medida?: Medida;
  /** «garbanzos», sin cuánto */
  que: string;
  /** Si es una de las cosas de siempre */
  cosa?: IdCosa;
  /** Cuántos gramos son, si es de las de siempre y se puede saber */
  gramos?: number;
}

const PALABRAS_DE = (id: IdCosa) => {
  const { nombre, cocina } = COSAS[id];
  return [nombre, ...(cocina ? [sinMedida(cocina[1])] : [])];
};
/** «taza de arroz» → «arroz» */
const sinMedida = (t: string) => {
  const [p, de, ...resto] = t.split(' ');
  return medidaDe(p) && de === 'de' ? resto.join(' ') : t;
};
const POR_NOMBRE = new Map<string, IdCosa>([
  ...(Object.keys(COSAS) as IdCosa[]).flatMap((id) => PALABRAS_DE(id).map((t) => [raiz(t), id] as const)),
  ...Object.entries(TAMBIEN).map(([t, id]) => [raiz(t), id] as const),
]);
/** Lo que se dice de cómo va, y no de qué es: «cebolla picada», «sal al gusto». */
const COMO_VA = /\s*[,(].*$|\s+(al gusto|a gusto|bien\s.*|picad[oa]s?.*|rallad[oa]s?.*|molid[oa]s? al gusto|en (cuadros|cubos|trozos|rodajas|julianas).*|pelad[oa]s?.*|cocid[oa]s?|crud[oa]s?|fresc[oa]s?|para .*)$/i;
const cosaDe = (que: string) => POR_NOMBRE.get(raiz(que)) ?? POR_NOMBRE.get(raiz(que.replace(COMO_VA, '')));

function cuantosGramos(cosa: IdCosa, cantidad: number, medida?: Medida): number | undefined {
  if (!cantidad) return undefined;
  if (medida?.[2]) return cantidad * medida[2];
  const [una, sola] = COSAS[cosa].cocina ?? [];
  if (!una) return undefined;
  // «2 tazas de arroz» se sabe si el arroz se mide por tazas; «2 papas», si las papas se cuentan.
  const suya = medidaDe(sola!.split(' ')[0]);
  return suya?.[0] === medida?.[0] ? cantidad * una : undefined;
}

export function entenderRenglon(texto: string): Dicho {
  const p = limpiar(texto.replaceAll('½', ' 1/2 ').replaceAll('¼', ' 1/4 ').replaceAll('¾', ' 3/4 ').replace(/^[-*•·]\s*/, '').replace(/^un par de /i, '2 ')
    .replace(/(\d)(?=(?:lbs?|kgs?|grs?|g|lts?|l|ml|cc)\b)/gi, '$1 ')).split(' ');
  let i = 0;
  // «libra y media de arroz»
  if (medidaDe(p[0]) && /^y$/i.test(p[1] ?? '')) p.unshift('1');
  let cantidad = numeroDe(p[0]) ?? 0;
  if (cantidad) {
    i = 1;
    const parte = p[i]?.includes('/') ? numeroDe(p[i]) : undefined; // «1 1/2»
    if (parte) [cantidad, i] = [cantidad + parte, i + 1];
  }
  const medida = cantidad ? medidaDe(p[i]) : undefined;
  if (medida) i++;
  if (cantidad && /^y$/i.test(p[i] ?? '') && /^medi[oa]$/i.test(p[i + 1] ?? '')) [cantidad, i] = [cantidad + 0.5, i + 2]; // «libra y media»
  if (medida && /^de$/i.test(p[i] ?? '')) i++;
  const que = p.slice(i).join(' ');
  // «2 tazas» todavía no dice de qué.
  if (!que) return { cantidad: 0, que: limpiar(texto) };
  const cosa = cosaDe(que);
  const gramos = cosa && cuantosGramos(cosa, cantidad, medida);
  return { cantidad, que, ...(medida && { medida }), ...(cosa && { cosa }), ...(gramos && { gramos }) };
}

// ---------- Uno y varios ----------

const EN_VARIOS = (p: string) => (/s$/i.test(p) ? p : /[aeiouáéíóú]$/i.test(p) ? `${p}s` : /z$/i.test(p) ? p.replace(/z$/i, 'ces') : /ón$/i.test(p) ? p.replace(/ón$/i, 'ones') : `${p}es`);
const EN_UNO = (p: string) => (/ones$/i.test(p) ? p.replace(/ones$/i, 'ón') : /[aeiou]ces$/i.test(p) ? p.replace(/ces$/i, 'z') : /[aeiou][rldn]es$/i.test(p) ? p.slice(0, -2) : p.replace(/s$/i, ''));
/** Donde termina el nombre: «papas grandes | con cáscara» */
const HASTA = /^(de|del|con|sin|para|en|al|a|y|o)$/i;
/** «2 cebollas cabezonas» en uno: «cebolla cabezona» */
function enNumero(que: string, varios: boolean): string {
  const p = que.split(' ');
  const fin = p.findIndex((x) => HASTA.test(x) || /[,(]/.test(x));
  return p.map((x, i) => (fin !== -1 && i >= fin ? x : varios ? EN_VARIOS(x) : EN_UNO(x))).join(' ');
}

/** El renglón para más o menos gente: «2 tazas de garbanzos» para el doble son «4 tazas de garbanzos». */
export function porVeces(texto: string, veces: number): string {
  const { cantidad, medida, que } = entenderRenglon(texto);
  if (!cantidad || veces === 1) return limpiar(texto);
  const q = cantidad * veces;
  if (medida) {
    const [una, varias, gramos] = medida;
    return gramos === 1 ? `${Math.max(5, Math.round(q / 5) * 5)} ${una} de ${que}` : `${quebrado(Math.max(0.25, q))} ${q > 1 ? varias : una} de ${que}`;
  }
  const dicho = Math.max(0.5, Math.round(q * 2) / 2);
  // Solo se cambia la palabra si pasa de uno a varios, o al revés.
  return `${quebrado(dicho)} ${dicho > 1 === cantidad > 1 ? que : enNumero(que, dicho > 1)}`;
}

// ---------- Qué se dibuja y cómo se llama ----------

/** Para dibujar lo que no es de las cosas de siempre, por una de sus palabras. */
const SE_PARECE: readonly (readonly [RegExp, string])[] = [
  [/salsa|pasta de tomate/, 'salsa'], [/carne|res\b|cerdo|chorizo|costilla|tocin|chicharr|salchich|morcilla|jamon|higado|lomo/, 'carne'], [/pollo|gallina|pavo/, 'muslo'],
  [/pescado|trucha|salmon|bagre|atun|camaron|sardina|marisco/, 'pescado'], [/queso|cuajada|quesito/, 'queso'], [/crema|yogur|suero/, 'crema'], [/leche|kumis/, 'leche'],
  [/garbanzo|frijol|haba/, 'frijol'], [/lenteja|quinua|trigo|cebada|cuchuco|avena/, 'lenteja'], [/arroz|maiz pira|peto/, 'arroz'], [/arveja|guisante/, 'arveja'],
  [/harina|maicena|fecula|azucar|panela|polvo/, 'harina'], [/fideo|macarron|pasta|espagueti/, 'pasta'], [/pan(es)?\b|tostada|galleta|arepa|mogolla/, 'calado'],
  [/aceite|vinagre|miel|vino/, 'aceite'], [/mantequilla|margarina|manteca/, 'mantequilla'], [/sal\b|pimienta|comino|color|canela|condimento|triguisar/, 'sal'], [/agua\b|caldo/, 'agua'],
  [/huevo/, 'huevo'], [/tomate/, 'tomate'], [/cebolla|ajo|puerro/, 'cebolla'], [/papa criolla/, 'criolla'], [/papa|name|arracacha/, 'papa'], [/yuca/, 'yuca'], [/platano|banano/, 'platano'],
  [/zanahoria/, 'zanahoria'], [/maiz|mazorca|choclo/, 'mazorca'], [/ahuyama|auyama|calabaza/, 'ahuyama'], [/pimenton|aji/, 'pimenton'], [/habichuela|apio|esparrago/, 'habichuela'],
  [/cilantro|perejil|hierba|tomillo|laurel|oregano|albahaca|lechuga|espinaca|acelga|repollo|brocoli/, 'cilantro'], [/guasca/, 'guascas'], [/aceituna|alcaparra/, 'alcaparras'],
];

export function dibujoDe({ cosa, que }: Dicho): string {
  if (cosa) return COSAS[cosa].dibujo;
  const t = sinTildes(que);
  return SE_PARECE.find(([r]) => r.test(t))?.[1] ?? 'libre';
}

/** En qué pasillo se busca: en el de lo que se le parece. */
export const pasilloDe = (d: Dicho): Pasillo => Object.values(COSAS).find((x) => x.pasillo && x.dibujo === dibujoDe(d))?.pasillo ?? 'otros';

/** Cómo viene, si no cambia para qué sirve: «leche deslactosada» es leche, pero «leche condensada» no. */
const CLASE = /\s+(enter[ao]|deslactosad[ao]|(?:semi)?descremad[ao]|en polvo|en bolsa|en caja|blanc[ao]|refinad[ao]|marina|vegetal|a{1,3}|roj[ao]s?|de (?:girasol|oliva|canola|cocina|mesa)|chont[ao]s?|pastusas?|sabaneras?)$/i;

/** La misma clave para lo que pide una receta y para lo que se compró, aunque se haya escrito distinto en Mercado. */
export function claveDe(nombre: string): string {
  const cosa = cosaDe(nombre) ?? cosaDe(nombre.replace(CLASE, ''));
  return cosa ?? `~${raiz(nombreDe({ cantidad: 0, que: nombre }))}`;
}

/** El nombre con que se compra: «garbanzos cocidos» → «Garbanzos» */
export const nombreDe = ({ cosa, que }: Dicho) => (cosa ? COSAS[cosa].nombre : mayuscula(que.replace(COMO_VA, '') || que));
