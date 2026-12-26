import { describe, expect, it } from 'vitest';
import { DatosMasNuevos } from '../src/base/cajon';
import { sumarDias } from '../src/base/fechas';
import { yaHecho } from '../src/modulos/almanaque/textos';
import { dejar, devolver, empezar, mover, ponerCosa, prestar, quitarCosa, terminar, volvio } from '../src/modulos/estanteria/cambios';
import { CLASES } from '../src/modulos/estanteria/clases';
import { comparte } from '../src/modulos/estanteria/comparte';
import { cabeEn, enLugar, escoger, gente, laDeAhora, plazoDe, porDevolver, RATOS, sale, seAcaba, sePuedePrestar, terminadas } from '../src/modulos/estanteria/cuentas';
import { sinCambio } from '../src/modulos/estanteria/deshacer';
import { juntar } from '../src/modulos/estanteria/juntar';
import { estaVacio, leerEstanteria } from '../src/modulos/estanteria/leer';
import { anchoDe, deATres, enRepisas, lomoDe } from '../src/modulos/estanteria/medidas';
import { acomodar, RENGLON } from '../src/modulos/estanteria/medirLetra';
import { cosaDe, enBlanco, escritaDe, largoDe, otraTapa, type Escrita } from '../src/modulos/estanteria/nueva';
import { enPartes, filasTotales, loQueHay } from '../src/modulos/estanteria/paraTraer';
import { comoFue, comoSeLee, cuandoFue, deQuienEs, dondeVa, enFrase, haceCuanto, loQueDice, recordatorio, tiempoDe, vasEn } from '../src/modulos/estanteria/textos';
import { CLASE_IDS, MOTIVO_IDS, TELA_IDS, type Cosa, type DatosEstanteria, type Final } from '../src/modulos/estanteria/tipos';
import { ejemploEstanteria } from './ejemplo.mjs';

const HOY = '2026-12-26';
const fin = (id: string, fecha: string, x: Partial<Final> = {}): Final => ({ id, fecha, parecio: '', dejo: '', ...x });
const cosa = (id: string, x: Partial<Cosa> = {}): Cosa => ({
  id, clase: 'libro', titulo: `Libro ${id}`, de: '', largo: 300, tapa: { tela: 'azul', letra: 'recta', motivo: 'sol' }, en: 'pila', va: 0, desde: '', desdeVa: 0, movida: '', reco: '', finales: [], ...x,
});
/** Empezado hace esos días, y va en esa página. */
const voy = (id: string, va: number, dias: number, x: Partial<Cosa> = {}) => cosa(id, { en: 'voy', va, desde: sumarDias(HOY, -dias), movida: HOY, ...x });
const lista = (id: string, fecha: string, x: Partial<Cosa> = {}) => cosa(id, { en: 'repisa', va: x.largo ?? 300, finales: [fin(`f-${id}`, fecha)], ...x });
const datos = (...cosas: Cosa[]): DatosEstanteria => ({ version: 1, cosas });
const lleno = leerEstanteria(ejemploEstanteria(HOY)).datos;
const deLleno = (titulo: string) => lleno.cosas.find((x) => x.titulo === titulo)!;

describe('a este paso', () => {
  it.each([
    [100, 10, 0, '2027-01-15'], // diez al día, faltan doscientas
    [299, 299, 0, '2026-12-27'],
    [150, 3, 0, '2026-12-29'],
    [100, 2, 0, null], // con dos días no se sabe
    [0, 10, 0, null],
    [300, 10, 0, null],
    [50, 10, 50, null], // no se ha movido desde que se agregó
    [100, 10, 50, '2027-02-04'], // se agregó cuando ya iba en la 50: el paso es de cinco al día
    [1, 300, 0, null], // a ese paso, dentro de muchos años: no se dice
  ])('en la %i después de %i días, si empezó en la %i: %s', (va, dias, desdeVa, da) => expect(seAcaba(voy('a', va, dias, { desdeVa }), HOY)).toBe(da));

  it('mientras se corre la cinta se dice con lo que va marcando', () => expect(seAcaba(voy('a', 100, 10), HOY, 200)).toBe('2026-12-31'));

  it('va en la última a la que se le movió la cinta', () => {
    expect(laDeAhora([voy('a', 1, 9, { movida: '2026-12-20' }), voy('b', 1, 9, { movida: '2026-12-24' }), cosa('c')])?.id).toBe('b');
    expect(laDeAhora([cosa('c')])).toBeUndefined();
  });
});

