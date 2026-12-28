import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hoyISO } from '../src/base/fechas';
import { totales } from '../src/modulos/alimentacion/cuentas';
import { anotarPlato, desanotarPlato, type Servido } from '../src/modulos/alimentacion/cocina/anotar';
import { aMiManera, aReceta, conRenglones, deReceta, loQueSeEcha, minutosDe, nuevoBorrador, pasoVacio, sinPaso, type Borrador } from '../src/modulos/alimentacion/cocina/borrador';
import {
  borrarReceta, cambiarDias, cambiarPersonas, dejarListo, guardarReceta, llenarSemana, loDeHoy, losDias, marcarEnCasa, marcarHecho, platosDe, ponerPlato, quitarPlato, sinCambio,
} from '../src/modulos/alimentacion/cocina/cambios';
import { enLaCocina, quebrado } from '../src/modulos/alimentacion/cocina/cantidades';
import { leerCoccion, loQueQueda, type Coccion } from '../src/modulos/alimentacion/cocina/coccion';
import { anotarEnUno, anotarPedido, conPedido, enTexto, hayEnCasa, loDeUno, leFalta, loQueSePide, parteQueHay } from '../src/modulos/alimentacion/cocina/compras';
import { conCompras, marcarCosas, ultimas } from '../src/modulos/alimentacion/cocina/despensa';
import { COSAS } from '../src/modulos/alimentacion/cocina/cosas';
import { cocinaVacia, leerCocina } from '../src/modulos/alimentacion/cocina/leer';
import { adentro, colorDe, flotan, porEchar } from '../src/modulos/alimentacion/cocina/olla';
import { deMia, kcalDe } from '../src/modulos/alimentacion/cocina/receta';
import { RECETAS, recetario } from '../src/modulos/alimentacion/cocina/recetas';
import { claveDe, entenderRenglon, nombreDe, porVeces } from '../src/modulos/alimentacion/cocina/renglon';
import { ficha } from '../src/modulos/alimentacion/ficha';
import { TOPE, type DatosCocina, type RecetaMia } from '../src/modulos/alimentacion/cocina/tipos';
import { COSA, PLATO } from '../src/modulos/alimentacion/cocina/trazos';
import { juntar } from '../src/modulos/alimentacion/juntar';
import { estaVacio, leerAlimentacion } from '../src/modulos/alimentacion/leer';
import { entender } from '../src/modulos/mercado/entender';

const HOY = '2026-12-26';
const vacia = () => leerCocina(undefined);
const con = (x: Partial<DatosCocina>): DatosCocina => ({ ...vacia(), ...x });
const todas = recetario({ recetas: [] });
const ajiaco = todas.get('ajiaco')!;
const mia: RecetaMia = {
  id: 'm1', nombre: 'Garbanzos de la abuela', personas: 4, sarten: false, kcal: 400,
  lleva: [{ id: 'a', texto: '2 tazas de garbanzos' }, { id: 'b', texto: '1 chorizo' }, { id: 'c', texto: '1 libra de papa' }, { id: 'd', texto: 'sal al gusto' }],
  pasos: [{ texto: 'Sofríe el chorizo.', minutos: 5, echa: ['b'] }, { texto: 'Echa lo demás y tapa.', minutos: 30, echa: ['a', 'c', 'd'] }],
};

describe('las recetas de la app', () => {
  it.each(RECETAS.map((r) => [r.nombre, r] as const))('%s: todo lo que lleva se usa, se echa una sola vez y tiene su dibujo', (_, r) => {
    const usadas = r.pasos.flatMap((p) => [...(p.echa ?? []), ...(p.muestra ?? [])]);
    expect([...new Set(usadas)].sort()).toEqual(r.lleva.map((x) => x.id).sort());
    const echadas = r.pasos.flatMap((p) => p.echa ?? []);
    expect(new Set(echadas).size).toBe(echadas.length);
    for (const p of r.pasos) for (const id of [...(p.saca ?? []), ...(p.vuelve ?? [])]) expect(r.lleva.map((x) => x.id)).toContain(id);
    for (const d of [...r.lleva.map((x) => x.dibujo), ...r.asoma]) expect(COSA, d).toHaveProperty(d);
    expect(PLATO).toHaveProperty(r.dibujo as string);
    // Los minutos de los pasos caben en los de la receta.
    expect(r.pasos.reduce((t, p) => t + (p.minutos ?? 0), 0)).toBeLessThanOrEqual(r.minutos);
    expect(kcalDe(r)).toBeGreaterThan(150);
  });
  it('las cantidades crecen con la gente', () => {
    const papa = (n: number) => ajiaco.lleva.find((x) => x.id === 'papa')!.compra(n)[0].cantidad;
    expect(papa(8)).toBeCloseTo(papa(2) * 4);
    expect(quebrado(1.5)).toBe('1½');
    expect([quebrado(0.25), quebrado(3), quebrado(0)]).toEqual(['¼', '3', '0']);
    // Nunca se dice «0 papas».
    for (const r of RECETAS) for (const x of r.lleva) for (let n = 1; n <= TOPE.personas; n++) expect(x.cuanto(n), `${r.id} ${x.id}`).toMatch(/^([1-9]|½|¼|¾)/);
  });
  it('cada cosa se dice en uno o en varios', () => {
    expect([enLaCocina('papa', 150), enLaCocina('papa', 450)].map((t) => t.replace(/^\S+ /, ''))).toEqual(['papa', 'papas']);
  });
});

