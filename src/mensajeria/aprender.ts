/* Lo que dice la persona: qué es cada cosa, qué le falta, y lo que enseña para la próxima vez. */
import { entender as entenderFecha } from '../base/entender';
import { mayuscula as mayusculaDe } from '../base/fechas';
import { dinero, limpiar } from '../base/formato';
import type { Ejercicio } from '../modulos/asuntos';
import type { IdModulo } from '../modulos/catalogo';
import { deMoverse } from '../modulos/ejercicio';
import { entender as entenderMercado } from '../modulos/mercado/entender';
import { propuesta } from '../modulos/salud/sueno/cuentas';
import { elMejor, parecido, raices, trozo } from './cortar';
import { con, dice, numeros, plano } from './frase';
import { platosDe, queComida } from './lee/alimentacion';
import { conQuien, loQueToca } from './lee/almanaque';
import { delCielo, PUNTO, TRAE } from './lee/animo';
import { deDormida } from './lee/dormir';
import { CLASE, deEstanteria } from './lee/estanteria';
import { abonoA, categoriaDe, cuanto, cuentaDe, deudasAbiertas, enQueFue, quienEs } from './lee/finanzas';
import { porMarcar } from './lee/habitos';
import { conComas } from './lee/mercado';
import type { Clase, Contexto, Dato, Ensenado, Sale, Trozo } from './tipos';

/** Con qué se recuerda lo que la persona enseñó: sus palabras, sin cuánto ni cuándo. */
export function claveDe(texto: string): string {
  let p = plano(entenderFecha(texto, '2026-01-01').que);
  for (const n of numeros(p).reverse()) p = `${p.slice(0, n.i)} ${p.slice(n.f)}`;
  return raices(p.replace(con('estoy|ando|me siento|siento|la verdad|muy|minutos?|horas?|media|medio|esta (?:manana|tarde|noche)|ahorita|veces', 'gu'), ' ')).join(' ');
}

const NIEGA = con('no|nunca|tampoco|casi', 'u');
export function loAprendido(x: Trozo, c: Contexto, fecha: string): Sale | null {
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
      return si(['mover', 'Ejercicio'], ['noche', 'Una noche'], ['senti', 'Un malestar'], ['cita', 'Una cita'], ['remedio', 'Un remedio', c.salud.remedios.length > 0], ['medida', 'Una medida']);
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
    case 'noche': {
      const suya = deDormida(x, c, fecha);
      if (suya) return suya;
      const { dormi, desperto } = propuesta(c.salud, fecha, c.hoy, c.ahora);
      return de({ que: 'noche', dormi, desperto });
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
    case 'noche':
    case 'llevo':
      return null;
  }
}
