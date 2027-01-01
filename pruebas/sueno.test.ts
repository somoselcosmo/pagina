import { describe, expect, it } from 'vitest';
import { sumarDias } from '../src/base/fechas';
import { yaHecho } from '../src/modulos/almanaque/textos';
import { acostarse, borrarNoche, borrarZona, conQuiere, conSueno, conZonas, medirZona, ponerNoche } from '../src/modulos/salud/cambios';
import { comparte } from '../src/modulos/salud/comparte';
import { sinCambio } from '../src/modulos/salud/deshacer';
import { juntar } from '../src/modulos/salud/juntar';
import { leerSalud, sinNada } from '../src/modulos/salud/leer';
import { paraHoy } from '../src/modulos/salud/paraHoy';
import { alDespertar, comoVa, compara, cualNoche, deReloj, dura, enPalabras, hm, lasBuenas, lasSiete, lasEnPunto, propuesta, queAyuda, respuesta, sigueCansado } from '../src/modulos/salud/sueno/cuentas';
import { CAMA, levanta } from '../src/modulos/salud/sueno/noche';
import { escribir, llevar } from '../src/modulos/salud/sueno/UnaNoche';
import { NADA, type DatosSalud, type Medido, type Noche } from '../src/modulos/salud/tipos';
import { comoVan, cuenta, desdeCuando, lasZonas } from '../src/modulos/salud/zonas';
import { ejemploSalud } from './ejemplo.mjs';

/** Dormir y Tu cuerpo, sin pantalla. */
const HOY = '2026-12-26';
const hace = (n: number) => sumarDias(HOY, -n);
const lleno = leerSalud(ejemploSalud(HOY)).datos;
const datos = (x: Partial<DatosSalud> = {}): DatosSalud => ({ ...NADA, ...x });
const noche = (dias: number, dormi = -60, desperto = 360, x: Partial<Noche> = {}): Noche => ({ id: hace(dias), fecha: hace(dias), dormi, desperto, ...x });
const varias = (n: number, desde = 0, dormi = -60, x: Partial<Noche> = {}) => Array.from({ length: n }, (_, i) => noche(desde + n - 1 - i, dormi, 360, x));
const NBSP = /\u00a0/g;
/** Un instante en la hora del celular. */
const el = (fecha: string, h: number, m = 0) => new Date(Number(fecha.slice(0, 4)), Number(fecha.slice(5, 7)) - 1, Number(fecha.slice(8)), h, m).getTime();

