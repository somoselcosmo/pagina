/* Las cuentas del sueño. Una noche lleva la fecha del día en que se despertó, y sus horas van en minutos desde la medianoche de ese día: antes de las 12 son negativas. */
import { laHora } from '../../../base/cuando';
import { diasEntre, fechaDe, isoDe, nombreDe, sumarDias } from '../../../base/fechas';
import { diaDe } from '../cuentas';
import { NOCHE, type DatosSalud, type MetaDeSueno, type Noche } from '../tipos';

export const dura = (n: Pick<Noche, 'dormi' | 'desperto'>) => n.desperto - n.dormi;
const p2 = (n: number) => String(n).padStart(2, '0');
/** 445 → '7 h 25', con espacios que no se parten */
export function hm(min: number): string {
  const [h, m] = [Math.floor(min / 60), Math.round(min % 60)];
  return m === 60 ? `${h + 1} h` : !h ? `${m} min` : m ? `${h} h ${p2(m)}` : `${h} h`;
}
/** 420 → '7 horas', 435 → '7 h 15' */
export const enHoras = (meta: number) => hm(meta).replace(/ h$/, ' horas');
/** 445 → '7 horas y 25 minutos' */
export function enPalabras(min: number): string {
  const [h, m] = [Math.floor(min / 60), Math.round(min % 60)];
  const [a, b] = [`${h} ${h === 1 ? 'hora' : 'horas'}`, `${m} ${m === 1 ? 'minuto' : 'minutos'}`];
  return !h ? b : m ? `${a} y ${b}` : a;
}
const UN_DIA = 1440;
const enElDia = (min: number) => ((min % UN_DIA) + UN_DIA) % UN_DIA;
/** -75 → '22:45', como lo escribe el reloj del celular */
export const deReloj = (min: number) => {
  const m = enElDia(min);
  return `${p2(Math.floor(m / 60))}:${p2(m % 60)}`;
};
/** -75 → '10:45 p. m.' */
export const hora = (min: number) => laHora(deReloj(min));
/** -75 → '10:45' */
export const horaCorta = (min: number) => hora(min).split('\u00a0')[0];
/** 'las 10:45', 'la 1:20' */
export const las = (min: number) => `${horaCorta(min).startsWith('1:') ? 'la' : 'las'} ${horaCorta(min)}`;
/** 'las 11', y si no es en punto, 'las 10:45' */
export const lasEnPunto = (min: number) => las(min).replace(':00', '');

