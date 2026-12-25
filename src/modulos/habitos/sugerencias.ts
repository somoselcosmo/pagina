import { cualIcono } from './iconos';
import type { DatosHabitos, Solo } from './tipos';

/** Con lo que se suele empezar. Al tocar uno queda escrito, y se puede cambiar antes de sembrarlo. */
const DE_SIEMPRE: readonly { texto: string; corto: string; solo?: Solo }[] = [
  { texto: 'Tender la cama', corto: 'Tender la cama' },
  { texto: 'Tomar agua', corto: 'Tomar agua' },
  { texto: 'Leer 20 minutos de noche', corto: 'Leer' },
  { texto: 'Caminar 20 minutos por la mañana', corto: 'Caminar' },
  { texto: 'Anotar mis gastos', corto: 'Anotar mis gastos', solo: 'gastos' },
  { texto: 'Hacer ejercicio 3 veces por semana', corto: 'Hacer ejercicio' },
  { texto: 'Comer una fruta', corto: 'Comer una fruta' },
  { texto: 'Acostarme temprano', corto: 'Acostarme temprano' },
  { texto: 'Meditar 10 minutos', corto: 'Meditar' },
  { texto: 'Estirar al levantarme', corto: 'Estirar' },
  { texto: 'Llamar a mi mamá los domingos', corto: 'Llamar a mi mamá' },
  { texto: 'Menos celular de noche', corto: 'Menos celular' },
];

/** Las que todavía no tiene. */
export function sugerencias(d: DatosHabitos, solos: readonly Solo[], cuantas: number) {
  const tiene = new Set(d.habitos.filter((h) => !h.hasta).map((h) => cualIcono(h.nombre)));
  return DE_SIEMPRE.filter((s) => (!s.solo || solos.includes(s.solo)) && !tiene.has(cualIcono(s.texto))).slice(0, cuantas);
}
