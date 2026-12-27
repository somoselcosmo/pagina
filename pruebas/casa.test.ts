import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ajustes, ponerModulo } from '../src/base/ajustes';
import { leerCajon } from '../src/base/almacen';
import { DatosMasNuevos } from '../src/base/cajon';
import { sumarDias } from '../src/base/fechas';
import { paraLlamar } from '../src/base/formato';
import { ponerContacto, ponerGarantia, ponerTarea, ponerVez, quitarContacto, quitarTarea, quitarVez } from '../src/modulos/casa/cambios';
import { guardarVez } from '../src/modulos/casa/conFinanzas';
import { alDia, caraDe, cuandoSePueda, enLaCasa, enLaPuerta, faltan, laQueSigue, masMeses, mesesCompletos, nombreDe, paraWhatsapp, polvoDe, porTurno, SE_NOTA, sugeridos, tocaEl, trabajosDe } from '../src/modulos/casa/cuentas';
import { casa } from '../src/modulos/casa/datos';
import { sinCambio } from '../src/modulos/casa/deshacer';
import { ficha } from '../src/modulos/casa/ficha';
import { juntar } from '../src/modulos/casa/juntar';
import { estaVacio, leerCasa } from '../src/modulos/casa/leer';
import { haceMas, nuevaDe, tareaDe, type Nueva } from '../src/modulos/casa/nueva';
import { OFICIOS, SURTIDO } from '../src/modulos/casa/surtido';
import { cadaCuanto, cuando, cuantoQueda, enFrase, esVerbo, laUltima, minuscula, opcionesDeCada } from '../src/modulos/casa/textos';
import { COSA_IDS, LARGO, OFICIO_IDS, type Contacto, type DatosCasa, type Tarea, type Vez } from '../src/modulos/casa/tipos';
import { finanzas } from '../src/modulos/finanzas/datos';
import { ejemploCasa } from './ejemplo.mjs';

const HOY = '2026-12-25'; // viernes
const vez = (id: string, fecha: string, x: Partial<Vez> = {}): Vez => ({ id, fecha, quien: '', costo: 0, ...x });
const tarea = (id: string, cada: number, veces: (string | Vez)[] = [], x: Partial<Tarea> = {}): Tarea => ({
  id, cosa: 'tanque', nombre: 'Lavar el tanque', cada, desde: HOY, veces: veces.map((v) => (typeof v === 'string' ? vez(`${id}-${v}`, v) : v)), ...x,
});
const alvaro: Contacto = { id: 'al', oficio: 'plomero', nombre: 'Don Álvaro', telefono: '300 000 0001' };
const datos = (tareas: Tarea[] = [], x: Partial<DatosCasa> = {}): DatosCasa => ({ version: 1, tareas, contactos: [], garantias: [], ...x });
/** Una tarea a la que le faltan esos días, si le toca cada tantos meses de treinta. */
const faltando = (dias: number, cada = 6) => tarea('t', cada, [masMeses(sumarDias(HOY, dias), -cada)]);

describe('cuándo le toca a cada cosa', () => {
  it.each([
    ['2026-06-17', 6, '2026-12-17'],
    ['2026-08-31', 6, '2027-02-28'],
    ['2027-08-31', 6, '2028-02-29'],
    ['2026-03-31', 1, '2026-04-30'],
    ['2028-02-29', 12, '2029-02-28'],
    ['2026-12-25', 60, '2031-12-25'],
    ['2026-03-31', -1, '2026-02-28'],
  ])('%s y %i meses son %s', (fecha, meses, da) => expect(masMeses(fecha, meses)).toBe(da));

  it('se cuenta desde la última vez o, si no se sabe, desde que se agregó', () => {
    expect(tocaEl(tarea('a', 6, ['2025-01-10', '2026-06-17']))).toBe('2026-12-17');
    expect(faltan(tarea('a', 6, ['2026-06-17']), HOY)).toBe(-8);
    expect(tocaEl(tarea('a', 6))).toBe('2027-06-25');
    // Sin saber cuándo fue, es para cuando se pueda. Al llegar el día ya toca, como todo.
    expect([cuandoSePueda(tarea('a', 6), HOY), cuandoSePueda(tarea('a', 6, [], { desde: '2026-06-25' }), HOY), cuandoSePueda(faltando(9), HOY)]).toEqual([true, false, false]);
  });

  it('primero lo que ya toca; después, lo que no se sabe cuándo fue, y lo demás por su fecha', () => {
    const l = [tarea('lejos', 12, ['2026-11-01']), tarea('no-se', 6), tarea('manana', 3, ['2026-09-26']), tarea('tarde', 6, ['2026-06-17'])];
    expect(porTurno(l, HOY).map((t) => t.id)).toEqual(['tarde', 'no-se', 'manana', 'lejos']);
  });

  it('desde Inicio se ofrece lo que toca esta semana', () => {
    expect([-30, 0, 7].map((d) => laQueSigue([faltando(d)], HOY)?.id)).toEqual(['t', 't', 't']);
    expect(laQueSigue([faltando(8)], HOY)).toBeUndefined();
    expect(laQueSigue([], HOY)).toBeUndefined();
    expect(laQueSigue([faltando(8), tarea('no-se', 6)], HOY)?.id).toBe('no-se');
  });
});

