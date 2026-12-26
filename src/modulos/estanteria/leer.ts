import { DatosMasNuevos } from '../../base/cajon';
import { lista, numero, objeto, repartidorDeIds, texto, type Suelto } from '../../base/crudo';
import { esFecha, sumarDias } from '../../base/fechas';
import { CLASES } from './clases';
import { enOrden } from './orden';
import { CLASE_IDS, LETRA_IDS, LUGAR_IDS, MOTIVO_IDS, PARECIO_IDS, TELA_IDS, TOPE, type Cosa, type DatosEstanteria, type Final } from './tipos';

export type Descartados = Record<'cosas' | 'finales', number>;

/** Un día que existe: «2026-02-31» no. */
const esDia = (f: unknown): f is string => esFecha(f) && sumarDias(f, 0) === f;
const dia = (f: unknown): string => (esDia(f) ? f : '');
const una = <T extends string>(x: unknown, de: readonly T[], siNo: T): T => (de.includes(x as T) ? (x as T) : siNo);
const entre = (x: unknown, menos: number, mas: number): number => Math.min(mas, Math.max(menos, Math.round(numero(x))));

/** De una serie, los capítulos de cada temporada. Si no se sabe cómo se reparten, van todos en una. */
function temporadasDe(x: unknown, largo: number): number[] {
  const l = lista(x).map((n) => entre(n, 0, TOPE.largo)).filter(Boolean).slice(0, TOPE.temporadas);
  return l.length ? l : [largo];
}

export function leerEstanteria(crudo: unknown): { datos: DatosEstanteria; descartados: Descartados } {
  const d = objeto(crudo);
  if (numero(d.version) > 1) throw new DatosMasNuevos();
  const descartados: Descartados = { cosas: 0, finales: 0 };
  const [deCosa, deFinal] = [repartidorDeIds(), repartidorDeIds()];

  const cosas: Cosa[] = [];
  for (const y of lista(d.cosas)) {
    const x = objeto(y);
    const titulo = texto(x.titulo).trim();
    if (!titulo) {
      descartados.cosas++;
      continue;
    }
    const id = deCosa(x.id, `sin-id-${titulo}`);
    const clase = una(x.clase, CLASE_IDS, 'otra');

    const finales: Final[] = [];
    for (const z of lista(x.finales)) {
      const f = objeto(z);
      const fecha = esDia(f.fecha) || /^\d{4}$/.test(texto(f.fecha)) ? texto(f.fecha) : '';
      if (!fecha && f.fecha) descartados.finales++;
      else finales.push({ id: deFinal(f.id, `${id}-${fecha}`), fecha, parecio: PARECIO_IDS.find((p) => p === f.parecio) ?? '', dejo: texto(f.dejo).trim() });
    }
    let en = una(x.en, LUGAR_IDS, finales.length ? 'repisa' : 'pila');
    // En su repisa solo está lo que se acabó. Si no dice cuándo, no se sabe.
    if (en === 'repisa' && !finales.length) finales.push({ id: deFinal(undefined, `${id}-fin`), fecha: '', parecio: '', dejo: '' });
    // Y lo que alguna vez se acabó no va en la caja.
    if (en === 'caja' && finales.length) en = 'repisa';

    const dicho = entre(x.largo, 0, TOPE.largo);
    const suele = dicho || CLASES[clase].suele;
    const temporadas = clase === 'serie' ? temporadasDe(x.temporadas, suele) : undefined;
    const largo = temporadas ? temporadas.reduce((a, b) => a + b, 0) : suele;
    const va = en === 'repisa' ? largo : en === 'pila' ? 0 : entre(x.va, 0, largo);
    const [ajeno, devuelto, prestado, tapa] = [x.ajeno, x.devuelto, x.prestado, x.tapa].map(objeto) as [Suelto, Suelto, Suelto, Suelto];
    const [de, era, a] = [ajeno.de, devuelto.de, prestado.a].map((n) => texto(n).trim());
    cosas.push({
      id,
      clase,
      titulo,
      de: texto(x.de).trim(),
      largo,
      ...((x.aprox === true || (!dicho && !lista(x.temporadas).length)) && { aprox: true }),
      ...(temporadas && { temporadas }),
      tapa: { tela: una(tapa.tela, TELA_IDS, 'verde'), letra: una(tapa.letra, LETRA_IDS, 'recta'), motivo: una(tapa.motivo, MOTIVO_IDS, 'estrella') },
      en,
      va,
      desde: en === 'voy' ? dia(x.desde) : '',
      desdeVa: en === 'voy' ? entre(x.desdeVa, 0, va) : 0,
      movida: en === 'voy' ? dia(x.movida) || dia(x.desde) : '',
      reco: texto(x.reco).trim(),
      ...(de && { ajeno: { de, para: dia(ajeno.para) } }),
      ...(!de && era && esDia(devuelto.fecha) && { devuelto: { de: era, fecha: devuelto.fecha } }),
      // Lo ajeno no se presta, y lo que se está leyendo está aquí.
      ...(!de && a && en === 'repisa' && { prestado: { a, desde: dia(prestado.desde) } }),
      finales: enOrden(finales),
    });
  }
  return { datos: { version: 1, cosas }, descartados };
}

export const estaVacio = (d: DatosEstanteria) => !d.cosas.length;
