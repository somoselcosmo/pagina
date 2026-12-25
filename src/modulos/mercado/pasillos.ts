import type { Pasillo, Unidad } from './tipos';

/** En el orden en que casi siempre se recorren: lo que se daña y lo que pesa se dejan claros. */
export const PASILLOS: readonly { id: Pasillo; nombre: string; corto: string; color: string }[] = [
  { id: 'verduras', nombre: 'Frutas y verduras', corto: 'Verduras', color: 'verde' },
  { id: 'carnes', nombre: 'Carnes', corto: 'Carnes', color: 'rojo' },
  { id: 'lacteos', nombre: 'Lácteos y huevos', corto: 'Lácteos', color: 'azul' },
  { id: 'despensa', nombre: 'Granos y despensa', corto: 'Despensa', color: 'dorado' },
  { id: 'panaderia', nombre: 'Panadería', corto: 'Panadería', color: 'cafe' },
  { id: 'bebidas', nombre: 'Bebidas', corto: 'Bebidas', color: 'turquesa' },
  { id: 'aseo', nombre: 'Aseo y hogar', corto: 'Aseo', color: 'morado' },
  { id: 'otros', nombre: 'Otras cosas', corto: 'Otros', color: 'gris' },
];
export const pasilloDe = (id: Pasillo) => PASILLOS.find((p) => p.id === id)!;

/** Cómo se dice cada unidad: una y varias. */
export const UNIDADES: Record<Unidad, [string, string]> = {
  '': ['', ''],
  lb: ['libra', 'libras'],
  kg: ['kilo', 'kilos'],
  g: ['gramo', 'gramos'],
  L: ['litro', 'litros'],
  ml: ['mililitro', 'mililitros'],
  paquete: ['paquete', 'paquetes'],
  bolsa: ['bolsa', 'bolsas'],
  botella: ['botella', 'botellas'],
  caja: ['caja', 'cajas'],
  lata: ['lata', 'latas'],
  frasco: ['frasco', 'frascos'],
  docena: ['docena', 'docenas'],
  cubeta: ['cubeta', 'cubetas'],
  atado: ['atado', 'atados'],
  rollo: ['rollo', 'rollos'],
  barra: ['barra', 'barras'],
};

/** Los gramos y los mililitros no se compran de a uno: su precio se dice por todo lo que se lleva. */
export const esMenuda = (u: Unidad) => u === 'g' || u === 'ml';
/** Si no se dice cuánto, queda sin decir (0). Menos lo que va por gramos, que es lo mismo de la última vez. */
export const sinDecir = (u: Unidad, ultima = 0) => (esMenuda(u) ? ultima || 500 : 0);

/** Las que se pueden pasar de una a otra. La libra del mercado es medio kilo. */
const PESAN: Partial<Record<Unidad, number>> = { g: 1, lb: 500, kg: 1000 };
const MIDEN: Partial<Record<Unidad, number>> = { ml: 1, L: 1000 };

/** Lo que cuesta una libra, dicho por kilos. 0 si no se puede saber: una bolsa no se sabe cuántas libras son. */
export function enOtraUnidad(precio: number, de: Unidad, a: Unidad): number {
  if (de === a) return precio;
  for (const tabla of [PESAN, MIDEN]) {
    const [una, otra] = [tabla[de], tabla[a]];
    if (una && otra) return (precio / una) * otra;
  }
  return 0;
}

const SE_PARTEN: readonly Unidad[] = ['lb', 'kg', 'L'];

/** La cantidad que sigue al tocar «más» o «menos». Las libras van por medias; los gramos, de a cincuenta. */
export function seguida(cantidad: number, unidad: Unidad, hacia: 1 | -1): number {
  if (esMenuda(unidad)) return Math.max(50, (hacia > 0 ? Math.floor(cantidad / 50) : Math.ceil(cantidad / 50)) * 50 + hacia * 50);
  if (!SE_PARTEN.includes(unidad)) return Math.max(1, hacia > 0 ? Math.floor(cantidad) + 1 : Math.ceil(cantidad) - 1);
  const pasos = [0.25, 0.5, 1, 1.5, 2, 2.5];
  if (hacia > 0) return pasos.find((x) => x > cantidad) ?? Math.floor(cantidad) + 1;
  return cantidad > 3 ? Math.ceil(cantidad) - 1 : (pasos.findLast((x) => x < cantidad) ?? 0.25);
}

const numero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
const MEDIOS: Record<number, string> = { 0.25: '¼', 0.5: '½', 0.75: '¾' };

/** «2 libras», «½ libra», «1½ kilos», «3» o '' si no se dijo cuánto */
export function cuanto(cantidad: number, unidad: Unidad): string {
  if (!cantidad) return '';
  const entero = Math.floor(cantidad);
  const medio = MEDIOS[cantidad - entero];
  const n = medio ? `${entero ? numero.format(entero) : ''}${medio}` : numero.format(cantidad);
  const [una, varias] = UNIDADES[unidad];
  return una ? `${n}\u00a0${cantidad > 1 ? varias : una}` : n;
}
