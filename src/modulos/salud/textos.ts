/* Qué es cada medida, cómo se toma y de dónde sale, y cómo se dice un día. Las fuentes están en notas/28-salud.md. */
import { diasEntre, fechaCorta } from '../../base/fechas';
import { diaDe } from './cuentas';
import type { Como, Id } from './tipos';

interface Mide {
  titulo: string;
  /** Lo que cambia cada toque de más o menos */
  toque: string;
  unidad: string;
  enQue: string;
  dura: string;
  muestra: string;
  como: string[];
  fuente: readonly [quien: string, donde: string];
}
export const MEDIDA: Record<Id, Mide> = {
  pulso: {
    titulo: 'Pulso en reposo', toque: '1 latido por minuto', unidad: 'por minuto', enQue: 'Latidos por minuto', dura: '30 segundos',
    muestra: 'Cuántas veces late tu corazón sin hacer nada. Con el ejercicio suele bajar. En adultos, lo normal es de 60 a 100, y en atletas, de 40 a 60. Si el tuyo siempre sale por fuera, háblalo con el médico.',
    como: ['Siéntate y descansa 10 minutos.', 'Pon dos dedos en el cuello, al lado de la garganta, sin apretar duro.', 'Toca la pantalla con cada latido durante 30 segundos.'],
    fuente: ['MedlinePlus, de la Biblioteca Nacional de Medicina de Estados Unidos', 'https://medlineplus.gov/spanish/ency/article/003399.htm'],
  },
  silla: {
    titulo: 'Pararme de una silla', toque: '1 vez', unidad: 'veces', enQue: 'Veces en 30 segundos', dura: '30 segundos',
    muestra: 'La fuerza y el aguante de tus piernas.',
    como: ['Siéntate en una silla sin brazos, contra la pared, con las manos cruzadas sobre los hombros.', 'Párate del todo y vuelve a sentarte, todas las veces que puedas.', 'Cuenta en voz alta. A los 30 segundos el celular suena.'],
    fuente: ['CDC de Estados Unidos, que la usa con personas mayores', 'https://www.cdc.gov/steadi/media/pdfs/STEADI-Assessment-30Sec-508.pdf'],
  },
  plancha: {
    titulo: 'Aguantar en plancha', toque: '1 segundo', unidad: 'segundos', enQue: 'En segundos', dura: 'Lo que aguantes',
    muestra: 'Cuánto aguantan tu abdomen y tu espalda.',
    como: ['Pon el celular en el piso, debajo de la cara.', 'Apoya los antebrazos y las puntas de los pies, con la espalda recta.', 'Cuando ya no la puedas mantener recta, para y toca la pantalla.'],
    fuente: ['un estudio con 84 adultos, de 2025', 'https://www.mdpi.com/2076-3417/15/5/2722'],
  },
  cintura: {
    titulo: 'Cintura', toque: 'medio centímetro', unidad: 'cm', enQue: 'En centímetros', dura: 'Con un metro',
    muestra: 'Si cambia la grasa del abdomen, que el peso solo no muestra.',
    como: ['Pasa el metro justo encima del hueso de la cadera, casi a la altura del ombligo.', 'Bota el aire y mide sin apretar.'],
    fuente: ['Penn State Health, con datos del CDC', 'https://prowellness.childrens.pennstatehealth.org/assessing-your-weight/'],
  },
};
export const UN_DIA = ['CDC de Estados Unidos', 'https://www.cdc.gov/physical-activity-basics/health-benefits/adults.html'] as const;
export const LA_OMS = ['Organización Mundial de la Salud', 'https://www.who.int/es/news-room/fact-sheets/detail/physical-activity'] as const;

/** La prueba de hablar: así se sabe qué tan duro fue, sin aparatos. */
export const HABLA: Record<Como, string> = { suave: 'Podía hablar y hasta cantar.', medio: 'Podía hablar, pero no cantar.', fuerte: 'Solo me salían unas palabras.' };

/** 'hoy', 'ayer', 'lunes' o '8 de diciembre' */
export function dia(f: string, hoy: string): string {
  const hace = diasEntre(f, hoy);
  return hace === 0 ? 'hoy' : hace === 1 ? 'ayer' : hace > 1 && hace < 7 ? diaDe(f) : fechaCorta(f, hoy);
}
/** 'hoy', 'ayer', 'el lunes' o 'el 8 de diciembre' */
export const elDia = (f: string, hoy: string) => dia(f, hoy).replace(/^(?!hoy|ayer)/, 'el ');
