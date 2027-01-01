import { DatosMasNuevos } from '../../base/cajon';
import { lista, numero, objeto, repartidorDeIds, texto } from '../../base/crudo';
import { esFecha, esHora, sumarDias } from '../../base/fechas';
import { limpiar } from '../../base/formato';
import { conVersion, porFecha } from './orden';
import { AMANECIO, COMOS, IDS, LARGO, META, NADA, NOCHE, QUES, QUIERES, SANGRES, SUENO, TOPE, ZONAS, type Cita, type DatosSalud, type Emergencia, type Marcha, type Medido, type MetaDeSueno, type Mov, type Noche, type Remedio, type Sentido, type Toma, type Vacia } from './tipos';

export type Descartados = Record<'movs' | 'tomas' | 'noches' | 'cuerpo' | 'citas' | 'remedios' | 'senti', number>;

/** Un día que existe: «2026-02-31» no. */
const esDia = (f: unknown): f is string => esFecha(f) && sumarDias(f, 0) === f;
const entre = (x: unknown, [menos, mas]: readonly [number, number]) => Math.min(mas, Math.max(menos, numero(x)));
const entero = (x: unknown, tope: readonly [number, number]) => Math.round(entre(x, tope));
const escrito = (x: unknown, de: keyof typeof LARGO) => limpiar(texto(x)).slice(0, LARGO[de]).trim();
/** El metro va de a medio centímetro. */
const centimetros = (x: unknown) => Math.round(entre(x, TOPE.zona) * 2) / 2;
const UN_DIA = 1440;

function lasNoches(l: unknown, descartados: Descartados): Noche[] {
  const noches = new Map<string, Noche>();
  for (const y of lista(l)) {
    const x = objeto(y);
    const [dormi, desperto] = [x.dormi, x.desperto].map((n) => (typeof n === 'number' ? Math.round(n) : NaN));
    const dura = desperto - dormi;
    if (!esDia(x.fecha) || !(dura >= NOCHE[0] && dura <= NOCHE[1]) || desperto < 0 || desperto > UN_DIA) descartados.noches++;
    else noches.set(x.fecha, { id: x.fecha, fecha: x.fecha, dormi, desperto, ...(AMANECIO.includes(x.amanecio as never) && { amanecio: x.amanecio as Noche['amanecio'] }) });
  }
  return porFecha([...noches.values()]);
}

/** Lo que se midió con el metro. La cintura iba antes con las otras medidas: de ahí pasa sola. */
function elCuerpo(l: unknown, tomas: unknown, descartados: Descartados): Medido[] {
  const dias = new Map<string, Medido>();
  for (const [suyo, y] of [...lista(tomas).map((t) => [false, t] as const), ...lista(l).map((t) => [true, t] as const)]) {
    const x = objeto(y);
    const suyas = Object.fromEntries((suyo ? ZONAS : (['cintura'] as const)).flatMap((z) => (numero(x[z]) > 0 ? [[z, centimetros(x[z])]] : [])));
    if (esDia(x.fecha) && Object.keys(suyas).length) dias.set(x.fecha, { id: x.fecha, fecha: x.fecha, ...dias.get(x.fecha), ...suyas });
    else if (suyo) descartados.cuerpo++;
  }
  return porFecha([...dias.values()]);
}

function laMetaDeSueno(x: unknown): MetaDeSueno {
  const s = objeto(x);
  return { meta: s.meta === undefined ? SUENO.meta : entero(s.meta, TOPE.sueno), levanta: s.levanta === undefined ? SUENO.levanta : entero(s.levanta, [0, UN_DIA - 1]) };
}

function laMarcha(x: unknown): Marcha | null {
  const m = objeto(x);
  const que = QUES.find((q) => q === m.que);
  const [empezo, desde] = [numero(m.empezo), numero(m.desde)];
  return que && empezo > 0 && desde > 0 ? { que, empezo, desde, lleva: Math.max(0, numero(m.lleva)), corre: m.corre === true } : null;
}

function lasCitas(l: unknown, descartados: Descartados): Cita[] {
  const unId = repartidorDeIds();
  return lista(l).flatMap((y): Cita[] => {
    const x = objeto(y);
    const que = escrito(x.que, 'que');
    if (!que || !esDia(x.fecha)) {
      descartados.citas++;
      return [];
    }
    const preguntas = [...new Set(lista(x.preguntas).map((p) => escrito(p, 'pregunta')))].filter(Boolean);
    return [{ id: unId(x.id, `${x.fecha} ${que}`), que, fecha: x.fecha, hora: esHora(x.hora) ? x.hora : '', donde: escrito(x.donde, 'donde'), preguntas, ...(texto(x.gasto) && { gasto: texto(x.gasto) }) }];
  });
}

