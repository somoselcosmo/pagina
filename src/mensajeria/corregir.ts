/*
 * Lo que se puede corregir de una tarjeta, casilla por casilla. Cada una dice cómo queda el encargo si se cambia. Lo que
 * la persona corrige se guarda aparte de lo que se leyó: si sigue escribiendo, lo que corrigió no se pierde.
 */
import { cuantos } from '../base/formato';
import { mayuscula, sumarDias } from '../base/fechas';
import { CLIMAS, CLIMAS_IDS } from '../modulos/animo/climas';
import type { IdModulo } from '../modulos/catalogo';
import type { Clima } from '../modulos/dibujos/Cometa';
import { CLASES } from '../modulos/estanteria/clases';
import type { IdClase } from '../modulos/estanteria/tipos';
import { aspectoDe, type Color } from '../modulos/finanzas/categorias';
import { porUso } from '../modulos/finanzas/sugerencias';
import { PRINCIPAL } from '../modulos/finanzas/tipos';
import type { NombreDibujo } from '../modulos/finanzas/piezas/Dibujo';
import { deMoverse } from '../modulos/ejercicio';
import { QUE } from '../modulos/salud/ques';
import type { Que } from '../modulos/salud/tipos';
import { con, plano } from './frase';
import { clasesDe, losDe, nueva } from './aprender';
import { PUNTO } from './lee/animo';
import { abonoA, deudasAbiertas, pagoFijo } from './lee/finanzas';
import { claseDe, type Clase, type Contexto, type Dato, type Ensenado, type Sale } from './tipos';

export interface Opcion {
  valor: string;
  texto: string;
  /** El dibujo y el color con que se ve en su módulo */
  icono?: NombreDibujo | '';
  color?: Color;
}
/** `campo` es el mismo que dice faltaDe. `dice` se lee en voz alta, y se ve si `aLaVista`. */
export type Casilla = { campo: string; dice: string; aLaVista?: true } & (
  | { tipo: 'uno'; valor: string; opciones: readonly Opcion[]; pon: (v: string) => Sale }
  | { tipo: 'plata'; valor: number; pon: (v: number) => Sale }
  | { tipo: 'numero'; valor: number; unidad: string; sugeridos: readonly number[]; pon: (v: number) => Sale }
  | { tipo: 'texto'; valor: string; largo: number; renglones?: true; pon: (v: string) => Sale }
  | { tipo: 'contador'; valor: number; de: number; a: number; lee: (n: number) => string; pon: (v: number) => Sale }
  | { tipo: 'dia'; valor: string; luego?: true; deNoche?: true; hora?: string; pon: (fecha: string) => Sale; ponHora?: (hora: string) => Sale }
  | { tipo: 'noche'; dormi: number; desperto: number; pon: (dormi: number, desperto: number) => Sale }
  | { tipo: 'platos'; valor: readonly { id: string; cantidad: number }[]; faltan: readonly string[]; pon: (platos: { id: string; cantidad: number }[], faltan: string[]) => Sale }
  | { tipo: 'cosas'; valor: readonly string[]; quita: (cual: number) => Sale }
);

const REPITE: Record<string, string> = { '': 'Una vez', dia: 'Todos los días', semana: 'Cada semana', dos: 'Cada dos semanas', mes: 'Cada mes', ano: 'Cada año' };
const opciones = (l: Record<string, string>): Opcion[] => Object.entries(l).map(([valor, texto]) => ({ valor, texto }));

