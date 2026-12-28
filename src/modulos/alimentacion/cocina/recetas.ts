import { ANTES, NOMBRES, type IdReceta } from './nombres';
import { deLaApp, deMia, type Escrita, type Receta } from './receta';
import type { DatosCocina } from './tipos';

/*
 * Las recetas de la app. Lo que llevan y sus calorías salen de alimentos/recetas.txt, con los datos del USDA; al ajiaco
 * se le sumaron las guascas, al bistec algo de aceite y de sal, y a las pastas, a la carne
 * desmechada y a la sobrebarriga, el agua y la sal para cocinarlas. Las carnes que allá van cocidas, aquí van crudas. Los pasos están escritos para la app.
 *
 * `lleva` son los gramos de una tanda y `queda`, lo que sale de ella. `plato`, lo que se sirve uno. Los nombres están en nombres.ts.
 */
type SinNombre = Omit<Escrita, 'id' | 'nombre' | 'antes'> & { id: IdReceta };
const ESCRITAS: readonly SinNombre[] = [
  {
    id: 'ajiaco', corto: 'el ajiaco', grupo: 'sopas', comida: 'almuerzo', minutos: 60,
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
    id: 'frijoles', corto: 'los fríjoles', grupo: 'granos', comida: 'almuerzo', minutos: 80,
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
    id: 'calentado', corto: 'el calentado', grupo: 'desayunos', comida: 'desayuno', minutos: 15, sarten: true,
    nutre: [142, 4.2, 23.4, 3.5], plato: 300, queda: 300, dibujo: 'calentado', color: '#b98a5c', asoma: ['arroz', 'frijolh', 'hogao', 'arroz', 'frijolh', 'hogao'],
    lleva: { frijolh: 150, arrozh: 140, hogao: 15 },
    pasos: [
      { texto: 'Calienta el hogao en el sartén.', echa: ['hogao'], minutos: 2, mientras: 'A fuego medio.', color: '#e06b3c' },
      { texto: 'Echa los fríjoles y el arroz de ayer, y revuelve.', echa: ['frijolh', 'arrozh'], minutos: 8, mientras: 'Aplástalo un poco con la cuchara.', color: '#a9764c' },
      { texto: 'No lo muevas más, para que se tueste por debajo.', minutos: 3, mientras: 'Con huevo y arepa queda completo.', color: '#a9764c' },
    ],
  },
  {
    id: 'sudado', corto: 'el sudado', grupo: 'secos', comida: 'almuerzo', minutos: 50,
    nutre: [148, 7.2, 12.4, 7.7], plato: 400, queda: 400, dibujo: 'sudado', color: '#d9722f', asoma: ['muslo', 'papa', 'yuca', 'muslo', 'papa', 'yuca'],
    lleva: { contra: 150, papa: 110, yuca: 70, hogao: 50, sal: 3, agua: 90 },
    pasos: [
      { texto: 'Pon el pollo con el hogao y la sal, y voltéalo hasta que coja color.', echa: ['hogao', 'contra', 'sal'], minutos: 8, mientras: 'Mientras tanto, pela las papas y la yuca.', color: '#d9722f' },
      { texto: 'Echa las papas, la yuca y el agua. Tapa.', echa: ['papa', 'yuca', 'agua'], minutos: 35, mientras: 'A fuego bajo, sin destapar a cada rato.', color: '#dd8a48', tapada: true },
      { texto: 'Destapa y deja que la salsa espese.', minutos: 5, mientras: 'Prueba cómo está de sal.', color: '#d9722f' },
    ],
  },
  {
    id: 'lentejas', corto: 'las lentejas', grupo: 'granos', comida: 'almuerzo', minutos: 50,
    nutre: [114, 5.9, 17.6, 2.6], plato: 300, queda: 450, dibujo: 'lentejas', color: '#8d5d2c', asoma: ['papa', 'lenteja', 'zanahoria', 'papa', 'lenteja', 'zanahoria'],
    lleva: { lenteja: 100, papa: 60, zanahoria: 30, hogao: 40, aceite: 6, sal: 4, agua: 330 },
    pasos: [
      { texto: 'Lava las lentejas y ponlas a cocinar con el agua.', echa: ['lenteja', 'agua'], minutos: 25, mientras: 'No hay que remojarlas antes.', color: '#a5794a', tapada: true },
      { texto: 'Echa la papa en cuadros, la zanahoria y la sal.', echa: ['papa', 'zanahoria', 'sal'], minutos: 15, mientras: 'Si se secan, échales un poco de agua caliente.', color: '#97683a' },
      { texto: 'Echa el hogao con el aceite y revuelve.', echa: ['hogao', 'aceite'], minutos: 8, mientras: 'Aplasta unas cuantas para que espesen.', color: '#8d5d2c' },
    ],
  },
  {
    id: 'espaguetis', corto: 'los espaguetis', grupo: 'secos', comida: 'cena', minutos: 30,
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
    id: 'arrozpollo', corto: 'el arroz con pollo', grupo: 'secos', comida: 'almuerzo', minutos: 50,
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
    id: 'sancocho', corto: 'el sancocho', grupo: 'sopas', comida: 'almuerzo', minutos: 70,
    nutre: [103, 4.5, 13.6, 3.5], plato: 500, queda: 570, dibujo: 'sancocho', color: '#dcc561', asoma: ['mazorca', 'yuca', 'platano', 'muslo', 'papa', 'mazorca'],
    lleva: { pollo: 110, papa: 80, yuca: 80, platano: 60, mazorca: 50, hogao: 20, cilantro: 3, sal: 3, agua: 220 },
    pasos: [
      { texto: 'Pon el pollo, el plátano en trozos, el agua y la sal.', echa: ['agua', 'pollo', 'platano', 'sal'], minutos: 30, mientras: 'Parte el plátano con la mano: el caldo queda más espeso.', color: '#e9dfae', tapada: true },
      { texto: 'Echa la mazorca, la yuca y la papa.', echa: ['mazorca', 'yuca', 'papa'], minutos: 30, mientras: 'Está cuando la yuca se abra.', color: '#e2d07c', tapada: true },
      { texto: 'Echa el hogao y el cilantro, y apaga.', echa: ['hogao', 'cilantro'], color: '#dcc561', sinFuego: true },
    ],
  },
  {
    id: 'ahuyama', corto: 'la crema', grupo: 'sopas', comida: 'cena', minutos: 35,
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
    id: 'mojarra', corto: 'la mojarra', grupo: 'secos', comida: 'almuerzo', minutos: 25, sarten: true,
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
    id: 'pericos', corto: 'los pericos', grupo: 'desayunos', comida: 'desayuno', minutos: 10, sarten: true,
    nutre: [159, 10.1, 2.3, 12], plato: 130, queda: 130, dibujo: 'pericos', color: '#ffd65a', asoma: ['huevo', 'tomate', 'cebollal', 'huevo', 'tomate', 'cebollal'],
    lleva: { huevo: 100, tomate: 30, cebollal: 15, aceite: 6, sal: 1 },
    pasos: [
      { texto: 'Sofríe la cebolla y el tomate picados.', echa: ['aceite', 'cebollal', 'tomate'], minutos: 4, mientras: 'Mientras tanto, bate los huevos con la sal.', color: '#e99a58' },
      { texto: 'Echa los huevos batidos y revuelve despacio.', echa: ['huevo', 'sal'], minutos: 3, mientras: 'Apaga cuando todavía se vean jugosos.', color: '#ffd65a' },
    ],
  },
  {
    id: 'changua', corto: 'la changua', grupo: 'desayunos', comida: 'desayuno', minutos: 12,
    nutre: [58, 3.5, 4.4, 2.9], plato: 400, queda: 395, dibujo: 'changua', color: '#f8f4e4', asoma: ['leche', 'huevo', 'cebollal', 'calado', 'huevo', 'cilantro'],
    lleva: { leche: 180, agua: 150, huevo: 50, cebollal: 15, cilantro: 3, calado: 10, sal: 2 },
    pasos: [
      { texto: 'Pon a hervir la leche con el agua y la sal.', echa: ['leche', 'agua', 'sal'], minutos: 5, mientras: 'No la dejes sola, que se riega.', color: '#f8f4e4' },
      { texto: 'Baja el fuego y casca los huevos adentro, uno por uno, sin revolver.', echa: ['huevo'], minutos: 4, mientras: 'La yema queda blandita.', color: '#f8f4e4' },
      { texto: 'Sirve sobre el calado, con la cebolla y el cilantro picados.', muestra: ['calado', 'cebollal', 'cilantro'], color: '#f8f4e4', sinFuego: true },
    ],
  },
  {
    id: 'sudada', corto: 'la carne sudada', grupo: 'secos', comida: 'almuerzo', minutos: 90,
    nutre: [122, 8.2, 13.4, 4.1], plato: 350, queda: 365, dibujo: 'sudada', color: '#c4652c', asoma: ['res', 'papa', 'yuca', 'res', 'papa', 'yuca'],
    lleva: { sudar: 120, papa: 110, yuca: 70, hogao: 45, aceite: 4, sal: 3, agua: 80 },
    pasos: [
      { texto: 'Dora la carne en trozos con el aceite y la sal.', echa: ['aceite', 'sudar', 'sal'], minutos: 8, mientras: 'Que coja color por todos los lados.', color: '#a8603c' },
      { texto: 'Echa el hogao y el agua. Tapa y baja el fuego.', echa: ['hogao', 'agua'], minutos: 45, mientras: 'Si se está secando, échale otro poco de agua.', color: '#cf7a3c', tapada: true },
      { texto: 'Echa la papa y la yuca en trozos, y vuelve a tapar.', echa: ['papa', 'yuca'], minutos: 30, mientras: 'Está cuando la carne se parta con la cuchara.', color: '#c4652c', tapada: true },
    ],
  },
  {
    id: 'bistec', corto: 'el bistec', grupo: 'secos', comida: 'almuerzo', minutos: 25, sarten: true,
    nutre: [185, 19.4, 2.9, 10.3], plato: 200, queda: 205, dibujo: 'bistec', color: '#cc5c33', asoma: ['res', 'cebolla', 'tomate', 'res', 'cebolla', 'tomate'],
    lleva: { asar: 172, cebolla: 20, hogao: 60, aceite: 3, sal: 1, agua: 30 },
    pasos: [
      { texto: 'Calienta bien el aceite. Ponle la sal a la carne y séllala por los dos lados.', echa: ['aceite', 'asar', 'sal'], minutos: 6, mientras: 'Tres minutos por cada lado. No llenes mucho el sartén.', color: '#b0714a' },
      { texto: 'Saca la carne y sofríe la cebolla en rodajas.', echa: ['cebolla'], minutos: 4, mientras: 'Hasta que se ablande.', color: '#d8a06a', saca: ['asar'] },
      { texto: 'Echa el hogao y el agua, y vuelve a poner la carne.', echa: ['hogao', 'agua'], minutos: 8, mientras: 'A fuego bajo, bañándola con la salsa.', color: '#cc5c33', vuelve: ['asar'] },
    ],
  },
  {
    id: 'albondigas', corto: 'las albóndigas', grupo: 'secos', comida: 'almuerzo', minutos: 40, sarten: true,
    nutre: [184, 14.4, 8, 10], plato: 180, queda: 165, dibujo: 'albondigas', color: '#c93f2b', asoma: ['carne', 'tomate', 'huevo', 'carne', 'tomate', 'miga'],
    lleva: { molida: 100, miga: 12, huevo: 10, salsap: 60, aceite: 4, sal: 1 },
    pasos: [
      { texto: 'Mezcla la carne con la miga, el huevo y la sal. Arma bolitas del tamaño de un limón.', muestra: ['molida', 'miga', 'huevo', 'sal'], sinFuego: true },
      { texto: 'Dóralas en el aceite, dándoles la vuelta.', echa: ['aceite', 'molida'], minutos: 8, mientras: 'Con cuidado, para que no se rompan.', color: '#a9673f' },
      { texto: 'Echa la salsa, tapa y baja el fuego.', echa: ['salsap'], minutos: 15, mientras: 'Están cuando al partir una ya no se vea cruda.', color: '#c93f2b', tapada: true },
    ],
  },
  {
    id: 'chuleta', corto: 'la chuleta', grupo: 'secos', comida: 'almuerzo', minutos: 25, sarten: true,
    nutre: [284, 20.5, 12.5, 16.3], plato: 180, queda: 165, dibujo: 'chuleta', color: '#e0a64e', asoma: ['lomo', 'huevo', 'miga', 'lomo', 'huevo', 'miga'],
    lleva: { lomo: 130, harina: 8, huevo: 18, miga: 20, aceite: 15, sal: 1 },
    pasos: [
      { texto: 'Abre el lomo en filetes bien delgados y ponles la sal.', muestra: ['lomo', 'sal'], sinFuego: true },
      { texto: 'Pásalos por la harina, después por el huevo batido y al final por la miga.', muestra: ['harina', 'huevo', 'miga'], sinFuego: true },
      { texto: 'Calienta el aceite y pon los filetes.', echa: ['aceite', 'lomo'], minutos: 5, mientras: 'A fuego medio, para que no se quemen por fuera.', color: '#f1d36a' },
      { texto: 'Voltéalos con cuidado.', minutos: 5, mientras: 'Están cuando queden dorados y por dentro ya no se vean crudos.', color: '#eac45a' },
      { texto: 'Escúrrelos en papel y sirve con limón.', color: '#eac45a', sinFuego: true },
    ],
  },
  {
    id: 'pastapollo', corto: 'la pasta con pollo', grupo: 'secos', comida: 'cena', minutos: 35,
    nutre: [178, 9.9, 18.6, 6.9], plato: 350, queda: 340, dibujo: 'pastapollo', color: '#f3e3b8', asoma: ['pasta', 'pechuga', 'queso', 'pasta', 'pechuga', 'crema'],
    lleva: { pasta: 83, pechuga: 80, crema: 50, leche: 30, mantequilla: 8, parmesano: 10, sal: 4, agua: 460 },
    pasos: [
      { texto: 'Pon a hervir el agua con la sal. Cuando hierva, echa la pasta.', echa: ['agua', 'sal', 'pasta'], minutos: 10, mientras: 'Mientras tanto, corta el pollo en tiras.', color: '#e6edd8' },
      { texto: 'Cuélala y déjala aparte. En la misma olla, dora el pollo con la mantequilla.', echa: ['mantequilla', 'pechuga'], minutos: 9, mientras: 'Hasta que el pollo ya no se vea crudo por dentro.', color: '#ecc98a', saca: ['agua', 'sal', 'pasta'] },
      { texto: 'Baja el fuego y echa la crema y la leche.', echa: ['crema', 'leche'], minutos: 4, mientras: 'Sin que hierva.', color: '#f3e3b8' },
      { texto: 'Vuelve a echar la pasta, revuelve y sirve con el queso.', muestra: ['parmesano'], color: '#f3e3b8', sinFuego: true, vuelve: ['pasta'] },
    ],
  },
  {
    id: 'molida', corto: 'la carne molida', grupo: 'secos', comida: 'almuerzo', minutos: 20, sarten: true,
    nutre: [231, 17.3, 1.8, 16.8], plato: 100, queda: 110, dibujo: 'molida', color: '#a5522f', asoma: ['carne', 'tomate', 'cebollal', 'carne', 'tomate', 'cebollal'],
    lleva: { molida: 100, hogao: 30, sal: 1 },
    pasos: [
      { texto: 'Pon la carne en el sartén caliente, sin aceite, y sepárala con la cuchara.', echa: ['molida'], minutos: 8, mientras: 'Suelta su propia grasa. Espera a que ya no se vea roja.', color: '#a9673f' },
      { texto: 'Echa el hogao y la sal, y revuelve.', echa: ['hogao', 'sal'], minutos: 6, mientras: 'A fuego bajo, hasta que se seque un poco.', color: '#a5522f' },
    ],
  },
  {
    id: 'arvejas', corto: 'las arvejas', grupo: 'granos', comida: 'almuerzo', minutos: 60,
    nutre: [115, 5.6, 16.6, 3.3], plato: 300, queda: 440, dibujo: 'arvejas', color: '#9dab4a', asoma: ['arveja', 'papa', 'zanahoria', 'arveja', 'papa', 'zanahoria'],
    lleva: { arvejaseca: 100, papa: 40, zanahoria: 20, hogao: 40, aceite: 6, sal: 4, agua: 330 },
    pasos: [
      { texto: 'Bota el agua del remojo. Pon las arvejas con agua nueva, en olla a presión.', echa: ['arvejaseca', 'agua'], minutos: 25, cuando: 'cuando empiece a pitar', mientras: 'Deja salir todo el aire antes de abrir.', color: '#b3bd66', tapada: true },
      { texto: 'Destapa y echa la papa en cuadros, la zanahoria y la sal.', echa: ['papa', 'zanahoria', 'sal'], minutos: 20, mientras: 'Si se secan, échales un poco de agua caliente.', color: '#a8b356' },
      { texto: 'Echa el hogao con el aceite y revuelve.', echa: ['hogao', 'aceite'], minutos: 8, mientras: 'Prueba cómo está de sal.', color: '#9dab4a' },
    ],
  },
  {
    id: 'sopaarroz', corto: 'la sopa de arroz', grupo: 'sopas', comida: 'cena', minutos: 45,
    nutre: [51, 2.7, 8.1, 0.8], plato: 350, queda: 370, dibujo: 'sopaarroz', color: '#ecd9a0', asoma: ['arroz', 'pechuga', 'zanahoria', 'arveja', 'papa', 'arroz'],
    lleva: { arroz: 20, pechuga: 30, papa: 50, zanahoria: 20, arveja: 15, hogao: 15, sal: 2, agua: 270 },
    pasos: [
      { texto: 'Pon a cocinar el pollo con el agua y la sal.', echa: ['agua', 'pechuga', 'sal'], minutos: 15, mientras: 'Mientras tanto, pica la papa y la zanahoria en cuadritos.', color: '#f1e6bd' },
      { texto: 'Saca el pollo y desméchalo. Echa al caldo el arroz, la papa y la zanahoria.', echa: ['arroz', 'papa', 'zanahoria'], minutos: 18, mientras: 'Revuelve de vez en cuando, para que el arroz no se pegue.', color: '#eedfa9', saca: ['pechuga'] },
      { texto: 'Echa la arveja, el hogao y el pollo desmechado.', echa: ['arveja', 'hogao'], minutos: 6, mientras: 'Prueba cómo está de sal.', color: '#ecd9a0', vuelve: ['pechuga'] },
    ],
  },
  {
    id: 'sopaplatano', corto: 'la sopa de plátano', grupo: 'sopas', comida: 'almuerzo', minutos: 70,
    nutre: [58, 2.3, 10.6, 0.8], plato: 400, queda: 400, dibujo: 'sopaplatano', color: '#d8c274', asoma: ['platano', 'papa', 'res', 'platano', 'zanahoria', 'papa'],
    lleva: { platano: 80, papa: 60, sudar: 30, zanahoria: 15, hogao: 15, sal: 3, agua: 240 },
    pasos: [
      { texto: 'Pon la carne en trozos pequeños con el agua y la sal, y tapa.', echa: ['agua', 'sudar', 'sal'], minutos: 30, mientras: 'Quítale la espuma que suba.', color: '#dccfa0', tapada: true },
      { texto: 'Echa el plátano picado, la papa y la zanahoria.', echa: ['platano', 'papa', 'zanahoria'], minutos: 30, mientras: 'Pica el plátano con la mano: espesa más la sopa. Si está muy espesa, échale agua caliente.', color: '#dac888' },
      { texto: 'Echa el hogao y revuelve.', echa: ['hogao'], minutos: 5, mientras: 'Prueba cómo está de sal.', color: '#d8c274' },
    ],
  },
  {
    id: 'sancochores', corto: 'el sancocho de costilla', grupo: 'sopas', comida: 'almuerzo', minutos: 105,
    nutre: [102, 3.9, 14.1, 3.6], plato: 500, queda: 550, dibujo: 'sancochores', color: '#d6b85a', asoma: ['costilla', 'mazorca', 'yuca', 'platano', 'papa', 'costilla'],
    lleva: { costilla: 90, papa: 80, yuca: 80, platano: 60, mazorca: 50, hogao: 20, cilantro: 3, sal: 3, agua: 220 },
    pasos: [
      { texto: 'Pon la costilla con el agua y la sal, y tapa.', echa: ['agua', 'costilla', 'sal'], minutos: 45, mientras: 'Quítale la espuma que suba. Si baja mucho, échale agua caliente.', color: '#e2d3a8', tapada: true },
      { texto: 'Echa el plátano en trozos y la mazorca.', echa: ['platano', 'mazorca'], minutos: 20, mientras: 'Parte el plátano con la mano: el caldo queda más espeso.', color: '#dfca86', tapada: true },
      { texto: 'Echa la yuca y la papa.', echa: ['yuca', 'papa'], minutos: 30, mientras: 'Está cuando la yuca se abra.', color: '#dac06c', tapada: true },
      { texto: 'Echa el hogao y el cilantro, y apaga.', echa: ['hogao', 'cilantro'], color: '#d6b85a', sinFuego: true },
    ],
  },
  {
    id: 'champinones', corto: 'el pollo con champiñones', grupo: 'secos', comida: 'cena', minutos: 30, sarten: true,
    nutre: [141, 15.2, 2, 7.8], plato: 200, queda: 200, dibujo: 'champinones', color: '#ead9b4', asoma: ['pechuga', 'champinon', 'pechuga', 'champinon', 'pechuga', 'champinon'],
    lleva: { pechuga: 120, champinon: 50, crema: 40, leche: 20, mantequilla: 5, sal: 1 },
    pasos: [
      { texto: 'Ponle la sal al pollo en filetes y dóralo con la mantequilla.', echa: ['mantequilla', 'pechuga', 'sal'], minutos: 10, mientras: 'Cinco minutos por cada lado, a fuego medio.', color: '#ecc98a' },
      { texto: 'Saca el pollo y echa los champiñones en tajadas.', echa: ['champinon'], minutos: 6, mientras: 'Primero sueltan agua. Espera a que se seque.', color: '#d9bd8a', saca: ['pechuga'] },
      { texto: 'Baja el fuego, echa la crema y la leche, y vuelve a poner el pollo.', echa: ['crema', 'leche'], minutos: 6, mientras: 'Sin que hierva. El pollo no debe verse crudo por dentro.', color: '#ead9b4', vuelve: ['pechuga'] },
    ],
  },
  {
    id: 'apanada', corto: 'la pechuga apanada', grupo: 'secos', comida: 'almuerzo', minutos: 25, sarten: true,
    nutre: [249, 21.9, 11.6, 12.1], plato: 150, queda: 145, dibujo: 'apanada', color: '#e0a64e', asoma: ['pechuga', 'huevo', 'miga', 'pechuga', 'huevo', 'miga'],
    lleva: { pechuga: 120, harina: 5, huevo: 15, miga: 18, aceite: 12, sal: 1 },
    pasos: [
      { texto: 'Abre la pechuga en filetes delgados y ponles la sal.', muestra: ['pechuga', 'sal'], sinFuego: true },
      { texto: 'Pásalos por la harina, después por el huevo batido y al final por la miga.', muestra: ['harina', 'huevo', 'miga'], sinFuego: true },
      { texto: 'Calienta el aceite y pon los filetes.', echa: ['aceite', 'pechuga'], minutos: 5, mientras: 'A fuego medio, para que no se quemen por fuera.', color: '#f1d36a' },
      { texto: 'Voltéalos con cuidado.', minutos: 5, mientras: 'Están cuando queden dorados y por dentro ya no se vean crudos.', color: '#eac45a' },
      { texto: 'Escúrrelos en papel y sirve.', color: '#eac45a', sinFuego: true },
    ],
  },
  {
    id: 'atollado', corto: 'el arroz atollado', grupo: 'secos', comida: 'almuerzo', minutos: 65,
    nutre: [158, 6.1, 15.3, 7.8], plato: 400, queda: 400, dibujo: 'atollado', color: '#e8b35c', asoma: ['arroz', 'chorizo', 'papa', 'costilla', 'muslo', 'arroz'],
    lleva: { arroz: 60, costillac: 40, pollo: 40, chorizo: 30, papa: 60, hogao: 30, aceite: 5, sal: 3, agua: 190 },
    pasos: [
      { texto: 'Dora en el aceite la costilla, el pollo y el chorizo en rodajas.', echa: ['aceite', 'costillac', 'pollo', 'chorizo'], minutos: 12, mientras: 'Mientras tanto, pela y pica la papa.', color: '#c98a4c' },
      { texto: 'Echa el hogao, el agua y la sal. Tapa.', echa: ['hogao', 'agua', 'sal'], minutos: 20, mientras: 'Para que la costilla se ablande.', color: '#dda05a', tapada: true },
      { texto: 'Echa el arroz y la papa en cuadros.', echa: ['arroz', 'papa'], minutos: 25, mientras: 'Revuelve de vez en cuando. Si se seca, échale agua caliente.', color: '#e8b35c' },
      { texto: 'Apaga cuando esté blando y todavía caldoso. Sírvelo de una vez.', color: '#e8b35c', sinFuego: true },
    ],
  },
  {
    id: 'arrozatun', corto: 'el arroz con atún', grupo: 'secos', comida: 'cena', minutos: 35,
    nutre: [138, 6, 20.4, 3.4], plato: 300, queda: 283, dibujo: 'arrozatun', color: '#efd3a0', asoma: ['arroz', 'atun', 'tomate', 'arroz', 'atun', 'cebollal'],
    lleva: { arroz: 70, atun: 60, hogao: 25, aceite: 6, sal: 1.5, agua: 140 },
    pasos: [
      { texto: 'Pon a hervir el agua con el aceite y la sal, y echa el arroz.', echa: ['agua', 'aceite', 'sal', 'arroz'], minutos: 5, mientras: 'Destapado, hasta que el agua baje y se vean huequitos.', color: '#f4ecd6' },
      { texto: 'Baja el fuego y tapa.', minutos: 18, mientras: 'No lo destapes ni lo revuelvas.', color: '#f7f0dc', tapada: true },
      { texto: 'Echa el hogao y el atún escurrido, y revuelve.', echa: ['hogao', 'atun'], minutos: 3, mientras: 'Solo mientras se calienta.', color: '#efd3a0' },
    ],
  },
  {
    id: 'desmechada', corto: 'la carne desmechada', grupo: 'secos', comida: 'almuerzo', minutos: 75,
    nutre: [199, 24.5, 2, 10.7], plato: 120, queda: 135, dibujo: 'desmechada', color: '#b5562f', asoma: ['res', 'tomate', 'cebollal', 'res', 'tomate', 'cebollal'],
    lleva: { desmechar: 150, hogao: 40, aceite: 3, sal: 1, agua: 300 },
    pasos: [
      { texto: 'Pon la carne con el agua y la sal, en olla a presión.', echa: ['desmechar', 'agua', 'sal'], minutos: 45, cuando: 'cuando empiece a pitar', mientras: 'Deja salir todo el aire antes de abrir.', color: '#cdb79a', tapada: true },
      { texto: 'Saca la carne y guarda el caldo para una sopa. Cuando esté tibia, desméchala con dos tenedores.', sinFuego: true, saca: ['desmechar', 'agua', 'sal'] },
      { texto: 'Calienta el aceite y el hogao, vuelve a echar la carne y revuelve.', echa: ['aceite', 'hogao'], minutos: 8, mientras: 'Si queda seca, échale un poco del caldo.', color: '#b5562f', vuelve: ['desmechar'] },
    ],
  },
  {
    id: 'sobrebarriga', corto: 'la sobrebarriga', grupo: 'secos', comida: 'almuerzo', minutos: 90,
    nutre: [212, 18, 2.2, 14.4], plato: 180, queda: 185, dibujo: 'sobrebarriga', color: '#c65a30', asoma: ['res', 'tomate', 'cebollal', 'res', 'tomate', 'cebollal'],
    lleva: { sobrebarriga: 180, hogao: 60, sal: 1, agua: 320 },
    pasos: [
      { texto: 'Pon la sobrebarriga con el agua y la sal, en olla a presión.', echa: ['sobrebarriga', 'agua', 'sal'], minutos: 55, cuando: 'cuando empiece a pitar', mientras: 'Deja salir todo el aire antes de abrir.', color: '#cdb79a', tapada: true },
      { texto: 'Sácala, córtala en porciones y guarda el caldo.', sinFuego: true, saca: ['sobrebarriga', 'agua', 'sal'] },
      { texto: 'Pon el hogao con unas cucharadas del caldo, y vuelve a echar la carne.', echa: ['hogao'], minutos: 12, mientras: 'A fuego bajo, bañándola con la salsa.', color: '#c65a30', vuelve: ['sobrebarriga'] },
    ],
  },
  {
    id: 'viudo', corto: 'el viudo', grupo: 'sopas', comida: 'almuerzo', minutos: 60,
    nutre: [109, 7, 16.5, 1.8], plato: 450, queda: 490, dibujo: 'viudo', color: '#d9a552', asoma: ['pescado', 'yuca', 'platano', 'papa', 'pescado', 'yuca'],
    lleva: { tilapia: 150, yuca: 90, platano: 90, papa: 60, hogao: 50, sal: 3, agua: 120 },
    pasos: [
      { texto: 'Pon el plátano, la yuca y la papa en trozos con el agua y la mitad de la sal.', echa: ['agua', 'platano', 'yuca', 'papa', 'sal'], minutos: 30, mientras: 'Ponle el resto de la sal al pescado.', color: '#e3d3a0', tapada: true },
      { texto: 'Acomoda el pescado encima, báñalo con el hogao y tapa.', echa: ['tilapia', 'hogao'], minutos: 15, mientras: 'Con el vapor se cocina. No lo muevas, para que no se rompa.', color: '#d9a552', tapada: true },
      { texto: 'Está cuando el pescado se separe con el tenedor. Sirve con cuidado: tiene espinas.', color: '#d9a552', sinFuego: true },
    ],
  },
  {
    id: 'frijolesgarra', corto: 'los fríjoles con garra', grupo: 'granos', comida: 'almuerzo', minutos: 90,
    nutre: [142, 8.1, 17.6, 4.6], plato: 300, queda: 465, dibujo: 'frijolesgarra', color: '#84352a', asoma: ['frijol', 'garra', 'platano', 'frijol', 'garra', 'platano'],
    lleva: { frijol: 100, garra: 110, platano: 50, hogao: 50, aceite: 5, sal: 4, agua: 330 },
    pasos: [
      { texto: 'Bota el agua del remojo. Pon los fríjoles y la pezuña con agua nueva y el plátano picado, en olla a presión.', echa: ['frijol', 'garra', 'agua', 'platano'], minutos: 55, cuando: 'cuando empiece a pitar', mientras: 'Deja salir todo el aire antes de abrir.', color: '#93493a', tapada: true },
      { texto: 'Destapa, echa la sal y deja que espesen.', echa: ['sal'], minutos: 15, mientras: 'A fuego bajo. La garra debe quedar blandita.', color: '#84352a' },
      { texto: 'Echa el hogao con el aceite y revuelve.', echa: ['hogao', 'aceite'], minutos: 10, mientras: 'Prueba cómo está de sal.', color: '#84352a' },
    ],
  },
  {
    id: 'mondongo', corto: 'el mondongo', grupo: 'sopas', comida: 'almuerzo', minutos: 100,
    nutre: [74, 4.1, 8.2, 2.7], plato: 500, queda: 510, dibujo: 'mondongo', color: '#dfb765', asoma: ['mondongo', 'papa', 'zanahoria', 'arveja', 'yuca', 'mondongo'],
    lleva: { mondongo: 100, costillac: 30, papa: 90, yuca: 50, zanahoria: 25, arveja: 20, hogao: 25, sal: 3, agua: 230 },
    pasos: [
      { texto: 'Lava muy bien el mondongo y córtalo en cuadritos.', muestra: ['mondongo'], sinFuego: true },
      { texto: 'Ponlo con la costilla, el agua y la sal, en olla a presión.', echa: ['mondongo', 'costillac', 'agua', 'sal'], minutos: 50, cuando: 'cuando empiece a pitar', mientras: 'Deja salir todo el aire antes de abrir.', color: '#e3d3ab', tapada: true },
      { texto: 'Echa la papa, la yuca y la zanahoria en cuadros.', echa: ['papa', 'yuca', 'zanahoria'], minutos: 25, mientras: 'Si está muy espesa, échale agua caliente.', color: '#e3c684' },
      { texto: 'Echa la arveja y el hogao.', echa: ['arveja', 'hogao'], minutos: 10, mientras: 'Prueba cómo está de sal.', color: '#dfb765' },
    ],
  },
  {
    id: 'caldo', corto: 'el caldo de costilla', grupo: 'desayunos', comida: 'desayuno', minutos: 95,
    nutre: [65, 3.7, 5.8, 3.2], plato: 450, queda: 470, dibujo: 'caldo', color: '#e6d6a0', asoma: ['costilla', 'papa', 'cilantro', 'costilla', 'papa', 'cebollal'],
    lleva: { costilla: 80, papa: 150, cebollal: 10, cilantro: 3, sal: 3, agua: 270 },
    pasos: [
      { texto: 'Pon la costilla con el agua, la cebolla larga entera y la sal.', echa: ['agua', 'costilla', 'cebollal', 'sal'], minutos: 60, mientras: 'Quítale la espuma que suba. Si baja mucho, échale agua caliente.', color: '#e2d3a8', tapada: true },
      { texto: 'Echa las papas en rodajas.', echa: ['papa'], minutos: 25, mientras: 'Está cuando la papa se parta sola.', color: '#e6d6a0' },
      { texto: 'Saca la cebolla y sirve con el cilantro picado.', muestra: ['cilantro'], color: '#e6d6a0', sinFuego: true, saca: ['cebollal'] },
    ],
  },
];

export const RECETAS: readonly Receta[] = ESCRITAS.map((r) => deLaApp({ ...r, nombre: NOMBRES[r.id], antes: ANTES[r.id] }));

export type Recetario = ReadonlyMap<string, Receta>;
/** Todas, por id: primero las propias. */
export const recetario = (c: Pick<DatosCocina, 'recetas'>): Recetario => new Map([...c.recetas.map(deMia), ...RECETAS].map((r) => [r.id, r]));
