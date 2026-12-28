/*
 * El cuaderno de La mensajería: corta la frase, y dice qué va para cada módulo. No es inteligencia artificial: son listas
 * de palabras y reglas, y todo pasa en el celular. Lo que no conoce lo deja suelto, para que la persona escoja la celda.
 */
import { entender as entenderFecha } from '../../src/base/entender';
import { sumarDias } from '../../src/base/fechas';
import { dinero } from '../../src/base/formato';
import { limpiar, mayusculaDe } from './texto';
import { raiz } from '../../src/base/raiz';
import type { Ejercicio } from '../../src/modulos/asuntos';
import type { IdModulo } from '../../src/modulos/catalogo';
import type { Clima } from '../../src/modulos/dibujos/Cometa';
import type { DatosAlimentacion } from '../../src/modulos/alimentacion/tipos';
import { ALIMENTOS } from '../../src/modulos/alimentacion/avocado/datos/alimentos';
import type { DatosAlmanaque, Repite } from '../../src/modulos/almanaque/tipos';
import type { DatosAnimo, Que as QueTrae } from '../../src/modulos/animo/tipos';
import type { DatosCasa } from '../../src/modulos/casa/tipos';
import type { DatosEstanteria, IdClase } from '../../src/modulos/estanteria/tipos';
import type { DatosFinanzas } from '../../src/modulos/finanzas/tipos';
import { SURTIDO as DE_LA_CASA } from '../../src/modulos/casa/surtido';
import type { IdCosa } from '../../src/modulos/casa/tipos';
import { deMoverse } from '../../src/modulos/habitos/ejercicio';
import type { DatosHabitos } from '../../src/modulos/habitos/tipos';
import { entender as entenderMercado, type Entendido } from '../../src/modulos/mercado/entender';
import { avanceDeuda } from '../../src/modulos/finanzas/cuentas';
import { pendientes } from '../../src/modulos/finanzas/fijos';
import { esDelSurtido } from '../../src/modulos/mercado/surtido';
import type { DatosMercado } from '../../src/modulos/mercado/tipos';
import type { DatosSalud } from '../../src/modulos/salud/tipos';
import { con, cuentaAlgo, diaDeAntes, dice, enSingular, estabaOtro, infinitivos, loHizoOtro, numeros, plano, verbos, type Numero } from './frase';

export type Dato =
  /** `fijo`: es uno de los pagos fijos que faltaban por anotar */
  | { que: 'gasto' | 'ingreso'; monto: number; nota: string; categoria: string; cuenta: string; fijo?: { id: string; fecha: string } }
  /** Un pago de una deuda que ya estaba. `debia` es lo que faltaba antes de este pago, y `tambien`, si cuenta como gasto o ingreso */
  | { que: 'abono'; id: string; quien: string; tipo: 'debo' | 'medeben'; monto: number; debia: number; tambien: boolean }
  | { que: 'deuda'; tipo: 'debo' | 'medeben'; monto: number; quien: string }
  | { que: 'ahorro'; monto: number; meta: string; nombre: string }
  | { que: 'retiro'; monto: number; de: string; a: string }
  | { que: 'agua'; vasos: number }
  | { que: 'comida'; comida: 'desayuno' | 'almuerzo' | 'cena' | 'snacks'; platos: { id: string; cantidad: number }[]; sinEncontrar: string[] }
  | { que: 'peso'; kg: number }
  | { que: 'mover'; cual: Ejercicio; min: number }
  | { que: 'senti'; texto: string }
  | { que: 'medida'; cual: 'pulso' | 'cintura'; valor: number }
  | { que: 'cita'; con: string; hora: string }
  | { que: 'remedio'; id: string; nombre: string }
  /** `clima` va vacío mientras no se escoge */
  | { que: 'cielo'; clima: Clima | ''; punto: { viento: number; altura: number }; trae: QueTrae[]; texto: string }
  | { que: 'diario'; texto: string }
  /** `nueva`: es de las que La casa conoce, y no estaba */
  | { que: 'hecho'; id: string; nombre: string; nueva?: { cosa: IdCosa; cada: number } }
  | { que: 'cai'; id: string; nombre: string }
  | { que: 'falta'; cosas: Entendido[] }
  | { que: 'llevo'; ids: string[]; nombres: string[] }
  | { que: 'nota'; texto: string; hora: string; repite: '' | Repite; dias: number[] }
  | { que: 'libro'; paso: 'acabe' | 'empece' | 'pila' | 'voy'; id: string; titulo: string; clase: IdClase; va: number };

export interface Encargo {
  id: string;
  /** De dónde a dónde va en la frase */
  i: number;
  f: number;
  a: IdModulo;
  dato: Dato;
  fecha: string;
  /** Lo que la app supuso, para decirlo */
  supuse?: string;
  /** Lo sabe porque la persona se lo enseñó */
  aprendido?: true;
  /** Es de un módulo que la persona no tiene */
  sinAgregar?: true;
}
/** Lo que se entendió de un pedazo, sin decir todavía de cuál. */
export type Sale = Omit<Encargo, 'id' | 'i' | 'f'>;
export interface Suelto {
  id: string;
  i: number;
  f: number;
  texto: string;
}

/** De las que se pueden anotar, cuál es. Una deuda es dos: lo que me deben y lo que debo. */
export type Clase = Exclude<Dato['que'], 'deuda'> | 'medeben' | 'debo';
export const claseDe = (x: Dato): Clase => (x.que === 'deuda' ? x.tipo : x.que);

/** Lo que la persona le enseñó: qué es, y lo que siempre lleva igual. */
export interface Ensenado {
  /** Con las palabras que usó, para poder mostrárselo */
  dicho: string;
  a: IdModulo;
  clase: Clase;
  pone: Partial<Dato>;
}

export interface Contexto {
  hoy: string;
  /** 'HH:MM' */
  ahora: string;
  finanzas: DatosFinanzas;
  alimentacion: DatosAlimentacion;
  mercado: DatosMercado;
  habitos: DatosHabitos;
  animo: DatosAnimo;
  casa: DatosCasa;
  almanaque: DatosAlmanaque;
  estanteria: DatosEstanteria;
  salud: DatosSalud;
  /** Los que la persona tiene */
  modulos: readonly IdModulo[];
  aprendido: ReadonlyMap<string, Ensenado>;
}

/** Un pedazo de la frase. */
interface Trozo {
  i: number;
  f: number;
  t: string;
  p: string;
  nums: Numero[];
  verbos: string[];
  /** Empieza con algo que se reconoce, no solo después de una «y» */
  abre: boolean;
  /** Lo que hizo otra persona, o cómo estaba: no es de uno */
  otro: boolean;
  /** «No caminé», «casi compro», «se me olvidó tender la cama»: no se hizo */
  no: boolean;
}

// ---------- Cortar ----------

const EMOCIONES: readonly (readonly [Clima, string])[] = [
  ['tormenta', 'estresad\\p{L}*|furios[oa]|con (?:mucha )?rabia|brav[oa]|emberracad[oa]|emputad[oa]|berrac[oa]|verrac[oa]|enojad[oa]|histeric[oa]|desesperad[oa]|de mal genio|agobiad[oa]|saturad[oa]|frustrad[oa]|indignad[oa]|ofuscad[oa]|hart[oa]|con estres'],
  ['lluvia', 'trist\\p{L}*|desanimad[oa]|deprimid[oa]|bajonead[oa]|achantad[oa]|decaid[oa]|melancolic[oa]|con ganas de llorar|entusad[oa]|tusad[oa]|muy mal|re mal|mal|fatal|decepcionad[oa]|desilusionad[oa]|sol[oa]|horrible|terrible|llore|vuelt[oa] mier\\p{L}*'],
  ['neblina', 'cansad\\p{L}*|agotad[oa]|con (?:mucho )?sueno|rendid[oa]|molid[oa]|mamad[oa]|muert[oa]|fundid[oa]|vuelt[oa] nada|enguayabad[oa]|con guayabo|con pereza|desvelad[oa]|trasnochad[oa]|sin (?:energia|ganas|fuerzas)|pesad[oa]|cansancio'],
  ['ventarron', 'nervios[oa]|con nervios|ansios[oa]|con ansiedad|afanad[oa]|(?:de|con) (?:mucho )?afan|preocupad[oa]|inquiet[oa]|acelerad[oa]|intranquil[oa]|asustad[oa]|angustiad[oa]|con (?:mucho )?miedo'],
  ['sol', 'feli[zc]\\p{L}*|content[oa]|alegre|animad[oa]|motivad[oa]|con (?:mucha |toda la )?energia|con toda|dichos[oa]|emocionad[oa]|entusiasmad[oa]|enamorad[oa]|orgullos[oa]|agradecid[oa]|(?:super|muy|re|requete) ?bien|excelente|genial|increible|chever\\p{L}*|bacan[oa]?|de buen genio|buenisim[oa]|maravillos[oa]|buen'],
  ['nublado', 'mas o menos|normal|regular|ni bien ni mal|asi asi|ahi vamos|ahi voy|confundid[oa]|aburrid[oa]|rar[oa]'],
  ['despejado', 'tranquil\\p{L}*|en paz|relajad[oa]|calmad[oa]|seren[oa]|descansad[oa]|aliviad[oa]|en calma|bien'],
];
const UNA_EMOCION = EMOCIONES.map(([, x]) => x).join('|');
const ME_SIENTO = '(?:(?:hoy|ahorita|ya|yo|aqui|la verdad) )*(?:no )?(?:estoy|ando|me siento|me senti|me levante|me desperte|amaneci|quede|sigo|estuve|vengo|me tiene|me puse|estaba)(?! en \\d)';
const ME_DIO = '(?:que|tan|(?:tengo|siento|me dio|me da)(?: una| un| mucha| mucho| tanta| tanto)?)';
const QUE_DIA = '(?:que|fue un|tuve un|ha sido un|un) (?:buen |mal )?dia\\p{L}*(?: (?:tan|muy|mas|super|re))?|' + ME_DIO + ' (?:pereza|rabia|tristeza|felicidad|alegria|cansancio|estres|sueno|dicha|susto|miedo|ansiedad|nervios)|(?:me fue|dormi|descanse|nos fue) (?:super |muy |re )?(?:bien|mal)|mala noche|no dormi nada|casi no dormi|dormi (?:muy )?poquit?[oa]|no tengo (?:ganas de nada|fuerzas|energia)|ahi vamos|ahi voy';
const DOLENCIA = '(?:me (?:duelen?|arden?|pican?|molesta) |(?:tengo|me dio|amaneci con|sigo con|estoy con) (?:mucho |mucha |un |una |algo de |un poco de )?(?:dolor|gripa|gripe|fiebre|tos|migrana|nauseas|mareos?|diarrea|alergia|rinitis|colicos?|calambres?|acidez|gastritis|malestar|escalofrio)|me maree|vomite|dolor de )';
const HAY_QUE_COMPRAR = '(?:hay que|toca|tengo que|necesito|necesitamos|falta|recordar|acordarme de|para|me falta) (?:comprar|traer|llevar)|comprar|traer|(?:me |nos )?(?:hacen? falta|faltan?)|necesito|necesitamos|se (?:me |nos )?(?:esta |estan )?(?:acabo|acabaron|acabando|termino)|(?:ya )?no (?:hay|queda|quedan|tenemos|tengo)|traiga|traigan|compre(?:me|n)|traeme|trae|apunta(?:r|me)?|anota(?:r|me)?|agregar|pon(?:er|ga)? en la lista';
const POR_HACER = '(?:pasado manana |(?<!la )manana |hoy |luego |despues )?(?:(?<!no )(?:tengo|hay|toca|tocaba|falta|debo|me toca|necesito|quiero|voy|vamos|tenemos)(?: que| a)? (?=\\p{L}+(?:ar|er|ir)(?:me|te|se|le|les|lo|la|nos)?(?!\\p{L}))|recordar(?:me)?(?: que)?|recuerdame|acordarme (?:de )?(?:que )?|(?:que )?no (?:se me |me |se )?olvid(?:e|ar|arme)(?: de)?|pendiente(?: de)?|(?:(?:tengo|tenemos|hay) )?(?:una |un |la |el )?(?:cita|reunion|cumpleanos|cumple|examen|entrega)|ir (?:a|al) )';

