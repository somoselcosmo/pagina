/* La copia que sube a la cuenta: cómo se cierra, quién la abre y qué lleva. */
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { ajustes, ponerModulo } from '../src/base/ajustes';
import { armarCopia, datosDeAqui } from '../src/base/copia';
import { contestar } from '../src/base/permiso';
import { cifrar, CopiaMasNueva, descifrar, enGrupos, limpiarLlave, llaveCompleta, NoAbre, nuevaLlave } from '../src/cuenta/cifrar';
import { cuenta } from '../src/cuenta/guardado';
import { paraSubir } from '../src/cuenta/nube';
import { modulo } from '../src/modulos/catalogo';

describe('la llave de respaldo', () => {
  it('son 16 letras y números que no se confunden, y nunca la misma', () => {
    const l = Array.from({ length: 200 }, nuevaLlave);
    expect(l.every((x) => /^[0-9A-HJKMNP-TV-Z]{16}$/.test(x))).toBe(true);
    expect(new Set(l).size).toBe(200);
    expect(enGrupos(l[0]).map((g) => g.length)).toEqual([4, 4, 4, 4]);
  });
  it('sirve como la escriba la persona', () => {
    expect(limpiarLlave(' k7mq-2xpd 9rta w4hc ')).toBe('K7MQ2XPD9RTAW4HC');
    expect(limpiarLlave('oOiIlL')).toBe('001111');
    expect([llaveCompleta('K7MQ 2XPD'), llaveCompleta('k7mq 2xpd 9rta w4hc')]).toEqual([false, true]);
  });
});

describe('cerrar la copia', () => {
  const [LLAVE, YO] = ['K7MQ2XPD9RTAW4HC', 'yo'];
  it('se abre con su llave, y por fuera no se lee nada', async () => {
    const texto = JSON.stringify({ diario: 'Hoy me sentí muy bien ñ 🐝'.repeat(5000) });
    const cerrada = await cifrar(texto, LLAVE, YO);
    expect(cerrada).toMatch(/^colmena1\.[\w+/=]+\.[\w+/=]+\.[\w+/=]+$/);
    expect(atob(cerrada.split('.')[3])).not.toContain('sent');
    expect(cerrada.length).toBeLessThan(texto.length / 10); // va comprimida
    expect(await descifrar(cerrada, 'k7mq 2xpd 9rta w4hc', YO)).toBe(texto);
  });
  it('dos veces lo mismo no se ve igual', async () => {
    const [a, b] = [await cifrar('x', LLAVE, YO), await cifrar('x', LLAVE, YO)];
    expect(a).not.toBe(b);
  });
  it('con otra llave, en otra cuenta o cambiada, no abre', async () => {
    const c = await cifrar('secreto', LLAVE, YO);
    await expect(descifrar(c, 'K7MQ2XPD9RTAW4HD', YO)).rejects.toThrow(NoAbre);
    await expect(descifrar(c, LLAVE, 'otra persona')).rejects.toThrow(NoAbre);
    const [m, s, iv, x] = c.split('.');
    await expect(descifrar([m, s, iv, (x[0] === 'A' ? 'B' : 'A') + x.slice(1)].join('.'), LLAVE, YO)).rejects.toThrow(NoAbre);
    await expect(descifrar(`colmena9.${s}.${iv}.${x}`, LLAVE, YO)).rejects.toThrow(CopiaMasNueva);
  });
});

describe('lo que sube', () => {
  it('lo de salud, solo con los dos permisos; y la llave, nunca', async () => {
    await ajustes.cambiar((a) => ponerModulo(ponerModulo(a, 'animo'), 'mercado'));
    await modulo('animo').cajon.cambiar((d) => ({ ...(d as object), cosas: [{ id: 'c', fecha: '2027-01-01', texto: 'Caminar' }] }));
    await cuenta.cambiar(() => ({ version: 1, quien: 'yo', correo: 'a@b.co', aparato: 'x', llave: 'K7MQ2XPD9RTAW4HC', salud: true, permiso: '', huella: '', cuando: '' }));
    await contestar(true);
    expect(paraSubir(true).datos.animo).toBeTruthy();
    const sin = paraSubir(false);
    expect([sin.datos.animo, sin.modulos]).toEqual([null, ['mercado']]);
    await contestar(false);
    expect(paraSubir(true).datos.animo).toBeNull();
    for (const c of [paraSubir(true), armarCopia(ajustes.valor(), datosDeAqui(), '')]) expect(JSON.stringify(c)).not.toMatch(/K7MQ|a@b\.co/);
  });
});
