/** Cómo se escriben las cantidades de comida: «2 arepas medianas», «1½ tazas», «150 g». */

const entero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
const conUno = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });
const conDos = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });

/** 1234,4 → '1.234' */
export const redondo = (n: number) => entero.format(Math.round(n) || 0);
/** Lo que mide un número así, en veces su letra: cada cifra 0,6 y el punto 0,27. Con eso se escoge una letra que quepa. */
export const anchoDe = (n: number) => [...redondo(n)].reduce((suma, c) => suma + (c === '.' ? 0.27 : 0.6), 0);
/** 78.5 → '78,5' */
export const decimal = (n: number) => conUno.format(n);
/** Mililitros en litros, sin redondear los cuartos: 1250 → '1,25' */
export const litros = (ml: number) => conDos.format(ml / 1000);

/** El peso de una porción: '180 g', o con un decimal si pesa muy poco ('4,5 g'). La «g» no se separa del número al final del renglón. */
export const gramos = (n: number) => `${n < 10 ? conUno.format(n) : redondo(n)}\u00a0g`;

const FRACCION = new Map([[0.25, '¼'], [0.5, '½'], [0.75, '¾']]);

/** 1.5 → '1½', 0.25 → '¼', 2 → '2', 1.3 → '1,3' */
export function fraccion(n: number): string {
  const resto = Math.round((n % 1) * 100) / 100;
  const simbolo = FRACCION.get(resto);
  if (!simbolo) return conDos.format(n);
  return n < 1 ? simbolo : entero.format(Math.floor(n)) + simbolo;
}

/** Lo que va después de estas palabras no cambia: «taza en trozos» → «tazas en trozos». */
const HASTA = new Set(['de', 'del', 'en', 'con', 'sin', 'para', 'por', 'a']);

function plural(palabra: string): string {
  // Los nombres propios y lo que ya termina en «s» se quedan igual.
  if (/^\p{Lu}/u.test(palabra) || /s$/.test(palabra)) return palabra;
  if (/ón$/.test(palabra)) return palabra.replace(/ón$/, 'ones');
  if (/z$/.test(palabra)) return palabra.replace(/z$/, 'ces');
  if (/[aeiouáéó]$/.test(palabra)) return `${palabra}s`;
  // «taller» → «talleres», pero «wafer» y «nugget» siguen como en su idioma.
  if (/([lrnd]|ch)$/.test(palabra) && !/[^aeiou]er$/.test(palabra)) return `${palabra}es`;
  return `${palabra}s`;
}

/** 'arepa mediana' → 'arepas medianas'; 'porción de 2 huevos' → 'porciones de 2 huevos' */
export function enPlural(porcion: string): string {
  const palabras = porcion.split(' ');
  const corte = palabras.findIndex((p) => HASTA.has(p) || !/^\p{L}/u.test(p));
  return palabras.map((p, i) => (corte === -1 || i < corte ? plural(p) : p)).join(' ');
}

/** '1 arepa mediana', '1½ arepas medianas', 'media pechuga', '150 g' */
export function cantidadDe(porcion: string, cantidad: number, peso: number): string {
  if (porcion === 'g') return gramos(peso);
  if (cantidad === 1 && /^(medi[oa]|cuarto|un[oa]?) /.test(porcion)) return porcion;
  return `${fraccion(cantidad)} ${cantidad > 1 ? enPlural(porcion) : porcion}`;
}

/** Con lo que pesa: '1½ arepas medianas (165 g)' */
export const cantidadConPeso = (porcion: string, cantidad: number, peso: number) =>
  porcion === 'g' ? gramos(peso) : `${cantidadDe(porcion, cantidad, peso)} (${gramos(peso)})`;
