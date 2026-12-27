/* La semana vuelta una carrera: cuántos pixeles son un minuto, dónde va el cuerpo en cada momento y qué estela deja. */
import { curva, figura } from './figura';
import { cuerpo } from './cuerpo';
import { minutos, type Dia } from './cuentas';

const suave = (u: number) => { const t = Math.min(1, Math.max(0, u)); return t * t * (3 - 2 * t); };
/** Lo que avanza un ciclo completo (dos pasos), en estaturas: quieto, caminando y corriendo. */
const avanza = (brio: number) => (brio < 1 ? 0.5 + 0.36 * brio : 0.86 + 0.5 * (brio - 1));

export interface Camino {
  alto: number;
  piso: number;
  fin: number;
  /** Dónde va y cómo, si han pasado `t` días. */
  en: (t: number) => { x: number; paso: number; brio: number; min: number };
  estela: { x: number; d: string; fuerza: number }[];
  corazon: string;
}
interface Como {
  alto: number;
  piso: number;
  x0: number;
  porMinuto: number;
  /** Sigue en marcha al final, en vez de quedarse parado. */
  sigue?: boolean;
  cada: number;
}
export function camino(dias: Dia[], { alto, piso, x0, porMinuto, sigue, cada }: Como): Camino {
  const bordes = dias.reduce<number[]>((b, d) => [...b, b.at(-1)! + d.min * porMinuto], [x0]);
  const fin = bordes.at(-1)!;
  const ultimo = dias.findLastIndex((d) => d.min > 0);
  const rampa = alto * 0.13;
  const brioEn = (x: number, i: number) => {
    const [a, b] = [bordes[i], bordes[i + 1]];
    if (i < 0 || b <= a) return 0;
    return dias[i].brio * suave((x - a) / rampa) * (sigue && i === ultimo ? 1 : suave((b - x) / rampa));
  };
  const diaDe = (x: number) => { const i = bordes.findIndex((b, j) => j > 0 && x <= b + 1e-6 && b > bordes[j - 1]); return i < 0 ? ultimo : i - 1; };
  // En qué parte del paso va en cada pixel, acomodado para que termine con las piernas abiertas.
  const pasos = [0];
  for (let x = x0; x < fin; x++) pasos.push(pasos.at(-1)! + 1 / (alto * avanza(brioEn(x + 0.5, diaDe(x + 0.5)))));
  const corre = (sigue ? 0.43 : 0) - pasos.at(-1)!;
  const pasoEn = (x: number) => { const k = Math.min(pasos.length - 1, Math.max(0, x - x0)); const i = Math.floor(k); return pasos[i] + ((pasos[i + 1] ?? pasos[i]) - pasos[i]) * (k - i) + corre; };
  const en: Camino['en'] = (t) => {
    if (t >= dias.length) return { x: fin, paso: pasoEn(fin), brio: sigue ? brioEn(fin, ultimo) : 0, min: minutos(dias) };
    const i = Math.floor(t);
    const u = i === ultimo && sigue ? 1 - (1 - (t - i)) ** 2 : suave(t - i);
    const x = bordes[i] + (bordes[i + 1] - bordes[i]) * u;
    return { x, paso: pasoEn(x), brio: brioEn(x, i), min: minutos(dias.slice(0, i)) + dias[i].min * u };
  };
  const estela: Camino['estela'] = [];
  for (let x = x0; x < fin - cada * 1.6; x += cada) {
    const f = figura(cuerpo(pasoEn(x), brioEn(x, diaDe(x))), 2);
    estela.push({ x, d: f.estela.map((l) => curva(l, alto, x, piso)).join(''), fuerza: (x - x0) / (fin - x0 || 1) });
  }
  let corazon = '';
  for (let x = x0; x <= fin; x += 3) { const c = figura(cuerpo(pasoEn(x), brioEn(x, diaDe(x))), 2).corazon; corazon += `${corazon ? 'L' : 'M'}${(x + c.x * alto).toFixed(1)} ${(piso + c.y * alto).toFixed(1)}`; }
  return { alto, piso, fin, en, estela, corazon };
}
