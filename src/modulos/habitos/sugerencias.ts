import { deDormir, enHorasDichas } from '../dormir';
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
  { texto: 'Dormir 7 horas', corto: 'Dormir 7 horas' },
  { texto: 'Comer una fruta', corto: 'Comer una fruta' },
  { texto: 'Acostarme temprano', corto: 'Acostarme temprano' },
  { texto: 'Meditar 10 minutos', corto: 'Meditar' },
  { texto: 'Estirar al levantarme', corto: 'Estirar' },
  { texto: 'Llamar a mi mamá los domingos', corto: 'Llamar a mi mamá' },
];

/** Las que todavía no tiene. `duerme`, cuánto quiere dormir según Salud: el de dormir se propone con esas horas. */
export function sugerencias(d: DatosHabitos, solos: readonly Solo[], cuantas: number, duerme = 420) {
  const tiene = new Set(d.habitos.filter((h) => !h.hasta).map((h) => cualIcono(h.nombre)));
  return DE_SIEMPRE.filter((s) => (!s.solo || solos.includes(s.solo)) && !tiene.has(cualIcono(s.texto)))
    .slice(0, cuantas)
    .map((s) => (deDormir(s.texto)?.que === 'horas' ? { texto: `Dormir ${enHorasDichas(duerme)}`, corto: `Dormir ${enHorasDichas(duerme)}` } : s));
}