describe('lo prestado', () => {
  const ajeno = (dias: number, x: Partial<Cosa> = {}) => voy('a', 40, 6, { largo: 352, ajeno: { de: 'la biblioteca', para: sumarDias(HOY, dias) }, ...x });
  it('si a este paso no alcanza, dice cuánto hay que leer al día', () => {
    expect(plazoDe(ajeno(13), HOY)).toEqual({ dias: 13, alDia: 24 });
    expect(plazoDe(ajeno(60), HOY)).toEqual({ dias: 60, alDia: 0 });
    expect(plazoDe(ajeno(-2), HOY)).toEqual({ dias: -2, alDia: 0 });
    expect(plazoDe(ajeno(0), HOY)).toEqual({ dias: 0, alDia: 0 });
    // Recién empezado no se sabe si alcanza; y si no se ha movido, no alcanza.
    expect(plazoDe(ajeno(13, { desde: HOY }), HOY)!.alDia).toBe(0);
    expect(plazoDe(ajeno(13, { va: 0 }), HOY)!.alDia).toBe(28);
    // El de la pila no lleva paso.
    expect(plazoDe(cosa('p', { ajeno: { de: 'Laura', para: sumarDias(HOY, 3) } }), HOY)).toEqual({ dias: 3, alDia: 0 });
    expect([plazoDe(cosa('p', { ajeno: { de: 'Laura', para: '' } }), HOY), plazoDe(cosa('p'), HOY)]).toEqual([null, null]);
  });

  it('se dice en una frase', () => {
    expect(deQuienEs(ajeno(13), HOY)).toEqual({ dice: 'Es de la biblioteca y se devuelve el 8 de enero. Para alcanzar, son 24 páginas al día.', ojo: true });
    expect(deQuienEs(ajeno(1, { va: 340 }), HOY)).toEqual({ dice: 'Es de la biblioteca y se devuelve mañana.', ojo: true });
    expect(deQuienEs(ajeno(-3), HOY)).toEqual({ dice: 'Es de la biblioteca, y se devolvía el 23 de diciembre.', ojo: true });
    expect(deQuienEs(cosa('p', { ajeno: { de: 'Laura', para: '' } }), HOY)).toEqual({ dice: 'Es de Laura.', ojo: false });
    expect(deQuienEs(cosa('p'), HOY)).toBeNull();
  });

  it('primero lo más urgente', () => {
    const l = [ajeno(13), { ...ajeno(2), id: 'b' }, { ...ajeno(-1), id: 'c' }, { ...ajeno(20), id: 'd' }];
    expect(porDevolver(l, HOY, 14).map((x) => x.id)).toEqual(['c', 'b', 'a']);
  });

  it('se presta lo que está en su repisa y es de uno', () => {
    expect([lista('a', HOY), cosa('b'), lista('c', HOY, { clase: 'serie' }), lista('d', HOY, { ajeno: { de: 'Laura', para: '' } }), lista('e', HOY, { devuelto: { de: 'Laura', fecha: HOY } }), lista('f', HOY, { prestado: { a: 'Camila', desde: HOY } })].map(sePuedePrestar)).toEqual([true, false, false, false, false, false]);
  });

  it('se acuerda de la gente, sin repetirla', () => {
    expect(gente(lleno.cosas)).toEqual(['Camila', 'Laura', 'Don Álvaro', 'mi papá']);
    expect(gente([cosa('a', { reco: 'Ánderson' }), cosa('b', { reco: 'anderson' })])).toEqual(['Ánderson']);
    expect(recordatorio(deLleno('Un verdor terrible'))).toBe('Hola, Camila. ¿Cómo vas con «Un verdor terrible»?');
  });
});

