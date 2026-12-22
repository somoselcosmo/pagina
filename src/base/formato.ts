/** Pesos colombianos y otros textos con números. */

const cop = new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0,
});
const miles = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
const conDecimal = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });

/** El signo menos de verdad (más ancho que el guion, igual que el «+»). */
const MENOS = '−';

/** $ 1.234.567. Los negativos van con el signo adelante: −$ 5.000 */
export function dinero(n: number): string {
  const v = Math.round(n) || 0;
  return v < 0 ? MENOS + cop.format(-v) : cop.format(v);
}

/** Con el signo siempre a la vista: +$ 5.000, −$ 5.000 o $ 0 */
export function conSigno(n: number): string {
  const v = Math.round(n) || 0;
  return v > 0 ? `+${cop.format(v)}` : dinero(v);
}

/** Para los ejes de las gráficas: 500 mil, 2,5 M (millones), 1 B (billones) */
export function compacto(n: number): string {
  // Se escribe a mano porque unos celulares dirían «500 mil» y otros «500 k».
  const [divisor, letra] = n >= 1e12 ? [1e12, ' B'] : n >= 1e6 ? [1e6, ' M'] : n >= 1e3 ? [1e3, ' mil'] : [1, ''];
  return conDecimal.format(n / divisor) + letra;
}

/** 1234567 → '1.234.567'; 0 → '' (para los campos que se escriben) */
export const conPuntos = (n: number) => (n ? miles.format(Math.round(n)) : '');

/** Un monto de hasta 13 cifras: 9 billones de pesos. */
export const MAX_CIFRAS = 13;

/** Lee lo que se escribió en un campo de plata: solo cuentan las cifras. */
export const leerMonto = (texto: string): number => Number(texto.replace(/\D/g, '').slice(0, MAX_CIFRAS)) || 0;

/** Lo que se escribe en un campo: solo cifras y una coma. */
export const soloDecimal = (t: string) => {
  const [entera, ...resto] = t.replace(/[^\d.,]/g, '').split(/[.,]/);
  return resto.length ? `${entera},${resto.join('')}` : entera;
};
/** '1,5' → 1.5; '' → 0 */
export const leerDecimal = (t: string) => Number(t.replace(',', '.')) || 0;
/** 23.456 → '23,46', para poner en un campo */
export const paraCampo = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');

export const porciento = (fraccion: number) => `${Math.round(fraccion * 100)} %`;

/** 1 movimiento, 2 movimientos */
export const cuantos = (n: number, uno: string, varios: string) => `${miles.format(n)} ${n === 1 ? uno : varios}`;

/** 'a', 'a y b', 'a, b y c'; y 'arroz e hígado', como se dice. */
export function enLista(partes: string[]): string {
  if (partes.length < 2) return partes[0] ?? '';
  const ultima = partes[partes.length - 1];
  return `${partes.slice(0, -1).join(', ')} ${/^h?i(?![aeou])/.test(sinTildes(ultima)) ? 'e' : 'y'} ${ultima}`;
}

/** Para seguir una frase: 'Jugo de mora' → 'jugo de mora'. Las siglas se quedan igual. */
export const minuscula = (t: string) => (/^\p{Lu}\p{Ll}/u.test(t) ? t[0].toLocaleLowerCase('es') + t.slice(1) : t);

/** Para comparar textos sin fijarse en mayúsculas ni tildes. */
export const sinTildes = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es').trim();

/** Quita espacios de más: '  Fondo   de viaje ' → 'Fondo de viaje' */
export const limpiar = (t: string) => t.replace(/\s+/g, ' ').trim();

export const nuevoId = (): string =>
  crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
