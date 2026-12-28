/* Las frases de Mercado: lo que falta y lo que ya se compró. */
import { raiz } from '../../base/raiz';
import { entender as entenderMercado } from '../../modulos/mercado/entender';
import { esDelSurtido } from '../../modulos/mercado/surtido';
import { HAY_QUE_COMPRAR } from '../cortar';
import type { Contexto, Sale, Trozo } from '../tipos';

/** Al dictar no salen comas: se corta donde empieza otra cosa de las que se compran. */
export function conComas(l: string, c: Contexto): string {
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

export function deMercado(x: Trozo, c: Contexto): Sale | null {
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
export const sonCosas = (x: Trozo, c: Contexto) => !x.verbos.length && entenderMercado(conComas(x.t, c), c.mercado.cosas).every((e) => e.id || esDelSurtido(e.nombre));
/** «Me echaron del trabajo», «el perro está malo»: cuenta algo, no es una cosa de la lista. */
export const FRASE = /^(?:y |que |hoy |ya |tambien )*(?:me|te|se|nos|le|les|no|ya no|casi|creo|quiero|mi mama|mi papa|la verdad)(?![a-z])|(?<![a-z])(?:es|son|esta|estan|estoy|era|eran|fue|hay|tiene|tengo|quiere|quiero|va|van|voy)(?![a-z])/;