describe('la olla', () => {
  it('se va llenando con lo que se echa, y lo que se saca vuelve a entrar', () => {
    expect(porEchar(ajiaco, { paso: 0, echado: ['agua'] })).toEqual(['pechuga', 'cebollal', 'sal']);
    expect(adentro(ajiaco, { paso: 0, echado: ['agua'] })).toEqual(['agua']);
    expect(adentro(ajiaco, { paso: 1, echado: [] })).toEqual(['agua', 'sal']);
    expect(adentro(ajiaco, { paso: 4, echado: [] })).toEqual(['agua', 'sal', 'papa', 'criolla', 'mazorca', 'pechuga', 'guascas']);
  });
  it('está vacía hasta que se le echa algo, y en las propias toma el color de lo que lleva', () => {
    expect(colorDe(ajiaco, { paso: 0, echado: [] })).toBeNull();
    expect(colorDe(ajiaco, { paso: 0, echado: ['agua'] })).toBe('#f3e6b4');
    const suya = deMia(mia);
    expect(colorDe(suya, { paso: 0, echado: [] })).toBeNull();
    expect(colorDe(suya, { paso: 1, echado: ['a'] })).toBe('#8d4436');
    expect(flotan(suya, { paso: 1, echado: ['a', 'c', 'd'] })).toEqual(['chorizo', 'frijol', 'papa', 'papa']);
  });
  it('en todos los pasos de todas las recetas hay con qué dibujarla', () => {
    for (const r of [...RECETAS, deMia(mia), deMia({ ...mia, pasos: [] }), deMia({ ...mia, lleva: [], pasos: [] })]) {
      for (const [paso, p] of r.pasos.entries()) for (const echado of [[], p.echa ?? []]) for (const d of flotan(r, { paso, echado })) expect(d === 'yema' || d in COSA, `${r.id} ${d}`).toBe(true);
    }
  });
});

describe('entender lo que lleva una receta propia', () => {
  it.each([
    ['2 tazas de garbanzos', 2, 'taza', 'Garbanzos'], ['1 chorizo', 1, undefined, 'Chorizo'], ['sal al gusto', 0, undefined, 'Sal'], ['½ libra de papa', 0.5, 'libra', 'Papa'],
    ['1 1/2 tazas de arroz', 1.5, 'taza', 'Arroz'], ['libra y media de arroz', 1.5, 'libra', 'Arroz'], ['500g de carne molida', 500, 'g', 'Carne molida'],
    ['dos cebollas cabezonas picadas', 2, undefined, 'Cebolla cabezona'], ['- 3 tomates', 3, undefined, 'Tomate'], ['una pizca de comino', 1, 'pizca', 'Comino'],
    ['garbanzos', 0, undefined, 'Garbanzos'], ['2 tazas', 0, undefined, '2 tazas'],
  ])('«%s»', (texto, cantidad, medida, nombre) => {
    const d = entenderRenglon(texto);
    expect([d.cantidad, d.medida?.[0], nombreDe(d)]).toEqual([cantidad, medida, nombre]);
  });
  it('se multiplica para más gente, y se dice bien', () => {
    expect([porVeces('2 tazas de garbanzos', 2), porVeces('1 chorizo', 2), porVeces('2 cebollas cabezonas', 0.5), porVeces('sal al gusto', 3), porVeces('250 g de queso', 2)]).toEqual([
      '4 tazas de garbanzos', '2 chorizos', '1 cebolla cabezona', 'sal al gusto', '500 g de queso',
    ]);
    // Si no cambia nada, queda como la persona lo escribió.
    expect(porVeces('Dos  papas grandes', 1)).toBe('Dos papas grandes');
  });
});