export const promedio = (l: readonly number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
const NUMERO = ['Ninguna', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete'];

/** Con menos noches que estas todavía no se dice nada. */
export const MINIMO = 3;
const cuantas = (l: readonly Noche[], meta: number) => l.filter((n) => dura(n) >= meta).length;
/** Contesta como lo diría una persona. El número va debajo. */
export function respuesta(ultimas: readonly Noche[], meta: number): [string, string] {
  if (ultimas.length < MINIMO) return ['Todavía', 'no sé'];
  const p = cuantas(ultimas, meta) / ultimas.length;
  return p === 1 ? ['Sí, todas', 'las noches'] : p >= 0.7 ? ['Casi', 'siempre'] : p >= 0.4 ? ['A veces', 'sí'] : p ? ['Muy pocas', 'noches'] : ['Esta semana', 'no'];
}
/** 'Cinco de siete noches' */
export const lasBuenas = (l: readonly Noche[], meta: number) => `${NUMERO[cuantas(l, meta)]} de ${NUMERO[l.length].toLowerCase()} noches`;
/** 'del miércoles al jueves' */
export const entreDias = (ayer: string, fecha: string) => `Del ${diaDe(ayer)} al ${diaDe(fecha)}`;
/** 'anoche', 'el martes': la noche se llama como el día en que empezó. */
export const cualNoche = (f: string, hoy: string) => (f === hoy ? 'anoche' : `el ${nombreDe(sumarDias(f, -1))}`);

/** Las noches de esos días para atrás. */
const entre = (l: readonly Noche[], hoy: string, de: number, a: number) => l.filter((n) => n.fecha <= sumarDias(hoy, -de) && n.fecha >= sumarDias(hoy, -a));
/** Con menos noches que estas, un promedio no dice nada. */
const POCAS = 5;
/** Menos de esto no se distingue: las horas se anotan a ojo. */
const CASI = 15;
/** Las últimas dos semanas contra las dos de hace un mes. */
export function compara(l: readonly Noche[], hoy: string): { antes: number; ahora: number; dice: string; queda: 'mejor' | 'casi' | 'peor' } | undefined {
  const [a, b] = [entre(l, hoy, 24, 37), entre(l, hoy, 0, 13)];
  if (a.length < POCAS || b.length < POCAS) return undefined;
  const [antes, ahora] = [a, b].map((x) => Math.round(promedio(x.map(dura))));
  const d = ahora - antes;
  // Más de nueve horas no es mejor que siete: se cuenta, y no se califica.
  return {
    antes,
    ahora,
    queda: Math.abs(d) <= CASI ? 'casi' : d > 0 ? 'mejor' : 'peor',
    dice: Math.abs(d) <= CASI ? 'Duermes casi lo mismo' : `Duermes ${enPalabras(Math.abs(d))} ${d > 0 ? 'más' : 'menos'}`,
  };
}

/** El promedio de las últimas cuatro semanas, para llevárselo al médico. */
export function enCuatroSemanas(l: readonly Noche[], hoy: string): { promedio: number; noches: number } | undefined {
  const suyas = entre(l, hoy, 0, 27);
  return suyas.length < POCAS ? undefined : { promedio: Math.round(promedio(suyas.map(dura))), noches: suyas.length };
}
/** Duerme lo que se recomienda y casi siempre amanece cansado, en dos semanas: vale la pena contárselo al médico. */
export function sigueCansado(l: readonly Noche[], hoy: string): boolean {
  const bien = entre(l, hoy, 0, 13).filter((n) => n.amanecio && dura(n) >= 420);
  return bien.length >= POCAS && bien.filter((n) => n.amanecio === 'cansado').length > bien.length / 2;
}

// ---------- Qué ayuda ----------

export interface Ayuda {
  /** Minutos por noche, con ejercicio ese día y sin él */
  mueve?: { con: number; sin: number };
  /** Las noches que se durmió antes de la hora límite, y las otras */
  temprano?: { antes: Noche[]; despues: Noche[] };
}
/** Con menos diferencia no se dice: 15 minutos, o una noche de cada cuatro. */
const PARTE = 0.25;
/** Qué se nota en las últimas cuatro semanas. Necesita cinco noches de cada lado. */
export function queAyuda(d: Pick<DatosSalud, 'noches' | 'movs' | 'sueno'>, hoy: string): Ayuda {
  const ultimas = entre(d.noches, hoy, 0, 27);
  const movio = new Set(d.movs.map((m) => m.fecha));
  const parte = (l: Noche[], si: (n: Noche) => boolean) => [l.filter(si), l.filter((n) => !si(n))];
  const alcanza = (l: Noche[][]) => l.every((x) => x.length >= POCAS);
  const dias = parte(ultimas, (n) => movio.has(sumarDias(n.fecha, -1)));
  const [con, sin] = dias.map((l) => Math.round(promedio(l.map(dura))));
  // Las que no dicen cómo amaneció no cuentan aquí.
  const horas = parte(
    ultimas.filter((n) => n.amanecio),
    (n) => n.dormi < limiteDe(d.sueno),
  );
  const [bien, menos] = horas.map((l) => l.filter((n) => n.amanecio === 'descansado').length / Math.max(1, l.length));
  return {
    ...(alcanza(dias) && con - sin >= CASI && { mueve: { con, sin } }),
    ...(alcanza(horas) && bien - menos >= PARTE && { temprano: { antes: horas[0], despues: horas[1] } }),
  };
}

// ---------- Qué está pasando ahora ----------

/** Antes de qué hora hay que dormirse para dormir la meta y levantarse a la hora de siempre. */
export const limiteDe = ({ meta, levanta }: MetaDeSueno) => levanta - meta;
/** '23:05' → 1385 */
export const aMinutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
const deACinco = (min: number) => Math.round(min / 5) * 5;

/** De día; cerca de la hora de dormirse; acostado; o se acostó hace tanto que seguro se le olvidó decir que ya despertó. */
export type Momento = 'dia' | 'noche' | 'dormido' | 'olvido';
export interface LaDeAhora {
  /** El día en que se despierta */
  fecha: string;
  desde: number;
  /** A qué hora se levantaría */
  hasta: number;
}
/** Desde cuánto antes de la hora de dormirse se pregunta, y hasta cuánto antes de levantarse. */
const [ANTES, TARDE] = [180, 60];
/** Con más de esto, casi seguro se le olvidó. */
const DEMASIADO = 720;

/** La noche que empezó en ese instante. */
function laQueEmpezo(acostado: number, { meta, levanta }: MetaDeSueno): LaDeAhora {
  const d = new Date(acostado);
  const [dia, min] = [isoDe(d), d.getHours() * 60 + d.getMinutes()];
  if (min < levanta - TARDE) return { fecha: dia, desde: min, hasta: levanta };
  const deAyer = min - UN_DIA;
  if (levanta - deAyer <= NOCHE[1]) return { fecha: sumarDias(dia, 1), desde: deAyer, hasta: levanta };
  // Se acostó a una hora rara: se cuenta lo que quiere dormir.
  return min + meta < UN_DIA ? { fecha: dia, desde: min, hasta: min + meta } : { fecha: sumarDias(dia, 1), desde: deAyer, hasta: deAyer + meta };
}
export function comoVa(d: Pick<DatosSalud, 'noches' | 'acostado' | 'sueno'>, hoy: string, ahora: string): { momento: Momento; noche?: LaDeAhora } {
  const min = aMinutos(ahora);
  if (d.acostado) {
    const lleva = (fechaDe(hoy).getTime() - d.acostado) / 60_000 + min;
    return { momento: lleva > DEMASIADO ? 'olvido' : 'dormido', noche: laQueEmpezo(d.acostado, d.sueno) };
  }
  const { levanta } = d.sueno;
  const noche = [
    { fecha: hoy, desde: min },
    { fecha: sumarDias(hoy, 1), desde: min - UN_DIA },
  ].find((n) => n.desde >= limiteDe(d.sueno) - ANTES && n.desde < levanta - TARDE && !d.noches.some((x) => x.fecha === n.fecha));
  return noche ? { momento: 'noche', noche: { ...noche, hasta: levanta } } : { momento: 'dia' };
}
/** Las dos horas que se proponen al decir que ya despertó: cuándo se acostó, y ahora. Si se le olvidó decirlo, a la hora de siempre, y se le pregunta. */
export function alDespertar(d: Pick<DatosSalud, 'noches' | 'acostado' | 'sueno'>, hoy: string, ahora: string): Pick<Noche, 'fecha' | 'dormi' | 'desperto'> {
  const { momento, noche } = comoVa(d, hoy, ahora);
  if (momento === 'olvido') return acomoda({ fecha: noche!.fecha, dormi: deACinco(noche!.desde), desperto: deACinco(noche!.hasta) });
  const a = new Date(d.acostado);
  const nueva = acomoda({ fecha: hoy, dormi: deACinco(a.getHours() * 60 + a.getMinutes() - UN_DIA * diasEntre(isoDe(a), hoy)), desperto: deACinco(aMinutos(ahora)) });
  const era = d.noches.find((n) => n.fecha === hoy);
  if (!era) return nueva;
  // Se despertó, lo anotó y se volvió a dormir: es la misma noche, más larga. Una siesta no la cambia.
  return nueva.dormi - era.desperto < SIESTA && nueva.desperto - era.dormi <= NOCHE[1] ? { ...era, desperto: nueva.desperto } : era;
}
/** Con tantas horas despierto, ya no es la misma noche. */
const SIESTA = 180;
/** Que no sea ni muy corta ni muy larga: se mueve la hora de dormirse. */
const acomoda = <T extends Pick<Noche, 'dormi' | 'desperto'>>(n: T): T => ({ ...n, dormi: Math.min(n.desperto - NOCHE[0], Math.max(n.desperto - NOCHE[1], n.dormi)) });
/** Antes de esto, por la madrugada, la noche que se anota todavía es la de ayer. */
const YA_DURMIO = 180;
/** Las siete noches que se pueden anotar o corregir, desde la más cercana. La que todavía no ha podido pasar no sale. */
export function lasSiete(d: Pick<DatosSalud, 'noches' | 'sueno'>, hoy: string, ahora: string): string[] {
  const ya = aMinutos(ahora) >= limiteDe(d.sueno) + YA_DURMIO || d.noches.some((n) => n.fecha === hoy);
  return Array.from({ length: 7 }, (_, i) => sumarDias(hoy, -i - (ya ? 0 : 1)));
}
/** Lo que se propone de una noche que no está anotada: como la última. */
export function propuesta(d: Pick<DatosSalud, 'noches' | 'sueno'>, fecha: string, hoy: string, ahora: string): Pick<Noche, 'fecha' | 'dormi' | 'desperto'> {
  const { levanta } = d.sueno;
  const desperto = fecha === hoy ? Math.max(0, Math.min(levanta, deACinco(aMinutos(ahora)))) : levanta;
  return acomoda({ fecha, dormi: d.noches.at(-1)?.dormi ?? deACinco(limiteDe(d.sueno)), desperto });
}