describe('el polvo', () => {
  it('recién hecha está limpia, y se va empolvando hasta su día', () => {
    expect(polvoDe(faltando(180), HOY)).toBe(0);
    expect(polvoDe(faltando(90), HOY)).toBe(0);
    const va = [80, 60, 40, 20, 5, 0, -10, -400].map((d) => polvoDe(faltando(d), HOY));
    expect(va.every((p, i) => !i || p >= va[i - 1])).toBe(true);
    expect(va[0]).toBeGreaterThan(0);
    expect(Math.max(...va)).toBe(0.94);
  });

  it('lo que toca más seguido se empieza a empolvar más tarde: recién hecha, siempre se ve limpia', () => {
    for (const cada of [1, 2, 3, 6, 12, 60, 120]) expect(polvoDe(tarea('t', cada, [HOY]), HOY), `cada ${cada}`).toBeLessThan(SE_NOTA);
  });

  it('lo que no se sabe cuándo fue se ve a medio empolvar, no como lo que ya tocaba', () => {
    expect(polvoDe(tarea('a', 6), HOY)).toBeGreaterThan(SE_NOTA);
    expect(polvoDe(tarea('a', 6), HOY)).toBeLessThan(0.5);
    expect(enLaCasa([tarea('a', 6)], HOY)).toEqual([{ id: 'tanque', polvo: polvoDe(tarea('a', 6), HOY), tarde: false }]);
  });

  it('si a una cosa le tocan varias, se ve como la que más lo necesita', () => {
    const [limpia, tarde] = [tarea('a', 6, [HOY]), tarea('b', 6, ['2026-06-17'])];
    for (const l of [[limpia, tarde], [tarde, limpia]]) expect(enLaCasa(l, HOY)).toEqual([{ id: 'tanque', polvo: polvoDe(tarde, HOY), tarde: true }]);
  });

  it('la casita dice cómo va todo', () => {
    const [bien, mal] = [faltando(120), faltando(-3)];
    expect([[], [bien], [bien, mal], [mal]].map((l) => [alDia(l, HOY), caraDe(l, HOY)])).toEqual([[0, 'bien'], [1, 'feliz'], [0.5, 'estornudo'], [0, 'estornudo']]);
  });
});

