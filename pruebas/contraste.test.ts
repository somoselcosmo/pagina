import { describe, expect, it } from 'vitest';
import css from '../src/estilos/base.css?raw';
import deCosecha from '../src/estilos/cosecha.css?raw';
import delPanal from '../src/estilos/panal.css?raw';
import deTodos from '../src/estilos/colores.css?raw';
import deAvocado from '../src/modulos/alimentacion/avocado/estilos.css?raw';
import deCocina from '../src/modulos/alimentacion/cocina/cocina.css?raw';
import porFuera from '../src/modulos/alimentacion/porFuera.css?raw';
import papel from '../src/modulos/almanaque/estilos/papel.css?raw';
import sellos from '../src/modulos/sellos.css?raw';
import { MIELES } from '../src/cosecha/mieles';
import { CIELOS } from '../src/modulos/almanaque/paisajes';
import deAlmanaque from '../src/modulos/almanaque/porFuera.css?raw';
import deAnimo from '../src/modulos/animo/porFuera.css?raw';
import nevera from '../src/modulos/casa/estilos/nevera.css?raw';
import deCasa from '../src/modulos/casa/porFuera.css?raw';
import delAguacate from '../src/modulos/dibujos/aguacate.css?raw';
import deLaBolsa from '../src/modulos/dibujos/bolsa.css?raw';
import deLaCasita from '../src/modulos/dibujos/casita.css?raw';
import deLaCometa from '../src/modulos/dibujos/cometa.css?raw';
import delCorredor from '../src/modulos/dibujos/corredor.css?raw';
import delMarranito from '../src/modulos/dibujos/marranito.css?raw';
import delLibrito from '../src/modulos/dibujos/librito.css?raw';
import deLaMatera from '../src/modulos/dibujos/matera.css?raw';
import cosas from '../src/modulos/estanteria/estilos/cosas.css?raw';
import mueble from '../src/modulos/estanteria/estilos/mueble.css?raw';
import deEstanteria from '../src/modulos/estanteria/porFuera.css?raw';
import { TELA_IDS } from '../src/modulos/estanteria/tipos';
import deFinanzas from '../src/modulos/finanzas/estilos/colores.css?raw';
import deHabitos from '../src/modulos/habitos/porFuera.css?raw';
import deMercado from '../src/modulos/mercado/porFuera.css?raw';
import lineas from '../src/modulos/salud/estilos/salud.css?raw';
import deSalud from '../src/modulos/salud/porFuera.css?raw';

/*
 * Que todo se pueda leer, en claro y en oscuro: 4,5 a 1 para textos y 3 a 1 para barras y bordes (WCAG AA).
 * De Alimentación se mira lo que sale en Inicio y en su presentación, y Cocina. Lo demás, por dentro, es Avocado sin cambios.
 */

type Colores = Record<string, string>;
type Pares = [string, string][];
const leer = (bloque: string): Colores => Object.fromEntries([...bloque.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2].toLowerCase()]));
/** Los colores que hay desde un texto hasta el siguiente `}`. */
const bloque = (hoja: string, desde: string) => leer(hoja.slice(hoja.indexOf(desde), hoja.indexOf('}', hoja.indexOf(desde))));

const luz = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

function medir(donde: string, c: Colores, textos: Pares, formas: Pares) {
  describe(`contraste en ${donde}`, () => {
    it.each(textos)('%s sobre %s se lee', (a, b) => expect(contraste(c[a], c[b])).toBeGreaterThanOrEqual(4.5));
    it.each(formas)('%s sobre %s se distingue', (a, b) => expect(contraste(c[a], c[b])).toBeGreaterThanOrEqual(3));
  });
}

// ---------- Toda la app ----------

const TEXTOS: Pares = [
  ['texto', 'fondo'], ['texto', 'panel'], ['texto', 'panel-suave'], ['texto', 'principal-suave'], ['texto', 'segmento'],
  ['texto-2', 'fondo'], ['texto-2', 'panel'], ['texto-2', 'panel-suave'],
  ['sobre-principal', 'principal'], ['principal-texto', 'panel'], ['principal-texto', 'fondo'], ['principal-texto', 'principal-suave'],
  ['blanco', 'boton-peligro'], ['sobre-mango', 'mango'], ['sobre-aviso', 'aviso'], ['sobre-aviso-2', 'aviso'],
  ['bien', 'panel'], ['alerta', 'panel'], ['peligro', 'panel'], ['peligro', 'fondo'], ['peligro', 'principal-suave'],
];
const FORMAS: Pares = [['borde', 'panel'], ['principal-texto', 'panel-suave'], ['peligro', 'panel']];
const claro: Colores = { ...bloque(css, ':root {'), blanco: '#ffffff' };
const oscuro: Colores = { ...claro, ...bloque(css, ":root[data-tema='oscuro'] {") };
medir('claro', claro, TEXTOS, FORMAS);
medir('oscuro', oscuro, TEXTOS, FORMAS);

