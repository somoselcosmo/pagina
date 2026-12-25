import { sinTildes } from '../../base/formato';
import { planActual } from './cuentas';
import type { DatosHabitos, Habito } from './tipos';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada.
 * Lo que se marcó aquí manda: del archivo solo se agrega lo que falta.
 */

export interface Junta {
  datos: DatosHabitos;
  /** Lo que el archivo agrega */
  nuevos: Record<'habitos' | 'dias', number>;
  /** Hábitos que están en los dos lados con datos distintos: se dejan como están aquí */
  distintos: number;
}

/** El mismo, o uno sembrado en otro celular con el mismo nombre. */
const elDeAqui = (l: readonly Habito[], x: Habito) => l.find((h) => h.id === x.id) ?? l.find((h) => !h.hasta && !x.hasta && sinTildes(h.nombre) === sinTildes(x.nombre));

const comoEs = (h: Habito) => JSON.stringify([h.nombre, h.rato, h.forma, h.color, h.solo, h.hasta, { ...planActual(h), desde: '' }]);

export function juntar(aqui: DatosHabitos, archivo: DatosHabitos): Junta {
  const nuevos = { habitos: 0, dias: 0 };
  let distintos = 0;
  let habitos = [...aqui.habitos];
  for (const x of archivo.habitos) {
    const mio = elDeAqui(habitos, x);
    if (!mio) {
      habitos.push(x);
      nuevos.habitos++;
      continue;
    }
    const faltan = Object.keys({ ...x.hechos, ...x.vistos }).filter((f) => !(f in mio.hechos) && !(f in mio.vistos));
    nuevos.dias += faltan.length;
    const chocan = Object.keys(x.hechos).some((f) => f in mio.hechos && mio.hechos[f] !== x.hechos[f]);
    if (chocan || comoEs(mio) !== comoEs(x)) distintos++;
    const deAntes = x.planes.filter((p) => p.desde < mio.planes[0].desde);
    if (!faltan.length && !deAntes.length) continue;
    const suyo = {
      ...mio,
      planes: [...deAntes, ...mio.planes],
      hechos: { ...x.hechos, ...mio.hechos },
      vistos: { ...x.vistos, ...mio.vistos },
    };
    habitos = habitos.map((h) => (h === mio ? suyo : h));
  }
  return { datos: { version: 1, habitos }, nuevos, distintos };
}
