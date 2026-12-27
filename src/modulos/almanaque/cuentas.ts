import { esFiesta } from '../../base/entender';
import { diasEntre, mayuscula, sumarDias } from '../../base/fechas';
import { cuantos, dinero, enLista } from '../../base/formato';
import type { Colgado } from '../cartelera';
import type { IdModulo } from '../catalogo';
import type { Cara } from '../dibujos/Almanaquito';
import type { Clima } from '../dibujos/Cometa';
import { enRojo, festivo, hojasQueQuedan, nombreDe, proximoFestivo, puente } from './calendario';
import { cosas as cuantasCosas, elDia, minuscula, yaHecho } from './textos';
import type { Cosa, DatosAlmanaque, De, Nota, Sellos } from './tipos';
import { laAnterior, laQueSigue, leToca, tachadaEn } from './veces';

/*
 * Qué va en cada hoja. Nada de esto se guarda: sale de lo que se escribió a lápiz y de lo que los otros módulos dejan
 * ver en la cartelera. Por eso, si allá se paga algo o se corre una fecha, la hoja ya lo sabe.
 */

// ---------- Los otros módulos ----------

/** Ánimo solo pone su sello si la persona lo prende. Los demás, si no lo apaga. */
export const pone = (sellos: Sellos, id: IdModulo): boolean => (id === 'animo' ? sellos.animo === true : sellos[id] !== false);

/** Lo que se ve en la cartelera. null: ningún módulo lo lleva. */
export interface DeOtros {
  pagos: Colgado<'pagos'>;
  tareas: Colgado<'tareas'>;
  hechos: Colgado<'hechos'>;
  movimientos: Colgado<'movimientos'>;
  agua: Colgado<'agua'>;
  comidas: Colgado<'comidas'>;
  cumplidos: Colgado<'cumplidos'>;
  cielos: Colgado<'cielos'>;
  recuerdos: Colgado<'recuerdos'>;
}
export const NADIE: DeOtros = { pagos: null, tareas: null, hechos: null, movimientos: null, agua: null, comidas: null, cumplidos: null, cielos: null, recuerdos: null };

/** Solo lo de los módulos que ponen su sello. */
export const conSello = (o: DeOtros, sellos: Sellos): DeOtros =>
  Object.fromEntries(Object.entries(o).map(([asunto, l]) => [asunto, l && (l as readonly { de: IdModulo }[]).filter((x) => pone(sellos, x.de))])) as unknown as DeOtros;

// ---------- El taco ----------

/** La hoja de encima. Puede ser de un día que ya pasó, si no se arrancó, o la de mañana, si la de hoy ya se arrancó. */
export function laDeEncima(d: DatosAlmanaque, hoy: string): string {
  // Si el celular tuvo mal la fecha se pudieron arrancar hojas que todavía no eran: siguen ahí.
  return !d.pegada || d.pegada > sumarDias(hoy, 1) ? hoy : d.pegada;
}
/** La hoja del día: la de hoy o, si ya se arrancó, la de mañana. Es a la que pasa lo que no se tachó. */
export const laDelDia = (d: DatosAlmanaque, hoy: string): string => {
  const encima = laDeEncima(d, hoy);
  return encima > hoy ? encima : hoy;
};

/** Lo que no se tachó pasa de hoja, menos lo que ya no se puede hacer: lo que tenía hora, lo de cada día y las fiestas. */
const pasa = (n: Nota) => !n.hora && n.repite !== 'dia' && !esFiesta(n.que);

/** Lo escrito a lápiz que sale en una hoja. Con `llega`, también lo que viene de otras. */
function aLapiz(notas: readonly Nota[], hoja: string, llega: boolean): Cosa[] {
  return notas.flatMap((n): Cosa[] => {
    const cosa = (dia: string, hecha: boolean): Cosa[] => [{ id: n.id, de: 'yo', que: n.que, hora: n.hora, hecha, viene: dia < hoja ? dia : '', nota: n }];
    if (leToca(n, hoja)) {
      const en = tachadaEn(n, hoja);
      return en && en > hoja ? [] : cosa(hoja, !!en);
    }
    const antes = laAnterior(n, hoja);
    if (!antes) return [];
    const en = tachadaEn(n, antes);
    if (en) return en === hoja ? cosa(antes, true) : [];
    return llega && pasa(n) ? cosa(antes, false) : [];
  });
}

