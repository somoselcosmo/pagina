import { fechaDe, sumarDias } from '../../base/fechas';
import { decimal, redondo } from './porciones';
import { COMIDAS } from './tipos';
import type {
  Actividad, Alimento, Comida, Cuerpo, DatosAlimentacion, Nutrientes, Objetivo, PorDia, Registro, Ritmo, Sexo,
} from './tipos';

/** Todas las cuentas de Alimentación. No guardan ni cambian nada. Son las mismas de Avocado. */

// ---------- Lo que se comió ----------

const CERO: Nutrientes = { kcal: 0, proteinas: 0, carbohidratos: 0, grasas: 0 };

export const sumar = (l: readonly Nutrientes[]): Nutrientes =>
  l.reduce<Nutrientes>(
    (t, n) => ({
      kcal: t.kcal + n.kcal,
      proteinas: t.proteinas + n.proteinas,
      carbohidratos: t.carbohidratos + n.carbohidratos,
      grasas: t.grasas + n.grasas,
    }),
    CERO,
  );

const porVeces = (n: Nutrientes, veces: number): Nutrientes => ({
  kcal: n.kcal * veces,
  proteinas: n.proteinas * veces,
  carbohidratos: n.carbohidratos * veces,
  grasas: n.grasas * veces,
});

/** Lo que aportan esos gramos de un alimento (sus valores son por 100 g). */
export const nutrientesDe = (a: Nutrientes, gramos: number) => porVeces(a, gramos / 100);

/** Los registros de un día, en el orden en que se anotaron. */
export const delDia = (d: DatosAlimentacion, fecha: string) => d.registros.filter((r) => r.fecha === fecha);

/** La comida que se propone al anotar: hoy, según la hora; otro día, la primera que esté vacía. */
export function comidaSugerida(d: DatosAlimentacion, fecha: string, hoy: string, hora: number): Comida {
  if (fecha === hoy) return hora < 4 ? 'snacks' : hora < 11 ? 'desayuno' : hora < 16 ? 'almuerzo' : hora < 18 ? 'snacks' : 'cena';
  const llenas = new Set(delDia(d, fecha).map((r) => r.comida));
  return COMIDAS.find((c) => !llenas.has(c.id))?.id ?? 'snacks';
}

export interface ResumenDia {
  fecha: string;
  total: Nutrientes;
  comidas: { comida: Comida; registros: Registro[]; total: Nutrientes }[];
  /** Hay algo de comer anotado */
  anotado: boolean;
}

export function resumenDia(d: DatosAlimentacion, fecha: string): ResumenDia {
  const l = delDia(d, fecha);
  return {
    fecha,
    total: sumar(l),
    comidas: COMIDAS.map(({ id }) => {
      const registros = l.filter((r) => r.comida === id);
      return { comida: id, registros, total: sumar(registros) };
    }),
    anotado: l.length > 0,
  };
}

/** Los días con algo de comer anotado. */
export const diasAnotados = (d: DatosAlimentacion) => new Set(d.registros.map((r) => r.fecha));

/** Días seguidos hasta hoy; si hoy todavía no, hasta ayer: el día no se ha acabado. */
export function racha(tiene: (fecha: string) => boolean, hoy: string): number {
  let dia = tiene(hoy) ? hoy : sumarDias(hoy, -1);
  let n = 0;
  while (tiene(dia)) {
    n++;
    dia = sumarDias(dia, -1);
  }
  return n;
}

export interface UltimosDias {
  dias: ResumenDia[];
  /** Cuántos de esos días tienen algo anotado */
  anotados: number;
  /** Lo que se comió en promedio cada día anotado, o null si no hay ninguno */
  promedio: Nutrientes | null;
}

/** Los últimos 7 días, de hace seis hasta hoy. */
export function ultimosDias(d: DatosAlimentacion, hoy: string, n = 7): UltimosDias {
  const dias = Array.from({ length: n }, (_, i) => resumenDia(d, sumarDias(hoy, i - n + 1)));
  const anotados = dias.filter((x) => x.anotado);
  return {
    dias,
    anotados: anotados.length,
    promedio: anotados.length ? porVeces(sumar(anotados.map((x) => x.total)), 1 / anotados.length) : null,
  };
}

// ---------- La meta ----------

const FACTOR: Record<Actividad, number> = { sedentario: 1.2, ligero: 1.375, moderado: 1.55, activo: 1.725, muy_activo: 1.9 };
const AJUSTE_SUBIR: Record<Ritmo, number> = { despacio: 0.1, rapido: 0.2 };
const MINIMO: Record<Sexo, number> = { hombre: 1500, mujer: 1200 };
/** Debajo de esto, una meta puesta a mano lleva un aviso. */
export const META_BAJA = 1200;
export const MAYOR_DE_EDAD = 18;

