/* Lo del médico, en Salud: las citas, la hoja para llevar, lo que se toma, lo que se siente, y lo que queda en Mercado, Finanzas y El almanaque. */
import { ejemplo, ejemploAlmanaque, ejemploComida, ejemploMercado, ejemploSalud } from '../ejemplo.mjs';
import { ALIMENTOS, cierto, correr, dice, enFecha, guardado, igual, prueba, texto } from './ayuda.mjs';

const SABADO = '2026-12-26';
const lleno = ejemploSalud(SABADO);
const nada = { ...lleno, movs: [], tomas: [], citas: [], remedios: [], senti: [], emergencia: { sangre: '', alergias: '', eps: '', avisar: '', telefono: '' } };
const DE_HOY = { ...enFecha(SABADO), salud: lleno };
const finanzas = ejemplo(SABADO);
const mercado = ejemploMercado(SABADO, { lista: 'vacia' });

const suyo = (p) => guardado(p, 'salud');
const suRemedio = async (p, nombre) => (await suyo(p)).remedios.find((r) => r.nombre.startsWith(nombre));
const gastos = async (p) => (await guardado(p, 'finanzas')).movimientos.filter((m) => m.categoria === 'Salud').map((m) => [m.fecha, m.monto, m.nota]);
const grande = (p) => p.locator('.contenido .sa-respuesta');
const hoja = (p) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last();
const enHoja = (p, nombre) => hoja(p).getByRole('button', { name: nombre, exact: true });
/** El renglón de algo que toma. */
const toma = (p, nombre) => p.locator('.sa-filas li').filter({ has: p.getByRole('checkbox', { name: nombre }) });
const parte = (p, titulo) => p.locator('section').filter({ has: p.getByRole('heading', { name: titulo, exact: true }) });
const alMedico = async ({ tocar }) => {
  await tocar('Abrir Salud');
  await tocar('Médico');
};

prueba('una cita se escribe como se dice, se corrige con el dedo, se borra y se deshace', { ...enFecha(SABADO), salud: nada }, async (t) => {
  const { p, tocar, aviso, sinHoja } = t;
  await alMedico(t);
  await dice(grande(p), 'Sin citas');
  await tocar('Anotar una cita');
  const campo = p.getByLabel('Con quién y cuándo');
  await enHoja(p, 'Guardar').tap();
  await p.getByText('Escribe con quién es.').waitFor();
  await campo.fill('odontología');
  await dice(p.locator('.sa-como'), 'Falta el día. Escríbelo ahí mismo, o escógelo aquí abajo.');
  await campo.fill('odontología el jueves a las 3');
  await dice(p.locator('.sa-como'), 'Odontología, el jueves, 31 de diciembre, a las 3:00 p. m.');
  igual([await p.getByLabel('El día').inputValue(), await p.getByLabel('La hora').inputValue()], ['2026-12-31', '15:00']);
  // Lo que se escoge con el dedo manda, hasta que lo escrito diga otra cosa.
  await p.getByLabel('La hora').fill('16:30');
  await campo.fill('odontología el jueves a las 3 ');
  await dice(p.locator('.sa-como'), 'Odontología, el jueves, 31 de diciembre, a las 4:30 p. m.');
  await campo.fill('odontología el jueves a las 5');
  await dice(p.locator('.sa-como'), 'Odontología, el jueves, 31 de diciembre, a las 5:00 p. m.');
  await p.getByLabel('Dónde').fill('sede norte');
  // Si se cierra sin guardar, se puede traer de vuelta.
  await tocar('Cerrar');
  await aviso('Quedó sin guardar');
  await tocar('Deshacer');
  igual([await p.getByLabel('Con quién y cuándo').inputValue(), await p.getByLabel('Dónde').inputValue()], ['odontología el jueves a las 5', 'sede norte']);
  await enHoja(p, 'Guardar').tap();
  await aviso('Cita anotada');
  await sinHoja();
  await dice(grande(p), 'Jueves 31, 5:00 p. m.');
  await dice(p.locator('.sa-bajo').first(), 'Odontología, 31 de diciembre. Sede norte. Cambiar');
  igual((await suyo(p)).citas.map(({ id: _, ...c }) => c), [{ preguntas: [], que: 'Odontología', fecha: '2026-12-31', hora: '17:00', donde: 'Sede norte' }]);

  await tocar('Cambiar');
  await p.getByRole('dialog', { name: 'Cambiar la cita' }).waitFor();
  await p.getByLabel('El día').fill('2027-01-12');
  await enHoja(p, 'Guardar').tap();
  await aviso('Quedó cambiada');
  await sinHoja();
  await dice(grande(p), 'El 12 de enero');
  await dice(p.locator('.sa-bajo').first(), 'Odontología, martes a las 5:00 p. m. Sede norte. Cambiar');
  await tocar('Cambiar');
  await tocar('Borrar la cita');
  await aviso('La cita se borró');
  await sinHoja();
  await dice(grande(p), 'Sin citas');
  await tocar('Deshacer');
  await dice(grande(p), 'El 12 de enero');
});

