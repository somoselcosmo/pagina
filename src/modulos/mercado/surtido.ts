import { raiz } from '../../base/raiz';
import type { Pasillo, Unidad } from './tipos';

/*
 * Lo que más se compra en una casa en Colombia, con su pasillo y cómo se pide. La lista es propia y va sin marcas ni
 * precios: los precios los pone cada quien. Lo que no esté aquí también se puede agregar.
 *
 * De cada pasillo, lo primero es lo que se muestra al abrirlo. «Tomate:lb» es que casi siempre va por libras.
 */
const SURTIDO: Record<Pasillo, string> = {
  verduras: `Tomate:lb, Cebolla cabezona:lb, Cebolla larga:atado, Papa:lb, Papa criolla:lb, Plátano maduro, Plátano verde, Yuca:lb, Zanahoria:lb, Aguacate, Limón:lb, Banano:lb,
    Lechuga, Cilantro:atado, Ajo, Pimentón, Pepino, Habichuela:lb, Arveja:lb, Mazorca, Ahuyama:lb, Brócoli, Mango, Papaya, Piña, Naranja:lb, Mandarina:lb, Guayaba:lb, Mora:lb, Fresas:lb, Manzana, Uvas:lb,
    Granadilla, Maracuyá:lb, Lulo:lb, Tomate de árbol:lb, Curuba:lb, Melón, Patilla, Pera, Durazno, Ciruela, Kiwi, Coco, Uchuvas, Guanábana:lb, Zapote, Perejil:atado, Cebolla roja:lb, Apio, Repollo, Espinaca, Acelga,
    Coliflor, Remolacha:lb, Rábano, Calabacín, Berenjena, Champiñones, Arracacha:lb, Ñame:lb, Jengibre, Ají, Hierbabuena:atado, Guascas:atado, Laurel, Tomillo, Frutas, Verduras`,
  carnes: `Pechuga de pollo:lb, Carne molida:lb, Carne para asar:lb, Carne para sudar:lb, Muslos de pollo:lb, Pollo entero, Lomo de cerdo:lb, Costilla de cerdo:lb, Chorizo, Salchichas:paquete, Jamón:paquete, Tilapia:lb,
    Alas de pollo:lb, Sobrebarriga:lb, Costilla de res:lb, Chuleta de cerdo:lb, Tocino:lb, Chicharrón:lb, Morcilla, Salchichón, Mortadela:paquete, Mojarra, Trucha, Salmón:lb, Bagre:lb, Camarones:lb, Pescado:lb, Hígado:lb,
    Mondongo:lb, Hueso para sopa:lb, Menudencias:lb, Hamburguesas:paquete, Nuggets:paquete, Pollo:lb, Carne:lb, Cerdo:lb`,
  lacteos: `Leche:bolsa, Huevos:cubeta, Queso campesino:lb, Quesito, Queso doble crema:lb, Yogur, Mantequilla:barra, Crema de leche, Kumis, Arequipe, Queso costeño:lb, Suero costeño,
    Leche deslactosada:bolsa, Leche en polvo:bolsa, Leche condensada, Queso mozzarella:lb, Queso parmesano, Queso crema, Queso:lb, Cuajada, Margarina, Yogur griego, Helado, Avena líquida`,
  despensa: `Arroz:lb, Fríjoles:lb, Lentejas:lb, Pasta:paquete, Aceite:botella, Azúcar:lb, Panela, Sal, Café, Chocolate de mesa, Harina de maíz, Atún:lata, Garbanzos:lb, Avena en hojuelas, Harina de trigo:lb,
    Salsa de tomate, Mayonesa, Mostaza, Vinagre, Caldo de gallina, Comino, Pimienta, Color, Canela, Orégano, Galletas de soda, Galletas:paquete, Cereal, Granola, Maní, Almendras, Nueces, Uvas pasas, Arroz integral:lb,
    Aceite de oliva, Aceitunas, Sardinas:lata, Maíz pira:lb, Maíz trillado:lb, Cuchuco:lb, Arveja seca:lb, Fécula de maíz, Polvo para hornear, Levadura, Esencia de vainilla, Mermelada, Miel, Mantequilla de maní, Bocadillo,
    Gelatina, Papas fritas:paquete, Dulces, Chocolatinas, Crispetas, Salsa de soya, Salsa de ajo, Quinua, Chía, Linaza, Sopa, Espaguetis:paquete, Maíz tierno:lata, Condimentos`,
  panaderia: `Pan tajado, Arepas:paquete, Pan, Tostadas:paquete, Arepas de chócolo:paquete, Pandebono, Almojábanas, Pandequeso, Buñuelos, Pan integral, Tortillas:paquete, Ponqué,
    Pan aliñado, Pan de hamburguesa:paquete, Pan de perro:paquete, Mogollas, Roscón, Torta, Croissants, Empanadas, Hojaldres`,
  bebidas: `Agua, Gaseosa, Jugo, Cerveza, Aromáticas:caja, Té:caja, Malta, Agua con gas, Vino:botella, Bebida de almendras, Bebida hidratante, Refrescos en polvo, Aguardiente:botella, Ron:botella, Agua de coco`,
  aseo: `Papel higiénico:paquete, Jabón de loza, Detergente, Blanqueador, Suavizante, Limpiapisos, Jabón de baño, Champú, Crema dental, Bolsas de basura:paquete, Servilletas:paquete, Toallas de cocina:rollo,
    Esponjas, Jabón de manos, Acondicionador, Desodorante, Cepillo de dientes, Seda dental, Toallas higiénicas:paquete, Protectores diarios:paquete, Pañales:paquete, Pañitos húmedos:paquete, Cuchillas de afeitar, Crema de manos, Protector solar,
    Papel aluminio:rollo, Papel film:rollo, Escoba, Trapero, Recogedor, Guantes, Desengrasante, Limpiavidrios, Ambientador, Insecticida, Fósforos, Velas, Pilas, Bombillo, Alcohol, Algodón, Curas, Jabón de ropa:barra, Jabón, Limpiones`,
  otros: 'Comida para el perro, Comida para el gato, Arena para el gato, Hielo:bolsa, Carbón:bolsa, Platos desechables:paquete, Vasos desechables:paquete, Flores, Cuadernos, Regalo',
};