/** Lo que abre un pedazo nuevo, además de los verbos en pasado. */
const ABREN = [ME_SIENTO + '(?= )', QUE_DIA, DOLENCIA.replace(/ \)$/, ')'), HAY_QUE_COMPRAR, POR_HACER, '(?:me |nos |le |les )?(?:pagaron|me pago|entraron|entro|llegaron|llego|consignaron|regalaron|dieron|mandaron|mando|transfirieron|costo|costaron|valio|salio en|cobraron|clavaron|quitaron|descontaron|debe|deben|quedo debiendo)', '(?:le |les )?debo (?=\\d|\\p{L}+ mil)', 'peso (?=\\d)', 'pulso (?=\\d)', 'cintura (?=\\d)', 'voy en (?:la )?(?:pagina|el capitulo)', 'estoy (?:leyendo|viendo)'];
const UNEN = /[.;:!?\n]+(?=\s|$)|,(?!\d)|(?<![\p{L}\d])(?:y|e|pero|luego|despues|entonces|tambien|ademas|mas tarde|y ya)(?![\p{L}\d])/gu;

function trozosDe(t: string): Trozo[] {
  const p = plano(t);
  const nums = numeros(p);
  const cortes = new Map<number, 'fuerte' | 'suave'>([[0, 'suave']]);
  const saltan: [number, number][] = [];
  for (const m of p.matchAll(UNEN)) {
    const f = m.index + m[0].length;
    // En «treinta y cinco», «72 y medio», «3:45» o «p. m.» no se corta.
    if (nums.some((n) => m.index > n.i && f <= n.f) || /\b[ap]$/.test(p.slice(0, m.index)) || (m[0][0] === ':' && /\d$/.test(p.slice(0, m.index)) && /^\d/.test(p.slice(f)))) continue;
    saltan.push([m.index, f]);
    if (!cortes.has(f)) cortes.set(f, 'suave');
  }
  const abren = [
    ...verbos(t, p).map((v) => [v.i, v.f, true] as const),
    ...ABREN.flatMap((x) => [...p.matchAll(con(x, 'gu'))].map((m) => [m.index, m.index + m[0].length, false] as const)),
  ].sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  let [hasta, eraVerbo] = [-1, false];
  for (const [desde, f, esVerbo] of abren) {
    // En «porque Camila me pagó» el nombre es de lo que ella hizo.
    const i = desde - (/^(?:ya )?(?:me|nos) (?:ya )?(?:pago|abono|debe|devolvio|consigno|dio|mando)/.test(p.slice(desde)) ? (/(?<![a-z])(?:porque|que) ((?:(?:mi|el|la|don|doña) )?[a-zñ]+ )$/.exec(p.slice(0, desde))?.[1].length ?? 0) : 0);
    if (eraVerbo && !esVerbo && i <= hasta + 1 && /^(?:una |un |la |el )?(?:cita|reunion|examen|entrega|cumple)/.test(p.slice(i))) continue;
    // «Feliz porque terminé» y «el regalo que me dieron» son una sola cosa. «Feliz porque me pagaron 300 mil», dos.
    const [antes, porHacer] = [p.slice(0, i), !esVerbo && con(`^(?:${POR_HACER}|${HAY_QUE_COMPRAR})`).test(p.slice(i))];
    const pega = porHacer ? /(?<![a-z])(?:porque|por|con|de|para|del|al|sobre|en|tiene|tienen)\s$/ : /(?<![a-z])(?:porque|que|cuando|donde|aunque|mientras|como|por|si|quien|con|para|desde)\s$/;
    // «No me pagaron», «ni leí», «iba a comprar»: lo de antes le cambia el sentido.
    if (/(?<![a-z])(?:no|ni|nunca|tampoco|casi(?: que)?|iba a|queria|quise|quisiera|deberia|pense en|olvid[eo](?: de)?)\s$/.test(antes)) {
      hasta = Math.max(hasta, f);
      continue;
    }
    // «El dueño estaba bravo»: es de él, y completo.
    if (!esVerbo && /^estaba(?![a-z])/.test(p.slice(i)) && estabaOtro(t, p, i) && !/[.,;:!?\n]\s*$|(?<![a-z])(?:y|pero|que|entonces|luego|despues)\s$/.test(antes)) continue;
    // «Mi sobrina cumple años» es una sola cosa.
    if (/^cumple(?!anos)/.test(p.slice(i)) && /\p{L} $/u.test(antes) && !/(?<![a-z])(?:y|que|hoy|manana|el|\p{L}+es|sabado|domingo) $/u.test(antes)) continue;
    if (pega.test(antes) && !(/porque\s$/.test(antes) && (nums.some((n) => n.plata && n.i > i && n.i < f + 40) || /^.{0,24}(?:me|nos) (?:ya )?pag(?:o|aron) lo que/.test(p.slice(i))))) continue;
    // «Me duele» dentro de «hoy me duele» es lo mismo, y en «el 3 tengo cita» la cita es lo que tiene.
    if (i < hasta || (i <= hasta + 1 && !esVerbo && !eraVerbo)) {
      hasta = Math.max(hasta, f);
      continue;
    }
    [hasta, eraVerbo] = [f, esVerbo];
    cortes.set(i, 'fuerte');
  }
  const lista = [...cortes].sort((a, b) => a[0] - b[0]);
  const trozos = lista.flatMap(([de, como], k) => {
    let [i, f] = [de, k + 1 < lista.length ? lista[k + 1][0] : t.length];
    for (const [a, b] of saltan) {
      if (a <= i && b > i && b <= f) i = b;
      if (b === f && a >= i) f = a;
    }
    while (i < f && /[\s,.;:!?]/.test(t[i])) i++;
    while (f > i && /[\s,;:!?]/.test(t[f - 1])) f--;
    return f > i ? [trozo(t, p, nums, i, f, como === 'fuerte')] : [];
  });
  // «El jueves a las 3 | cita con el odontólogo», «Camila | me pagó»: lo que solo dice cuándo, o quién, es de lo que sigue.
  const soloQuien = (x: Trozo, y: Trozo) => !x.verbos.length && x.t.split(/\s+/).length <= 3 && /^(?:ya )?(?:me|nos) (?:ya )?(?:pago|abono|debe|devolvio|consigno|transfirio|mando|dio|quedo debiendo)(?![a-z])/.test(y.p) && !/[.;!?\n]/.test(t.slice(x.f, y.i)) && !dice(x.p, `${UNA_EMOCION}|gracias`);
  return trozos.reduceRight<Trozo[]>((l, x) => (l[0] && (soloCuando(x) || soloQuien(x, l[0])) ? [trozo(t, p, nums, x.i, l[0].f, l[0].abre), ...l.slice(1)] : [x, ...l]), []);
}
/** «Ayer», «el jueves a las 3», «en la mañana»: dice cuándo, y no qué. */
function soloCuando(x: Trozo): boolean {
  if (x.verbos.length) return false;
  const e = entenderFecha(x.t, '2026-01-01');
  const queda = plano(e.que).replace(con('ayer|anoche|antier|anteayer|hoy|ahorita|temprano|por|en|la|las|noche|tarde|manana|medio ?dia|esta|pasad[oa]|el|a|rato|es|cae|sera', 'gu'), ' ').trim();
  return !queda && x.t.length > 2;
}
const NO_SE_HIZO =
  /^(?:(?:y|que|hoy|ayer|anoche|antier|pero|al final|al fin|ya|todavia|aun|yo|esta (?:manana|tarde|noche)|en todo el dia) )*(?:(?:no|nunca|tampoco|ni|casi(?: que)?)(?! solo| solamente)(?: no)?(?: (?:me|nos|le|les|lo|la|los|las|se|te|he|hemos))* \p{L}+|(?:se me (?:olvido|paso)|me olvide de|olvide|deje de|evite|quise|queria|pense en|iba a|debi|deberia|deberiamos|quisiera|me falto) (?=\p{L}))/u;
function trozo(t: string, p: string, nums: readonly Numero[], i: number, f: number, abre: boolean): Trozo {
  const [suyo, plan] = [t.slice(i, f), p.slice(i, f)];
  const estaba = plan.search(/(?<![a-z])estaba(?![a-z])/);
  return { i, f, t: suyo, p: plan, abre, no: NO_SE_HIZO.test(plan), otro: loHizoOtro(suyo, plan) || (estaba >= 0 && estabaOtro(t, p, i + estaba)), nums: nums.filter((n) => n.i >= i && n.f <= f).map((n) => ({ ...n, i: n.i - i, f: n.f - i })), verbos: verbos(suyo, plan).map((v) => v.v) };
}

// ---------- Palabras ----------

const VACIAS = new Set('y e o u de del la el los las lo un una unos unas en a al con por para que me mi mis te se le les nos su sus ya hoy ayer anoche antier esta este ese eso muy mas tan como otra otro vez rato poco'.split(' '));
const raices = (p: string) => raiz(p.split(/\s+/).filter((x) => !VACIAS.has(x)).join(' ')).split(' ').filter((x) => x && !VACIAS.has(x));

/** Qué tanto se parece lo que se hizo a algo que ya tiene nombre: «lavé el tanque» y «Lavar el tanque». 0 si no es. */
function parecido({ p, verbos: v }: Trozo, nombre: string): number {
  const palabras = plano(nombre).split(/[^a-zñ]+/).filter((x) => x && !VACIAS.has(x) && !/^(?:minutos?|horas?|veces|despues|antes|noche|manana|tarde|dia)$/.test(x));
  const verbo = /(?:ar|er|ir)(?:me|se)?$/.test(palabras[0] ?? '') ? palabras[0].replace(/(?:me|se)$/, '') : '';
  const cosas = (verbo ? palabras.slice(1) : palabras).map(raiz);
  const suyas = new Set(raices(p));
  const van = cosas.filter((x) => suyas.has(x)).length;
  if (verbo) return v.some((x) => infinitivos(x).includes(verbo)) && (!cosas.length || van / cosas.length >= 0.5) ? 1 + van : 0;
  return v.length && cosas.length && van === cosas.length ? van : 0;
}
const elMejor = <T>(l: readonly T[], vale: (x: T) => number): T | undefined => l.map((x) => ({ x, n: vale(x) })).filter((y) => y.n > 0).sort((a, b) => b.n - a.n)[0]?.x;

// ---------- Finanzas ----------

