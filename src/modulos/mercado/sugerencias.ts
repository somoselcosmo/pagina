import { diasEntre, sumarDias } from '../../base/fechas';
import type { Asuntos } from '../asuntos';
import type { Entendido } from './entender';
import { enOtraUnidad } from './pasillos';
import { raiz } from '../../base/raiz';
import { buscarEnSurtido } from './surtido';
import type { Comprado, DatosMercado } from './tipos';

/** Algo que se puede poner en la lista con un toque. */
export interface Sugerida extends Entendido {
  /** Por qué se sugiere: «hace 9 días» */
  porque?: string;
}

const enLista = (d: DatosMercado) => new Set(d.cosas.filter((c) => c.lista).map((c) => raiz(c.nombre)));

/** De cada cosa que se ha comprado: qué días, y cómo fue la última vez. */
function historia(d: DatosMercado) {
  const de = new Map<string, { dias: Set<string>; ultima: Comprado }>();
  for (const { fecha, cosas } of d.compras) {
    for (const c of cosas) {
      const h = de.get(raiz(c.nombre));
      if (h) {
        h.dias.add(fecha);
        h.ultima = c;
      } else de.set(raiz(c.nombre), { dias: new Set([fecha]), ultima: c });
    }
  }
  return de;
}

const haceCuanto = (dias: number) => (dias < 1 ? 'hoy' : dias === 1 ? 'ayer' : `hace\u00a0${dias}\u00a0días`);

/**
 * Lo que se compra seguido y ya se debe estar acabando: si la leche se compra cada 7 días y la última fue hace 8, ya
 * toca. Sale solo de las compras de esta persona. Después van las demás que más se repiten.
 */
export function loDeSiempre(d: DatosMercado, hoy: string): { acabando: Sugerida[]; demas: Sugerida[] } {
  const [ya, compradas] = [enLista(d), historia(d)];
  const l = d.cosas.flatMap((c) => {
    const h = compradas.get(raiz(c.nombre));
    if (!h || ya.has(raiz(c.nombre))) return [];
    const dias = [...h.dias].toSorted();
    const [primero, ultimo] = [dias[0], dias.at(-1)!];
    const hace = diasEntre(ultimo, hoy);
    const cada = dias.length > 1 ? diasEntre(primero, ultimo) / (dias.length - 1) : Infinity;
    const { cantidad, unidad, precio } = h.ultima;
    const cosa: Sugerida = { id: c.id, nombre: c.nombre, pasillo: c.pasillo, cantidad, unidad, precio: enOtraUnidad(c.precio, c.unidad, unidad) || precio, porque: haceCuanto(hace) };
    return [{ cosa, veces: dias.length, hace, toca: hace / cada }];
  });
  // Lo que se dejó de comprar hace rato no se está acabando: ya no se usa.
  const acabando = l.filter((x) => x.toca >= 0.9 && x.toca < 6).toSorted((a, b) => b.toca - a.toca);
  const demas = l.filter((x) => !acabando.includes(x)).toSorted((a, b) => b.veces - a.veces || a.hace - b.hace);
  return { acabando: acabando.map((x) => x.cosa), demas: demas.map((x) => x.cosa) };
}

const DE_TODAS = ['Arroz', 'Huevos', 'Leche', 'Papa', 'Tomate', 'Cebolla cabezona', 'Arepas', 'Pan', 'Aceite', 'Café', 'Pechuga de pollo', 'Papel higiénico'];
/** Para una lista que apenas empieza. */
export const deTodasLasCasas = (d: DatosMercado): Entendido[] => {
  const ya = enLista(d);
  return DE_TODAS.filter((n) => !ya.has(raiz(n))).map((n) => ({ ...buscarEnSurtido(n)!, cantidad: 0, precio: 0 }));
};

