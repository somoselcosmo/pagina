import type { RecetaMia } from '../modulos/alimentacion/cocina/tipos';
import { type IdReceta } from '../modulos/alimentacion/cocina/nombres';

/** Cómo se le dice a cada plato de la app en el nombre de un mes: «El mes del ajiaco». Una receta nueva se agrega aquí también. */
const DEL: Record<IdReceta, string> = {
  ajiaco: 'del ajiaco',
  frijoles: 'de los fríjoles',
  calentado: 'del calentado',
  sudado: 'del pollo sudado',
  lentejas: 'de las lentejas',
  espaguetis: 'de los espaguetis',
  arrozpollo: 'del arroz con pollo',
  sancocho: 'del sancocho',
  ahuyama: 'de la crema de ahuyama',
  mojarra: 'de la mojarra',
  pericos: 'de los huevos pericos',
  changua: 'de la changua',
  sudada: 'de la carne sudada',
  bistec: 'del bistec',
  albondigas: 'de las albóndigas',
  chuleta: 'de la chuleta valluna',
  pastapollo: 'de la pasta con pollo',
  molida: 'de la carne molida',
  arvejas: 'de las arvejas',
  sopaarroz: 'de la sopa de arroz',
  sopaplatano: 'de la sopa de plátano',
  sancochores: 'del sancocho',
  champinones: 'de los champiñones',
  apanada: 'de la pechuga apanada',
  atollado: 'del arroz atollado',
  arrozatun: 'del arroz con atún',
  desmechada: 'de la desmechada',
  sobrebarriga: 'de la sobrebarriga',
  viudo: 'del viudo de pescado',
  frijolesgarra: 'de los fríjoles',
  mondongo: 'del mondongo',
  caldo: 'del caldo de costilla',
};
export const PLATOS = Object.keys(DEL) as IdReceta[];

/** «del ajiaco», o «de «Lo de mi abuela»» si es una receta propia. undefined: ya no está. */
export function delPlato(id: string, mias: readonly RecetaMia[]): string | undefined {
  if (Object.hasOwn(DEL, id)) return DEL[id as IdReceta];
  const mia = mias.find((r) => r.id === id);
  return mia && `de «${mia.nombre}»`;
}
/** «ajiaco», sin su artículo. */
export const elPlato = (id: string, mias: readonly RecetaMia[]) => delPlato(id, mias)?.replace(/^(del|de las?|de los|de) /, '');