describe('escribir una receta', () => {
  const borrador = (texto: string, pasos: string[], x: Partial<Borrador> = {}): Borrador => ({
    ...nuevoBorrador(2), texto, lleva: conRenglones(texto, []), pasos: pasos.map((t) => ({ ...pasoVacio(), texto: t })), ...x,
  });
  const nombres = (b: Borrador, ids: readonly string[]) => ids.map((id) => b.lleva.find((x) => x.id === id)!.texto);

  it('adelanta qué se echa en cada paso y cuántos minutos toma', () => {
    const b = borrador('2 tazas de garbanzos\n1 chorizo\n2 pechugas de pollo\nsal', ['Sofríe el chorizo 5 minutos.', 'Echa el pollo y los garbanzos, media hora.']);
    expect(loQueSeEcha(b).map((l) => nombres(b, l))).toEqual([['1 chorizo'], ['2 tazas de garbanzos', '2 pechugas de pollo']]);
    expect(sinPaso(b).map((x) => x.texto)).toEqual(['sal']);
    const r = aReceta(b);
    expect(r.pasos.map((p) => p.minutos)).toEqual([5, 30]);
    // Lo suelto se echa al comienzo.
    expect(nombres(b, r.pasos[0].echa)).toEqual(['1 chorizo', 'sal']);
  });
  it('«todos los ingredientes» es todo lo que falta', () => {
    const b = borrador('1 chorizo\n1 papa', ['Pon todos los ingredientes en la olla.']);
    expect(loQueSeEcha(b)[0]).toHaveLength(2);
  });
  it('lo que toca la persona manda', () => {
    const b = borrador('1 chorizo\n1 papa', ['Echa el chorizo.', 'Echa la papa.']);
    const [chorizo, papa] = b.lleva.map((x) => x.id);
    b.pasos[1] = { ...b.pasos[1], echa: [papa, chorizo], minutos: '12' };
    expect(loQueSeEcha(b)).toEqual([[], [papa, chorizo]]);
    expect(aReceta(b).pasos[1].minutos).toBe(12);
  });
  it('un paso sin escribir no se guarda, y lo suyo no se pierde', () => {
    const b = borrador('1 chorizo', ['Pon la olla.', '']);
    b.pasos[1] = { ...b.pasos[1], echa: [b.lleva[0].id] };
    expect(aReceta(b).pasos).toEqual([{ texto: 'Pon la olla.', minutos: 0, echa: [b.lleva[0].id] }]);
  });
  it('corregir una palabra no saca la cosa de su paso', () => {
    const antes = conRenglones('1 chorizo\n1 papa', []);
    expect(conRenglones('2 chorizos\n1 papa', antes).map((x) => x.id)).toEqual(antes.map((x) => x.id));
    expect(conRenglones('1 papa', antes)[0].id).toBe(antes[1].id);
  });
  it('los minutos', () => {
    expect(['cocina 20 minutos', '10 a 15 min', 'media hora', 'hora y media', 'dos horas', '1 hora', 'hasta que dore'].map(minutosDe)).toEqual([20, 10, 30, 90, 120, 60, 0]);
  });
  it('una receta propia guardada y vuelta a abrir queda igual', () => {
    expect(aReceta(deReceta(mia))).toEqual(mia);
    expect(leerCocina(JSON.parse(JSON.stringify(con({ recetas: [mia] })))).recetas).toEqual([mia]);
  });
  it.each(RECETAS.map((r) => [r.nombre, r] as const))('%s a mi manera se entiende, y se guarda sin perder nada', (_, r) => {
    const suya = aReceta(aMiManera(r, 2));
    expect(suya.lleva).toHaveLength(r.lleva.length);
    expect(suya.pasos.flatMap((p) => p.echa).sort()).toEqual(r.lleva.map((x) => x.id).sort());
    expect(leerCocina({ recetas: [suya] }).recetas).toEqual([suya]);
    for (const [i, p] of r.pasos.entries()) expect(suya.pasos[i].echa).toEqual(expect.arrayContaining([...(p.echa ?? [])]));
    // Cada renglón se reconoce como la misma cosa: si no, no se podría pedir junto con lo de las demás.
    const reconocidas = deMia(suya).lleva.flatMap((x) => x.compra(2)).map((x) => x.clave).sort();
    expect(reconocidas).toEqual(r.lleva.flatMap((x) => x.compra(2)).map((x) => x.clave).sort());
    expect(Math.abs(kcalDe(deMia(suya))! - kcalDe(r)!)).toBeLessThan(1);
  });
});