describe('cómo se guarda', () => {
  it('lo de antes se abre igual, y solo con algo nuevo pasa a la versión 2', () => {
    expect(leerSalud({ version: 1, meta: 200 }).datos.version).toBe(1);
    const nuevos = [ponerNoche(NADA, noche(0)), acostarse(NADA, 5), conSueno(NADA, { meta: 450, levanta: 360 }), medirZona(NADA, HOY, 'brazo', 30), conZonas(NADA, ['brazo']), conQuiere(NADA, 'mantener')];
    for (const d of nuevos) {
      expect([d.version, sinNada(d)]).toEqual([2, false]);
      expect(leerSalud(JSON.parse(JSON.stringify(d))).datos).toEqual(d);
      // Al deshacerlo queda como si nada, y la versión anterior de la app lo vuelve a abrir.
      expect(sinCambio(d, NADA, d)).toEqual(NADA);
    }
  });
  it('la cintura que ya estaba con las medidas pasa sola al cuerpo', () => {
    const { datos: d, descartados } = leerSalud({ version: 1, tomas: [{ fecha: hace(30), pulso: 78, cintura: 88.26 }, { fecha: HOY, cintura: 87 }], cuerpo: [{ fecha: HOY, cintura: 86.5, brazo: 30 }] });
    expect(d.tomas).toEqual([{ id: hace(30), fecha: hace(30), pulso: 78 }]);
    expect(d.cuerpo).toEqual([{ id: hace(30), fecha: hace(30), cintura: 88.5 }, { id: HOY, fecha: HOY, cintura: 86.5, brazo: 30 }]);
    expect([d.version, descartados.tomas, descartados.cuerpo]).toEqual([2, 0, 0]);
  });
  it('una noche que no se entiende se cuenta y no entra', () => {
    const { datos: d, descartados } = leerSalud({
      version: 2,
      noches: [noche(0, -60, 360, { amanecio: 'feliz' as never }), noche(1, 300, 310), noche(2, -1000, 300), noche(3, -60, 1500), { fecha: 'ayer', dormi: 0, desperto: 400 }, { fecha: hace(4), dormi: '0', desperto: 400 }, 7],
      sueno: { meta: 5000, levanta: -4 }, acostado: 'x', zonas: ['brazo', 'nariz'], quiere: 'volar',
    });
    expect([d.noches, descartados.noches]).toEqual([[noche(0)], 6]);
    expect([d.sueno, d.acostado, d.zonas, d.quiere]).toEqual([{ meta: 600, levanta: 0 }, 0, ['brazo'], '']);
  });
  it('de un archivo llegan las noches y las zonas que faltan, y lo de aquí manda', () => {
    const aqui = medirZona(ponerNoche(NADA, noche(0, -30)), HOY, 'brazo', 30);
    const archivo = datos({ version: 2, noches: [noche(1), noche(0)], cuerpo: [{ id: HOY, fecha: HOY, brazo: 31, muslo: 52 }], sueno: { meta: 450, levanta: 300 }, zonas: ['muslo'], quiere: 'bajar' });
    const { datos: d, nuevos, distintos } = juntar(aqui, archivo);
    expect(d.noches).toEqual([noche(1), noche(0, -30)]);
    expect(d.cuerpo).toEqual([{ id: HOY, fecha: HOY, brazo: 30, muslo: 52 }]);
    expect([d.sueno, d.zonas, d.quiere, nuevos.noches, nuevos.cuerpo, distintos]).toEqual([{ meta: 450, levanta: 300 }, ['muslo'], 'bajar', 1, 1, 2]);
  });
  it('deshacer quita solo eso: lo que se anotó entretanto se queda', () => {
    const antes = acostarse(NADA, 9);
    const despues = ponerNoche(antes, noche(0), true);
    expect(despues.acostado).toBe(0);
    expect(sinCambio(ponerNoche(despues, noche(1)), antes, despues)).toMatchObject({ noches: [noche(1)], acostado: 9 });
    const [uno, dos] = [medirZona(NADA, HOY, 'brazo', 30), medirZona(medirZona(NADA, HOY, 'brazo', 30), HOY, 'muslo', 52)];
    expect(sinCambio(medirZona(dos, HOY, 'cuello', 36), uno, dos).cuerpo).toEqual([{ id: HOY, fecha: HOY, brazo: 30, cuello: 36 }]);
    expect([borrarZona(dos, HOY, 'muslo').cuerpo, borrarZona(uno, HOY, 'brazo'), borrarNoche(ponerNoche(NADA, noche(0)), HOY)]).toEqual([uno.cuerpo, NADA, NADA]);
  });
});

describe('lo que duermo', () => {
  it('se dice como lo diría una persona', () => {
    expect([hm(420), hm(425), hm(59.9), hm(45), enPalabras(61), enPalabras(445)].map((t) => t.replace(NBSP, ' '))).toEqual(['7 h', '7 h 05', '1 h', '45 min', '1 hora y 1 minuto', '7 horas y 25 minutos']);
    expect([deReloj(-75), deReloj(0), deReloj(1435), lasEnPunto(-60), lasEnPunto(80)]).toEqual(['22:45', '00:00', '23:55', 'las 11', 'la 1:20']);
    expect([cualNoche(HOY, HOY), cualNoche(hace(1), HOY)]).toEqual(['anoche', 'el jueves']);
  });
  it('con menos de tres noches no contesta', () => {
    const dice = (...n: number[]) => respuesta(n.map((d, i) => noche(i, 360 - d)), 420).join(' ');
    expect([dice(), dice(480, 480), dice(420, 450, 500), dice(400, 450, 450, 450), dice(400, 400, 450, 450), dice(400, 400, 400, 450), dice(400, 400, 400)]).toEqual(['Todavía no sé', 'Todavía no sé', 'Sí, todas las noches', 'Casi siempre', 'A veces sí', 'Muy pocas noches', 'Esta semana no']);
    expect(lasBuenas(lleno.noches.slice(-7), 420)).toMatch(/^\S+ de siete noches$/);
  });
  it('compara dos semanas con las de hace un mes, si hay cinco de cada lado', () => {
    const con = (antes: number, ahora: number, n = 5) => compara([...varias(n, 24, 360 - antes), ...varias(5, 0, 360 - ahora)], HOY);
    expect([con(400, 436)?.dice, con(436, 400)?.queda, con(420, 435)?.queda, con(400, 436, 4)]).toEqual(['Duermes 36 minutos más', 'peor', 'casi', undefined]);
  });
  it('dice qué ayuda solo si se nota', () => {
    // Diez noches: cinco después de moverse, media hora más largas.
    const movs = [1, 2, 3, 4, 5].map((n) => ({ id: `m${n}`, fecha: hace(n), que: 'caminar', min: 30, como: 'medio' }) as const);
    const con = (mas: number, n = 5) => queAyuda(datos({ movs: [...movs], noches: [...varias(n, 5), ...varias(5, 0, -60 - mas)] }), HOY).mueve;
    expect([con(30), con(14), con(30, 4)]).toEqual([{ con: 450, sin: 420 }, undefined, undefined]);
    // Si no dijo cómo amaneció, esa noche no cuenta ni a favor ni en contra.
    const temprano = (como?: Noche['amanecio']) => queAyuda(datos({ noches: [...varias(5, 5, 0, { amanecio: como }), ...varias(5, 0, -90, { amanecio: 'descansado' })] }), HOY).temprano;
    expect([temprano('cansado')?.antes.length, temprano('descansado'), temprano()]).toEqual([5, undefined, undefined]);
  });
  it('si duerme bien y casi siempre amanece cansado, lo dice', () => {
    expect([varias(5, 0, -60, { amanecio: 'cansado' }), varias(4, 0, -60, { amanecio: 'cansado' }), varias(6, 0, 0, { amanecio: 'cansado' }), varias(6)].map((l) => sigueCansado(l, HOY))).toEqual([true, false, false, false]);
  });
});

