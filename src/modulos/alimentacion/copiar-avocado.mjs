// Copia Avocado aquí, tal cual, cuando él cambie:   npm run avocado -- ../fitness-
//
// Trae su carpeta src/ a avocado/, le cambia solo los tres renglones de CAMBIOS y anota en copiado.json su versión
// y la huella de cada archivo. A la carpeta de donde copia no le cambia nada. pruebas/copiado.test.mjs cuida que
// después nadie cambie la copia.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const COPIA = join(import.meta.dirname, 'avocado');
/** Su logo, que sale en sus ajustes. Va donde él lo busca. */
export const LOGO = join(import.meta.dirname, '../../../public/logos/clasico.svg');

/** Lo que aquí ya hace la app: arrancar y manejar el botón «atrás». */
const SIN_COPIAR = ['main.tsx', 'global.d.ts', 'lib/atras.ts'];

/** Lo único distinto: el sitio para guardar y el botón «atrás» salen de puente.ts, y la barra de abajo trae «Cocina». [en Avocado, aquí] */
export const CAMBIOS = {
  'lib/almacen.ts': ["Tomas } from './tipos';\n", "Tomas } from './tipos';\nimport { localStorage } from '../../puente';\n"],
  'lib/useCapa.ts': ["import { abrirCapa } from './atras';\n", "import { abrirCapa } from '../../puente';\n"],
  'App.tsx': ["type Pestana } from './componentes/BarraNavegacion';\n", "type Pestana } from '../cocina/BarraNavegacion';\n"],
};

export const huella = (contenido) => createHash('sha256').update(contenido).digest('hex');
export const archivosDe = (carpeta) =>
  readdirSync(carpeta, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name).slice(carpeta.length + 1))
    .sort();

/** Cambia `de` por `a`, que tiene que estar una sola vez. */
export function cambiar(texto, de, a) {
  if (texto.split(de).length !== 2) throw new Error(`No está una sola vez: ${de}`);
  return texto.replace(de, () => a);
}

if (process.argv[1] === import.meta.filename) {
  const avocado = resolve(process.argv[2] ?? '../fitness-');
  const git = (...que) => execFileSync('git', ['-C', avocado, ...que], { encoding: 'utf8' }).trim();
  const suya = join(avocado, 'src');
  const archivos = archivosDe(suya).filter((ruta) => !SIN_COPIAR.includes(ruta));
  rmSync(COPIA, { recursive: true, force: true });
  for (const ruta of archivos) cpSync(join(suya, ruta), join(COPIA, ruta));
  for (const [ruta, [alla, aqui]] of Object.entries(CAMBIOS)) writeFileSync(join(COPIA, ruta), cambiar(readFileSync(join(COPIA, ruta), 'utf8'), alla, aqui));
  copyFileSync(join(avocado, 'public/logos/clasico.svg'), LOGO);
  const copiado = {
    de: 'https://github.com/somoselcosmo/fitness-',
    version: JSON.parse(readFileSync(join(avocado, 'package.json'), 'utf8')).version,
    commit: git('rev-parse', 'HEAD'),
    logo: huella(readFileSync(LOGO)),
    archivos: Object.fromEntries(archivos.map((ruta) => [ruta, huella(readFileSync(join(suya, ruta)))])),
  };
  writeFileSync(join(import.meta.dirname, 'copiado.json'), `${JSON.stringify(copiado, null, 2)}\n`);
  console.log(`Copiado Avocado ${copiado.version}: ${archivos.length} archivos.`);
}
