/*
 * La copia se cifra en el celular antes de subir, con AES-GCM. La clave sale de la llave de respaldo, que nunca se manda: sin ella,
 * ni Supabase ni quien maneja el proyecto la pueden abrir. Si se pierde, no hay cómo recuperarla.
 */

/** Sin letras que se confundan: no van I, L, O ni U. */
const LETRAS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const LARGO = 16;
/** Cuántas vueltas se le dan a la llave. Queda escrito en la forma del archivo: si cambia, cambia la marca. */
const VUELTAS = 600_000;
const MARCA = 'colmena1';

type Bytes = Uint8Array<ArrayBuffer>;
const alAzar = (n: number): Bytes => crypto.getRandomValues(new Uint8Array(n));

/** 16 letras y números al azar: 80 bits. */
export const nuevaLlave = (): string => [...alAzar(LARGO)].map((b) => LETRAS[b & 31]).join('');
/** Como la escriba la persona: en minúsculas, con espacios, o con una O por un cero. */
export const limpiarLlave = (t: string): string =>
  [...t.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1')].filter((c) => LETRAS.includes(c)).join('').slice(0, LARGO);
export const llaveCompleta = (t: string) => limpiarLlave(t).length === LARGO;
export const enGrupos = (llave: string): string[] => llave.match(/.{1,4}/g) ?? [];

const aTexto = (b: Bytes): string => {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};
const aBytes = (t: string): Bytes => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
const pasar = async (b: Bytes, por: GenericTransformStream): Promise<Bytes> => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(por as ReadableWritablePair<Bytes, Bytes>)).arrayBuffer());

/** Sacar la clave se demora a propósito: se guarda la última, para no repetirlo en cada copia. */
let ultima: { de: string; clave: Promise<CryptoKey> } | undefined;
function claveDe(llave: string, sal: Bytes): Promise<CryptoKey> {
  const de = `${llave} ${aTexto(sal)}`;
  if (ultima?.de !== de) {
    const clave = crypto.subtle
      .importKey('raw', new TextEncoder().encode(llave), 'PBKDF2', false, ['deriveKey'])
      .then((k) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: VUELTAS }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']));
    ultima = { de, clave };
  }
  return ultima.clave;
}
/** La sal de este celular mientras la app esté abierta. Va escrita en cada copia, así que no hay que recordarla. */
let sal: Bytes | undefined;

/** `quien` es la cuenta: una copia puesta en otra cuenta no abre. */
const amarre = (quien: string) => new TextEncoder().encode(`${MARCA} ${quien}`);

export async function cifrar(texto: string, llave: string, quien: string): Promise<string> {
  sal ??= alAzar(16);
  const iv = alAzar(12);
  const junto = await pasar(new TextEncoder().encode(texto), new CompressionStream('gzip'));
  const cerrado = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: amarre(quien) }, await claveDe(limpiarLlave(llave), sal), junto);
  return [MARCA, aTexto(sal), aTexto(iv), aTexto(new Uint8Array(cerrado))].join('.');
}

/** La llave no es, o la copia llegó dañada: no hay cómo distinguirlo. */
export class NoAbre extends Error {}
/** La cerró una versión más nueva de la app. */
export class CopiaMasNueva extends Error {}

export async function descifrar(cerrado: string, llave: string, quien: string): Promise<string> {
  const [marca, s, iv, resto] = cerrado.split('.');
  if (marca !== MARCA || !s || !iv || !resto) throw new CopiaMasNueva();
  try {
    const junto = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: aBytes(iv), additionalData: amarre(quien) }, await claveDe(limpiarLlave(llave), aBytes(s)), aBytes(resto));
    return new TextDecoder().decode(await pasar(new Uint8Array(junto), new DecompressionStream('gzip')));
  } catch {
    throw new NoAbre();
  }
}
