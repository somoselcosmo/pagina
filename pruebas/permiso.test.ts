/* El permiso para los datos de salud. */
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { ajustes, leerAjustes, ponerModulo } from '../src/base/ajustes';
import { quitarPermiso } from '../src/base/copia';
import { conPermisoDe, contestar, debePreguntar, esSensible, pedirPermiso, permitidos, seContesto, TEXTO_PERMISO } from '../src/base/permiso';
import { A_LA_VISTA, modulo } from '../src/modulos/catalogo';

describe('el permiso para los datos de salud', () => {
  const con = (permiso: unknown) => leerAjustes({ version: 1, permiso });
  it('lo piden los cuatro que guardan eso', () => {
    expect(A_LA_VISTA.filter((m) => esSensible(m.id)).map((m) => m.id)).toEqual(['alimentacion', 'habitos', 'animo', 'salud']);
  });
  it('sin contestar no hay permiso, y uno raro o de otro texto no vale', () => {
    for (const x of [undefined, null, true, { dado: true }, { dado: 'si', fecha: 'a', texto: 1 }, { dado: true, fecha: '', texto: 1 }, { dado: false, fecha: '2027-01-02', texto: 1 }]) expect(conPermisoDe(con(x))).toBe(false);
    expect(conPermisoDe(con({ dado: true, fecha: '2027-01-02', texto: TEXTO_PERMISO - 1 }))).toBe(false);
    expect(conPermisoDe(con({ dado: true, fecha: '2027-01-02', texto: TEXTO_PERMISO }))).toBe(true);
    expect(permitidos(con(null), ['salud', 'finanzas', 'animo'])).toEqual(['finanzas']);
  });
  it('dos que lo piden a la vez esperan la misma respuesta, y ya dado no se pregunta', async () => {
    const dos = [pedirPermiso(), pedirPermiso()];
    await contestar(true);
    seContesto(true);
    expect(await Promise.all(dos)).toEqual([true, true]);
    expect(await pedirPermiso()).toBe(true);
  });
  it('a quien ya tenía algo anotado se le pregunta una vez, y quitarlo borra lo de salud y deja lo demás', async () => {
    const [animo, mercado] = [modulo('animo').cajon, modulo('mercado').cajon];
    await ajustes.cambiar((a) => ({ ...ponerModulo(ponerModulo(a, 'animo'), 'mercado'), permiso: null }));
    expect(debePreguntar(ajustes.valor())).toBe(false);
    await animo.cambiar((d) => ({ ...(d as object), cosas: [{ id: 'c', fecha: '2027-01-01', texto: 'Caminar' }] }));
    await mercado.cambiar((d) => d);
    expect(debePreguntar(ajustes.valor())).toBe(true);
    await contestar(true);
    const comida = modulo('alimentacion').cajon;
    await comida.cambiar((d) => ({ ...(d as object), pesos: { '2027-01-01': 70 }, cocina: { ...(d as { cocina: object }).cocina, menu: { '2027-01-02': [{ receta: 'ajiaco', personas: 2 }] } } }));
    const { cocina } = comida.valor() as { cocina: unknown };
    await quitarPermiso();
    expect(ajustes.valor().permiso).toMatchObject({ dado: false });
    expect(debePreguntar(ajustes.valor())).toBe(false);
    expect(modulo('animo').vacio(animo.valor())).toBe(true);
    expect(comida.valor()).toMatchObject({ pesos: {}, cocina });
  });
});
