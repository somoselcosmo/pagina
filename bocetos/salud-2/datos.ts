/* Todo es inventado. Hoy es el sábado 26 de diciembre de 2026. */

export interface Dia {
  min: number;
  corri?: boolean;
}
/** De lunes a sábado. */
export const HACE_UN_MES: Dia[] = [{ min: 0 }, { min: 25 }, { min: 0 }, { min: 0 }, { min: 0 }, { min: 35 }];
export const ESTA_SEMANA: Dia[] = [{ min: 35 }, { min: 30, corri: true }, { min: 0 }, { min: 45 }, { min: 40 }, { min: 40, corri: true }];
/** Los minutos de la semana: es lo mínimo que recomienda la OMS para adultos (notas/28-salud.md). */
export const META = 150;

export const total = (dias: Dia[]) => dias.reduce((t, d) => t + d.min, 0);

export interface Medida {
  id: 'pulso' | 'silla' | 'plancha' | 'cintura';
  titulo: string;
  antes: number;
  hoy: number;
  cambio: string;
  /** Lo largo del trazo de antes, si el de hoy es 1. */
  largo: number;
  mejor: boolean;
}
export const MEDIDAS: Medida[] = [
  { id: 'pulso', titulo: 'Pulso en reposo', antes: 78, hoy: 72, cambio: '6 latidos menos por minuto', largo: 72 / 78, mejor: true },
  { id: 'silla', titulo: 'Pararme de una silla', antes: 14, hoy: 17, cambio: '3 veces más en 30 segundos', largo: 14 / 17, mejor: true },
  { id: 'plancha', titulo: 'Aguantar en plancha', antes: 35, hoy: 48, cambio: '13 segundos más', largo: 35 / 48, mejor: true },
  { id: 'cintura', titulo: 'Cintura', antes: 88, hoy: 88, cambio: 'Los mismos 88 centímetros', largo: 1, mejor: false },
];