prueba('las otras citas y las de antes: cada una abre lo suyo', DE_HOY, async (t) => {
  const { p, tocar, aviso, sinHoja } = t;
  await alMedico(t);
  await dice(grande(p), 'Martes 29, 3:00 p. m.');
  await tocar('Otra cita');
  await p.getByLabel('Con quién y cuándo').fill('oftalmología el 3 de febrero');
  await enHoja(p, 'Guardar').tap();
  await aviso('Cita anotada');
  await sinHoja();
  await dice(grande(p), 'Martes 29, 3:00 p. m.');
  await dice(p.locator('.sa-citas li').first(), 'Oftalmología Miércoles 3 de febrero de 2027');
  await p.getByRole('button', { name: /^Oftalmología/ }).tap();
  await p.getByRole('dialog', { name: 'Oftalmología' }).waitFor();
  await tocar('Cerrar');
  await sinHoja();
  await tocar('Cambiar la cita: Oftalmología');
  await p.getByRole('dialog', { name: 'Cambiar la cita' }).waitFor();
  await tocar('Cerrar');
  await sinHoja();
  await p.getByRole('button', { name: /^Citas de antes \(1\)/ }).tap();
  await dice(p.locator('.sa-abrir + .sa-filas li'), 'Odontología Lunes 16 de noviembre, 9:30 a. m.');
});

