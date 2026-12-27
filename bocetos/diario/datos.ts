/* Todo es inventado. */
import type { Marca } from '../../src/modulos/animo/tipos';

export const HOY = '2026-12-27';
const m = (dia: number, hora: string, viento: number, altura: number, texto = ''): Marca => ({ id: `${dia}${hora}`, fecha: `2026-12-${dia}`, hora, viento, altura, texto, que: [] });
/** Los días de antes, para que los otros meses no salgan vacíos. */
const ANTES: Marca[] = [];
const CIELOS = [[0.05, 0.95], [0.5, 0.5], [0.95, 0.95], [0.05, 0.5], [0.95, 0.5], [0.05, 0.05], [0.1, 0.9]];
for (let i = 0; i < 40; i++) {
  if (i % 9 === 4) continue;
  const mes = i < 20 ? 11 : 12;
  const dia = String(i < 20 ? i + 11 : i - 19).padStart(2, '0');
  const [viento, altura] = CIELOS[(i * 5 + (i % 4)) % 7];
  ANTES.push({ id: `a${i}`, fecha: `2026-${mes}-${dia}`, hora: '19:00', viento, altura, texto: '', que: [] });
}
export const MARCAS: Marca[] = [
  ...ANTES,
  m(21, '19:10', 0.95, 0.5),
  m(22, '08:20', 0.05, 0.5), m(22, '20:40', 0.05, 0.95),
  m(23, '18:30', 0.95, 0.05, 'Me cambiaron la entrega a última hora'),
  m(24, '21:15', 0.95, 0.95, 'Llegaron todos'),
  m(26, '17:00', 0.05, 0.08),
  m(27, '07:40', 0.05, 0.5, 'Dormí poco'), m(27, '16:20', 0.1, 0.95, 'Caminata con mi hermano'),
];
export const DIARIO: Record<string, string> = {
  '2026-11-14': 'Primer día sin prisa en semanas. Hice café, puse música y arreglé el escritorio.',
  '2026-11-22': 'Almuerzo donde mi mamá. Me preguntó por el trabajo y le dije la verdad.',
  '2026-11-28': 'Mi hermano me llamó para que subamos al cerro antes de que acabe el año. Le dije que sí.',
  '2026-12-05': 'No quería ir y al final fui el último en irme. Conocí a los amigos de Laura.',
  '2026-12-13': 'Un domingo largo. Llovió toda la tarde y no hice nada de lo que tenía pensado. Estuvo bien.',
  '2026-12-22': 'Volví a leer antes de dormir. Hacía semanas que no lo hacía y se me pasó el tiempo volando.',
  '2026-12-23': 'Me quedé hasta tarde rehaciendo algo que ya estaba listo. Lo que más me molestó fue no decir nada.\n\nMañana lo hablo con calma.',
  '2026-12-24': 'La casa llena y todos hablando al tiempo. Mi tía contó otra vez la historia del bus y nos reímos como si fuera la primera.',
  '2026-12-27': 'Subimos despacio y casi no hablamos hasta llegar arriba. Allá me contó que se va a pasar de ciudad en marzo.\n\nMe alegré por él. Me dio duro después, bajando.',
};
export const PREGUNTAS = {
  normal: ['¿Qué quieres recordar de este día dentro de un año?', '¿Con quién hablaste hoy, y de qué?', '¿Qué salió distinto a lo que esperabas?', '¿Qué dejaste para mañana?'],
  duro: ['¿Qué fue lo más pesado de hoy?', '¿Qué te habría ayudado?', '¿A quién le contarías esto?'],
};