describe('cómo se dice', () => {
  it.each([
    [-8, 'Tocaba hace 8 días'], [-1, 'Tocaba hace 1 día'], [0, 'Es hoy'], [1, 'Mañana'], [2, 'En 2 días'], [31, 'En 31 días'], [80, 'En marzo'], [340, 'En noviembre'], [370, 'En diciembre de 2027'], [-60, 'Tocaba en octubre'], [-400, 'Tocaba en noviembre de 2025'],
  ])('si faltan %i días, «%s»', (d, dice) => expect(cuando(faltando(d), HOY)).toBe(dice));

  it('cada cuánto y cuándo fue', () => {
    expect([1, 2, 6, 12, 18, 24, 60].map(cadaCuanto)).toEqual(['cada mes', 'cada 2 meses', 'cada 6 meses', 'cada año', 'cada año y medio', 'cada 2 años', 'cada 5 años']);
    expect(opcionesDeCada(6)).toHaveLength(13);
    expect(opcionesDeCada(5).slice(3, 6).map((o) => o.texto)).toEqual(['Cada 4 meses', 'Cada 5 meses', 'Cada 6 meses']);
    expect(cuando(tarea('a', 6), HOY)).toBe('Cuando puedas');
    expect([HOY, '2026-12-24', '2026-06-17', '2025-03-02', '2027-06-25'].map((f) => enFrase(f, HOY))).toEqual(['hoy', 'ayer', 'el 17 de junio', 'el 2 de marzo de 2025', 'el 25 de junio de 2027']);
    const ultima = (fecha: string, x: Partial<Vez> = {}) => laUltima(tarea('a', 6, [vez('v', fecha, x)]), HOY);
    expect([ultima('2026-06-17'), ultima('2026-09-25', { aprox: true }), ultima(HOY, { aprox: true }), laUltima(tarea('a', 6), HOY)]).toEqual(['el 17 de junio', 'más o menos en septiembre', 'este mes', '']);
  });

  it('un nombre sigue una frase sin dañar las siglas', () => {
    expect(['Lavar el tanque', 'SOAT del carro', 'Óxido de la reja', ''].map(minuscula)).toEqual(['lavar el tanque', 'SOAT del carro', 'óxido de la reja', '']);
    expect(['Lavar el tanque', 'Limpiarla', 'Fumigar', 'Barrer', 'Revisión del gas', 'Mantenimiento', 'Vacunas de Mota'].map(esVerbo)).toEqual([true, true, true, true, false, false, false]);
  });

  it('cuánto le queda a una garantía', () => {
    const queda = (hasta: string) => cuantoQueda({ id: 'g', nombre: 'x', compra: '', hasta, nota: '' }, HOY);
    expect(['2026-12-24', HOY, '2026-12-26', '2027-03-14', '2027-04-20', '2027-12-24', '2027-12-25', '2028-08-03', '2029-12-25'].map(queda)).toEqual([
      'Ya se venció', 'Se vence hoy', 'Queda 1 día', 'Quedan 79 días', 'Quedan 3 meses', 'Quedan 11 meses', 'Queda 1 año', 'Queda 1 año y medio', 'Quedan 3 años',
    ]);
    expect(mesesCompletos('2026-08-31', '2027-02-28')).toBe(6);
  });
});

describe('los teléfonos', () => {
  it.each([
    ['300 000 0001', '3000000001', '573000000001'],
    ['+57 300 000 0001', '+573000000001', '573000000001'],
    [' +1 (202) 555-0100', '+12025550100', '12025550100'],
    ['57 300 000 0001', '573000000001', '573000000001'],
    ['(601) 000 0005', '6010000005', ''],
    ['123', '123', ''],
    ['', '', ''],
  ])('«%s» se marca %s, y en WhatsApp es «%s»', (t, llamar, chat) => expect([paraLlamar(t), paraWhatsapp(t)]).toEqual([llamar, chat]));

  const otro = (id: string, oficio: Contacto['oficio']): Contacto => ({ id, oficio, nombre: id, telefono: '' });
  it('se ofrece primero quien ya lo hizo, después los del oficio, y nadie que no tenga que ver', () => {
    const contactos = [otro('vet', 'veterinaria'), otro('plo-1', 'plomero'), otro('plo-2', 'plomero'), otro('aseo', 'aseo'), otro('antes', 'otro')];
    const t = tarea('t', 6, [vez('1', '2025-01-01', { quien: 'antes' }), vez('2', '2025-07-01', { quien: 'aseo' }), vez('3', '2026-01-01', { quien: 'yo' })]);
    expect(sugeridos(datos([t], { contactos }), t).map((c) => c.id)).toEqual(['aseo', 'antes', 'plo-1']);
    expect(sugeridos(datos([], { contactos }), tarea('t', 6)).map((c) => c.id)).toEqual(['plo-1', 'plo-2']);
  });

  it('al quitar a alguien se sigue sabiendo que fue quien vino', () => {
    const t = tarea('t', 6, [vez('1', '2026-01-01', { quien: 'al', costo: 80_000 }), vez('2', '2026-06-17', { quien: 'yo' })]);
    const d = datos([t], { contactos: [alvaro] });
    expect(trabajosDe(d, 'al').map((x) => x.vez.costo)).toEqual([80_000]);
    const sin = quitarContacto(d, 'al');
    expect(sin.contactos).toEqual([]);
    expect(sin.tareas[0].veces.map((v) => nombreDe(sin, v))).toEqual(['Don Álvaro', 'Yo']);
    expect(sinCambio(sin, d, sin)).toEqual(d);
    expect(quitarContacto(d, 'nadie')).toBe(d);
  });
});

