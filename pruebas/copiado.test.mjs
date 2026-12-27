import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import copiado from '../src/modulos/alimentacion/copiado.json';
import { archivosDe, cambiar, CAMBIOS, COPIA, huella, LOGO } from '../src/modulos/alimentacion/copiar-avocado.mjs';

/*
 * Alimentación es Avocado, copiado archivo por archivo: así lo pidió su dueño. Aquí se cuida que siga igual.
 * Si Avocado cambia, no se arregla a mano: se copia otra vez (src/modulos/alimentacion/copiar-avocado.mjs).
 */

it('están todos sus archivos, y ninguno de más', () => {
  expect(archivosDe(COPIA)).toEqual(Object.keys(copiado.archivos).sort());
  expect(huella(readFileSync(LOGO))).toBe(copiado.logo);
});

it.each(Object.entries(copiado.archivos))('%s es igual al de Avocado', (ruta, suya) => {
  const contenido = readFileSync(join(COPIA, ruta));
  const suyos = CAMBIOS[ruta];
  expect(huella(suyos ? suyos.reduceRight((t, [alla, aqui]) => cambiar(t, aqui, alla), contenido.toString()) : contenido)).toBe(suya);
});
