/*
 * Lo que los módulos se pueden contar entre ellos, asunto por asunto. Un asunto no es de nadie: lo cuelga en la
 * cartelera (cartelera.ts) el módulo que lo lleve, y pueden ser varios. Así, uno nuevo se une sin tocar los demás.
 *
 * Cada cosa lleva un id que no cambia y, si pasó un día, su fecha: con eso, un módulo que estaba cerrado se pone al día.
 */

/** Solo textos, números y sí o no: se puede comparar y guardar, y por ahí nadie llega a los datos del otro módulo. */
type Cosa<X extends Record<string, string | number | boolean>> = Readonly<{ id: string } & X>;

export interface Asuntos {
  /** La plata que salió o entró. Pasarla de una cuenta a otra no cuenta. */
  movimientos: Cosa<{ fecha: string; tipo: 'gasto' | 'ingreso'; monto: number; categoria: string; nota: string }>;
  /** Cómo va este mes cada categoría que tiene límite de gasto. `queda` es negativo si ya se pasó. */
  limites: Cosa<{ categoria: string; limite: number; gastado: number; queda: number }>;
  /** Lo que viene por pagar o por recibir: de cada uno, la próxima fecha o, si hay atrasadas, la más vieja. */
  pagos: Cosa<{ fecha: string; nombre: string; tipo: 'gasto' | 'ingreso'; monto: number }>;

  // Los que siguen son datos de salud: el módulo que los mire lo dice en la Tienda.
  /** Lo que se comió */
  comidas: Cosa<{ fecha: string; comida: 'desayuno' | 'almuerzo' | 'cena' | 'snacks'; nombre: string; gramos: number; kcal: number }>;
  /** El agua de cada día */
  agua: Cosa<{ fecha: string; ml: number }>;
  /** El peso de cada día en que se anotó */
  peso: Cosa<{ fecha: string; kg: number }>;
}

export type Asunto = keyof Asuntos;

interface Colgar<D, T extends Asunto> {
  de(datos: D, hoy: string): Asuntos[T][];
}
/** Lo que cuelga un módulo: cómo sale cada asunto de sus datos. Va en su ficha. */
export type Comparte<D> = { [T in Asunto]?: Colgar<D, T>['de'] };