describe('el menú', () => {
  const [A, B] = losDias(HOY);
  it('se llena con platos distintos, sin desayunos y sin tocar lo que ya había', () => {
    const c = llenarSemana(con({ menu: { [B]: [{ receta: 'mojarra', personas: 4, hecho: '', pedido: {} }] }, personas: 3 }), HOY, todas.values(), 'x');
    const ids = losDias(HOY).map((d) => platosDe(c, d)[0].receta);
    expect(new Set(ids).size).toBe(7);
    expect(ids[1]).toBe('mojarra');
    expect(platosDe(c, B)[0].personas).toBe(4);
    expect(platosDe(c, A)[0].personas).toBe(3);
    for (const id of ids) expect(todas.get(id)!.comida).not.toBe('desayuno');
    expect(llenarSemana(con({}), HOY, todas.values(), 'x')).toEqual(llenarSemana(con({}), HOY, todas.values(), 'x'));
  });
  it('prefiere lo que hace más que no se come', () => {
    const viejas = RECETAS.filter((r) => r.comida !== 'desayuno').slice(0, 2).map((r) => r.id);
    const menu = { '2026-12-24': viejas.map((receta) => ({ receta, personas: 2, hecho: 'cocinado' as const, pedido: {} })) };
    for (const semilla of 'abcdefghij') {
      const c = llenarSemana(con({ menu }), HOY, todas.values(), semilla);
      expect(viejas).not.toContain(platosDe(c, A)[0].receta);
    }
  });
  it('empieza por lo que se puede hacer con lo que hay en la casa, sin repetir lo de hace poco', () => {
    const conAlgo = marcarEnCasa(marcarEnCasa(marcarEnCasa(con({}), 'tilapia', HOY), 'harina', HOY), 'aceite', HOY);
    const llenar = (c: DatosCocina, semilla: string) => llenarSemana(c, HOY, todas.values(), semilla, (r) => parteQueHay(c, r, HOY));
    for (const semilla of 'abcdef') expect(platosDe(llenar(conAlgo, semilla), A)[0].receta).toBe('mojarra');
    const ayer = { ...conAlgo, menu: { '2026-12-24': [{ receta: 'mojarra', personas: 2, hecho: 'cocinado' as const, pedido: {} }] } };
    for (const semilla of 'abcdef') expect(platosDe(llenar(ayer, semilla), A)[0].receta).not.toBe('mojarra');
  });
  it('se ponen, se quitan y se cambian de día; lo de hace más de un mes se olvida', () => {
    let c = con({ menu: { '2026-11-01': [{ receta: 'ajiaco', personas: 2, hecho: '', pedido: {} }] } });
    c = ponerPlato(ponerPlato(c, HOY, A, 'ajiaco', 2), HOY, A, 'mojarra', 99);
    expect(c.menu).toEqual({ [A]: [{ receta: 'ajiaco', personas: 2, hecho: '', pedido: {} }, { receta: 'mojarra', personas: TOPE.personas, hecho: '', pedido: {} }] });
    expect(Object.keys(cambiarDias(c, HOY, A, B).menu)).toEqual([B]);
    expect(platosDe(cambiarPersonas(c, A, 'ajiaco', 5), A).map((p) => p.personas)).toEqual([5, 10]);
    expect(cambiarPersonas(c, B, 'ajiaco', 5)).toBe(c);
    c = quitarPlato(quitarPlato(c, HOY, A, 0), HOY, A, 0);
    expect(c.menu).toEqual({});
  });
  it('deshacer devuelve solo eso', () => {
    const antes = ponerPlato(con({}), HOY, A, 'ajiaco', 2);
    const despues = quitarPlato(antes, HOY, A, 0);
    const luego = ponerPlato(despues, HOY, B, 'mojarra', 2);
    expect(Object.keys(sinCambio(luego, antes, despues).menu).sort()).toEqual([A, B]);
  });
  it('lo que se dejó listo la noche antes era para ese día: si el plato se cambia, hay que volverlo a dejar', () => {
    const c = dejarListo(ponerPlato(ponerPlato(con({}), HOY, B, 'frijoles', 2), HOY, B, 'mojarra', 2), B, 'frijoles');
    expect(platosDe(c, B).map((p) => p.listo)).toEqual([true, undefined]);
    expect(leerCocina(JSON.parse(JSON.stringify(c)))).toEqual(c);
    expect(platosDe(cambiarDias(c, HOY, A, B), A).map((p) => 'listo' in p)).toEqual([false, false]);
  });
  it('lo primero de hoy que falta por cocinar', () => {
    const c = ponerPlato(ponerPlato(ponerPlato(con({}), HOY, A, 'ya-no-está', 2), HOY, A, 'ajiaco', 2), HOY, A, 'mojarra', 3);
    expect(loDeHoy(c, HOY, todas)?.receta).toBe('ajiaco');
    expect(loDeHoy(marcarHecho(c, A, 'ajiaco', 'cocinado'), HOY, todas)?.receta).toBe('mojarra');
    expect([loDeHoy(c, B, todas), loDeHoy(con({}), HOY, todas)]).toEqual([undefined, undefined]);
  });
  it('borrar una receta propia la quita del menú que viene', () => {
    let c = guardarReceta(con({ menu: { '2026-12-20': [{ receta: 'm1', personas: 2, hecho: 'cocinado', pedido: {} }] } }), mia);
    c = ponerPlato(ponerPlato(c, HOY, A, 'm1', 2), HOY, A, 'ajiaco', 2);
    const sin = borrarReceta(c, HOY, 'm1');
    expect([sin.recetas, sin.menu[A].map((p) => p.receta), Object.keys(sin.menu)]).toEqual([[], ['ajiaco'], ['2026-12-20', A]]);
    expect(sinCambio(sin, c, sin)).toEqual(c);
  });
});

