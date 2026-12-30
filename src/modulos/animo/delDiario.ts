import { cuantos, limpiar, sinTildes } from '../../base/formato';
import type { DatosAnimo, Marca } from './tipos';

/*
 * El diario: una hoja por día, con lo que se marcó y lo que la persona quiso contar. Ningún otro módulo lo ve: no
 * está en comparte.ts. Al paraguas pasa solo lo que ella escoja.
 */

/**
 * Por si no se sabe por dónde empezar. Son otras si el día fue de lluvia o de tormenta. Sirven para hoy y para un día que ya pasó.
 * Se pueden agregar, pero no cambiar ni quitar: en las hojas guardadas, la pregunta se reconoce por su texto exacto.
 */
export const PREGUNTAS = {
  normal: [
    '¿Qué quieres recordar de este día dentro de un año?',
    '¿Con quién hablaste, y de qué?',
    '¿Qué salió distinto a lo que esperabas?',
    '¿Qué dejaste para mañana?',
    '¿En qué se te fue el tiempo sin darte cuenta?',
    '¿Qué viste, oíste o probaste por primera vez?',
    '¿Qué te hizo reír?',
    '¿Cuál fue el mejor rato, y dónde estabas?',
    '¿Qué título le pondrías a este día?',
    '¿Qué foto le tomarías a este día?',
    '¿Qué comiste que valió la pena?',
    '¿Qué sonaba de fondo: música, lluvia, gente?',
    '¿Qué olor o qué sabor te devuelve a este día?',
    '¿Qué decisión tomaste, así fuera pequeña?',
    '¿Qué hiciste por alguien, o alguien por ti?',
    '¿Qué te dio pereza y lo hiciste igual?',
    '¿Qué te quedaste con ganas de decir?',
    '¿Qué aprendiste, aunque parezca una bobada?',
    'Si repitieras este día, ¿qué harías igual y qué no?',
    '¿Qué te sorprendió de alguien?',
    '¿En qué gastaste, y valió la pena?',
    '¿Cómo se sintió tu cuerpo?',
    '¿Qué tienes ganas de que llegue?',
    '¿Qué te tuvo pensando más de la cuenta?',
    '¿Qué te salió bien, así nadie lo notara?',
    '¿Qué detalle se te va a olvidar si no lo escribes?',
    '¿En quién pensaste?',
    '¿Qué hiciste solo por gusto?',
    '¿Qué le contarías de este día a alguien que vive lejos?',
    '¿Qué empezaste, y qué terminaste?',
    '¿Qué lugar te gustó, aunque solo pasaras por ahí?',
    '¿En qué se diferenció del día anterior?',
  ],
  duro: [
    '¿Qué fue lo más pesado de este día?',
    '¿Qué te habría ayudado?',
    '¿A quién le contarías esto?',
    '¿Qué parte ya pasó?',
    '¿Hubo un rato menos pesado? ¿Cuál?',
    '¿Qué parte no depende de ti?',
    '¿Qué le dirías a alguien que quieres, si tuviera un día así?',
    '¿Qué puede esperar?',
    '¿Qué hiciste bien, aun con un día así?',
    '¿Dónde lo sentiste en el cuerpo?',
    '¿Quién estuvo ahí, o quién habrías querido que estuviera?',
    '¿Qué es lo más pequeño que te aliviaría?',
    '¿Has pasado por algo parecido? ¿Qué te sirvió?',
    '¿Qué te ayudaría a descansar?',
  ],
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

/** Las que todavía caben en una hoja: ni las que ya se contestaron ahí, ni la que está a la vista. */
export function porPreguntar(texto: string, preguntas: readonly string[]): string[] {
  const estan = new Set(partes(texto).map((p) => p.pregunta));
  return preguntas.filter((q) => !estan.has(q));
}
/** Las que se contestaron en las últimas hojas, de la más vieja a la más nueva. */
export const contestadas = (escritos: DatosAnimo['escritos']): string[] =>
  escritos.slice(-90).flatMap((e) => partes(e.texto).flatMap((p) => p.pregunta || []));
/**
 * Una al azar. Van primero las que no han salido (`salieron` va de la más vieja a la más nueva); cuando ya salieron todas,
 * una de la mitad que hace más tiempo no sale.
 */
export function alAzar(quedan: readonly string[], salieron: readonly string[], azar = Math.random()): string {
  const nuevas = quedan.filter((q) => !salieron.includes(q));
  const entre = nuevas.length ? nuevas : quedan.toSorted((a, b) => salieron.lastIndexOf(a) - salieron.lastIndexOf(b)).slice(0, Math.ceil(quedan.length / 2));
  return entre[Math.floor(azar * entre.length)];
}
/** Pone una pregunta al final de la hoja. Si la última no se ha contestado, la cambia por esta. */
export function conPregunta(texto: string, pregunta: string): string {
  const l = partes(texto);
  return enUno([...(l.at(-1)!.texto.trim() ? l : l.slice(0, -1)), { pregunta, texto: '' }]);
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