/** Lo que ponen los otros módulos en una hoja. */
function conTinta(o: DeOtros, hoja: string, llega: boolean): Cosa[] {
  const va = (x: { fecha: string; soloEseDia?: true }) => x.fecha === hoja || (llega && x.fecha < hoja && !x.soloEseDia);
  const cosa = (x: { id: string; de: IdModulo; fecha: string; hora?: string; nombre: string; en?: string }): Cosa => ({
    id: `${x.de} ${x.id}`, de: x.de, que: x.nombre, hora: x.hora ?? '', hecha: false, viene: x.fecha < hoja ? x.fecha : '', ...(!x.fecha && { sinDia: true }), ...(x.en && { en: x.en }),
  });
  return [
    ...(o.pagos ?? []).filter(va).map((p) => ({ ...cosa(p), cuanto: p.monto, ...(p.tipo === 'ingreso' && { entra: true }) })),
    ...(o.tareas ?? []).filter(va).map((t) => ({ ...cosa(t), ...(t.dato && { dato: t.dato }) })),
    ...(o.hechos ?? []).filter((h) => h.fecha === hoja).map((h) => ({ ...cosa(h), id: `${h.de} hecho ${h.id}`, hecha: true })),
  ];
}

/** Primero lo que tiene hora, después lo escrito a lápiz y después los sellos. */
const enOrden = (l: Cosa[]) => {
  const puesto = (c: Cosa) => c.hora || (c.de === 'yo' ? '24' : '25');
  return l.toSorted((a, b) => (puesto(a) < puesto(b) ? -1 : puesto(a) > puesto(b) ? 1 : 0));
};

/** Todo lo que sale por delante de una hoja. */
export function deLaHoja(d: DatosAlmanaque, o: DeOtros, hoja: string, hoy: string): Cosa[] {
  // Lo que viene de antes sale en la de encima y en la del día. En las que faltan no se sabe si va a llegar.
  const llega = hoja === laDeEncima(d, hoy) || hoja === laDelDia(d, hoy);
  return enOrden([...aLapiz(d.notas, hoja, llega), ...conTinta(conSello(o, d.sellos), hoja, llega)]);
}
export const sinTachar = (l: readonly Cosa[]): Cosa[] => l.filter((c) => !c.hecha);

/** Con más de estas, el día viene pesado. */
export const PESADO = 3;
export const esPesado = (l: readonly Cosa[]) => sinTachar(l).length > PESADO;

/** El día que sigue con algo escrito a lápiz. Lo de cada día no cuenta: sería siempre mañana. */
export function loQueSigue(notas: readonly Nota[], hoja: string): string | undefined {
  const dias = notas.flatMap((n) => (n.repite === 'dia' || (!n.repite && n.hechas.length) ? [] : (laQueSigue(n, hoja) ?? [])));
  return dias.length ? dias.reduce((a, b) => (a < b ? a : b)) : undefined;
}

/** Lo que viene escrito a lápiz, por fecha: de lo que se repite, la próxima vez. */
export const loQueViene = (notas: readonly Nota[], desde: string): { nota: Nota; fecha: string }[] =>
  notas
    .flatMap((nota) => {
      const fecha = nota.repite === 'dia' || (!nota.repite && nota.hechas.length) ? undefined : laQueSigue(nota, desde);
      return fecha ? [{ nota, fecha }] : [];
    })
    .sort((a, b) => (a.fecha + (a.nota.hora || '24') < b.fecha + (b.nota.hora || '24') ? -1 : 1));

/** Lo primero que viene después de un día, sea a lápiz o de otro módulo. */
export function loPrimero(d: DatosAlmanaque, todo: DeOtros, desde: string): { que: string; fecha: string } | undefined {
  const o = conSello(todo, d.sellos);
  const [mia] = loQueViene(d.notas, desde);
  const suyas = [...(o.pagos ?? []), ...(o.tareas ?? [])].filter((x) => x.fecha > desde).map((x) => ({ que: x.nombre, fecha: x.fecha }));
  return [...(mia ? [{ que: mia.nota.que, fecha: mia.fecha }] : []), ...suyas].reduce<{ que: string; fecha: string } | undefined>((a, b) => (a && a.fecha <= b.fecha ? a : b), undefined);
}

export interface Dia {
  fecha: string;
  cosas: Cosa[];
}
export const SEMANA = 7;
/** Los siete días que siguen, desde la hoja del día. */
export function laSemana(d: DatosAlmanaque, o: DeOtros, hoy: string): Dia[] {
  const desde = laDelDia(d, hoy);
  return Array.from({ length: SEMANA }, (_, i) => sumarDias(desde, i)).map((fecha) => ({ fecha, cosas: deLaHoja(d, o, fecha, hoy) }));
}