// ---------- Mi panal ----------

const FORMAS_PANAL: Pares = [['miel-orilla', 'miel'], ['lapiz-en-miel', 'miel'], ['lapiz-en-miel', 'cera'], ['borde', 'cera']];
const TEXTOS_PANAL: Pares = [['texto-2', 'cera']];
const mielClara: Colores = { ...claro, ...bloque(delPanal, ':root {') };
medir('Mi panal, claro', mielClara, TEXTOS_PANAL, FORMAS_PANAL);
medir('Mi panal, oscuro', { ...mielClara, ...oscuro, ...bloque(delPanal, ":root[data-tema='oscuro'] {") }, TEXTOS_PANAL, FORMAS_PANAL);

// ---------- La cosecha ----------

const frascoClaro: Colores = { ...claro, ...bloque(deCosecha, ':is(.repisa, .cosecha, .cs-postal) {'), blanco: '#ffffff' };
const TEXTOS_FRASCO: Pares = [['blanco', 'tapa'], ['blanco', 'tapa-2'], ['texto', 'fondo'], ['texto-2', 'fondo'], ['principal-texto', 'fondo']];
const FORMAS_FRASCO: Pares = [['vidrio', 'fondo']];
medir('la cosecha, claro', frascoClaro, TEXTOS_FRASCO, FORMAS_FRASCO);
medir('la cosecha, oscuro', { ...frascoClaro, ...oscuro, ...bloque(deCosecha, ":root[data-tema='oscuro'] :is(.repisa, .cosecha) {") }, TEXTOS_FRASCO, FORMAS_FRASCO);
it('en la cosecha, las letras se leen sobre todas las mieles, el aviso y el papel', () => {
  for (const c of [...MIELES, claro.miel ?? '#ffc23d', '#fffaf0', '#ffc23d']) expect(contraste('#3d2200', c), c).toBeGreaterThanOrEqual(4.5);
  expect(contraste('#7b6a4c', '#fffaf0')).toBeGreaterThanOrEqual(4.5);
});

// ---------- Cocina, con los colores de Avocado ----------

const TEXTOS_COCINA: Pares = [
  ['texto', 'co-peltre'], ['suave', 'co-peltre'], ['principal-texto', 'co-peltre'], ['sobre-principal', 'principal'], ['texto', 'pulpa'],
  ['co-sobre-madera', 'co-madera'], ['co-sobre-madera', 'co-madera-luz'], ['texto', 'co-baldosa'], ['suave', 'co-baldosa'], ['principal-texto', 'fondo'],
];
const FORMAS_COCINA: Pares = [
  ['co-peltre-raya', 'co-peltre'], ['co-peltre-raya', 'co-baldosa'], ['co-metal-raya', 'co-baldosa'], ['principal-texto', 'co-baldosa'],
];
const cocinaClara: Colores = { ...bloque(deAvocado, ':root {'), ...bloque(deCocina, ':root {') };
const cocinaOscura: Colores = { ...cocinaClara, ...bloque(deAvocado, ":root[data-tema='oscuro'] {"), ...bloque(deCocina, "\n:root[data-tema='oscuro'] {") };
medir('Cocina, claro', cocinaClara, TEXTOS_COCINA, FORMAS_COCINA);
medir('Cocina, oscuro', cocinaOscura, TEXTOS_COCINA, FORMAS_COCINA);
it('Cocina se ve igual si el oscuro lo pide el celular o la persona', () => {
  expect(bloque(deCocina, ":root:not([data-tema='claro']) {")).toEqual(bloque(deCocina, "\n:root[data-tema='oscuro'] {"));
});

// ---------- Finanzas ----------