describe('lo que se dice', () => {
  const serie = (va: number, x: Partial<Cosa> = {}) => voy('s', va, 9, { clase: 'serie', largo: 26, temporadas: [10, 8, 8], ...x });
  it('dónde va la cinta', () => {
    expect([1, 10, 11, 18, 19, 26].map((v) => dondeVa(serie(v)).corto)).toEqual(['T1, cap. 1', 'T1, cap. 10', 'T2, cap. 1', 'T2, cap. 8', 'T3, cap. 1', 'T3, cap. 8']);
    expect(dondeVa(serie(14))).toEqual({ corto: 'T2, cap. 4', largo: 'Temporada 2, capítulo 4', de: 'de 8. Son 3 temporadas' });
    expect(dondeVa(serie(3, { largo: 10, temporadas: [10] }))).toEqual({ corto: 'cap. 3', largo: 'Capítulo 3', de: 'de 10' });
    expect(dondeVa(serie(0)).corto).toBe('sin ver');
    expect(dondeVa(voy('l', 212, 9))).toEqual({ corto: 'pág. 212', largo: 'Página 212', de: 'de 300' });
    expect(dondeVa(voy('l', 0, 9, { aprox: true }))).toEqual({ corto: 'sin abrir', largo: 'Sin abrir', de: 'de unas 300' });
    expect(dondeVa(voy('p', 40, 9, { clase: 'pelicula', largo: 124, aprox: true }))).toEqual({ corto: 'min 40', largo: '40 minutos', de: 'de unos 124' });
    expect(dondeVa(voy('j', 1, 9, { clase: 'juego', largo: 60 }))).toEqual({ corto: 'hora 1', largo: '1 hora', de: 'de 60' });
    expect(CLASE_IDS.map((clase) => dondeVa(voy('x', 0, 1, { clase })).corto)).toEqual(['sin abrir', 'sin ver', 'sin ver', 'sin oír', 'sin jugar', 'sin empezar']);
  });

  it('en qué se va', () => {
    expect([vasEn(serie(14)), vasEn(serie(3, { largo: 10, temporadas: [10] })), vasEn(voy('l', 212, 9)), vasEn(voy('l', 0, 9)), vasEn(voy('d', 12, 1, { clase: 'disco' })), vasEn(voy('j', 7, 1, { clase: 'juego' }))]).toEqual([
      'el capítulo 4 de la temporada 2', 'el capítulo 3', 'la página 212', 'el comienzo', 'el minuto 12', 'la hora 7',
    ]);
  });

  it('cuándo fue, cómo fue y cuántas veces', () => {
    expect([HOY, sumarDias(HOY, -1), sumarDias(HOY, 1), '2027-01-08', '2026-08-02', '2025-12-30', '2028-03-01'].map((f) => enFrase(f, HOY))).toEqual(['hoy', 'ayer', 'mañana', 'el 8 de enero', 'el 2 de agosto', 'el 30 de diciembre de 2025', 'el 1 de marzo de 2028']);
    expect(['2026-08-02', '2024', ''].map((fecha) => cuandoFue({ fecha }, HOY))).toEqual(['el 2 de agosto', 'en 2024', 'hace tiempo']);
    expect(comoFue(deLleno('El olvido que seremos'), HOY)).toBe('Lo terminaste el 2 de agosto. Te encantó.');
    expect(comoFue({ ...lista('a', '2025', { clase: 'pelicula' }), finales: [fin('1', ''), fin('2', '2025', { parecio: 'asi' })] }, HOY)).toBe('La terminaste en 2025. Te pareció así así. Ya van 2 veces.');
    expect(comoFue(cosa('a'), HOY)).toBe('');
    expect([0, 1, 13, 53, 80, 400, 800].map((d) => haceCuanto(sumarDias(HOY, -d), HOY))).toEqual(['hoy', 'hace 1 día', 'hace 13 días', 'hace 8 semanas', 'hace 3 meses', 'hace 13 meses', 'hace 2 años']);
  });

  it('cuánto se demora', () => {
    const de = (clase: Cosa['clase'], largo: number) => tiempoDe(cosa('x', { clase, largo }));
    expect([de('disco', 10), de('disco', 40), de('disco', 60), de('pelicula', 124), de('libro', 452), de('serie', 19), de('juego', 60)]).toEqual(['unos minutos', 'media hora', 'una hora', 'dos horas', 'unas 15 horas', 'unas 14 horas', 'unas 60 horas']);
  });

  it('lo que dice el librito', () => {
    const dice = (...l: Cosa[]) => {
      const { cara, partes } = loQueDice(l, HOY);
      return [cara, partes.join('')];
    };
    expect(dice(...lleno.cosas)).toEqual(['pensando', 'Ojo: La vorágine se devuelve el 8 de enero.']);
    expect(dice(cosa('a', { ajeno: { de: 'Laura', para: sumarDias(HOY, -3) } }))).toEqual(['pensando', 'Ojo: Libro a se devolvía el 23 de diciembre.']);
    expect(dice(voy('a', 10, 3), voy('b', 200, 3))).toEqual(['bien', 'Vas en 2. La que va más adelante es Libro b.']);
    expect(dice(voy('a', 10, 3))).toEqual(['bien', 'Vas en Libro a.']);
    expect(dice(cosa('a'))).toEqual(['feliz', 'No vas en nada. Mira la pila, a ver qué sigue.']);
    expect(dice(lista('a', HOY))).toEqual(['feliz', '¿Qué más te ha gustado?']);
  });

  it('cómo se lee en voz alta', () => {
    expect(['Un verdor terrible', 'Dark', 'Coco'].map((t) => comoSeLee(deLleno(t)))).toEqual(['El hueco de Un verdor terrible: lo tiene Camila', 'Serie: Dark. Vas en el capítulo 4 de la temporada 2', 'Película: Coco']);
  });
});

