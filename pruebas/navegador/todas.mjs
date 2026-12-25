/* Corre todas las pruebas en un celular simulado, de a dos archivos, y termina con error si algo falla. */
import { spawn } from 'node:child_process';
import { readdir } from 'node:fs/promises';

const aqui = import.meta.dirname;
const archivos = (await readdir(aqui)).filter((n) => n.endsWith('.mjs') && !['ayuda.mjs', 'todas.mjs'].includes(n)).sort();
// La más larga va de primera: así no se queda sola al final.
archivos.unshift(...archivos.splice(archivos.indexOf('pantallas.mjs'), 1));
let malas = 0;
const correr = (archivo) =>
  new Promise((listo) => {
    const p = spawn(process.execPath, [`${aqui}/${archivo}`], { cwd: `${aqui}/../..` });
    let salida = '';
    p.stdout.on('data', (t) => (salida += t));
    p.stderr.on('data', (t) => (salida += t));
    p.on('close', (codigo) => {
      if (codigo) malas++;
      console.log(`${archivo}\n${salida}`);
      listo();
    });
  });
const trabajar = async () => {
  for (let a = archivos.shift(); a; a = archivos.shift()) await correr(a);
};
await Promise.all([trabajar(), trabajar()]);
console.log(malas ? `${malas} archivos con fallas` : 'Todo bien');
process.exit(malas ? 1 : 0);
