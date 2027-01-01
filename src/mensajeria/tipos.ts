/* Las palabras de Mensajería: qué se puede anotar, y qué se sabe de la persona al leer lo que escribió. */
import type { DatosAlimentacion } from '../modulos/alimentacion/tipos';
import type { DatosAlmanaque, Repite } from '../modulos/almanaque/tipos';
import type { DatosAnimo, Que as QueTrae } from '../modulos/animo/tipos';
import type { Ejercicio } from '../modulos/asuntos';
import type { DatosCasa, IdCosa } from '../modulos/casa/tipos';
import type { IdModulo } from '../modulos/catalogo';
import type { Clima } from '../modulos/dibujos/Cometa';
import type { DatosEstanteria, IdClase } from '../modulos/estanteria/tipos';
import type { DatosFinanzas } from '../modulos/finanzas/tipos';
import type { DatosHabitos } from '../modulos/habitos/tipos';
import type { Entendido } from '../modulos/mercado/entender';
import type { DatosMercado } from '../modulos/mercado/tipos';
import type { DatosSalud } from '../modulos/salud/tipos';
import type { Numero } from './frase';

export type Dato =
  /** `fijo`: es uno de los pagos fijos que faltaban por anotar */
  | { que: 'gasto' | 'ingreso'; monto: number; nota: string; categoria: string; cuenta: string; fijo?: { id: string; fecha: string } }
  /** Un pago de una deuda que ya estaba. `debia` es lo que faltaba antes de este pago, y `tambien`, si cuenta como gasto o ingreso */
  | { que: 'abono'; id: string; quien: string; tipo: 'debo' | 'medeben'; monto: number; debia: number; tambien: boolean }
  | { que: 'deuda'; tipo: 'debo' | 'medeben'; monto: number; quien: string }
  | { que: 'ahorro'; monto: number; meta: string; nombre: string }
  | { que: 'retiro'; monto: number; de: string; a: string }
  | { que: 'agua'; vasos: number }
  | { que: 'comida'; comida: 'desayuno' | 'almuerzo' | 'cena' | 'snacks'; platos: { id: string; cantidad: number }[]; sinEncontrar: string[] }
  | { que: 'peso'; kg: number }
  | { que: 'mover'; cual: Ejercicio; min: number }
  | { que: 'senti'; texto: string }
  | { que: 'medida'; cual: 'pulso' | 'cintura'; valor: number }
  | { que: 'cita'; con: string; hora: string }
  | { que: 'remedio'; id: string; nombre: string }
  /** Como en Salud: minutos desde la medianoche del día en que se despertó, que es la fecha del encargo */
  | { que: 'noche'; dormi: number; desperto: number }
  /** `clima` va vacío mientras no se escoge */
  | { que: 'cielo'; clima: Clima | ''; punto: { viento: number; altura: number }; trae: QueTrae[]; texto: string }
  | { que: 'diario'; texto: string }
  /** `nueva`: es de las que Casa conoce, y no estaba */
  | { que: 'hecho'; id: string; nombre: string; nueva?: { cosa: IdCosa; cada: number } }
  | { que: 'cai'; id: string; nombre: string }
  | { que: 'falta'; cosas: Entendido[] }
  | { que: 'llevo'; ids: string[]; nombres: string[] }
  | { que: 'nota'; texto: string; hora: string; repite: '' | Repite; dias: number[] }
  | { que: 'libro'; paso: 'acabe' | 'empece' | 'pila' | 'voy'; id: string; titulo: string; clase: IdClase; va: number };

export interface Encargo {
  id: string;
  /** De dónde a dónde va en la frase */
  i: number;
  f: number;
  a: IdModulo;
  dato: Dato;
  fecha: string;
  /** Lo que la app supuso, para decirlo */
  supuse?: string;
  /** Lo sabe porque la persona se lo enseñó */
  aprendido?: true;
  /** Es de un módulo que la persona no tiene */
  sinAgregar?: true;
}
/** Lo que se entendió de un pedazo, sin decir todavía de cuál. */
export type Sale = Omit<Encargo, 'id' | 'i' | 'f'>;
export interface Suelto {
  id: string;
  i: number;
  f: number;
  texto: string;
}

/** De las que se pueden anotar, cuál es. Una deuda es dos: lo que me deben y lo que debo. */
export type Clase = Exclude<Dato['que'], 'deuda'> | 'medeben' | 'debo';
export const claseDe = (x: Dato): Clase => (x.que === 'deuda' ? x.tipo : x.que);

/** Lo que la persona le enseñó: qué es, y lo que siempre lleva igual. */
export interface Ensenado {
  /** Con las palabras que usó, para poder mostrárselo */
  dicho: string;
  a: IdModulo;
  clase: Clase;
  pone: Partial<Dato>;
}

export interface Contexto {
  hoy: string;
  /** 'HH:MM' */
  ahora: string;
  finanzas: DatosFinanzas;
  alimentacion: DatosAlimentacion;
  mercado: DatosMercado;
  habitos: DatosHabitos;
  animo: DatosAnimo;
  casa: DatosCasa;
  almanaque: DatosAlmanaque;
  estanteria: DatosEstanteria;
  salud: DatosSalud;
  /** Los que la persona tiene */
  modulos: readonly IdModulo[];
  aprendido: ReadonlyMap<string, Ensenado>;
}

/** Un pedazo de la frase. */
export interface Trozo {
  i: number;
  f: number;
  t: string;
  p: string;
  nums: Numero[];
  verbos: string[];
  /** Empieza con algo que se reconoce, no solo después de una «y» */
  abre: boolean;
  /** Lo que hizo otra persona, o cómo estaba: no es de uno */
  otro: boolean;
  /** «No caminé», «casi compro», «se me olvidó tender la cama»: no se hizo */
  no: boolean;
}