describe('las repisas', () => {
  it('lo último que se acabó va de primero; de un año sin día, al final de ese año, y lo que no se sabe, de último', () => {
    const l = [lista('ene', '2025-01-02'), lista('nunca', ''), lista('ano', '2025'), lista('dic', '2025-12-01'), lista('hoy', HOY), cosa('pila')];
    expect(terminadas(l).map((x) => x.id)).toEqual(['hoy', 'dic', 'ene', 'ano', 'nunca']);
  });

  it('todo cabe, en orden y sin perder nada, con una placa donde empieza cada año', () => {
    for (const cabe of [264, 332, 500, 700]) {
      const l = enRepisas(terminadas(lleno.cosas), cabe);
      expect(l.flatMap((r) => r.cosas)).toEqual(terminadas(lleno.cosas));
      expect(l.flatMap((r) => r.placas.map((p) => p.texto)), `a ${cabe}`).toEqual(['2026', '2025']);
      for (const r of l) {
        expect(r.cosas.length).toBeGreaterThan(0);
        expect(r.cosas.reduce((s, x) => s + anchoDe(x), 5)).toBeLessThanOrEqual(cabe);
      }
    }
  });

  it('las placas no se montan, aunque haya un libro por año', () => {
    const l = enRepisas(Array.from({ length: 12 }, (_, i) => lista(`${i}`, String(2026 - i), { largo: 60 })), 360);
    for (const { placas } of l) placas.forEach((p, i) => expect(p.x).toBeGreaterThanOrEqual(i ? placas[i - 1].x + 48 : 0));
    expect(l.flatMap((r) => r.placas)).toHaveLength(12);
    expect(enRepisas([lista('a', '')], 360)[0].placas).toEqual([{ x: 5, texto: 'Hace tiempo' }]);
  });

  it('un libro con más páginas es más gordo, y en la de arriba van de a tres', () => {
    const ancho = [60, 260, 500, 5000].map((largo) => lomoDe(cosa('a', { largo })).ancho);
    expect(ancho).toEqual([44, 52, 67, 78]);
    expect(deATres(Array.from({ length: 7 }, (_, i) => cosa(`${i}`))).map((l) => l.length)).toEqual([3, 3, 1]);
  });
});

