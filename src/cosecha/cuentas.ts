import type { DatosModulos } from '../base/copia';
import { diaSemana, diasDelMes, mesDe, MESES, mayuscula, nombreMes, sumarDias, sumarMeses } from '../base/fechas';
import { cuantos, hm } from '../base/formato';
import type { Asunto, Asuntos, Ejercicio } from '../modulos/asuntos';
import { modulo, MODULOS, type IdModulo } from '../modulos/catalogo';
import type { IdClase } from '../modulos/estanteria/tipos';
import { QUE } from '../modulos/salud/ques';
import { corazonadaDe } from './corazonada';
import { frascoDe, LARGO, NOMBRE_DE_REPUESTO, type DatosCosecha, type Distinto, type Foto, type Frasco, type Nombre } from './guardado';
import { delPlato, elPlato } from './platos';

/** De dónde salen las cuentas. */
export interface Fuente {
  datos: DatosModulos;
  /** Los que están descargados: de los demás no se cuenta nada */
  modulos: readonly IdModulo[];
  /** Lo que se ha cocinado, «2026-12-28 ajiaco» */
  platos: readonly string[];
  /** El mes en que se empezó a usar la app */
  empezo: string;
  hoy: string;
}

/** Con menos días anotados que estos, no hay cosecha. */
export const MINIMO = 5;

const yaHechas = new WeakMap<Fuente, Map<string, unknown>>();
/** Lo que se cuenta una sola vez, aunque lo pidan varios. */
function unaVez<T>(f: Fuente, que: string, hacer: () => T): T {
  if (!yaHechas.has(f)) yaHechas.set(f, new Map());
  const hay = yaHechas.get(f)!;
  if (!hay.has(que)) hay.set(que, hacer());
  return hay.get(que) as T;
}
/** Si lo de un módulo falla, la cosecha sale con lo de los demás. */
function sinFallar<T>(id: IdModulo, hacer: () => T[]): T[] {
  try {
    return hacer();
  } catch (e) {
    console.error(`Lo que «${id}» cuenta para la cosecha falló:`, e);
    return [];
  }
}

/** Lo que cuelgan de un asunto los módulos descargados. */
export const asunto = <T extends Asunto>(f: Fuente, que: T): readonly Asuntos[T][] =>
  unaVez(f, que, () => MODULOS.filter((m) => f.modulos.includes(m.id) && m.comparte?.[que]).flatMap((m) => sinFallar(m.id, () => m.comparte![que]!(f.datos[m.id], f.hoy) as Asuntos[T][])));

/** Los días anotados en cada módulo. */
const diasDeCada = (f: Fuente) =>
  unaVez(f, 'dias', () =>
    MODULOS.filter((m) => f.modulos.includes(m.id)).map((m) => {
      const suyos = sinFallar(m.id, () => [...m.panal.dias(f.datos[m.id])]);
      const cocinados = m.id === 'alimentacion' ? f.platos.map((x) => x.slice(0, 10)) : [];
      // De un libro que se leyó hace años puede que solo se sepa el año.
      return { id: m.id, dias: new Set([...suyos, ...cocinados].filter((d) => d.length === 10 && d <= f.hoy)) };
    }),
  );
const enElMes = (dias: Iterable<string>, mes: string) => [...dias].filter((d) => mesDe(d) === mes);
/** Cuántos días distintos tienen algo anotado, en cualquier módulo. */
export const diasAnotados = (f: Fuente, mes: string) => new Set(diasDeCada(f).flatMap((x) => enElMes(x.dias, mes))).size;

