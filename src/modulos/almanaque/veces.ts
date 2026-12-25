import { diasDelMes, diasEntre, mesDe, mesesEntre, sumarDias, sumarMeses } from '../../base/fechas';
import { diaSemana } from './calendario';
import type { Nota } from './tipos';

/* En qué días cae lo que se repite. */

/** El mismo día unos meses después. El 31, en un mes de 30, es el último; y el 29 de febrero, el 28. */
function enMeses(fecha: string, meses: number): string {
  const mes = sumarMeses(mesDe(fecha), meses);
  return `${mes}-${String(Math.min(Number(fecha.slice(8)), diasDelMes(mes))).padStart(2, '0')}`;
}

/** La última vez hasta un día, ese incluido, contando también las que se quitaron. undefined si no había empezado. */
function hastaEl(n: Nota, dia: string): string | undefined {
  if (dia < n.fecha) return undefined;
  if (!n.repite) return n.fecha;
  if (n.repite === 'dia') return dia;
  if (n.repite === 'dos') return sumarDias(dia, -(diasEntre(n.fecha, dia) % 14));
  if (n.repite === 'semana') {
    const f = [0, 1, 2, 3, 4, 5, 6].map((i) => sumarDias(dia, -i)).find((x) => n.dias.includes(diaSemana(x)));
    return f && f >= n.fecha ? f : undefined;
  }
  const paso = n.repite === 'mes' ? 1 : 12;
  const i = Math.floor(mesesEntre(n.fecha, dia) / paso);
  const f = enMeses(n.fecha, i * paso);
  return f <= dia ? f : i ? enMeses(n.fecha, (i - 1) * paso) : undefined;
}

/** La primera después de un día, contando también las que se quitaron. */
function despuesDel(n: Nota, dia: string): string {
  if (dia < n.fecha && (n.repite !== 'semana' || n.dias.includes(diaSemana(n.fecha)))) return n.fecha;
  const desde = dia < n.fecha ? n.fecha : dia;
  if (n.repite === 'dia') return sumarDias(desde, 1);
  if (n.repite === 'semana') return [1, 2, 3, 4, 5, 6, 7].map((i) => sumarDias(desde, i)).find((x) => n.dias.includes(diaSemana(x)))!;
  const ultima = hastaEl(n, desde)!;
  if (n.repite === 'dos') return sumarDias(ultima, 14);
  // Se cuenta desde la primera: del 31 de enero al 28 de febrero, y de ahí otra vez al 31 de marzo.
  return enMeses(n.fecha, mesesEntre(n.fecha, ultima) + (n.repite === 'mes' ? 1 : 12));
}

const vale = (n: Nota, dia: string) => !n.menos.includes(dia) && (!n.hasta || dia <= n.hasta);

/** Ese día le toca. */
export const leToca = (n: Nota, dia: string): boolean => hastaEl(n, dia) === dia && vale(n, dia);

/** La última vez antes de un día, si salió. Si ese día también le tocaba, aunque se haya quitado, la de antes ya no cuenta. */
export function laAnterior(n: Nota, dia: string): string | undefined {
  if (hastaEl(n, dia) === dia) return undefined;
  const f = hastaEl(n, dia);
  return f && vale(n, f) ? f : undefined;
}

/** La primera vez después de un día. */
export function laQueSigue(n: Nota, dia: string): string | undefined {
  if (!n.repite) return n.fecha > dia ? n.fecha : undefined;
  let f = despuesDel(n, dia);
  while (n.menos.includes(f)) f = despuesDel(n, f);
  return n.hasta && f > n.hasta ? undefined : f;
}

/** La hoja donde se tachó lo que tocaba ese día. Lo que se repite se puede tachar hasta la víspera de la vez que sigue. */
export function tachadaEn(n: Nota, dia: string): string | undefined {
  if (!n.repite) return n.hechas[0];
  const sigue = despuesDel(n, dia);
  return n.hechas.find((h) => h >= dia && h < sigue);
}