describe('que el título quepa', () => {
  // Una letra que mide la mitad de su alto.
  const medir = (t: string) => t.length * 0.5;
  const sitio = { largo: 100, alto: 30, max: 20, min: 9 };
  it.each(['Ulises', 'Cien años de soledad', 'La increíble y triste historia de la cándida Eréndira y de su abuela desalmada', 'Otorrinolaringología', 'Supercalifragilisticoespialidoso y otras palabras larguísimas', 'a'])('«%s»', (t) => {
    const { renglones, letra } = acomodar(t, sitio, medir);
    expect(renglones.length * letra * RENGLON).toBeLessThanOrEqual(sitio.alto);
    for (const r of renglones) expect(medir(r) * letra).toBeLessThanOrEqual(sitio.largo);
    expect(letra).toBeGreaterThanOrEqual(sitio.min);
    // No se parten palabras. Si no cabe, se dice con puntos.
    const todo = renglones.join(' ');
    if (!todo.includes('…')) expect(todo).toBe(t);
  });

  it('con la letra más grande que se pueda, y los renglones parejos', () => {
    expect(acomodar('Ulises', sitio, medir)).toEqual({ renglones: ['Ulises'], letra: 20 });
    expect(acomodar('El olvido que seremos', { ...sitio, alto: 45 }, medir).renglones).toEqual(['El olvido', 'que seremos']);
  });
});

describe('buscar', () => {
  const salen = (busca: string, clase: Cosa['clase'] | '' = '') => lleno.cosas.filter((x) => sale(x, { clase, busca })).map((x) => x.titulo);
  it('por el título, por quién lo hizo o por quién lo tiene, sin fijarse en las tildes', () => {
    expect(salen('voragine')).toEqual(['La vorágine']);
    expect(salen('GARCIA')).toEqual(['Cien años de soledad']);
    expect(salen('camila')).toEqual(['Dark', 'Un verdor terrible', 'Aura', 'Severance']);
    expect(salen('', 'disco')).toEqual(['Clandestino', 'Buena Vista Social Club']);
    expect(salen('camila', 'serie')).toEqual(['Dark', 'Severance']);
    expect(salen('nada de esto')).toEqual([]);
  });
});

describe('escoge por mí', () => {
  it('según el rato, sin repetir hasta que salgan todas', () => {
    const pila = enLugar(lleno.cosas, 'pila');
    expect(RATOS.map((r) => pila.filter((x) => cabeEn(x, r.id)).length)).toEqual([7, 3, 2, 2]);
    const ya: string[] = [];
    for (let i = 0; i < 7; i++) ya.push(escoger(lleno.cosas, '', ya, () => 0.99)!.id);
    expect(new Set(ya).size).toBe(7);
    // Ya salieron todas: vuelve a empezar, pero no con la misma.
    expect(escoger(lleno.cosas, '', ya, () => 0.99)!.id).not.toBe(ya.at(-1));
    expect(escoger([cosa('a')], '', ['a'])?.id).toBe('a');
    expect(escoger([cosa('a')], 'corto')).toBeUndefined();
    expect(escoger([], '')).toBeUndefined();
  });
});

