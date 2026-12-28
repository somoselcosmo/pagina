/* Las frases de Finanzas: lo que se gastó o entró, lo que se debe y lo que se ahorra. */
import { mayuscula as mayusculaDe, sumarDias } from '../../base/fechas';
import { limpiar } from '../../base/formato';
import { raiz } from '../../base/raiz';
import { avanceDeuda } from '../../modulos/finanzas/cuentas';
import { pendientes } from '../../modulos/finanzas/fijos';
import { esDelSurtido } from '../../modulos/mercado/surtido';
import { elMejor, raices, VACIAS } from '../cortar';
import { con, dice, loHizoOtro, type Numero, numeros, plano } from '../frase';
import type { Contexto, Dato, Sale, Trozo } from '../tipos';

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
export const COMIDA_DE: Record<string, string> = { almorce: 'Almuerzo', desayune: 'Desayuno', cene: 'Cena', tanquee: 'Gasolina' };

export function enQueFue(dicho: string): string {
  let t = dicho;
  for (const n of numeros(plano(t)).reverse()) if (n.plata || !n.deOtraCosa) t = `${t.slice(0, n.i)} ${t.slice(n.f)}`;
  t = t.replace(/pas[eé] (?:la )?tarjeta(?: por)?|hice (?=mercado)|(?:me |nos )?sali[oó] en|(?<!\p{L})ped[ií](?:mos)?(?!\p{L})|(?:me |nos )?(?:toc[oó]|tuve que|tuvimos que|toca) (?=pagar|comprar)|(?<!\p{L})(?:pagar|comprar|gastar)(?:me)?(?!\p{L})/giu, ' ').replace(/(?<!\p{L})(?:con|por|desde|en) (?:la |el |mi )?(?:nequi|daviplata|efectivo|tarjeta(?: de cr[eé]dito| d[eé]bito)?|banco|bancolombia|davivienda)(?!\p{L})/giu, ' ');
  const w = t.split(/\s+/).filter(Boolean);
  const sobra = (s: string) => SOBRA.has(plano(s).replace(/[^a-zñ0-9]/g, ''));
  while (w.length && sobra(w[0])) w.shift();
  while (w.length && sobra(w.at(-1)!)) w.pop();
  return mayusculaDe(limpiar(w.join(' ')).replace(/[.,;:]+$/, '').replace(/(?<!\p{L})(?:por|en|de) (?=(?:por|en|de) )/gu, '').replace(/(, | y )(?:el|la|los|las) /g, '$1')).slice(0, 60);
}

export function categoriaDe(nota: string, c: Contexto): string {
  const [p, r] = [plano(nota), raiz(nota)];
  const { gasto } = c.finanzas.categorias;
  // Si ya se anotó algo así, va donde fue la última vez.
  const antes = r && c.finanzas.movimientos.findLast((m) => m.tipo === 'gasto' && raiz(m.nota) === r)?.categoria;
  const cual = antes || CATEGORIAS.find(([, x]) => dice(p, x))?.[0] || gasto.find((g) => dice(p, plano(g))) || (esDelSurtido(nota) ? 'Mercado' : 'Otros');
  return gasto.includes(cual) ? cual : (gasto.at(-1) ?? 'Otros');
}

export const cuentaDe = (p: string, c: Contexto) => c.finanzas.cuentas.find((x) => dice(p, `(?:con|por|desde|en|a) (?:la |el |mi )?${plano(x.nombre)}`))?.id ?? '';
export const quienEs = (t: string) => mayusculaDe(limpiar(/(?<!\p{L})a (?:la |el |mi |don |doña )?(.+)$/iu.exec(t)?.[0].replace(/^a (?:la |el )?/iu, '') ?? '').replace(/^mi /i, 'Mi '));

export function deBanco(x: Trozo, c: Contexto): Sale | null {
  const m = /(compraste|compra|pagaste|pago|retiraste|transferiste|recibiste)/.exec(x.p);
  const n = x.nums.find((y) => y.plata);
  if (!m || !n || !/bancolombia|davivienda|nequi|daviplata|bbva|bogota|t\.? ?(?:deb|cred)|tarjeta/.test(x.p)) return null;
  const en = /(?<!\p{L})en (.+?)(?: con | desde |, | el \d| a las |$)/iu.exec(x.t)?.[1] ?? '';
  const d = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(x.p);
  const nota = mayusculaDe(limpiar(en).toLocaleLowerCase('es')).slice(0, 60);
  return { a: 'finanzas', fecha: d ? `${d[3]}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}` : c.hoy, dato: { que: m[1] === 'recibiste' ? 'ingreso' : 'gasto', monto: n.v, nota, categoria: m[1] === 'recibiste' ? 'Otros' : categoriaDe(nota, c), cuenta: '' } };
}

/** Cuánta plata dice. «Gasté 30 en el almuerzo» son treinta mil; en «compré un helado» o «pagué dos pasajes» el número cuenta cosas. */
export function cuanto(x: Trozo, esPlata = dice(x.p, `${SALE}|${ENTRA}|debo|preste|ahorre`)): { v: number; f: number; supuse?: string } | undefined {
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
export function deAbono(x: Trozo, c: Contexto, fecha: string): Sale | null {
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

export function dePlata(x: Trozo, c: Contexto, fecha: string, antes: Trozo | null): Sale | null {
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