describe('lo que falta comprar', () => {
  const [A, B] = losDias(HOY);
  const menu = ponerPlato(ponerPlato(con({}), HOY, A, 'ajiaco', 4), HOY, B, 'sancocho', 4);
  const recetas = recetario({ recetas: [mia] });
  const papa = (c: DatosCocina) => loQueSePide(c, HOY, recetas).find((x) => x.clave === 'papa')!;

  it('suma lo de todos los platos', () => {
    const solo = (id: string) => todas.get(id)!.lleva.find((x) => x.id === 'papa')!.compra(4)[0].cantidad;
    expect(papa(menu)).toMatchObject({ como: 'falta', para: ['el ajiaco', 'el sancocho'] });
    expect(papa(menu).pide.cantidad).toBeCloseTo(solo('ajiaco') + solo('sancocho'));
    expect(loQueSePide(menu, HOY, recetas).map((x) => x.clave)).not.toContain('agua');
  });
  it('lo que hay en la casa no falta; lo fresco se acaba en una semana', () => {
    const c = marcarEnCasa(marcarEnCasa(menu, 'papa', HOY), 'sal', '2026-01-01');
    expect([papa(c).como, loQueSePide(c, HOY, recetas).find((x) => x.clave === 'sal')!.como]).toEqual(['casa', 'casa']);
    expect(hayEnCasa(c, { clave: 'papa', pasillo: 'verduras' }, '2027-01-02')).toBe(false);
    expect(marcarEnCasa(c, 'papa', null).casa).toEqual({ sal: '2026-01-01' });
    expect(leFalta(c, ajiaco, HOY).map((x) => x.clave)).not.toContain('papa');
  });
  it('lo que ya se pidió no se pide otra vez; si llega más gente, solo lo que falta', () => {
    const claves = loQueSePide(menu, HOY, recetas).map((x) => x.clave);
    const c = anotarPedido(menu, HOY, recetas, claves);
    expect(loQueSePide(c, HOY, recetas).every((x) => x.como === 'pedido')).toBe(true);
    const mas = papa(cambiarPersonas(c, A, 'ajiaco', 8));
    expect(mas).toMatchObject({ como: 'falta', para: ['el ajiaco'] });
    expect(mas.pide.cantidad).toBeCloseTo(ajiaco.lleva.find((x) => x.id === 'papa')!.compra(4)[0].cantidad);
    // Cambiarlo de día no hace pedirlo otra vez, y lo que ya se cocinó no se compra.
    expect(loQueSePide(cambiarDias(c, HOY, A, losDias(HOY)[4]), HOY, recetas).every((x) => x.como === 'pedido')).toBe(true);
    expect(papa(marcarHecho(menu, A, 'ajiaco', 'cocinado')).para).toEqual(['el sancocho']);
  });
  it('de una sola receta: lo que se pide queda en su plato, y el menú no lo repite', () => {
    const uno = loDeUno(menu, HOY, ajiaco, { personas: 2, pedido: {} });
    const claves = uno.map((x) => x.clave);
    const c = anotarEnUno(ponerPlato(vacia(), HOY, A, 'ajiaco', 2), HOY, '', ajiaco, 2, claves);
    expect(loQueSePide(c, HOY, recetas).every((x) => x.como === 'pedido')).toBe(true);
    // Para más gente, solo la diferencia.
    const mas = loDeUno(c, HOY, ajiaco, { personas: 4, pedido: c.menu[A][0].pedido }).find((x) => x.clave === 'papa')!;
    expect([mas.como, mas.pide.cantidad]).toEqual(['falta', uno.find((x) => x.clave === 'papa')!.pide.cantidad]);
  });
  it('si no está en el menú, el menú no cambia; y al ponerla en un día se lleva lo pedido', () => {
    const c = vacia();
    const claves = loDeUno(c, HOY, ajiaco, { personas: 2, pedido: {} }).map((x) => x.clave);
    expect(anotarEnUno(c, HOY, '', ajiaco, 2, claves)).toBe(c);
    const pedido = conPedido({ personas: 2, pedido: {} }, ajiaco, claves);
    expect(loDeUno(c, HOY, ajiaco, { personas: 2, pedido }).every((x) => x.como === 'pedido')).toBe(true);
    expect(loQueSePide(ponerPlato(c, HOY, A, 'ajiaco', 2, pedido), HOY, recetas).every((x) => x.como === 'pedido')).toBe(true);
  });
  it('Mercado entiende toda la lista, con sus pasillos', () => {
    let c = con({ recetas: [mia] });
    for (const [i, id] of ['m1', ...todas.keys()].entries()) c = ponerPlato(c, HOY, losDias(HOY)[i % 7], id, 3);
    const lista = loQueSePide(c, HOY, recetas);
    const suyas = entender(enTexto(lista));
    expect(suyas.map((x) => [x.nombre.toLowerCase(), x.pasillo])).toEqual(lista.map((x) => [x.nombre.toLowerCase(), x.pasillo]));
    expect(suyas.find((x) => x.nombre === 'Papa')).toMatchObject({ unidad: 'lb' });
  });
  it('de una receta propia se pide lo que se vende, y lo demás sin decir cuánto', () => {
    const l = loQueSePide(ponerPlato(con({ recetas: [mia] }), HOY, A, 'm1', 8), HOY, recetas);
    expect(l.map((x) => [x.nombre, x.cuanto])).toEqual([['Papa', '2 libras'], ['Chorizo', '2 unidades'], ['Garbanzos', ''], ['Sal', expect.any(String)]]);
  });
});