describe('los cambios', () => {
  const de = (d: DatosEstanteria, id: string) => d.cosas.find((x) => x.id === id)!;
  it('de la pila a la mano, y de ahí a su repisa', () => {
    const d = empezar(datos(voy('a', 5, 4), cosa('b')), 'b', HOY);
    expect(d.cosas.map((x) => x.id)).toEqual(['b', 'a']);
    expect(de(d, 'b')).toMatchObject({ en: 'voy', va: 0, desde: HOY, desdeVa: 0, movida: HOY });
    const m = mover(d, 'b', 9999, HOY);
    expect(de(m, 'b').va).toBe(300);
    expect(de(mover(m, 'b', -4, HOY), 'b').va).toBe(0);
    const t = terminar(m, 'b', fin('f', HOY, { parecio: 'encanto', dejo: '  Qué   bueno ' }));
    expect(de(t, 'b')).toMatchObject({ en: 'repisa', va: 300, desde: '', movida: '', finales: [{ id: 'f', fecha: HOY, parecio: 'encanto', dejo: 'Qué bueno' }] });
    expect(empezar(d, 'nadie', HOY)).toBe(d);
  });

  it('lo que se deja a medias guarda su cinta, y al retomarlo el paso se cuenta de nuevo', () => {
    const d = dejar(datos(voy('a', 61, 40)), 'a');
    expect(de(d, 'a')).toMatchObject({ en: 'caja', va: 61, desde: '', movida: '' });
    expect(de(empezar(d, 'a', HOY), 'a')).toMatchObject({ en: 'voy', va: 61, desde: HOY, desdeVa: 61 });
  });

  it('empezar otra vez no borra la vez de antes; si se deja, vuelve a su repisa', () => {
    const d = empezar(datos(lista('a', '2025-01-02')), 'a', HOY);
    expect(de(d, 'a')).toMatchObject({ en: 'voy', va: 0, finales: [{ fecha: '2025-01-02' }] });
    expect(de(dejar(d, 'a'), 'a')).toMatchObject({ en: 'repisa', va: 300 });
    expect(de(terminar(d, 'a', fin('otra', '2024')), 'a').finales.map((f) => f.fecha)).toEqual(['2024', '2025-01-02']);
  });

  it('prestar, y que vuelva; y devolver lo ajeno', () => {
    const p = prestar(datos(lista('a', HOY)), 'a', ' Camila ', HOY);
    expect(de(p, 'a').prestado).toEqual({ a: 'Camila', desde: HOY });
    expect('prestado' in de(volvio(p, 'a'), 'a')).toBe(false);
    const d = datos(voy('b', 9, 4, { ajeno: { de: 'Laura', para: HOY } }));
    const v = devolver(d, 'b', HOY);
    expect([de(v, 'b').devuelto, 'ajeno' in de(v, 'b')]).toEqual([{ de: 'Laura', fecha: HOY }, false]);
    expect(devolver(v, 'b', HOY)).toEqual(v);
  });

  it('cada uno se deshace sin tocar lo de después', () => {
    const d = datos(cosa('a'), voy('b', 9, 4), lista('c', HOY), cosa('z', { en: 'caja', va: 3 }));
    const cambios: ((x: DatosEstanteria) => DatosEstanteria)[] = [
      (x) => ponerCosa(x, cosa('nueva')),
      (x) => ponerCosa(x, cosa('a', { titulo: 'Otro' })),
      (x) => quitarCosa(x, 'b'),
      (x) => empezar(x, 'z', HOY),
      (x) => mover(x, 'b', 20, HOY),
      (x) => terminar(x, 'b', fin('f', HOY)),
      (x) => dejar(x, 'b'),
      (x) => prestar(x, 'c', 'Camila', HOY),
    ];
    for (const hacer of cambios) {
      const despues = hacer(d);
      expect(despues).not.toEqual(d);
      expect(sinCambio(despues, d, despues)).toEqual(d);
      const luego = ponerCosa(despues, cosa('luego'));
      expect(sinCambio(luego, d, despues).cosas.map((x) => x.id).toSorted()).toEqual(['a', 'b', 'c', 'luego', 'z']);
    }
  });
});

