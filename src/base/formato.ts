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

export const porciento = (fraccion: number) => `${Math.round(fraccion * 100)} %`;

/** 1 movimiento, 2 movimientos */
export const cuantos = (n: number, uno: string, varios: string) => `${miles.format(n)} ${n === 1 ? uno : varios}`;

/** 'a', 'a y b', 'a, b y c'; y 'arroz e hígado', como se dice. */
export function enLista(partes: string[]): string {
  if (partes.length < 2) return partes[0] ?? '';
  const ultima = partes[partes.length - 1];
  return `${partes.slice(0, -1).join(', ')} ${/^h?i(?![aeou])/.test(sinTildes(ultima)) ? 'e' : 'y'} ${ultima}`;
}

/** Para comparar textos sin fijarse en mayúsculas ni tildes. */
export const sinTildes = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es').trim();

/** Quita espacios de más: '  Fondo   de viaje ' → 'Fondo de viaje' */
export const limpiar = (t: string) => t.replace(/\s+/g, ' ').trim();

/** Para marcar un teléfono: solo las cifras y, si lo trae, el más del indicativo. */
export const paraLlamar = (telefono: string): string => (telefono.trim().startsWith('+') ? '+' : '') + telefono.replace(/[^\d*#]/g, '');

export const nuevoId = (): string =>
  crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);

/** 445 → '7 h 25', con espacios que no se parten */
export function hm(min: number): string {
  const [h, m] = [Math.floor(min / 60), Math.round(min % 60)];
  return m === 60 ? `${h + 1}\u00a0h` : !h ? `${m}\u00a0min` : m ? `${h}\u00a0h\u00a0${String(m).padStart(2, '0')}` : `${h}\u00a0h`;
}