describe('lo que se compró en Mercado', () => {
  const recetas = recetario({ recetas: [mia] });
  const x = (nombre: string, fecha = HOY, compra = 'c1') => ({ nombre, fecha, compra });
  const como = (c: DatosCocina, clave: string) => loQueSePide(c, HOY, recetas).find((y) => y.clave === clave)?.como;
  const pedido = () => {
    const c = ponerPlato(vacia(), HOY, HOY, 'ajiaco', 2);
    return anotarPedido(c, HOY, recetas, loQueSePide(c, HOY, recetas).map((y) => y.clave));
  };
  it.each(Object.entries(COSAS).filter(([, y]) => y.pasillo))('%s: lo que se manda a Mercado se reconoce al comprarlo', (clave, { nombre }) => {
    const pide = { clave, nombre, cantidad: 700 };
    expect(entender(enTexto([{ clave, nombre, pasillo: 'otros', como: 'falta', cuanto: '', para: [], pide }]), []).map((y) => claveDe(y.nombre))).toEqual([clave]);
  });
  it('también si se escribió de otra forma; lo que es otra cosa, no', () => {
    expect(['Papas', 'Leche deslactosada', 'Aceite de girasol', 'Huevos AA', 'Cebolla junca', 'Garbanzos'].map(claveDe)).toEqual(['papa', 'leche', 'aceite', 'huevo', 'cebollal', claveDe('garbanzo')]);
    for (const n of ['Leche condensada', 'Leche de coco', 'Sal de frutas', 'Harina de maíz', 'Pasta de dientes', 'Jabón']) expect(COSAS, n).not.toHaveProperty(claveDe(n));
    expect(loDeUno(vacia(), HOY, deMia(mia), { personas: 4, pedido: {} }).map((y) => y.clave)).toContain(claveDe('Garbanzos'));
  });
  it('queda en la casa sin guardarlo aparte; lo fresco una semana, y lo demás un mes', () => {
    const c = pedido();
    expect([como(c, 'papa'), como(conCompras(c, ultimas([x('Papa')]), HOY), 'papa')]).toEqual(['pedido', 'casa']);
    expect(conCompras(c, ultimas([]), HOY)).toEqual(c);
    const arroz = [...recetas.values()].find((r) => ['arroz', 'zanahoria'].every((id) => r.lleva.some((y) => y.id === id)))!;
    const con2 = (nombre: string, fecha: string) => como(conCompras(ponerPlato(vacia(), HOY, HOY, arroz.id, 2), ultimas([x(nombre, fecha)]), HOY), claveDe(nombre));
    expect([con2('Zanahoria', '2026-12-20'), con2('Zanahoria', '2026-12-19'), con2('Arroz', '2026-12-01'), con2('Arroz', '2026-11-20')]).toEqual(['casa', 'falta', 'casa', 'falta']);
  });
  it('si ya se acabó, se vuelve a pedir; y la próxima compra cuenta otra vez, aunque sea el mismo día', () => {
    const una = ultimas([x('Papa')]);
    const sin = marcarCosas(pedido(), ['papa'], false, una, HOY);
    expect([como(conCompras(sin, una, HOY), 'papa'), como(conCompras(sin, una, HOY), 'cebollal')]).toEqual(['falta', 'pedido']);
    expect(como(conCompras(sin, ultimas([x('Papa'), x('Papa', HOY, 'c2')]), HOY), 'papa')).toBe('casa');
    expect(leerCocina(JSON.parse(JSON.stringify(sin)))).toEqual(sin);
    expect(sinCambio(sin, pedido(), sin)).toEqual(pedido());
    // Lo que no se ha comprado sigue pedido, aunque se marque y se desmarque.
    const nada = marcarCosas(marcarCosas(pedido(), ['papa'], true, ultimas([]), HOY), ['papa'], false, ultimas([]), HOY);
    expect(como(nada, 'papa')).toBe('pedido');
  });
});