const TEXTOS_FINANZAS: Pares = [
  ['texto', 'm-claro'], ['texto', 'm-hondo'], ['texto-2', 'm-claro'], ['texto-2', 'm-hondo'], ['entro-texto', 'panel'], ['entro-texto', 'principal-suave'],
];
const FORMAS_FINANZAS: Pares = [
  ['entro', 'panel'], ['salio', 'panel'], ['vivo', 'panel'], ['anterior', 'panel'], ['alerta-viva', 'panel'],
  // Lo lleno de una barra frente a lo vacío.
  ['vivo', 'panel-suave'], ['peligro', 'panel-suave'], ['alerta-viva', 'panel-suave'], ['m-vivo', 'm-pista'], ['m-exceso', 'm-pista'],
];
const COLORES = ['verde', 'naranja', 'azul', 'morado', 'dorado', 'rojo', 'magenta', 'rosado', 'turquesa', 'cafe', 'oliva', 'gris'];
const [enClaro, enOscuro] = deTodos.split(":root[data-tema='oscuro'] {");

const suClaro: Colores = { ...claro, ...bloque(deFinanzas, ':root {'), ...bloque(delMarranito, '.marranito {') };
const suOscuro: Colores = {
  ...suClaro, ...oscuro, ...bloque(deFinanzas, ":root[data-tema='oscuro'] {"), ...bloque(delMarranito, ":root[data-tema='oscuro'] :where(.marranito) {"),
};
medir('Finanzas, claro', suClaro, TEXTOS_FINANZAS, FORMAS_FINANZAS);
medir('Finanzas, oscuro', suOscuro, TEXTOS_FINANZAS, FORMAS_FINANZAS);
for (const [tema, hoja, base] of [['claro', enClaro, suClaro], ['oscuro', enOscuro, suOscuro]] as const) {
  describe(`los colores para reconocer una cosa, en ${tema}`, () => {
    it.each(COLORES)('%s', (color) => {
      const c = bloque(hoja, `[data-color='${color}']`);
      expect(contraste(c.ct, c.cs), 'el dibujo en su ficha').toBeGreaterThanOrEqual(4.5);
      for (const fondo of ['panel', 'panel-suave'] as const) expect(contraste(c.c, base[fondo]), `la barra sobre ${fondo}`).toBeGreaterThanOrEqual(3);
    });
  });
}

// ---------- Mercado ----------

const TEXTOS_MERCADO: Pares = [['b-tinta', 'b-claro'], ['b-tinta', 'b-hondo']];
const FORMAS_MERCADO: Pares = [['vivo', 'panel'], ['vivo', 'panel-suave'], ['b-vivo', 'b-pista'], ['peligro', 'panel-suave']];
const moraClaro = { ...claro, ...bloque(deMercado, '.modulo-mercado {'), ...bloque(deLaBolsa, '.bolsa {') };
const moraOscuro = {
  ...moraClaro, ...oscuro, ...bloque(deMercado, ":root[data-tema='oscuro'] .modulo-mercado {"), ...bloque(deLaBolsa, ":root[data-tema='oscuro'] :where(.bolsa) {"),
};
for (const [tema, colores] of [['claro', moraClaro], ['oscuro', moraOscuro]] as const) {
  medir(`Mercado, ${tema}`, colores, [...TEXTOS, ...TEXTOS_MERCADO], [...FORMAS, ...FORMAS_MERCADO]);
}

// ---------- Hábitos ----------

const FORMAS_HABITOS: Pares = [['vivo', 'panel'], ['principal', 'linea-fuerte'], ['f-vivo', 'f-pista'], ['f-tinta', 'f-claro'], ['f-tinta', 'f-hondo'], ['peligro', 'panel-suave'],
  // Lo que se está dejando
  ['oro', 'panel'], ['oro', 'panel-suave'], ['f-oro', 'f-claro'], ['f-oro', 'f-hondo'], ['agua', 'panel']];
