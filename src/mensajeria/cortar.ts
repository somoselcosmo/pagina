/* Corta lo que se escribió en pedazos: cada cosa que se hizo, se sintió o falta. */
import { entender as entenderFecha } from '../base/entender';
import { raiz } from '../base/raiz';
import type { Clima } from '../modulos/dibujos/Cometa';
import { con, dice, estabaOtro, infinitivos, loHizoOtro, type Numero, numeros, plano, verbos } from './frase';
import type { Trozo } from './tipos';

export const EMOCIONES: readonly (readonly [Clima, string])[] = [
  ['tormenta', 'estresad\\p{L}*|furios[oa]|con (?:mucha )?rabia|brav[oa]|emberracad[oa]|emputad[oa]|berrac[oa]|verrac[oa]|enojad[oa]|histeric[oa]|desesperad[oa]|de mal genio|agobiad[oa]|saturad[oa]|frustrad[oa]|indignad[oa]|ofuscad[oa]|hart[oa]|con estres'],
  ['lluvia', 'trist\\p{L}*|desanimad[oa]|deprimid[oa]|bajonead[oa]|achantad[oa]|decaid[oa]|melancolic[oa]|con ganas de llorar|entusad[oa]|tusad[oa]|muy mal|re mal|mal|fatal|decepcionad[oa]|desilusionad[oa]|sol[oa]|horrible|terrible|llore|vuelt[oa] mier\\p{L}*'],
  ['neblina', 'cansad\\p{L}*|agotad[oa]|con (?:mucho )?sueno|rendid[oa]|molid[oa]|mamad[oa]|muert[oa]|fundid[oa]|vuelt[oa] nada|enguayabad[oa]|con guayabo|con pereza|desvelad[oa]|trasnochad[oa]|sin (?:energia|ganas|fuerzas)|pesad[oa]|cansancio'],
  ['ventarron', 'nervios[oa]|con nervios|ansios[oa]|con ansiedad|afanad[oa]|(?:de|con) (?:mucho )?afan|preocupad[oa]|inquiet[oa]|acelerad[oa]|intranquil[oa]|asustad[oa]|angustiad[oa]|con (?:mucho )?miedo'],
  ['sol', 'feli[zc]\\p{L}*|content[oa]|alegre|animad[oa]|motivad[oa]|con (?:mucha |toda la )?energia|con toda|dichos[oa]|emocionad[oa]|entusiasmad[oa]|enamorad[oa]|orgullos[oa]|agradecid[oa]|(?:super|muy|re|requete) ?bien|excelente|genial|increible|chever\\p{L}*|bacan[oa]?|de buen genio|buenisim[oa]|maravillos[oa]|buen'],
  ['nublado', 'mas o menos|normal|regular|ni bien ni mal|asi asi|ahi vamos|ahi voy|confundid[oa]|aburrid[oa]|rar[oa]'],
  ['despejado', 'tranquil\\p{L}*|en paz|relajad[oa]|calmad[oa]|seren[oa]|descansad[oa]|aliviad[oa]|en calma|bien'],
];
export const UNA_EMOCION = EMOCIONES.map(([, x]) => x).join('|');
export const ME_SIENTO = '(?:(?:hoy|ahorita|ya|yo|aqui|la verdad) )*(?:no )?(?:estoy|ando|me siento|me senti|me levante|me desperte|amaneci|quede|sigo|estuve|vengo|me tiene|me puse|estaba)(?! en \\d)';
export const ME_DIO = '(?:que|tan|(?:tengo|siento|me dio|me da)(?: una| un| mucha| mucho| tanta| tanto)?)';
export const QUE_DIA = '(?:que|fue un|tuve un|ha sido un|un) (?:buen |mal )?dia\\p{L}*(?: (?:tan|muy|mas|super|re))?|' + ME_DIO + ' (?:pereza|rabia|tristeza|felicidad|alegria|cansancio|estres|sueno|dicha|susto|miedo|ansiedad|nervios)|(?:me fue|dormi|descanse|nos fue) (?:super |muy |re )?(?:bien|mal)|mala noche|no dormi nada|casi no dormi|dormi (?:muy )?poquit?[oa]|no tengo (?:ganas de nada|fuerzas|energia)|ahi vamos|ahi voy';
export const DOLENCIA = '(?:me (?:duelen?|arden?|pican?|molesta) |(?:tengo|me dio|amaneci con|sigo con|estoy con) (?:mucho |mucha |un |una |algo de |un poco de )?(?:dolor|gripa|gripe|fiebre|tos|migrana|nauseas|mareos?|diarrea|alergia|rinitis|colicos?|calambres?|acidez|gastritis|malestar|escalofrio)|me maree|vomite|dolor de )';
export const HAY_QUE_COMPRAR = '(?:hay que|toca|tengo que|necesito|necesitamos|falta|recordar|acordarme de|para|me falta) (?:comprar|traer|llevar)|comprar|traer|(?:me |nos )?(?:hacen? falta|faltan?)|necesito|necesitamos|se (?:me |nos )?(?:esta |estan )?(?:acabo|acabaron|acabando|termino)|(?:ya )?no (?:hay|queda|quedan|tenemos|tengo)|traiga|traigan|compre(?:me|n)|traeme|trae|apunta(?:r|me)?|anota(?:r|me)?|agregar|pon(?:er|ga)? en la lista';
export const POR_HACER = '(?:pasado manana |(?<!la )manana |hoy |luego |despues )?(?:(?<!no )(?:tengo|hay|toca|tocaba|falta|debo|me toca|necesito|quiero|voy|vamos|tenemos)(?: que| a)? (?=\\p{L}+(?:ar|er|ir)(?:me|te|se|le|les|lo|la|nos)?(?!\\p{L}))|recordar(?:me)?(?: que)?|recuerdame|acordarme (?:de )?(?:que )?|(?:que )?no (?:se me |me |se )?olvid(?:e|ar|arme)(?: de)?|pendiente(?: de)?|(?:(?:tengo|tenemos|hay) )?(?:una |un |la |el )?(?:cita|reunion|cumpleanos|cumple|examen|entrega)|ir (?:a|al) )';