/** Lo que hay que comprar para lo que se come: se come «huevo frito» y se compran huevos. Los platos se dejan por fuera. */
export const SE_COMPRA = new Map(Object.entries({
  'Arroz blanco cocido': 'Arroz', 'Arroz integral cocido': 'Arroz integral', 'Arepa blanca de maíz': 'Arepas', 'Arepa con queso': 'Arepas', 'Arepa de chócolo': 'Arepas de chócolo', 'Pan blanco (pan de sal)': 'Pan',
  'Pan tajado': 'Pan tajado', 'Pan tajado integral': 'Pan integral', 'Avena en hojuelas': 'Avena en hojuelas', 'Pasta cocida': 'Pasta', 'Galletas de soda': 'Galletas de soda', 'Mazorca (chócolo) cocida': 'Mazorca',
  'Papa cocida': 'Papa', 'Papa criolla cocida': 'Papa criolla', 'Yuca cocida': 'Yuca', 'Plátano maduro frito (tajada)': 'Plátano maduro', 'Plátano maduro asado o cocido': 'Plátano maduro', Patacón: 'Plátano verde',
  'Frijoles cocidos': 'Fríjoles', 'Lentejas cocidas': 'Lentejas', 'Garbanzos cocidos': 'Garbanzos', 'Huevo cocido': 'Huevos', 'Huevo frito': 'Huevos', 'Clara de huevo': 'Huevos', 'Huevos pericos': 'Huevos',
  'Pechuga de pollo a la plancha': 'Pechuga de pollo', 'Muslo de pollo asado (con piel)': 'Muslos de pollo', 'Carne de res molida': 'Carne molida', 'Carne de res asada': 'Carne para asar', Sobrebarriga: 'Sobrebarriga',
  'Lomo de cerdo asado': 'Lomo de cerdo', Chicharrón: 'Chicharrón', Chorizo: 'Chorizo', Morcilla: 'Morcilla', Salchicha: 'Salchichas', Jamón: 'Jamón', 'Hígado de res': 'Hígado', 'Mojarra o tilapia frita': 'Mojarra',
  'Tilapia a la plancha': 'Tilapia', 'Atún en agua': 'Atún', 'Atún en aceite': 'Atún', 'Leche entera': 'Leche', 'Leche deslactosada semidescremada': 'Leche deslactosada', 'Quesito antioqueño': 'Quesito',
  'Yogur con dulce': 'Yogur', 'Yogur griego natural': 'Yogur griego', 'Ahuyama cocida': 'Ahuyama', 'Brócoli cocido': 'Brócoli', 'Chocolate en leche': 'Chocolate de mesa', 'Tinto (café sin azúcar)': 'Café',
  'Café con leche (sin azúcar)': 'Café', Aguapanela: 'Panela', 'Maní tostado': 'Maní',
}));
/** Los que se compran tal como se comen. */
export const IGUALES = new Set([
  'Queso campesino', 'Queso doble crema', 'Kumis', 'Aguacate', 'Tomate', 'Cebolla cabezona', 'Lechuga', 'Zanahoria', 'Banano', 'Mango', 'Papaya', 'Piña', 'Guayaba', 'Mandarina', 'Naranja', 'Manzana', 'Granadilla', 'Fresas',
  'Mora', 'Uvas', 'Gaseosa', 'Cerveza', 'Mantequilla', 'Mayonesa', 'Salsa de tomate', 'Crema de leche', 'Azúcar', 'Panela', 'Arequipe', 'Bocadillo', 'Mantequilla de maní', 'Almendras', 'Pandequeso', 'Pandebono',
]);

/** De lo que se comió en las últimas tres semanas, lo que más se repite y no está en la lista. */
export function loQueMasComes(comidas: readonly Asuntos['comidas'][] | null, d: DatosMercado, hoy: string, menos: readonly Sugerida[]): Sugerida[] {
  if (!comidas) return [];
  const desde = sumarDias(hoy, -21);
  const ya = enLista(d);
  const fuera = new Set(menos.map((x) => raiz(x.nombre)));
  const veces = new Map<string, number>();
  for (const c of comidas) {
    const nombre = SE_COMPRA.get(c.nombre) ?? (IGUALES.has(c.nombre) ? c.nombre : '');
    if (nombre && c.fecha > desde && !ya.has(raiz(nombre)) && !fuera.has(raiz(nombre))) veces.set(nombre, (veces.get(nombre) ?? 0) + 1);
  }
  return [...veces]
    .filter(([, n]) => n > 1)
    .toSorted((a, b) => b[1] - a[1])
    .map(([nombre]) => {
      const de = buscarEnSurtido(nombre)!;
      const suya = d.cosas.find((c) => raiz(c.nombre) === raiz(nombre));
      return { ...(suya && { id: suya.id }), nombre, pasillo: suya?.pasillo ?? de.pasillo, unidad: suya?.unidad ?? de.unidad, cantidad: 0, precio: suya?.precio ?? 0 };
    });
}
