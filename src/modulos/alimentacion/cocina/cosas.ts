/*
 * Lo que se le echa a una olla. Los gramos de cada medida son un cálculo de cocina: sirven para decir «2 papas» en vez
 * de «260 g», y para saber cuánto se compra.
 */

/** Dónde se busca al comprar, en el orden en que casi siempre se recorre. */
export const PASILLOS = [
  ['verduras', 'Frutas y verduras'], ['carnes', 'Carnes'], ['lacteos', 'Lácteos y huevos'], ['despensa', 'Granos y despensa'], ['panaderia', 'Panadería'], ['otros', 'Otras cosas'],
] as const;
export type Pasillo = (typeof PASILLOS)[number][0];

/** Cuántos gramos tiene una, cómo se dice una, cómo se dicen varias, y de a cuánto se cuenta */
type Medida = readonly [gramos: number, una: string, varias: string, paso: number];

export interface Cosa {
  nombre: string;
  /** null: no se compra, como el agua o lo que quedó de ayer */
  pasillo: Pasillo | null;
  /** Su dibujo (trazos.ts) */
  dibujo: string;
  /** Cómo se mide al cocinar. Si falta, por gramos */
  cocina?: Medida;
  /** Cómo se pide al comprar */
  tienda?: Medida;
}

const COSAS_DE_TODOS = {
  pechuga: { nombre: 'Pechuga de pollo', pasillo: 'carnes', dibujo: 'pechuga', tienda: [500, 'libra', 'libras', 0.5] },
  pollo: { nombre: 'Presas de pollo', pasillo: 'carnes', dibujo: 'muslo', cocina: [110, 'presa de pollo', 'presas de pollo', 1], tienda: [500, 'libra', 'libras', 0.5] },
  contra: { nombre: 'Contramuslos de pollo', pasillo: 'carnes', dibujo: 'muslo', cocina: [150, 'contramuslo', 'contramuslos', 1], tienda: [500, 'libra', 'libras', 0.5] },
  molida: { nombre: 'Carne molida', pasillo: 'carnes', dibujo: 'carne', tienda: [500, 'libra', 'libras', 0.5] },
  sudar: { nombre: 'Carne para sudar', pasillo: 'carnes', dibujo: 'res', tienda: [500, 'libra', 'libras', 0.5] },
  asar: { nombre: 'Carne para asar', pasillo: 'carnes', dibujo: 'res', tienda: [500, 'libra', 'libras', 0.5] },
  costilla: { nombre: 'Costilla de res', pasillo: 'carnes', dibujo: 'costilla', tienda: [500, 'libra', 'libras', 0.5] },
  desmechar: { nombre: 'Carne para desmechar', pasillo: 'carnes', dibujo: 'res', tienda: [500, 'libra', 'libras', 0.5] },
  sobrebarriga: { nombre: 'Sobrebarriga', pasillo: 'carnes', dibujo: 'res', tienda: [500, 'libra', 'libras', 0.5] },
  costillac: { nombre: 'Costilla de cerdo', pasillo: 'carnes', dibujo: 'costilla', tienda: [500, 'libra', 'libras', 0.5] },
  garra: { nombre: 'Pezuña de cerdo', pasillo: 'carnes', dibujo: 'garra', tienda: [500, 'libra', 'libras', 0.5] },
  mondongo: { nombre: 'Mondongo', pasillo: 'carnes', dibujo: 'mondongo', tienda: [500, 'libra', 'libras', 0.5] },
  chorizo: { nombre: 'Chorizo', pasillo: 'carnes', dibujo: 'chorizo', cocina: [90, 'chorizo', 'chorizos', 0.5], tienda: [90, 'unidad', 'unidades', 1] },
  lomo: { nombre: 'Lomo de cerdo', pasillo: 'carnes', dibujo: 'lomo', tienda: [500, 'libra', 'libras', 0.5] },
  tilapia: { nombre: 'Mojarra', pasillo: 'carnes', dibujo: 'pescado', cocina: [170, 'mojarra', 'mojarras', 1], tienda: [170, 'mediana', 'medianas', 1] },
  papa: { nombre: 'Papa', pasillo: 'verduras', dibujo: 'papa', cocina: [130, 'papa', 'papas', 0.5], tienda: [500, 'libra', 'libras', 0.5] },
  criolla: { nombre: 'Papa criolla', pasillo: 'verduras', dibujo: 'criolla', cocina: [40, 'papa criolla', 'papas criollas', 1], tienda: [500, 'libra', 'libras', 0.5] },
  mazorca: { nombre: 'Mazorca', pasillo: 'verduras', dibujo: 'mazorca', cocina: [150, 'mazorca', 'mazorcas', 0.5], tienda: [150, 'unidad', 'unidades', 1] },
  cebollal: { nombre: 'Cebolla larga', pasillo: 'verduras', dibujo: 'cebollal', cocina: [30, 'tallo de cebolla larga', 'tallos de cebolla larga', 0.5], tienda: [30, 'tallo', 'tallos', 1] },
  cebolla: { nombre: 'Cebolla cabezona', pasillo: 'verduras', dibujo: 'cebolla', cocina: [120, 'cebolla cabezona', 'cebollas cabezonas', 0.5], tienda: [120, 'unidad', 'unidades', 1] },
  tomate: { nombre: 'Tomate', pasillo: 'verduras', dibujo: 'tomate', cocina: [110, 'tomate', 'tomates', 0.5], tienda: [110, 'unidad', 'unidades', 1] },
  zanahoria: { nombre: 'Zanahoria', pasillo: 'verduras', dibujo: 'zanahoria', cocina: [90, 'zanahoria', 'zanahorias', 0.5], tienda: [90, 'unidad', 'unidades', 1] },
  platano: { nombre: 'Plátano verde', pasillo: 'verduras', dibujo: 'platano', cocina: [180, 'plátano verde', 'plátanos verdes', 0.5], tienda: [180, 'unidad', 'unidades', 1] },
  yuca: { nombre: 'Yuca', pasillo: 'verduras', dibujo: 'yuca', cocina: [80, 'trozo de yuca', 'trozos de yuca', 1], tienda: [500, 'libra', 'libras', 0.5] },
  ahuyama: { nombre: 'Ahuyama', pasillo: 'verduras', dibujo: 'ahuyama', tienda: [500, 'libra', 'libras', 0.5] },
  pimenton: { nombre: 'Pimentón', pasillo: 'verduras', dibujo: 'pimenton', cocina: [150, 'pimentón', 'pimentones', 0.5], tienda: [150, 'unidad', 'unidades', 1] },
  habichuela: { nombre: 'Habichuela', pasillo: 'verduras', dibujo: 'habichuela', cocina: [8, 'habichuela', 'habichuelas', 1], tienda: [500, 'libra', 'libras', 0.5] },
  arveja: { nombre: 'Arveja', pasillo: 'verduras', dibujo: 'arveja', cocina: [150, 'taza de arveja', 'tazas de arveja', 0.25], tienda: [500, 'libra', 'libras', 0.5] },
  champinon: { nombre: 'Champiñones', pasillo: 'verduras', dibujo: 'champinon', tienda: [500, 'libra', 'libras', 0.5] },
  cilantro: { nombre: 'Cilantro', pasillo: 'verduras', dibujo: 'cilantro', cocina: [3, 'ramita de cilantro', 'ramitas de cilantro', 1], tienda: [60, 'atado', 'atados', 1] },
  guascas: { nombre: 'Guascas', pasillo: 'verduras', dibujo: 'guascas', cocina: [1, 'pizca de guascas', 'pizcas de guascas', 1], tienda: [30, 'atado', 'atados', 1] },
  huevo: { nombre: 'Huevos', pasillo: 'lacteos', dibujo: 'huevo', cocina: [50, 'huevo', 'huevos', 1], tienda: [50, 'unidad', 'unidades', 1] },
  leche: { nombre: 'Leche', pasillo: 'lacteos', dibujo: 'leche', cocina: [240, 'taza de leche', 'tazas de leche', 0.25], tienda: [1000, 'litro', 'litros', 1] },
  crema: { nombre: 'Crema de leche', pasillo: 'lacteos', dibujo: 'crema', cocina: [15, 'cucharada de crema de leche', 'cucharadas de crema de leche', 0.5], tienda: [200, 'caja', 'cajas', 1] },
  mantequilla: { nombre: 'Mantequilla', pasillo: 'lacteos', dibujo: 'mantequilla', cocina: [14, 'cucharada de mantequilla', 'cucharadas de mantequilla', 0.5], tienda: [125, 'barra', 'barras', 1] },
  parmesano: { nombre: 'Queso parmesano', pasillo: 'lacteos', dibujo: 'queso', cocina: [5, 'cucharada de queso parmesano', 'cucharadas de queso parmesano', 1], tienda: [100, 'bolsa', 'bolsas', 1] },
  arroz: { nombre: 'Arroz', pasillo: 'despensa', dibujo: 'arroz', cocina: [190, 'taza de arroz', 'tazas de arroz', 0.25], tienda: [500, 'libra', 'libras', 0.5] },
  lenteja: { nombre: 'Lentejas', pasillo: 'despensa', dibujo: 'lenteja', cocina: [190, 'taza de lentejas', 'tazas de lentejas', 0.25], tienda: [500, 'libra', 'libras', 0.5] },
  frijol: { nombre: 'Fríjol cargamanto', pasillo: 'despensa', dibujo: 'frijol', cocina: [185, 'taza de fríjol', 'tazas de fríjol', 0.25], tienda: [500, 'libra', 'libras', 0.5] },
  arvejaseca: { nombre: 'Arveja seca', pasillo: 'despensa', dibujo: 'arveja', cocina: [200, 'taza de arveja seca', 'tazas de arveja seca', 0.25], tienda: [500, 'libra', 'libras', 0.5] },
  pasta: { nombre: 'Espaguetis', pasillo: 'despensa', dibujo: 'pasta', tienda: [250, 'paquete de media libra', 'paquetes de media libra', 1] },
  atun: { nombre: 'Atún', pasillo: 'despensa', dibujo: 'atun', cocina: [120, 'lata de atún', 'latas de atún', 0.5], tienda: [120, 'lata', 'latas', 1] },
  salsat: { nombre: 'Salsa de tomate', pasillo: 'despensa', dibujo: 'salsa', cocina: [17, 'cucharada de salsa de tomate', 'cucharadas de salsa de tomate', 0.5], tienda: [200, 'frasco', 'frascos', 1] },
  salsap: { nombre: 'Salsa para pasta', pasillo: 'despensa', dibujo: 'salsa', cocina: [250, 'taza de salsa para pasta', 'tazas de salsa para pasta', 0.25], tienda: [400, 'frasco', 'frascos', 1] },
  alcaparras: { nombre: 'Alcaparras', pasillo: 'despensa', dibujo: 'alcaparras', cocina: [9, 'cucharada de alcaparras', 'cucharadas de alcaparras', 0.5], tienda: [100, 'frasco', 'frascos', 1] },
  aceite: { nombre: 'Aceite', pasillo: 'despensa', dibujo: 'aceite', cocina: [14, 'cucharada de aceite', 'cucharadas de aceite', 0.5], tienda: [500, 'botella', 'botellas', 1] },
  harina: { nombre: 'Harina de trigo', pasillo: 'despensa', dibujo: 'harina', cocina: [8, 'cucharada de harina', 'cucharadas de harina', 0.5], tienda: [500, 'libra', 'libras', 1] },
  miga: { nombre: 'Miga de pan', pasillo: 'panaderia', dibujo: 'miga', cocina: [7, 'cucharada de miga de pan', 'cucharadas de miga de pan', 1], tienda: [250, 'bolsa', 'bolsas', 1] },
  sal: { nombre: 'Sal', pasillo: 'despensa', dibujo: 'sal', cocina: [6, 'cucharadita de sal', 'cucharaditas de sal', 0.5], tienda: [500, 'libra', 'libras', 1] },
  calado: { nombre: 'Calados', pasillo: 'panaderia', dibujo: 'calado', cocina: [10, 'calado', 'calados', 1], tienda: [100, 'paquete', 'paquetes', 1] },
  agua: { nombre: 'Agua', pasillo: null, dibujo: 'agua', cocina: [240, 'taza de agua', 'tazas de agua', 0.5] },
  hogao: { nombre: 'Hogao', pasillo: null, dibujo: 'hogao', cocina: [18, 'cucharada de hogao', 'cucharadas de hogao', 1] },
  frijolh: { nombre: 'Fríjoles que quedaron', pasillo: null, dibujo: 'frijolh', cocina: [200, 'taza de fríjoles hechos', 'tazas de fríjoles hechos', 0.5] },
  arrozh: { nombre: 'Arroz que quedó', pasillo: null, dibujo: 'arroz', cocina: [160, 'taza de arroz hecho', 'tazas de arroz hecho', 0.5] },
} satisfies Record<string, Cosa>;