describe('agregar', () => {
  const nueva = (x: Partial<Nueva>): Nueva => ({ ...nuevaDe('tanque', false), ...x });
  it('trae lo que se le suele hacer; lo que no se sabe no se inventa', () => {
    expect(nuevaDe('tanque', false)).toEqual({ cosa: 'tanque', nombre: 'Lavar el tanque', cada: 6, cuando: 'no-se', fecha: '', abierta: false });
    // Una segunda cosa para el mismo tanque, y la caja de herramientas: las escribe la persona.
    expect([nuevaDe('tanque', true), nuevaDe('otros', false)].map((n) => [n.nombre, n.abierta])).toEqual([['', true], ['', true]]);
    expect(tareaDe(nueva({}), HOY)).toMatchObject({ cosa: 'tanque', nombre: 'Lavar el tanque', cada: 6, desde: HOY, veces: [] });
  });

  it('cuándo fue la última vez, más o menos', () => {
    const veces = (x: Partial<Nueva>) => tareaDe(nueva(x), HOY).veces.map(({ fecha, aprox }) => [fecha, aprox]);
    expect(veces({ cuando: 'este-mes' })).toEqual([[HOY, true]]);
    expect(veces({ cuando: 'tres-meses' })).toEqual([['2026-09-25', true]]);
    expect(veces({ cuando: 'mas' })).toEqual([['2026-06-25', true]]);
    expect(veces({ cuando: 'mas', fecha: '2026-02-14' })).toEqual([['2026-02-14', undefined]]);
    // Lo que se escogió con «Hace más» no se queda si al final fue este mes.
    expect(veces({ cuando: 'este-mes', fecha: '2026-02-14' })).toEqual([[HOY, true]]);
    expect(haceMas({ cada: 60 }, HOY)).toBe('2021-12-25');
  });

  it('todo lo dibujado tiene qué hacerle, cada cuánto y quién lo hace', () => {
    expect(Object.keys(SURTIDO).sort()).toEqual([...COSA_IDS].sort());
    expect(Object.keys(OFICIOS).sort()).toEqual([...OFICIO_IDS].sort());
    for (const [id, { nombre, tarea: t, cada, oficios }] of Object.entries(SURTIDO)) {
      expect([!!nombre, t.length <= LARGO.nombre, oficios.length > 0, !!t || id === 'otros'], id).toEqual([true, true, true, true]);
      expect(opcionesDeCada(cada), id).toHaveLength(13);
    }
  });
});