function losRemedios(l: unknown, descartados: Descartados): Remedio[] {
  const unId = repartidorDeIds();
  return lista(l).flatMap((y): Remedio[] => {
    const x = objeto(y);
    const nombre = escrito(x.nombre, 'nombre');
    if (!nombre) {
      descartados.remedios++;
      return [];
    }
    const alDia = entero(x.alDia, TOPE.alDia);
    const veces = esDia(x.fecha) ? entero(x.veces, [0, alDia]) : 0;
    const quedan = x.quedan === null || x.quedan === undefined ? null : entero(x.quedan, TOPE.quedan);
    return [{
      id: unId(x.id, nombre),
      nombre,
      dice: escrito(x.dice, 'dice'),
      alDia,
      quedan,
      trae: entero(x.trae, TOPE.trae),
      fecha: veces ? texto(x.fecha) : '',
      veces,
      pedido: quedan !== null && esDia(x.pedido) ? x.pedido : '',
    }];
  });
}

function loQueSintio(l: unknown, descartados: Descartados): Sentido[] {
  const unId = repartidorDeIds();
  return lista(l).flatMap((y): Sentido[] => {
    const x = objeto(y);
    const que = escrito(x.que, 'senti');
    if (que && esDia(x.fecha)) return [{ id: unId(x.id, `${x.fecha} ${que}`), fecha: x.fecha, que }];
    descartados.senti++;
    return [];
  });
}

function laEmergencia(x: unknown): Emergencia {
  const e = objeto(x);
  return { sangre: SANGRES.find((s) => s === e.sangre) ?? '', alergias: escrito(e.alergias, 'alergias'), eps: escrito(e.eps, 'eps'), avisar: escrito(e.avisar, 'avisar'), telefono: escrito(e.telefono, 'telefono') };
}

export function leerSalud(crudo: unknown): { datos: DatosSalud; descartados: Descartados } {
  const d = objeto(crudo);
  if (numero(d.version) > 3) throw new DatosMasNuevos();
  const descartados: Descartados = { movs: 0, tomas: 0, noches: 0, cuerpo: 0, citas: 0, remedios: 0, senti: 0 };

  const unId = repartidorDeIds();
  const movs: Mov[] = [];
  for (const y of lista(d.movs)) {
    const x = objeto(y);
    const min = entero(x.min, TOPE.min);
    const [nombre, detalle] = [escrito(x.nombre, 'ejercicio'), escrito(x.detalle, 'detalle')];
    if (!esDia(x.fecha) || (!min && !detalle && x.deHabito !== true)) {
      descartados.movs++;
      continue;
    }
    const que = QUES.find((q) => q === x.que) ?? 'otro';
    movs.push({ id: unId(x.id, `${x.fecha} ${que}`), fecha: x.fecha, que, min, como: COMOS.find((c) => c === x.como) ?? 'medio', ...(nombre && { nombre }), ...(detalle && { detalle }), ...(x.deHabito === true && { deHabito: true }) });
  }

  const tomas = new Map<string, Toma>();
  for (const y of lista(d.tomas)) {
    const x = objeto(y);
    const suyas = Object.fromEntries(IDS.flatMap((id) => (numero(x[id]) > 0 ? [[id, entero(x[id], TOPE[id])]] : [])));
    // Dos del mismo día son una sola.
    if (esDia(x.fecha) && Object.keys(suyas).length) tomas.set(x.fecha, { id: x.fecha, fecha: x.fecha, ...tomas.get(x.fecha), ...suyas });
    // Un día en que solo se midió la cintura no está dañado: está en el cuerpo.
    else if (!esDia(x.fecha) || !(numero(x.cintura) > 0)) descartados.tomas++;
  }

  return {
    datos: conVersion({
      movs: porFecha(movs),
      tomas: porFecha([...tomas.values()]),
      meta: d.meta === undefined ? META : entero(d.meta, TOPE.meta),
      marcha: laMarcha(d.marcha),
      vacias: Object.fromEntries(Object.entries(objeto(d.vacias)).filter((x): x is [string, Vacia] => esDia(x[0]) && ['quieto', 'olvido'].includes(texto(x[1])))),
      citas: porFecha(lasCitas(d.citas, descartados)),
      remedios: losRemedios(d.remedios, descartados),
      senti: porFecha(loQueSintio(d.senti, descartados)),
      emergencia: laEmergencia(d.emergencia),
      noches: lasNoches(d.noches, descartados),
      sueno: laMetaDeSueno(d.sueno),
      acostado: Math.max(0, numero(d.acostado)),
      cuerpo: elCuerpo(d.cuerpo, d.tomas, descartados),
      zonas: ZONAS.filter((z) => lista(d.zonas).includes(z)),
      quiere: QUIERES.find((q) => q === d.quiere) ?? '',
    }),
    descartados,
  };
}

export const conEmergencia = ({ emergencia }: Pick<DatosSalud, 'emergencia'>) => Object.values(emergencia).some(Boolean);
export const estaVacio = (d: DatosSalud) => ![d.movs, d.tomas, d.noches, d.cuerpo, d.citas, d.remedios, d.senti].some((l) => l.length) && !conEmergencia(d);
/** Ni siquiera hay un cronómetro andando, ni otra meta. */
export const sinNada = (d: DatosSalud) => estaVacio(d) && !d.marcha && d.meta === NADA.meta && d.version === 1;