/** Los meses que tienen frasco, abierto o por abrir, del más viejo al más nuevo. El que va corriendo todavía no. */
export function mesesConFrasco(f: Fuente, d: DatosCosecha): string[] {
  const pasado = sumarMeses(mesDe(f.hoy), -1);
  const hay = new Set(d.frascos.filter((x) => x.guardado).map((x) => x.mes));
  if (diasAnotados(f, pasado) >= MINIMO) hay.add(pasado);
  // De antes de empezar con la app no: lo que se trajo en una copia no son meses que se hayan vivido con ella.
  for (let m = pasado, i = 0; f.empezo && m >= f.empezo && i < 240; m = sumarMeses(m, -1), i++) if (diasAnotados(f, m) >= MINIMO) hay.add(m);
  return [...hay].sort();
}

/** Los primeros días del mes, el del mes pasado se anuncia en Inicio. Después espera en la repisa. */
const SE_ANUNCIA = 10;
export function porAnunciar(f: Fuente, d: DatosCosecha): string {
  const mes = sumarMeses(mesDe(f.hoy), -1);
  return Number(f.hoy.slice(8)) <= SE_ANUNCIA && !frascoDe(d, mes)?.guardado && diasAnotados(f, mes) >= MINIMO ? mes : '';
}
/** Al año, desde la mitad del mes, vuelve el frasco que tenga una frase. Una sola vez. */
export function porRecordar(hoy: string, d: DatosCosecha): Frasco | undefined {
  const f = Number(hoy.slice(8)) >= 15 ? frascoDe(d, sumarMeses(mesDe(hoy), -12)) : undefined;
  return f?.guardado && f.frase && !f.revisto ? f : undefined;
}

// ---------- Lo que se contó de cada cosa ----------

export const seMovio = (f: Fuente) => unaVez(f, 'movio', () => new Set(asunto(f, 'ejercicio').map((x) => x.fecha)));
export const cocino = (f: Fuente) => unaVez(f, 'cocino', () => new Set(f.platos.map((x) => x.slice(0, 10))));
/** De los días en que tocaba algún hábito, si se cumplieron todos. */
export const completos = (f: Fuente) => unaVez(f, 'completos', () => new Map(asunto(f, 'cumplidos').map((x) => [x.fecha, x.hechos >= x.total])));
export const diasCompletos = (f: Fuente, mes: string) => [...completos(f)].filter(([d, si]) => si && mesDe(d) === mes).length;
const laCasa = (f: Fuente, mes: string) => (f.modulos.includes('casa') ? sinFallar('casa', () => (modulo('casa').comparte!.hechos!(f.datos.casa, f.hoy))).filter((x) => mesDe(x.fecha) === mes) : []);
export const cosasDeCasa = (f: Fuente, mes: string) => laCasa(f, mes).length;
interface Acabado {
  clase: IdClase;
  titulo: string;
  fecha: string;
}
const acabados = (f: Fuente): Acabado[] =>
  unaVez(f, 'acabados', () => (f.modulos.includes('estanteria') ? f.datos.estanteria.cosas.flatMap((x) => x.finales.map(({ fecha }) => ({ clase: x.clase, titulo: x.titulo, fecha }))) : []));
export const librosDe = (f: Fuente, mes: string) => acabados(f).filter((x) => x.clase === 'libro' && x.fecha.length === 10 && mesDe(x.fecha) === mes).length;
export const cuantosDias = (dias: Iterable<string>, mes: string) => enElMes(dias, mes).length;

