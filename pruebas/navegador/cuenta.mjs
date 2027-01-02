/* Entrar con cuenta, con un Supabase de mentiras que se porta como supabase/preparar.sql. */
import { execSync } from 'node:child_process';
import { ejemplo, ejemploAnimo } from '../ejemplo.mjs';
import { cierto, correr, dice, guardado, HOY, igual, prueba, sembrar, texto } from './ayuda.mjs';

const NUBE = 'https://prueba.supabase.co';
execSync('npx vite build --outDir dist-cuenta --logLevel error', { cwd: `${import.meta.dirname}/../..`, env: { ...process.env, CUENTA_URL: NUBE }, stdio: 'inherit' });

const YO = '00000000-0000-0000-0000-00000000000a';
/** Una nube para cada prueba. Varios celulares pueden usar la misma. */
function nube({ copia = null } = {}) {
  const n = { copia, pedidos: [], sinRed: false, rechaza: false, vence: 3600, cuenta: true };
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }, body: JSON.stringify(body) });
  n.en = (contexto) =>
    contexto.route(`${NUBE}/**`, async (r) => {
      const q = r.request();
      const u = new URL(q.url());
      if (n.sinRed) return r.abort();
      if (q.method() === 'OPTIONS') return json(r, {});
      if (u.pathname.endsWith('/authorize')) {
        n.reto = u.searchParams.get('code_challenge');
        // Google: escoge su cuenta y vuelve. Sin estilos ni nada: es otra página.
        return r.fulfill({ contentType: 'text/html', body: `<a id="si" href="${u.searchParams.get('redirect_to')}?code=abc">Seguir</a><a id="no" href="${u.searchParams.get('redirect_to')}?error=access_denied">Cancelar</a>` });
      }
      const pide = q.postDataJSON?.() ?? {};
      n.pedidos.push({ ruta: u.pathname, metodo: q.method(), pide, llave: q.headers().apikey, va: q.headers().authorization });
      if (u.pathname.endsWith('/token')) {
        if (n.rechaza) return json(r, { error: 'invalid_grant' }, 400);
        return json(r, { access_token: `t${n.pedidos.length}`, refresh_token: 'r', expires_in: n.vence, user: { id: YO, email: 'lucia@correo.com' } });
      }
      if (u.pathname.endsWith('/logout')) return json(r, {});
      cierto(q.headers().authorization?.startsWith('Bearer t'), 'una llamada sin sesión');
      if (u.pathname.endsWith('/guardar_copia')) {
        if (n.copia && n.copia.aparato !== pide.aparato && !pide.tomar) return json(r, null);
        n.copia = { aparato: pide.aparato, contenido: pide.contenido, cuando: new Date().toISOString() };
        return json(r, n.copia.cuando);
      }
      if (u.pathname.endsWith('/borrar_mi_cuenta')) return (n.copia = null), (n.cuenta = false), json(r, null);
      if (q.method() === 'DELETE') return (n.copia = null), json(r, null);
      return json(r, n.copia ? [n.copia] : []);
    });
  return n;
}
const celda = (p) => p.getByLabel('Las últimas cuatro de tu llave');
const subidas = (n) => n.pedidos.filter((x) => x.ruta.endsWith('/guardar_copia'));
async function conGoogle(p, tocar, boton) {
  await tocar(boton);
  await tocar('Continuar con Google');
  await p.locator('#si').tap();
}
/** De punta a punta: queda prendida, y dice su llave. */
async function prender(p, tocar, { salud = false } = {}) {
  await tocar('Ajustes');
  await conGoogle(p, tocar, 'Guardar en mi cuenta');
  await p.getByRole('checkbox', { name: 'Acepto guardar mi copia en la nube.' }).tap();
  if (salud) await p.getByRole('checkbox', { name: /^También mis datos de salud/ }).tap();
  await tocar('Seguir');
  const llave = (await texto(p.locator('.cu-llave'))).replace(/\s/g, '');
  await tocar('Ya la guardé');
  await celda(p).fill(llave.slice(-4));
  await tocar('Prender la copia');
  await dice(p.locator('.ins-cuerpo h1'), 'Tu copia ya se guarda sola');
  await tocar('Listo');
  return llave;
}

const CONTODO = { datos: ejemplo(HOY), animo: ejemploAnimo(HOY) };