describe('qué pasa a esta hora', () => {
  const va = (d: DatosSalud, ahora: string, hoy = HOY) => {
    const { momento, noche: n } = comoVa(d, hoy, ahora);
    return n ? [momento, n.fecha, n.desde, n.hasta] : [momento];
  };
  it('tres horas antes de la hora de dormirse ya es de noche, y después de la medianoche también', () => {
    const manana = sumarDias(HOY, 1);
    expect([va(NADA, '19:59'), va(NADA, '20:00'), va(NADA, '23:59'), va(NADA, '00:30'), va(NADA, '05:00'), va(NADA, '12:00')]).toEqual([
      ['dia'], ['noche', manana, -240, 360], ['noche', manana, -1, 360], ['noche', HOY, 30, 360], ['dia'], ['dia'],
    ]);
    // Si esa noche ya está anotada, no la vuelve a pedir.
    expect(va(ponerNoche(NADA, noche(0)), '00:30')).toEqual(['dia']);
  });
  it('sirve para quien trabaja de noche', () => {
    const d = conSueno(NADA, { meta: 420, levanta: 840 });
    expect([va(d, '03:59'), va(d, '08:00'), va(d, '22:00')]).toEqual([['dia'], ['noche', HOY, 480, 840], ['dia']]);
    const acostado = acostarse(d, el(HOY, 8, 10));
    expect(va(acostado, '10:00')).toEqual(['dormido', HOY, 490, 840]);
    expect(alDespertar(acostado, HOY, '14:20')).toEqual({ fecha: HOY, dormi: 490, desperto: 860 });
  });
  it('al despertar, las dos horas ya vienen puestas', () => {
    const d = acostarse(NADA, el(hace(1), 22, 48));
    expect(va(d, '05:30')).toEqual(['dormido', HOY, -72, 360]);
    expect(alDespertar(d, HOY, '06:12')).toEqual({ fecha: HOY, dormi: -70, desperto: 370 });
    // Y si se acostó pasada la medianoche.
    expect(alDespertar(acostarse(NADA, el(HOY, 1, 0)), HOY, '08:00')).toEqual({ fecha: HOY, dormi: 60, desperto: 480 });
  });
  it('si se le olvidó decir que despertó, no lo inventa', () => {
    const d = acostarse(NADA, el(hace(2), 23));
    expect(va(d, '15:00')).toEqual(['olvido', hace(1), -60, 360]);
    expect(alDespertar(d, HOY, '15:00')).toEqual({ fecha: hace(1), dormi: -60, desperto: 360 });
  });
  it('si se volvió a dormir es la misma noche, y una siesta no la cambia', () => {
    const d = ponerNoche(NADA, noche(0, -60, 240, { amanecio: 'normal' }));
    expect(alDespertar(acostarse(d, el(HOY, 4, 30)), HOY, '07:00')).toMatchObject({ dormi: -60, desperto: 420 });
    expect(alDespertar(acostarse(d, el(HOY, 14)), HOY, '15:10')).toMatchObject({ dormi: -60, desperto: 240 });
  });
  it('propone la que falta, y de madrugada todavía es la de ayer', () => {
    expect([lasSiete(NADA, HOY, '10:00')[0], lasSiete(NADA, HOY, '00:30')[0], lasSiete(NADA, HOY, '10:00').length]).toEqual([HOY, hace(1), 7]);
    expect([propuesta(NADA, HOY, HOY, '05:28'), propuesta(ponerNoche(NADA, noche(1, -30)), HOY, HOY, '10:00')]).toEqual([{ fecha: HOY, dormi: -60, desperto: 330 }, { fecha: HOY, dormi: -30, desperto: 360 }]);
  });
  it('en Inicio solo le sale a quien ya lo usa, o si está dormido', () => {
    const ver = (d: DatosSalud, ahora: string) => paraHoy(d, HOY, ahora).filter((x) => x.id === 'noche').map((x) => [x.que, x.dato, x.boton]);
    const suyas = datos({ noches: varias(3, 0) });
    expect([ver(NADA, '22:00'), ver(suyas, '12:00')]).toEqual([[], []]);
    expect(ver(suyas, '22:00')).toEqual([['Duérmete antes de las 11', 'Así duermes 7 horas', 'Me voy a dormir']]);
    expect(ver(acostarse(NADA, el(HOY, 22)), '23:00')).toEqual([['Que descanses', 'Te acostaste a las 10:00', 'Ya desperté']]);
    expect(ver(acostarse(NADA, el(hace(2), 22)), '15:00')[0][0]).toBe('¿A qué hora despertaste?');
  });
  it('Almanaque dice cuánto se durmió', () => {
    const [h] = comparte.hechos!(datos({ noches: [noche(0, -65)] }), HOY);
    expect([h.fecha, yaHecho(h.nombre).replace(NBSP, ' ')]).toEqual([HOY, 'Dormiste 7 h 05']);
  });
  it('a los demás les dice cuánto durmió y a qué hora, y cuánto quiere dormir; cómo amaneció, no', () => {
    const d = datos({ noches: [noche(0, -65)] });
    expect(comparte.noches!(d, HOY)).toEqual([{ id: HOY, fecha: HOY, min: 425, dormi: -65 }]);
    expect(comparte.metaDeSueno!(d, HOY)).toEqual([{ id: 'meta', min: 420, antes: -60 }]);
  });
});