interface Semana {
  lunes: string;
  hechos: number;
  total: number;
}
/** Las semanas del mes, de lunes a domingo, que caben enteras: lo que hay de cada día. */
function semanasDe<T extends { fecha: string }>(l: readonly T[], mes: string): { lunes: string; suyos: T[] }[] {
  const dias = new Map(l.map((x) => [x.fecha, x]));
  return Array.from({ length: diasDelMes(mes) - 6 }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`)
    .filter((d) => !diaSemana(d))
    .map((lunes) => ({ lunes, suyos: Array.from({ length: 7 }, (_, k) => dias.get(sumarDias(lunes, k))).filter((x) => !!x) }));
}
/** La semana entera del mes en que más se cumplieron los hábitos, si le fue bien. */
export function mejorSemana(f: Fuente, mes: string): Semana | null {
  const semanas = semanasDe(asunto(f, 'cumplidos'), mes).map(({ lunes, suyos: l }) => ({ lunes, con: l.length, hechos: l.reduce((s, x) => s + x.hechos, 0), total: l.reduce((s, x) => s + x.total, 0) }));
  const buenas = semanas.filter((s) => s.con >= 4 && s.hechos / s.total >= 0.6);
  return buenas.sort((a, b) => b.hechos / b.total - a.hechos / a.total || b.hechos - a.hechos)[0] ?? null;
}
const deLaSemana = ({ lunes }: Pick<Semana, 'lunes'>) => `Del ${Number(lunes.slice(8))} al ${Number(lunes.slice(8)) + 6}`;

/** Cuántas veces está cada uno, del que más al que menos. */
function veces<T>(l: readonly T[]): [T, number][] {
  const n = new Map<T, number>();
  for (const x of l) n.set(x, (n.get(x) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1]);
}

// ---------- Lo que lo hizo distinto ----------

interface Candidato extends Distinto {
  peso: number;
  /** Los nombres que le pondría al mes */
  nombres?: (string | undefined)[];
  porque?: string;
  /** Cómo se dice si no cupo en las tres repisas */
  tambien?: string;
}

const DEL_EJERCICIO: Record<Ejercicio, string> = {
  caminar: 'de caminar', correr: 'de trotar', bici: 'de la bici', bailar: 'del baile', futbol: 'del fútbol', gimnasio: 'del gimnasio', casa: 'de moverme', nadar: 'de nadar', otro: 'de moverme',
};
/** «Terminaste un libro», «Viste 3 películas». `del`: cómo sale en el nombre del mes, si fueron varios */
const ACABO: Record<IdClase, { hizo: string; uno: string; varios: string; del?: string }> = {
  libro: { hizo: 'Terminaste', uno: 'un libro', varios: 'libros', del: 'de los libros' },
  pelicula: { hizo: 'Viste', uno: 'una película', varios: 'películas', del: 'de las películas' },
  serie: { hizo: 'Terminaste', uno: 'una serie', varios: 'series', del: 'de las series' },
  disco: { hizo: 'Oíste', uno: 'un disco', varios: 'discos', del: 'de la música' },
  juego: { hizo: 'Terminaste', uno: 'un juego', varios: 'juegos', del: 'de los juegos' },
  otra: { hizo: 'Terminaste', uno: 'algo', varios: 'cosas' },
};
const elMes = (del: string | undefined) => del && `El mes ${del}`;
const enMinuscula = (t: string) => t.charAt(0).toLocaleLowerCase('es') + t.slice(1);
const nVeces = (n: number) => cuantos(n, 'vez', 'veces');

function deCocina(f: Fuente, mes: string): Candidato[] {
  const mias = f.modulos.includes('alimentacion') ? f.datos.alimentacion.cocina.recetas : [];
  const suyos = (l: readonly string[]) => l.map((x) => x.slice(11)).filter((id) => elPlato(id, mias));
  const [del, antes] = [suyos(f.platos.filter((x) => mesDe(x) === mes)), new Set(suyos(f.platos.filter((x) => mesDe(x) < mes)))];
  const l = veces(del);
  const base = { de: 'alimentacion' as const };
  const hay: Candidato[] = [];
  // «Primera vez» solo si ya se venía anotando lo que se cocina.
  const nuevo = antes.size ? l.find(([id]) => !antes.has(id)) : undefined;
  if (nuevo) {
    const como = elPlato(nuevo[0], mias)!;
    hay.push({ ...base, peso: 90, clase: 'plato-nuevo', dibujo: `plato:${nuevo[0]}`, titulo: 'Primera vez', dato: `Hiciste ${como}`, nombres: [elMes(delPlato(nuevo[0], mias))], porque: 'Fue la primera vez que lo cocinaste.', tambien: `cocinaste ${como} por primera vez` });
  }
  if (l[0]?.[1] >= 3) {
    const [id, n] = l[0];
    hay.push({ ...base, peso: 74 + Math.min(12, n * 2), clase: 'plato', dibujo: `plato:${id}`, titulo: 'Lo que más cocinaste', dato: `${mayuscula(elPlato(id, mias)!)}, ${nVeces(n)}`, nombres: [elMes(delPlato(id, mias))], porque: `Fue lo que más cocinaste: ${nVeces(n)}.`, tambien: `cocinaste ${elPlato(id, mias)} ${nVeces(n)}` });
  }
  if (l.length >= 4) hay.push({ ...base, peso: 58 + Math.min(12, l.length), clase: 'platos', dibujo: `plato:${l[0][0]}`, titulo: 'En la cocina', dato: `${l.length} platos distintos`, nombres: ['El mes de la cocina'], porque: `Cocinaste ${l.length} platos distintos.`, tambien: `cocinaste ${l.length} platos distintos` });
  return hay;
}

function deMoverse(f: Fuente, mes: string): Candidato[] {
  const todo = asunto(f, 'ejercicio');
  const [del, antes] = [todo.filter((x) => mesDe(x.fecha) === mes), todo.filter((x) => mesDe(x.fecha) < mes)];
  const n = cuantosDias(seMovio(f), mes);
  if (!n) return [];
  const base = { de: 'salud' as const, dibujo: 'personaje' };
  const dias = cuantos(n, 'día', 'días');
  const hay: Candidato[] = [];
  const nuevo = antes.length ? del.find((x) => x.que !== 'otro' && !antes.some((y) => y.que === x.que)) : undefined;
  if (nuevo) hay.push({ ...base, peso: 86, clase: 'mover-nuevo', titulo: 'Primera vez', dato: QUE[nuevo.que].hizo, nombres: [elMes(DEL_EJERCICIO[nuevo.que])], porque: `${QUE[nuevo.que].hizo} por primera vez.`, tambien: `${enMinuscula(QUE[nuevo.que].hizo)} por primera vez` });
  const mas = veces([...seMovio(f)].filter((d) => mesDe(d) < mes).map(mesDe))[0]?.[1];
  const que = elMes(DEL_EJERCICIO[veces(del.map((x) => x.que))[0][0]]);
  if (mas && n > mas && n >= 4) hay.push({ ...base, peso: 82, clase: 'mover-mas', titulo: 'Tu mes de más moverte', dato: dias, nombres: [que], porque: `Te moviste ${dias}, más que en los otros meses.`, tambien: `te moviste ${dias}, más que nunca` });
  else if (n >= 4) hay.push({ ...base, peso: 50 + n, clase: 'mover', titulo: 'Te moviste', dato: dias, nombres: [que], porque: `Te moviste ${dias}.`, tambien: `te moviste ${dias}` });
  return hay;
}

const nochesDe = (f: Fuente, mes: string) => asunto(f, 'noches').filter((n) => mesDe(n.fecha) === mes);
const enPromedio = (l: readonly { min: number }[]) => Math.round(l.reduce((s, n) => s + n.min, 0) / l.length / 5) * 5;
/** La semana entera del mes en que más durmió, si alcanzó lo que quiere dormir. Con menos de cinco noches no se sabe. */
export function mejorSueno(f: Fuente, mes: string): { lunes: string; min: number } | null {
  const meta = asunto(f, 'metaDeSueno')[0]?.min ?? 420;
  const semanas = semanasDe(nochesDe(f, mes), mes).filter((s) => s.suyos.length >= 5).map(({ lunes, suyos }) => ({ lunes, min: enPromedio(suyos) }));
  return semanas.filter((s) => s.min >= meta).sort((a, b) => b.min - a.min)[0] ?? null;
}
function deDormir(f: Fuente, mes: string): Candidato[] {
  const [noches, meta, semana] = [nochesDe(f, mes), asunto(f, 'metaDeSueno')[0]?.min ?? 420, mejorSueno(f, mes)];
  const buenas = noches.filter((n) => n.min >= meta).length;
  const base = { de: 'salud' as const, dibujo: 'personaje', nombres: ['El mes de dormir bien'] };
  const hay: Candidato[] = [];
  if (noches.length >= 10 && buenas / noches.length >= 0.6) hay.push({ ...base, peso: 56 + Math.min(20, buenas), clase: 'dormir', titulo: 'Dormiste bien', dato: `${buenas} noches de ${hm(meta)} o más`, porque: `Dormiste ${hm(meta)} o más ${buenas} noches.`, tambien: `dormiste ${hm(meta)} o más ${buenas} noches` });
  if (semana) hay.push({ ...base, peso: 64, clase: 'dormir-semana', titulo: 'Tu mejor semana de sueño', dato: `${deLaSemana(semana)}, ${hm(semana.min)} por noche`, porque: `${deLaSemana(semana)} dormiste ${hm(semana.min)} por noche.`, tambien: `tu mejor semana de sueño fue ${enMinuscula(deLaSemana(semana))}` });
  return hay;
}

function deEstanteria(f: Fuente, mes: string): Candidato[] {
  const del = acabados(f).filter((x) => x.fecha.length === 10 && mesDe(x.fecha) === mes);
  return veces(del.map((x) => x.clase)).map(([clase, n]) => {
    const { hizo, uno, varios, del: deLos } = ACABO[clase];
    const { titulo } = del.find((x) => x.clase === clase)!;
    // Uno del que solo se sabe el año también es de antes.
    const primero = clase === 'libro' && n === 1 && !acabados(f).some((x) => x.clase === clase && x.fecha < (x.fecha.length === 10 ? mes : `${mes.slice(0, 4)}~`));
    const hecho = `${hizo} ${n > 1 ? `${n} ${varios}` : uno}`;
    return {
      de: 'estanteria', clase: `acabo-${clase}`, dibujo: clase === 'libro' ? 'libro' : 'personaje',
      peso: primero ? 95 : (clase === 'libro' ? 78 : 66) + Math.min(10, n * 2),
      titulo: primero ? 'Tu primer libro' : hecho, dato: n > 1 ? `${titulo} y otros` : titulo,
      nombres: [primero ? 'El mes del primer libro' : n > 1 ? elMes(deLos) : `El mes de «${titulo}»`],
      porque: `${primero ? 'Terminaste tu primer libro' : hecho}: «${titulo}»${n > 1 ? ' y otros' : ''}.`, tambien: enMinuscula(hecho),
    };
  });
}

function deHabitos(f: Fuente, mes: string): Candidato[] {
  const [semana, dias] = [mejorSemana(f, mes), diasCompletos(f, mes)];
  const base = { de: 'habitos' as const, dibujo: 'matera', nombres: ['El mes de las flores'] };
  const hay: Candidato[] = [];
  if (dias >= 8) hay.push({ ...base, peso: 60 + Math.min(20, dias), clase: 'completos', titulo: 'Con todo al día', dato: `${dias} días`, porque: `Cumpliste todos tus hábitos ${dias} días.`, tambien: `cumpliste todos tus hábitos ${dias} días` });
  if (semana) hay.push({ ...base, peso: 70, clase: 'semana', titulo: 'Tu mejor semana', dato: deLaSemana(semana), porque: `Tu mejor semana de hábitos fue ${enMinuscula(deLaSemana(semana))}.`, tambien: `tu mejor semana de hábitos fue ${enMinuscula(deLaSemana(semana))}` });
  return hay;
}

function losDemas(f: Fuente, mes: string, capas: Foto['capas']): Candidato[] {
  const hay: Candidato[] = [];
  const casa = cosasDeCasa(f, mes);
  if (casa >= 3) hay.push({ de: 'casa', clase: 'casa', dibujo: 'personaje', peso: 52 + Math.min(20, casa * 2), titulo: 'En la casa', dato: `Hiciste ${casa} cosas`, nombres: ['El mes de la casa'], porque: `Hiciste ${casa} cosas de la casa.`, tambien: `en la casa hiciste ${casa} cosas` });
  const compras = f.modulos.includes('mercado') ? f.datos.mercado.compras.filter((c) => mesDe(c.fecha) === mes).length : 0;
  if (compras >= 3) hay.push({ de: 'mercado', clase: 'mercado', dibujo: 'personaje', peso: 38, titulo: 'Hiciste mercado', dato: nVeces(compras), tambien: `hiciste mercado ${nVeces(compras)}` });
  // Si no hubo nada de lo de antes, en qué se anotó más: así siempre hay algo que contar.
  capas.forEach(({ id, dias }, i) => hay.push({ de: id, clase: `anoto-${id}`, dibujo: 'personaje', peso: 30 - i * 3, titulo: i ? 'También anotaste' : 'Donde más anotaste', dato: `${modulo(id).nombre}, ${cuantos(dias, 'día', 'días')}` }));
  return hay;
}

export const capasDe = (f: Fuente, mes: string): Foto['capas'] =>
  diasDeCada(f).map(({ id, dias }) => ({ id, dias: enElMes(dias, mes).length })).filter((c) => c.dias).sort((a, b) => b.dias - a.dias);

/** Un mes, contado con lo que hay anotado ahora. */
export function resumir(f: Fuente, d: DatosCosecha, mes: string): Foto {
  const capas = capasDe(f, mes);
  const antes = new Set(frascoDe(d, sumarMeses(mes, -1))?.foto?.distinto.map((x) => x.clase));
  // Lo que ya salió el mes pasado deja pasar a otra cosa, si la hay.
  const candidatos = [...deCocina(f, mes), ...deMoverse(f, mes), ...deDormir(f, mes), ...deEstanteria(f, mes), ...deHabitos(f, mes), ...losDemas(f, mes, capas)]
    .map((c) => ({ ...c, peso: c.peso - (antes.has(c.clase) ? 25 : 0) }))
    .sort((a, b) => b.peso - a.peso);
  const salen: Candidato[] = [];
  for (const c of candidatos) if (salen.length < 3 && !salen.some((x) => x.de === c.de)) salen.push(c);
  const usados = new Set(d.frascos.filter((x) => x.mes !== mes && x.guardado).map(nombreDe));
  const nombres = new Map<string, Nombre>();
  for (const c of candidatos) for (const n of c.nombres ?? []) if (n && n.length <= LARGO.nombre && !usados.has(n) && !nombres.has(n)) nombres.set(n, { nombre: n, de: c.de, porque: c.porque ?? '' });
  if (!usados.size) nombres.set('El mes que empezó todo', { nombre: 'El mes que empezó todo', de: '', porque: 'Es tu primer frasco.' });
  for (const n of [NOMBRE_DE_REPUESTO, 'El mes de la miel']) if (!nombres.size && !usados.has(n)) nombres.set(n, { nombre: n, de: '', porque: '' });
  if (!nombres.size) nombres.set(`El mes de ${MESES[Number(mes.slice(5)) - 1]}`, { nombre: `El mes de ${MESES[Number(mes.slice(5)) - 1]}`, de: '', porque: '' });
  const [vistos, quedan] = [new Set(salen.map((c) => c.de)), candidatos.filter((c) => c.tambien && !salen.includes(c))];
  return {
    capas,
    nombres: [...nombres.values()].slice(0, 3),
    distinto: salen.map(({ de, clase, dibujo, titulo, dato }) => ({ de, clase, dibujo, titulo, dato })),
    // Primero lo de los módulos que no salieron.
    tambien: quedan.sort((a, b) => Number(vistos.has(a.de)) - Number(vistos.has(b.de))).slice(0, 2).map((c) => ({ de: c.de, dice: c.tambien! })),
    cora: corazonadaDe(f, d, mes),
  };
}

/** El frasco de un mes: su foto, si ya se guardó, o como va con lo que hay. */
export const fotoDe = (f: Fuente, d: DatosCosecha, mes: string): Foto => {
  const x = frascoDe(d, mes);
  return x?.guardado && x.foto ? x.foto : resumir(f, d, mes);
};

export function nombreDe(x: Pick<Frasco, 'nombre'> & { foto: Pick<Foto, 'nombres'> | null }): string {
  return x.nombre || (x.foto?.nombres[0]?.nombre ?? NOMBRE_DE_REPUESTO);
}
const mesSolo = (mes: string) => MESES[Number(mes.slice(5)) - 1];
/** «Enero, el mes del ajiaco». Si es uno que escribió la persona: «Enero: Vacaciones» */
export const conSuNombre = (mes: string, nombre: string) => (/^(el|la|los|las|un|una) /i.test(nombre) ? `${mayuscula(mesSolo(mes))}, ${enMinuscula(nombre)}` : `${mayuscula(mesSolo(mes))}: ${nombre}`);
/** «Enero», o «Enero de 2027» si ya es otro año */
export const elMesDe = (mes: string, hoy: string) => (mes.slice(0, 4) === hoy.slice(0, 4) || sumarMeses(mes, 1) >= mesDe(hoy) ? mayuscula(mesSolo(mes)) : nombreMes(mes));
export { mesSolo };

// ---------- Los números ----------

export interface Cifra {
  que: string;
  /** Lo que se lee, o la plata, que puede ir tapada */
  dato: string | { plata: number };
}
export function losNumeros(f: Fuente, mes: string): { cifras: Cifra[]; enRojo: number } {
  const movs = asunto(f, 'movimientos').filter((m) => mesDe(m.fecha) === mes);
  const [entro, salio] = (['ingreso', 'gasto'] as const).map((t) => movs.filter((m) => m.tipo === t).reduce((s, m) => s + m.monto, 0));
  const cifras: Cifra[] = [];
  if (movs.length) cifras.push({ que: 'Entró', dato: { plata: entro } }, { que: 'Salió', dato: { plata: salio } });
  if (movs.length && entro >= salio) cifras.push({ que: 'Quedó', dato: { plata: entro - salio } });
  const si = (n: number, que: string, dato: string) => void (n && cifras.push({ que, dato }));
  const platos = f.platos.filter((x) => mesDe(x) === mes).length;
  si(platos, 'Cocinaste', nVeces(platos));
  const movio = cuantosDias(seMovio(f), mes);
  si(movio, 'Te moviste', cuantos(movio, 'día', 'días'));
  // Con menos de una semana, un promedio no dice nada.
  const noches = nochesDe(f, mes);
  if (noches.length >= 7) cifras.push({ que: 'Cada noche dormiste', dato: hm(enPromedio(noches)) });
  const semana = mejorSemana(f, mes);
  if (semana) cifras.push({ que: 'Mejor semana de hábitos', dato: `${semana.hechos} de ${semana.total}` });
  const casa = cosasDeCasa(f, mes);
  si(casa, 'Cosas de la casa', String(casa));
  for (const [clase, n] of veces(acabados(f).filter((x) => x.fecha.length === 10 && mesDe(x.fecha) === mes).map((x) => x.clase))) {
    const { hizo, uno, varios } = ACABO[clase];
    si(n, hizo, n > 1 ? `${n} ${varios}` : uno);
  }
  cifras.push({ que: 'Días con algo anotado', dato: `${diasAnotados(f, mes)} de ${diasDelMes(mes)}` });
  return { cifras, enRojo: movs.length && salio > entro ? salio - entro : 0 };
}