prueba('se prende: nada sube sin aceptar ni sin probar la llave, y lo que sube no se puede leer', CONTODO, async ({ p, contexto, tocar }) => {
  const n = nube();
  await n.en(contexto);
  await tocar('Ajustes');
  await conGoogle(p, tocar, 'Guardar en mi cuenta');
  await dice(p.locator('.ins-cuerpo h1'), 'Lo que va a salir de tu celular');
  igual(new URL(p.url()).search, '', 'el código quedó en la dirección');
  await tocar('Seguir');
  await p.getByText('Sin esto no hay copia que guardar.').waitFor();
  await p.getByRole('checkbox', { name: 'Acepto guardar mi copia en la nube.' }).tap();
  await tocar('Seguir');
  const llave = (await texto(p.locator('.cu-llave'))).replace(/\s/g, '');
  igual(llave.length, 16);
  await tocar('Ya la guardé');
  await celda(p).fill('ZZZZ');
  await tocar('Prender la copia');
  await p.getByText('No son esas. Mírala otra vez.').waitFor();
  igual(subidas(n).length, 0, 'subió antes de tiempo');
  await tocar('Ver la llave');
  igual((await texto(p.locator('.cu-llave'))).replace(/\s/g, ''), llave, 'cambió la llave');
  await tocar('Ya la guardé');
  await celda(p).fill(llave.slice(-4).toLowerCase());
  await tocar('Prender la copia');
  await tocar('Listo');
  await p.getByText('Tu copia está al día').waitFor();
  await p.getByText('Lo de salud se queda solo en este celular.').waitFor();
  igual(subidas(n).length, 1);
  cierto(/^colmena1\./.test(n.copia.contenido) && !JSON.stringify(n.pedidos).includes(llave), 'salió la llave');
  cierto(n.pedidos.every((x) => x.llave === 'sb_publishable_prueba'), 'otra clave');
  // El secreto que se manda es el del reto con que se salió.
  const { code_verifier } = n.pedidos.find((x) => x.ruta.endsWith('/token')).pide;
  const reto = Buffer.from(await crypto.subtle.digest('SHA-256', Buffer.from(code_verifier))).toString('base64url');
  igual(reto, n.reto);
});

prueba('en un celular nuevo vuelve todo, y el de antes deja de guardar', CONTODO, async ({ p, contexto, navegador, url, tocar }) => {
  const n = nube();
  await n.en(contexto);
  const llave = await prender(p, tocar, { salud: true });
  const eran = [await guardado(p, 'finanzas'), await guardado(p, 'animo')];
  const otro = await navegador.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'es-CO', timezoneId: 'America/Bogota', serviceWorkers: 'block' });
  await n.en(otro);
  const q = await otro.newPage();
  q.setDefaultTimeout(6000);
  await q.goto(url);
  const tocarQ = (x) => q.getByRole('button', { name: x, exact: true }).tap();
  await conGoogle(q, tocarQ, 'Ya tengo cuenta: entrar');
  await dice(q.locator('.ins-cuerpo h1'), 'Encontramos tu copia');
  await tocarQ('Seguir en este');
  await q.getByLabel('Llave de respaldo').fill('abcd');
  await tocarQ('Traer mis datos');
  await q.getByText('Faltan letras: son 16.').waitFor();
  await q.getByLabel('Llave de respaldo').fill('0'.repeat(16));
  await tocarQ('Traer mis datos');
  await q.getByText('Esa llave no abre la copia.').waitFor();
  await q.getByLabel('Llave de respaldo').fill(llave.toLowerCase());
  await tocarQ('Traer mis datos');
  await dice(q.locator('.ins-cuerpo h1'), 'Todo volvió a su sitio');
  const quedo = [await guardado(q, 'finanzas'), await guardado(q, 'animo')];
  igual([quedo[0].movimientos, quedo[1].marcas], [eran[0].movimientos, eran[1].marcas]);
  // El viejo anota algo: no pisa la copia, y lo dice.
  const copia = n.copia.contenido;
  await tocar('Inicio');
  await tocar('Ajustes');
  await sembrar(p, { finanzas: { ...eran[0], tope: 777 }, ajustes: await guardado(p, 'ajustes') });
  await p.evaluate(() => dispatchEvent(new Event('online')));
  await p.getByText('La está guardando otro celular').waitFor({ timeout: 9000 });
  igual(n.copia.contenido, copia);
  await tocar('Guardar desde este');
  await p.getByRole('dialog').getByRole('button', { name: 'Guardar desde este' }).tap();
  await p.getByText('Tu copia está al día').waitFor();
  cierto(n.copia.contenido !== copia, 'no quedó desde este');
});

prueba('sube sola cuando algo cambia, no repite, y sin internet espera', { ...CONTODO, permitirErrores: true }, async ({ p, contexto, tocar }) => {
  const n = nube();
  await n.en(contexto);
  await prender(p, tocar);
  const ya = () => p.evaluate(() => dispatchEvent(new Event('online')));
  await ya();
  await p.waitForTimeout(1800);
  igual(subidas(n).length, 1, 'subió lo mismo otra vez');
  n.sinRed = true;
  await sembrar(p, { finanzas: { ...(await guardado(p, 'finanzas')), tope: 123 }, ajustes: await guardado(p, 'ajustes') });
  await ya();
  await p.getByText('Sin conexión. Se guarda sola cuando vuelva').waitFor();
  n.sinRed = false;
  await ya();
  await p.getByText('Tu copia está al día').waitFor();
  igual(subidas(n).length, 2);
});