describe('corregir una noche', () => {
  const n = noche(0);
  it('con el dedo, una punta no se cruza con la otra ni se sale del día', () => {
    expect([llevar(n, 'dormi', -83).dormi, llevar(n, 'dormi', 900).dormi, llevar(n, 'dormi', -5000).dormi, llevar(n, 'desperto', -500).desperto, llevar(n, 'desperto', 5000).desperto]).toEqual([-85, 300, -600, 0, 900]);
    expect(llevar(noche(0, 700, 1300), 'desperto', 5000).desperto).toBe(1435);
  });
  it('la hora que se escribe cae en el día que le toca', () => {
    const con = (cual: 'dormi' | 'desperto', m: number, de = n) => { const { dormi, desperto } = escribir(de, cual, m); return [dormi, desperto]; };
    expect([con('dormi', 1380), con('dormi', 30), con('desperto', 420)]).toEqual([[-60, 360], [30, 360], [-60, 420]]);
    // De una noche normal a dormir de día, en cualquier orden.
    expect(con('desperto', 840, { ...n, dormi: 480, desperto: 720 })).toEqual([480, 840]);
    for (let m = 0; m < 1440; m += 5) for (const cual of ['dormi', 'desperto'] as const) {
      const x = escribir(n, cual, m);
      expect(dura(x) >= 60 && dura(x) <= 960 && x.desperto >= 0 && x.desperto < 1440, `${cual} ${m}: ${x.dormi} ${x.desperto}`).toBe(true);
    }
  });
});

