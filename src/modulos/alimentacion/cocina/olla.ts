import type { Receta } from './receta';

/** Lo que hay en la olla en cada paso, para dibujarla. */

/** Dónde va quien está cocinando: el paso, y lo que ya echó en ese. */
export interface Donde {
  paso: number;
  echado: readonly string[];
}

export const porEchar = (r: Receta, { paso, echado }: Donde) => (r.pasos[paso].echa ?? []).filter((id) => !echado.includes(id));

/** Lo que ya está adentro. */
export function adentro(r: Receta, { paso, echado }: Donde): string[] {
  let l: string[] = [];
  for (const [i, p] of r.pasos.slice(0, paso + 1).entries()) {
    l = l.filter((id) => !p.saca?.includes(id));
    l.push(...(p.vuelve ?? []), ...(p.echa ?? []).filter((id) => i < paso || echado.includes(id)));
  }
  return l;
}

/** Lo que tiñe la olla en una receta propia, lo primero manda. En las de la app, cada paso trae su color. */
const TINEN: readonly (readonly [string, string])[] = [
  ['salsa', '#c93f2b'], ['hogao', '#d9722f'], ['tomate', '#dd6a45'], ['ahuyama', '#f29a35'], ['frijol', '#8d4436'], ['frijolh', '#7c2f22'], ['lenteja', '#97683a'], ['leche', '#f8f4e4'], ['crema', '#f8f4e4'],
  ['huevo', '#ffd65a'], ['criolla', '#f0d47a'], ['agua', '#d5e6e2'], ['aceite', '#f1d36a'],
];

/** El color de lo que hay adentro. null: está vacía */
export function colorDe(r: Receta, donde: Donde): string | null {
  if (r.mia) {
    const dibujos = adentro(r, donde).map((id) => r.lleva.find((x) => x.id === id)?.dibujo);
    return dibujos.length ? (TINEN.find(([d]) => dibujos.includes(d))?.[1] ?? '#e8d59c') : null;
  }
  let color: string | null = null;
  for (const [i, p] of r.pasos.slice(0, donde.paso + 1).entries()) {
    if (p.saca?.includes('agua')) color = null;
    if (i < donde.paso || !p.echa || p.echa.some((id) => donde.echado.includes(id))) color = p.color ?? color;
  }
  return color;
}

/** Lo que se deshace o se derrama: se ve en el color, y no flotando. */
const SIN_FORMA = new Set(['agua', 'aceite', 'sal', 'leche', 'salsa', 'hogao', 'mantequilla', 'harina', 'crema', 'libre']);

/** Los dibujos de lo que se ve flotar, sin llenar la olla. */
export function flotan(r: Receta, donde: Donde): string[] {
  return adentro(r, donde)
    .flatMap((id) => {
      const dibujo = r.lleva.find((x) => x.id === id)?.dibujo ?? 'libre';
      if (SIN_FORMA.has(dibujo)) return [];
      // En el sartén los huevos se revuelven; en la olla, queda la yema.
      if (dibujo === 'huevo') return r.sarten ? [] : ['yema', 'yema'];
      return dibujo === 'papa' ? ['papa', 'papa'] : [dibujo];
    })
    .slice(-10);
}
