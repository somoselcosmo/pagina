/* Mensajería: que cada frase quede donde va, que todo se guarde de una sola vez y que Deshacer lo devuelva. */
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { ajustes, leerAjustes } from '../src/base/ajustes';
import { cambiarCajones } from '../src/base/almacen';
import { cambiarVarios } from '../src/base/cajon';
import { armarCopia, borrarDatos, datosDeAqui, devolver, leerArchivo, traer } from '../src/base/copia';
import { anotar } from '../src/mensajeria/anotar';
import { claveDe, clasesDe, faltaDe } from '../src/mensajeria/aprender';
import { ejemplosDe } from '../src/mensajeria/ejemplos';
import { comoQueda, entregar } from '../src/mensajeria/entregar';
import { enBlanco, leerMensajeria, mensajeria } from '../src/mensajeria/guardado';
import { juntar, repartir } from '../src/mensajeria/repartir';
import type { Contexto, Encargo, Ensenado } from '../src/mensajeria/tipos';
import { A_LA_VISTA, modulo, MODULOS, type IdModulo } from '../src/modulos/catalogo';
import { deReloj } from '../src/modulos/dormir';
import { ALIMENTOS } from '../src/modulos/alimentacion/avocado/datos/alimentos';
import { deLaMensajeria } from './ejemplo.mjs';
import * as FRASES from './mensajeria-frases.mjs';

const hoy = '2026-12-27';
const datos = deLaMensajeria(hoy, ALIMENTOS);
const c = { hoy, ahora: '19:30', aprendido: new Map(), modulos: Object.keys(datos), ...datos } as unknown as Contexto;

/** La misma persona, sin algunos módulos o con cosas que ya enseñó. */
const con = ({ sin = [], sabe = [] }: { sin?: string[]; sabe?: Ensenado[] } = {}): Contexto => ({
  ...c,
  ...Object.fromEntries(sin.map((k) => [k, modulo(k as IdModulo).cajon.leer(undefined)])),
  modulos: c.modulos.filter((a) => !sin.includes(a)),
  aprendido: new Map(sabe.map((x) => [claveDe(x.dicho), x])),
});

/** Lo que importa de cada encargo, en corto. Con *, es de un módulo que no tiene. */
function corto(e: Encargo): string {
  const x = e.dato;
  const que = () => {
    switch (x.que) {
      case 'deuda': return `deuda ${x.tipo} ${x.monto}`;
      case 'gasto': case 'ingreso': case 'abono': case 'ahorro': case 'retiro': return `${x.que} ${x.monto}`;
      case 'agua': return `agua ${x.vasos}`;
      case 'comida': return `comida${x.platos.length ? '' : ' ?'}`;
      case 'peso': return `peso ${x.kg}`;
      case 'mover': return `mover ${x.cual} ${x.min}`;
      case 'medida': return `medida ${x.cual} ${x.valor}`;
      case 'noche': return `noche ${deReloj(x.dormi)}-${deReloj(x.desperto)}`;
      case 'cita': case 'nota': return `fecha ${e.fecha}${x.hora ? ` ${x.hora}` : ''}`;
      case 'cielo': return `animo ${x.clima}`;
      case 'hecho': return e.a === 'casa' ? 'casa' : `hecho ${e.a}`;
      case 'falta': return `mercado ${x.cosas.length}`;
      case 'llevo': return `llevo ${x.ids.length}`;
      case 'libro': return `libro ${x.paso}`;
      default: return x.que;
    }
  };
  return que() + (e.fecha !== hoy && x.que !== 'nota' && x.que !== 'cita' ? ` @${e.fecha.slice(5)}` : '') + (e.sinAgregar ? ' *' : '');
}
const queda = (frase: string, cx: Contexto) => {
  const r = repartir(frase, cx);
  return [...r.encargos.map(corto), ...juntar(frase.normalize('NFC'), r).map(() => 'suelto')].toSorted();
};

type Frase = [string, string[], Parameters<typeof con>[0]?];
describe.each(Object.entries(FRASES as unknown as Record<string, Frase[]>))('frases, %s', (_, l) => {
  it.each(l)('«%s»', (frase, debe, otra) => expect(queda(frase, con(otra))).toEqual(debe.toSorted()));
});

