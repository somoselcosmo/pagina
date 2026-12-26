import { limpiar, nuevoId } from '../../../base/formato';
import { raiz } from '../../../base/raiz';
import { kcalDe, type Receta } from './receta';
import { entenderRenglon } from './renglon';
import { LARGO, TOPE, type RecetaMia, type Renglon } from './tipos';

/*
 * Una receta mientras se escribe. La persona escribe como en un cuaderno y la app adelanta lo demás: qué se echa en cada
 * paso y cuántos minutos toma, por lo que dice el texto. Lo que la persona toque queda como ella diga.
 */

export interface PasoBorrador {
  id: string;
  texto: string;
  /** Como se escribió, o null: los que diga el texto */
  minutos: string | null;
  /** Lo que escogió la persona, o null: lo que nombre el texto */
  echa: string[] | null;
}

export interface Borrador {
  id: string;
  nombre: string;
  personas: number;
  sarten: boolean;
  kcal: string;
  /** Lo que lleva, un renglón por cosa, como se está escribiendo */
  texto: string;
  lleva: Renglon[];
  pasos: PasoBorrador[];
}

export const pasoVacio = (): PasoBorrador => ({ id: nuevoId(), texto: '', minutos: null, echa: null });
export const nuevoBorrador = (personas: number): Borrador => ({ id: nuevoId(), nombre: '', personas, sarten: false, kcal: '', texto: '', lleva: [], pasos: [pasoVacio()] });

/** Los renglones, con el id que ya tenían: así, corregir una palabra no saca la cosa de su paso. */
export function conRenglones(texto: string, antes: readonly Renglon[]): Renglon[] {
  const l = texto.split('\n').map(limpiar).filter(Boolean).slice(0, TOPE.renglones);
  const libres = [...antes];
  // Si son los mismos, el que cambió es el del mismo lugar. Si hay más o menos, se reconocen por lo que dicen.
  if (l.length === antes.length) return l.map((t, i) => ({ id: antes[i].id, texto: t }));
  return l.map((t) => {
    const i = libres.findIndex((x) => x.texto === t);
    return i === -1 ? { id: nuevoId(), texto: t } : libres.splice(i, 1)[0];
  });
}

// ---------- Lo que se adelanta ----------

/** Los minutos que dice un paso: «cocina 20 minutos», «media hora». */
export function minutosDe(texto: string): number {
  const t = texto.toLowerCase();
  const m = t.match(/(\d+)(?:\s*(?:a|o|-)\s*\d+)?\s*min/)?.[1];
  if (m) return Math.min(TOPE.minutos, Number(m));
  if (/hora y media/.test(t)) return 90;
  if (/media hora/.test(t)) return 30;
  const horas = t.match(/(\d+|una|dos|tres)\s+horas?\b/)?.[1];
  return horas ? Math.min(TOPE.minutos, 60 * ({ una: 1, dos: 2, tres: 3 }[horas] ?? Number(horas))) : 0;
}
export const minutosDelPaso = (p: PasoBorrador) => (p.minutos === null ? minutosDe(p.texto) : Math.min(TOPE.minutos, Number(p.minutos) || 0));

/** De estas se habla sin decir la parte: «echa el pollo». */
const A_SECAS = new Set(['pollo', 'carne', 'pescado', 'queso'].map(raiz));
/** Las palabras por las que un paso nombra algo: «pechuga de pollo» se dice «la pechuga» o «el pollo». */
function palabrasDe({ texto }: Renglon): string[] {
  const p = raiz(entenderRenglon(texto).que).split(' ');
  return [p[0], ...p.filter((x) => A_SECAS.has(x))];
}

/** Lo que se echa en cada paso. Cada cosa, una sola vez. */
export function loQueSeEcha({ pasos, lleva }: Pick<Borrador, 'pasos' | 'lleva'>): string[][] {
  const libres = new Set(lleva.map((x) => x.id));
  const tomar = (ids: readonly string[]) => ids.filter((id) => libres.delete(id));
  // Primero lo que escogió la persona: eso no se adivina.
  const escogidos = pasos.map((p) => p.echa && tomar(p.echa));
  return pasos.map((p, i) => {
    if (escogidos[i]) return escogidos[i];
    const dice = raiz(p.texto).split(' ');
    const todo = dice.includes(raiz('ingredientes'));
    return tomar(lleva.filter((x) => todo || palabrasDe(x).some((w) => dice.includes(w))).map((x) => x.id));
  });
}
export const sinPaso = (b: Borrador) => {
  const puestas = new Set(loQueSeEcha(b).flat());
  return b.lleva.filter((x) => !puestas.has(x.id));
};

// ---------- De un lado a otro ----------

export function aReceta(b: Borrador): RecetaMia {
  const echa = loQueSeEcha(b);
  const sueltas = sinPaso(b).map((x) => x.id);
  const pasos = b.pasos
    .map((p, i) => ({ texto: limpiar(p.texto).slice(0, LARGO.paso), minutos: minutosDelPaso(p), echa: echa[i] }))
    .filter((p) => p.texto);
  // Lo que no se puso en ningún paso se echa al comienzo.
  if (pasos.length) pasos[0] = { ...pasos[0], echa: [...pasos[0].echa, ...lasDeVacios(b, echa), ...sueltas] };
  const kcal = Math.min(TOPE.kcal, Number(b.kcal) || 0);
  return {
    id: b.id, nombre: limpiar(b.nombre).slice(0, LARGO.nombre), personas: b.personas, sarten: b.sarten, kcal: kcal || null,
    lleva: b.lleva.map((x) => ({ ...x, texto: x.texto.slice(0, LARGO.renglon) })), pasos,
  };
}
/** Lo que se había puesto en un paso que quedó sin escribir. */
const lasDeVacios = (b: Borrador, echa: string[][]) => b.pasos.flatMap((p, i) => (limpiar(p.texto) ? [] : echa[i]));

export const deReceta = (r: RecetaMia): Borrador => ({
  id: r.id, nombre: r.nombre, personas: r.personas, sarten: r.sarten, kcal: r.kcal ? String(r.kcal) : '',
  texto: r.lleva.map((x) => x.texto).join('\n'),
  lleva: r.lleva,
  pasos: r.pasos.length ? r.pasos.map((p) => ({ id: nuevoId(), texto: p.texto, minutos: p.minutos ? String(p.minutos) : '', echa: p.echa })) : [pasoVacio()],
});

/** Una receta de la app, copiada para cambiarla. */
export function aMiManera(r: Receta, personas: number): Borrador {
  const kcal = kcalDe(r);
  // Lo que solo se muestra también va en su paso, menos lo que se echa más adelante, como el pescado que primero se sazona.
  const seEcha = new Set(r.pasos.flatMap((p) => p.echa ?? []));
  return deReceta({
    id: nuevoId(), nombre: `${r.nombre} a mi manera`, personas, sarten: !!r.sarten, kcal: kcal && Math.round(kcal),
    lleva: r.lleva.map((x) => ({ id: x.id, texto: x.cuanto(personas) })),
    pasos: r.pasos.map((p) => ({ texto: p.texto, minutos: p.minutos ?? 0, echa: [...(p.echa ?? []), ...(p.muestra ?? []).filter((id) => !seEcha.has(id))] })),
  });
}
