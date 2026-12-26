import { raiz } from '../../../base/raiz';
import type { Comida } from '../tipos';
import { enLaCocina, type Pedido } from './cantidades';
import { COSAS, HOGAO, type IdCosa, type Pasillo } from './cosas';
import { dibujoDe, entenderRenglon, nombreDe, pasilloDe, porVeces } from './renglon';
import type { RecetaMia } from './tipos';

/** Una receta lista para mostrar y para cocinar. Las de la app (recetas.ts) y las que escribe la persona quedan igual. */

export type Grupo = 'sopas' | 'secos' | 'granos' | 'desayunos' | 'mias';

export interface Paso {
  texto: string;
  /** Lo que se echa a la olla */
  echa?: readonly string[];
  /** Lo que se pone a la vista sin echarlo a la olla */
  muestra?: readonly string[];
  minutos?: number;
  /** Desde cuándo se cuenta: «cuando empiece a pitar» */
  cuando?: string;
  /** Lo que se dice mientras corre el reloj */
  mientras?: string;
  /** El color de lo que hay en la olla */
  color?: string;
  tapada?: boolean;
  sinFuego?: boolean;
  /** Lo que sale de la olla, y lo que vuelve a entrar */
  saca?: readonly string[];
  vuelve?: readonly string[];
}

export interface Lleva {
  /** Como la nombran los pasos */
  id: string;
  nombre: string;
  dibujo: string;
  /** Cuánto se echa para tantas personas */
  cuanto(personas: number): string;
  /** Lo que hay que comprar. Nada, si no se compra */
  compra(personas: number): (Pedido & { pasillo: Pasillo })[];
}

/** Por cada 100 g: calorías, proteínas, carbohidratos y grasas */
type Nutre = readonly [kcal: number, proteinas: number, carbohidratos: number, grasas: number];

export interface Receta {
  id: string;
  nombre: string;
  /** Como se dice en una frase: «el ajiaco» */
  corto: string;
  grupo: Grupo;
  /** En la que casi siempre se come */
  comida: Comida;
  /** 0 si no se sabe */
  minutos: number;
  /** null: no se saben sus calorías */
  nutre: Nutre | null;
  /** Los gramos de un plato */
  plato: number;
  /** El plato servido (trazos.ts). En las propias, lo que se le ve encima */
  dibujo: string | readonly string[];
  color: string;
  /** Lo que se asoma en su coca */
  asoma: readonly string[];
  sarten?: boolean;
  /** Lo que hay que dejar listo la noche antes: «los fríjoles en agua» */
  antes?: string;
  lleva: readonly Lleva[];
  pasos: readonly Paso[];
  mia?: RecetaMia;
}

/** Como están escritas en recetas.ts: los gramos de una tanda, y cuánto queda al terminar. */
export interface Escrita extends Omit<Receta, 'lleva' | 'dibujo' | 'mia'> {
  dibujo: string;
  queda: number;
  lleva: Partial<Record<IdCosa, number>>;
}

function comprar(id: IdCosa, gramos: number): ReturnType<Lleva['compra']> {
  if (id === 'hogao') return HOGAO.flatMap(([de, parte]) => comprar(de, gramos * parte));
  const { nombre, pasillo } = COSAS[id];
  return pasillo ? [{ clave: id, nombre, pasillo, cantidad: gramos }] : [];
}

export function deLaApp({ lleva, queda, ...r }: Escrita): Receta {
  return {
    ...r,
    lleva: (Object.entries(lleva) as [IdCosa, number][]).map(([id, gramos]) => {
      const para = (personas: number) => (gramos * r.plato * personas) / queda;
      return { id, nombre: COSAS[id].nombre, dibujo: COSAS[id].dibujo, cuanto: (n) => enLaCocina(id, para(n)), compra: (n) => comprar(id, para(n)) };
    }),
  };
}

/** Un plato de los que escribe la persona: no se sabe cuánto pesa, y se cuenta como uno de los de siempre. */
const PLATO_MIO = 400;

function llevaMio({ id, texto }: RecetaMia['lleva'][number], personas: number): Lleva {
  const dicho = entenderRenglon(texto);
  const nombre = nombreDe(dicho);
  return {
    id,
    nombre,
    dibujo: dibujoDe(dicho),
    cuanto: (n) => porVeces(texto, n / personas),
    compra(n) {
      const { cosa, cantidad, medida, gramos } = dicho;
      // Si no se sabe cuánto es, se pide lo menos que venden.
      if (cosa) return comprar(cosa, ((gramos ?? 1) * n) / personas);
      // «2 tazas de garbanzos» no se piden por tazas.
      const [una, varias, , seVende] = medida ?? ['', '', 0, true];
      return [{ clave: `~${raiz(nombre)}`, nombre, pasillo: pasilloDe(dicho), cantidad: seVende ? (cantidad * n) / personas : 0, ...(seVende && medida && { unidad: [una, varias] }) }];
    },
  };
}

export function deMia(mia: RecetaMia): Receta {
  const lleva = mia.lleva.map((x) => llevaMio(x, mia.personas));
  const dibujos = lleva.map((x) => x.dibujo);
  const pasos = mia.pasos.map(({ texto, minutos, echa }): Paso => ({
    texto, ...(echa.length && { echa }), ...(minutos && { minutos, tapada: minutos >= 15 && !mia.sarten }),
  }));
  return {
    id: mia.id, nombre: mia.nombre, corto: `«${mia.nombre}»`, grupo: 'mias', comida: 'almuerzo', mia,
    minutos: mia.pasos.reduce((t, p) => t + p.minutos, 0),
    nutre: mia.kcal === null ? null : [(mia.kcal * 100) / PLATO_MIO, 0, 0, 0],
    plato: PLATO_MIO, dibujo: dibujos, color: '#e8d59c', asoma: dibujos.length ? dibujos.slice(0, 6) : ['libre'],
    ...(mia.sarten && { sarten: true }),
    lleva,
    pasos: pasos.length ? pasos : [{ texto: 'Cocínala como siempre.', ...(lleva.length && { echa: lleva.map((x) => x.id) }) }],
  };
}

/** Las calorías de lo que se sirve, o null si no se saben. */
export const kcalDe = (r: Receta, platos = 1): number | null => r.nutre && (r.nutre[0] * r.plato * platos) / 100;

/** «45 min», «1 h», «1 h 20 min» */
export const duracion = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
