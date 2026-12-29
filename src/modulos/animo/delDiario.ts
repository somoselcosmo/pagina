import { cuantos, limpiar, sinTildes } from '../../base/formato';
import type { DatosAnimo, Marca } from './tipos';

/*
 * El diario: una hoja por día, con lo que se marcó y lo que la persona quiso contar. Ningún otro módulo lo ve: no
 * está en comparte.ts. Al paraguas pasa solo lo que ella escoja.
 */

/** Por si no se sabe por dónde empezar. Son otras si el día fue de lluvia o de tormenta. */
export const PREGUNTAS = {
  normal: [
    '¿Qué quieres recordar de este día dentro de un año?',
    '¿Con quién hablaste, y de qué?',
    '¿Qué salió distinto a lo que esperabas?',
    '¿Qué dejaste para mañana?',
    '¿En qué se te fue el tiempo sin darte cuenta?',
    '¿Qué viste, oíste o probaste por primera vez?',
  ],
  duro: ['¿Qué fue lo más pesado de este día?', '¿Qué te habría ayudado?', '¿A quién le contarías esto?', '¿Qué parte ya pasó?'],
} as const;

/** Un pedazo de la hoja: lo que se contestó a una pregunta o, sin ella, lo que se escribió por su cuenta. */
export interface Parte {
  pregunta: string;
  texto: string;
}
const TODAS: ReadonlySet<string> = new Set(Object.values(PREGUNTAS).flat());

/**
 * La hoja se guarda como un solo texto, y cada pregunta va en su propio renglón, encima de su respuesta. Así viaja en la copia
 * y se lee igual en una versión de antes. Lo suelto, si hay, va de primero.
 */
export function partes(texto: string): Parte[] {
  const l: (Parte & { renglones: string[] })[] = [{ pregunta: '', texto: '', renglones: [] }];
  for (const renglon of texto.split('\n')) {
    if (TODAS.has(renglon)) l.push({ pregunta: renglon, texto: '', renglones: [] });
    else l.at(-1)!.renglones.push(renglon);
  }
  if (l.length > 1 && !l[0].renglones.length) l.shift();
  return l.map(({ pregunta, renglones }) => ({ pregunta, texto: renglones.join('\n') }));
}
/** Al revés: vuelve a ser un solo texto, letra por letra. */
export const enUno = (l: readonly Parte[]) => l.map((p) => (p.pregunta ? `${p.pregunta}\n${p.texto}` : p.texto)).join('\n');
/** Lo que se guarda: las preguntas que no se contestaron se quedan por fuera. */
export const enLimpio = (texto: string) => enUno(partes(texto).filter((p) => p.texto.trim()));
/** Solo lo que escribió la persona. */
export const sinPreguntas = (texto: string) => partes(texto).map((p) => p.texto).join('\n');

/** Pone una pregunta al final de la hoja. Si la última no se ha contestado, la cambia por otra. Las que ya se contestaron no se repiten; sin más, devuelve null. */
export function conPregunta(texto: string, preguntas: readonly string[]): string | null {
  const l = partes(texto);
  const ultima = l.at(-1)!;
  // Sigue desde la última: una que se saltó no vuelve a salir de una vez.
  const va = preguntas.indexOf(ultima.pregunta) + 1;
  const sigue = [...preguntas.slice(va), ...preguntas.slice(0, va)].find((q) => !l.some((p) => p.pregunta === q));
  if (!sigue) return null;
  return enUno([...(ultima.texto.trim() ? l : l.slice(0, -1)), { pregunta: sigue, texto: '' }]);
}
/** Agrega algo que se escribió en otra parte, sin que parezca la respuesta a una pregunta. */
export function conMas(texto: string, mas: string): string {
  const [uno, ...otras] = partes(texto);
  if (uno.pregunta) return enUno([{ pregunta: '', texto: mas }, uno, ...otras]);
  return enUno([{ ...uno, texto: uno.texto.trim() ? `${uno.texto}\n\n${mas}` : mas }, ...otras]);
}

/** Las marcas de cada día. */
export function porDia(marcas: readonly Marca[]): Map<string, Marca[]> {
  const dias = new Map<string, Marca[]>();
  for (const m of marcas) {
    const suyas = dias.get(m.fecha);
    if (suyas) suyas.push(m);
    else dias.set(m.fecha, [m]);
  }
  return dias;
}

/** Lo que se escribió, partido en frases. Las preguntas no son suyas. */
export function frases(hoja: string): string[] {
  const texto = sinPreguntas(hoja);
  const partes = 'Segmenter' in Intl ? [...new Intl.Segmenter('es', { granularity: 'sentence' }).segment(texto)].map((x) => x.segment) : texto.split('\n');
  return partes.map(limpiar).filter(Boolean);
}

// ---------- Buscar ----------

/** Sin tildes ni mayúsculas, y cada letra en su mismo puesto: así se sabe cuál marcar. */
const plano = (texto: string) =>
  Array.from(texto, (c) => {
    const x = sinTildes(c) || ' ';
    return x.length === c.length ? x : c;
  }).join('');

export interface Hallada {
  fecha: string;
  /** El pedazo donde está: lo de antes, lo que se buscó y lo de después */
  trozo: readonly [string, string, string];
}

/** Los días donde está eso, del más nuevo al más viejo: en el diario o en lo que se escribió al mover la cometa. */
export function buscar({ escritos, marcas }: Pick<DatosAnimo, 'escritos' | 'marcas'>, que: string): Hallada[] {
  const q = plano(limpiar(que.normalize('NFC')));
  if (!q) return [];
  const halladas = new Map<string, Hallada>();
  const mirar = (fecha: string, crudo: string) => {
    if (halladas.has(fecha)) return;
    const texto = limpiar(crudo.normalize('NFC'));
    const i = plano(texto).indexOf(q);
    if (i < 0) return;
    // Que se alcance a ver en los dos renglones que salen.
    const desde = i > 40 ? texto.indexOf(' ', i - 30) + 1 : 0;
    const antes = i <= 40 ? texto.slice(0, i) : `…${texto.slice(desde > 0 && desde <= i ? desde : i - 30, i)}`;
    halladas.set(fecha, { fecha, trozo: [antes, texto.slice(i, i + q.length), texto.slice(i + q.length, i + q.length + 200)] });
  };
  for (const e of escritos) mirar(e.id, sinPreguntas(e.texto));
  for (const m of marcas) if (m.texto) mirar(m.fecha, m.texto);
  return [...halladas.values()].sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
}

export const enCuantos = (n: number) => `Está en ${cuantos(n, 'día', 'días')}`;
