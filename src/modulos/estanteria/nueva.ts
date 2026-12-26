import { nuevoId } from '../../base/formato';
import { CLASES } from './clases';
import { LETRA_IDS, MOTIVO_IDS, TELA_IDS, TOPE, type Cosa, type IdClase, type IdParecio, type Tapa } from './tipos';

/** Lo que se está escribiendo de una cosa, como está en los campos. */
export interface Escrita {
  clase: IdClase;
  titulo: string;
  de: string;
  largo: string;
  /** De una serie: lo que tiene cada temporada */
  temporadas: string[];
  tapa: Tapa;
  en: 'pila' | 'voy' | 'repisa';
  va: string;
  /** Cuándo se acabó: un día, un año, o '' si no se acuerda */
  fecha: string;
  parecio: IdParecio | '';
  dejo: string;
  reco: string;
  ajena: boolean;
  deQuien: string;
  para: string;
}

const uno = <T>(l: readonly T[], azar: () => number): T => l[Math.floor(azar() * l.length)];

/** Otra tapa, distinta de la que tiene. Con `cosas`, tampoco repite la tela de las últimas que se pusieron. */
export function otraTapa(antes: Tapa | null, cosas: readonly Cosa[] = [], azar: () => number = Math.random): Tapa {
  const usadas = new Set([antes?.tela, ...cosas.slice(0, 4).map((x) => x.tapa.tela)]);
  return {
    tela: uno(TELA_IDS.filter((t) => !usadas.has(t)), azar),
    letra: uno(LETRA_IDS, azar),
    motivo: uno(MOTIVO_IDS.filter((m) => m !== antes?.motivo), azar),
  };
}

export const enBlanco = (en: Escrita['en'], hoy: string, tapa: Tapa): Escrita => ({
  clase: 'libro', titulo: '', de: '', largo: '', temporadas: [''], tapa, en, va: '', fecha: hoy, parecio: 'gusto', dejo: '', reco: '', ajena: false, deQuien: '', para: '',
});

/** Como sale al corregirla. Lo que no se había dicho sale vacío. */
export function escritaDe(x: Cosa): Escrita {
  const f = x.finales.at(-1);
  return {
    clase: x.clase,
    titulo: x.titulo,
    de: x.de,
    largo: x.aprox || x.temporadas ? '' : String(x.largo),
    temporadas: x.aprox ? [''] : (x.temporadas ?? ['']).map(String),
    tapa: x.tapa,
    en: x.en === 'caja' ? 'pila' : x.en,
    va: '',
    fecha: f?.fecha ?? '',
    parecio: f?.parecio ?? '',
    dejo: f?.dejo ?? '',
    reco: x.reco,
    ajena: !!x.ajeno,
    deQuien: x.ajeno?.de ?? '',
    para: x.ajeno?.para ?? '',
  };
}

const cifras = (t: string): number => Math.min(TOPE.largo, Number(t.replace(/\D/g, '').slice(0, 4)) || 0);

/** Lo que dice de cuánto tiene. Si no se dijo, lo que suele tener una así. */
export function largoDe(e: Pick<Escrita, 'clase' | 'largo' | 'temporadas'>): Pick<Cosa, 'largo' | 'aprox' | 'temporadas'> {
  const { suele } = CLASES[e.clase];
  if (e.clase !== 'serie') {
    const largo = cifras(e.largo);
    return largo ? { largo } : { largo: suele, aprox: true };
  }
  const temporadas = e.temporadas.map(cifras).filter(Boolean).slice(0, TOPE.temporadas);
  return temporadas.length ? { largo: temporadas.reduce((a, b) => a + b, 0), temporadas } : { largo: suele, temporadas: [suele], aprox: true };
}

/** Como queda guardada. Con `era`, es la misma corregida: se queda donde está. */
export function cosaDe(e: Escrita, hoy: string, era?: Cosa): Cosa {
  const tiene = largoDe(e);
  const en = era?.en ?? e.en;
  const va = en === 'repisa' ? tiene.largo : era ? Math.min(era.va, tiene.largo) : en === 'voy' ? Math.min(cifras(e.va), tiene.largo) : 0;
  const ultimo = { fecha: e.fecha, parecio: e.parecio, dejo: e.dejo };
  const finales = era?.finales.length ? era.finales.with(-1, { ...era.finales.at(-1)!, ...ultimo }) : en === 'repisa' ? [{ id: nuevoId(), ...ultimo }] : [];
  const cuando = era ?? (en === 'voy' ? { desde: hoy, desdeVa: va, movida: hoy } : { desde: '', desdeVa: 0, movida: '' });
  return {
    id: era?.id ?? nuevoId(),
    clase: e.clase,
    titulo: e.titulo,
    de: e.de,
    ...tiene,
    tapa: e.tapa,
    en,
    va,
    desde: cuando.desde,
    desdeVa: Math.min(cuando.desdeVa, va),
    movida: cuando.movida,
    reco: e.reco,
    ...(e.ajena ? { ajeno: { de: e.deQuien, para: e.para } } : era?.devuelto && { devuelto: era.devuelto }),
    ...(!e.ajena && era?.prestado && { prestado: era.prestado }),
    finales,
  };
}