const SALE = 'gaste|gastamos|pague|pagamos|costo|costaron|valio|valieron|salio en|salieron en|cobraron|clavaron|quitaron|descontaron|transferi|consigne|gire|compre|compramos|eche|di|deje|comi|tome|bebi|pase la tarjeta|hice mercado|se (?:me |nos )?(?:fue|fueron)|tanquee|invite|regale|aporte|abone|perdi|multa';
const LE_DIERON = '(?:me|nos) (?:ya )?(?:dio|regalo|giro|transfirio|consigno|paso|entrego|colaboro con)';
const ENTRA = `${LE_DIERON}|pagaron|me (?:ya )?pago|nos pago|me abono|me abonaron|me devolvio|me devolvieron|entraron|entro|llegaron|llego|consignaron|gane|regalaron|dieron|mandaron|mando|transfirieron|recibi|vendi|cobre|sueldo|quincena|nomina|salario|prima`;
const CATEGORIAS: readonly (readonly [string, string])[] = [
  ['Mercado', 'mercado|exito|d1|ara|olimpica|carulla|jumbo|fruver|plaza|tienda|supermercado|verduras?|frutas?|leche|huevos|pan|panaderia|aseo|jabon'],
  ['Restaurantes', 'almuerzo|desayuno|cena|comida|restaurante|corrientazo|domicilio|rappi|hamburguesas?|pizzas?|perro caliente|empanadas?|pollo|jugos?|helados?|tintos?|cafe|capuchino|onces|postre|torta|salchipapas?|arepas?|sushi|asado|parrilla|mecato|gaseosa|pandebonos?|bunuelos?|sancocho|bandeja|ajiaco'],
  ['Transporte', 'bus|buses|buseta|taxi|uber|didi|indriver|cabify|gasolina|tanque[eo]?|peajes?|parqueadero|metro|transmilenio|sitp|pasajes?|moto|carro|mio|colectivo|bici|llantas?|mototaxi|tiquetes?|avion'],
  ['Vivienda', 'arriendo|administracion|hipoteca|vivienda|muebles?|ferreteria|plomero|electricista'],
  ['Servicios', 'luz|agua|gas|internet|celular|recarga|plan|energia|recibos?|servicios|acueducto|telefono|codensa|enel|epm|claro|movistar|tigo|wom'],
  ['Salud', 'drogueria|farmacia|medicinas?|medicamentos?|remedios?|pastillas?|medico|odontologo|examen(?:es)?|copago|eps|gafas|terapia|vacuna|consulta'],
  ['Mascotas', 'perro|gato|veterinari[oa]|concentrado|arena|mascota'],
  ['Entretenimiento', 'cine|boletas?|concierto|netflix|spotify|disney|rumba|tragos?|cervezas?|bar|juegos?|paseo|fiesta|teatro|partido|aguardiente|ron|entradas?|piscina'],
  ['Ropa', 'ropa|zapatos|tenis|camisas?|camisetas?|pantalon(?:es)?|jean|chaqueta|medias|vestido|gorra|falda|interiores'],
  ['Educación', 'curso|libros?|universidad|colegio|matricula|cuadernos?|fotocopias|clases?|semestre|utiles'],
];
/** Lo que sobra al empezar o al terminar, para que quede solo en qué fue. */
const SOBRA = new Set([...VACIAS, ...`${SALE}|${ENTRA}|mandaron|hice|fue|fueron|son|eran|como|cada|solo|total|plata|pesos|hermano`.split('|').filter((x) => !/ |mercado|sueldo|quincena|nomina|salario|prima|multa|hermano/.test(x)), 'manana', 'tarde', 'noche', 'antoje', 'fui', 'almorce', 'desayune', 'cene', 'pase', 'mande', 'le', 'yo', 'tambien', 'aqui', 'alla']);
const COMIDA_DE: Record<string, string> = { almorce: 'Almuerzo', desayune: 'Desayuno', cene: 'Cena', tanquee: 'Gasolina' };

function enQueFue(dicho: string): string {
  let t = dicho;
  for (const n of numeros(plano(t)).reverse()) if (n.plata || !n.deOtraCosa) t = `${t.slice(0, n.i)} ${t.slice(n.f)}`;
  t = t.replace(/pas[eé] (?:la )?tarjeta(?: por)?|hice (?=mercado)|(?:me |nos )?sali[oó] en|(?<!\p{L})ped[ií](?:mos)?(?!\p{L})|(?:me |nos )?(?:toc[oó]|tuve que|tuvimos que|toca) (?=pagar|comprar)|(?<!\p{L})(?:pagar|comprar|gastar)(?:me)?(?!\p{L})/giu, ' ').replace(/(?<!\p{L})(?:con|por|desde|en) (?:la |el |mi )?(?:nequi|daviplata|efectivo|tarjeta(?: de cr[eé]dito| d[eé]bito)?|banco|bancolombia|davivienda)(?!\p{L})/giu, ' ');
  const w = t.split(/\s+/).filter(Boolean);
  const sobra = (s: string) => SOBRA.has(plano(s).replace(/[^a-zñ0-9]/g, ''));
  while (w.length && sobra(w[0])) w.shift();
  while (w.length && sobra(w.at(-1)!)) w.pop();
  return mayusculaDe(limpiar(w.join(' ')).replace(/[.,;:]+$/, '').replace(/(?<!\p{L})(?:por|en|de) (?=(?:por|en|de) )/gu, '').replace(/(, | y )(?:el|la|los|las) /g, '$1')).slice(0, 60);
}

function categoriaDe(nota: string, c: Contexto): string {
  const [p, r] = [plano(nota), raiz(nota)];
  const { gasto } = c.finanzas.categorias;
  // Si ya se anotó algo así, va donde fue la última vez.
  const antes = r && c.finanzas.movimientos.findLast((m) => m.tipo === 'gasto' && raiz(m.nota) === r)?.categoria;
  const cual = antes || CATEGORIAS.find(([, x]) => dice(p, x))?.[0] || gasto.find((g) => dice(p, plano(g))) || (esDelSurtido(nota) ? 'Mercado' : 'Otros');
  return gasto.includes(cual) ? cual : (gasto.at(-1) ?? 'Otros');
}

const cuentaDe = (p: string, c: Contexto) => c.finanzas.cuentas.find((x) => dice(p, `(?:con|por|desde|en|a) (?:la |el |mi )?${plano(x.nombre)}`))?.id ?? '';
const quienEs = (t: string) => mayusculaDe(limpiar(/(?<!\p{L})a (?:la |el |mi |don |doña )?(.+)$/iu.exec(t)?.[0].replace(/^a (?:la |el )?/iu, '') ?? '').replace(/^mi /i, 'Mi '));

function deBanco(x: Trozo, c: Contexto): Sale | null {
  const m = /(compraste|compra|pagaste|pago|retiraste|transferiste|recibiste)/.exec(x.p);
  const n = x.nums.find((y) => y.plata);
  if (!m || !n || !/bancolombia|davivienda|nequi|daviplata|bbva|bogota|t\.? ?(?:deb|cred)|tarjeta/.test(x.p)) return null;
  const en = /(?<!\p{L})en (.+?)(?: con | desde |, | el \d| a las |$)/iu.exec(x.t)?.[1] ?? '';
  const d = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(x.p);
  const nota = mayusculaDe(limpiar(en).toLocaleLowerCase('es')).slice(0, 60);
  return { a: 'finanzas', fecha: d ? `${d[3]}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}` : c.hoy, dato: { que: m[1] === 'recibiste' ? 'ingreso' : 'gasto', monto: n.v, nota, categoria: m[1] === 'recibiste' ? 'Otros' : categoriaDe(nota, c), cuenta: '' } };
}

/** Cuánta plata dice. «Gasté 30 en el almuerzo» son treinta mil; en «compré un helado» o «pagué dos pasajes» el número cuenta cosas. */
function cuanto(x: Trozo, esPlata = dice(x.p, `${SALE}|${ENTRA}|debo|preste|ahorre`)): { v: number; f: number; supuse?: string } | undefined {
  const n = x.nums.find((y) => y.plata);
  // «Me tomé la losartán de 50» no dice cuánto valió.
  if (n || !esPlata || (dice(x.p, 'comi|tome|bebi') && !dice(x.p, 'gaste|pague|compre|costo|valio|cobraron'))) return n;
  const cuenta = (y: Numero) => /^un[oa]?$/.test(x.p.slice(y.i, y.f)) || (!dice(x.p, 'gaste|me gaste') && /^ (?!(?:en|de|del|por|con|y|a|al|para)(?![a-z]))[a-z]/.test(x.p.slice(y.f)));
  const miles = x.nums.find((y) => !y.deOtraCosa && y.v >= 1 && y.v < 1000 && !/a las? $/.test(x.p.slice(0, y.i)) && !cuenta(y));
  return miles && { v: miles.v * 1000, f: miles.f, supuse: 'Supuse que son miles' };
}

export const deudasAbiertas = (c: Contexto) => c.finanzas.deudas.map((d) => ({ d, debia: avanceDeuda(d).falta })).filter((y) => y.debia > 0);
/** Un pago de esa deuda. También cuenta como gasto o ingreso si la última vez se anotó así. */
export const abonoA = ({ d, debia }: ReturnType<typeof deudasAbiertas>[number], monto: number, c: Contexto): Dato => ({ que: 'abono', id: d.id, quien: d.nombre, tipo: d.tipo, monto, debia, tambien: c.finanzas.movimientos.some((m) => m.id === d.abonos.at(-1)?.mov) });

/** «Camila me pagó 50 mil», «le aboné 200 a la tarjeta»: es de una deuda que ya estaba. */
function deAbono(x: Trozo, c: Contexto, fecha: string): Sale | null {
  const tipo = dice(x.p, '(?:me|nos) (?:ya )?(?:pago|abono|devolvio|consigno|transfirio|giro|mando|dio|paso)|recibi') ? 'medeben' : dice(x.p, 'abone|pague|pagamos|di|pase|transferi|consigne|gire|mande|devolvi|cancele') ? 'debo' : '';
  if (!tipo) return null;
  // «Pagué con la tarjeta» no es pagar la tarjeta.
  const p = x.p.replace(con('(?:con|por|desde|pase) (?:la |mi )?tarjeta(?: de (?:credito|debito))?', 'gu'), ' ');
  const suyas = raices(p);
  const cual = elMejor(deudasAbiertas(c).filter((y) => y.d.tipo === tipo), (y) => raices(plano(y.d.nombre)).filter((w) => suyas.includes(w)).length);
  if (!cual) return null;
  const n = cuanto(x);
  if (n) return { a: 'finanzas', fecha, ...(n.supuse && { supuse: n.supuse }), dato: abonoA(cual, n.v, c) };
  // Sin decir cuánto, solo si no habla de otra cosa: «Camila me pagó el almuerzo» no es la deuda.
  const nombre = raices(plano(cual.d.nombre));
  const otras = raices(p.replace(con('ya|todo|toda|completo|completa|lo que (?:me |le )?debia|la plata|la cuota|la deuda|pago|abono|devolvio|abone|pague|pagamos|devolvi|cancele', 'gu'), ' ')).filter((w) => !nombre.includes(w));
  if (otras.length) return null;
  const toda = tipo === 'medeben' || dice(p, 'todo|toda|completo|completa|lo que (?:le )?debia');
  const cuota = Math.min(cual.d.cuota ?? 0, cual.debia);
  return { a: 'finanzas', fecha, ...((toda || cuota > 0) && { supuse: toda ? 'Supuse que fue todo' : 'Supuse que fue la cuota' }), dato: abonoA(cual, toda ? cual.debia : cuota, c) };
}

/** El pago fijo que toca por estos días y es el mismo que está diciendo: «pagué el arriendo», «me pagaron la quincena». */
export function pagoFijo(tipo: 'gasto' | 'ingreso', nota: string, categoria: string, monto: number, c: Contexto) {
  const suyas = raices(plano(nota));
  return pendientes(c.finanzas, c.hoy, sumarDias(c.hoy, 10)).find((y) => y.de === 'fijo' && y.tipo === tipo && (raices(plano(y.nombre)).every((w) => suyas.includes(w)) || (y.categoria === categoria && (y.monto === monto || (tipo === 'ingreso' && !monto)))));
}