/** Lo que se puede anotar de todas esas frases, con lo que la app tiene guardado de verdad. */
const leidos = Object.fromEntries(MODULOS.map((m) => [m.id, m.cajon.leer(structuredClone((datos as Record<string, unknown>)[m.id]))]));
const deVerdad = { ...c, ...leidos } as Contexto;
const listos = (frase: string) => repartir(frase, deVerdad).encargos.filter((e) => !faltaDe(e.dato));

describe('cada cosa queda como si se hubiera anotado en su módulo', () => {
  it('sin Salud, el hábito de dormir que se marca a mano cuenta las horas que pide', () => {
    const suyo = { ...leidos.habitos as object, habitos: [{ ...(leidos.habitos as unknown as Contexto['habitos']).habitos[0], id: 'dor', nombre: 'Dormir 7 horas', solo: '', hechos: {}, vistos: {} }] };
    const cx = { ...con({ sin: ['salud'] }), habitos: suyo } as unknown as Contexto;
    const marca = (frase: string) => repartir(frase, cx).encargos.some((e) => e.a === 'habitos' && e.dato.que === 'hecho');
    expect([marca('anoche dormí 5 horas'), marca('anoche dormí 8 horas')]).toEqual([false, true]);
  });
  it('lo que se anota se vuelve a leer igual: nada se descarta', () => {
    const vistas = new Set<string>();
    for (const [frase] of (Object.values(FRASES) as unknown as Frase[][]).flat())
      for (const e of listos(frase)) {
        vistas.add(`${e.a} ${e.dato.que}`);
        const nuevo = entregar(e, deVerdad)[e.a];
        expect(nuevo, frase).toBeDefined();
        const { corto, titulo, detalle } = comoQueda(e, deVerdad);
        expect(`${corto}|${titulo}|${detalle}`, frase).not.toMatch(/undefined|null|NaN/);
        const releido = modulo(e.a).cajon.leer(structuredClone(nuevo)) as object;
        expect(JSON.parse(JSON.stringify(releido)), frase).toEqual(JSON.parse(JSON.stringify(nuevo)));
      }
    expect(vistas.size).toBeGreaterThan(20);
  });
  it('de cada módulo hay ejemplos que se entienden, y algo que escoger', () => {
    for (const { id } of A_LA_VISTA) {
      expect(ejemplosDe(id, c).length, id).toBeGreaterThan(0);
      expect(clasesDe(id, con({ sin: MODULOS.map((m) => m.id) })).length, id).toBeGreaterThan(0);
    }
  });
});