/** Cuánto se cambian las calorías por el objetivo: 0,1 es un 10 % más. */
export const ajuste = (objetivo: Objetivo, ritmo: Ritmo) =>
  objetivo === 'bajar' ? -0.2 : objetivo === 'subir' ? AJUSTE_SUBIR[ritmo] : 0;

/** Años cumplidos en una fecha. */
export function edad(nacimiento: string, hoy: string): number {
  const [n, h] = [fechaDe(nacimiento), fechaDe(hoy)];
  const falta = h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate());
  return h.getFullYear() - n.getFullYear() - (falta ? 1 : 0);
}

export interface Calculo {
  /** Lo que gasta el cuerpo en reposo (fórmula de Mifflin-St Jeor) */
  reposo: number;
  /** Lo que gasta en el día, con el ejercicio */
  gasto: number;
  kcal: number;
  /** Se subió hasta el mínimo de seguridad */
  minimo: boolean;
}

/** La meta que sale de la fórmula. null si es menor de edad: la fórmula es para adultos. */
export function calcular(c: Cuerpo, pesoKg: number, hoy: string): Calculo | null {
  const anios = edad(c.nacimiento, hoy);
  if (anios < MAYOR_DE_EDAD) return null;
  const reposo = 10 * pesoKg + 6.25 * c.alturaCm - 5 * anios + (c.sexo === 'hombre' ? 5 : -161);
  const gasto = reposo * FACTOR[c.actividad];
  const conAjuste = gasto * (1 + ajuste(c.objetivo, c.ritmo));
  return {
    reposo: Math.round(reposo),
    gasto: Math.round(gasto),
    kcal: Math.round(Math.max(MINIMO[c.sexo], conAjuste)),
    minimo: conAjuste < MINIMO[c.sexo],
  };
}

/**
 * Reparte las calorías. Con el peso: 1,8 g de proteína por kilo, 25 % de grasas y el resto,
 * carbohidratos. Sin el peso: 20 % de proteína, 25 % de grasas y 55 % de carbohidratos.
 */
export function repartir(kcal: number, pesoKg: number | null): Omit<Nutrientes, 'kcal'> {
  const proteinas = pesoKg === null ? (kcal * 0.2) / 4 : 1.8 * pesoKg;
  const grasas = (kcal * 0.25) / 9;
  const carbohidratos = Math.max(0, (kcal - proteinas * 4 - grasas * 9) / 4);
  return { proteinas: Math.round(proteinas), carbohidratos: Math.round(carbohidratos), grasas: Math.round(grasas) };
}

export interface MetaDia extends Nutrientes {
  /** La puso la persona a mano */
  aMano: boolean;
}

/** La meta de cada día, o null si no hay: ni a mano ni con qué calcularla. */
export function metaDe(d: DatosAlimentacion, hoy: string): MetaDia | null {
  const kg = pesoDe(d, hoy);
  const kcal = d.metaKcal ?? (d.cuerpo && kg !== null ? calcular(d.cuerpo, kg, hoy)?.kcal : null);
  return kcal ? { kcal, ...repartir(kcal, kg), aMano: d.metaKcal !== null } : null;
}

/** Cuánto falta para la meta del día, sin regaños si uno se pasó. */
export function loQueQueda(kcal: number, meta: number, yaPaso = false): string {
  const faltan = meta - kcal;
  if (faltan === 0) return 'Justo en la meta';
  if (faltan < 0) return `${redondo(-faltan)} kcal por encima de la meta`;
  return `${yaPaso ? 'Quedaron' : 'Te quedan'} ${redondo(faltan)} kcal`;
}

/** Las baldosas de la fila que muestra cómo va el día. */
export const BALDOSAS = 16;

/** Cuántas van puestas: siempre enteras, y la fila solo se completa al llegar a la meta. Sin meta se ve completa. */
export const baldosasPuestas = (kcal: number, meta: number | null) =>
  meta === null ? BALDOSAS : kcal <= 0 ? 0 : Math.min(BALDOSAS, Math.max(1, Math.floor((kcal / meta) * BALDOSAS)));

/** Reparto orientativo de las calorías del día entre las comidas. */
export const REPARTO: Record<Comida, number> = { desayuno: 0.25, almuerzo: 0.35, cena: 0.25, snacks: 0.15 };

/** Más o menos cuántos kilos se suben al mes comiendo esas calorías de más cada día (7.700 por kilo), de a medio kilo. */
export const kilosAlMes = (kcalDeMas: number) => Math.max(0.5, Math.round(((kcalDeMas * 30) / 7700) * 2) / 2);

// ---------- Agua ----------