prueba('la hoja para llevar se arma sola, lleva las preguntas, y se comparte o se imprime', { ...DE_HOY, comida: ejemploComida(SABADO, ALIMENTOS), quieto: true }, async (t) => {
  const { p, tocar, aviso, sinHoja } = t;
  await alMedico(t);
  await tocar('Ver la hoja para llevar');
  igual(await hoja(p).locator('section h3').allInnerTexts(), ['Lo que quiero preguntar', 'Lo que he sentido', 'Lo que tomo', 'Mis alergias', 'Cuánto me muevo', 'Mis medidas']);
  // Lo de Alimentación también va: lo que toma ahí y su peso.
  await dice(parte(p, 'Lo que tomo'), /Omeprazol 20 mg Una en ayunas Loratadina 10 mg Una antes de dormir Creatina 5 g/);
  await dice(parte(p, 'Mis medidas'), /Peso [\d,]+ kg El \d+ de diciembre$/);
  const pregunta = p.getByLabel('Una pregunta para la cita');
  await pregunta.fill('¿cada cuánto me hago exámenes?');
  await pregunta.press('Enter');
  await dice(hoja(p).locator('.sa-una-pregunta').nth(1), '¿Cada cuánto me hago exámenes?');
  igual(await pregunta.inputValue(), '');
  await tocar('Borrar: ¿Puedo seguir trotando?');
  await aviso('Pregunta borrada');
  igual(await hoja(p).locator('.sa-una-pregunta').count(), 1);
  await tocar('Deshacer');
  await hoja(p).locator('.sa-una-pregunta').nth(1).waitFor();

  await p.evaluate(() => {
    window.compartido = [];
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (x) => void window.compartido.push(x) });
    window.print = () => window.compartido.push('impresa');
  });
  await tocar('Compartir');
  await tocar('Imprimir');
  const [mensaje, impresa] = await p.evaluate(() => window.compartido);
  igual(impresa, 'impresa');
  const partes = mensaje.text.replace(/\u00a0/g, ' ').split('\n\n');
  igual(partes.slice(0, 2), ['Medicina general. Martes 29 de diciembre, 3:00 p. m.', 'Lo que quiero preguntar\n- ¿Puedo seguir trotando?\n- ¿Cada cuánto me hago exámenes?']);
  igual(partes.length, 7);
  // Cerrar el menú de compartir no es una falla. Si el celular no comparte, se copia.
  await p.evaluate(() => Object.defineProperty(navigator, 'share', { configurable: true, value: async () => { throw new DOMException('', 'AbortError'); } }));
  await tocar('Compartir');
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (x) => void (window.copiado = x) } });
  });
  await tocar('Compartir');
  await aviso('Hoja copiada: pégala en un mensaje');
  igual(await p.evaluate(() => window.copiado), mensaje.text);

  // En el papel va solo la hoja, en negro sobre blanco y sin botones.
  await p.emulateMedia({ media: 'print' });
  const papel = await p.evaluate(() => {
    const ve = (q) => [...document.querySelectorAll(q)].some((e) => e.checkVisibility());
    const cuerpo = document.querySelector('.sa-papel .hoja-cuerpo');
    return {
      de: ['#raiz', '.sa-papel button', '.sa-papel form', '.hoja-pie', '.aviso'].filter(ve),
      titulo: ve('.sa-papel h2'),
      colores: [getComputedStyle(cuerpo).color, getComputedStyle(document.body).backgroundColor],
      cabe: cuerpo.scrollHeight <= cuerpo.clientHeight + 1 && document.querySelector('.sa-papel').getBoundingClientRect().height >= cuerpo.scrollHeight,
    };
  });
  igual(papel, { de: [], titulo: true, colores: ['rgb(0, 0, 0)', 'rgb(255, 255, 255)'], cabe: true });
  await p.emulateMedia({ media: null });

  // Una pregunta a medio escribir no se pierde al cerrar.
  await pregunta.fill('¿Y el cole');
  await tocar('Cerrar');
  await sinHoja();
  await aviso('Quedó sin guardar');
  await tocar('Deshacer');
  igual(await p.getByLabel('Una pregunta para la cita').inputValue(), '¿Y el cole');
});