export function casillas(e: Sale, texto: string, c: Contexto): Casilla[] {
  const x = e.dato;
  const pon = (d: object, fecha = e.fecha): Sale => ({ ...e, fecha, dato: { ...x, ...d } as Dato });
  const clases = clasesDe(e.a, c);
  const esDeLista = clases.some(([k]) => k === claseDe(x));
  const que: Casilla[] =
    clases.length > 1 && esDeLista
      ? [{ tipo: 'uno', campo: 'clase', dice: 'Qué es', valor: claseDe(x), opciones: clases.map(([valor, dice]) => ({ valor, texto: dice })), pon: (v) => ({ ...e, ...nueva(e.a, v as Clase, texto, c, e.fecha, x) }) }]
      : [];
  const dia: Casilla = { tipo: 'dia', campo: 'fecha', dice: 'Cuándo', valor: e.fecha, pon: (fecha) => pon({}, fecha) };
  const luego = (hora: string): Casilla => ({ ...dia, luego: true, hora, ponHora: (h) => pon({ hora: h }) }) as Casilla;
  const plata = (monto: number): Casilla => ({ tipo: 'plata', campo: 'monto', dice: 'Cuánto', valor: monto, pon: (v) => pon({ monto: v }) });
  const cuenta = (campo: string, dice: string, valor: string, aLaVista?: true): Casilla[] =>
    c.finanzas.cuentas.length > 1 ? [{ tipo: 'uno', campo, dice, ...(aLaVista && { aLaVista }), valor, opciones: c.finanzas.cuentas.map((y) => ({ valor: y.id, texto: y.nombre })), pon: (v) => pon({ [campo]: v }) }] : [];
  /** Cuál de los suyos: un hábito, una tarea, un remedio. */
  const cual = (id: string): Casilla => {
    const l = losDe(e.a, claseDe(x), c);
    return { tipo: 'uno', campo: 'cual', dice: 'Cuál', valor: id, opciones: l.map((y) => ({ valor: y.id, texto: y.nombre })), pon: (v) => pon({ id: v, nombre: l.find((y) => y.id === v)!.nombre, nueva: undefined }) };
  };
  const escrito = (campo: string, dice: string, valor: string, largo: number, renglones?: true): Casilla => ({ tipo: 'texto', campo, dice, valor, largo, ...(renglones && { renglones }), pon: (v) => pon({ [campo]: v }) });

  switch (x.que) {
    case 'gasto':
    case 'ingreso': {
      const tipo = x.que;
      const suyas = porUso(c.finanzas, tipo, c.hoy);
      const fijo = pagoFijo(tipo, x.nota, x.categoria, x.monto, c);
      return [
        ...que,
        plata(x.monto),
        escrito('nota', tipo === 'gasto' ? 'En qué' : 'De qué', x.nota, 60),
        { tipo: 'uno', campo: 'categoria', dice: 'Categoría', valor: x.categoria, opciones: (suyas.includes(x.categoria) ? suyas : [x.categoria, ...suyas]).map((y) => ({ valor: y, texto: y, ...aspectoDe(c.finanzas, tipo, y) })), pon: (v) => pon({ categoria: v }) },
        ...cuenta('cuenta', 'Cuenta', x.cuenta || PRINCIPAL),
        ...(fijo || x.fijo ? [{ tipo: 'uno', campo: 'fijo', dice: 'Es tu pago fijo', aLaVista: true, valor: x.fijo ? 'si' : '', opciones: opciones({ si: 'Sí', '': 'No, es otro' }), pon: (v: string) => pon({ fijo: v ? (x.fijo ?? { id: fijo!.id, fecha: fijo!.fecha }) : undefined }) } satisfies Casilla] : []),
        dia,
      ];
    }
    case 'deuda':
      return [...que, plata(x.monto), escrito('quien', 'Quién', x.quien, 40)];
    case 'abono': {
      const l = deudasAbiertas(c);
      const como = x.tipo === 'debo' ? 'gasto' : 'ingreso';
      return [
        ...que,
        { tipo: 'uno', campo: 'id', dice: 'Cuál deuda', valor: x.id, opciones: l.map((y) => ({ valor: y.d.id, texto: y.d.nombre })), pon: (v) => pon(abonoA(l.find((y) => y.d.id === v)!, x.monto, c)) },
        plata(x.monto),
        { tipo: 'uno', campo: 'tambien', dice: `Anotarlo también como ${como}`, valor: x.tambien ? 'si' : '', opciones: opciones({ '': 'Solo en la deuda', si: `También como ${como}` }), pon: (v) => pon({ tambien: v === 'si' }) },
        dia,
      ];
    }
    case 'ahorro':
      return [
        ...que,
        plata(x.monto),
        { tipo: 'uno', campo: 'meta', dice: 'Para qué', valor: x.meta, opciones: c.finanzas.metas.map((y) => ({ valor: y.id, texto: y.nombre })), pon: (v) => pon({ meta: v, nombre: c.finanzas.metas.find((y) => y.id === v)!.nombre }) },
        dia,
      ];
    case 'retiro': {
      // De una cuenta a la misma no se pasa nada: se cambian entre las dos.
      const [de, a] = [cuenta('de', 'De', x.de, true), cuenta('a', 'A', x.a, true)].map((l) => l.map((y) => ({ ...y, pon: (v: string) => pon(y.campo === 'de' ? { de: v, a: v === x.a ? x.de : x.a } : { a: v, de: v === x.de ? x.a : x.de }) }) as Casilla));
      return [...que, plata(x.monto), ...de, ...a, dia];
    }
    case 'agua':
      return [...que, { tipo: 'contador', campo: 'vasos', dice: 'Cuántos', valor: x.vasos, de: 1, a: 24, lee: (n) => cuantos(n, 'vaso', 'vasos'), pon: (v) => pon({ vasos: v }) }, dia];
    case 'comida':
      return [
        ...que,
        { tipo: 'uno', campo: 'comida', dice: 'Cuál comida', valor: x.comida, opciones: opciones({ desayuno: 'Desayuno', almuerzo: 'Almuerzo', cena: 'Cena', snacks: 'Entre comidas' }), pon: (v) => pon({ comida: v }) },
        { tipo: 'platos', campo: 'platos', dice: 'Qué fue', valor: x.platos, faltan: x.sinEncontrar, pon: (platos, sinEncontrar) => pon({ platos, sinEncontrar }) },
        dia,
      ];
    case 'peso':
      return [...que, { tipo: 'numero', campo: 'kg', dice: 'Peso', valor: x.kg, unidad: 'kg', sugeridos: [], pon: (v) => pon({ kg: v }) }, dia];
    case 'mover':
      return [
        ...que,
        { tipo: 'uno', campo: 'cual', dice: 'Qué hiciste', valor: x.cual, opciones: (Object.keys(QUE) as Que[]).map((y) => ({ valor: y, texto: QUE[y].nombre })), pon: (v) => pon({ cual: v }) },
        { tipo: 'numero', campo: 'min', dice: 'Minutos', valor: x.min, unidad: 'min', sugeridos: [10, 20, 30, 45, 60], pon: (v) => pon({ min: v }) },
        dia,
      ];
    case 'medida':
      return [
        ...que,
        { tipo: 'uno', campo: 'cual', dice: 'Cuál medida', valor: x.cual, opciones: opciones({ pulso: 'Pulso', cintura: 'Cintura' }), pon: (v) => pon({ cual: v }) },
        { tipo: 'numero', campo: 'valor', dice: 'Cuánto', valor: x.valor, unidad: x.cual === 'pulso' ? 'latidos' : 'cm', sugeridos: [], pon: (v) => pon({ valor: v }) },
        dia,
      ];
    case 'noche':
      return [...que, { tipo: 'noche', campo: 'horas', dice: 'A qué hora', dormi: x.dormi, desperto: x.desperto, pon: (dormi, desperto) => pon({ dormi, desperto }) }, { ...dia, deNoche: true }];
    case 'senti':
      return [...que, escrito('texto', 'Qué', x.texto, 200, true), dia];
    case 'cita':
      return [...que, escrito('con', 'Con quién', x.con, 80), luego(x.hora)];
    case 'remedio':
      return [...que, cual(x.id)];
    case 'cielo':
      return [
        ...que,
        {
          tipo: 'uno',
          campo: 'clima',
          dice: 'Cómo te sientes',
          valor: x.clima,
          // Al preguntarlo, también se puede contar sin decir cómo está.
          opciones: [...CLIMAS_IDS.map((k) => ({ valor: k, texto: mayuscula(CLIMAS[k].dice.replace(/^Con /, '')) })), ...(x.clima ? [] : [{ valor: 'diario', texto: 'Solo al diario' }])],
          pon: (v) => (v === 'diario' ? nueva('animo', 'diario', texto, c, e.fecha) : pon({ clima: v, punto: PUNTO[v as Clima] })),
        },
        dia,
      ];
    case 'diario':
      return [...que, escrito('texto', 'Qué', x.texto, 4000, true), dia];
    case 'hecho': {
      if (e.a === 'almanaque') {
        const l = c.almanaque.notas.filter((y) => !y.repite && !y.hechas.length && y.fecha <= sumarDias(c.hoy, 14));
        return [{ tipo: 'uno', campo: 'cual', dice: 'Cuál', valor: x.id, opciones: l.map((y) => ({ valor: y.id, texto: y.que })), pon: (v) => pon({ id: v, nombre: l.find((y) => y.id === v)!.que }) }];
      }
      const suyos = cual(x.id);
      // Si es de las que Casa conoce y no estaba, va de primera.
      if (x.nueva && suyos.tipo === 'uno') return [...que, { ...suyos, opciones: [{ valor: '', texto: x.nombre }, ...suyos.opciones], pon: (v: string) => (v ? suyos.pon(v) : e) }, dia];
      return [...que, suyos, dia];
    }
    case 'cai':
      return [...que, cual(x.id), dia];
    case 'falta':
      return [{ tipo: 'cosas', campo: 'cosas', dice: 'Por comprar', valor: x.cosas.map((y) => y.nombre), quita: (n) => pon({ cosas: x.cosas.toSpliced(n, 1) }) }];
    case 'llevo':
      return [{ tipo: 'cosas', campo: 'cosas', dice: 'Lo que llevas', valor: x.nombres, quita: (n) => pon({ ids: x.ids.toSpliced(n, 1), nombres: x.nombres.toSpliced(n, 1) }) }];
    case 'nota':
      return [
        escrito('texto', 'Qué', x.texto, 120),
        luego(x.hora),
        { tipo: 'uno', campo: 'repite', dice: 'Cada cuánto', valor: x.repite, opciones: opciones(REPITE), pon: (v) => pon({ repite: v, dias: v === 'semana' && x.repite === 'semana' ? x.dias : [] }) },
      ];
    case 'libro': {
      const era = c.estanteria.cosas.find((y) => y.id === x.id);
      return [
        { tipo: 'uno', campo: 'paso', dice: 'Cómo va', valor: x.paso, opciones: opciones({ acabe: 'Lo acabé', empece: 'Lo empecé', ...((era?.en === 'voy' || x.paso === 'voy') && { voy: 'Voy en…' }), pila: 'Para después' }), pon: (v) => pon({ paso: v, ...(v === 'voy' && !x.va && { va: era!.va }) }) },
        ...(era ? [] : [escrito('titulo', 'Título', x.titulo, 80), { tipo: 'uno', campo: 'clase', dice: 'Qué es', valor: x.clase, opciones: (Object.keys(CLASES) as IdClase[]).map((y) => ({ valor: y, texto: CLASES[y].uno })), pon: (v: string) => pon({ clase: v }) } satisfies Casilla]),
        ...(x.paso === 'voy' && era ? [{ tipo: 'numero', campo: 'va', dice: era.clase === 'serie' ? 'Capítulo' : 'Página', valor: x.va, unidad: `de ${era.largo}`, sugeridos: [], pon: (v: number) => pon({ va: Math.min(era.largo, v) }) } satisfies Casilla] : []),
        ...(x.paso === 'acabe' ? [dia] : []),
      ];
    }
  }
}