describe('anotar lo que se sirvió', () => {
  beforeEach(() => void vi.useFakeTimers({ now: new Date(`${HOY}T18:00:00Z`) }));
  afterEach(() => void vi.useRealTimers());
  const datos = () => ({ ...leerAlimentacion(undefined).datos, cocina: ponerPlato(con({ recetas: [mia] }), hoyISO(), hoyISO(), 'ajiaco', 2) });
  const servido = (x: Partial<Servido> = {}): Servido => ({ receta: ajiaco, platos: 1.5, comida: 'almuerzo', dia: hoyISO(), ...x });

  it('queda en el diario como cualquier alimento, y el menú lo sabe', () => {
    const d = anotarPlato(datos(), servido(), 'r1');
    expect(d.registros).toMatchObject([{ id: 'r1', fecha: HOY, comida: 'almuerzo', nombre: 'Ajiaco con pollo', porcion: 'plato', cantidad: 1.5, gramos: 750 }]);
    expect(d.registros[0].kcal).toBeCloseTo(kcalDe(ajiaco, 1.5)!);
    expect(d.cocina.menu[HOY][0].hecho).toBe('anotado');
    expect(d.propios.map((a) => a.id)).toEqual(['receta-ajiaco']);
    // Lo que se guarda se puede volver a leer sin perder nada.
    expect(leerAlimentacion(JSON.parse(JSON.stringify(d))).datos).toEqual(d);
  });
  it('si la persona corrigió ese alimento, vale lo suyo', () => {
    const d = anotarPlato(datos(), servido(), 'r1');
    const suyo = { ...d, propios: [{ ...d.propios[0], kcal: 100 }] };
    expect(anotarPlato(suyo, servido({ platos: 1 }), 'r2').registros.at(-1)!.kcal).toBe(500);
  });
  it('deshacer lo quita, y lo que se hizo después se queda', () => {
    const antes = datos();
    const d = anotarPlato(antes, servido(), 'r1');
    expect(desanotarPlato(d, servido(), 'r1', antes)).toEqual(antes);
    const luego = desanotarPlato(anotarPlato(d, servido({ dia: '' }), 'r2'), servido(), 'r1', antes);
    expect([luego.registros.map((r) => r.id), luego.propios.length, luego.cocina.menu[HOY][0].hecho]).toEqual([['r2'], 1, '']);
  });
  it('una propia sin calorías se anota sin sumar', () => {
    const d = anotarPlato(datos(), servido({ receta: deMia({ ...mia, kcal: null }), dia: '' }), 'r1');
    expect(d.registros).toMatchObject([{ nombre: mia.nombre, kcal: 0 }]);
  });
});

describe('lo guardado', () => {
  it('sin nada, arranca vacía; y los datos de antes de Cocina se leen igual', () => {
    for (const x of [undefined, null, 5, 'x', [], {}]) expect(cocinaVacia(leerCocina(x))).toBe(true);
    const { datos } = leerAlimentacion({ version: 1, agua: { [HOY]: 500 } });
    expect(datos).toMatchObject({ version: 2, agua: { [HOY]: 500 }, cocina: { menu: {}, recetas: [], casa: {}, personas: 2 } });
    expect(estaVacio({ ...leerAlimentacion(undefined).datos, cocina: marcarEnCasa(vacia(), 'sal', HOY) })).toBe(false);
  });
  it('lo dañado se deja por fuera, y de las recetas se dice cuántas', () => {
    const { datos, descartados } = leerAlimentacion({
      cocina: {
        menu: { [HOY]: [{ receta: 'ajiaco', personas: 400, hecho: 'quién sabe', pedido: { papa: 'mucha', sal: 3 } }, { personas: 2 }, null], ayer: [{ receta: 'ajiaco' }], '2026-12-27': 'nada' },
        recetas: [mia, { ...mia, nombre: 'Otra con el mismo id', pasos: [{ texto: 'x', echa: ['a', 'a', 'no está'], minutos: -4 }, { texto: ' ' }] }, { nombre: '' }, 7],
        casa: { sal: HOY, papa: 'ayer' }, personas: 'muchas',
      },
    });
    const { menu, recetas, casa, personas } = datos.cocina;
    expect(menu).toEqual({ [HOY]: [{ receta: 'ajiaco', personas: 10, hecho: '', pedido: { sal: 3 } }] });
    expect(recetas[0]).toEqual(mia);
    expect(recetas[1].id).not.toBe('m1');
    expect(recetas[1].pasos).toEqual([{ texto: 'x', echa: ['a'], minutos: 0 }]);
    expect([casa, personas, descartados.recetas]).toEqual([{ sal: HOY }, 2, 2]);
  });
  it('juntar con una copia no pierde el menú ni las recetas de aquí', () => {
    const de = (cocina: DatosCocina) => ({ ...leerAlimentacion(undefined).datos, cocina });
    const aqui = de(ponerPlato(con({ recetas: [mia], personas: 4 }), HOY, HOY, 'ajiaco', 4));
    const archivo = de(ponerPlato(ponerPlato(con({ recetas: [{ ...mia, nombre: 'Cambiada' }, { ...mia, id: 'm2' }] }), HOY, HOY, 'mojarra', 2), HOY, '2026-12-27', 'sancocho', 2));
    const j = juntar(aqui, archivo);
    expect(j.nuevos).toMatchObject({ recetas: 1, menu: 1 });
    expect(j.distintos).toBe(2);
    expect(j.datos.cocina.recetas.map((r) => [r.id, r.nombre])).toEqual([['m1', mia.nombre], ['m2', mia.nombre]]);
    expect([j.datos.cocina.menu[HOY][0].receta, j.datos.cocina.menu['2026-12-27'][0].receta, j.datos.cocina.personas]).toEqual(['ajiaco', 'sancocho', 4]);
    expect(totales(j.datos)).toMatchObject({ recetas: 2, menu: 2 });
  });
});