/** La cara que tiene: feliz si ya se hizo todo o es día de fiesta, y colgando si viene pesado. */
export function caraDe(l: readonly Cosa[], fecha: string): Cara {
  if (esPesado(l)) return 'pesado';
  return enRojo(fecha) || (l.length > 0 && !sinTachar(l).length) ? 'feliz' : 'bien';
}

/** Lo que se dice en Inicio: primero lo que tiene hora y no ha pasado; después lo demás. Lo que ya pasó, no. */
export function paraInicio(l: readonly Cosa[], ahora: string): Cosa[] {
  return sinTachar(l).filter((c) => !c.hora || c.hora >= ahora);
}

// ---------- Por detrás: lo que pasó ----------

export interface Linea {
  id: string;
  de: De;
  dice: string;
  /** En qué vista de su módulo está, si no es en la entrada */
  en?: string;
  /** Lo que estaba escrito a lápiz: si se tachó */
  hecha?: boolean;
}

const HIZO: Record<Clima, string> = {
  despejado: 'estuvo despejado', sol: 'hizo sol con viento', neblina: 'hubo neblina', nublado: 'estuvo nublado', ventarron: 'hubo ventarrón', lluvia: 'llovió', tormenta: 'hubo tormenta',
};
/** 'Hizo sol con viento, después estuvo nublado y al final llovió' */
function cieloEnFrase(climas: readonly Clima[]): string {
  const l = climas.filter((c, i) => c !== climas[i - 1]).map((c) => HIZO[c]);
  if (l.length < 3) return mayuscula(l.join(' y después '));
  // De un día con muchas marcas basta con cómo empezó, qué siguió y cómo terminó.
  return mayuscula(`${l[0]}, después ${l[1]} y al final ${l.at(-1)}`);
}

const ML_VASO = 250;
const COMIDAS = { desayuno: 'el desayuno', almuerzo: 'el almuerzo', cena: 'la cena', snacks: 'algo entre comidas' };

/** Cómo fue ese día, contado por los otros módulos y por lo que se escribió. `enPlata` escribe las cifras, o las tapa. */
export function porDetras(d: DatosAlmanaque, todo: DeOtros, hoja: string, enPlata: (n: number) => string = dinero): Linea[] {
  const o = conSello(todo, d.sellos);
  const deEse = <T extends { fecha: string }>(l: readonly T[] | null) => (l ?? []).filter((x) => x.fecha === hoja);
  const l: Linea[] = [];
  const poner = (de: De, id: string, dice: string, en?: string) => l.push({ id: `${de} ${id}`, de, dice, ...(en && { en }) });

  const cielos = deEse(o.cielos).toSorted((a, b) => (a.hora < b.hora ? -1 : 1));
  if (cielos.length) poner(cielos[0].de, 'cielo', cieloEnFrase(cielos.map((c) => c.clima)));

  const plata = deEse(o.movimientos);
  for (const [tipo, uno, varios] of [['ingreso', 'Te entraron', ''], ['gasto', 'Gastaste', 'cosas']] as const) {
    const suyos = plata.filter((m) => m.tipo === tipo);
    const total = suyos.reduce((s, m) => s + m.monto, 0);
    if (suyos.length) poner(suyos[0].de, tipo, `${uno} ${enPlata(total)}${varios && suyos.length > 1 ? ` en ${suyos.length} ${varios}` : ''}`);
  }

  for (const c of deEse(o.cumplidos)) {
    if (c.hechos) poner(c.de, 'cumplidos', c.hechos >= c.total ? (c.total > 1 ? `Cumpliste tus ${c.total} hábitos` : 'Cumpliste tu hábito') : `Cumpliste ${c.hechos} de ${c.total} hábitos`);
  }
  const agua = deEse(o.agua);
  const vasos = Math.floor(agua.reduce((s, a) => s + a.ml, 0) / ML_VASO);
  if (vasos) poner(agua[0].de, 'agua', `Tomaste ${cuantos(vasos, 'vaso', 'vasos')} de agua`);
  const comidas = deEse(o.comidas);
  if (comidas.length) poner(comidas[0].de, 'comidas', `Anotaste ${enLista((['desayuno', 'almuerzo', 'cena', 'snacks'] as const).filter((x) => comidas.some((c) => c.comida === x)).map((x) => COMIDAS[x]))}`);

  // Los pagos ya van en lo que se gastó.
  for (const h of deEse(o.hechos)) if (!plata.some((m) => m.de === h.de)) poner(h.de, h.id, yaHecho(h.nombre), h.en);

  for (const c of aLapiz(d.notas, hoja, false)) {
    if (c.hecha || c.hora || esFiesta(c.que)) l.push({ id: c.id, de: 'yo', dice: c.que, hecha: c.hecha });
  }
  for (const r of deEse(o.recuerdos)) poner(r.de, `recuerdo ${r.id}`, `Guardaste en el paraguas «${r.texto}»`);
  return l;
}