prueba('lo que toma: se marca, se descuenta, y si se marcó sin querer se devuelve', DE_HOY, async (t) => {
  const { p, tocar, aviso, sinHoja } = t;
  await alMedico(t);
  const loratadina = toma(p, /^Loratadina/);
  await dice(loratadina, /^Loratadina 10 mg Una antes de dormir 3 quedan/);
  await loratadina.getByRole('checkbox').tap();
  await dice(loratadina, /^Loratadina 10 mg Listo por hoy 2 quedan/);
  igual(await loratadina.getByRole('checkbox').getAttribute('aria-checked'), 'true');
  await loratadina.getByRole('checkbox').tap();
  await dice(loratadina, /^Loratadina 10 mg Una antes de dormir 3 quedan/);

  await parte(p, 'Lo que tomas').getByRole('button', { name: 'Agregar' }).tap();
  await enHoja(p, 'Guardar').tap();
  await p.getByText('Escribe cómo se llama.').waitFor();
  await p.getByLabel('Cómo se llama').fill('ibuprofeno 400');
  await enHoja(p, '3').tap();
  await p.getByLabel('Cuántas te quedan').fill('10');
  await enHoja(p, 'Guardar').tap();
  await aviso('Ibuprofeno 400 quedó en tu lista');
  await sinHoja();
  const ibuprofeno = toma(p, /^Ibuprofeno/);
  await dice(ibuprofeno, /^Ibuprofeno 400 3 al día 10 quedan/);
  for (const [va, quedan] of [['Hoy llevas 1 de 3', 9], ['Hoy llevas 2 de 3', 8], ['Listo por hoy', 7], ['Hoy llevas 2 de 3', 8]]) {
    await ibuprofeno.getByRole('checkbox').tap();
    await dice(ibuprofeno, new RegExp(`${va} ${quedan} quedan`));
  }
  igual(await ibuprofeno.getByRole('checkbox').getAttribute('aria-checked'), 'mixed');

  // Unas gotas no se cuentan.
  await ibuprofeno.getByRole('button', { name: /^Cambiar Ibuprofeno/ }).tap();
  await p.getByRole('dialog', { name: 'Cambiar lo que tomas' }).waitFor();
  await hoja(p).getByRole('switch').tap();
  await p.getByText('Para unas gotas o un jarabe, déjalo así.').waitFor();
  await enHoja(p, 'Guardar').tap();
  await aviso('Quedó cambiado');
  await sinHoja();
  await dice(ibuprofeno, '2 Ibuprofeno 400 Hoy llevas 2 de 3');
  await ibuprofeno.getByRole('button', { name: 'Cambiar Ibuprofeno 400' }).tap();
  await tocar('Quitar de la lista');
  await aviso('Ibuprofeno 400 ya no está en tu lista');
  await sinHoja();
  igual((await suyo(p)).remedios.length, 2);
});

prueba('sin Mercado ni Finanzas no los ofrece, y comprar más se suma aquí', DE_HOY, async (t) => {
  const { p, tocar, aviso, sinHoja } = t;
  await alMedico(t);
  const loratadina = toma(p, /^Loratadina/);
  igual(await loratadina.locator('.sa-acaba').innerText(), 'Compré más');
  await loratadina.getByRole('button', { name: 'Compré más' }).tap();
  await dice(hoja(p).locator('.hoja-cabeza'), /¿Cuántas compraste\? Loratadina 10 mg\. Te quedaban 3\./);
  igual(await hoja(p).getByText('¿Cuánto costó?').count(), 0);
  await p.getByRole('textbox', { name: 'Cuántas compraste' }).fill('20');
  await tocar('Sumar 20');
  await aviso('Ahora te quedan 23');
  await sinHoja();
  await dice(loratadina, 'Loratadina 10 mg Una antes de dormir 23 quedan');
  await tocar('Deshacer');
  await dice(loratadina, /3 quedan Compré más$/);
});

prueba('lo que se acaba se pide en Mercado y, al comprarlo allá, Salud pregunta si suma las nuevas', { ...DE_HOY, mercado, datos: finanzas }, async (t) => {
  const { p, tocar, aviso, sinHoja, atras } = t;
  await alMedico(t);
  const loratadina = toma(p, /^Loratadina/);
  await loratadina.getByRole('button', { name: 'Pedir en Mercado' }).tap();
  await aviso('Loratadina 10 mg quedó en tu lista de Mercado');
  await dice(loratadina.locator('.sa-acaba'), 'En tu lista de Mercado. Compré más');
  await tocar('Deshacer');
  await loratadina.getByRole('button', { name: 'Pedir en Mercado' }).waitFor();
  igual((await guardado(p, 'mercado')).cosas.filter((c) => c.lista).length, 0);
  await loratadina.getByRole('button', { name: 'Pedir en Mercado' }).tap();
  await dice(loratadina.locator('.sa-acaba'), /^En tu lista/);
  await atras();
  await atras();
  await tocar('Abrir Mercado');
  const renglon = p.locator('.renglon').filter({ hasText: 'Loratadina 10 mg' });
  await dice(renglon, /Loratadina 10 mg 1 caja/);
  await renglon.getByRole('checkbox').tap();
  await tocar('Terminar');
  await p.getByLabel('Lo que pagaste').fill('18000');
  await tocar('Guardar y anotar el gasto');
  await sinHoja();
  await atras();
  await alMedico(t);
  await dice(loratadina.locator('.sa-acaba'), 'Ya lo compraste. Sumar las nuevas');
  await tocar('Sumar las nuevas');
  await tocar('Sumar 30');
  await aviso('Ahora te quedan 33');
  await sinHoja();
  await dice(loratadina, 'Loratadina 10 mg Una antes de dormir 33 quedan');
  igual((await suRemedio(p, 'Loratadina')).pedido, '');
});

