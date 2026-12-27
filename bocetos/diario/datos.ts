/* Todo es inventado. */
import type { Marca } from '../../src/modulos/animo/tipos';

export const HOY = '2026-12-27';
const m = (dia: number, hora: string, viento: number, altura: number, texto = ''): Marca => ({ id: `${dia}${hora}`, fecha: `2026-12-${dia}`, hora, viento, altura, texto, que: [] });
export const MARCAS: Marca[] = [
  m(21, '19:10', 0.95, 0.5),
  m(22, '08:20', 0.05, 0.5), m(22, '20:40', 0.05, 0.95),
  m(23, '18:30', 0.95, 0.05, 'Me cambiaron la entrega a última hora'),
  m(24, '21:15', 0.95, 0.95, 'Llegaron todos'),
  m(26, '17:00', 0.05, 0.08),
  m(27, '07:40', 0.05, 0.5, 'Dormí poco'), m(27, '16:20', 0.1, 0.95, 'Caminata con mi hermano'),
];
export const DIARIO: Record<string, string> = {
  '2026-12-22': 'Volví a leer antes de dormir. Hacía semanas que no lo hacía y se me pasó el tiempo volando.',
  '2026-12-23': 'Me quedé hasta tarde rehaciendo algo que ya estaba listo. Lo que más me molestó fue no decir nada.\n\nMañana lo hablo con calma.',
  '2026-12-24': 'La casa llena y todos hablando al tiempo. Mi tía contó otra vez la historia del bus y nos reímos como si fuera la primera.',
  '2026-12-27': 'Subimos despacio y casi no hablamos hasta llegar arriba. Allá me contó que se va a pasar de ciudad en marzo.\n\nMe alegré por él. Me dio duro después, bajando.',
};
export const PREGUNTAS = {
  normal: ['¿Qué quieres recordar de este día dentro de un año?', '¿Con quién hablaste hoy, y de qué?', '¿Qué salió distinto a lo que esperabas?', '¿Qué dejaste para mañana?'],
  duro: ['¿Qué fue lo más pesado de hoy?', '¿Qué te habría ayudado?', '¿A quién le contarías esto?'],
};