describe('agregar y corregir', () => {
  const tapa = { tela: 'rojo', letra: 'mano', motivo: 'luna' } as const;
  const e = (x: Partial<Escrita> = {}): Escrita => ({ ...enBlanco('pila', HOY, tapa), titulo: 'Aura', ...x });
  it('lo que no se dice queda en lo que suele tener una así', () => {
    expect(CLASE_IDS.map((clase) => largoDe({ clase, largo: '', temporadas: [''] }))).toEqual(CLASE_IDS.map((c) => ({ largo: CLASES[c].suele, aprox: true, ...(c === 'serie' && { temporadas: [CLASES[c].suele] }) })));
    expect(largoDe({ clase: 'libro', largo: '62 ', temporadas: [] })).toEqual({ largo: 62 });
    expect(largoDe({ clase: 'serie', largo: '9', temporadas: ['10', '', '8', '0'] })).toEqual({ largo: 18, temporadas: [10, 8] });
  });

  it('queda donde se dijo', () => {
    expect(cosaDe(e(), HOY)).toMatchObject({ en: 'pila', va: 0, desde: '', finales: [], tapa });
    // Quien ya iba en la 50 no la leyó hoy: el paso se cuenta desde ahí.
    expect(cosaDe(e({ en: 'voy', va: '50', largo: '62' }), HOY)).toMatchObject({ en: 'voy', va: 50, desdeVa: 50, desde: HOY, movida: HOY });
    expect(cosaDe(e({ en: 'voy', va: '500', largo: '62' }), HOY).va).toBe(62);
    expect(cosaDe(e({ en: 'repisa', fecha: '2024', parecio: 'encanto', dejo: 'Uf' }), HOY)).toMatchObject({ en: 'repisa', va: 200, finales: [{ fecha: '2024', parecio: 'encanto', dejo: 'Uf' }] });
    expect(cosaDe(e({ ajena: true, deQuien: 'Laura', para: '2027-01-08' }), HOY).ajeno).toEqual({ de: 'Laura', para: '2027-01-08' });
    expect('ajeno' in cosaDe(e({ ajena: false, deQuien: 'Laura' }), HOY)).toBe(false);
  });

  it('corregirla sin cambiar nada la deja igual', () => {
    for (const x of lleno.cosas) expect(cosaDe(escritaDe(x), HOY, x), x.titulo).toEqual(x);
    const rara = [cosa('a', { largo: 200, aprox: true }), voy('s', 3, 9, { clase: 'serie', largo: 10, temporadas: [10], aprox: true }), lista('d', HOY, { devuelto: { de: 'Laura', fecha: HOY } }), { ...lista('v', ''), finales: [fin('1', ''), fin('2', '2025')] }];
    for (const x of rara) expect(cosaDe(escritaDe(x), HOY, x)).toEqual(x);
  });

  it('si resulta más corta, la cinta no se sale', () => expect(cosaDe({ ...escritaDe(voy('a', 212, 9)), largo: '100' }, HOY, voy('a', 212, 9))).toMatchObject({ largo: 100, va: 100, desdeVa: 0 }));

  it('otra tapa siempre es otra, y no repite la tela de al lado', () => {
    for (const azar of [0, 0.3, 0.6, 0.999]) {
      const otra = otraTapa(tapa, [cosa('a')], () => azar);
      expect(['rojo', 'azul']).not.toContain(otra.tela);
      expect(otra.motivo).not.toBe('luna');
      expect([TELA_IDS, MOTIVO_IDS].map((l, i) => (l as readonly string[]).includes([otra.tela, otra.motivo][i]))).toEqual([true, true]);
    }
  });
});

