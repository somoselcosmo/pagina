/*
 * El catálogo de la Tienda. Para agregar un módulo nuevo: ponerlo aquí, hacer su dibujo en src/modulos/dibujos,
 * escoger sus colores en src/modulos/colores.css y conectarlo en src/App.tsx.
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
      'Gastos e ingresos, mes por mes, y cuánto te queda para cada día',
      'Un tope para el mes y un límite para cada categoría, con aviso cuando te acercas',
      'Pagos fijos: te recuerda cuándo tocan y los anotas con un toque',
      'Cuentas separadas: efectivo, banco, ahorros o tarjeta',
      'Metas de ahorro y deudas, con lo que falta',
      'Tabla de movimientos para abrir en Excel',
    ],
    guarda: 'Lo que tú escribes: montos, categorías, fechas, notas y los nombres de tus cuentas, metas y deudas. No se conecta con tu banco ni pide claves.',
  },
  {
    id: 'alimentacion',
    nombre: 'Alimentación',
    frase: 'Anota lo que comes y mira cómo van tus calorías, el agua y el peso.',
    estado: 'listo',
    hace: [
      'Diario de comidas, con más de 100 alimentos y platos colombianos',
      'Tu meta de calorías, que sale de tu peso, tu altura, tu edad y tu ejercicio',
      'Agua, peso y suplementos',
      'Tus propios alimentos, con los datos de la etiqueta',
      'Tu progreso de la semana',
    ],
    guarda: 'Lo que comes, el agua, los suplementos, tu peso y los datos con que se calcula tu meta. Son datos de salud: se quedan en tu celular y los puedes borrar cuando quieras.',
  },
];

export const modulo = (id: IdModulo): Modulo => MODULOS.find((m) => m.id === id)!;
export const esModulo = (x: unknown): x is IdModulo => MODULOS.some((m) => m.id === x);
