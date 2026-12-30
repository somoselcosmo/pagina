/* Las zonas del cuerpo que se miden con el metro. Las cifras son inventadas. */
import { apoya, arma, type Punto } from '../../src/modulos/salud/cuerpo';
import { figura } from '../../src/modulos/salud/figura';

export const ZONAS = ['cuello', 'pecho', 'brazo', 'antebrazo', 'cintura', 'cadera', 'muslo', 'pantorrilla'] as const;
export type Zona = (typeof ZONAS)[number];
interface Sabe { titulo: string; el: string; donde: string; hoy: number }
/** `hoy` es donde empieza el número cuando nunca se ha medido. */
export const ZONA: Record<Zona, Sabe> = {
  cuello: { titulo: 'Cuello', el: 'El cuello', donde: 'En la mitad del cuello, mirando al frente y con los hombros sueltos.', hoy: 38 },
  pecho: { titulo: 'Pecho', el: 'El pecho', donde: 'A la altura de las tetillas, con los brazos abajo y después de botar el aire.', hoy: 96 },
  brazo: { titulo: 'Brazo', el: 'El brazo', donde: 'En la mitad entre el hombro y el codo, con el brazo suelto, sin apretar.', hoy: 31 },
  antebrazo: { titulo: 'Antebrazo', el: 'El antebrazo', donde: 'En lo más grueso, un poco abajo del codo, con la mano suelta.', hoy: 27 },
  cintura: { titulo: 'Cintura', el: 'La cintura', donde: 'Justo encima del hueso de la cadera, después de botar el aire.', hoy: 84 },
  cadera: { titulo: 'Cadera', el: 'La cadera', donde: 'En lo más ancho de la cola, con los pies juntos.', hoy: 96 },
  muslo: { titulo: 'Muslo', el: 'El muslo', donde: 'En la mitad entre la cadera y la rodilla, de pie y con el peso en las dos piernas.', hoy: 53 },
  pantorrilla: { titulo: 'Pantorrilla', el: 'La pantorrilla', donde: 'En lo más grueso, de pie y con el peso en las dos piernas.', hoy: 36 },
};
/** Un número por mes, el último es el de ahora. */
export type Medidas = Partial<Record<Zona, number[]>>;
export const MESES_ZONA = ['oct', 'nov', 'dic', 'ene'];
/** Lo que se contestó en Alimentación. */
export type Quiere = 'subir' | 'mantener' | 'bajar';
export const EMPIEZA: Record<Quiere, readonly Zona[]> = { subir: ['cuello', 'brazo', 'antebrazo', 'cintura', 'muslo'], mantener: ['brazo', 'cintura', 'muslo'], bajar: ['pecho', 'brazo', 'cintura', 'cadera', 'muslo'] };
export const MEDIDAS: Record<Quiere, Medidas> = {
  mantener: { cuello: [38, 38, 38, 38], brazo: [31, 31, 31.5, 31.5], antebrazo: [27, 27, 27, 27], cintura: [83, 83.5, 83, 83], muslo: [53, 53, 53, 53.5] },
  bajar: { cuello: [39, 39, 38.5, 38.5], pecho: [101, 100.5, 99.5, 99], brazo: [32, 32, 31.5, 31.5], cintura: [93, 92, 90.5, 89], cadera: [102, 101, 100.5, 99.5], muslo: [56, 55.5, 55.5, 55.5] },
  subir: { cuello: [37.5, 37.5, 38, 38], brazo: [30, 30.5, 31, 31.5], antebrazo: [26, 26.5, 26.5, 27], cintura: [82, 82, 82.5, 82.5], muslo: [51, 51.5, 52.5, 53] },
};
/** Los kilos que dice Alimentación, en los mismos tres meses. */
export const KILOS: Record<Quiere, number> = { subir: 2.1, mantener: 0.2, bajar: -3.4 };
export const crecio = (l?: number[]) => (l && l.length > 1 ? l.at(-1)! - l[0] : 0);
/** Con menos de esto no se dice que cambió: a mano, el metro no da para más. */
const MARGEN = 1;
export const seNota = (z: Zona, l?: number[]) => Math.abs(crecio(l)) >= (z === 'cintura' || z === 'pecho' || z === 'cadera' ? 2 : MARGEN);
/** La que más creció de verdad, sin contar la cintura. */
const laQueMas = (m: Medidas, ve: readonly Zona[]) => ve.filter((z) => z !== 'cintura' && crecio(m[z]) > 0 && seNota(z, m[z])).sort((a, b) => crecio(m[b]) - crecio(m[a]))[0];
/** Qué se pregunta, qué se contesta y qué quiere decir, según lo que quiere la persona con su peso. */
export function cuenta(q: Quiere, m: Medidas, ve: readonly Zona[]): { pregunta: string; dice: [string, string]; corto: string; ojo: string } {
  const cm = (z: Zona) => `${String(Math.abs(crecio(m[z]))).replace('.', ',')} cm`;
  const quieta = m.cintura && !seNota('cintura', m.cintura);
  if (q === 'bajar') {
    const baja = crecio(m.cintura) < 0 && seNota('cintura', m.cintura);
    const firme = !(['brazo', 'muslo'] as const).some((z) => crecio(m[z]) < 0 && seNota(z, m[z]));
    return { pregunta: '¿Cuánto ha bajado la cintura?', dice: baja ? [cm('cintura'), 'menos'] : ['Todavía', 'no se nota'], corto: baja ? `La cintura bajó ${cm('cintura')}` : 'La cintura, casi igual', ojo: baja && firme ? 'Baja la cintura, y el brazo y el muslo casi no. Buena señal: conservas el músculo.' : 'Lo ideal es que baje la cintura, y que el brazo y el muslo casi no.' };
  }
  if (q === 'mantener') {
    const cambio = ve.filter((z) => seNota(z, m[z]));
    return { pregunta: '¿Ha cambiado mi cuerpo?', dice: cambio.length ? ['Cambió', cambio.length === 1 ? ZONA[cambio[0]].el.toLowerCase() : `en ${cambio.length} zonas`] : ['Sigue', 'casi igual'], corto: cambio.length ? 'Cambió algo' : 'Sigue casi igual', ojo: 'Con el mismo peso también se gana músculo: crece el brazo o el muslo y baja la cintura.' };
  }
  const mas = laQueMas(m, ve);
  return { pregunta: '¿Qué ha crecido?', dice: mas ? [`${ZONA[mas].el},`, cm(mas)] : ['Todavía', 'no se nota'], corto: mas ? `${ZONA[mas].el} creció ${cm(mas)}` : 'Todavía no se nota', ojo: mas && quieta ? 'Creces y la cintura casi no cambia. Buena señal: parte de lo que subes es músculo.' : 'Si la cintura crece tanto como lo demás, parte de lo que subes es grasa.' };
}

/** De pie, con el brazo un poco adelante para que se vean todas las zonas. */
export const FIGURA = figura(apoya(arma({ inclina: 0, cerca: { muslo: 2, rodilla: 3, tobillo: 1, brazo: 50, codo: 30 }, lejos: { muslo: -7, rodilla: 4, tobillo: 10, brazo: -16, codo: 12 } })), 6);
const EN: Record<Zona, [brazo: boolean, k: number]> = { cuello: [false, 14], pecho: [false, 23], brazo: [true, 4], antebrazo: [true, 8], cintura: [false, 27], cadera: [false, 31], muslo: [false, 35], pantorrilla: [false, 43] };
/** De atrás a adelante: por ahí pasa el metro. */
export const banda = (z: Zona): [Punto, Punto] => { const [b, k] = EN[z]; const l = (b ? FIGURA.brazo : FIGURA.cuerpo).lineas; return [l[0][k], l.at(-1)![k]]; };