/** Lo que abre un pedazo nuevo, además de los verbos en pasado. */
const ABREN = [ME_SIENTO + '(?= )', QUE_DIA, DOLENCIA.replace(/ \)$/, ')'), HAY_QUE_COMPRAR, POR_HACER, '(?:me |nos |le |les )?(?:pagaron|me pago|entraron|entro|llegaron|llego|consignaron|regalaron|dieron|mandaron|mando|transfirieron|costo|costaron|valio|salio en|cobraron|clavaron|quitaron|descontaron|debe|deben|quedo debiendo)', '(?:le |les )?debo (?=\\d|\\p{L}+ mil)', 'peso (?=\\d)', 'pulso (?=\\d)', 'cintura (?=\\d)', 'voy en (?:la )?(?:pagina|el capitulo)', 'estoy (?:leyendo|viendo)'];
const UNEN = /[.;:!?\n]+(?=\s|$)|,(?!\d)|(?<![\p{L}\d])(?:y|e|pero|luego|despues|entonces|tambien|ademas|mas tarde|y ya)(?![\p{L}\d])/gu;

export function trozosDe(t: string): Trozo[] {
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
export function trozo(t: string, p: string, nums: readonly Numero[], i: number, f: number, abre: boolean): Trozo {
  const [suyo, plan] = [t.slice(i, f), p.slice(i, f)];
  const estaba = plan.search(/(?<![a-z])estaba(?![a-z])/);
  return { i, f, t: suyo, p: plan, abre, no: NO_SE_HIZO.test(plan), otro: loHizoOtro(suyo, plan) || (estaba >= 0 && estabaOtro(t, p, i + estaba)), nums: nums.filter((n) => n.i >= i && n.f <= f).map((n) => ({ ...n, i: n.i - i, f: n.f - i })), verbos: verbos(suyo, plan).map((v) => v.v) };
}

// ---------- Palabras ----------

export const VACIAS = new Set('y e o u de del la el los las lo un una unos unas en a al con por para que me mi mis te se le les nos su sus ya hoy ayer anoche antier esta este ese eso muy mas tan como otra otro vez rato poco'.split(' '));
export const raices = (p: string) => raiz(p.split(/\s+/).filter((x) => !VACIAS.has(x)).join(' ')).split(' ').filter((x) => x && !VACIAS.has(x));

/** Qué tanto se parece lo que se hizo a algo que ya tiene nombre: «lavé el tanque» y «Lavar el tanque». 0 si no es. */
export function parecido({ p, verbos: v }: Trozo, nombre: string): number {
  const palabras = plano(nombre).split(/[^a-zñ]+/).filter((x) => x && !VACIAS.has(x) && !/^(?:minutos?|horas?|veces|despues|antes|noche|manana|tarde|dia)$/.test(x));
  const verbo = /(?:ar|er|ir)(?:me|se)?$/.test(palabras[0] ?? '') ? palabras[0].replace(/(?:me|se)$/, '') : '';
  const cosas = (verbo ? palabras.slice(1) : palabras).map(raiz);
  const suyas = new Set(raices(p));
  const van = cosas.filter((x) => suyas.has(x)).length;
  if (verbo) return v.some((x) => infinitivos(x).includes(verbo)) && (!cosas.length || van / cosas.length >= 0.5) ? 1 + van : 0;
  return v.length && cosas.length && van === cosas.length ? van : 0;
}
export const elMejor = <T>(l: readonly T[], vale: (x: T) => number): T | undefined => l.map((x) => ({ x, n: vale(x) })).filter((y) => y.n > 0).sort((a, b) => b.n - a.n)[0]?.x;