function dePlata(x: Trozo, c: Contexto, fecha: string, antes: Trozo | null): Sale | null {
  const { p } = x;
  const [sale, entra] = [dice(p, SALE), dice(p, ENTRA)];
  const n = cuanto(x);
  // Las vueltas, o lo que se tiene, no es algo que se gastó.
  if (dice(p, 'de (?:vueltas|vuelto|devuelta)') || (!sale && !entra && dice(p, 'tenia|tengo|tenemos|teniamos|habia|hay|me (?:queda|quedan|quedaban|sobran|sobraron|faltan)|solo quedan'))) return null;
  // «Los zapatos están a 180 mil», «subieron el pasaje a 3 mil»: dice un precio, no que lo pagó.
  if (!sale && !entra && (dice(p, 'esta|estan|vale|valen|cuesta|cuestan|subio|(?!fueron|prestaron)\\p{L}+(?:aron|eron)') || loHizoOtro(x.t, p))) return null;
  const cuenta = cuentaDe(p, c);
  const f = { a: 'finanzas' as const, fecha, ...(n?.supuse && { supuse: n.supuse }) };
  if (!n) {
    // Llegó el sueldo, y vale lo de siempre.
    if (dice(p, 'me pagaron|me llego|me entro|me consignaron|cobre') && /^(?:(?:el|la|mi) )?(?:sueldo|quincena|nomina|salario|pago|prima)?$/.test(plano(enQueFue(x.t)))) {
      const fijo = pagoFijo('ingreso', '', 'Salario', 0, c);
      return fijo ? { ...f, supuse: 'Lo que te entra siempre', dato: { que: 'ingreso', monto: fijo.monto, nota: '', categoria: fijo.categoria, cuenta: cuenta || (c.finanzas.fijos.find((y) => y.id === fijo.id)?.cuenta ?? ''), fijo: { id: fijo.id, fecha: fijo.fecha } } } : null;
    }
    // Se compró o se pagó, y no dijo cuánto.
    if (!dice(p, 'gaste|pague|compre|tanquee|costo|cobraron') || dice(p, 'compre(?:me|n)')) return null;
    const nota = enQueFue(x.t);
    if (!nota) return null;
    const fijo = pagoFijo('gasto', nota, '', 0, c);
    return { ...f, ...(fijo && { supuse: 'Lo que vale siempre' }), dato: { que: 'gasto', monto: fijo?.monto ?? 0, nota: fijo?.nombre ?? nota, categoria: fijo?.categoria ?? categoriaDe(nota, c), cuenta, ...(fijo && { fijo: { id: fijo.id, fecha: fijo.fecha } }) } };
  }
  if (dice(p, 'debo|me prestaron|me presto|quede debiendo|quede a deber')) return { ...f, dato: { que: 'deuda', tipo: 'debo', monto: n.v, quien: quienEs(x.t.slice(n.f)) || enQueFue(x.t.replace(/(?:me )?qued[eé] (?:debiendo|a deber)|me prestaron|me prest[oó]|(?<!\p{L})debo(?!\p{L})/giu, ' ').replace(/^\s*(?:en|a) /i, '')) || 'Alguien' } };
  if (dice(p, 'le preste|les preste|preste|me deben?|me quedo debiendo')) {
    const quien = dice(p, 'preste') ? quienEs(x.t.slice(n.f)) || quienEs(x.t) : mayusculaDe(limpiar(x.t.slice(0, p.search(/me (?:deben?|quedo)/))));
    return { ...f, dato: { que: 'deuda', tipo: 'medeben', monto: n.v, quien: quien || 'Alguien' } };
  }
  if (dice(p, 'ahorre|guarde|aparte|meti .*(?:alcancia|ahorro)')) {
    const metas = c.finanzas.metas.filter((m) => m.aportes.reduce((s, y) => s + y.monto, 0) < m.objetivo);
    const suyas = raices(p);
    const suya = elMejor(metas, (m) => raices(plano(m.nombre)).filter((y) => suyas.includes(y)).length);
    const meta = suya ?? metas[0];
    return meta ? { ...f, ...(!suya && enQueFue(x.t) && { supuse: 'Supuse que es para esta meta' }), dato: { que: 'ahorro', monto: n.v, meta: meta.id, nombre: meta.nombre } } : null;
  }
  if (dice(p, 'retire|saque') && c.finanzas.cuentas.length > 1) {
    const [de, a] = [c.finanzas.cuentas.find((y) => y.id === cuenta && y.clase !== 'efectivo') ?? c.finanzas.cuentas.findLast((y) => y.clase === 'banco'), c.finanzas.cuentas.find((y) => y.clase === 'efectivo')];
    if (de && a) return { ...f, dato: { que: 'retiro', monto: n.v, de: de.id, a: a.id } };
  }
  if (entra && !dice(p, 'gaste|pague|compre|costo')) {
    const nota = enQueFue(x.t.replace(/(?:(?<!\p{L})l[oa]s? )?que me deb[ií]an?/iu, ' ').replace(/(?<!\p{L})(?:me|nos) (?:ya )?(?:(?:pag|di|regal|gir|transfiri|consign|pas|entreg|mand)[oó] )?(?=\p{L}|\d|$)/giu, ' ')).replace(/ (?:l[oa]s?|el)$/i, '').replace(/^(\p{L}+) (?=para )/u, '$1, ');
    const categoria = dice(p, 'sueldo|quincena|nomina|salario|prima') ? 'Salario' : dice(p, 'vendi|vendiendo|venta') ? 'Ventas' : dice(p, `regalaron|mando|mandaron|gane|${LE_DIERON}`) ? 'Regalos' : 'Otros';
    const fijo = pagoFijo('ingreso', nota, categoria, n.v, c);
    return { ...f, dato: { que: 'ingreso', monto: n.v, nota, categoria: c.finanzas.categorias.ingreso.includes(categoria) ? categoria : 'Otros', cuenta, ...(fijo && { fijo: { id: fijo.id, fecha: fijo.fecha } }) } };
  }
  // Un número solo, sin decir de qué, no alcanza: «25 mil».
  let nota = dice(p, 'tanquee') ? 'Gasolina' : enQueFue(x.t);
  // «Le pagué a Juan 20 mil del almuerzo», «le pasé 150 mil a Carlos por el arriendo»: primero en qué fue, y después a quién.
  const m = /(?<!\p{L})(?:pagu[eé]|pagamos|di|pas[eé]|transfer[ií]|consign[eé]|gir[eé]|mand[eé]) (?:[\d.,$]+ (?:mil |lucas |pesos )*|(?:\p{L}+ )*?mil (?:pesos )?)?(a (?:la |el |mi |don |doña )?\p{L}+)(?= |$)/iu.exec(x.t);
  if (m) {
    const [quien, enQue] = [quienEs(m[1]), enQueFue(x.t.replace(m[1], ' '))];
    nota = enQue ? `${enQue} (${quien.replace(/^Mi /, 'mi ')})` : quien;
  }
  if (!nota && antes) nota = antes.verbos.map((v) => COMIDA_DE[v]).find(Boolean) ?? enQueFue(antes.t);
  nota ||= x.verbos.map((v) => COMIDA_DE[v]).find(Boolean) ?? '';
  if (!nota && !sale) return null;
  const categoria = categoriaDe(nota, c);
  const fijo = pagoFijo('gasto', nota, categoria, n.v, c);
  return { ...f, dato: { que: 'gasto', monto: n.v, nota, categoria, cuenta, ...(fijo && { fijo: { id: fijo.id, fecha: fijo.fecha } }) } };
}

// ---------- Salud ----------

const SE_MOVIO =
  '(?:fui|vine|sali|volvi|subi|baje|llegue)(?: [a-z]+){0,2} (?:caminando|trotando|corriendo|a pie|en bici\\p{L}*|en cicla)|camine|trote|corri|nade|baile|pedalee|entrene|patine|reme|ejercite|me ejercite|(?:monte|anduve|sali)(?: en| a)? (?:bici\\p{L}*|cicla)|fui (?:al?|a la) (?:\\p{L}+ )?(?:gimnasio|gym|nadar|trotar|correr|caminar|yoga|pilates|zumba|spinning|futbol|jugar|ciclovia|natacion|piscina|crossfit|boxeo)|(?:sali|fui|salimos) a (?:caminar|trotar|correr|montar|bailar|nadar|jugar)|hice (?:.*?)(?:ejercicios?|yoga|pesas|pilates|cardio|bici|spinning|sentadillas|abdominales|flexiones|rutina|gimnasio|gym|zumba|crossfit|estiramientos)|jugue (?:.*?)(?:futbol|micro|tenis|basquet\\p{L}*|voleibol|baloncesto|padel)|pasee (?:al?|a la|a mi) perr\\p{L}*|(?:tuve |fui a )?clase de (?:yoga|zumba|spinning|pilates|baile|natacion)|subi (?:las )?escaleras|mil pasos';
const EN_INFINITIVO: Record<string, string> = { camine: 'caminar', trote: 'trotar', corri: 'correr', nade: 'nadar', baile: 'bailar', pedalee: 'bicicleta', entrene: 'entrenar', patine: 'patinar', reme: 'remar', ejercite: 'ejercicio', jugue: 'jugar', pasee: 'pasear', subi: 'subir', piscina: 'nadar', padel: 'tenis', caminando: 'caminar', trotando: 'trotar', corriendo: 'correr', pie: 'caminar' };

