/* Las instrucciones de la primera vez (src/piezas/Instrucciones.tsx), con las de Salud. */
import { ejemploSalud } from '../ejemplo.mjs';
import { cierto, correr, dice, enFecha, guardado, igual, prueba, texto } from './ayuda.mjs';

const SABADO = '2026-12-26';
const ajustes = { version: 1, nombre: '', modulos: ['salud', 'habitos'], instrucciones: [], desde: `${SABADO}T12:00:00.000Z`, ultimaCopia: `${SABADO}T12:00:00.000Z` };
const nuevo = { ajustes, ...enFecha(SABADO) };

const titulo = (p) => p.locator('.ins-cuerpo h1');
const vistas = async (p) => (await guardado(p, 'ajustes')).instrucciones ?? [];
const enSalud = (p) => p.getByRole('navigation', { name: 'Secciones de Salud' }).waitFor();
const parte = (p) => p.locator('.ins-cuenta strong');
const hasta = async ({ p, tocar }, cual) => {
  for (const [boton, sigue] of [['Siguiente', '¿Cuánto te quieres mover?'], ['Siguiente', 'Cada noche es una luna'], ['Siguiente', 'Antes de empezar'], ['Entendido', 'Dónde está cada cosa']]) {
    await tocar(boton);
    await dice(titulo(p), sigue);
    if (sigue === cual) return;
  }
};

prueba('la primera vez enseñan Salud, y lo que se escoge queda puesto', nuevo, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Salud');
  await dice(titulo(p), 'Escribe como hablas');
  await dice(p.locator('.rg-entendi'), 'Caminar Hoy 40 min');
  await tocar('Ayer nadé media hora');
  await dice(p.locator('.rg-entendi'), 'Nadar Ayer 30 min');
  await p.getByRole('textbox').fill('troté 20 minutos y pilates una hora');
  await dice(p.locator('.rg-entendi'), 'Trotar Hoy 20 min Pilates Hoy 60 min');
  await tocar('Siguiente');
  igual(await p.getByRole('radio', { checked: true }).count(), 1);
  await p.getByRole('radio', { name: /Voy empezando/ }).tap();
  await tocar('Siguiente');
  await dice(p.locator('.ins-noches .ins-nota'), 'Para dormir 7 horas, tienes que dormirte a las 11:00 p. m.');
  await tocar('Sumar 15 minutos');
  await dice(p.locator('.ins-noches .ins-nota'), 'Para dormir 7 horas, tienes que dormirte a las 11:15 p. m.');
  await tocar('Siguiente');
  await dice(titulo(p), 'Antes de empezar');
  cierto(/123/.test(await texto(p.locator('.ins-importante'))), 'no dice a dónde llamar');
  igual(await p.getByRole('button', { name: 'Saltar' }).count(), 0, 'lo importante se puede saltar');
  await tocar('Entendido');
  igual(await vistas(p), [], 'todavía no ha terminado');
  await tocar('Entrar a Salud');
  await enSalud(p);
  await dice(p.locator('.contenido'), /Meta de la semana: 60 minutos/);
  const d = await guardado(p, 'salud');
  igual([d.meta, d.sueno, d.movs], [60, { meta: 420, levanta: 375 }, []], 'lo que quedó guardado');
  igual(await vistas(p), ['salud']);
  // La segunda vez se entra derecho, y desde Ajustes se vuelven a ver sin cambiar nada.
  await tocar('Volver');
  await tocar('Abrir Salud');
  await enSalud(p);
  await tocar('Volver');
  await tocar('Ajustes');
  await tocar('Cómo funciona Salud');
  await tocar('Ver las instrucciones');
  await sinHoja();
  await dice(titulo(p), 'Escribe como hablas');
  await tocar('Siguiente');
  igual(await texto(p.getByRole('radio', { checked: true })), 'Voy empezando 12 minutos, 5 días 60 min');
  await tocar('Saltar');
  await tocar('Entendido, entrar');
  await enSalud(p);
  igual(await guardado(p, 'salud'), d, 'verlas otra vez cambió algo');
});

prueba('«Saltar» pasa por lo importante, y no guarda nada', nuevo, async ({ p, tocar, atras }) => {
  await tocar('Abrir Salud');
  await tocar('Saltar');
  await dice(titulo(p), 'Antes de empezar');
  // «Atrás» devuelve a donde se saltó.
  await atras();
  await dice(titulo(p), 'Escribe como hablas');
  await tocar('Saltar');
  await tocar('Entendido, entrar');
  await enSalud(p);
  igual(await guardado(p, 'salud'), undefined);
  igual(await vistas(p), ['salud']);
  await atras();
  await p.getByRole('button', { name: 'Abrir Salud' }).waitFor();
});

