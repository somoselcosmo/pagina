import { sumarDias } from '../../base/fechas';
import { limpiar, nuevoId } from '../../base/formato';
import { poner, quitar } from '../../base/listas';
import type { IdModulo } from '../catalogo';
import { diaSemana } from './calendario';
import type { DatosAlmanaque, Nota } from './tipos';
import { laAnterior, laQueSigue } from './veces';

/*
 * Todo lo que se puede cambiar en El almanaque. Devuelven otros datos y dejan intacto lo que no tocan: así se sabe qué
 * deshacer (deshacer.ts).
 */

export type Escrita = Pick<Nota, 'que' | 'fecha' | 'hora' | 'repite' | 'dias'>;

/** Lo escrito, como se guarda. Lo de cada semana empieza en el primero de sus días. */
export function enLimpio({ que, fecha, hora, repite, dias }: Escrita): Escrita {
  const x: Escrita = { que: limpiar(que), fecha, hora, repite, dias: repite === 'semana' ? (dias.length ? dias : [diaSemana(fecha)]) : [] };
  return repite === 'semana' && !x.dias.includes(diaSemana(fecha)) ? { ...x, fecha: laQueSigue({ ...NUEVA, ...x }, fecha)! } : x;
}
const NUEVA = { id: '', hechas: [], menos: [], hasta: '' };
export const nuevaNota = (x: Escrita): Nota => ({ ...NUEVA, id: nuevoId(), ...enLimpio(x) });

export const ponerNota = (d: DatosAlmanaque, n: Nota): DatosAlmanaque => ({ ...d, notas: poner(d.notas, n) });
export const quitarNota = (d: DatosAlmanaque, id: string): DatosAlmanaque => ({ ...d, notas: quitar(d.notas, id) });

const cambiarNota = (d: DatosAlmanaque, id: string, hacer: (n: Nota) => Nota): DatosAlmanaque => ({ ...d, notas: d.notas.map((n) => (n.id === id ? hacer(n) : n)) });

/** Tacha algo en una hoja o, si ya estaba tachado ahí, lo destacha. */
export const tachar = (d: DatosAlmanaque, id: string, hoja: string): DatosAlmanaque =>
  cambiarNota(d, id, (n) => {
    if (!n.repite) return { ...n, hechas: n.hechas.length ? [] : [hoja] };
    return { ...n, hechas: n.hechas.includes(hoja) ? n.hechas.filter((h) => h !== hoja) : [...n.hechas, hoja].sort() };
  });

/** Quita una sola vez de algo que se repite. */
export const quitarVez = (d: DatosAlmanaque, id: string, vez: string): DatosAlmanaque => cambiarNota(d, id, (n) => ({ ...n, menos: [...n.menos, vez].sort() }));

/** Lo que se repite deja de salir desde un día. Lo de antes sigue en sus hojas; si no había nada antes, se quita. */
export const hastaAhi = (d: DatosAlmanaque, id: string, vez: string): DatosAlmanaque =>
  d.notas.some((n) => n.id === id && n.fecha < vez)
    ? cambiarNota(d, id, (n) => ({ ...n, hasta: sumarDias(vez, -1), hechas: n.hechas.filter((h) => h < vez), menos: n.menos.filter((m) => m < vez) }))
    : quitarNota(d, id);

/** Desde dónde se cuenta lo que sigue. Lo que es los 31 no se puede contar desde el 28 de febrero: se cuenta desde el 31 de enero, que ya no sale. */
function desdeAhi(n: Nota, vez: string): Pick<Nota, 'fecha' | 'menos'> {
  const antes: string[] = [];
  let f = vez;
  if (n.repite === 'mes' || n.repite === 'ano') while (f.slice(8) !== n.fecha.slice(8)) antes.push((f = laAnterior({ ...n, menos: [], hasta: '' }, sumarDias(f, -1))!));
  return { fecha: f, menos: antes };
}

/**
 * Cambia lo escrito. De lo que se repite, `vez` dice cuál de las veces se está cambiando: con `solo`, esa queda aparte;
 * si no, cambian esa y las que siguen, y lo que ya pasó se queda como estaba.
 */
export function corregir(d: DatosAlmanaque, id: string, x: Escrita, vez: string, solo: boolean): DatosAlmanaque {
  const n = d.notas.find((y) => y.id === id);
  if (!n) return d;
  if (!n.repite) {
    const nueva = enLimpio(x);
    // Si se cambia de día, vuelve a estar por hacer.
    return cambiarNota(d, id, () => ({ ...n, ...nueva, hechas: nueva.fecha === n.fecha ? n.hechas : [] }));
  }
  if (solo) return ponerNota(quitarVez(d, id, vez), nuevaNota({ ...x, repite: '' }));
  const nueva = enLimpio(x);
  // Si solo cambió el texto o la hora, se sigue contando desde donde venía.
  const igual = nueva.fecha === vez && nueva.repite === n.repite && nueva.dias.join() === n.dias.join();
  if (n.fecha >= vez) return cambiarNota(d, id, () => ({ ...n, ...nueva }));
  const desde = igual ? desdeAhi(n, vez) : { fecha: nueva.fecha, menos: [] };
  const sigue: Nota = { ...n, ...nueva, id: nuevoId(), fecha: desde.fecha, hechas: n.hechas.filter((h) => h >= vez), menos: [...desde.menos, ...n.menos.filter((m) => m >= vez)].sort() };
  return ponerNota(hastaAhi(d, id, vez), sigue);
}

/** Pasa algo a otro día, sin cambiar lo demás. De lo que se repite, solo esa vez. */
export function pasarA(d: DatosAlmanaque, id: string, vez: string, fecha: string): DatosAlmanaque {
  const n = d.notas.find((x) => x.id === id);
  return n ? corregir(d, id, { ...n, fecha }, vez, true) : d;
}

/** Arranca las hojas hasta la víspera de `sigue`. */
export const arrancar = (d: DatosAlmanaque, sigue: string): DatosAlmanaque => ({ ...d, pegada: sigue });

/** Si un módulo pone su sello o no. */
export const ponerSello = (d: DatosAlmanaque, id: IdModulo, pone: boolean): DatosAlmanaque => ({ ...d, sellos: { ...d.sellos, [id]: pone } });
