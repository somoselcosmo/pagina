/* Solo para el boceto: entiende lo que se escribe en Registros. En la app lo haría el mismo que ya entiende lo de Anotar. */
import { diaSemana, mayuscula, sumarDias } from '../../src/base/fechas';
import { QUE } from '../../src/modulos/salud/ques';
import type { Que, Zona } from '../../src/modulos/salud/tipos';
import { ZONA } from '../../src/modulos/salud/zonas';

export type Dicho =
  | { es: 'ejercicio'; que: Que; nombre: string; min: number; detalle: string; fecha: string }
  | { es: 'medida'; zona: Zona; cm: number; fecha: string };

const plano = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const COMO: [Que, RegExp][] = [
  ['caminar', /camin/], ['correr', /trot|corr[ií]|correr/], ['bici', /bici|cicla|pedale/], ['bailar', /bail/], ['futbol', /futbol|micro/],
  ['gimnasio', /^(?:fui al |hice )?(?:gimnasio|gym|pesas)$/], ['nadar', /nad[eao]|natacion/],
];
const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

export function entender(escrito: string, hoy: string): Dicho[] {
  let fecha = hoy;
  const trozos = escrito.replace(/(\d),(\d)/g, '$1.$2').split(/[,;\n]+|\s+y\s+(?!medi|cuarto|\d+\s*(?:min|$))/i);
  return trozos.flatMap((t): Dicho[] => {
    let p = ` ${plano(t).trim()} `;
    const toma = (r: RegExp) => { const m = r.exec(p); if (m) p = p.replace(m[0], ' '); return m; };
    // Un día vale también para lo que sigue.
    if (toma(/ (?:antier|anteayer) /)) fecha = sumarDias(hoy, -2);
    else if (toma(/ ayer /)) fecha = sumarDias(hoy, -1);
    else if (toma(/ hoy /)) fecha = hoy;
    else {
      const d = toma(/ (?:el )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo) /);
      if (d) fecha = sumarDias(hoy, -(((diaSemana(hoy) - DIAS.indexOf(d[1]) + 7) % 7) || 7));
    }
    const zona = (Object.keys(ZONA) as Zona[]).find((z) => p.includes(` ${z} `));
    const cm = zona && /(\d+(?:\.\d+)?)/.exec(p);
    if (zona && cm && +cm[1] >= 15 && +cm[1] <= 200) return [{ es: 'medida', zona, cm: +cm[1], fecha }];

    let min = 0;
    let m: RegExpExecArray | null;
    if (toma(/ (?:una )?hora y media /)) min = 90;
    else if (toma(/ media hora /)) min = 30;
    else if ((m = toma(/ (\d+|una|dos|tres) horas?(?: y (\d+|media)(?: min\w*)?)? /))) min = (({ una: 1, dos: 2, tres: 3 } as Record<string, number>)[m[1]] ?? +m[1]) * 60 + (m[2] === 'media' ? 30 : +(m[2] ?? 0));
    else if ((m = toma(/ (\d+) ?(?:minutos?|mins?|')/))) min = +m[1];
    const partes: string[] = [];
    if ((m = toma(/ (\d+) ?(?:x|×|series? de|de|por) ?(\d+)/))) partes.push(`${m[1]} series de ${m[2]}`);
    else if ((m = toma(/ (\d+) ?(?:repeticiones|veces)/))) partes.push(`${m[1]} veces`);
    if ((m = toma(/ (?:con )?(\d+(?:\.\d+)?) ?(?:kg|kilos?)/))) partes.push(`${m[1].replace('.', ',')}\u00a0kg`);
    if ((m = toma(/ (\d+(?:\.\d+)?) ?(?:km|kilometros?)/))) partes.push(`${m[1].replace('.', ',')}\u00a0km`);
    const limpio = p.replace(/ (?:hice|fui a|jugue|monte en|me|de|en|por|con|unos|unas|como) (?=.)/g, ' ').replace(/^\s*(?:hice|fui a|jugue|y|unos|unas)\s+/, '').replace(/\s+(?:de|por|con|en|unos)\s*$/, '').replace(/\s+/g, ' ').trim();
    const que = COMO.find(([, r]) => r.test(limpio))?.[0];
    if (!limpio || (!que && !min && !partes.length)) return [];
    // Con las palabras de la persona, y con sus tildes.
    const suyo = que ? QUE[que].nombre : mayuscula(t.split(/\s+/).filter((w) => limpio.split(' ').includes(plano(w))).join(' ') || limpio);
    return [{ es: 'ejercicio', que: que ?? 'otro', nombre: suyo, min, detalle: partes.join(', '), fecha }];
  });
}