const TEXTOS_HABITOS: Pares = [['agua-texto', 'panel'], ['agua-texto', 'fondo'], ['agua-texto', 'agua-suave'], ['texto', 'agua-suave'], ['panel', 'agua-texto']];
const barroClaro = { ...claro, ...bloque(deHabitos, '.modulo-habitos {'), ...bloque(deLaMatera, '.matera {') };
const barroOscuro = {
  ...barroClaro, ...oscuro, ...bloque(deHabitos, ":root[data-tema='oscuro'] .modulo-habitos {"), ...bloque(deLaMatera, ":root[data-tema='oscuro'] :where(.matera) {"),
};
for (const [tema, colores, hoja] of [['claro', barroClaro, enClaro], ['oscuro', barroOscuro, enOscuro]] as const) {
  medir(`Hábitos, ${tema}`, colores, [...TEXTOS, ...TEXTOS_HABITOS], [...FORMAS, ...FORMAS_HABITOS]);
  it.each(COLORES)(`en ${tema}, en un redondel de color %s se ve cuánto lleva`, (color) => {
    const c = bloque(hoja, `[data-color='${color}']`);
    for (const fondo of [colores.panel, c.cs]) expect(contraste(c.c, fondo), fondo).toBeGreaterThanOrEqual(3);
  });
}
/** Las materas de la repisa: cada mes va pintada de un color, igual de día y de noche. */
it.each(['anil', 'mostaza', 'menta', 'coral', 'lila'])('en la matera pintada de %s se ve cuánto se llenó, y su cara', (pintura) => {
  const c = bloque(deLaMatera, `.matera[data-pintura='${pintura}'] {`);
  for (const [a, b] of [['f-vivo', 'f-pista'], ['f-tinta', 'f-claro'], ['f-tinta', 'f-hondo']]) expect(contraste(c[a], c[b]), `${a} sobre ${b}`).toBeGreaterThanOrEqual(3);
});

// ---------- Ánimo ----------

/** Lo que se escribe sobre el cielo, que cambia de color, se mide en animo.test.ts. */
const FORMAS_ANIMO: Pares = [['vivo', 'panel'], ['k-vivo', 'panel-suave'], ['k-tinta', 'k-papel'], ['k-tinta', 'k-tela'], ['peligro', 'panel-suave']];
const aireClaro = { ...claro, ...bloque(deAnimo, '.modulo-animo {'), ...bloque(deLaCometa, '.cometa {') };
const aireOscuro = {
  ...aireClaro, ...oscuro, ...bloque(deAnimo, ":root[data-tema='oscuro'] .modulo-animo {"), ...bloque(deLaCometa, ":root[data-tema='oscuro'] :where(.cometa) {"),
};
for (const [tema, colores] of [['claro', aireClaro], ['oscuro', aireOscuro]] as const) medir(`Ánimo, ${tema}`, colores, TEXTOS, [...FORMAS, ...FORMAS_ANIMO]);

// ---------- Casa ----------

