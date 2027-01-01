/*
 * Lo que los módulos se pueden contar entre ellos, asunto por asunto. Un asunto no es de nadie: lo cuelga en la
 * cartelera (cartelera.ts) el módulo que lo lleve, y pueden ser varios. Así, uno nuevo se une sin tocar los demás.
 *
 * Cada cosa lleva un id que no cambia y, si pasó un día, su fecha: con eso, un módulo que estaba cerrado se pone al día.
 */
import type { Clima } from './dibujos/Cometa';

/** Solo textos, números y sí o no: se puede comparar y guardar, y por ahí nadie llega a los datos del otro módulo. */
type Cosa<X extends Record<string, string | number | boolean>> = Readonly<{ id: string } & X>;

/** En qué vista del módulo se ve, si no es en su entrada. */
type EnVista = { readonly en?: string };

/** Lo que se hace para moverse. `otro` es ejercicio, sin decir cuál */
export type Ejercicio = 'caminar' | 'correr' | 'bici' | 'bailar' | 'futbol' | 'gimnasio' | 'casa' | 'nadar' | 'otro';

export interface Asuntos {
  /** La plata que salió o entró. Pasarla de una cuenta a otra no cuenta. `cuenta` es el id de una de las de «cuentas», o '' */
  movimientos: Cosa<{ fecha: string; tipo: 'gasto' | 'ingreso'; monto: number; categoria: string; nota: string; cuenta: string }>;
  /** Cómo va este mes cada categoría que tiene límite de gasto. `queda` es negativo si ya se pasó. */
  limites: Cosa<{ categoria: string; limite: number; gastado: number; queda: number }>;
  /** Lo que viene por pagar o por recibir: de cada uno, la próxima fecha o, si hay atrasadas, la más vieja. */
  pagos: Cosa<{ fecha: string; nombre: string; tipo: 'gasto' | 'ingreso'; monto: number }>;
  /** Dónde está la plata, si está separada. Sin decir cuánta hay. */
  cuentas: Cosa<{ nombre: string; clase: 'efectivo' | 'banco' | 'ahorro' | 'tarjeta' }>;
  /** Lo que hay que hacer, con el día en que toca o en que tocaba, o '' si no tiene uno. `dato` es algo más que se sabe: «12 cosas», o ''. `hora`: '15:00', si tiene una. `soloEseDia`: si no se hizo, ya no se hace */
  tareas: Cosa<{ fecha: string; nombre: string; dato: string }> & EnVista & { readonly hora?: string; readonly soloEseDia?: true };
  /** Lo que ya se hizo, el día en que se hizo. El nombre es el mismo que tenía cuando faltaba: «Lavar el tanque» */
  hechos: Cosa<{ fecha: string; nombre: string }> & EnVista;
  /** Cada cosa que se compró para la casa, como se llama en la lista, y el día. Las de una compra comparten `compra`. De la más vieja a la más nueva */
  comprado: Cosa<{ fecha: string; nombre: string; compra: string }>;
  /** De los hábitos que tocaban cada día, cuántos se cumplieron. Sin decir cuáles. */
  cumplidos: Cosa<{ fecha: string; hechos: number; total: number }>;
  /** Los vasos de agua que la persona se propuso tomar al día, desde un día y hasta antes de otro, o '' si sigue. Los días en pausa no salen */
  vasos: Cosa<{ desde: string; hasta: string; meta: number }>;
  /** Cuántos días por semana piensa hacer ejercicio, y con cuántos hábitos. Sin decir cuáles. Vacío si no se propuso */
  planDeEjercicio: Cosa<{ dias: number; habitos: number }>;
  /** Los hábitos de dormir. Lo que piden sale de su nombre (dormir.ts). `unido`: se marca solo con las noches que se anotan */
  habitosDeSueno: Cosa<{ nombre: string; unido: boolean }>;

