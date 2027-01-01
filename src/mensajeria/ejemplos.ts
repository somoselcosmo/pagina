/* Lo que se puede decir, por módulo. De cada uno salen los tres primeros que se entienden completos con los datos de la persona. */
import type { IdModulo } from '../modulos/catalogo';
import { faltaDe } from './aprender';
import { repartir } from './repartir';
import type { Contexto } from './tipos';

export const EJEMPLOS: Record<IdModulo, readonly string[]> = {
  finanzas: ['Me gasté 25 mil en el almuerzo', 'Pagué la luz 87.400 con Nequi', 'Le presté 50 mil a Juan', 'Me entraron 300 mil de un trabajo', 'Ahorré 100 mil'],
  alimentacion: ['Almorcé arroz con pollo y jugo', 'Me tomé dos vasos de agua', 'Ayer desayuné huevos y café con leche', 'Hoy peso 71 y medio'],
  mercado: ['Se acabó el aceite y el jabón', 'Comprar leche, huevos y pan', 'No hay café'],
  habitos: ['Tendí la cama', 'Leí 20 minutos antes de dormir', 'Otra vez el celular en la cama', 'Caí con la gaseosa', 'Medité 10 minutos', 'Tomé agua'],
  animo: ['Estoy cansado, pero feliz', 'Amanecí con mucha energía', 'Querido diario: hoy vi a mi abuela'],
  casa: ['Lavé el tanque', 'Limpié la nevera el sábado', 'Volteé el colchón'],
  almanaque: ['El jueves a las 3 tengo reunión', 'Mañana llamar a mi mamá', 'Pagar el seguro el 15 de enero'],
  estanteria: ['Me terminé Cien años de soledad', 'Quiero ver una serie: Dark', 'Me recomendaron leer La vorágine'],
  salud: ['Caminé media hora', 'Anoche dormí de 11 a 6', 'Me duele la cabeza', 'Cita con el odontólogo el lunes a las 10'],
};
const CUANTOS = 3;

/** Se entiende completo, y en ese módulo. */
export function seEntiende(texto: string, a: IdModulo, c: Contexto): boolean {
  const { encargos, sueltos } = repartir(texto, c);
  return encargos.length === 1 && !sueltos.length && encargos[0].a === a && !encargos[0].sinAgregar && !faltaDe(encargos[0].dato);
}
export const ejemplosDe = (a: IdModulo, c: Contexto) => EJEMPLOS[a].filter((t) => seEntiende(t, a, c)).slice(0, CUANTOS);
