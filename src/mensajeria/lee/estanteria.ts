/* Las frases de La estantería: lo que se lee, se ve o queda para después. */
import { mayuscula as mayusculaDe } from '../../base/fechas';
import { limpiar } from '../../base/formato';
import type { IdClase } from '../../modulos/estanteria/tipos';
import { elMejor, raices } from '../cortar';
import { dice, numeros, plano } from '../frase';
import type { Contexto, Sale, Trozo } from '../tipos';

export const CLASE: readonly (readonly [IdClase, string])[] = [['pelicula', 'peliculas?|pelis?|documental'], ['serie', 'series?|capitulos?|temporada|novela'], ['disco', 'disco|album'], ['juego', 'juego|videojuego'], ['libro', 'libro|leer|leyendo|lei|pagina']];

export function deEstanteria(x: Trozo, c: Contexto, fecha: string): Sale | null {
  const { p, t } = x;
  const suyas = new Set(raices(p));
  const conocida = elMejor(c.estanteria.cosas, (y) => {
    const w = raices(plano(y.titulo));
    const van = w.filter((z) => suyas.has(z)).length;
    return van === w.length || (van >= 2 && van / w.length >= 0.6) ? van : 0;
  });
  const clase = conocida?.clase ?? CLASE.find(([, y]) => dice(p, y))?.[0] ?? (dice(p, 'ver|vi|viendo') ? 'pelicula' : 'libro');
  const m =
    /(?<![a-z])(?:(quiero (?:leer|ver)|me recomendaron|por leer|por ver|para leer|para ver)|((?:me )?(?:termine|acabe)(?: de (?:leer|ver|oir))?|(?:me )?vi|me lei)|((?:empece|arranque|comence)(?: a| con)?(?: (?:leer|ver))?|estoy (?:leyendo|viendo)))(?![a-z])/.exec(p);
  const voyEn = /(?:voy|llegue|quede) (?:en|a|por) (?:la |el )?(?:pagina|capitulo) (\d+)/.exec(p);
  const lei = /(?:lei|vi) (?:como )?(?:otr[oa]s )?(\d+|un|una|dos|tres|cuatro|cinco) (?:paginas?|capitulos?)/.exec(p);
  const voy = c.estanteria.cosas.filter((y) => y.en === 'voy');
  if (voyEn || lei) {
    const cual = conocida ?? voy.find((y) => (dice(p, 'capitulos?') ? y.clase === 'serie' : y.clase === 'libro'));
    if (!cual) return null;
    const cuantas = Number((voyEn ?? lei)![1]) || numeros((voyEn ?? lei)![1])[0]?.v || 1;
    return { a: 'estanteria', fecha, dato: { que: 'libro', paso: 'voy', id: cual.id, titulo: cual.titulo, clase: cual.clase, va: Math.min(cual.largo, voyEn ? cuantas : (cual.en === 'repisa' ? 0 : cual.va) + cuantas) } };
  }
  if (!m) return null;
  const deLibro = conocida || /leer|ver|leyendo|viendo|oir|lei/.test(m[0]) || CLASE.some(([, y]) => dice(p, y));
  if (!deLibro) return null;
  const titulo = conocida?.titulo ?? mayusculaDe(limpiar(t.slice(m.index + m[0].length).replace(/^\s*(?:(?:la|el|una|un) )?(?:pel[ií]culas?|pelis?|serie|libro|documental|disco|novela)(?!\p{L})/iu, '')).replace(/["«»“”.]/g, '')).slice(0, 80);
  if (!titulo || /^(?:a|con|en|anoche|ayer|muy|por|que|si|como) /i.test(`${titulo} `)) return null;
  return { a: 'estanteria', fecha, dato: { que: 'libro', paso: m[1] ? 'pila' : m[2] ? 'acabe' : 'empece', id: conocida?.id ?? '', titulo, clase, va: 0 } };
}
