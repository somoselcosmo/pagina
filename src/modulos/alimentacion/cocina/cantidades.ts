import { esCosa, COSAS, type IdCosa } from './cosas';

/** Las cantidades, dichas como se dicen en la cocina y en la tienda. */

const PARTES: Record<number, string> = { 0: '', 0.25: '¼', 0.5: '½', 0.75: '¾' };

/** 1.5 → «1½», 0.25 → «¼», 2 → «2» */
export function quebrado(q: number): string {
  const cuartos = Math.round(q * 4) / 4;
  const entero = Math.floor(cuartos);
  const parte = PARTES[cuartos - entero];
  return `${entero || (parte ? '' : 0)}${parte}`;
}

const alPaso = (q: number, paso: number) => Math.max(paso, Math.round(q / paso) * paso);
/** Para comprar se pasa al de arriba: que no falte. Por muy poquito no: 505 gramos son una libra. */
const alDeArriba = (q: number, paso: number) => Math.max(paso, Math.ceil(q / paso - 0.08) * paso);

/** «2 papas», «½ taza de arroz», «260 g de pechuga de pollo» */
export function enLaCocina(id: IdCosa, gramos: number): string {
  const { nombre, cocina } = COSAS[id];
  if (!cocina) return `${Math.max(10, Math.round(gramos / 10) * 10)} g de ${nombre.toLowerCase()}`;
  const [una, sola, varias, paso] = cocina;
  const q = alPaso(gramos / una, paso);
  return `${quebrado(q)} ${q > 1 ? varias : sola}`;
}

/** Cuántas hay que pedir, y cómo se llaman. */
function pedir(id: IdCosa, gramos: number) {
  const [una, sola, varias, paso] = COSAS[id].tienda!;
  const q = alDeArriba(gramos / una, paso);
  return { q, unidad: q > 1 ? varias : sola };
}

/** «2 libras», «media libra», «3 unidades» */
function enLaTienda(id: IdCosa, gramos: number): string {
  const { q, unidad } = pedir(id, gramos);
  return q === 0.5 && unidad === 'libra' ? 'media libra' : `${quebrado(q)} ${unidad}`;
}

/** Las que se cuentan, y no van en bolsa ni por peso. */
const SUELTAS = /^(unidad|median)/;

/** El renglón que se manda a Mercado: «2 libras de papa», «3 tomate», «cebolla larga (3 tallos)». */
function paraMercado(id: IdCosa, gramos: number): string {
  const nombre = COSAS[id].nombre.toLowerCase();
  const { q, unidad } = pedir(id, gramos);
  if (SUELTAS.test(unidad)) return `${quebrado(q)} ${nombre}`;
  if (unidad.startsWith('tallo')) return `${nombre} (${quebrado(q)} ${unidad})`;
  const [cual, ...mas] = unidad.split(' de ');
  return `${quebrado(q)} ${cual} de ${nombre}${mas.length ? ` (de ${mas.join(' de ')})` : ''}`;
}

/** Algo que hay que comprar para un plato. */
export interface Pedido {
  /** Lo que es: una de las cosas de siempre, o el nombre de lo que escribió la persona */
  clave: string;
  nombre: string;
  /** Gramos, si es una de las de siempre. Si no, cuántas: 0 si no se dijo */
  cantidad: number;
  /** [«paquete», «paquetes»]. Solo en lo que escribió la persona */
  unidad?: readonly [una: string, varias: string];
}

const conUnidad = ({ cantidad, unidad }: Pedido) => `${quebrado(cantidad)}${unidad ? ` ${unidad[cantidad > 1 ? 1 : 0]}` : ''}`;

/** Cuánto, como se dice en la tienda. '' si no se sabe */
export function cuantoSeCompra(p: Pedido): string {
  if (esCosa(p.clave)) return enLaTienda(p.clave, p.cantidad);
  return p.cantidad ? conUnidad(p) : '';
}

export function renglonDeMercado(p: Pedido): string {
  if (esCosa(p.clave)) return paraMercado(p.clave, p.cantidad);
  const nombre = p.nombre.toLowerCase();
  if (!p.cantidad) return nombre;
  return `${conUnidad(p)}${p.unidad ? ' de' : ''} ${nombre}`;
}
