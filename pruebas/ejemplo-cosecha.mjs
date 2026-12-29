/* Un enero inventado para probar la cosecha: el celular está en el 1 de febrero. */
import { ALIMENTOS } from '../src/modulos/alimentacion/avocado/datos/alimentos.ts';
import { cosa, ejemploAnimo, ejemploCasa, ejemploComida, ejemploCompleto, ejemploHabitos, marcaDe } from './ejemplo.mjs';

export const PRIMERO = '2027-02-01';
const dia = (n) => `2027-01-${String(n).padStart(2, '0')}`;
const COCINO = [2, 3, 6, 9, 10, 13, 16, 17, 20, 23, 24, 27, 30];
const SE_MOVIO = [2, 4, 6, 9, 11, 13, 16, 18, 20, 23, 25, 27, 30];

const plato = (i) => ['ajiaco', 'sudado', 'ajiaco', 'lentejas'][i % 4];
export const platosDeEnero = COCINO.map((n, i) => `${dia(n)} ${plato(i)}`);
/** Lo cocinado sigue unos días en el menú. */
const comida = () => ({ ...ejemploComida(PRIMERO, ALIMENTOS), cocina: { menu: Object.fromEntries(COCINO.map((n, i) => [dia(n), [{ receta: plato(i), personas: 2, hecho: 'cocinado', pedido: {} }]])) } });
/** Los días que se movió, el cielo estuvo claro; los otros, casi nunca. */
const animo = () => ({ ...ejemploAnimo(PRIMERO), marcas: Array.from({ length: 28 }, (_, i) => marcaDe(`ce${i}`, dia(i + 1), SE_MOVIO.includes(i + 1) || i % 9 === 0 ? 'sol' : 'nublado')) });

/** Todo lo de enero, en los cajones de cada módulo. */
export const enero = () => ({
  datos: ejemploCompleto(PRIMERO, 2_600_000),
  comida: comida(),
  habitos: ejemploHabitos('2027-01-31'),
  casa: ejemploCasa(PRIMERO),
  animo: animo(),
  salud: { version: 1, movs: SE_MOVIO.map((n, i) => ({ id: `cm${n}`, fecha: dia(n), que: i % 3 ? 'caminar' : 'bici', min: 35, intensidad: 'medio' })) },
  estanteria: { version: 1, cosas: [cosa('ce1', 'libro', 'La vorágine', 'José Eustasio Rivera', 264, ['verde', 'lomo', 'liso'], { en: 'repisa', finales: [{ id: 'cef', fecha: dia(20), parecio: '', dejo: '' }] })] },
  ajustes: { version: 1, nombre: 'Lucía', modulos: ['finanzas', 'habitos', 'casa', 'animo', 'salud', 'estanteria', 'alimentacion'], desde: '2026-12-20T12:00:00.000Z', ultimaCopia: '2027-01-30T12:00:00.000Z' },
});

const foto = (capas, nombre, distinto = [], cora = null) => ({ capas: capas.map(([id, dias]) => ({ id, dias })), nombres: [{ nombre, de: '', porque: '' }], distinto, tambien: [], cora });
export const frasco = (mes, nombre, capas, x = {}) => ({ mes, guardado: `${mes}-28`, nombre: '', frase: '', semilla: null, foto: foto(capas, nombre), revisto: false, ...x });
export const cosechaDe = (frascos = [], cielo = '') => ({ version: 1, cielo, frascos });
/** El de diciembre, que dejó una semilla para enero. */
export const diciembre = (x = {}) =>
  frasco('2026-12', 'El mes de la natilla', [['alimentacion', 11], ['casa', 6], ['finanzas', 20]], { frase: 'Bailamos hasta las tres', semilla: { id: 'cocinar', texto: 'Cocinar más', meta: 12, antes: 8, fue: '' }, ...x });
