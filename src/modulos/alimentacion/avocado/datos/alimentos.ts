import type { Alimento } from '../lib/tipos';

/*
 * Base inicial de alimentos colombianos.
 *
 * Valores por 100 g (o 100 ml en bebidas): kcal, proteínas, carbohidratos, grasas.
 * Son valores APROXIMADOS tomados de tablas de composición de referencia
 * (USDA y valores típicos de la Tabla de Composición de Alimentos Colombianos
 * del ICBF). Los platos típicos son estimaciones de una preparación casera
 * promedio. Pendiente: revisar uno por uno contra la tabla del ICBF.
 *
 * Las porciones caseras dicen cuántos gramos tiene "1 arepa mediana", etc.
 */

type P = [nombre: string, gramos: number];

function a(
  id: string, nombre: string, categoria: string,
  kcal: number, proteinas: number, carbohidratos: number, grasas: number,
  porciones: P[],
): Alimento {
  return {
    id, nombre, categoria, kcal, proteinas, carbohidratos, grasas,
    porciones: porciones.map(([nombre, gramos]) => ({ nombre, gramos })),
  };
}

const CER = 'Cereales y panes';
const TUB = 'Tubérculos y plátano';
const GRA = 'Granos';
const PRO = 'Carnes, huevos y pescado';
const LAC = 'Lácteos';
const VER = 'Verduras';
const FRU = 'Frutas';
const BEB = 'Bebidas';
const GRS = 'Grasas, salsas y dulces';
const TIP = 'Platos típicos';
const SUP = 'Suplementos';
const SEC = 'Maní y frutos secos';
// Estas dos no tienen alimentos en la base: son para los que creas tú (el filtro sale cuando hay alguno).
const RAP = 'Comida rápida';
const MEC = 'Mecato y paquetes';

/** Grupo de los alimentos que creas tú y no tienen categoría. */
export const CREADOS_POR_TI = 'Creados por ti';

/** Orden de los grupos en «Agregar alimento»: primero lo que más se busca. */
export const GRUPOS_EN_ORDEN = [CREADOS_POR_TI, TIP, RAP, PRO, CER, GRA, TUB, LAC, FRU, VER, BEB, MEC, GRS, SEC, SUP];

/** Las categorías que se le pueden poner a un alimento propio, en el mismo orden de los filtros. */
export const CATEGORIAS = GRUPOS_EN_ORDEN.filter((g) => g !== CREADOS_POR_TI);

