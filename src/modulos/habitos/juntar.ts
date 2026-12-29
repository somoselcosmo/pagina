import { sinTildes } from '../../base/formato';
import { planActual } from './cuentas';
import { conHuecos, lugarLibre } from './losHuecos';
import type { DatosHabitos, Habito, Hueco } from './tipos';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada.
 * Lo que se marcó aquí manda: del archivo solo se agrega lo que falta.
 */

export interface Junta {
  datos: DatosHabitos;
  /** Lo que el archivo agrega */
  nuevos: Record<'habitos' | 'dias' | 'huecos', number>;
  /** Hábitos que están en los dos lados con datos distintos: se dejan como están aquí */
  distintos: number;
}

/** El mismo, o uno sembrado en otro celular con el mismo nombre. */
const elDeAqui = <T extends { id: string; nombre: string }>(l: readonly T[], x: T, sigue: (h: T) => boolean) =>
  l.find((h) => h.id === x.id) ?? l.find((h) => sigue(h) && sigue(x) && sinTildes(h.nombre) === sinTildes(x.nombre));

const comoEs = (h: Habito) => JSON.stringify([h.nombre, h.rato, h.forma, h.color, h.icono, h.solo, h.hasta, { ...planActual(h), desde: '' }]);

const loSuyo = (h: Hueco) => JSON.stringify([h.nombre, h.tapa, h.dejado]);

export function juntar(aqui: DatosHabitos, archivo: DatosHabitos): Junta {
  const nuevos = { habitos: 0, dias: 0, huecos: 0 };
  let distintos = 0;
  let habitos = [...aqui.habitos];
  for (const x of archivo.habitos) {
    const mio = elDeAqui(habitos, x, (h) => !h.hasta);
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
  let huecos = [...aqui.huecos];
  for (const x of archivo.huecos) {
    const mio = elDeAqui(huecos, x, (h) => !h.dejado);
    if (!mio) {
      // Si su sitio en la matera ya es de otro, toma uno libre.
      huecos.push(huecos.some((h) => h.lugar === x.lugar) ? { ...x, lugar: lugarLibre(huecos) } : x);
      nuevos.huecos++;
      continue;
    }
    const faltan = x.caidas.filter((f) => !mio.caidas.includes(f));
    nuevos.dias += faltan.length;
    if (loSuyo(mio) !== loSuyo(x)) distintos++;
    if (!faltan.length && x.desde >= mio.desde) continue;
    const suyo = { ...mio, desde: x.desde < mio.desde ? x.desde : mio.desde, caidas: [...mio.caidas, ...faltan].sort() };
    huecos = huecos.map((h) => (h === mio ? suyo : h));
  }
  return { datos: conHuecos({ habitos }, huecos), nuevos, distintos };
}