describe('leer y juntar', () => {
  it('lo que guarda se lee igual', () => {
    const { datos: d, descartados } = leerEstanteria(JSON.parse(JSON.stringify(lleno)));
    expect(d).toEqual(lleno);
    expect(descartados).toEqual({ cosas: 0, finales: 0 });
    expect(['voy', 'repisa', 'caja', 'pila'].map((en) => enLugar(d.cosas, en as Cosa['en']).length)).toEqual([3, 15, 1, 7]);
  });

  it('de un archivo dañado se salva lo que se pueda', () => {
    const { datos: d, descartados } = leerEstanteria({
      cosas: [
        'basura',
        { titulo: '  ' },
        { titulo: ' Aura ', clase: 'papiro', en: 'la luna', va: 50, tapa: { tela: 'invisible' } },
        { titulo: 'Aura', clase: 'libro', en: 'voy', largo: 60, va: 99, desdeVa: 80, desde: '2026-02-31', ajeno: { de: 'Laura', para: 'ayer' }, prestado: { a: 'Camila' } },
        { titulo: 'Lista', en: 'repisa', prestado: { a: 'Camila', desde: 'x' } },
        { titulo: 'Dark', clase: 'serie', en: 'caja', temporadas: [3, 'x', -2, 5], va: 100 },
        { titulo: 'Otra vez', en: 'caja', finales: [{ fecha: '2025-03-01', parecio: 'uf', dejo: ' a ' }, { fecha: '2024' }, { fecha: 'nunca' }, {}] },
      ],
    });
    expect(descartados).toEqual({ cosas: 2, finales: 1 });
    const [a, b, c, s, o] = d.cosas;
    expect(a).toMatchObject({ titulo: 'Aura', clase: 'otra', en: 'pila', va: 0, largo: 2, aprox: true, tapa: { tela: 'verde', letra: 'recta', motivo: 'estrella' } });
    expect(b).toMatchObject({ en: 'voy', largo: 60, va: 60, desdeVa: 60, desde: '', ajeno: { de: 'Laura', para: '' } });
    expect(['prestado' in b, a.id === b.id]).toEqual([false, false]);
    expect(c).toMatchObject({ en: 'repisa', va: 2, prestado: { a: 'Camila', desde: '' }, finales: [{ fecha: '', parecio: '' }] });
    expect(s).toMatchObject({ temporadas: [3, 5], largo: 8, va: 8 });
    expect(o).toMatchObject({ en: 'repisa', finales: [{ fecha: '' }, { fecha: '2024' }, { fecha: '2025-03-01', parecio: '', dejo: 'a' }] });
    for (const x of [null, 7, 'hola', [], { cosas: 'x' }]) expect(estaVacio(leerEstanteria(x).datos)).toBe(true);
    // Lo salvado se vuelve a leer igual.
    expect(leerEstanteria(d).datos).toEqual(d);
  });

  it('lo que guardó una versión más nueva no se toca', () => expect(() => leerEstanteria({ version: 2 })).toThrow(DatosMasNuevos));

  it('juntar agrega lo que falta, deja lo de aquí y no duplica nada', () => {
    expect(juntar(lleno, lleno)).toEqual({ datos: lleno, nuevos: { cosas: 0, finales: 0 }, distintos: 0 });
    const j = juntar(datos(), lleno);
    expect([j.datos, j.nuevos, j.distintos]).toEqual([lleno, { cosas: 26, finales: 0 }, 0]);
    // Aquí se dejó en la caja, y en el otro celular se acabó.
    const k = juntar(datos(cosa('a', { en: 'caja', va: 61 })), datos(lista('a', '2026-05-01')));
    expect(k.datos.cosas[0]).toMatchObject({ en: 'repisa', va: 300, finales: [{ fecha: '2026-05-01' }] });
    expect([k.nuevos, k.distintos]).toEqual([{ cosas: 0, finales: 1 }, 1]);
    // Lo distinto se deja como está aquí.
    const m = juntar(datos(cosa('a', { titulo: 'Mío' })), datos(cosa('a')));
    expect([m.datos.cosas[0].titulo, m.distintos]).toEqual(['Mío', 1]);
  });

  it('dice qué hay y qué se trae', () => {
    expect(loQueHay(lleno)).toEqual(['3 cosas empezadas', '15 cosas terminadas', '7 en la pila', '1 en la caja']);
    expect(enPartes({ cosas: 1, finales: 2 })).toEqual(['1 cosa en la estantería', '2 veces que acabaste algo']);
    expect([loQueHay(datos()), enPartes({ cosas: 0, finales: 0 })]).toEqual([[], []]);
    expect(filasTotales(lleno).map(([, n]) => n)).toEqual(['3', '15', '7', '1']);
  });
});

describe('lo que le deja ver a los demás', () => {
  it('qué hay que devolver y qué se acabó, sin nombrar a nadie', () => {
    const d = datos(
      voy('a', 1, 3, { titulo: 'La vorágine', ajeno: { de: 'Laura', para: '2027-01-08' } }),
      cosa('b', { ajeno: { de: 'Laura', para: '' } }),
      { ...lista('c', '2026-05-10', { clase: 'pelicula', titulo: 'Coco' }), finales: [fin('1', ''), fin('2', '2025'), fin('3', '2026-05-10', { parecio: 'encanto', dejo: 'Secreto' })] },
      cosa('d', { titulo: 'Aura', devuelto: { de: 'Camila', fecha: '2026-12-01' } }),
    );
    expect(comparte.tareas!(d, HOY)).toEqual([{ id: 'a', fecha: '2027-01-08', nombre: 'Devolver «La vorágine»', dato: '' }]);
    expect(comparte.hechos!(d, HOY)).toEqual([{ id: '3', fecha: '2026-05-10', nombre: 'Ver «Coco»' }, { id: 'd devuelto', fecha: '2026-12-01', nombre: 'Devolver «Aura»' }]);
    expect(JSON.stringify([comparte.tareas!(d, HOY), comparte.hechos!(d, HOY)])).not.toMatch(/Laura|Camila|Secreto/);
  });

  it('El almanaque lo sabe contar en pasado', () => {
    expect(CLASE_IDS.map((c) => yaHecho(`${CLASES[c].acabar} «X»`))).toEqual(['Terminaste «X»', 'Viste «X»', 'Terminaste «X»', 'Oíste «X»', 'Terminaste «X»', 'Terminaste «X»']);
    expect(yaHecho('Devolver «X»')).toBe('Devolviste «X»');
  });
});
