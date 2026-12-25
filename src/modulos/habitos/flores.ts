import { mesDe, sumarDias } from '../../base/fechas';
import { FLORES, type CualFlor } from '../dibujos/Flor';
import type { Adorno, EnMatera, Pintura } from '../dibujos/Matera';
import { crece, delMes, estadoEn, type UnMes } from './cuentas';
import type { DatosHabitos, Habito } from './tipos';

/** Cómo se ven los hábitos en la matera. */

const esLaMisma = (a: CualFlor, b: CualFlor) => a.forma === b.forma && a.color === b.color;

/** Las que nadie tiene, con una de cada color nuevo primero: la primera es la que se propone. */
export function floresLibres(d: DatosHabitos, suya?: CualFlor): CualFlor[] {
  const otras = d.habitos.filter((h) => !h.hasta && !(suya && esLaMisma(h, suya)));
  const libres = FLORES.filter((f) => !otras.some((h) => esLaMisma(h, f)));
  const deOtroColor = libres.filter((f, i) => !otras.some((h) => h.color === f.color) && libres.findIndex((x) => x.color === f.color) === i);
  const l = [...deOtroColor, ...libres.filter((f) => !deOtroColor.includes(f))];
  return (suya ? [{ forma: suya.forma, color: suya.color }, ...l.filter((f) => !esLaMisma(f, suya))] : l).slice(0, 14);
}

/** La que más ha crecido va primero, y en la matera queda en la mitad. */
const deMayorAMenor = (l: readonly Habito[], mes: string, hasta: string) =>
  l.map((h) => ({ h, va: crece(h, mes, hasta) })).toSorted((a, b) => b.va - a.va).map(({ h }) => h);

/** La matera de ahora, con lo que se hizo ese día. Los puestos salen de como iban ayer: al marcar algo, ninguna se cambia de lugar. */
export function materaDe(d: DatosHabitos, fecha: string, hoy: string): EnMatera[] {
  const mes = mesDe(hoy);
  const suyos = d.habitos.filter((h) => !h.hasta);
  return deMayorAMenor(suyos, mes, sumarDias(hoy, -1)).map(({ id, forma, color }) => {
    const h = suyos.find((x) => x.id === id)!;
    const estado = estadoEn(h, fecha, hoy);
    return { id, forma, color, crece: crece(h, mes, hoy), como: estado === 'hecho' ? 'abierta' : estado === 'falta' || estado === 'puede' ? 'capullo' : 'verde' };
  });
}

/** La más alta de este mes, si ya se cumplió algo. */
export function laMasAlta(d: DatosHabitos, hoy: string) {
  const mes = mesDe(hoy);
  const [h] = deMayorAMenor(d.habitos.filter((x) => !x.hasta), mes, sumarDias(hoy, -1));
  const suyo = h && delMes(h, mes, hoy);
  return suyo?.hechos ? { h, ...suyo } : null;
}

/** Una de la repisa: se abrieron las que se cumplieron por lo menos la mitad de las veces. */
export const materaPasada = ({ mes, habitos }: UnMes, hoy: string): EnMatera[] =>
  deMayorAMenor(habitos, mes, hoy).map((h) => {
    const { hechos, tocaban } = delMes(h, mes, hoy);
    return { id: h.id, forma: h.forma, color: h.color, crece: crece(h, mes, hoy), como: hechos / tocaban >= 0.5 ? 'abierta' : 'capullo' };
  });

const PINTURAS: readonly Pintura[] = ['lila', 'coral', 'menta', 'mostaza', 'anil'];
const ADORNOS: readonly Adorno[] = ['ondas', 'rayas', 'puntos', 'zigzag'];
/** Con qué se pinta la de cada mes: tres seguidas nunca son iguales. */
export function pinturaDe(mes: string): { pintura: Pintura; adorno: Adorno } {
  const n = Number(mes.slice(0, 4)) * 12 + Number(mes.slice(5));
  return { pintura: PINTURAS[n % PINTURAS.length], adorno: ADORNOS[n % ADORNOS.length] };
}