  // Los que siguen son datos de salud: el módulo que los mire lo dice en su ficha, en `guarda`.
  /** Lo que se comió */
  comidas: Cosa<{ fecha: string; comida: 'desayuno' | 'almuerzo' | 'cena' | 'snacks'; nombre: string; gramos: number; kcal: number }>;
  /** El agua de cada día */
  agua: Cosa<{ fecha: string; ml: number }>;
  /** El peso de cada día en que se anotó */
  peso: Cosa<{ fecha: string; kg: number }>;
  /** Lo que quiere con su peso */
  metaDePeso: Cosa<{ quiere: 'subir' | 'mantener' | 'bajar' }>;
  /** Los suplementos que toma. `cantidad` es como la escribió, «5 g», o '' */
  suplementos: Cosa<{ nombre: string; cantidad: string }>;
  /** El ejercicio que se hizo. `min` es 0 si no se sabe cuánto. `deHabito`: está como lo dejó el hábito que lo marcó, y su id es el del encargo */
  ejercicio: Cosa<{ fecha: string; que: Ejercicio; min: number; deHabito: boolean }>;
  /** En las cuatro semanas completas de antes, cuántos días se movió. Las que no se saben no salen: no anotar no es lo mismo que no moverse */
  movidos: Cosa<{ semana: string; dias: number }>;
  /** Cada noche: cuánto durmió y a qué hora se durmió, en minutos. La fecha es la del día en que se despertó, y `dormi` se cuenta desde la medianoche de ese día: las 11 de la noche son -60 */
  noches: Cosa<{ fecha: string; min: number; dormi: number }>;
  /** Cuánto quiere dormir, y antes de qué hora tendría que dormirse para eso. `antes`, como `dormi` */
  metaDeSueno: Cosa<{ min: number; antes: number }>;
  /** Lo que da la meta de comida según los días de ejercicio por semana, de `desde` a `hasta`. `es`, la que tiene ahora; `vista`, el día en que contestó si la cambiaba, o ''. Si la puso a mano, no hay */
  metasDeComida: Cosa<{ desde: number; hasta: number; kcal: number; es: boolean; vista: string }>;

  // Lo de Ánimo se comparte como lo demás. Quien lo mire de seguido, como Almanaque y la cosecha, deja apagarlo.
  /** Cómo estaba el cielo de Ánimo cada vez que se marcó. `hora` es '' si se marcó otro día, de memoria */
  cielos: Cosa<{ fecha: string; hora: string; clima: Clima }>;
  /** Lo que se guardó en el paraguas de Ánimo */
  recuerdos: Cosa<{ fecha: string; texto: string }>;
}

export type Asunto = keyof Asuntos;
export type ClaseCuenta = Asuntos['cuentas']['clase'];

interface Colgar<D, T extends Asunto> {
  de(datos: D, hoy: string): Asuntos[T][];
}
/** Lo que cuelga un módulo: cómo sale cada asunto de sus datos. Va en su ficha. */
export type Comparte<D> = { [T in Asunto]?: Colgar<D, T>['de'] };

/**
 * Lo que un módulo le puede pedir a otro que anote (encargos.ts). Es lo único que uno puede poner en lo de otro, y solo
 * porque la persona lo pidió. Quien lo recibe lo anota a su manera, como si se hubiera escrito ahí.
 */
export interface Encargos {
  /** Plata que se gastó. `cuenta` es el id de una de las de «cuentas», o '' si no se escogió. */
  gasto: Cosa<{ fecha: string; monto: number; categoria: string; nota: string; cuenta: string }>;
  /** Cosas que hay que comprar, como las escribiría una persona: una por renglón, y el nombre del pasillo con dos puntos. */
  porComprar: Cosa<{ lista: string }>;
  /** Los vasos de agua que van en un día: queda con esos, no se suman. */
  agua: Cosa<{ fecha: string; vasos: number }>;
  /** Un hábito de hacer ejercicio, que se marcó o se devolvió. El id es del hábito y del día. `min` es 0 si no dice cuánto */
  ejercicio: Cosa<{ fecha: string; que: Ejercicio; min: number; hecho: boolean }>;
  /** Una noche, como en «noches». `desperto` también se cuenta desde la medianoche del día en que se despertó, que es `fecha` */
  noche: Cosa<{ fecha: string; dormi: number; desperto: number }>;
  /** Cuánto quiere dormir, en minutos */
  metaDeSueno: Cosa<{ min: number }>;
  /** Un hábito de dormir que se marca solo con las noches: el que ya hay, o uno nuevo. Si su nombre dice cuántas horas, queda con estas */
  habitoDeSueno: Cosa<{ min: number; fecha: string }>;
  /** Cuántos días por semana va a hacer ejercicio, desde `fecha` */
  planDeEjercicio: Cosa<{ dias: number; fecha: string }>;
  /** Con cuántos días de ejercicio cuenta la meta de comida. `nivel` es el id de una de las «metasDeComida»: si es la misma, la persona contestó que la deja así. `plan` son los días que pensaba hacer: contestó por los que de verdad hace, y ese plan ya no se le pregunta */
  metaDeComida: Cosa<{ nivel: string; fecha: string; plan: number }>;
}

export type Encargo = keyof Encargos;

interface Recibir<D, E extends Encargo> {
  anotar(datos: D, x: Encargos[E]): D;
  /** Lo quita, si sigue ahí. `antes` y `despues` son los datos suyos cuando lo anotó: lo que se haya hecho luego queda igual. */
  quitar(datos: D, x: Encargos[E], antes: D, despues: D): D;
}
/** Los encargos que recibe un módulo. Va en su ficha. */
export type Recibe<D> = { [E in Encargo]?: Recibir<D, E> };
