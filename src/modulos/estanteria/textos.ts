import { diasEntre, fechaCorta, mayuscula } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import { CLASES, horasDe } from './clases';
import { enLugar, parteDe, plazoDe, porDevolver, ultimoFinal } from './cuentas';
import type { Cosa, Final, IdParecio } from './tipos';

/** 'la' o 'lo', para decir «la terminaste» o «lo terminaste» */
export const lo = (x: Pick<Cosa, 'clase'>): string => (CLASES[x.clase].ella ? 'la' : 'lo');

/** '24 páginas' o '1 capítulo' */
export const conUnidad = (x: Pick<Cosa, 'clase'>, n: number): string => cuantos(n, ...CLASES[x.clase].unidad);

/** 'hoy', 'mañana', 'ayer' o 'el 8 de enero'. Lo que viene pronto no lleva el año, aunque sea otro. */
export function enFrase(fecha: string, hoy: string): string {
  const faltan = diasEntre(hoy, fecha);
  if (faltan === 0) return 'hoy';
  if (faltan === 1) return 'mañana';
  if (faltan === -1) return 'ayer';
  return `el ${fechaCorta(fecha, faltan > 0 && faltan < 300 ? fecha : hoy)}`;
}

export interface Donde {
  /** Para la placa: 'pág. 212' o 'T2, cap. 4' */
  corto: string;
  /** 'Página 212' */
  largo: string;
  /** 'de 471' */
  de: string;
}

/** Hasta dónde va la cinta. */
export function dondeVa(x: Cosa, va = x.va): Donde {
  const de = `de ${x.aprox ? `${CLASES[x.clase].unidad[0] === 'minuto' ? 'unos' : 'unas'} ` : ''}${x.largo}`;
  const { sin, unidad } = CLASES[x.clase];
  if (!va) return { corto: sin.toLocaleLowerCase('es'), largo: sin, de: x.clase === 'serie' ? conUnidad(x, x.largo) : de };
  if (x.clase === 'libro') return { corto: `pág. ${va}`, largo: `Página ${va}`, de };
  if (x.clase === 'serie') {
    const l = x.temporadas ?? [x.largo];
    let [cap, t] = [va, 0];
    while (t < l.length - 1 && cap > l[t]) cap -= l[t++];
    return l.length > 1
      ? { corto: `T${t + 1}, cap. ${cap}`, largo: `Temporada ${t + 1}, capítulo ${cap}`, de: `de ${l[t]}. Son ${l.length} temporadas` }
      : { corto: `cap. ${cap}`, largo: `Capítulo ${cap}`, de };
  }
  return { corto: `${unidad[0] === 'minuto' ? 'min' : 'hora'} ${va}`, largo: conUnidad(x, va), de };
}

/** 'la página 212', 'el capítulo 4 de la temporada 2' o 'el minuto 40': lo que sigue a «Vas en». */
export function vasEn(x: Cosa): string {
  if (!x.va) return 'el comienzo';
  if (x.clase === 'libro') return `la página ${x.va}`;
  if (x.clase === 'serie') {
    const { largo } = dondeVa(x);
    const [temporada, capitulo] = largo.split(', ');
    return capitulo ? `el ${capitulo} de la ${temporada.toLocaleLowerCase('es')}` : `el ${largo.toLocaleLowerCase('es')}`;
  }
  return CLASES[x.clase].unidad[0] === 'minuto' ? `el minuto ${x.va}` : `la hora ${x.va}`;
}

/** 'media hora', 'dos horas' o 'unas 16 horas' */
export function tiempoDe(x: Cosa): string {
  const h = horasDe(x);
  if (h < 0.4) return 'unos minutos';
  if (h < 0.75) return 'media hora';
  if (h < 1.5) return 'una hora';
  return h < 2.5 ? 'dos horas' : `unas ${Math.round(h)} horas`;
}

export const PARECIO: Record<IdParecio, { digo: string; queda: string; dice: string }> = {
  encanto: { digo: 'Me encantó', queda: 'Queda de frente en la repisa', dice: 'Te encantó' },
  gusto: { digo: 'Me gustó', queda: 'Queda en su repisa', dice: 'Te gustó' },
  asi: { digo: 'Así así', queda: 'También cuenta', dice: 'Te pareció así así' },
  no: { digo: 'No me gustó', queda: 'Para no repetir', dice: 'No te gustó' },
};

