import { describe, expect, it } from 'vitest';
import css from '../src/estilos/base.css?raw';

/** Que todo se pueda leer, en claro y en oscuro: 4,5 a 1 para textos y 3 a 1 para barras y bordes (WCAG AA). */

type Colores = Record<string, string>;
const leer = (bloque: string): Colores => Object.fromEntries([...bloque.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
const claro = leer(css.slice(css.indexOf(':root {'), css.indexOf(":root[data-tema='oscuro']")));
const oscuro = { ...claro, ...leer(css.slice(css.indexOf(":root[data-tema='oscuro']"), css.indexOf('*,'))) };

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

const TEXTOS: [string, string][] = [
  ['texto', 'fondo'], ['texto', 'panel'], ['texto', 'panel-suave'],
  ['texto-2', 'fondo'], ['texto-2', 'panel'], ['texto-2', 'panel-suave'],
  ['sobre-anil', 'anil'], ['anil-texto', 'panel'], ['anil-texto', 'fondo'], ['anil-texto', 'anil-suave'],
  ['sobre-franja', 'franja'], ['sobre-franja-2', 'franja'], ['sobre-mango', 'mango'],
  ['entro-texto', 'panel'], ['bien', 'panel'], ['alerta', 'panel'], ['peligro', 'panel'], ['peligro', 'anil-suave'],
  ['sobre-anil', 'boton-peligro'], ['sobre-aviso', 'aviso'], ['sobre-aviso-2', 'aviso'],
];
const FORMAS: [string, string][] = [
  ['entro', 'panel'], ['salio', 'panel'], ['entro', 'panel-suave'], ['salio', 'panel-suave'],
  ['borde', 'panel'], ['anil-texto', 'panel-suave'], ['bien', 'panel-suave'], ['alerta', 'panel-suave'], ['peligro', 'panel-suave'],
  ['proteinas', 'panel'], ['carbohidratos', 'panel'], ['grasas', 'panel'],
  ['proteinas', 'panel-suave'], ['carbohidratos', 'panel-suave'], ['grasas', 'panel-suave'],
];

describe.each([['claro', claro], ['oscuro', oscuro]] as const)('contraste en %s', (_, c) => {
  it.each(TEXTOS)('%s sobre %s se lee', (a, b) => expect(contraste(c[a], c[b])).toBeGreaterThanOrEqual(4.5));
  it.each(FORMAS)('%s sobre %s se distingue', (a, b) => expect(contraste(c[a], c[b])).toBeGreaterThanOrEqual(3));
});