prueba('«atrás» devuelve un paso, y si se sale a la mitad vuelven a salir', nuevo, async (t) => {
  const { p, tocar, atras } = t;
  await tocar('Abrir Salud');
  await hasta(t, 'Cada noche es una luna');
  await atras();
  await dice(titulo(p), '¿Cuánto te quieres mover?');
  await tocar('Paso anterior');
  await dice(titulo(p), 'Escribe como hablas');
  await atras();
  await p.getByRole('button', { name: 'Abrir Salud' }).waitFor();
  igual(await vistas(p), []);
  await tocar('Abrir Salud');
  await dice(titulo(p), 'Escribe como hablas');
  await tocar('Volver');
  await p.getByRole('button', { name: 'Abrir Salud' }).waitFor();
});

prueba('no interrumpen a quien ya tiene algo anotado', { ...nuevo, salud: ejemploSalud(SABADO) }, async ({ p, tocar }) => {
  await tocar('Abrir Salud');
  await enSalud(p);
  igual(await titulo(p).count(), 0);
});

prueba('en la última hoja, un dedo toca los botones solo hasta que la persona toque uno', nuevo, async (t) => {
  const { p, tocar } = t;
  await tocar('Abrir Salud');
  await hasta(t, 'Dónde está cada cosa');
  igual(await texto(parte(p)), 'Cómo voy');
  await dice(parte(p), 'Registros');
  igual(await p.locator('.ins-cuenta').getAttribute('aria-live'), 'off', 'lo que cambia solo se leería en voz alta');
  await tocar('Info');
  await dice(parte(p), 'Info');
  igual(await p.locator('.ins-dedo').count(), 0, 'el dedo sigue ahí');
  await p.waitForTimeout(4600); // lo que tardaría en tocar la que sigue
  igual(await texto(parte(p)), 'Info', 'cambió sola después de tocarla');
});

prueba('el dedo las toca todas si nadie lo interrumpe', nuevo, async (t) => {
  const { p, tocar } = t;
  await tocar('Abrir Salud');
  await hasta(t, 'Dónde está cada cosa');
  for (const x of ['Registros', 'Anotar', 'Sueño', 'Info']) {
    await p.waitForFunction((x) => document.querySelector('.ins-cuenta strong').textContent === x, x, { timeout: 9000 });
  }
});

prueba('si el celular pide menos movimiento, el dedo queda quieto señalando una', { ...nuevo, quieto: true }, async (t) => {
  const { p, tocar } = t;
  await tocar('Abrir Salud');
  await hasta(t, 'Dónde está cada cosa');
  await p.waitForTimeout(2500);
  igual(await texto(parte(p)), 'Cómo voy', 'cambió sola');
  const [d, b] = await Promise.all([p.locator('.ins-dedo').boundingBox(), p.getByRole('button', { name: 'Registros' }).boundingBox()]);
  cierto(d.x + 16 > b.x && d.x + 16 < b.x + b.width && d.y > b.y && d.y < b.y + b.height, `el dedo no señala Registros: ${JSON.stringify([d, b])}`);
  igual(await p.locator('.ins-dedo').evaluate((e) => getComputedStyle(e).opacity), '1');
  await tocar('Registros');
  igual(await p.locator('.ins-dedo').count(), 0);
});

prueba('en un celular pequeño, lo importante se lee completo antes de entrar', { ...nuevo, ancho: 320, alto: 568 }, async ({ p, tocar }) => {
  await tocar('Abrir Salud');
  await tocar('Saltar');
  await dice(titulo(p), 'Antes de empezar');
  const entrar = p.getByRole('button', { name: 'Entendido, entrar' });
  await dice(p.locator('.ins-pie'), 'Seguir leyendo');
  for (let i = 0; i < 6 && !(await entrar.count()); i++) {
    await tocar('Seguir leyendo');
    await p.waitForTimeout(500);
  }
  cierto(await p.locator('.ins-importante li').last().evaluate((e) => e.getBoundingClientRect().bottom <= document.querySelector('.ins-pie').getBoundingClientRect().top + 24), 'lo último no se alcanzó a ver');
  await entrar.tap();
  await enSalud(p);
});

await correr();