prueba('lo que costó la cita o el remedio queda en Finanzas, sin decir de qué, y se deshace en los dos', { ...DE_HOY, datos: finanzas, salud: { ...lleno, citas: [...lleno.citas, { id: 'hoy', que: 'Psicología', fecha: SABADO, hora: '08:00', donde: '', preguntas: [] }] } }, async (t) => {
  const { p, tocar, aviso, sinHoja, teclear } = t;
  const antes = await gastos(p);
  await alMedico(t);
  await dice(p.locator('.sa-costo'), '¿Costó algo la cita de Psicología? Anotar cuánto');
  await tocar('Anotar cuánto');
  await dice(hoja(p).locator('.hoja-cabeza'), /¿Cuánto costó\? Queda en Finanzas, como un gasto de Salud\./);
  await teclear('4700');
  await tocar('Listo');
  await aviso('El gasto quedó en Finanzas');
  await sinHoja();
  igual((await gastos(p)).filter((g) => !antes.some((a) => a.join() === g.join())), [[SABADO, 4700, 'Cita médica']]);
  await p.locator('.sa-costo').waitFor({ state: 'detached' });
  await tocar('Deshacer');
  await p.locator('.sa-costo').waitFor();
  igual(await gastos(p), antes);

  await toma(p, /^Loratadina/).getByRole('button', { name: 'Compré más' }).tap();
  await hoja(p).getByRole('button', { name: /^¿Cuánto costó\?/ }).tap();
  await teclear('18000');
  await tocar('Listo');
  await dice(hoja(p).locator('.sa-costo-fila'), '$ 18.000 Queda en Finanzas');
  await tocar('Sumar 30');
  await aviso('Ahora te quedan 33. El gasto quedó en Finanzas');
  await sinHoja();
  igual((await gastos(p)).filter((g) => !antes.some((a) => a.join() === g.join())), [[SABADO, 18_000, 'Droguería']]);
  cierto(!JSON.stringify(await guardado(p, 'finanzas')).match(/Loratadina|Psicolog/), 'Finanzas dice de qué fue');
  await tocar('Deshacer');
  await dice(toma(p, /^Loratadina/), /3 quedan/);
  igual(await gastos(p), antes);
});