const sabeAlgo: Ensenado = { dicho: 'Fui donde el Mono', a: 'salud', clase: 'mover', pone: { cual: 'gimnasio', min: 60 } };
const NADA = { ajustes: undefined, antes: undefined, mensajeria: undefined, ...Object.fromEntries(MODULOS.map((m) => [m.id, undefined])) };
describe('guardar', () => {
  beforeEach(async () => {
    await cambiarVarios(Object.keys(NADA), () => ({ ...NADA, ...structuredClone(datos), ajustes: { ...leerAjustes(null), modulos: Object.keys(datos), desde: '2026-01-01T12:00:00.000Z' } }));
  });

  it('todo de una vez, y Deshacer deja cada módulo como estaba', async () => {
    const eran = datosDeAqui();
    for (const frase of [
      'Me gasté 25 mil en el almuerzo, caminé media hora y estoy cansado', 'Me tomé dos vasos de agua, almorcé arroz con pollo y hoy peso 71 y medio', 'Lavé el tanque, se acabó el jabón y el jueves a las 3 tengo odontólogo',
      'Me terminé Cien años de soledad, tendí la cama y hoy caí con el cigarrillo', 'Mañana tengo que llamar al banco, le presté 50 mil a Juan y ahorré 100 mil',
    ]) {
      const van = repartir(frase, c).encargos;
      const deshacer = await anotar(van, c, [], (d) => ({ ...d, veces: d.veces + 1 }));
      const cambiaron = MODULOS.filter((m) => JSON.stringify(m.cajon.valor()) !== JSON.stringify(eran[m.id])).map((m) => m.id);
      expect(cambiaron.toSorted(), frase).toEqual([...new Set(van.map((e) => e.a))].toSorted());
      await deshacer();
      const quedan = datosDeAqui();
      // El permiso de lo de salud sí se queda.
      expect({ ...quedan, alimentacion: { ...quedan.alimentacion, permiso: '', permisoPeso: '' } }, frase).toEqual({ ...eran, alimentacion: { ...eran.alimentacion, permiso: '', permisoPeso: '' } });
      expect(mensajeria.valor().veces).toBe(0);
    }
  });

  it('si uno no se puede, no se guarda ninguno', async () => {
    const eran = datosDeAqui();
    await cambiarCajones(['mercado'], () => ({ mercado: { version: 99 } }));
    const van = repartir('Me gasté 25 mil en el almuerzo y se acabó el jabón', c).encargos;
    expect(van.map((e) => e.a)).toEqual(['finanzas', 'mercado']);
    await expect(anotar(van, c, [], (d) => d)).rejects.toThrow(/más nueva/);
    await modulo('finanzas').cajon.cargar();
    expect(modulo('finanzas').cajon.valor()).toEqual(eran.finanzas);
  });

  it('Deshacer devuelve lo escrito, a menos que ya se esté escribiendo otra cosa', async () => {
    const suyo = { ...enBlanco(), texto: 'Lavé el tanque', dia: hoy };
    for (const [sigue, queda] of [['', 'Lavé el tanque'], ['Otra cosa', 'Otra cosa']]) {
      await mensajeria.cambiar((d) => ({ ...d, borrador: suyo }));
      const deshacer = await anotar(repartir(suyo.texto, c).encargos, c, [], (d) => ({ ...d, borrador: enBlanco() }));
      expect(mensajeria.valor().borrador.texto).toBe('');
      if (sigue) await mensajeria.cambiar((d) => ({ ...d, borrador: { ...suyo, texto: sigue } }));
      await deshacer();
      expect(mensajeria.valor().borrador.texto).toBe(queda);
    }
  });

  it('lo aprendido va en la copia, vuelve de ella y se va con los datos de su módulo', async () => {
    const aprendido = () => mensajeria.valor().aprendido.map((x) => x.dicho);
    const poner = (...l: Ensenado[]) => mensajeria.cambiar((d) => ({ ...d, aprendido: l }));
    const copia = (l: readonly Ensenado[]) => JSON.stringify(armarCopia(ajustes.valor(), datosDeAqui(), '2026-12-27T12:00:00.000Z', l));
    const otra: Ensenado = { ...sabeAlgo, dicho: 'Me sacaron la piedra', a: 'animo', clase: 'senti', pone: {} };
    await poner(otra);
    await traer(leerArchivo(copia([sabeAlgo])), 'juntar');
    expect(aprendido()).toEqual([sabeAlgo.dicho, otra.dicho]);
    await devolver();
    expect(aprendido()).toEqual([otra.dicho]);
    await traer(leerArchivo(copia([sabeAlgo])), 'reemplazar');
    expect(aprendido()).toEqual([sabeAlgo.dicho]);
    // Una copia de antes no dice nada de esto: lo de aquí se queda.
    await traer(leerArchivo(copia([])), 'reemplazar');
    expect(aprendido()).toEqual([sabeAlgo.dicho]);
    await poner(sabeAlgo, otra);
    await borrarDatos('salud');
    expect(aprendido()).toEqual([otra.dicho]);
  });
});

describe('lo guardado', () => {
  it('lo dañado se deja por fuera', () => {
    const d = leerMensajeria({ version: 1, veces: 'x', aprendido: [sabeAlgo, null, { dicho: 'a', a: 'otro', clase: 'mover' }, { dicho: 3 }], borrador: { texto: 'Hola', fuera: ['a', 4], agregar: ['salud', 'nada'], con: __VERSION_APP__ } });
    expect(d).toEqual({ version: 1, veces: 0, aprendido: [sabeAlgo], borrador: { ...enBlanco(), texto: 'Hola', fuera: ['a'], agregar: ['salud'] } });
    expect(() => leerMensajeria({ version: 2 })).toThrow(/más nueva/);
  });
  it('lo corregido en otra versión de la app no se usa: solo queda el texto', () => {
    const b = { ...enBlanco(), texto: 'Tomé agua', cambios: { x: { pone: {} } }, separar: true };
    expect(leerMensajeria({ borrador: { ...b, con: '0.1.0' } }).borrador).toEqual({ ...enBlanco(), texto: 'Tomé agua' });
    expect(leerMensajeria({ borrador: b }).borrador).toEqual(b);
  });
});
