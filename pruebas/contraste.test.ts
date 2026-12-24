import { describe, expect, it } from 'vitest';
import css from '../src/estilos/base.css?raw';
import deFinanzas from '../src/modulos/finanzas/estilos/colores.css?raw';
import delMarranito from '../src/modulos/finanzas/estilos/marranito.css?raw';

/*
 * Que todo se pueda leer, en claro y en oscuro: 4,5 a 1 para textos y 3 a 1 para barras y bordes (WCAG AA).
 * Alimentación no está aquí: sus colores son los de Avocado, sin cambios.
 */

type Colores = Record<string, string>;
type Pares = [string, string][];
const leer = (bloque: string): Colores => Object.fromEntries([...bloque.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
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

// ---------- Inicio, la Tienda y los Ajustes ----------

const TEXTOS: Pares = [
  ['texto', 'fondo'], ['texto', 'panel'], ['texto', 'panel-suave'],
  ['texto-2', 'fondo'], ['texto-2', 'panel'], ['texto-2', 'panel-suave'],
  ['sobre-anil', 'anil'], ['anil-texto', 'panel'], ['anil-texto', 'fondo'], ['anil-texto', 'anil-suave'],
  ['sobre-franja', 'franja'], ['sobre-franja-2', 'franja'], ['sobre-mango', 'mango'],
  ['entro-texto', 'panel'], ['bien', 'panel'], ['alerta', 'panel'], ['peligro', 'panel'], ['peligro', 'anil-suave'],
  ['sobre-anil', 'boton-peligro'], ['sobre-aviso', 'aviso'], ['sobre-aviso-2', 'aviso'],
];
const FORMAS: Pares = [
  ['entro', 'panel'], ['salio', 'panel'], ['entro', 'panel-suave'], ['salio', 'panel-suave'],
  ['borde', 'panel'], ['anil-texto', 'panel-suave'], ['bien', 'panel-suave'], ['alerta', 'panel-suave'], ['peligro', 'panel-suave'],
];
const claro = leer(css.slice(css.indexOf(':root {'), css.indexOf(":root[data-tema='oscuro']")));
const oscuro = { ...claro, ...leer(css.slice(css.indexOf(":root[data-tema='oscuro']"), css.indexOf('*,'))) };
medir('claro', claro, TEXTOS, FORMAS);
medir('oscuro', oscuro, TEXTOS, FORMAS);

// ---------- Finanzas ----------

const TEXTOS_FINANZAS: Pares = [
  ['texto', 'fondo'], ['texto', 'panel'], ['texto', 'panel-suave'], ['texto', 'anil-suave'], ['texto', 'm-claro'], ['texto', 'm-hondo'], ['texto', 'segmento'],
  ['texto-2', 'fondo'], ['texto-2', 'panel'], ['texto-2', 'panel-suave'], ['texto-2', 'm-claro'], ['texto-2', 'm-hondo'],
  ['sobre-anil', 'anil'], ['blanco', 'boton-peligro'], ['sobre-mango', 'mango'], ['sobre-aviso', 'aviso'], ['sobre-aviso-2', 'aviso'],
  ['anil-texto', 'panel'], ['anil-texto', 'fondo'], ['anil-texto', 'anil-suave'],
  ['entro-texto', 'panel'], ['entro-texto', 'anil-suave'], ['bien', 'panel'], ['alerta', 'panel'], ['peligro', 'panel'], ['peligro', 'fondo'], ['peligro', 'anil-suave'],
];
const FORMAS_FINANZAS: Pares = [
  ['entro', 'panel'], ['salio', 'panel'], ['vivo', 'panel'], ['anterior', 'panel'], ['borde', 'panel'], ['peligro', 'panel'], ['alerta-viva', 'panel'],
  // Lo lleno de una barra frente a lo vacío.
  ['vivo', 'panel-suave'], ['peligro', 'panel-suave'], ['alerta-viva', 'panel-suave'], ['m-vivo', 'm-pista'], ['m-exceso', 'm-pista'],
];
const CATEGORIAS = ['verde', 'naranja', 'azul', 'morado', 'dorado', 'rojo', 'magenta', 'rosado', 'turquesa', 'cafe', 'oliva', 'gris'];
const [enClaro, enOscuro] = [deFinanzas.slice(0, deFinanzas.lastIndexOf(":root[data-tema='oscuro'] {")), deFinanzas.slice(deFinanzas.lastIndexOf(":root[data-tema='oscuro'] {"))];

const suClaro: Colores = { ...claro, ...bloque(deFinanzas, ":root[data-modulo='finanzas'] {"), ...bloque(delMarranito, '.marranito {'), blanco: '#ffffff', segmento: '#ffffff' };
const suOscuro: Colores = {
  ...suClaro, ...bloque(deFinanzas, ":root[data-modulo='finanzas'][data-tema='oscuro'] {"), ...bloque(delMarranito, ":root[data-tema='oscuro'] .marranito {"), segmento: '#3d4c78',
};
medir('Finanzas, claro', suClaro, TEXTOS_FINANZAS, FORMAS_FINANZAS);
medir('Finanzas, oscuro', suOscuro, TEXTOS_FINANZAS, FORMAS_FINANZAS);
for (const [tema, hoja, base] of [['claro', enClaro, suClaro], ['oscuro', enOscuro, suOscuro]] as const) {
  describe(`los colores de las categorías, en ${tema}`, () => {
    it.each(CATEGORIAS)('%s', (color) => {
      const c = bloque(hoja, `[data-color='${color}']`);
      expect(contraste(c.ct, c.cs), 'el dibujo en su ficha').toBeGreaterThanOrEqual(4.5);
      for (const fondo of ['panel', 'panel-suave'] as const) expect(contraste(c.c, base[fondo]), `la barra sobre ${fondo}`).toBeGreaterThanOrEqual(3);
    });
  });
}