describe('traer un archivo y dejar solo lo suyo', () => {
  const de = (cocina: DatosCocina) => ({ ...leerAlimentacion(undefined).datos, cocina });
  const [llena, otra, sin] = [de(con({ recetas: [mia] })), de(ponerPlato(con({}), HOY, HOY, 'mojarra', 2)), de(vacia())];
  it('si no trae nada de Cocina, como los de Avocado, la de aquí se queda, y lo dice', () => {
    expect(ficha.reemplazar!(llena, sin).cocina).toEqual(llena.cocina);
    expect(ficha.seQueda!(llena, sin)).toMatch(/^Lo de Cocina se queda/);
  });
  it('si la trae, queda la del archivo', () => {
    expect(ficha.reemplazar!(llena, otra).cocina).toEqual(otra.cocina);
    expect([ficha.seQueda!(llena, otra), ficha.seQueda!(sin, sin)]).toEqual(['', '']);
  });
});

describe('lo que ve Almanaque', () => {
  const [ayer, manana, pasado] = ['2026-12-25', '2026-12-27', '2026-12-28'];
  const p = (receta: string, x = {}) => ({ receta, personas: 3, hecho: '' as const, pedido: {}, ...x });
  const de = (menu: DatosCocina['menu']) => ({ ...leerAlimentacion(undefined).datos, cocina: con({ menu, recetas: [mia] }) });
  const tareas = (menu: DatosCocina['menu']) => ficha.comparte!.tareas!(de(menu), HOY).map((t) => [t.fecha, t.nombre, t.dato]);
  const hechos = (menu: DatosCocina['menu']) => ficha.comparte!.hechos!(de(menu), HOY).map((t) => [t.fecha, t.nombre]);
  it('cada plato en su día, y la noche antes lo que hay que dejar listo', () => {
    const menu = { [HOY]: [p('ajiaco'), p('m1')], [manana]: [p('frijoles')], [pasado]: [p('ya-no-está')] };
    expect(tareas(menu)).toEqual([
      [HOY, 'Cocinar ajiaco con pollo', 'para 3'], [HOY, 'Cocinar «Garbanzos de la abuela»', 'para 3'],
      [manana, 'Cocinar fríjoles guisados', 'para 3'], [HOY, 'Dejar los fríjoles en agua', 'en la noche'],
    ]);
    expect(ficha.comparte!.tareas!(de(menu), HOY).every((t) => t.en === 'cocina' && t.soloEseDia)).toBe(true);
    expect(hechos(menu)).toEqual([]);
  });
  it('lo que no se cocinó en su día no queda atrasado, y lo que sí, queda hecho', () => {
    const menu = { [ayer]: [p('ajiaco'), p('mojarra', { hecho: 'anotado' })], [HOY]: [p('frijoles')], [manana]: [p('frijoles', { listo: true }), p('sancocho', { hecho: 'cocinado' })] };
    expect(tareas(menu)).toEqual([[HOY, 'Cocinar fríjoles guisados', 'para 3'], [manana, 'Cocinar fríjoles guisados', 'para 3']]);
    expect(hechos(menu)).toEqual([[ayer, 'Cocinar mojarra frita'], [HOY, 'Dejar los fríjoles en agua']]);
  });
  it('dos veces lo mismo el mismo día no repite el id', () => {
    const ids = ficha.comparte!.tareas!(de({ [manana]: [p('frijoles'), p('frijoles')] }), HOY).map((t) => t.id);
    expect(new Set(ids).size).toBe(4);
  });
});

describe('el reloj de la cocina', () => {
  const c: Coccion = { receta: 'ajiaco', personas: 2, dia: HOY, paso: 2, echado: ['papa'], termina: 0, quedan: null, avisado: 0, tocado: 1000 };
  it('cuenta, se detiene y sigue', () => {
    expect(loQueQueda(c, 30, 0)).toBe(1_800_000);
    expect(loQueQueda({ ...c, termina: 60_000 }, 30, 45_000)).toBe(15_000);
    expect(loQueQueda({ ...c, termina: 60_000 }, 30, 99_000)).toBe(0);
    expect(loQueQueda({ ...c, quedan: 5000 }, 30, 0)).toBe(5000);
  });
  it('si la app se cierra, sigue donde iba; pasado medio día ya no', () => {
    expect(leerCoccion(JSON.stringify(c), 2000)).toEqual(c);
    expect(leerCoccion(JSON.stringify(c), 13 * 3_600_000)).toBeNull();
    for (const x of [null, '', '{', '5', '{"tocado":1}', '{}']) expect(leerCoccion(x, 2000)).toBeNull();
    expect(leerCoccion('{"receta":"ajiaco","tocado":1500,"paso":-3,"personas":0,"dia":"ayer","echado":"x"}', 2000)).toEqual({ receta: 'ajiaco', personas: 1, dia: '', paso: 0, echado: [], termina: 0, quedan: null, avisado: 0, tocado: 1500 });
  });
});

it('cada cosa que se compra tiene cómo decirse en la tienda', () => {
  for (const [id, x] of Object.entries(COSAS)) if (x.pasillo) expect(x.tienda, id).toBeDefined();
});
