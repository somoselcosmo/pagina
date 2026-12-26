import { deLaApp, deMia, type Escrita, type Receta } from './receta';
import type { DatosCocina } from './tipos';

/*
 * Las recetas de la app. Lo que llevan y sus calorías salen de alimentos/recetas.txt, con los datos del USDA; al ajiaco
 * se le sumaron las guascas, y a los espaguetis el agua y la sal para cocinarlos. Los pasos están escritos para la app.
 *
 * `lleva` son los gramos de una tanda y `queda`, lo que sale de ella. `plato`, lo que se sirve uno.
 */
const ESCRITAS: readonly Escrita[] = [
  {
    id: 'ajiaco', nombre: 'Ajiaco con pollo', corto: 'el ajiaco', grupo: 'sopas', comida: 'almuerzo', minutos: 60,
    nutre: [67, 4.8, 9.8, 1.1], plato: 500, queda: 580, dibujo: 'ajiaco', color: '#f0cc5c', asoma: ['papa', 'mazorca', 'criolla', 'guascas', 'papa', 'mazorca'],
    lleva: { pechuga: 90, criolla: 120, papa: 150, mazorca: 50, cebollal: 15, guascas: 1, crema: 15, alcaparras: 6, sal: 3, agua: 200 },
    pasos: [
      { texto: 'Pon a cocinar el pollo con la cebolla larga y la sal.', echa: ['agua', 'pechuga', 'cebollal', 'sal'], minutos: 25, mientras: 'Mientras tanto, pela y corta las papas en rodajas.', color: '#f3e6b4' },
      { texto: 'Saca el pollo y la cebolla. Desmecha el pollo y deja el caldo en la olla.', color: '#f3e6b4', saca: ['pechuga', 'cebollal'] },
      { texto: 'Echa las papas y la mazorca en trozos.', echa: ['papa', 'criolla', 'mazorca'], minutos: 30, mientras: 'Revuelve de vez en cuando: la criolla se deshace y lo espesa.', color: '#f0d47a' },
      { texto: 'Echa las guascas y el pollo desmechado. Déjalo un momento más.', echa: ['guascas'], minutos: 5, mientras: 'Ya casi. Alista los platos.', color: '#f0cc5c', vuelve: ['pechuga'] },
      { texto: 'Sirve, y pon la crema y las alcaparras en la mesa.', muestra: ['crema', 'alcaparras'], color: '#f0cc5c', sinFuego: true },
    ],
  },
  {
    id: 'frijoles', nombre: 'Fríjoles guisados', corto: 'los fríjoles', grupo: 'granos', comida: 'almuerzo', minutos: 80, antes: 'deja los fríjoles en agua',
    nutre: [128, 5.9, 19.9, 3.1], plato: 300, queda: 420, dibujo: 'frijoles', color: '#7c2f22', asoma: ['platano', 'frijol', 'zanahoria', 'platano', 'frijol', 'zanahoria'],
    lleva: { frijol: 100, platano: 50, zanahoria: 20, hogao: 50, aceite: 6, sal: 4, agua: 330 },
    pasos: [
      { texto: 'Bota el agua del remojo. Pon los fríjoles con agua nueva y el plátano picado, en olla a presión.', echa: ['frijol', 'agua', 'platano'], minutos: 45, cuando: 'cuando empiece a pitar', mientras: 'Deja salir todo el aire antes de abrir.', color: '#8d4436', tapada: true },
      { texto: 'Destapa. Echa la zanahoria rallada y la sal.', echa: ['zanahoria', 'sal'], minutos: 20, mientras: 'Destapada y a fuego bajo, para que espese.', color: '#7c2f22' },
      { texto: 'Echa el hogao con el aceite y revuelve.', echa: ['hogao', 'aceite'], minutos: 10, mientras: 'Prueba cómo está de sal.', color: '#7c2f22' },
      { texto: 'Apaga y déjalos reposar cinco minutos. Quedan mejores.', color: '#7c2f22', sinFuego: true },
    ],
  },
  {
    id: 'calentado', nombre: 'Calentado', corto: 'el calentado', grupo: 'desayunos', comida: 'desayuno', minutos: 15, sarten: true,
    nutre: [142, 4.2, 23.4, 3.5], plato: 300, queda: 300, dibujo: 'calentado', color: '#b98a5c', asoma: ['arroz', 'frijolh', 'hogao', 'arroz', 'frijolh', 'hogao'],
    lleva: { frijolh: 150, arrozh: 140, hogao: 15 },
    pasos: [
      { texto: 'Calienta el hogao en el sartén.', echa: ['hogao'], minutos: 2, mientras: 'A fuego medio.', color: '#e06b3c' },
      { texto: 'Echa los fríjoles y el arroz de ayer, y revuelve.', echa: ['frijolh', 'arrozh'], minutos: 8, mientras: 'Aplástalo un poco con la cuchara.', color: '#a9764c' },
      { texto: 'No lo muevas más, para que se tueste por debajo.', minutos: 3, mientras: 'Con huevo y arepa queda completo.', color: '#a9764c' },
    ],
  },
  {
    id: 'sudado', nombre: 'Pollo sudado con papa y yuca', corto: 'el sudado', grupo: 'secos', comida: 'almuerzo', minutos: 50,
    nutre: [148, 7.2, 12.4, 7.7], plato: 400, queda: 400, dibujo: 'sudado', color: '#d9722f', asoma: ['muslo', 'papa', 'yuca', 'muslo', 'papa', 'yuca'],
    lleva: { contra: 150, papa: 110, yuca: 70, hogao: 50, sal: 3, agua: 90 },
    pasos: [
      { texto: 'Pon el pollo con el hogao y la sal, y voltéalo hasta que coja color.', echa: ['hogao', 'contra', 'sal'], minutos: 8, mientras: 'Mientras tanto, pela las papas y la yuca.', color: '#d9722f' },
      { texto: 'Echa las papas, la yuca y el agua. Tapa.', echa: ['papa', 'yuca', 'agua'], minutos: 35, mientras: 'A fuego bajo, sin destapar a cada rato.', color: '#dd8a48', tapada: true },
      { texto: 'Destapa y deja que la salsa espese.', minutos: 5, mientras: 'Prueba cómo está de sal.', color: '#d9722f' },
    ],
  },
  {
    id: 'lentejas', nombre: 'Lentejas guisadas', corto: 'las lentejas', grupo: 'granos', comida: 'almuerzo', minutos: 50,
    nutre: [114, 5.9, 17.6, 2.6], plato: 300, queda: 450, dibujo: 'lentejas', color: '#8d5d2c', asoma: ['papa', 'lenteja', 'zanahoria', 'papa', 'lenteja', 'zanahoria'],
    lleva: { lenteja: 100, papa: 60, zanahoria: 30, hogao: 40, aceite: 6, sal: 4, agua: 330 },
    pasos: [
      { texto: 'Lava las lentejas y ponlas a cocinar con el agua.', echa: ['lenteja', 'agua'], minutos: 25, mientras: 'No hay que remojarlas antes.', color: '#a5794a', tapada: true },
      { texto: 'Echa la papa en cuadros, la zanahoria y la sal.', echa: ['papa', 'zanahoria', 'sal'], minutos: 15, mientras: 'Si se secan, échales un poco de agua caliente.', color: '#97683a' },
      { texto: 'Echa el hogao con el aceite y revuelve.', echa: ['hogao', 'aceite'], minutos: 8, mientras: 'Aplasta unas cuantas para que espesen.', color: '#8d5d2c' },
    ],
  },
  {
    id: 'espaguetis', nombre: 'Espaguetis con carne', corto: 'los espaguetis', grupo: 'secos', comida: 'cena', minutos: 30,
    nutre: [160, 8, 20, 5], plato: 350, queda: 345, dibujo: 'espaguetis', color: '#c93f2b', asoma: ['pasta', 'tomate', 'queso', 'carne', 'pasta', 'tomate'],
    lleva: { pasta: 87, molida: 70, salsap: 90, parmesano: 5, aceite: 4, sal: 4, agua: 480 },
    pasos: [
      { texto: 'Pon a hervir el agua con la sal. Cuando hierva, echa los espaguetis.', echa: ['agua', 'sal', 'pasta'], minutos: 10, mientras: 'Prueba uno antes de apagar.', color: '#e6edd8' },
      { texto: 'Cuélalos y déjalos aparte. En la misma olla, dora la carne con el aceite.', echa: ['aceite', 'molida'], minutos: 8, mientras: 'Sepárala con la cuchara para que quede suelta.', color: '#a9573f', saca: ['agua', 'sal', 'pasta'] },
      { texto: 'Echa la salsa y baja el fuego.', echa: ['salsap'], minutos: 5, mientras: 'Tápala un poco, que salpica.', color: '#c93f2b' },
      { texto: 'Vuelve a echar los espaguetis, revuelve y sirve con el queso.', muestra: ['parmesano'], color: '#c93f2b', sinFuego: true, vuelve: ['pasta'] },
    ],
  },
  {
    id: 'arrozpollo', nombre: 'Arroz con pollo', corto: 'el arroz con pollo', grupo: 'secos', comida: 'almuerzo', minutos: 50,
    nutre: [141, 7, 20, 3.4], plato: 350, queda: 475, dibujo: 'arrozpollo', color: '#f3b845', asoma: ['arroz', 'arveja', 'pechuga', 'pimenton', 'arroz', 'zanahoria'],
    lleva: { arroz: 100, pechuga: 110, zanahoria: 30, arveja: 25, habichuela: 20, pimenton: 20, cebolla: 20, salsat: 15, aceite: 12, sal: 3, agua: 190 },
    pasos: [
      { texto: 'Sofríe la cebolla, el pimentón y el pollo en cuadros.', echa: ['aceite', 'cebolla', 'pimenton', 'pechuga'], minutos: 10, mientras: 'Hasta que el pollo ya no se vea crudo.', color: '#e9c27a' },
      { texto: 'Echa el arroz y la salsa de tomate. Revuelve hasta que coja color.', echa: ['arroz', 'salsat'], color: '#ef9b52' },
      { texto: 'Echa el agua, la zanahoria y la sal. Cuando hierva, baja el fuego y tapa.', echa: ['agua', 'zanahoria', 'sal'], minutos: 20, mientras: 'No lo revuelvas más.', color: '#f0a94f', tapada: true },
      { texto: 'Pon encima la arveja y la habichuela, y vuelve a tapar.', echa: ['arveja', 'habichuela'], minutos: 8, mientras: 'Con el vapor se cocinan.', color: '#f3b845', tapada: true },
    ],
  },
  {
    id: 'sancocho', nombre: 'Sancocho de pollo', corto: 'el sancocho', grupo: 'sopas', comida: 'almuerzo', minutos: 70,
    nutre: [103, 4.5, 13.6, 3.5], plato: 500, queda: 570, dibujo: 'sancocho', color: '#dcc561', asoma: ['mazorca', 'yuca', 'platano', 'muslo', 'papa', 'mazorca'],
    lleva: { pollo: 110, papa: 80, yuca: 80, platano: 60, mazorca: 50, hogao: 20, cilantro: 3, sal: 3, agua: 220 },
    pasos: [
      { texto: 'Pon el pollo, el plátano en trozos, el agua y la sal.', echa: ['agua', 'pollo', 'platano', 'sal'], minutos: 30, mientras: 'Parte el plátano con la mano: el caldo queda más espeso.', color: '#e9dfae', tapada: true },
      { texto: 'Echa la mazorca, la yuca y la papa.', echa: ['mazorca', 'yuca', 'papa'], minutos: 30, mientras: 'Está cuando la yuca se abra.', color: '#e2d07c', tapada: true },
      { texto: 'Echa el hogao y el cilantro, y apaga.', echa: ['hogao', 'cilantro'], color: '#dcc561', sinFuego: true },
    ],
  },
  {
    id: 'ahuyama', nombre: 'Crema de ahuyama', corto: 'la crema', grupo: 'sopas', comida: 'cena', minutos: 35,
    nutre: [57, 1.5, 7.6, 2.7], plato: 300, queda: 370, dibujo: 'ahuyama', color: '#f29a35', asoma: ['ahuyama', 'cebolla', 'papa', 'ahuyama', 'cebolla', 'papa'],
    lleva: { ahuyama: 180, papa: 40, cebolla: 15, leche: 80, crema: 15, mantequilla: 5, sal: 2, agua: 60 },
    pasos: [
      { texto: 'Cocina la ahuyama, la papa y la cebolla con el agua.', echa: ['agua', 'ahuyama', 'papa', 'cebolla'], minutos: 20, mientras: 'Hasta que se deshagan con el tenedor.', color: '#f3c27c', tapada: true },
      { texto: 'Apaga. Cuando esté tibio, licúalo.', color: '#f2a548', sinFuego: true, saca: ['agua', 'ahuyama', 'papa', 'cebolla'] },
      { texto: 'De vuelta a la olla, echa la leche, la mantequilla y la sal.', echa: ['leche', 'mantequilla', 'sal'], minutos: 5, mientras: 'Caliéntala sin que hierva.', color: '#f29a35' },
      { texto: 'Sirve con un chorrito de crema de leche.', muestra: ['crema'], color: '#f29a35', sinFuego: true },
    ],
  },
  {
    id: 'mojarra', nombre: 'Mojarra frita', corto: 'la mojarra', grupo: 'secos', comida: 'almuerzo', minutos: 25, sarten: true,
    nutre: [205, 24.5, 3.2, 10.5], plato: 150, queda: 142, dibujo: 'mojarra', color: '#d99a48', asoma: ['pescado', 'pescado', 'pescado', 'pescado'],
    lleva: { tilapia: 170, harina: 6, aceite: 12, sal: 2 },
    pasos: [
      { texto: 'Seca la mojarra y hazle unos cortes a los lados. Ponle la sal y pásala por la harina.', muestra: ['tilapia', 'sal', 'harina'], sinFuego: true },
      { texto: 'Calienta bien el aceite y pon la mojarra.', echa: ['aceite', 'tilapia'], minutos: 7, mientras: 'No la muevas, para que no se pegue. Cuidado, que salpica.', color: '#f1d36a' },
      { texto: 'Voltéala con cuidado.', minutos: 6, mientras: 'Está cuando quede dorada y tostada.', color: '#eac45a' },
      { texto: 'Escúrrela en papel y sirve.', color: '#eac45a', sinFuego: true },
    ],
  },
  {
    id: 'pericos', nombre: 'Huevos pericos', corto: 'los pericos', grupo: 'desayunos', comida: 'desayuno', minutos: 10, sarten: true,
    nutre: [159, 10.1, 2.3, 12], plato: 130, queda: 130, dibujo: 'pericos', color: '#ffd65a', asoma: ['huevo', 'tomate', 'cebollal', 'huevo', 'tomate', 'cebollal'],
    lleva: { huevo: 100, tomate: 30, cebollal: 15, aceite: 6, sal: 1 },
    pasos: [
      { texto: 'Sofríe la cebolla y el tomate picados.', echa: ['aceite', 'cebollal', 'tomate'], minutos: 4, mientras: 'Mientras tanto, bate los huevos con la sal.', color: '#e99a58' },
      { texto: 'Echa los huevos batidos y revuelve despacio.', echa: ['huevo', 'sal'], minutos: 3, mientras: 'Apaga cuando todavía se vean jugosos.', color: '#ffd65a' },
    ],
  },
  {
    id: 'changua', nombre: 'Changua', corto: 'la changua', grupo: 'desayunos', comida: 'desayuno', minutos: 12,
    nutre: [58, 3.5, 4.4, 2.9], plato: 400, queda: 395, dibujo: 'changua', color: '#f8f4e4', asoma: ['leche', 'huevo', 'cebollal', 'calado', 'huevo', 'cilantro'],
    lleva: { leche: 180, agua: 150, huevo: 50, cebollal: 15, cilantro: 3, calado: 10, sal: 2 },
    pasos: [
      { texto: 'Pon a hervir la leche con el agua y la sal.', echa: ['leche', 'agua', 'sal'], minutos: 5, mientras: 'No la dejes sola, que se riega.', color: '#f8f4e4' },
      { texto: 'Baja el fuego y casca los huevos adentro, uno por uno, sin revolver.', echa: ['huevo'], minutos: 4, mientras: 'La yema queda blandita.', color: '#f8f4e4' },
      { texto: 'Sirve sobre el calado, con la cebolla y el cilantro picados.', muestra: ['calado', 'cebollal', 'cilantro'], color: '#f8f4e4', sinFuego: true },
    ],
  },
];

export const RECETAS: readonly Receta[] = ESCRITAS.map(deLaApp);

export type Recetario = ReadonlyMap<string, Receta>;
/** Todas, por id: primero las propias. */
export const recetario = (c: Pick<DatosCocina, 'recetas'>): Recetario => new Map([...c.recetas.map(deMia), ...RECETAS].map((r) => [r.id, r]));