export interface DelSurtido {
  nombre: string;
  pasillo: Pasillo;
  unidad: Unidad;
}

export const TODO: readonly DelSurtido[] = (Object.entries(SURTIDO) as [Pasillo, string][]).flatMap(([pasillo, l]) =>
  l.split(',').map((x) => {
    const [nombre, unidad = ''] = x.trim().split(':');
    return { nombre, pasillo, unidad: unidad as Unidad };
  }),
);
const POR_RAIZ = new Map(TODO.map((x) => [raiz(x.nombre), x]));

/** Otras palabras con que se piden las cosas, y lo que son. Los nombres de marca solo sirven para saber el pasillo. */
export const ES_LO_MISMO: Record<string, string> = {
  frijol: 'Fríjoles', frisol: 'Fríjoles', sandía: 'Patilla', cebolla: 'Cebolla cabezona', plátano: 'Plátano maduro', fideos: 'Pasta', macarrones: 'Pasta', chocolate: 'Chocolate de mesa',
  maicena: 'Fécula de maíz', maizena: 'Fécula de maíz', shampoo: 'Champú', límpido: 'Blanqueador', cloro: 'Blanqueador', axion: 'Jabón de loza', lavaplatos: 'Jabón de loza', 'crema de dientes': 'Crema dental',
  colgate: 'Crema dental', fab: 'Detergente', ariel: 'Detergente', bombril: 'Esponjas', fabuloso: 'Limpiapisos', trapeador: 'Trapero', papel: 'Papel higiénico', kleenex: 'Servilletas', toallas: 'Toallas higiénicas',
  yogurt: 'Yogur', concentrado: 'Comida para el perro', cuido: 'Comida para el perro', refresco: 'Gaseosa', 'coca cola': 'Gaseosa', 'pony malta': 'Malta', pechuga: 'Pechuga de pollo', muslos: 'Muslos de pollo',
  alas: 'Alas de pollo', chócolo: 'Mazorca', choclo: 'Mazorca', culantro: 'Cilantro', palta: 'Aguacate', avena: 'Avena en hojuelas', harina: 'Harina de maíz', salsa: 'Salsa de tomate', caldo: 'Caldo de gallina',
  maíz: 'Maíz trillado', costilla: 'Costilla de res', chuleta: 'Chuleta de cerdo', lomo: 'Lomo de cerdo', papitas: 'Papas fritas', cepillo: 'Cepillo de dientes', cuchillas: 'Cuchillas de afeitar',
  desinfectante: 'Limpiapisos', lavaloza: 'Jabón de loza', esponjilla: 'Esponjas', arena: 'Arena para el gato', pepsi: 'Gaseosa', sprite: 'Gaseosa', '7 up': 'Gaseosa',
};
for (const [palabra, es] of Object.entries(ES_LO_MISMO)) if (!POR_RAIZ.has(raiz(palabra))) POR_RAIZ.set(raiz(palabra), POR_RAIZ.get(raiz(es))!);

/** Es una de las cosas de siempre, escrita igual (o en plural, o sin tilde) o con otra palabra. */
export const esDelSurtido = (texto: string): DelSurtido | undefined => POR_RAIZ.get(raiz(texto));

/** Qué es algo que se escribió: igual, o por sus primeras palabras («Arroz con coco» va con el arroz), o de qué es. */
export function buscarEnSurtido(texto: string): DelSurtido | undefined {
  const partes = raiz(texto).split(' ');
  // Primero lo más parecido: «queso campesino bajo en sal» es queso campesino, y no solo queso.
  for (let n = partes.length; n > 0; n--) {
    const es = POR_RAIZ.get(partes.slice(0, n).join(' '));
    if (es) return es;
  }
  // «Racimo de uvas» va con las uvas, pero no se pide por libras.
  const deQue = buscarDeQue(texto);
  return deQue && { ...deQue, unidad: '' };
}
const buscarDeQue = (texto: string) => {
  const [, tras] = texto.match(/^.+?\sde\s+(.+)$/i) ?? [];
  return tras ? buscarEnSurtido(tras) : undefined;
};