export const VASO = 250;
/** Los vasos de una meta puesta a mano: de 1 a 5 litros. */
export const VASOS = { min: 4, max: 20 } as const;
/** Lo más que se puede anotar en un día: 10 litros. */
export const TOPE_AGUA = 10_000;
/** La meta si no hay peso con qué calcularla: 8 vasos. */
const AGUA_SIN_PESO = 8 * VASO;

/** Unos 35 ml por cada kilo, en vasos enteros y entre 6 y 16. Es una cuenta aproximada. */
export const aguaDe = (pesoKg: number | null) =>
  pesoKg === null ? AGUA_SIN_PESO : Math.min(16, Math.max(6, Math.round((pesoKg * 35) / VASO))) * VASO;

export const metaAgua = (d: DatosAlimentacion, hoy: string) => d.metaAguaMl ?? aguaDe(pesoDe(d, hoy));

/** '3 de 8 vasos' */
export const enVasos = (d: DatosAlimentacion, fecha: string, hoy: string) =>
  `${decimal((d.agua[fecha] ?? 0) / VASO)} de ${Math.round(metaAgua(d, hoy) / VASO)} vasos`;

// ---------- Peso ----------

export interface PesoDia {
  fecha: string;
  kg: number;
}

/** Los pesos anotados, del más viejo al más nuevo. */
export const listaPesos = (pesos: PorDia<number>): PesoDia[] =>
  Object.entries(pesos)
    .map(([fecha, kg]) => ({ fecha, kg }))
    .sort((a, b) => (a.fecha < b.fecha ? -1 : 1));

/** El más reciente hasta hoy. Uno con fecha futura (el celular con mal la fecha) solo cuenta si no hay otro. */
export const ultimoPeso = (l: PesoDia[], hoy: string): PesoDia | undefined => l.findLast((p) => p.fecha <= hoy) ?? l.at(-1);

/** El peso con el que se hacen las cuentas, o null si no lo ha dado. */
export const pesoDe = (d: DatosAlimentacion, hoy: string): number | null => ultimoPeso(listaPesos(d.pesos), hoy)?.kg ?? d.cuerpo?.pesoKg ?? null;

/** «1,2 kg menos», «0,3 kg más» o «Igual», para comparar dos pesos. */
export function diferenciaPeso(kg: number): string {
  const n = Math.round(Math.abs(kg) * 10) / 10;
  return n === 0 ? 'Igual' : `${decimal(n)} kg ${kg < 0 ? 'menos' : 'más'}`;
}

export const DIAS_GRAFICA = 90;

/** Los de los últimos 3 meses, para la gráfica. */
export const pesosRecientes = (l: PesoDia[], hoy: string) => {
  const desde = sumarDias(hoy, 1 - DIAS_GRAFICA);
  return l.filter((p) => p.fecha >= desde && p.fecha <= hoy);
};

/** Marcas redondas para el eje del peso. No empieza en 0: lo que importa es cómo cambia. */
export function escalaPeso(valores: number[]): number[] {
  const [min, max] = [Math.min(...valores), Math.max(...valores)];
  const paso = [0.5, 1, 2, 5, 10].find((p) => Math.max(max - min, 1) / p <= 4) ?? 10;
  let desde = Math.floor(min / paso);
  let hasta = Math.ceil(max / paso);
  // Con un solo tramo la línea queda pegada a los bordes: se abre uno arriba y otro abajo.
  if (hasta - desde < 2) {
    desde--;
    hasta++;
  }
  return Array.from({ length: hasta - desde + 1 }, (_, i) => (desde + i) * paso);
}

// ---------- Suplementos ----------

export const tomado = (tomas: PorDia<string[]>, fecha: string, id: string) => tomas[fecha]?.includes(id) ?? false;

// ---------- Para comparar al traer los datos ----------

export interface Totales {
  registros: number;
  /** Suma de las calorías de todo el diario */
  kcal: number;
  primera: string;
  ultima: string;
  propios: number;
  /** Días con agua anotada */
  agua: number;
  pesos: number;
  suplementos: number;
}

export function totales(d: DatosAlimentacion): Totales {
  const fechas = d.registros.map((r) => r.fecha).sort();
  return {
    registros: d.registros.length,
    kcal: sumar(d.registros).kcal,
    primera: fechas[0] ?? '',
    ultima: fechas.at(-1) ?? '',
    propios: d.propios.length,
    agua: Object.keys(d.agua).length,
    pesos: Object.keys(d.pesos).length,
    suplementos: d.suplementos.length,
  };
}

/** Un alimento armado con lo que quedó en el diario, para los que ya no están en la lista. */
export function alimentoDe(r: Registro): Alimento {
  return {
    id: r.alimentoId,
    nombre: r.nombre,
    categoria: '',
    ...porVeces(r, 100 / r.gramos),
    porciones: r.porcion === 'g' ? [] : [{ nombre: r.porcion, gramos: r.gramos / r.cantidad }],
  };
}