export const ALIMENTOS: Alimento[] = [
  // Cereales y panes
  a('arroz-blanco', 'Arroz blanco cocido', CER, 130, 2.7, 28, 0.3, [['taza', 160], ['media taza', 80], ['cucharada', 15]]),
  a('arroz-integral', 'Arroz integral cocido', CER, 123, 2.7, 25.6, 1, [['taza', 160], ['media taza', 80]]),
  a('arepa-blanca', 'Arepa blanca de maíz', CER, 200, 4.5, 42, 1.5, [['arepa mediana', 60], ['arepa pequeña', 40], ['arepa grande', 100]]),
  a('arepa-queso', 'Arepa con queso', CER, 280, 9, 35, 11, [['arepa mediana', 110]]),
  a('arepa-chocolo', 'Arepa de chócolo', CER, 250, 5, 40, 8, [['arepa mediana', 100]]),
  a('pan-sal', 'Pan blanco (pan de sal)', CER, 290, 9, 55, 4, [['pan', 40]]),
  a('pan-tajado', 'Pan tajado', CER, 265, 9, 49, 3.5, [['tajada', 25]]),
  a('pan-integral', 'Pan tajado integral', CER, 250, 12, 43, 3.5, [['tajada', 25]]),
  a('avena-hojuelas', 'Avena en hojuelas', CER, 380, 13, 67, 7, [['cucharada', 10], ['media taza', 40]]),
  a('pasta', 'Pasta cocida', CER, 158, 5.8, 31, 0.9, [['taza', 140], ['plato', 250]]),
  a('galletas-soda', 'Galletas de soda', CER, 420, 9, 70, 11, [['paquete (3 galletas)', 27]]),
  a('mazorca', 'Mazorca (chócolo) cocida', CER, 96, 3.4, 21, 1.5, [['mazorca', 150]]),

  // Tubérculos y plátano
  a('papa', 'Papa cocida', TUB, 87, 1.9, 20, 0.1, [['papa mediana', 150], ['papa pequeña', 80]]),
  a('papa-criolla', 'Papa criolla cocida', TUB, 90, 2, 20, 0.2, [['papa criolla', 25]]),
  a('papa-frita', 'Papas fritas', TUB, 312, 3.4, 41, 15, [['porción', 100], ['porción grande', 150]]),
  a('yuca', 'Yuca cocida', TUB, 150, 1.4, 36, 0.3, [['trozo', 100]]),
  a('maduro-frito', 'Plátano maduro frito (tajada)', TUB, 260, 1.5, 40, 11, [['tajada', 40]]),
  a('maduro-asado', 'Plátano maduro asado o cocido', TUB, 122, 0.8, 31, 0.2, [['medio plátano', 100], ['plátano entero', 200]]),
  a('patacon', 'Patacón', TUB, 300, 1.5, 45, 13, [['patacón', 45]]),

  // Granos
  a('frijoles', 'Frijoles cocidos', GRA, 127, 8.7, 22.8, 0.5, [['cucharón', 150], ['taza', 170]]),
  a('lentejas', 'Lentejas cocidas', GRA, 116, 9, 20, 0.4, [['cucharón', 150], ['taza', 200]]),
  a('garbanzos', 'Garbanzos cocidos', GRA, 164, 8.9, 27.4, 2.6, [['cucharón', 150], ['taza', 165]]),

  // Carnes, huevos y pescado
  a('huevo', 'Huevo cocido', PRO, 143, 12.6, 0.7, 9.5, [['huevo', 50]]),
  a('huevo-frito', 'Huevo frito', PRO, 196, 13.6, 0.8, 15, [['huevo', 46]]),
  a('clara', 'Clara de huevo', PRO, 52, 11, 0.7, 0.2, [['clara', 33]]),
  a('pollo-pechuga', 'Pechuga de pollo a la plancha', PRO, 165, 31, 0, 3.6, [['porción', 120], ['filete grande', 180]]),
  a('pollo-muslo', 'Muslo de pollo asado (con piel)', PRO, 229, 24, 0, 15, [['muslo', 90]]),
  a('res-molida', 'Carne de res molida', PRO, 250, 26, 0, 15, [['porción', 100]]),
  a('res-asada', 'Carne de res asada', PRO, 200, 29, 0, 9, [['porción', 120]]),
  a('sobrebarriga', 'Sobrebarriga', PRO, 280, 25, 0, 20, [['porción', 150]]),
  a('cerdo-lomo', 'Lomo de cerdo asado', PRO, 196, 27, 0, 9, [['porción', 120]]),
  a('chicharron', 'Chicharrón', PRO, 500, 22, 0, 45, [['chicharrón', 80]]),
  a('chorizo', 'Chorizo', PRO, 350, 16, 2, 31, [['chorizo', 60]]),
  a('morcilla', 'Morcilla', PRO, 380, 14, 14, 30, [['porción', 80]]),
  a('salchicha', 'Salchicha', PRO, 290, 11, 3, 26, [['salchicha', 40]]),
  a('jamon', 'Jamón', PRO, 145, 18, 2, 7, [['tajada', 20]]),
  a('higado', 'Hígado de res', PRO, 175, 27, 5, 5, [['porción', 120]]),
  a('mojarra-frita', 'Mojarra o tilapia frita', PRO, 230, 25, 3, 13, [['pescado entero', 200]]),
  a('tilapia-plancha', 'Tilapia a la plancha', PRO, 128, 26, 0, 2.7, [['filete', 150]]),
  a('atun-agua', 'Atún en agua', PRO, 116, 26, 0, 1, [['lata escurrida', 120]]),
  a('atun-aceite', 'Atún en aceite', PRO, 198, 29, 0, 8, [['lata escurrida', 120]]),

  // Lácteos
  a('leche-entera', 'Leche entera', LAC, 61, 3.2, 4.8, 3.3, [['vaso', 200], ['pocillo', 180]]),
  a('leche-deslactosada', 'Leche deslactosada semidescremada', LAC, 46, 3.3, 4.8, 1.5, [['vaso', 200], ['pocillo', 180]]),
  a('queso-campesino', 'Queso campesino', LAC, 260, 18, 3, 20, [['tajada', 30]]),
  a('quesito', 'Quesito antioqueño', LAC, 200, 14, 3, 15, [['porción', 50]]),
  a('queso-doble-crema', 'Queso doble crema', LAC, 320, 22, 2, 25, [['tajada', 25]]),
  a('kumis', 'Kumis', LAC, 90, 3.2, 12, 3, [['vaso', 200]]),
  a('yogur', 'Yogur con dulce', LAC, 95, 3, 14, 3, [['vaso', 200]]),
  a('yogur-griego', 'Yogur griego natural', LAC, 97, 9, 4, 5, [['porción', 150]]),

  // Verduras
  a('aguacate', 'Aguacate', VER, 160, 2, 8.5, 14.7, [['tajada', 30], ['medio aguacate', 100]]),
  a('tomate', 'Tomate', VER, 18, 0.9, 3.9, 0.2, [['tomate', 120]]),
  a('cebolla', 'Cebolla cabezona', VER, 40, 1.1, 9.3, 0.1, [['media cebolla', 60]]),
  a('lechuga', 'Lechuga', VER, 15, 1.4, 2.9, 0.2, [['taza', 50]]),
  a('zanahoria', 'Zanahoria', VER, 41, 0.9, 9.6, 0.2, [['zanahoria', 70]]),
  a('ahuyama', 'Ahuyama cocida', VER, 25, 1, 6, 0.1, [['trozo', 100]]),
  a('brocoli', 'Brócoli cocido', VER, 35, 2.4, 7, 0.4, [['taza', 90]]),
  a('ensalada-repollo', 'Ensalada de repollo y zanahoria (sin salsa)', VER, 25, 1.2, 5.5, 0.1, [['porción', 80]]),
  a('hogao', 'Hogao', VER, 80, 1.2, 7, 5, [['cucharada', 20]]),

  // Frutas
  a('banano', 'Banano', FRU, 89, 1.1, 22.8, 0.3, [['banano', 120]]),
  a('mango', 'Mango', FRU, 60, 0.8, 15, 0.4, [['mango', 200]]),
  a('papaya', 'Papaya', FRU, 43, 0.5, 11, 0.3, [['tajada', 150]]),
  a('pina', 'Piña', FRU, 50, 0.5, 13, 0.1, [['tajada', 100]]),
  a('guayaba', 'Guayaba', FRU, 68, 2.6, 14, 1, [['guayaba', 100]]),
  a('mandarina', 'Mandarina', FRU, 53, 0.8, 13, 0.3, [['mandarina', 80]]),
  a('naranja', 'Naranja', FRU, 47, 0.9, 12, 0.1, [['naranja', 140]]),
  a('manzana', 'Manzana', FRU, 52, 0.3, 14, 0.2, [['manzana', 150]]),
  a('granadilla', 'Granadilla', FRU, 97, 2.2, 23, 0.7, [['granadilla', 50]]),
  a('fresas', 'Fresas', FRU, 32, 0.7, 7.7, 0.3, [['taza', 150]]),
  a('mora', 'Mora', FRU, 43, 1.4, 9.6, 0.5, [['taza', 140]]),
  a('uvas', 'Uvas', FRU, 69, 0.7, 18, 0.2, [['taza', 150]]),

  // Bebidas
  a('jugo-agua', 'Jugo natural en agua (con azúcar)', BEB, 45, 0.3, 11, 0.1, [['vaso', 250]]),
  a('jugo-leche', 'Jugo natural en leche (con azúcar)', BEB, 85, 2.5, 13, 2.5, [['vaso', 250]]),
  a('chocolate', 'Chocolate en leche', BEB, 95, 3.4, 11, 4.3, [['pocillo', 200]]),
  a('tinto', 'Tinto (café sin azúcar)', BEB, 2, 0.1, 0, 0, [['pocillo', 80]]),
  a('cafe-leche', 'Café con leche (sin azúcar)', BEB, 35, 1.8, 2.6, 1.8, [['pocillo', 200]]),
  a('aguapanela', 'Aguapanela', BEB, 38, 0, 9.5, 0, [['vaso', 250], ['pocillo', 200]]),
  a('gaseosa', 'Gaseosa', BEB, 42, 0, 10.6, 0, [['vaso', 250], ['botella personal', 400]]),
  a('cerveza', 'Cerveza', BEB, 43, 0.5, 3.6, 0, [['lata', 330]]),

  // Grasas, salsas y dulces
  a('aceite', 'Aceite', GRS, 884, 0, 0, 100, [['cucharada', 14], ['cucharadita', 5]]),
  a('mantequilla', 'Mantequilla', GRS, 717, 0.9, 0.1, 81, [['cucharadita', 5]]),
  a('mayonesa', 'Mayonesa', GRS, 680, 1, 0.6, 75, [['cucharada', 15]]),
  a('salsa-tomate', 'Salsa de tomate', GRS, 112, 1.3, 26, 0.2, [['cucharada', 15]]),
  a('crema-leche', 'Crema de leche', GRS, 300, 2, 3, 31, [['cucharada', 15]]),
  a('azucar', 'Azúcar', GRS, 387, 0, 100, 0, [['cucharadita', 5]]),
  a('panela', 'Panela', GRS, 360, 0.4, 90, 0.1, [['cucharada', 15]]),
  a('arequipe', 'Arequipe', GRS, 315, 6.8, 55, 7.4, [['cucharada', 20]]),
  a('bocadillo', 'Bocadillo', GRS, 300, 0.5, 75, 0.1, [['bocadillo', 25]]),

  // Maní y frutos secos (dan muchas calorías en poco espacio: útiles para subir de peso)
  a('mani', 'Maní tostado', SEC, 585, 24, 21, 50, [['puñado', 30]]),
  a('mantequilla-mani', 'Mantequilla de maní', SEC, 588, 25, 20, 50, [['cucharada', 16]]),
  a('almendras', 'Almendras', SEC, 579, 21, 22, 50, [['puñado', 28]]),

  // Suplementos. Proteína whey genérica: revisa la etiqueta de tu marca y, si cambia mucho, créala como alimento propio.
  // El batido es 1 scoop (30 g) con un vaso de leche entera (250 ml).
  a('proteina-whey', 'Proteína en polvo (whey)', SUP, 400, 78, 8, 6, [['scoop', 30]]),
  a('batido-proteina', 'Batido de proteína con leche entera', SUP, 97, 11.2, 5.1, 3.6, [['vaso con 1 scoop', 280]]),
  a('creatina', 'Creatina', SUP, 0, 0, 0, 0, [['porción', 5]]),

  // Platos típicos (estimaciones de preparación casera)
  a('bandeja-paisa', 'Bandeja paisa', TIP, 200, 9, 18, 10.5, [['plato completo', 750]]),
  a('calentado', 'Calentado paisa', TIP, 165, 6.5, 22, 6, [['plato', 350]]),
  a('pericos', 'Huevos pericos', TIP, 160, 10, 3, 12, [['porción (2 huevos)', 130]]),
  a('sancocho', 'Sancocho', TIP, 75, 5.5, 8, 2.3, [['plato', 500]]),
  a('sudado-pollo', 'Sudado de pollo con papa', TIP, 120, 10, 8, 5.5, [['porción', 300]]),
  a('frijoles-garra', 'Frijoles con garra', TIP, 140, 8, 14, 6, [['plato', 300], ['cucharón', 150]]),
  a('mondongo', 'Mondongo', TIP, 85, 7, 6, 3.5, [['plato', 450]]),
  a('ajiaco', 'Ajiaco', TIP, 90, 6, 10, 3, [['plato', 500]]),
  a('arroz-pollo', 'Arroz con pollo', TIP, 165, 9, 21, 5, [['plato', 300]]),
  a('chuleta', 'Chuleta de cerdo apanada', TIP, 260, 20, 12, 15, [['chuleta', 180]]),
  a('salchipapa', 'Salchipapa', TIP, 290, 8, 27, 17, [['porción', 300]]),
  a('empanada', 'Empanada de carne', TIP, 280, 7, 30, 14, [['empanada', 60]]),
  a('bunuelo', 'Buñuelo', TIP, 380, 9, 35, 22, [['buñuelo', 45]]),
  a('pandequeso', 'Pandequeso', TIP, 360, 10, 45, 15, [['pandequeso', 50]]),
  a('pandebono', 'Pandebono', TIP, 330, 8, 42, 14, [['pandebono', 50]]),
  a('mazamorra', 'Mazamorra con leche', TIP, 85, 3.3, 15, 1.5, [['vaso', 250]]),
  a('natilla', 'Natilla', TIP, 180, 2.5, 32, 4.5, [['porción', 100]]),
  a('arroz-leche', 'Arroz con leche', TIP, 140, 3, 26, 2.8, [['porción', 150]]),
  a('salpicon', 'Salpicón de frutas', TIP, 60, 0.5, 15, 0.1, [['vaso', 300]]),
  a('oblea', 'Oblea con arequipe', TIP, 390, 4, 70, 10, [['oblea', 40]]),
];