describe('cambiar y deshacer', () => {
  it('las veces quedan en orden, y corregir una no agrega otra', () => {
    let d = datos([tarea('t', 6, ['2026-06-17'])]);
    d = ponerVez(d, 't', vez('n', '2026-12-25'));
    d = ponerVez(d, 't', vez('v', '2025-12-20'));
    expect(d.tareas[0].veces.map((v) => v.fecha)).toEqual(['2025-12-20', '2026-06-17', '2026-12-25']);
    d = ponerVez(d, 't', vez('n', '2026-03-01', { costo: 5000 }));
    expect(d.tareas[0].veces.map((v) => [v.fecha, v.costo])).toEqual([['2025-12-20', 0], ['2026-03-01', 5000], ['2026-06-17', 0]]);
    expect(quitarVez(d, 't', 'n').tareas[0].veces).toHaveLength(2);
  });

  it('deshacer devuelve solo eso: lo que se anotó entretanto se queda', () => {
    const antes = datos([tarea('a', 6), tarea('b', 6)], { contactos: [alvaro] });
    const despues = quitarTarea(antes, 'a');
    const ahora = ponerVez(ponerContacto(despues, { ...alvaro, id: 'otro', nombre: '  Doña   Rosa ' }), 'b', vez('v', HOY));
    const d = sinCambio(ahora, antes, despues);
    expect(d.tareas.map((t) => [t.id, t.veces.length])).toEqual([['a', 0], ['b', 1]]);
    expect(d.contactos.map((c) => c.nombre)).toEqual(['Don Álvaro', 'Doña Rosa']);
  });

  it('guarda los nombres sin espacios de más', () => {
    const d = ponerGarantia(ponerTarea(datos(), tarea('t', 6, [], { nombre: ' Lavar  el tanque ' })), { id: 'g', nombre: ' Licuadora ', compra: HOY, hasta: '2027-12-25', nota: ' en el  cajón ' });
    expect([d.tareas[0].nombre, d.garantias[0].nombre, d.garantias[0].nota]).toEqual(['Lavar el tanque', 'Licuadora', 'en el cajón']);
  });

  it('las garantías que se vencen primero van de primeras, y las vencidas, al final', () => {
    const g = (id: string, hasta: string) => ({ id, nombre: id, compra: '', hasta, nota: '' });
    expect(enLaPuerta([g('vieja', '2026-01-01'), g('lejos', '2028-01-01'), g('hoy', HOY), g('ayer', '2026-12-24')], HOY).map((x) => x.id)).toEqual(['hoy', 'lejos', 'vieja', 'ayer']);
  });
});

describe('leer, traer una copia y borrar', () => {
  const lleno = ejemploCasa(HOY) as DatosCasa;

  it('lo bueno vuelve igual', () => {
    expect(leerCasa(JSON.parse(JSON.stringify(lleno)))).toEqual({ datos: lleno, descartados: { tareas: 0, veces: 0, contactos: 0, garantias: 0 } });
    expect(lleno.tareas.map((t) => faltan(t, HOY)).slice(0, 4)).toEqual([-8, 1, 16, 35]);
  });

  it('lo dañado no lo tumba: se descarta lo que no sirve y se arregla lo demás', () => {
    const { datos: d, descartados } = leerCasa({
      tareas: [
        { nombre: 'Lavar', cada: 6, cosa: 'nave', desde: 'ayer', veces: [{ fecha: '2026-02-01', quien: 'nadie', costo: -5 }, { fecha: '2026-02-31' }, { fecha: '2025-02-01', quien: 'yo', era: 'x' }] },
        { nombre: '', cada: 6 }, { nombre: 'Sin cada' }, { nombre: 'Eterna', cada: 9999, desde: HOY }, { nombre: 'Sin fechas', cada: 3 }, 7,
      ],
      contactos: [{ nombre: 'Rosa', oficio: 'astronauta', telefono: 300 }, { telefono: '1' }],
      garantias: [{ nombre: 'Radio', hasta: '2027-01-01', compra: 'x' }, { nombre: 'Sin fecha' }],
    });
    expect(descartados).toEqual({ tareas: 5, veces: 1, contactos: 1, garantias: 1 });
    expect(d.tareas).toMatchObject([{ nombre: 'Lavar', cosa: 'otros', cada: 6, desde: '2025-02-01', veces: [{ fecha: '2025-02-01', quien: 'yo' }, { fecha: '2026-02-01', quien: '', costo: 0 }] }]);
    expect(d.contactos).toMatchObject([{ nombre: 'Rosa', oficio: 'otro' }]);
    expect(d.garantias).toMatchObject([{ nombre: 'Radio', compra: '', hasta: '2027-01-01', nota: '' }]);
    for (const x of [null, 7, 'hola', [], { tareas: 'x', contactos: 3 }]) expect(estaVacio(leerCasa(x).datos)).toBe(true);
  });

  it('lo que guardó una versión más nueva no se toca', () => expect(() => leerCasa({ version: 2 })).toThrow(DatosMasNuevos));

  it('juntar agrega lo que falta, deja lo de aquí y no duplica nada', () => {
    expect(juntar(lleno, lleno)).toEqual({ datos: lleno, nuevos: { tareas: 0, veces: 0, contactos: 0, garantias: 0 }, distintos: 0 });
    const j = juntar(datos(), lleno);
    // Las veces que vienen con una cosa nueva no se cuentan aparte.
    expect([j.datos, j.nuevos, j.distintos]).toEqual([lleno, { tareas: 11, veces: 0, contactos: 6, garantias: 2 }, 0]);
    // La misma cosa con otra vez en el archivo: se queda con las dos.
    const [t, ...resto] = lleno.tareas;
    const conOtra = { ...lleno, tareas: [{ ...t, veces: [...t.veces, vez('nueva', HOY)] }, ...resto] };
    const k = juntar(lleno, conOtra);
    expect([k.nuevos, k.datos.tareas[0].veces.at(-1)!.id]).toEqual([{ tareas: 0, veces: 1, contactos: 0, garantias: 0 }, 'nueva']);
  });

  it('su ficha dice qué hay y qué se borra', () => {
    expect(ficha.enUnaLinea(lleno)).toBe('11 cosas de la casa, 22 veces anotadas, 6 teléfonos y 2 garantías');
    expect(ficha.cuanto(datos([tarea('t', 6)]))).toBe('1 cosa de la casa');
    expect(ficha.filas(lleno, HOY).map(([, n]) => n)).toEqual(['11', '22', '6', '2']);
    expect(ficha.alBorrar(datos(), '').hay).toEqual([]);
    expect([ficha.vacio(datos()), ficha.vacio(lleno), ficha.vacio(datos([], { contactos: [alvaro] }))]).toEqual([true, false, false]);
  });
});

