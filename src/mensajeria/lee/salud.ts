/* Las frases de Salud: moverse, lo que duele, los remedios y las medidas. El peso va para Alimentación. */
import { mayuscula as mayusculaDe } from '../../base/fechas';
import { limpiar } from '../../base/formato';
import { deMoverse } from '../../modulos/ejercicio';
import { DOLENCIA, raices } from '../cortar';
import { dice, plano } from '../frase';
import type { Contexto, Sale, Trozo } from '../tipos';

const SE_MOVIO =
  '(?:fui|vine|sali|volvi|subi|baje|llegue)(?: [a-z]+){0,2} (?:caminando|trotando|corriendo|a pie|en bici\\p{L}*|en cicla)|camine|trote|corri|nade|baile|pedalee|entrene|patine|reme|ejercite|me ejercite|(?:monte|anduve|sali)(?: en| a)? (?:bici\\p{L}*|cicla)|fui (?:al?|a la) (?:\\p{L}+ )?(?:gimnasio|gym|nadar|trotar|correr|caminar|yoga|pilates|zumba|spinning|futbol|jugar|ciclovia|natacion|piscina|crossfit|boxeo)|(?:sali|fui|salimos) a (?:caminar|trotar|correr|montar|bailar|nadar|jugar)|hice (?:.*?)(?:ejercicios?|yoga|pesas|pilates|cardio|bici|spinning|sentadillas|abdominales|flexiones|rutina|gimnasio|gym|zumba|crossfit|estiramientos)|jugue (?:.*?)(?:futbol|micro|tenis|basquet\\p{L}*|voleibol|baloncesto|padel)|pasee (?:al?|a la|a mi) perr\\p{L}*|(?:tuve |fui a )?clase de (?:yoga|zumba|spinning|pilates|baile|natacion)|subi (?:las )?escaleras|mil pasos';
const EN_INFINITIVO: Record<string, string> = { camine: 'caminar', trote: 'trotar', corri: 'correr', nade: 'nadar', baile: 'bailar', pedalee: 'bicicleta', entrene: 'entrenar', patine: 'patinar', reme: 'remar', ejercite: 'ejercicio', jugue: 'jugar', pasee: 'pasear', subi: 'subir', piscina: 'nadar', padel: 'tenis', caminando: 'caminar', trotando: 'trotar', corriendo: 'correr', pie: 'caminar' };

export function deMover(x: Trozo, c: Contexto, fecha: string): Sale | null {
  if (!dice(x.p, SE_MOVIO)) return null;
  const m = deMoverse(x.p.replace(/[a-z]+/g, (w) => EN_INFINITIVO[w] ?? w).replace(/una hora y (\d+|veinte|quince|diez|treinta|cuarenta)(?: minutos)?/, (_, n) => `${60 + (Number(n) || { diez: 10, quince: 15, veinte: 20, treinta: 30, cuarenta: 40 }[n as 'diez'] || 0)} minutos`));
  if (!m) return null;
  let { min } = m;
  let supuse: string | undefined;
  // A paso normal son unos cien pasos por minuto.
  const pasos = x.nums.find((n) => /^\s?pasos/.test(x.p.slice(n.f)))?.v;
  if (!min && pasos && pasos >= 500) [min, supuse] = [Math.min(600, Math.round(pasos / 500) * 5), `Son unos ${Math.min(600, Math.round(pasos / 500) * 5)} minutos`];
  const suyo = min ? undefined : c.habitos.habitos.map((h) => (h.hasta ? null : deMoverse(h.nombre))).find((h) => h?.min && h.que === m.que);
  if (suyo) [min, supuse] = [suyo.min, `Los ${suyo.min} minutos de tu hábito`];
  return { a: 'salud', fecha, ...(supuse && { supuse }), dato: { que: 'mover', cual: m.que, min } };
}

export const DEL_MEDICO = 'odontolog\\p{L}*|dentista|medic[oa]|doctora?|oculista|optometr\\p{L}*|oftalmolog\\p{L}*|dermatolog\\p{L}*|psicolog\\p{L}*|terapia|examen(?:es)? de|laboratorio|ginecolog\\p{L}*|pediatra|fisioterapia|cardiolog\\p{L}*|control medico|ortodoncia|vacuna';

export function delCuerpo(x: Trozo, c: Contexto, fecha: string): Sale | null {
  const { p } = x;
  const num = (de: number, a: number) => x.nums.find((n) => !n.plata && n.v >= de && n.v <= a)?.v;
  if (/^(?:hoy |ya )?(?:me )?(?:peso|pese|estoy pesando)(?![a-z])/.test(p)) {
    const kg = num(25, 260);
    if (kg) return { a: 'alimentacion', fecha, dato: { que: 'peso', kg } };
  }
  const medida = /(?<![a-z])(pulso|cintura)(?![a-z])/.exec(p)?.[1] as 'pulso' | 'cintura' | undefined;
  if (medida) {
    const valor = num(35, 200);
    if (valor) return { a: 'salud', fecha, dato: { que: 'medida', cual: medida, valor } };
  }
  if (dice(p, 'tome|me tome')) {
    const r = c.salud.remedios.find((y) => raices(p).includes(raices(plano(y.nombre).replace(/\d.*/, ''))[0]));
    if (r) return { a: 'salud', fecha, dato: { que: 'remedio', id: r.id, nombre: r.nombre } };
  }
  if (new RegExp(`(?<!\\p{L})${DOLENCIA}`, 'u').test(`${p} `)) return { a: 'salud', fecha, dato: { que: 'senti', texto: mayusculaDe(limpiar(x.t.replace(/^(?:hoy|ya|ahorita) /i, ''))) } };
  return null;
}