// ---------- Lo que dice al pie ----------

/** Cuántas veces se tuvo que marcar ese día de la semana para decir que «suele»: en días distintos. */
const PARA_DECIR = 4;
/** Se mira el último medio año. */
const SE_MIRA = 182;

/** Cómo suele estar el cielo ese día de la semana, si casi siempre es igual. */
function suele(cielos: NonNullable<DeOtros['cielos']>, hoja: string, hoy: string): 'sol' | 'nubes' | undefined {
  const suyos = cielos.filter((c) => c.fecha < hoy && diasEntre(c.fecha, hoy) <= SE_MIRA && diasEntre(c.fecha, hoja) % 7 === 0);
  if (new Set(suyos.map((c) => c.fecha)).size < PARA_DECIR) return undefined;
  const parte = (climas: Clima[]) => suyos.filter((c) => climas.includes(c.clima)).length / suyos.length;
  return parte(['despejado', 'sol']) >= 0.6 ? 'sol' : parte(['neblina', 'nublado', 'lluvia', 'tormenta']) >= 0.6 ? 'nubes' : undefined;
}

const LARGO_RECUERDO = 90;
const recortar = (t: string) => (t.length > LARGO_RECUERDO ? `${t.slice(0, t.lastIndexOf(' ', LARGO_RECUERDO))}…` : t);

/** Lo que la hoja dice de más, al pie. Una sola cosa: la que más importe ese día. */
export function alPie(d: DatosAlmanaque, todo: DeOtros, hoja: string, hoy: string): string {
  const manana = sumarDias(hoja, 1);
  if (!hojasQueQuedan(hoja)) return `Mañana empieza otro taco: ${hojasQueQuedan(manana) + 1} hojas nuevas`;
  const encima = laDeEncima(d, hoy);
  if (hoja === encima && hoja < hoy) {
    const viejas = diasEntre(encima, hoy);
    return viejas === 1 ? 'Esta es la de ayer. Arráncala y sale la de hoy' : `Hay ${viejas} hojas viejas. De una jalada se van todas`;
  }

  const [fiesta] = loQueViene(d.notas.filter((n) => esFiesta(n.que)), hoja);
  if (fiesta) {
    const [faltan, { que }] = [diasEntre(hoja, fiesta.fecha), fiesta.nota];
    if (faltan <= 7) return `${faltan === 1 ? 'Mañana' : `En ${faltan} días`}${/^(cumplea|aniversario)/i.test(que) ? ` es el ${minuscula(que)}` : `: ${que}`}`;
  }

  if (!puente(hoja)) {
    const p = puente(manana);
    if (p) return `Mañana empieza puente, hasta el ${nombreDe(p[1])}`;
  }
  const fiestaManana = festivo(manana);
  if (fiestaManana) return `Mañana es festivo: ${fiestaManana}`;

  // Lo de Ánimo, si lo dejaron. En las hojas que están lejos no dice nada: todavía no se sabe.
  const { cielos, recuerdos } = conSello(todo, d.sellos);
  if (hoja >= hoy && diasEntre(hoy, hoja) < SEMANA) {
    const como = cielos ? suele(cielos, hoja, hoy) : undefined;
    const dia = nombreDe(hoja).replace(/([^s])$/, '$1s');
    if (como === 'nubes') return `Los ${dia} se te suelen nublar. Déjalo liviano`;
    const viejos = (recuerdos ?? []).filter((r) => diasEntre(r.fecha, hoy) > 6);
    const cual = diasEntre('2020-01-01', hoja);
    if (viejos.length && (!como || cual % 2)) return `En el paraguas guardaste «${recortar(viejos[cual % viejos.length].texto)}»`;
    if (como === 'sol') return `Los ${dia} suele hacerte sol`;
  }
  const f = proximoFestivo(hoja);
  return `El próximo festivo es ${elDia(f.fecha, hoja)}: ${f.nombre}`;
}

/** Lo que se dice al arrancar: 'Pasan 2 cosas al sábado' */
export function loQuePasa(cosas: readonly Cosa[], hoja: string, hoy: string): string {
  const n = cosas.filter((c) => c.viene && !c.hecha).length;
  return n ? `${n === 1 ? 'Pasa' : 'Pasan'} ${cuantasCosas(n)} ${hoja === hoy ? 'a hoy' : `al ${nombreDe(hoja)}`}` : 'Hoja arrancada';
}