export type IdCosa = keyof typeof COSAS_DE_TODOS;
export const COSAS: Record<IdCosa, Cosa> = COSAS_DE_TODOS;
export const esCosa = (x: string): x is IdCosa => Object.hasOwn(COSAS, x);

/** El hogao no se compra hecho: esto lleva cada gramo. Sale de alimentos/recetas.txt, con lo que se seca al sofreírlo. */
export const HOGAO: readonly (readonly [IdCosa, number])[] = [['tomate', 0.8], ['cebollal', 0.48], ['aceite', 0.11]];

/** Otras formas de escribirlas en una receta propia. */
export const TAMBIEN: Record<string, IdCosa> = {
  pollo: 'pollo', 'presa de pollo': 'pollo', pechuga: 'pechuga', contramuslo: 'contra', 'muslo de pollo': 'contra', 'pierna de pollo': 'contra', mojarra: 'tilapia', tilapia: 'tilapia',
  'papa pastusa': 'papa', 'papa sabanera': 'papa', 'papa amarilla': 'criolla', cebolla: 'cebolla', 'cebolla blanca': 'cebolla', 'cebolla de huevo': 'cebolla', 'cebolla junca': 'cebollal',
  platano: 'platano', auyama: 'ahuyama', chocolo: 'mazorca', 'pimenton rojo': 'pimenton', alverja: 'arveja', huevo: 'huevo', 'arroz blanco': 'arroz', frijol: 'frijol', 'frijol rojo': 'frijol',
  frisol: 'frijol', espagueti: 'pasta', pasta: 'pasta', 'salsa napolitana': 'salsap', 'queso rallado': 'parmesano', harina: 'harina', calado: 'calado', guiso: 'hogao',
  'carne para guisar': 'sudar', bistec: 'asar', 'miga de pan tostado': 'miga', 'pan rallado': 'miga', 'alverja seca': 'arvejaseca',
  'atun en agua': 'atun', callo: 'mondongo', pezuna: 'garra', garra: 'garra', 'carne para desmechar': 'desmechar', champinon: 'champinon',
};