describe('Tu cuerpo', () => {
  const van = (antes: Partial<Medido>, ahora: Partial<Medido>, dias = 90) => comoVan([{ id: hace(dias), fecha: hace(dias), ...antes }, { id: HOY, fecha: HOY, ...ahora }]);
  const todas = ['brazo', 'cintura', 'muslo'] as const;
  it('menos de un centímetro no es un cambio, y en la cintura, menos de dos', () => {
    const v = van({ brazo: 30, cintura: 88, muslo: 52 }, { brazo: 30.5, cintura: 86.5, muslo: 53 });
    expect(todas.map((z) => [v[z]!.cambio, v[z]!.seNota])).toEqual([[0.5, false], [-1.5, false], [1, true]]);
    expect(desdeCuando(v, todas)).toBe(hace(90));
  });
  it('se compara con lo de hace unos tres meses, y no con lo de la semana pasada', () => {
    const l = [200, 95, 60, 30, 0].map((d, i) => ({ id: hace(d), fecha: hace(d), brazo: 28 + i }));
    expect([comoVan(l).brazo!.antes!.fecha, van({ brazo: 30 }, { brazo: 32 }, 10).brazo!.antes]).toEqual([hace(95), undefined]);
  });
  it.each([
    ['subir', { brazo: 30, cintura: 82, muslo: 51 }, { brazo: 31.5, cintura: 82.5, muslo: 53 }, 'El muslo, 2 cm', /parte de lo que subes es músculo/],
    ['subir', { brazo: 30, cintura: 82 }, { brazo: 32, cintura: 85 }, 'El brazo, 2 cm', /parte de lo que subes es grasa/],
    ['subir', { brazo: 30 }, { brazo: 30.5 }, 'Todavía no se nota', /./],
    ['mantener', { brazo: 30, muslo: 51 }, { brazo: 30, muslo: 51.5 }, 'Sigue casi igual', /./],
    ['mantener', { brazo: 30, muslo: 51 }, { brazo: 30, muslo: 53 }, 'Cambió el muslo', /./],
    ['bajar', { brazo: 32, cintura: 93, muslo: 56 }, { brazo: 32, cintura: 89, muslo: 55.5 }, '4 cm menos', /y el brazo y el muslo casi no\. Buena señal/],
    // Lo que no se midió no se dice que siguió igual.
    ['bajar', { cintura: 93 }, { cintura: 89 }, '4 cm menos', /^Lo ideal/],
    ['bajar', { brazo: 32, cintura: 93 }, { brazo: 30, cintura: 89 }, '4 cm menos', /^Lo ideal/],
    ['bajar', { cintura: 89 }, { cintura: 92 }, 'Subió 3 cm', /./],
    ['bajar', { brazo: 32 }, { brazo: 32 }, 'Mide la cintura', /./],
  ] as const)('si quiere %s, de %o a %o', (quiere, a, b, dice, ojo) => {
    const r = cuenta(quiere, van(a, b), todas);
    expect(r.dice.join(' ')).toBe(dice);
    expect(r.ojo).toMatch(ojo);
  });
  it('sin dos veces separadas no contesta', () => {
    expect([cuenta('subir', {}, todas), cuenta('subir', comoVan([{ id: HOY, fecha: HOY, brazo: 30 }]), todas)].map((r) => r.dice.join(' '))).toEqual(['Todavía no sé', 'En un mes te cuento']);
  });
  it('empieza con las zonas de su meta, y lo que ya se midió no se esconde', () => {
    expect([lasZonas([], 'mantener', []), lasZonas([], '', [{ id: HOY, fecha: HOY, cuello: 36 }]), lasZonas(['cuello'], 'subir', lleno.cuerpo)]).toEqual([['brazo', 'cintura', 'muslo'], ['cuello', 'brazo', 'cintura', 'muslo'], ['cuello']]);
  });
});

describe('levantarse', () => {
  const pasos = Array.from({ length: 101 }, (_, i) => i / 100);
  it.each(['descansado', 'normal', 'cansado'] as const)('%s: se sienta y después se para, sin saltos ni atravesar la cama', (como) => {
    const l = pasos.map((u) => levanta(u, como));
    l.forEach((c, i) => {
      const u = pasos[i];
      for (const lado of [c.cerca, c.lejos]) {
        expect(Math.max(lado.talon.y, lado.punta.y), `el pie en ${u}`).toBeLessThan(0.02);
        // Sobre la cama, ni el codo ni la mano se hunden.
        if (u < 0.5) for (const p of [lado.codo, lado.muneca, lado.mano]) expect(p.y, `el brazo en ${u}`).toBeLessThan(-CAMA + 0.02);
      }
      // Cabe a la derecha aunque la noche sea muy larga.
      expect(Math.max(c.cerca.mano.x, c.lejos.mano.x, c.cerca.punta.x), `lo de adelante en ${u}`).toBeLessThan(0.385);
      if (!i) return;
      const antes = l[i - 1];
      for (const p of ['cadera', 'hombros'] as const) expect(Math.hypot(c[p].x - antes[p].x, c[p].y - antes[p].y), `${p} en ${u}`).toBeLessThan(0.04);
      for (const p of ['mano', 'rodilla', 'tobillo'] as const) expect(Math.hypot(c.cerca[p].x - antes.cerca[p].x, c.cerca[p].y - antes.cerca[p].y), `${p} en ${u}`).toBeLessThan(0.09);
    });
    // Ya sentado, la cadera sigue en la cama; al final está de pie.
    const sentado = levanta(0.5, como);
    expect([sentado.cadera.y, sentado.cadera.y - sentado.hombros.y > 0.27, l[100].cadera.y < -0.45]).toEqual([-CAMA - 0.073, true, true]);
  });
});