/** Al llegar a una celda, lo que más se parece a lo que se dijo. */
export function enOtraCelda(a: IdModulo, texto: string, c: Contexto, leida: Sale | null): Sale {
  const p = plano(texto);
  const clase = a !== 'salud' || deMoverse(p) ? clasesDe(a, c)[0][0] : con('dormi|me acoste|me dormi').test(p) ? 'noche' : 'senti';
  return nueva(a, clase, texto, c, leida?.fecha ?? c.hoy, leida?.dato);
}

// ---------- Lo que la persona corrigió ----------

/** Lo que cambió frente a lo que se leyó. Con `a` y `clase`, es otra cosa y va en otra parte. */
export interface Cambio {
  a?: IdModulo;
  clase?: Clase;
  fecha?: string;
  pone: Partial<Dato>;
}
/** Lo que se leyó. Si la persona dijo que era otra cosa, cómo empieza esa otra. */
export const base = (leida: Sale | null, k: Pick<Cambio, 'a' | 'clase'>, texto: string, c: Contexto) => (k.a && k.clase ? nueva(k.a, k.clase, texto, c, leida?.fecha ?? c.hoy, leida?.dato) : leida);

/** Cómo quedó, frente a lo que se había leído. */
export function cambioDe(leida: Sale | null, es: Sale, texto: string, c: Contexto): Cambio {
  const otra = !leida || leida.a !== es.a || claseDe(leida.dato) !== claseDe(es.dato);
  const donde = otra ? { a: es.a, clase: claseDe(es.dato) } : {};
  const era = base(leida, donde, texto, c)!;
  const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const claves = [...new Set([...Object.keys(es.dato), ...Object.keys(era.dato)])];
  const pone = Object.fromEntries(claves.filter((k) => !igual(es.dato[k as 'que'], era.dato[k as 'que'])).map((k) => [k, es.dato[k as 'que']]));
  return { ...donde, ...(es.fecha !== era.fecha && { fecha: es.fecha }), pone };
}
/** Lo que se leyó, con lo que la persona corrigió. */
export function conCambio(leida: Sale | null, k: Cambio | undefined, texto: string, c: Contexto): Sale | null {
  if (!k) return leida;
  const era = base(leida, k, texto, c);
  if (!era) return null;
  const { supuse: _s, aprendido: _a, ...resto } = era;
  return { ...resto, fecha: k.fecha ?? era.fecha, dato: { ...era.dato, ...k.pone } as Dato };
}

/** De cada clase, lo que la próxima vez va igual. Lo que no está aquí no se aprende: cambia cada vez. */
const SIEMPRE: Partial<Record<Clase, readonly string[]>> = {
  gasto: ['categoria'], ingreso: ['categoria'], comida: ['platos', 'sinEncontrar'], falta: [], hecho: ['id', 'nombre'], cai: ['id', 'nombre'], cielo: ['clima', 'punto'], diario: [], nota: [], mover: ['cual', 'min'], senti: [], remedio: ['id', 'nombre'],
};
/** Más largo que esto es un cuento: no se vuelve a decir igual. */
const PALABRAS = 8;
/** Lo que enseña haberlo puesto en otra parte. null si no sirve para otra vez. */
export function loQueEnsena(es: Sale, dicho: string): Ensenado | null {
  if (dicho.trim().split(/\s+/).length > PALABRAS) return null;
  const clase = claseDe(es.dato);
  const van = SIEMPRE[clase];
  return van ? { dicho, a: es.a, clase, pone: Object.fromEntries(van.map((k) => [k, es.dato[k as 'que']])) } : null;
}