const FORMAS_CASA: Pares = [['vivo', 'panel'], ['s-vivo', 's-pista'], ['s-tinta', 's-claro'], ['s-tinta', 's-hondo'], ['peligro', 'panel-suave']];
const luzClara = { ...claro, ...bloque(deCasa, '.modulo-casa {'), ...bloque(deLaCasita, '.casita {') };
const luzOscura = {
  ...luzClara, ...oscuro, ...bloque(deCasa, ":root[data-tema='oscuro'] .modulo-casa {"), ...bloque(deLaCasita, ":root[data-tema='oscuro'] :where(.casita) {"),
};
for (const [tema, colores] of [['claro', luzClara], ['oscuro', luzOscura]] as const) medir(`Casa, ${tema}`, colores, TEXTOS, [...FORMAS, ...FORMAS_CASA]);
it.each([['claro', '.n-nevera {'], ['oscuro', ":root[data-tema='oscuro'] .n-nevera {"]])('en %s, lo escrito en la puerta de la nevera se lee en toda la lata', (_, desde) => {
  const puerta = nevera.slice(nevera.indexOf(desde), nevera.indexOf('}', nevera.indexOf(desde)));
  const lata = puerta.match(/--lata:[^;]*/)![0].match(/#[0-9a-f]{6}/g)!;
  const c = leer(puerta);
  expect(lata).toHaveLength(4);
  for (const fondo of lata) for (const letra of ['rotulo', 'rotulo-2']) expect(contraste(c[letra], fondo), `${letra} sobre ${fondo}`).toBeGreaterThanOrEqual(4.5);
});

// ---------- Estantería ----------

const TEXTOS_ESTANTERIA: Pares = [
  ['sobre-pared', 'pared'], ['sobre-pared', 'pared-2'], ['sobre-pared', 'suelo'], ['sobre-adentro', 'adentro'], ['sobre-adentro', 'adentro-2'], ['sobre-placa', 'placa'], ['sobre-hoja', 'hoja'],
];
const FORMAS_ESTANTERIA: Pares = [['vivo', 'panel'], ['l-vivo', 'l-pista'], ['l-tinta', 'l-tela'], ['l-tinta', 'l-lomo'], ['peligro', 'panel-suave'], ['alerta', 'fondo'], ['mango', 'adentro']];
const telaClara = { ...claro, ...bloque(deEstanteria, '.modulo-estanteria {'), ...bloque(mueble, '.modulo-estanteria {'), ...bloque(delLibrito, '.librito {') };
const telaOscura = {
  ...telaClara, ...oscuro, ...bloque(deEstanteria, ":root[data-tema='oscuro'] .modulo-estanteria {"), ...bloque(mueble, ":root[data-tema='oscuro'] .modulo-estanteria {"),
  ...bloque(delLibrito, ":root[data-tema='oscuro'] :where(.librito) {"),
};
for (const [tema, colores] of [['claro', telaClara], ['oscuro', telaOscura]] as const) medir(`Estantería, ${tema}`, colores, [...TEXTOS, ...TEXTOS_ESTANTERIA], [...FORMAS, ...FORMAS_ESTANTERIA]);
it.each(TELA_IDS)('el título se lee en la tela de color %s', (tela) => {
  const c = bloque(cosas, `[data-tela='${tela}'] {`);
  expect(contraste(c.tinta, c.tela)).toBeGreaterThanOrEqual(4.5);
});

// ---------- Salud ----------

/** El cuerpo de ahora, el de antes y el corazón, sobre la pantalla y en su tarjeta. */
const FORMAS_SALUD: Pares = ['tinta', 'antes', 'sangre'].flatMap((x): Pares => [[x, 'fondo'], [x, 'panel']]);
const DE_LINEAS: Pares = [['vivo', 'panel'], ['r-tinta', 'panel'], ['r-sangre', 'panel'], ['peligro', 'panel-suave']];
const grafitoClaro = { ...claro, ...bloque(deSalud, '.modulo-salud {'), ...bloque(lineas, '.modulo-salud {'), ...bloque(delCorredor, '.corredor {') };
const grafitoOscuro = {
  ...grafitoClaro, ...oscuro, ...bloque(deSalud, ":root[data-tema='oscuro'] .modulo-salud {"), ...bloque(lineas, ":root[data-tema='oscuro'] .modulo-salud {"),
  ...bloque(delCorredor, ":root[data-tema='oscuro'] :where(.corredor) {"),
};
for (const [tema, colores] of [['claro', grafitoClaro], ['oscuro', grafitoOscuro]] as const) {
  medir(`Salud, ${tema}`, { ...colores, tinta: colores.texto }, TEXTOS, [...FORMAS, ...FORMAS_SALUD, ...DE_LINEAS]);
}

// ---------- Almanaque ----------

const QUIENES = ['finanzas', 'alimentacion', 'mercado', 'habitos', 'animo', 'casa', 'almanaque', 'estanteria', 'salud', 'yo'];
/** Cómo queda un color encima de otro, si solo tapa una parte. */
const mezcla = (a: string, b: string, parte: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * parte + parseInt(b.slice(i, i + 2), 16) * (1 - parte)).toString(16).padStart(2, '0')).join('')}`;
/** La tinta con que cada módulo pone su sello: sobre el papel, o por fuera de él. */
const tintas = (cual: 's' | 's-noche') => Object.fromEntries(QUIENES.map((de) => [`tinta-de-${de}`, bloque(sellos, `\n[data-de='${de}'] {`)[cual]]));
const cartonClaro: Colores = { ...claro, ...bloque(deAlmanaque, '.modulo-almanaque {'), ...bloque(papel, '.modulo-almanaque {'), ...tintas('s') };
const cartonOscuro: Colores = { ...cartonClaro, ...oscuro, ...bloque(deAlmanaque, ":root[data-tema='oscuro'] .modulo-almanaque {"), ...bloque(papel, ":root[data-tema='oscuro'] .modulo-almanaque {") };
const DE_TINTA = QUIENES.map((de) => `tinta-de-${de}`);
const EN_EL_PAPEL: Pares = ['tinta', 'tinta-2', 'roja', 'grafito', 'grafito-2', ...DE_TINTA].map((x) => [x, 'papel']);
for (const [tema, colores] of [['claro', cartonClaro], ['oscuro', cartonOscuro]] as const) medir(`Almanaque, ${tema}`, colores, [...TEXTOS, ...EN_EL_PAPEL], [...FORMAS, ['vivo', 'panel']]);
/** Por fuera del papel, en la semana y en los sellos. */
const POR_FUERA: Pares = ['grafito', 'grafito-2', ...DE_TINTA].flatMap((x): Pares => [[x, 'fondo'], [x, 'panel']]);
medir('Almanaque, por fuera del papel, claro', cartonClaro, POR_FUERA, []);
medir('Almanaque, por fuera del papel, oscuro', { ...cartonOscuro, ...bloque(papel, "\n:root[data-tema='oscuro'] .modulo-almanaque .afuera {"), ...tintas('s-noche') }, POR_FUERA, []);
// Los sellos de «Lo de hoy», en Inicio.
medir('los sellos en Inicio, claro', { ...claro, ...tintas('s') }, DE_TINTA.map((x) => [x, 'panel']), []);
medir('los sellos en Inicio, oscuro', { ...claro, ...oscuro, ...tintas('s-noche') }, DE_TINTA.map((x) => [x, 'panel']), []);

describe('contraste en Almanaque', () => {
  it.each(Object.entries(CIELOS))('el título se lee en el cielo del mes %s', (_, { arriba, medio, tinta = '#ffffff' }) => {
    for (const cielo of [arriba, medio ?? arriba]) expect(contraste(tinta, cielo)).toBeGreaterThanOrEqual(4.5);
  });
  it('lo tachado se alcanza a leer', () => {
    for (const c of [cartonClaro, cartonOscuro]) for (const x of ['grafito', ...DE_TINTA]) expect(contraste(mezcla(c[x], c.papel, 0.78), c.papel), x).toBeGreaterThanOrEqual(3);
  });
  it('la tira del mes, el día de hoy en la semana y la esquina doblada', () => {
    for (const morado of papel.match(/--tira: [^;]*/g)!.flatMap((x) => x.match(/#[0-9a-f]{6}/g)!)) expect(contraste('#ffffff', morado), morado).toBeGreaterThanOrEqual(4.5);
    for (const c of [cartonClaro, cartonOscuro]) expect([contraste('#5a37ac', c.papel), contraste('#2a1a58', c.bajo)].every((x) => x >= 4.5)).toBe(true);
  });
  it('en el mes, los días que ya se arrancaron', () => {
    for (const [c, roja] of [[cartonClaro, mezcla(cartonClaro.roja, cartonClaro['texto-2'], 0.7)], [cartonOscuro, mezcla('#ff8d8d', cartonOscuro['texto-2'], 0.6)]] as const) {
      const fondo = mezcla(c['panel-suave'], c.fondo, 0.55);
      expect([contraste(c['texto-2'], fondo), contraste(roja, fondo)].map((x) => x >= 4.5)).toEqual([true, true]);
    }
  });
});

// ---------- Alimentación, vista por fuera ----------

/** Cómo se llama en Avocado cada color que se usa por fuera. */
const EN_AVOCADO = {
  fondo: 'fondo', panel: 'tarjeta', 'panel-suave': 'pulpa', texto: 'texto', 'texto-2': 'suave', linea: 'linea', 'linea-fuerte': 'linea-fuerte',
  principal: 'principal', 'sobre-principal': 'sobre-principal', 'principal-texto': 'principal-texto', 'principal-suave': 'pulpa',
  'a-pista': 'pista', 'a-vivo': 'principal-vivo', 'a-exceso': 'exceso', 'a-centro': 'pulpa-centro', 'a-orilla': 'pulpa-borde', 'a-semilla': 'semilla',
};
const FORMAS_AGUACATE: Pares = [['borde', 'panel'], ['principal-texto', 'panel-suave']];
const suyoClaro = { ...claro, ...bloque(porFuera, '.modulo-alimentacion {'), ...bloque(delAguacate, '.aguacate {') };
const suyoOscuro = {
  ...suyoClaro, ...oscuro, ...bloque(porFuera, ":root[data-tema='oscuro'] .modulo-alimentacion {"), ...bloque(delAguacate, ":root[data-tema='oscuro'] :where(.aguacate) {"),
};
for (const [tema, aqui, alla] of [
  ['claro', suyoClaro, bloque(deAvocado, ':root {')],
  ['oscuro', suyoOscuro, bloque(deAvocado, ":root:not([data-tema='claro']) {")],
] as const) {
  it.each(Object.entries(EN_AVOCADO))(`en ${tema}, %s es el mismo color que en Avocado`, (color, suyo) => expect(aqui[color]).toBe(alla[suyo]));
  medir(`Alimentación por fuera, ${tema}`, aqui, TEXTOS.filter(([, sobre]) => !['segmento', 'mango', 'aviso', 'boton-peligro'].includes(sobre)), FORMAS_AGUACATE);
}