/** 'el 2 de agosto', 'en 2024' o 'hace tiempo' */
export const cuandoFue = ({ fecha }: Pick<Final, 'fecha'>, hoy: string): string => (!fecha ? 'hace tiempo' : fecha.length === 4 ? `en ${fecha}` : enFrase(fecha, hoy));

/** 'La terminaste el 2 de agosto. Te encantó.' Si no es la primera vez, también lo dice. */
export function comoFue(x: Cosa, hoy: string): string {
  const f = ultimoFinal(x);
  if (!f) return '';
  const veces = x.finales.length > 1 ? ` Ya van ${x.finales.length} veces.` : '';
  return `${mayuscula(lo(x))} terminaste ${cuandoFue(f, hoy)}.${f.parecio ? ` ${PARECIO[f.parecio].dice}.` : ''}${veces}`;
}

/** Lo que se dice de algo prestado que hay que devolver. */
export function deQuienEs(x: Cosa, hoy: string, va = x.va): { dice: string; ojo: boolean } | null {
  if (!x.ajeno) return null;
  const { de, para } = x.ajeno;
  const p = plazoDe(x, hoy, va);
  if (!p) return { dice: `Es de ${de}.`, ojo: false };
  if (p.dias < 0) return { dice: `Es de ${de}, y se devolvía ${enFrase(para, hoy)}.`, ojo: true };
  return { dice: `Es de ${de} y se devuelve ${enFrase(para, hoy)}.${p.alDia ? ` Para alcanzar, son ${conUnidad(x, p.alDia)} al día.` : ''}`, ojo: p.alDia > 0 || p.dias <= 1 };
}

/** 'hace 7 semanas', 'hace 3 días' u 'hoy' */
export function haceCuanto(fecha: string, hoy: string): string {
  const dias = diasEntre(fecha, hoy);
  if (dias < 1) return 'hoy';
  if (dias < 14) return `hace ${cuantos(dias, 'día', 'días')}`;
  if (dias < 61) return `hace ${Math.round(dias / 7)} semanas`;
  const meses = Math.round(dias / 30.4);
  return meses < 24 ? `hace ${meses} meses` : `hace ${Math.floor(dias / 365.25)} años`;
}

/** Lo que se manda por WhatsApp para que la devuelvan. */
export const recordatorio = (x: Cosa): string => `Hola, ${x.prestado?.a}. ¿Cómo vas con «${x.titulo}»?`;

/** Con cuántos días de anticipación avisa el librito. */
export const AVISA = 14;

export interface Dice {
  cara: 'bien' | 'feliz' | 'pensando';
  /** Lo que va antes del título, el título y lo que sigue */
  partes: [string, string, string];
}

/** Lo que dice el librito encima de la estantería. */
export function loQueDice(cosas: readonly Cosa[], hoy: string): Dice {
  const voy = enLugar(cosas, 'voy');
  const [apuro] = porDevolver(cosas, hoy, AVISA);
  if (apuro) {
    const { para } = apuro.ajeno!;
    return { cara: 'pensando', partes: ['Ojo: ', apuro.titulo, ` se ${para < hoy ? 'devolvía' : 'devuelve'} ${enFrase(para, hoy)}.`] };
  }
  if (voy.length) {
    const adelante = voy.reduce((a, b) => (parteDe(b) > parteDe(a) ? b : a));
    return { cara: 'bien', partes: voy.length > 1 ? [`Vas en ${voy.length}. La que va más adelante es `, adelante.titulo, '.'] : ['Vas en ', adelante.titulo, '.'] };
  }
  if (enLugar(cosas, 'pila').length) return { cara: 'feliz', partes: ['No vas en nada. Mira la pila, a ver qué sigue.', '', ''] };
  return { cara: 'feliz', partes: ['¿Qué más te ha gustado?', '', ''] };
}

/** Cómo se lee en voz alta en la repisa. */
export function comoSeLee(x: Cosa): string {
  const nombre = `${CLASES[x.clase].uno}: ${x.titulo}`;
  if (x.prestado) return `El hueco de ${x.titulo}: ${lo(x)} tiene ${x.prestado.a}`;
  return x.en === 'voy' ? `${nombre}. Vas en ${vasEn(x)}` : nombre;
}