prueba('lo que ha sentido: se anota en su renglón, no se pierde a medias, se corrige y se borra', { ...DE_HOY, salud: { ...lleno, senti: Array.from({ length: 7 }, (_, i) => ({ id: `s${i}`, fecha: `2026-12-1${i}`, que: `Cosa ${i}` })) } }, async (t) => {
  const { p, tocar, aviso, sinHoja } = t;
  await alMedico(t);
  const filas = parte(p, 'Lo que has sentido').locator('li');
  igual(await filas.count(), 4);
  await tocar(/^Ver todo \(7\)/);
  igual(await filas.count(), 7);
  const campo = p.getByLabel('Lo que sientes');
  await campo.fill('me duele la rodilla');
  // Sin anotarlo, se va a otra parte y sigue ahí.
  await tocar('Volver');
  await tocar('Médico');
  igual(await campo.inputValue(), 'me duele la rodilla');
  await campo.press('Enter');
  await aviso('Quedó anotado para tu próxima cita');
  await dice(filas.first(), 'Hoy Me duele la rodilla');
  igual([await campo.inputValue(), await p.evaluate(() => document.activeElement.tagName)], ['', 'BODY']);
  await filas.first().getByRole('button').tap();
  await p.getByLabel('Qué sentiste').fill('me duele la rodilla izquierda');
  await p.getByLabel('El día').fill('2026-12-25');
  await enHoja(p, 'Guardar').tap();
  await aviso('Quedó corregido');
  await sinHoja();
  await dice(filas.first(), 'Ayer Me duele la rodilla izquierda');
  await filas.first().getByRole('button').tap();
  await enHoja(p, 'Borrar').tap();
  await aviso('Quedó borrado');
  await sinHoja();
  await dice(filas.first(), '16 de diciembre Cosa 6');
});

prueba('en una emergencia: se llena, se llama con un toque y se cambia', { ...enFecha(SABADO), salud: nada }, async (t) => {
  const { p, tocar, aviso, sinHoja } = t;
  await alMedico(t);
  await tocar('Llenar');
  await tocar('O−');
  await p.getByLabel('Alergias').fill('penicilina');
  await p.getByLabel('Avisar a').fill('ana');
  await p.getByLabel('Su teléfono').fill('(300) 000 0000');
  await enHoja(p, 'Guardar').tap();
  await aviso('Quedó guardado');
  await sinHoja();
  await dice(p.locator('.sa-datos'), 'Sangre O− Alergias Penicilina Avisar a Ana (300) 000 0000');
  const llamar = p.getByRole('link', { name: 'Llamar a Ana: (300) 000 0000' });
  igual(await llamar.getAttribute('href'), 'tel:3000000000');
  await parte(p, 'En una emergencia').getByRole('button', { name: 'Cambiar' }).tap();
  // El mismo toque la quita: no todos la saben.
  await tocar('O−');
  await enHoja(p, 'Guardar').tap();
  await sinHoja();
  await dice(p.locator('.sa-datos'), 'Alergias Penicilina Avisar a Ana (300) 000 0000');
});

prueba('la cita sale en Inicio y en El almanaque a su hora, sin decir con quién, y de allá se llega y se vuelve', { ...enFecha('2026-12-29', '09:00'), salud: lleno, almanaque: ejemploAlmanaque('2026-12-29', { pesado: false }) }, async (t) => {
  const { p, tocar, atras } = t;
  await dice(p.locator('.tarjeta-modulo.modulo-salud > p'), 'Hoy tienes una cita a las 3:00 p. m.');
  cierto(!(await texto(p.locator('.contenido'))).includes('Medicina'), 'en Inicio dice con quién es la cita');
  await tocar('Abrir El almanaque');
  const cita = p.getByRole('button', { name: /^Tienes una cita.*3:00.*Ver en Salud$/ }).first();
  await cita.waitFor();
  await cita.tap();
  await dice(grande(p), 'Hoy, 3:00 p. m.');
  await tocar('Volver');
  await cita.waitFor();
  await cita.tap();
  await dice(grande(p), 'Hoy, 3:00 p. m.');
  await atras();
  await cita.waitFor();
});

prueba('desde Salud, «atrás» y la flecha llevan de Médico a Cómo voy; y con el movimiento apagado se ve todo', { ...DE_HOY, quieto: true }, async (t) => {
  const { p, tocar, atras } = t;
  await alMedico(t);
  await atras();
  await dice(grande(p), 'Sí, en tres de cuatro');
  await tocar('Médico');
  await dice(grande(p), 'Martes 29, 3:00 p. m.');
  await tocar('Volver');
  await dice(grande(p), 'Sí, en tres de cuatro');
  await tocar('Volver');
  await p.locator('.tarjeta-modulo.modulo-salud').waitFor();
});

await correr();