describe('guardar una vez, con su gasto', () => {
  beforeEach(async () => {
    vi.stubGlobal('localStorage', { setItem: () => {} });
    await Promise.all([casa.cargar(), finanzas.cargar(), ajustes.cargar()]);
    for (const id of ['finanzas', 'casa'] as const) await ajustes.cambiar((a) => ponerModulo(a, id));
    await casa.cambiar(() => datos([tarea('t', 6, ['2026-06-17'])], { contactos: [alvaro] }));
  });
  afterEach(async () => {
    vi.unstubAllGlobals();
    await finanzas.cambiar((d) => ({ ...d, movimientos: [] }));
  });
  const hoy = vez('hoy', HOY, { quien: 'al', costo: 80_000 });
  const laTarea = () => casa.valor().tareas[0];

  it('queda en los dos, y se deshace en los dos sin tocar lo de después', async () => {
    const deshacer = await guardarVez(laTarea(), hoy, 'Vivienda', '');
    const { gasto } = laTarea().veces.at(-1)!;
    expect(finanzas.valor().movimientos).toMatchObject([{ id: gasto, tipo: 'gasto', monto: 80_000, categoria: 'Vivienda', fecha: HOY, nota: 'Lavar el tanque' }]);
    expect(tocaEl(laTarea())).toBe('2027-06-25');
    expect((await leerCajon('casa'))!.valor).toEqual(casa.valor());
    await casa.cambiar((d) => ponerContacto(d, { ...alvaro, id: 'otro' }));
    await deshacer();
    expect(finanzas.valor().movimientos).toEqual([]);
    expect([laTarea().veces.length, casa.valor().contactos.length]).toEqual([1, 2]);
  });

  it('sin anotarlo allá, o si no costó, Finanzas no se entera', async () => {
    await guardarVez(laTarea(), hoy, 'Vivienda', null);
    await guardarVez(laTarea(), vez('gratis', HOY), 'Vivienda', '');
    expect(laTarea().veces.map((v) => [v.costo, v.gasto])).toEqual([[0, undefined], [80_000, undefined], [0, undefined]]);
    expect(finanzas.valor().movimientos).toEqual([]);
  });

  it('si no se puede anotar el gasto, tampoco queda aquí', async () => {
    const antes = casa.valor();
    await ajustes.cambiar((a) => ({ ...a, modulos: ['casa'] }));
    await expect(guardarVez(laTarea(), hoy, 'Vivienda', '')).rejects.toThrow();
    expect(casa.valor()).toEqual(antes);
  });
});
