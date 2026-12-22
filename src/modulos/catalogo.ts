/*
 * El catálogo de la Tienda. Para agregar un módulo nuevo: ponerlo aquí, dibujar su baldosa
 * en src/modulos/baldosas y conectarlo en src/App.tsx.
 */

export type IdModulo = 'finanzas' | 'alimentacion';

export interface Modulo {
  id: IdModulo;
  nombre: string;
  /** Para qué sirve, en una frase */
  frase: string;
  /** 'pronto': se muestra en la Tienda, pero todavía no se puede agregar */
  estado: 'listo' | 'pronto';
  hace: readonly string[];
  /** Qué datos guarda, dicho claro antes de agregarlo */
  guarda: string;
}

export const MODULOS: readonly Modulo[] = [
  {
    id: 'finanzas',
    nombre: 'Finanzas',
    frase: 'Anota lo que entra y lo que sale, y mira en qué se va la plata.',
    estado: 'listo',
    hace: [
      'Gastos e ingresos, mes por mes',
      'Un límite para cada categoría, con aviso cuando te acercas',
      'Metas de ahorro y deudas, con lo que falta',
      'Tabla de movimientos para abrir en Excel',
    ],
    guarda: 'Lo que tú escribes: montos, categorías, fechas y notas. No se conecta con tu banco ni pide claves.',
  },
  {
    id: 'alimentacion',
    nombre: 'Alimentación',
    frase: 'Comidas, calorías, agua y peso en un solo lugar.',
    estado: 'pronto',
    hace: [
      'Diario de comidas con calorías y nutrientes',
      'Alimentos propios y comidas que repites',
      'Agua, peso y suplementos',
    ],
    guarda: 'Lo que comes, tu peso y tus metas. Son datos de salud: se piden con permiso y se quedan en tu celular.',
  },
];

export const modulo = (id: IdModulo): Modulo => MODULOS.find((m) => m.id === id)!;
export const esModulo = (x: unknown): x is IdModulo => MODULOS.some((m) => m.id === x);
