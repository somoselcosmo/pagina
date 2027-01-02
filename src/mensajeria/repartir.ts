/*
 * El cuaderno de Mensajería: corta la frase, y dice qué va para cada módulo. No es inteligencia artificial: son listas
 * de palabras y reglas, y todo pasa en el celular. Lo que no conoce lo deja suelto, para que la persona escoja la celda.
 */
import { mayuscula as mayusculaDe } from '../base/fechas';
import { limpiar } from '../base/formato';
import { seUsa } from '../modulos/catalogo';
import { minutosDichos } from '../modulos/dormir';
import { faltaDe, loAprendido } from './aprender';
import { ME_SIENTO, POR_HACER, raices, trozo, trozosDe } from './cortar';
import { con, cuentaAlgo, diaDeAntes, dice, enSingular, numeros, plano } from './frase';
import { deAgua, deComer } from './lee/alimentacion';
import { cuandoDice, delAlmanaque, yaSeHizo } from './lee/almanaque';
import { delCielo } from './lee/animo';
import { deDormida, seLevanto } from './lee/dormir';
import { deEstanteria } from './lee/estanteria';
import { COMIDA_DE, deAbono, deBanco, dePlata, enQueFue } from './lee/finanzas';
import { CAYO, deHabitos } from './lee/habitos';
import { deMercado, FRASE, sonCosas } from './lee/mercado';
import { delCuerpo, deMover } from './lee/salud';
import type { Contexto, Dato, Encargo, Sale, Suelto, Trozo } from './tipos';

export function leer(x: Trozo, c: Contexto, fecha: string, antes: Trozo | null): Sale | null {
  const deAntes = x.verbos.length > 0;
  const porHacer = new RegExp(`^(?:y |que )*(?:${POR_HACER})`, 'u').test(x.p) && !deAntes;
  const esDespues = !deAntes && (cuandoDice(x.t, c.hoy).fecha ?? c.hoy) > c.hoy;
  /** Lo que entendió un módulo que no tiene. Solo sirve si ninguno de los suyos lo entiende. */
  let deOtro: Sale | null = null;
  const va = (y: Sale | null): Sale | null => {
    if (!y || c.modulos.includes(y.a)) return y;
    if (seUsa(y.a)) deOtro ??= { ...y, sinAgregar: true };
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
    va(deDormida(x, c, fecha)) ??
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
    // «Dormí mal, solo 4 horas»: el rato es para Ánimo, y las horas, para Salud.
    if (previo?.sale?.dato.que === 'cielo' && !sale && !punto && c.modulos.includes('salud')) {
      const noche = deDormida(unir(previo.x, x), c, previo.sale.fecha);
      if (noche) {
        van.push({ x, sale: noche });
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
    // «Me acosté a las 11 y me levanté a las 6», «dormí 7 horas, me levanté a las 6»: es una sola noche.
    const deNoche = sale?.dato.que === 'noche' || seLevanto(x.p);
    if (previo && !punto && (previo.sale?.dato.que === 'noche' ? deNoche : sale?.dato.que === 'noche' && !previo.sale && seLevanto(previo.x.p) && minutosDichos(x.p))) {
      const junto = unir(previo.x, x);
      const noche = deDormida(junto, c, c.hoy);
      if (noche) {
        van[van.length - 1] = { x: junto, sale: { ...noche, fecha: previo.sale?.fecha ?? sale!.fecha, ...(!c.modulos.includes('salud') && { sinAgregar: true as const }) } };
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