function deMover(x: Trozo, c: Contexto, fecha: string): Sale | null {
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

const DEL_MEDICO = 'odontolog\\p{L}*|dentista|medic[oa]|doctora?|oculista|optometr\\p{L}*|oftalmolog\\p{L}*|dermatolog\\p{L}*|psicolog\\p{L}*|terapia|examen(?:es)? de|laboratorio|ginecolog\\p{L}*|pediatra|fisioterapia|cardiolog\\p{L}*|control medico|ortodoncia|vacuna';

function delCuerpo(x: Trozo, c: Contexto, fecha: string): Sale | null {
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

// ---------- Ánimo ----------

export const PUNTO: Record<Clima, { viento: number; altura: number }> = {
  despejado: { viento: 0.05, altura: 0.95 }, sol: { viento: 0.95, altura: 0.95 }, neblina: { viento: 0.05, altura: 0.5 }, nublado: { viento: 0.5, altura: 0.5 },
  ventarron: { viento: 0.95, altura: 0.5 }, lluvia: { viento: 0.05, altura: 0.05 }, tormenta: { viento: 0.95, altura: 0.05 },
};
const TRAE: readonly (readonly [QueTrae, string])[] = [
  ['trabajo', 'trabajo|jefe|jefa|oficina|camello|reunion(?:es)?|clientes?|turno'], ['familia', 'familia|mama|papa|herman\\p{L}*|hij\\p{L}*|espos\\p{L}*|novi\\p{L}*|pareja|abuel\\p{L}*'],
  ['plata', 'plata|deudas?|cuentas|dinero'], ['descanso', 'dormi\\p{L}*|sueno|descans\\p{L}*|desvelad\\p{L}*|trasnoch\\p{L}*'], ['salud', 'enferm\\p{L}*|gripa|dolor'], ['amistades', 'amig\\p{L}*|parceros?|parche'],
];
/** El que queda más cerca de ese punto. */
const climaDelPunto = (q: { viento: number; altura: number }) => (Object.keys(PUNTO) as Clima[]).sort((a, b) => Math.hypot(PUNTO[a].viento - q.viento, PUNTO[a].altura - q.altura) - Math.hypot(PUNTO[b].viento - q.viento, PUNTO[b].altura - q.altura))[0];

function delCielo(x: Trozo, fecha: string): Sale | null {
  const { p } = x;
  const siente = con(`${ME_SIENTO} (?:[\\p{L}]+ ){0,3}?(?:${UNA_EMOCION})`).test(p) || dice(p, QUE_DIA);
  if (!siente || /^(?:.* )?(?:estoy|ando) (?:sol[oa] )?(?:en|donde)(?! paz| calma)/.test(p)) return null;
  const no = /(?<![a-z])no (?:estoy|me siento|ando|amaneci|dormi|me fue|tengo|me dio|me da)/.test(p);
  const van: Clima[] = [];
  for (const m of p.matchAll(con(UNA_EMOCION, 'gu'))) van.push(EMOCIONES.find(([, y]) => con(`^(?:${y})$`).test(m[0]) || new RegExp(`^(?:${y})$`, 'u').test(m[0]))![0]);
  const deDia: [string, Clima][] = [['(?:dormi|descanse) (?:super |muy |re )?mal|mala noche|no dormi nada|casi no dormi|dormi (?:muy )?poquit?[oa]|no tengo (?:ganas de nada|fuerzas|energia)', 'neblina'], ['(?:dormi|descanse) (?:super |muy |re )?bien', 'despejado'], ['mal dia|dia\\p{L}* (?:tan |muy )?(?:dur|dificil|mal|horrible|fe)\\p{L}*|' + ME_DIO + ' tristeza', 'lluvia'], [`${ME_DIO} (?:rabia|estres)`, 'tormenta'], [`${ME_DIO} (?:miedo|susto|ansiedad|nervios)`, 'ventarron'], [ME_DIO + ' (?:pereza|cansancio|sueno)|dia\\p{L}* (?:tan |muy )?(?:pesad|larg)\\p{L}*', 'neblina'], ['buen dia|' + ME_DIO + ' (?:felicidad|alegria|dicha)|dia\\p{L}* (?:tan |muy )?(?:buen|bonit|lind|chever)\\p{L}*', 'sol'], ['que susto', 'ventarron'], ['ahi vamos|ahi voy', 'nublado']];
  const suyo = deDia.find(([y]) => dice(p, y))?.[1];
  if (suyo) van.unshift(suyo);
  if (!van.length) return null;
  // «No estoy bien» es estar mal, y «no estoy cansado» no dice cómo está.
  if (no) return van.some((y) => y === 'despejado' || y === 'sol') ? cielo('lluvia') : null;
  // «Cansado, pero feliz»: pesa más lo último.
  if (van.length > 1 && /(?<![a-z])(?:pero|aunque)(?![a-z])/.test(p)) {
    const [a, b] = [PUNTO[van[0]], PUNTO[van.at(-1)!]];
    const punto = { viento: a.viento * 0.3 + b.viento * 0.7, altura: a.altura * 0.3 + b.altura * 0.7 };
    return cielo(climaDelPunto(punto), punto);
  }
  return cielo(van[0]);
  function cielo(clima: Clima, punto = PUNTO[clima]): Sale {
    return { a: 'animo', fecha, dato: { que: 'cielo', clima, punto, trae: TRAE.filter(([, y]) => dice(p, y)).map(([y]) => y), texto: mayusculaDe(limpiar(x.t).replace(/ (?:porque|ya que|que|por|con|cuando|y|pero)$/i, '')) } };
  }
}

// ---------- Hábitos ----------

/** Otras maneras de decir lo que se está dejando. */
const LO_MISMO: Record<string, string> = {
  cafe: 'cafe|cafes|tintos?|capuchino|perico', fumar: 'fume|fumar|cigarrillos?|vape|vapear', gaseosa: 'gaseosas?|coca ?cola|pepsi|colombiana', celular: 'celular|telefono|instagram|tiktok|redes', dulce: 'dulces?|postres?|chocolatinas?|bombones',
  trasnochar: 'trasnoche|trasnochar|me dormi (?:muy )?tarde|me acoste (?:muy )?tarde', domicilio: 'domicilios?|rappi', alarma: 'alarma', trago: 'tragos?|cervezas?|aguardiente|ron', comida: 'comida|domicilio|rappi',
};
const CAYO = 'cai|recai|peque|volvi a|volvi con|otra vez|no aguante|me gano|falle|no pude';

function deHabitos(x: Trozo, c: Contexto, fecha: string): Sale | null {
  const { p } = x;
  const dejando = c.habitos.huecos.filter((h) => !h.dejado);
  const cayo = dice(p, CAYO);
  const hora = Number((entenderFecha(x.t, c.hoy).hora ?? (dice(p, 'anoche') ? '22' : dice(p, 'desayun\\p{L}*|(?:en|por|esta) (?:la )?manana') ? '08' : dice(p, 'almorce|almuerzo') ? '13' : c.ahora)).slice(0, 2));
  const h = elMejor(dejando, (y) => {
    const nombre = plano(y.nombre);
    const claves = nombre.replace(/(?:despues|antes) de las? \d+.*/, '').split(/[^a-zñ]+/).filter((w) => w && !VACIAS.has(w) && !/^(?:pedir|despues|antes|noche|no|entre)$/.test(w));
    const van = claves.filter((w) => dice(p, LO_MISMO[w] ?? LO_MISMO[w.replace(/s$/, '')] ?? `${w}|${raiz(w)}\\p{L}*`)).length;
    if (!van) return 0;
    if (cayo) return van;
    // Sin decir «caí» tiene que coincidir todo, y a la hora en que cuenta.
    const desde = /despues de las? (\d+)/.exec(nombre)?.[1];
    const aTiempo = desde ? hora >= Number(desde) + (Number(desde) < 7 ? 12 : 0) : !/de noche/.test(nombre) || hora >= 18;
    return x.verbos.length && van === claves.length && aTiempo && !dice(p, 'compre|comprar|gaste|pague') ? van : 0;
  });
  if (h) return { a: 'habitos', fecha, dato: { que: 'cai', id: h.id, nombre: h.nombre } };
  if (/^(?:hoy |ayer |ya |otra vez )*(?:cai|recai)$/.test(p) && dejando.length === 1) return { a: 'habitos', fecha, dato: { que: 'cai', id: dejando[0].id, nombre: dejando[0].nombre } };
  const suyo = elMejor(porMarcar(c), (y) => parecido(x, y.nombre));
  return suyo ? { a: 'habitos', fecha, dato: { que: 'hecho', id: suyo.id, nombre: suyo.nombre } } : null;
}

/** Los que se marcan solos con lo de otro módulo no se marcan aquí, si lo tiene. */
const LO_MARCA: Record<string, IdModulo> = { agua: 'alimentacion', ejercicio: 'salud', gastos: 'finanzas' };
const porMarcar = (c: Contexto) => c.habitos.habitos.filter((h) => !h.hasta && !(h.solo && c.modulos.includes(LO_MARCA[h.solo])));

// ---------- La estantería ----------

const CLASE: readonly (readonly [IdClase, string])[] = [['pelicula', 'peliculas?|pelis?|documental'], ['serie', 'series?|capitulos?|temporada|novela'], ['disco', 'disco|album'], ['juego', 'juego|videojuego'], ['libro', 'libro|leer|leyendo|lei|pagina']];

function deEstanteria(x: Trozo, c: Contexto, fecha: string): Sale | null {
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
    return { a: 'estanteria', fecha, dato: { que: 'libro', paso: 'voy', id: cual.id, titulo: cual.titulo, clase: cual.clase, va: Math.min(cual.largo, voyEn ? cuantas : cual.va + cuantas) } };
  }
  if (!m) return null;
  const deLibro = conocida || /leer|ver|leyendo|viendo|oir|lei/.test(m[0]) || CLASE.some(([, y]) => dice(p, y));
  if (!deLibro) return null;
  const titulo = conocida?.titulo ?? mayusculaDe(limpiar(t.slice(m.index + m[0].length).replace(/^\s*(?:(?:la|el|una|un) )?(?:pel[ií]culas?|pelis?|serie|libro|documental|disco|novela)(?!\p{L})/iu, '')).replace(/["«»“”.]/g, '')).slice(0, 80);
  if (!titulo || /^(?:a|con|en|anoche|ayer|muy|por|que|si|como) /i.test(`${titulo} `)) return null;
  return { a: 'estanteria', fecha, dato: { que: 'libro', paso: m[1] ? 'pila' : m[2] ? 'acabe' : 'empece', id: conocida?.id ?? '', titulo, clase, va: 0 } };
}

// ---------- Alimentación ----------

const PLATOS: readonly (readonly [string, string])[] = [
  ['cafe-leche', 'cafe con leche|perico'], ['tinto', 'tinto|cafe'], ['arroz-pollo', 'arroz con pollo'], ['arroz-leche', 'arroz con leche'], ['arroz-blanco', 'arroz'], ['arepa-queso', 'arepas? (?:con|de) queso'], ['arepa-chocolo', 'arepas? de choclo|arepas? de chocolo'],
  ['arepa-blanca', 'arepas?'], ['pan-tajado', 'pan tajado|tajadas? de pan|tostadas?'], ['pan-sal', 'pan(?:es)?'], ['pericos', 'huevos? (?:pericos|revueltos)'], ['huevo-frito', 'huevos? fritos?'], ['huevo', 'huevos?'], ['frijoles', 'frijoles'], ['papa-frita', 'papas? (?:fritas?|a la francesa)'],
  ['papa', 'papas?'], ['maduro-frito', 'tajadas?(?: de (?:maduro|platano))?|platano|maduro'], ['pollo-pechuga', 'pechuga|pollo'], ['res-asada', 'carne|bistec|res'], ['mojarra-frita', 'pescado|mojarra'], ['jugo-leche', 'jugo (?:de \\p{L}+ )?en leche'], ['jugo-agua', 'jugo'],
  ['queso-campesino', 'queso'], ['leche-entera', 'leche'], ['ensalada-repollo', 'ensalada'], ['avena-hojuelas', 'avena'], ['yogur', 'yogurt?'], ['empanada', 'empanadas?'], ['chocolate', 'chocolate'],
];
const COMIDAS: readonly (readonly ['desayuno' | 'almuerzo' | 'cena', string])[] = [['desayuno', 'desayune|desayuno'], ['almuerzo', 'almorce|almuerzo'], ['cena', 'cene|cena']];

function buscarPlato(que: string) {
  const p = plano(que);
  const directo = PLATOS.find(([, y]) => con(`(?:${y})`).test(p));
  const r = raices(p);
  const exacto = ALIMENTOS.map((a) => ({ a, w: raices(plano(a.nombre).replace(/\(.*?\)/g, '')) })).filter(({ w }) => r.length && r.every((y) => w.includes(y))).sort((a, b) => a.w.length - b.w.length)[0]?.a;
  if (exacto && !directo) return /^(?:asad|frit|cocid|natural|integral|caser)[oa]?s?$/.test(r.join(' ')) ? undefined : exacto;
  // «Sancocho de gallina» es sancocho, y «sopa de guineo» no es cualquier sopa.
  const base = raices(p.replace(/ (?:de|con|en|a la) .*/, ''));
  return ALIMENTOS.find((a) => a.id === directo?.[0]) ?? exacto ?? (base.length === 1 ? ALIMENTOS.find((a) => raices(plano(a.nombre)).join(' ') === base[0]) : undefined);
}
/** Los que se le parecen, del que más al que menos. */
export function platosComo(que: string, cuantos: number) {
  const r = raices(plano(que));
  const vale = (nombre: string) => {
    const w = raices(plano(nombre));
    return r.reduce((t, y) => t + (w.includes(y) ? 3 : w.some((z) => z.startsWith(y) || (y.length > 3 && y.startsWith(z))) ? 1.5 : 0), 0) - w.length / 20;
  };
  return ALIMENTOS.map((a) => ({ a, n: vale(a.nombre) })).filter((y) => y.n > 0.5).sort((a, b) => b.n - a.n).slice(0, cuantos).map((y) => y.a);
}
/** Lo que se comió, plato por plato, y lo que no está en la lista. */
function platosDe(resto: string) {
  const platos: { id: string; cantidad: number }[] = [];
  const sinEncontrar: string[] = [];
  const partes = resto.split(/,| y | e | m[aá]s /i).flatMap((y) => (buscarPlato(y) && / con /i.test(y) && raices(plano(y)).length > 1 && !/(?:arroz|caf[eé]|arepa) con/i.test(y) ? y.split(/ con /i) : [y]));
  for (const y of partes) {
    const que = limpiar(y).replace(/^(?:con|unos?|unas?)(?= )/i, (z) => (/^con/i.test(z) ? '' : '1'));
    if (!limpiar(que)) continue;
    const n = numeros(plano(que))[0];
    const a = buscarPlato(que);
    if (a) platos.push({ id: a.id, cantidad: /^\s*(?:media?|medio)(?!\p{L})/iu.test(que) ? 0.5 : n && n.v <= 12 ? n.v : 1 });
    else sinEncontrar.push(limpiar(que.replace(/^\d+ /, '')));
  }
  return { platos, sinEncontrar };
}
function queComida(p: string, c: Contexto) {
  const h = Number(c.ahora.slice(0, 2));
  return COMIDAS.find(([, y]) => dice(p, y))?.[0] ?? (h < 10 ? 'desayuno' : h >= 11 && h < 15 ? 'almuerzo' : h >= 18 ? 'cena' : 'snacks');
}

function deComer(x: Trozo, c: Contexto, fecha: string): Sale | null {
  const m = con('(?:me )?(?:desayune|almorce|cene|comi|merende)|de (?:desayuno|almuerzo|cena)(?: comi)?').exec(x.p);
  if (!m || x.nums.some((n) => n.plata)) return null;
  const resto = x.t.slice(m.index + m[0].length);
  if (/^\s*(?:con (?:mi|mis|la familia|\p{Lu})|en |donde |afuera|muy |tarde|temprano|rico)/u.test(resto) || !limpiar(resto)) return null;
  return { a: 'alimentacion', fecha, dato: { que: 'comida', comida: queComida(x.p, c), ...platosDe(resto) } };
}

function deAgua(x: Trozo, fecha: string): Sale | null {
  const { p } = x;
  if (!dice(p, 'agua') || dice(p, 'pague|recibo|filtro|gaste|compre|comprar|falta|se fue|cambie') || !dice(p, 'tome|bebi|llevo|van|vasos?|botellas?|litros?|termos?|agua')) return null;
  if (!dice(p, 'tome|bebi|llevo|van|vasos?|botellas?|litros?|termos?')) return null;
  const n = x.nums.find((y) => !y.plata)?.v ?? (dice(p, 'medio') ? 0.5 : 1);
  const otros = p.match(/(?:(?<![a-z])(?:y|luego|despues|mas)|,) otr[oa](?! (?:vez|dia|cosa))(?![a-z])/g)?.length ?? 0;
  const vasos = Math.round((n + otros) * (dice(p, 'litros?') ? 4 : dice(p, 'botellas?|termos?') ? 2 : 1));
  return vasos >= 1 && vasos <= 24 ? { a: 'alimentacion', fecha, dato: { que: 'agua', vasos } } : null;
}

// ---------- Mercado ----------

/** Al dictar no salen comas: se corta donde empieza otra cosa de las que se compran. */
function conComas(l: string, c: Contexto): string {
  const sabe = new Set(c.mercado.cosas.map((x) => raiz(x.nombre)));
  const es = (t: string) => !!esDelSurtido(t) || sabe.has(raiz(t));
  const w = l.split(/\s+/).filter(Boolean);
  const salen: string[] = [];
  for (let k = 0; k < w.length; ) {
    let j = Math.min(w.length, k + 3);
    while (j > k + 1 && !es(w.slice(k, j).join(' '))) j--;
    salen.push(w.slice(k, j).join(' '));
    k = j;
  }
  return salen.reduce((a, x) => {
    const pegada = !a || /[,]$/.test(a) || /(?:^| )(?:y|e|de|del|para|con|sin|un|una|unos|unas|\d+|libras?|kilos?|bolsas?|paquetes?|cubetas?|dos|tres|cuatro|cinco|seis|media|medio|docena|botellas?|litros?)$/i.test(a) || /^(?:y|e|de|del|para|con|sin)(?: |$)/i.test(x);
    return pegada ? `${a} ${x}`.trim() : es(x) ? `${a}, ${x}` : `${a} ${x}`;
  }, '');
}

function deMercado(x: Trozo, c: Contexto): Sale | null {
  const { p, t } = x;
  const m = new RegExp(`^(?:y |que |tambien |mijo |mija |porfa |por favor )*(?:${HAY_QUE_COMPRAR})(?!\\p{L})`, 'u').exec(p);
  const compre = !m && /^(?:ya |hoy )*(?:compre|trajimos|traje|lleve)(?![a-z])/.exec(p);
  const abre = m ?? (compre || null);
  const resto = abre ? t.slice(abre[0].length) : t;
  const cosas = entenderMercado(conComas(resto.replace(/ ni /gi, ', ').replace(/^\s*(?:(?:de |a |en )?(?:el|la|los|las|mas|más) )/i, ''), c), c.mercado.cosas);
  if (!cosas.length) return null;
  if (compre) {
    const suyas = cosas.flatMap((e) => c.mercado.cosas.find((y) => y.id === e.id && y.lista === 'falta') ?? []);
    return suyas.length === cosas.length ? { a: 'mercado', fecha: c.hoy, dato: { que: 'llevo', ids: suyas.map((y) => y.id), nombres: suyas.map((y) => y.nombre) } } : null;
  }
  const sabidas = cosas.filter((e) => e.id || esDelSurtido(e.nombre)).length;
  // Sin decir «comprar», solo si todo es de lo que se compra: «leche, huevos y pan».
  if (!m) return sabidas === cosas.length && cosas.length > 1 ? { a: 'mercado', fecha: c.hoy, dato: { que: 'falta', cosas } } : null;
  // «Necesito hablar», «no tengo ganas» no son de mercado.
  if (!sabidas && (/^(?:necesito|no (?:hay|tengo|tenemos)|falta|trae)/.test(m[0]) || cosas.some((e) => e.nombre.split(' ').length > 3))) return null;
  return { a: 'mercado', fecha: c.hoy, dato: { que: 'falta', cosas } };
}

/** Son cosas de las que se compran, sin decir que hay que comprarlas. */
const sonCosas = (x: Trozo, c: Contexto) => !x.verbos.length && entenderMercado(conComas(x.t, c), c.mercado.cosas).every((e) => e.id || esDelSurtido(e.nombre));
/** «Me echaron del trabajo», «el perro está malo»: cuenta algo, no es una cosa de la lista. */
const FRASE = /^(?:y |que |hoy |ya |tambien )*(?:me|te|se|nos|le|les|no|ya no|casi|creo|quiero|mi mama|mi papa|la verdad)(?![a-z])|(?<![a-z])(?:es|son|esta|estan|estoy|era|eran|fue|hay|tiene|tengo|quiere|quiero|va|van|voy)(?![a-z])/;

// ---------- El almanaque ----------

/** Lo que toca hacer, sin el «tengo que» ni el «recuérdame». */
const loQueToca = (que: string) =>
  mayusculaDe(
    limpiar(que.replace(/^(?:y |que |mij[oa] |amor |hola |oye |porfa(?:vor)? |por favor |es (?=el |la ))*(?:(?:tengo|hay|toca|debo|me toca|necesito|quiero|voy|vamos|falta|tenemos)(?: que| a)? (?=\p{L}+(?:ar|er|ir))|recordar(?:me)?(?: que)? |recu[eé]rdame |acordarme (?:de )?(?:que )?|(?:que )?no (?:se me |me |se )?olvid(?:e|ar|arme)(?: de)? |pendiente(?: de)? |tengo |la |el |hay )+/iu, '')),
  );
/** Con quién es la cita. */
const conQuien = (que: string) => mayusculaDe(limpiar(que.replace(/^(?:una )?cita (?!m[eé]dica$)(?:con (?:el |la )?|de |en )?/i, ''))) || que;

/** «Esta mañana» es hoy, no mañana. */
const cuandoDice = (t: string, hoy: string) => entenderFecha(t.replace(/(?<!\p{L})(?:hoy )?esta ma[ñn]ana(?!\p{L})/giu, 'hoy'), hoy);

function delAlmanaque(x: Trozo, c: Contexto): Sale | null {
  const marca = new RegExp(`^(?:y |que )*(?:${POR_HACER})`, 'u').exec(x.p);
  const e = cuandoDice(x.t, c.hoy);
  const cuando = e.fecha ?? (e.hora ? c.hoy : '');
  if (!cuando && !marca && !e.repite) return null;
  // En pasado no es algo por hacer, y «hasta el viernes» no es algo del viernes.
  if (!marca && (x.verbos.length || con('hasta (?:el|la) (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|proxim[oa]|otr[oa]|\\d+)').test(x.p))) return null;
  let que = loQueToca(e.que);
  if (!que || que.length < 3) return null;
  que = que.replace(/(?: (?:antes|de|del|para|el|la|a|en|por))+$/i, '').replace(/^(Cumple(?:años)? de )(\p{Ll})/u, (_, a: string, b: string) => a + b.toUpperCase());
  // «Hoy llamar al banco» es algo por hacer; «hoy no quiero hablar con nadie», no.
  if (!marca && !e.hora && !e.repite && cuando === c.hoy && !/^\p{L}+(?:ar|er|ir)(?:me|te|se|le|les|lo|la)?(?!\p{L})/u.test(plano(que))) return null;
  if (dice(x.p, DEL_MEDICO) && cuando && !x.otro && c.modulos.includes('salud')) return { a: 'salud', fecha: cuando, dato: { que: 'cita', con: conQuien(que), hora: e.hora ?? '' } };
  return { a: 'almanaque', fecha: cuando || c.hoy, dato: { que: 'nota', texto: que.slice(0, 120), hora: e.hora ?? '', repite: e.repite ?? '', dias: e.dias ?? [] } };
}

/** Algo que estaba por hacer y ya se hizo: en La casa, o escrito en El almanaque. */
function yaSeHizo(x: Trozo, c: Contexto, fecha: string): Sale | null {
  if (!x.verbos.length) return null;
  const tarea = elMejor(c.casa.tareas, (y) => parecido(x, y.nombre));
  if (tarea) return { a: 'casa', fecha, dato: { que: 'hecho', id: tarea.id, nombre: tarea.nombre } };
  const conocida = elMejor(Object.entries(DE_LA_CASA) as [IdCosa, (typeof DE_LA_CASA)[IdCosa]][], ([, y]) => (y.tarea ? parecido(x, y.tarea) : 0));
  if (conocida) return { a: 'casa', fecha, dato: { que: 'hecho', id: '', nombre: conocida[1].tarea, nueva: { cosa: conocida[0], cada: conocida[1].cada } } };
  const nota = elMejor(c.almanaque.notas.filter((y) => !y.repite && !y.hechas.length && y.fecha <= sumarDias(c.hoy, 14)), (y) => parecido(x, y.que));
  return nota ? { a: 'almanaque', fecha: c.hoy, dato: { que: 'hecho', id: nota.id, nombre: nota.que } } : null;
}

// ---------- Todo junto ----------

/** Con qué se recuerda lo que la persona enseñó: sus palabras, sin cuánto ni cuándo. */
export function claveDe(texto: string): string {
  let p = plano(entenderFecha(texto, '2026-01-01').que);
  for (const n of numeros(p).reverse()) p = `${p.slice(0, n.i)} ${p.slice(n.f)}`;
  return raices(p.replace(con('estoy|ando|me siento|siento|la verdad|muy|minutos?|horas?|media|medio|esta (?:manana|tarde|noche)|ahorita|veces', 'gu'), ' ')).join(' ');
}

const NIEGA = con('no|nunca|tampoco|casi', 'u');
function loAprendido(x: Trozo, c: Contexto, fecha: string): Sale | null {
  const suya = c.aprendido.size > 0 && claveDe(x.t);
  if (!suya) return null;
  // Con una sola palabra tiene que ser igual: «pan» también está en «me comí un pan».
  const sabe = c.aprendido.get(suya) ?? [...c.aprendido].find(([clave]) => clave.includes(' ') && ` ${suya} `.includes(` ${clave} `))?.[1];
  // «No fui donde el Mono» no es haber ido.
  const sale = sabe && (!NIEGA.test(x.p) || NIEGA.test(plano(sabe.dicho))) && comoSeEnseno(sabe, x.t, c, fecha);
  return sale ? { ...sale, aprendido: true } : null;
}
/** Cómo queda algo que ya se enseñó. null si era de un hábito, un remedio o una tarea que ya no está. */
export function comoSeEnseno(sabe: Ensenado, texto: string, c: Contexto, fecha = c.hoy): Sale | null {
  const sale = nueva(sabe.a, sabe.clase, texto, c, fecha);
  const dato = { ...sale.dato, ...sabe.pone } as Dato;
  // Si esta vez dice cuánto, vale lo de esta vez.
  if (dato.que === 'mover' && sale.dato.que === 'mover' && sale.dato.min) dato.min = sale.dato.min;
  return 'id' in dato && dato.id && !losDe(sabe.a, sabe.clase, c).some((y) => y.id === dato.id) ? null : { ...sale, dato };
}

// ---------- Lo que dice la persona ----------

/** Los suyos, para escoger de cuál se habla. */
export function losDe(a: IdModulo, clase: Clase, c: Contexto): { id: string; nombre: string }[] {
  if (clase === 'cai') return c.habitos.huecos.filter((h) => !h.dejado);
  if (clase === 'remedio') return c.salud.remedios;
  if (clase === 'abono') return deudasAbiertas(c).map((y) => y.d);
  return a === 'casa' ? c.casa.tareas : a === 'habitos' ? porMarcar(c) : [];
}

/** Lo que se puede anotar en cada módulo. */
export function clasesDe(a: IdModulo, c: Contexto): readonly (readonly [Clase, string])[] {
  const si = (...l: (readonly [Clase, string, boolean?])[]) => l.filter((x) => x[2] !== false).map(([x, y]) => [x, y] as const);
  switch (a) {
    case 'finanzas':
      return si(['gasto', 'Gasto'], ['ingreso', 'Ingreso'], ['abono', 'Pago de una deuda', deudasAbiertas(c).length > 0], ['medeben', 'Me deben'], ['debo', 'Debo'], ['ahorro', 'Ahorro', c.finanzas.metas.length > 0], ['retiro', 'De una cuenta a otra', c.finanzas.cuentas.length > 1]);
    case 'alimentacion':
      return si(['comida', 'Comida'], ['agua', 'Agua'], ['peso', 'Mi peso']);
    case 'habitos':
      return si(['hecho', 'Lo cumplí'], ['cai', 'Caí', losDe(a, 'cai', c).length > 0]);
    case 'animo':
      return si(['cielo', 'Cómo me siento'], ['diario', 'Al diario']);
    case 'salud':
      return si(['mover', 'Ejercicio'], ['senti', 'Un malestar'], ['cita', 'Una cita'], ['remedio', 'Un remedio', c.salud.remedios.length > 0], ['medida', 'Una medida']);
    case 'mercado':
      return si(['falta', 'Por comprar']);
    case 'casa':
      return si(['hecho', 'Hecho']);
    case 'almanaque':
      return si(['nota', 'Por hacer']);
    case 'estanteria':
      return si(['libro', 'En la estantería']);
  }
}

/**
 * Cómo empieza algo cuando la persona dice qué es: con lo que se pueda sacar de sus palabras. Lo que falte se le pide.
 * `era` es lo que se había entendido antes, para no perder lo que ya estaba bien.
 */
export function nueva(a: IdModulo, clase: Clase, texto: string, c: Contexto, fecha: string, era?: Dato): Sale {
  const t = limpiar(texto);
  const p = plano(t);
  const x = trozo(t, p, numeros(p), 0, t.length, true);
  const dicho = mayusculaDe(t);
  const [e, num] = [entenderFecha(t, c.hoy), x.nums.find((n) => !n.plata)?.v];
  const monto = era && 'monto' in era ? era.monto : (cuanto(x, true)?.v ?? 0);
  const nota = era && 'nota' in era ? era.nota : enQueFue(t);
  const cuenta = era && 'cuenta' in era ? era.cuenta : cuentaDe(p, c);
  const quien = era && 'quien' in era ? era.quien : quienEs(t);
  const suyos = losDe(a, clase, c);
  const cual = elMejor(suyos, (y) => parecido(x, y.nombre)) ?? (suyos.length === 1 ? suyos[0] : undefined);
  const luego = e.fecha && e.fecha > c.hoy ? e.fecha : c.hoy;
  const de = (dato: Dato, cuando = fecha): Sale => ({ a, fecha: cuando > c.hoy && clase !== 'nota' && clase !== 'cita' ? c.hoy : cuando, dato });
  switch (clase) {
    case 'gasto':
      return de({ que: 'gasto', monto, nota, categoria: categoriaDe(nota, c), cuenta });
    case 'ingreso':
      return de({ que: 'ingreso', monto, nota, categoria: 'Otros', cuenta });
    case 'medeben':
    case 'debo':
      return de({ que: 'deuda', tipo: clase, monto, quien });
    case 'abono': {
      const l = deudasAbiertas(c);
      return de(abonoA(l.find((y) => raices(plano(y.d.nombre)).some((w) => raices(p).includes(w))) ?? l[0], monto, c));
    }
    case 'ahorro':
      return de({ que: 'ahorro', monto, meta: c.finanzas.metas[0].id, nombre: c.finanzas.metas[0].nombre });
    case 'retiro': {
      const [una, otra] = [c.finanzas.cuentas.findLast((y) => y.clase === 'banco') ?? c.finanzas.cuentas[1], c.finanzas.cuentas[0]];
      return de({ que: 'retiro', monto, de: una.id, a: otra.id });
    }
    case 'comida':
      return de({ que: 'comida', comida: queComida(p, c), ...platosDe(limpiar(t.replace(/^(?:hoy |ya |anoche |ayer )*(?:me )?(?:desayun[eé]|almorc[eé]|cen[eé]|com[ií]|tom[eé]|prob[eé])(?!\p{L})/iu, ''))) });
    case 'agua':
      return de({ que: 'agua', vasos: num && num <= 24 ? Math.max(1, Math.round(num)) : 1 });
    case 'peso':
      return de({ que: 'peso', kg: num && num >= 25 && num <= 260 ? num : 0 });
    case 'mover': {
      // Cuántos minutos, aunque no se sepa de qué.
      const m = deMoverse(p) ?? { que: 'otro' as Ejercicio, min: deMoverse(`caminar ${p}`)?.min ?? 0 };
      return de({ que: 'mover', cual: m.que, min: m.min });
    }
    case 'senti':
      return de({ que: 'senti', texto: dicho });
    case 'medida':
      return de({ que: 'medida', cual: 'pulso', valor: num && num >= 35 && num <= 200 ? num : 0 });
    case 'cita':
      return de({ que: 'cita', con: conQuien(loQueToca(e.que)).slice(0, 80) || dicho, hora: e.hora ?? '' }, luego);
    case 'nota':
      return de({ que: 'nota', texto: (loQueToca(e.que) || dicho).slice(0, 120), hora: e.hora ?? '', repite: e.repite ?? '', dias: e.dias ?? [] }, luego);
    case 'remedio':
    case 'cai':
    case 'hecho':
      return de({ que: clase, id: cual?.id ?? '', nombre: cual?.nombre ?? '' });
    case 'cielo': {
      const suyo = delCielo(x, fecha)?.dato;
      return de(suyo?.que === 'cielo' ? suyo : { que: 'cielo', clima: '', punto: PUNTO.nublado, trae: TRAE.filter(([, y]) => dice(p, y)).map(([y]) => y), texto: dicho });
    }
    case 'diario':
      return de({ que: 'diario', texto: dicho });
    case 'falta':
      return de({ que: 'falta', cosas: entenderMercado(conComas(t, c), c.mercado.cosas) }, c.hoy);
    case 'llevo':
      return de({ que: 'llevo', ids: [], nombres: [] }, c.hoy);
    case 'libro': {
      const suyo = deEstanteria(x, c, fecha)?.dato;
      if (suyo?.que === 'libro') return de(suyo);
      const titulo = mayusculaDe(limpiar(t.replace(/^(?:(?:hoy|ya|anoche|ayer|me|por fin) )*(?:vi|le[ií]|termin[eé]|acab[eé]|empec[eé]|quiero)(?!\p{L})(?: (?:de )?(?:ver|leer))?/iu, ''))).slice(0, 80);
      return de({ que: 'libro', paso: x.verbos.length ? 'acabe' : 'pila', id: '', titulo, clase: CLASE.find(([, y]) => dice(p, y))?.[0] ?? 'libro', va: 0 });
    }
  }
}

/** Lo que falta por decir para poder anotarlo: en cuál de sus casillas, y cómo se pide. */
export function faltaDe(x: Dato): { campo: string; dice: string } | null {
  const pide = (si: boolean, campo: string, como: string) => (si ? { campo, dice: como } : null);
  switch (x.que) {
    case 'gasto':
    case 'ingreso':
    case 'ahorro':
    case 'retiro':
      return pide(!x.monto, 'monto', '¿Cuánto fue?');
    case 'abono':
      return pide(!x.monto, 'monto', '¿Cuánto fue?') ?? pide(x.monto > x.debia, 'monto', `Solo faltaban ${dinero(x.debia)}`);
    case 'deuda':
      return pide(!x.monto, 'monto', '¿Cuánto fue?') ?? pide(!x.quien.trim(), 'quien', x.tipo === 'medeben' ? '¿Quién te debe?' : '¿A quién?');
    case 'comida':
      return pide(!x.platos.length, 'platos', '¿Qué fue?');
    case 'peso':
      return pide(!x.kg, 'kg', '¿Cuánto pesas?');
    case 'mover':
      return pide(!x.min, 'min', '¿Cuántos minutos?');
    case 'medida':
      return pide(!x.valor, 'valor', x.cual === 'pulso' ? '¿Cuántos latidos?' : '¿Cuántos centímetros?');
    case 'cita':
      return pide(!x.con.trim(), 'con', '¿Con quién?');
    case 'cielo':
      return pide(!x.clima, 'clima', '¿Cómo te sientes?');
    case 'hecho':
      return pide(!x.id && !x.nueva, 'cual', '¿Cuál fue?');
    case 'remedio':
    case 'cai':
      return pide(!x.id, 'cual', '¿Cuál fue?');
    case 'falta':
      return pide(!x.cosas.length, 'cosas', '¿Qué falta?');
    case 'senti':
    case 'diario':
    case 'nota':
      return pide(!x.texto.trim(), 'texto', 'Escribe qué');
    case 'libro':
      return pide(!x.titulo.trim(), 'titulo', '¿Cómo se llama?');
    case 'agua':
    case 'llevo':
      return null;
  }
}

function leer(x: Trozo, c: Contexto, fecha: string, antes: Trozo | null): Sale | null {
  const deAntes = x.verbos.length > 0;
  const porHacer = new RegExp(`^(?:y |que )*(?:${POR_HACER})`, 'u').test(x.p) && !deAntes;
  const esDespues = !deAntes && (cuandoDice(x.t, c.hoy).fecha ?? c.hoy) > c.hoy;
  /** Lo que entendió un módulo que no tiene. Solo sirve si ninguno de los suyos lo entiende. */
  let deOtro: Sale | null = null;
  const va = (y: Sale | null): Sale | null => {
    if (!y || c.modulos.includes(y.a)) return y;
    deOtro ??= { ...y, sinAgregar: true };
    return null;
  };
  // Lo que hizo otro no es de uno: solo cuenta si le pagó, o si es algo por venir.
  if (x.otro) return va(loAprendido(x, c, fecha)) ?? va(deAbono(x, c, fecha)) ?? (esDespues ? va(delAlmanaque(x, c)) : null) ?? deOtro;
  // Lo que no se hizo tampoco se anota. «No hay café» sí es de la lista, y «no aguanté» es que cayó.
  if (x.no) return va(loAprendido(x, c, fecha)) ?? va(delCielo(x, fecha)) ?? (dice(x.p, 'no aguante|no pude') ? va(deHabitos(x, c, fecha)) : null) ?? (deAntes ? null : (va(deMercado(x, c)) ?? va(delAlmanaque(x, c)))) ?? deOtro;
  return (
    va(loAprendido(x, c, fecha)) ??
    va(deBanco(x, c)) ??
    va(deAgua(x, fecha)) ??
    va(con(`^(?:${ME_SIENTO})`).test(x.p) ? delCielo(x, fecha) : null) ??
    va(porHacer && dice(x.p, 'quiero (?:leer|ver)') ? deEstanteria(x, c, fecha) : null) ??
    (porHacer || esDespues ? (va(esDespues ? null : deMercado(x, c)) ?? va(delAlmanaque(x, c))) : null) ??
    va(delCuerpo(x, c, fecha)) ??
    va(dice(x.p, CAYO) ? deHabitos(x, c, fecha) : null) ??
    va(deAbono(x, c, fecha)) ??
    va(x.nums.some((n) => n.plata) ? dePlata(x, c, fecha, antes) : null) ??
    va(deMover(x, c, fecha)) ??
    va(deHabitos(x, c, fecha)) ??
    va(delCielo(x, fecha)) ??
    va(yaSeHizo(x, c, fecha)) ??
    va(deEstanteria(x, c, fecha)) ??
    va(deComer(x, c, fecha)) ??
    va(deMercado(x, c)) ??
    va(dePlata(x, c, fecha, antes)) ??
    va(delAlmanaque(x, c)) ??
    deOtro
  );
}

const palabrasDe = (t: string) => t.split(/\s+/).filter(Boolean).length;

/**
 * Varios pedazos seguidos que no se entendieron casi siempre son un solo cuento: van juntos. De los que la persona ya
 * dijo algo (`dicho`), no se mueve ninguno.
 */
export function juntar(texto: string, { encargos, sueltos }: { encargos: readonly Encargo[]; sueltos: readonly Suelto[] }, dicho: (t: string) => boolean = () => false): Suelto[] {
  const salen: Suelto[] = [];
  const hasta = (a: Suelto, b: Suelto): Suelto => ({ ...a, f: b.f, texto: texto.slice(a.i, b.f) });
  const seguidos = (a: Suelto, b: Suelto) => !encargos.some((e) => e.i >= a.f && e.i < b.i);
  for (let k = 0; k < sueltos.length; k++) {
    let fin = k;
    while (sueltos[fin + 1] && seguidos(sueltos[fin], sueltos[fin + 1])) fin++;
    // El tramo más largo del que ya se dijo algo. Si no hay, va hasta donde empieza otro que sí.
    const desde = (n: number) => sueltos.slice(n, fin + 1).findLastIndex((y) => dicho(texto.slice(sueltos[n].i, y.f)));
    const ya = desde(k);
    let ultimo = ya >= 0 ? k + ya : k;
    if (ya < 0) while (ultimo < fin && desde(ultimo + 1) < 0) ultimo++;
    salen.push(hasta(sueltos[k], sueltos[ultimo]));
    k = ultimo;
  }
  return salen;
}

export function repartir(escrito: string, c: Contexto): { encargos: Encargo[]; sueltos: Suelto[] } {
  const dicho = escrito.normalize('NFC');
  const { t, aca } = enSingular(dicho);
  const p = plano(t);
  const nums = numeros(p);
  // Un mensaje del banco va completo: tiene fechas, horas y el número de la tarjeta.
  const deUna = trozo(t, p, nums, 0, t.length, false);
  const banco = deBanco(deUna, c);
  // «Querido diario, …»: de ahí en adelante todo es del diario, aunque hable de otras cosas.
  const alDiario = /(?<![\p{L}])(?:querido diario|(?:para|en|a) (?:el|mi) diario|diario ?:)[\s,.:;]*(?=\S)/u.exec(plano(dicho));
  if (alDiario) {
    const [antes, i] = [repartir(dicho.slice(0, alDiario.index), c), alDiario.index + alDiario[0].length];
    const fecha = diaDeAntes(plano(dicho.slice(i, i + 30)), c.hoy, true)?.fecha ?? c.hoy;
    const dato: Dato = { que: 'diario', texto: mayusculaDe(dicho.slice(i).trim()) };
    return { ...antes, encargos: [...antes.encargos, { id: 'animo-diario', i: alDiario.index, f: dicho.trimEnd().length, a: 'animo', fecha, dato, ...(!c.modulos.includes('animo') && { sinAgregar: true }) }] };
  }
  if (banco) return { encargos: [{ id: 'finanzas-0', i: 0, f: dicho.length, ...banco }], sueltos: [] };

  interface Va {
    x: Trozo;
    sale: Sale | null;
  }
  const van: Va[] = [];
  /** «Ayer caminé y gasté»: lo que sigue también es de ayer, hasta el punto. */
  let dia = { fecha: c.hoy, hasta: 0 };
  const cuandoFue = (x: Trozo) => {
    const suyo = diaDeAntes(x.p, c.hoy, x.verbos.length > 0);
    if (suyo) dia = { fecha: suyo.fecha, hasta: (/[.\n]/.exec(t.slice(x.i))?.index ?? t.length) + x.i };
    return x.i < dia.hasta ? dia.fecha : c.hoy;
  };
  const unir = (a: Trozo, b: Trozo) => trozo(t, p, nums, a.i, b.f, a.abre);
  for (const x of trozosDe(t)) {
    const fecha = cuandoFue(x);
    const previo = van.at(-1);
    const sale = leer(x, c, fecha, previo && !previo.sale ? previo.x : previo?.sale?.a === 'casa' || previo?.sale?.a === 'alimentacion' ? previo.x : null);
    // Lo que no dice nada solo es de lo de antes: «jabón y papel», «la luz, el agua y el gas: 230 mil».
    const punto = !!previo && /[.!?\n]/.test(t.slice(previo.x.f, x.i));
    const pegado = previo && !x.abre && !cuentaAlgo(x.t, x.p) && palabrasDe(x.t) <= 5 && !(previo.sale?.dato.que === 'falta' && (FRASE.test(x.p) || (punto && !sonCosas(x, c))));
    // «Pagué el internet, 95 mil»: lo que valió esta vez, y no lo de siempre.
    const deSiempre = (previo?.sale?.dato.que === 'gasto' || previo?.sale?.dato.que === 'ingreso') && !!previo.sale.dato.fijo && !!previo.sale.supuse;
    const soloPlata = !!sale && sale.a === 'finanzas' && previo?.sale?.a === 'finanzas' && (deSiempre ? !enQueFue(x.t) : !!faltaDe(previo.sale.dato)) && !x.abre;
    // «Pagué el arriendo y el internet»: este es otro pago.
    if (previo?.sale?.dato.que === 'gasto' && deSiempre && !sale && !punto && !x.verbos.length && !cuentaAlgo(x.t, x.p) && palabrasDe(x.t) <= 3 && enQueFue(x.t)) {
      const [dicho, otro] = [`pagué ${x.t}`, plano(`pagué ${x.t}`)];
      const suyo = dePlata(trozo(dicho, otro, numeros(otro), 0, dicho.length, true), c, previo.sale.fecha, null);
      if (suyo) {
        van.push({ x, sale: suyo });
        continue;
      }
    }
    // Después de un punto empieza otra cosa, a no ser que a la de antes le falte algo o sea la lista de compras.
    const cabe = !punto || soloPlata || !previo?.sale || !!faltaDe(previo.sale.dato) || previo.sale.dato.que === 'falta';
    if (previo && cabe && (soloPlata || (pegado && (!sale || (sale.a === previo.sale?.a && sale.dato.que === 'falta'))))) {
      const junto = unir(previo.x, x);
      const otra = leer(junto, c, previo.sale?.fecha ?? fecha, null);
      if (otra && (!previo.sale || otra.a === previo.sale.a || !sale)) {
        van[van.length - 1] = { x: junto, sale: otra };
        continue;
      }
      // Se queda con lo de antes, sin cambiarlo: «la luz, el agua y el gas».
      if (!sale && !punto && (previo.sale ? palabrasDe(x.t) <= 3 : !cuentaAlgo(previo.x.t, previo.x.p))) {
        van[van.length - 1] = { x: junto, sale: previo.sale };
        continue;
      }
    }
    // «Estoy mamado, dormí re mal»: es un solo rato.
    if (previo?.sale?.dato.que === 'cielo' && sale?.dato.que === 'cielo' && sale.dato.clima === previo.sale.dato.clima && sale.fecha === previo.sale.fecha) {
      const junto = unir(previo.x, x);
      van[van.length - 1] = { x: junto, sale: { ...sale, dato: { ...sale.dato, trae: [...new Set([...previo.sale.dato.trae, ...sale.dato.trae])], texto: mayusculaDe(limpiar(junto.t)) } } };
      continue;
    }
    // «Se dañó el bombillo, hay que comprar uno», «se dañó la nevera, toca arreglarla»: solo no dice qué.
    if (previo && !previo.sale && sale?.dato.que === 'nota' && /^\p{L}+(?:ar|er|ir)(?:l[oa]s?| (?:un[oa]s?|otr[oa]s?|eso|mas))$/u.test(plano(sale.dato.texto))) {
      const junto = unir(previo.x, x);
      van[van.length - 1] = { x: junto, sale: { ...sale, dato: { ...sale.dato, texto: mayusculaDe(limpiar(junto.t)).slice(0, 120) } } };
      continue;
    }
    // «No aguanté y me fumé un cigarrillo» es una sola caída.
    if (previo && !previo.sale && sale?.dato.que === 'cai' && dice(previo.x.p, CAYO)) {
      van[van.length - 1] = { x: unir(previo.x, x), sale };
      continue;
    }
    // «Almorcé con mi mamá me gasté 40 mil», «me antojé y compré un helado»: lo de antes explica lo que sigue.
    if (previo && !previo.sale && sale?.a === 'finanzas' && (palabrasDe(previo.x.t) <= 2 || !enQueFue(x.t) || previo.x.verbos.some((v) => COMIDA_DE[v]))) {
      const junto = unir(previo.x, x);
      const otra = palabrasDe(previo.x.t) <= 2 ? (deAbono(junto, c, fecha) ?? dePlata(junto, c, fecha, null)) : null;
      van[van.length - 1] = { x: { ...junto, verbos: x.verbos }, sale: otra && (otra.dato.que === sale.dato.que || otra.dato.que === 'abono') ? otra : sale };
      continue;
    }
    van.push({ x, sale });
  }

  const veces = new Map<string, number>();
  const idDe = (que: string) => {
    veces.set(que, (veces.get(que) ?? 0) + 1);
    return `${que}-${veces.get(que)}`;
  };
  const encargos: Encargo[] = [];
  const sueltos: Suelto[] = [];
  for (const { x, sale } of van) {
    const [i, f] = [aca(x.i), aca(x.f - 1) + 1];
    if (sale) encargos.push({ id: idDe(`${sale.a}-${sale.dato.que}`), i, f, ...sale });
    // Una palabra suelta, como «hoy» o «entonces», no es nada, y «gracias a Dios», tampoco.
    else if (!/^(?:gracias a dios|gracias|menos mal|por fin|al fin|la verdad|imaginate|que mas|buenos dias|buenas (?:tardes|noches)|hola|chao|eso es todo|nada mas|ya esta)$/.test(x.p.replace(/[.!]+$/, '')) && raices(x.p).length > 0 && (x.verbos.length > 0 || palabrasDe(x.t) > 1) && x.t.length > 5) sueltos.push({ id: idDe('suelto'), i, f, texto: dicho.slice(i, f) });
  }
  return { encargos, sueltos };
}