prueba('si la sesión se vence se renueva sola; si ya no sirve, se entra otra vez sin la llave', { ...CONTODO, permitirErrores: true }, async ({ p, contexto, tocar }) => {
  const n = nube();
  await n.en(contexto);
  n.vence = 30; // se vence enseguida: en cada llamada hay que renovarla
  await prender(p, tocar);
  cierto(n.pedidos.some((x) => x.pide?.refresh_token === 'r'), 'no la renovó');
  n.rechaza = true;
  await sembrar(p, { finanzas: { ...(await guardado(p, 'finanzas')), tope: 5 }, ajustes: await guardado(p, 'ajustes') });
  await p.evaluate(() => dispatchEvent(new Event('online')));
  await p.getByText('Hay que entrar otra vez').waitFor();
  n.rechaza = false;
  await conGoogle(p, tocar, 'Entrar otra vez');
  await dice(p.locator('.ins-cuerpo h1'), 'Tu copia ya se guarda sola');
  await tocar('Listo');
  await p.getByText('Tu copia está al día').waitFor();
});

prueba('si se arrepiente en Google, lo dice y no pasa nada', CONTODO, async ({ p, contexto, tocar }) => {
  await nube().en(contexto);
  await tocar('Ajustes');
  await tocar('Guardar en mi cuenta');
  await tocar('Continuar con Google');
  await p.locator('#no').tap();
  await p.getByText('No se pudo entrar. Vuelve a intentarlo.').waitFor();
  igual(await guardado(p, 'cuenta'), undefined);
  await tocar('Volver');
  await tocar('Guardar en mi cuenta');
});

prueba('salir, borrar la copia y borrar la cuenta no tocan lo del celular', CONTODO, async ({ p, contexto, tocar, aviso }) => {
  const n = nube();
  await n.en(contexto);
  const llave = await prender(p, tocar);
  const eran = await guardado(p, 'finanzas');
  await p.getByRole('button', { name: 'Ver mi llave de respaldo' }).tap();
  igual((await texto(p.locator('.hoja .cu-llave'))).replace(/\s/g, ''), llave);
  await tocar('Cerrar');
  await p.getByRole('button', { name: /^Salir de la cuenta/ }).tap();
  await tocar('Salir');
  await aviso('Saliste de la cuenta');
  cierto(n.copia, 'salir borró la copia');
  igual(await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('cuenta.'))), []);
  // Perdió la llave: borra esa y empieza otra.
  await conGoogle(p, tocar, 'Ya tengo una');
  await tocar('Seguir en este');
  await tocar('La perdí');
  await tocar('Borrar esa copia y empezar otra');
  await dice(p.locator('.ins-cuerpo h1'), 'Lo que va a salir de tu celular');
  igual(n.copia, null);
  await tocar('Volver');
  await prender(p, tocar).catch(() => {});
  if (!n.copia) throw new Error('no se volvió a prender');
  await p.getByRole('button', { name: 'Borrar mi cuenta' }).tap();
  await p.getByRole('dialog').getByRole('button', { name: 'Borrar mi cuenta' }).tap();
  await aviso('Cuenta borrada');
  igual([n.copia, n.cuenta], [null, false]);
  igual(await guardado(p, 'finanzas'), eran);
});

for (const [nombre, o] of [['320×568', { ancho: 320, alto: 568 }], ['390×844, oscuro', { tema: 'dark' }]])
  prueba(`todo cabe en ${nombre}`, { ...CONTODO, ...o }, async ({ p, contexto, tocar }) => {
    await nube().en(contexto);
    const mirar = async (que) => {
      await p.waitForTimeout(500);
      if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/cuenta-${o.ancho ?? 390}-${que}.png` });
      const mal = await p.evaluate(() => [...document.querySelectorAll('.app *')].filter((e) => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== 'visible' && !['INPUT', 'PATH'].includes(e.tagName)).map((e) => e.className).concat(document.documentElement.scrollWidth > innerWidth ? ['página'] : []));
      igual(mal, [], que);
    };
    await tocar('Ajustes');
    await mirar('1');
    await tocar('Guardar en mi cuenta');
    await mirar('2');
    await tocar('Continuar con Google');
    await p.locator('#si').tap();
    await p.getByRole('checkbox', { name: 'Acepto guardar mi copia en la nube.' }).tap();
    await mirar('3');
    await tocar('Seguir');
    const llave = (await texto(p.locator('.cu-llave'))).replace(/\s/g, '');
    await mirar('4');
    await tocar('Ya la guardé');
    await celda(p).fill(llave.slice(-4));
    await mirar('5');
    await tocar('Prender la copia');
    await dice(p.locator('.ins-cuerpo h1'), 'Tu copia ya se guarda sola');
    await mirar('6');
    await tocar('Listo');
    await mirar('7');
  });

await correr({ carpeta: 'dist-cuenta', aLaVez: 4 });
