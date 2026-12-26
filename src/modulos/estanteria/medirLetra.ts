import { useSyncExternalStore } from 'react';
import type { IdLetra } from './tipos';

/*
 * Que cada título quepa en su lomo o en su tapa, sin partir palabras. Se mide cada palabra una vez y lo demás son
 * cuentas: con años de libros, medir en la pantalla se notaría.
 */

/** Cómo se escribe cada letra. La familia está en estilos/cosas.css. */
const LETRAS: Record<IdLetra, string> = { cuento: "400 100px 'Lomo', Georgia, serif", mano: "400 100px 'A mano', 'Nunito App', sans-serif", recta: "900 100px 'Nunito App', system-ui, sans-serif" };
/** Lo que ocupa cada renglón, según lo alto de la letra. Igual que en estilos/cosas.css. */
export const RENGLON = 1.06;
/** El navegador redondea: se deja un poquito de sobra. */
const HOLGURA = 1.03;

export type Medir = (texto: string) => number;

export interface Sitio {
  /** Lo que mide un renglón */
  largo: number;
  /** Lo que miden todos juntos */
  alto: number;
  /** La letra más grande y la más chica */
  max: number;
  min: number;
}
export interface Acomodado {
  renglones: string[];
  letra: number;
}

/** En qué renglones queda, con esa letra. null si una palabra no cabe. */
function partir(palabras: readonly string[], medidas: readonly number[], espacio: number, largo: number): string[] | null {
  const l: string[] = [];
  let usado = Infinity;
  for (const [i, p] of palabras.entries()) {
    if (medidas[i] > largo) return null;
    if (usado + espacio + medidas[i] <= largo) {
      l[l.length - 1] += ` ${p}`;
      usado += espacio + medidas[i];
    } else {
      l.push(p);
      usado = medidas[i];
    }
  }
  return l;
}

/** Lo que quepa de un texto en un renglón, con puntos al final. */
function recortar(t: string, medir: Medir, largo: number): string {
  let corto = t;
  while (corto && medir(`${corto}…`) > largo) corto = corto.slice(0, -1);
  return `${corto.trimEnd()}…`;
}

/** Busca la letra más grande con la que cabe. `medir` dice cuánto mide un texto con la letra en 1. */
export function acomodar(titulo: string, { largo, alto, max, min }: Sitio, medir: Medir): Acomodado {
  const palabras = titulo.split(/\s+/).filter(Boolean);
  const medidas = palabras.map((p) => medir(p) * HOLGURA);
  const espacio = medir(' ') * HOLGURA;
  for (let letra = max; letra >= min; letra -= 0.5) {
    const cabe = largo / letra;
    const l = partir(palabras, medidas, espacio, cabe);
    if (!l || l.length * RENGLON * letra > alto) continue;
    // Que no quede un renglón lleno y otro con una sola palabra.
    let mejor = l;
    for (let a = cabe * 0.95; ; a *= 0.95) {
      const otro = partir(palabras, medidas, espacio, a);
      if (!otro || otro.length > l.length) break;
      mejor = otro;
    }
    return { renglones: mejor, letra };
  }
  // Ni con la más chica: sale hasta donde quepa.
  const [cabe, deAlto] = [largo / min / HOLGURA, Math.max(1, Math.floor(alto / (RENGLON * min)))];
  const l: string[] = [];
  let resto = palabras.join(' ');
  while (resto && l.length < deAlto) {
    const esUltimo = l.length === deAlto - 1;
    const enteras = partir(resto.split(' '), resto.split(' ').map((p) => Math.min(medir(p), cabe)), medir(' '), cabe)!;
    const [primero] = enteras;
    if (esUltimo && enteras.length > 1) l.push(recortar(resto, medir, cabe));
    else l.push(medir(primero) > cabe ? recortar(primero, medir, cabe) : primero);
    resto = resto.slice(primero.length).trim();
  }
  return { renglones: l, letra: min };
}

// ---------- En la pantalla ----------

const regla = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
let medidas = new Map<string, number>();
let acomodados = new Map<string, Acomodado>();
const oyentes = new Set<() => void>();
let vez = 0;

/** Las letras se bajan la primera vez que se usan. Cuando llegan, se mide otra vez. */
let pedidas = false;
function pedir() {
  if (pedidas || typeof document === 'undefined') return;
  pedidas = true;
  Promise.allSettled(Object.values(LETRAS).map((l) => document.fonts.load(l))).then(() => {
    [medidas, acomodados] = [new Map(), new Map()];
    vez++;
    for (const f of oyentes) f();
  });
}

const medidor =
  (letra: IdLetra): Medir =>
  (t) => {
    const clave = `${letra} ${t}`;
    let mide = medidas.get(clave);
    if (mide === undefined) {
      if (regla) regla.font = LETRAS[letra];
      mide = regla ? regla.measureText(t).width / 100 : t.length * 0.5;
      medidas.set(clave, mide);
    }
    return mide;
  };

/** El título acomodado en su sitio, siempre al día con la letra que haya. */
export function useAcomodado(titulo: string, letra: IdLetra, sitio: Sitio): Acomodado {
  pedir();
  useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    () => vez,
  );
  const clave = `${letra} ${sitio.largo} ${sitio.alto} ${sitio.max} ${titulo}`;
  let a = acomodados.get(clave);
  if (!a) acomodados.set(clave, (a = acomodar(titulo, sitio, medidor(letra))));
  return a;
}
