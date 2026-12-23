/* Usar Alimentación como lo haría una persona: empezar, anotar, corregir, metas, peso, agua y suplementos. */
import { readFile } from 'node:fs/promises';
import { ejemploComida } from '../ejemplo.mjs';
import { ALIMENTOS, cierto, correr, dice, girar, guardado, HOY, igual, prueba, texto } from './ayuda.mjs';

const lleno = { comida: ejemploComida(HOY, ALIMENTOS) };
const SIN_ANOTAR = {
  version: 1, permiso: '2026-12-01T12:00:00.000Z', permisoPeso: '', cuerpo: null, metaKcal: null, metaAguaMl: null,
  registros: [], propios: [], agua: {}, pesos: {}, suplementos: [], tomas: {},
};
/** Ya pasó por el comienzo y no ha anotado nada, ni tiene meta. */
const vacio = { comida: SIN_ANOTAR };
const anotando = { comida: SIN_ANOTAR, ruta: '/?abrir=comida' };
/** Acaba de agregar el módulo. */
const nuevo = { ajustes: { version: 1, modulos: ['alimentacion'], desde: '', ultimaCopia: '' } };

const dia = (cuantos) => new Date(Date.parse(HOY) + cuantos * 86_400_000).toISOString().slice(0, 10);
const redondo = (n) => new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Math.round(n));
const suma = (registros) => registros.reduce((t, r) => t + r.kcal, 0);
const datos = (p) => guardado(p, 'alimentacion');
const ir = (p, n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap();
const buscador = (p) => p.getByRole('searchbox', { name: 'Buscar un alimento' });
const comida = (p, nombre) => p.getByRole('article', { name: nombre, exact: true });
const alimento = (id) => ALIMENTOS.find((a) => a.id === id);
/** Las hojas abiertas, sin contar la que va saliendo. */
const hojas = (p) => p.locator('.hoja-fondo:not(.saliendo) .hoja');
const ponerEnPie = (p) => hojas(p).last().locator('.hoja-pie button').last().tap();
/** Las calorías comidas: a la izquierda del aguacate, o en la semilla si no hay meta. */
const comido = (p) => p.locator('.av-resumen-lado strong, .av-medidor-numero').first();
const meta = (p) => p.locator('.av-resumen-lado strong').last();
const titulo = (p) => p.locator('main h1');
const escogido = (p) => p.locator('.av-semana-dias button[aria-pressed="true"] .av-dia-numero');

const ANIO = Number(HOY.slice(0, 4));
const EDAD = ANIO - 1990 - (HOY.slice(5) < '06-15' ? 1 : 0);
/** Mifflin-St Jeor, hecha aparte: mujer de 165 cm nacida el 15 de junio de 1990, ejercicio ligero (×1,375) y un 20 % menos para bajar. */
const metaDe = (kg) => redondo(Math.max(1200, (10 * kg + 6.25 * 165 - 5 * EDAD - 161) * 1.375 * 0.8));

/** Responde las preguntas del cuerpo, desde el sexo hasta el objetivo. */
async function responder(p, { tocar, opcion }) {
  await opcion('Mujer');
  await p.getByText('Tienes 25 años').waitFor(); // las ruedas empiezan el 1 de enero de hace 25 años
  // Quien todavía no cumple 18 no puede seguir.
  await girar(p, 'Mes', 'diciembre');
  await girar(p, 'Día', 31);
  await girar(p, 'Año', ANIO - 18);
  if (HOY.slice(5) !== '12-31') {
    await p.getByText('La fórmula es para mayores de 18 años').waitFor();
    cierto(await p.getByRole('button', { name: 'Siguiente' }).isDisabled(), 'deja seguir a un menor de edad');
  }
  await girar(p, 'Año', 1990);
  await girar(p, 'Mes', 'junio'); // de un mes de 31 días a uno de 30: el día se acomoda
  await girar(p, 'Día', 15);
  await p.getByText(`Tienes ${EDAD} años`).waitFor();
  await tocar('Siguiente');
  await girar(p, 'Altura en centímetros', 165);
  await p.getByText('1,65 m').waitFor();
  await tocar('Siguiente');
  await girar(p, 'Kilos', 62);
  await girar(p, 'Décimas de kilo', ',5');
  await tocar('Siguiente');
  await opcion(/^1 o 2 días por semana/);
  await opcion(/^Bajar de peso/);
}

prueba('el comienzo paso a paso: nada se guarda hasta el final, y queda el diario con la meta', nuevo, async ({ p, tocar, boton, opcion }) => {
  await tocar('Abrir Alimentación');
  await boton('Crear mi perfil').waitFor();
  igual(await p.locator('nav').count(), 0, 'barra de abajo');
  await tocar('Crear mi perfil');
  const nombre = p.getByRole('textbox', { name: 'Tu nombre' });
  cierto(await nombre.evaluate((e) => e === document.activeElement), 'el nombre no quedó listo para escribir');
  await nombre.fill('  Lucía ');
  await tocar('Siguiente');
  await responder(p, { tocar, opcion });
  await p.getByRole('heading', { name: 'Lucía, esta es tu meta diaria' }).waitFor();
  await dice(p.locator('.av-cifra-meta strong'), metaDe(62.5));
  // «Paso anterior» y «atrás» devuelven un paso sin perder lo escogido.
  await tocar('Paso anterior');
  igual(await p.getByRole('radio', { name: /^Bajar de peso/ }).getAttribute('aria-checked'), 'true');
  await p.goBack();
  await p.getByRole('radiogroup', { name: 'Ejercicio' }).waitFor();
  await tocar('Siguiente');
  await p.getByRole('radiogroup', { name: 'Objetivo' }).waitFor();
  await tocar('Siguiente');
  await p.getByRole('button', { name: 'Empezar a registrar' }).waitFor();
  igual([await datos(p), (await guardado(p, 'ajustes')).nombre], [undefined, undefined], 'guardó algo antes de terminar');
  await tocar('Empezar a registrar');
  await dice(titulo(p), /^Buen(os días|as tardes|as noches), Lucía$/);
  await dice(meta(p), metaDe(62.5));
  const d = await datos(p);
  cierto(Math.abs(Date.now() - Date.parse(d.permiso)) < 60_000, 'no quedó anotado cuándo empezó');
  igual(d.cuerpo, { sexo: 'mujer', nacimiento: '1990-06-15', alturaCm: 165, pesoKg: 62.5, actividad: 'ligero', objetivo: 'bajar', ritmo: 'despacio' });
  igual([d.pesos, d.metaKcal, d.permisoPeso !== ''], [{ [HOY]: 62.5 }, null, true]);
  await p.reload();
  await tocar('Abrir Alimentación');
  await comido(p).waitFor();
});

prueba('se puede empezar sin dar datos del cuerpo, y salirse sin dejar nada', nuevo, async ({ p, tocar, boton }) => {
  await tocar('Abrir Alimentación');
  await tocar('Volver a Inicio');
  await p.locator('#t-alimentacion').waitFor();
  await tocar('Anotar');
  await tocar('Crear mi perfil');
  await tocar('Siguiente'); // el nombre es opcional
  await p.getByRole('heading', { name: '¿Cuál es tu sexo?' }).waitFor();
  await p.goBack();
  await p.getByRole('heading', { name: '¿Cómo te llamas?' }).waitFor();
  await p.goBack();
  await boton('Crear mi perfil').waitFor();
  await p.goBack();
  await p.locator('#t-alimentacion').waitFor();
  igual(await datos(p), undefined);
  await tocar('Abrir Alimentación');
  await tocar('Crear mi perfil');
  await tocar('Siguiente');
  cierto(await boton('Siguiente').isDisabled(), 'deja seguir sin escoger');
  await tocar('Prefiero poner mi meta a mano');
  await p.getByLabel('Calorías al día').fill('2100');
  await tocar('Guardar');
  await p.getByRole('img', { name: 'Te quedan 2.100 de 2.100 kilocalorías' }).waitFor();
  const d = await datos(p);
  igual([d.metaKcal, d.cuerpo, d.pesos, d.permisoPeso, d.permiso !== ''], [2100, null, {}, '', true]);
});

prueba('subir de peso pregunta el ritmo, y dice cuánto más se come', nuevo, async ({ p, tocar, opcion }) => {
  await tocar('Abrir Alimentación');
  await tocar('Crear mi perfil');
  await tocar('Siguiente');
  await opcion('Hombre');
  for (const pregunta of ['¿Cuándo naciste?', '¿Cuánto mides?', '¿Cuánto pesas hoy?']) {
    await p.getByRole('heading', { name: pregunta }).waitFor();
    await tocar('Siguiente');
  }
  await opcion(/^3 a 5 días/);
  await opcion(/^Subir de peso/);
  await p.getByRole('heading', { name: '¿Qué tan rápido quieres subir?' }).waitFor();
  await opcion(/^Más rápido/);
  // Hombre de 172 cm y 70 kg, de 25 años: ejercicio moderado (×1,55) y un 20 % más.
  const gasto = (10 * 70 + 6.25 * 172 - 5 * 25 + 5) * 1.55;
  await dice(p.locator('.av-cifra-meta strong'), redondo(gasto * 1.2));
  await p.getByText(`Para subir más rápido, comes un 20 % más (unas ${redondo(Math.round((Math.round(gasto) * 0.2) / 10) * 10)} kcal).`).waitFor();
  await tocar('Empezar a registrar');
  await comido(p).waitFor();
  igual((await datos(p)).cuerpo.ritmo, 'rapido');
});

prueba('con el «+» cada toque cuenta, y se deshace el último', vacio, async ({ p, tocar, aviso }) => {
  const pie = p.locator('.av-agregar-pie span');
  await tocar('Abrir Alimentación');
  await tocar('Agregar al almuerzo');
  await dice(p.getByRole('dialog', { name: 'Agregar alimento' }).locator('h1'), 'Agregar al almuerzo');
  igual(await p.getByRole('radio', { name: 'Almuerzo' }).getAttribute('aria-checked'), 'true');
  await dice(pie, 'Nada todavía');
  await buscador(p).fill('sancocho');
  await p.locator('.av-boton-rapido').first().evaluate((b) => {
    b.click();
    b.click();
    b.click();
  });
  await dice(pie, /^3 alimentos, /);
  await aviso('agregado al almuerzo');
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  const { registros } = await datos(p);
  const a = alimento(registros[0].alimentoId);
  const [porcion] = a.porciones;
  igual(registros.length, 2);
  for (const { id: _, ...r } of registros) {
    const parte = (n) => a[n] * (porcion.gramos / 100);
    igual(r, {
      fecha: HOY, comida: 'almuerzo', alimentoId: a.id, nombre: a.nombre, porcion: porcion.nombre, cantidad: 1, gramos: porcion.gramos,
      kcal: parte('kcal'), proteinas: parte('proteinas'), carbohidratos: parte('carbohidratos'), grasas: parte('grasas'),
    });
  }
  await dice(pie, `2 alimentos, ${redondo(suma(registros))} kcal`);
  await tocar('Listo');
  await dice(comida(p, 'Almuerzo').locator('.av-comida-titulo p'), `${redondo(suma(registros))} kcal`);
  await dice(comido(p), redondo(suma(registros)));
});

prueba('la porción y la cantidad: con botones, escritas y en gramos', anotando, async ({ p, tocar, boton, opcion, aviso, sinHoja }) => {
  const a = alimento('arepa-blanca');
  const delgada = a.porciones.find((x) => x.nombre === 'arepa delgada').gramos;
  const total = hojas(p).locator('.av-aporte-total strong');
  await opcion('Cena');
  await buscador(p).fill('arepa blanca');
  await p.locator('.av-fila-alimento-info').first().tap();
  await opcion(/^arepa delgada/);
  await tocar('Más');
  const campo = p.getByLabel('Cantidad de arepas delgadas');
  igual(await campo.inputValue(), '1,5');
  await campo.fill('2.25');
  igual(await campo.inputValue(), '2,25');
  await dice(total, redondo((a.kcal * 2.25 * delgada) / 100));
  // Con una cantidad que no sirve no se puede agregar.
  const agregar = hojas(p).getByRole('button', { name: 'Agregar a la cena' });
  for (const [escrito, sirve] of [['', false], ['0', false], ['51', false], ['50', true]]) {
    await campo.fill(escrito);
    igual(await agregar.isEnabled(), sirve, `con «${escrito}»`);
    igual(await p.getByText('Lo máximo es 50 porciones.').count(), escrito === '51' ? 1 : 0);
  }
  await tocar('1½');
  igual([await campo.inputValue(), await boton('1½').getAttribute('aria-pressed')], ['1,5', 'true']);
  await campo.fill('2,25');
  await opcion('En gramos');
  const gramos = p.getByRole('textbox', { name: /^Gramos/ });
  igual(await gramos.inputValue(), String(Math.round(2.25 * delgada)));
  await tocar('100 g');
  await tocar('Menos');
  igual(await gramos.inputValue(), '90');
  await dice(total, redondo(a.kcal * 0.9));
  // Tres toques seguidos guardan una sola vez.
  await agregar.evaluate((b) => {
    b.click();
    b.click();
    b.click();
  });
  await aviso('Arepa blanca: agregado a la cena');
  await sinHoja();
  const { registros } = await datos(p);
  igual(registros.map((r) => [r.comida, r.porcion, r.cantidad, r.gramos, r.kcal]), [['cena', 'g', 90, 90, a.kcal * 0.9]]);
  await tocar('Listo');
  await dice(comida(p, 'Cena').locator('.av-registro-cantidad'), '90 g');
});

prueba('cambiar, pasar de comida y quitar lo anotado, y deshacerlo', lleno, async ({ p, tocar, opcion, aviso, sinHoja }) => {
  const eran = await datos(p);
  await tocar('Abrir Alimentación');
  await comida(p, 'Desayuno').locator('.av-registros button').first().tap();
  await tocar('2');
  await opcion('Cena');
  await tocar('Guardar cambios');
  await aviso('Cambios guardados');
  await sinHoja();
  const primero = eran.registros.find((r) => r.fecha === HOY && r.comida === 'desayuno');
  const cambio = (await datos(p)).registros.find((r) => r.id === primero.id);
  igual([cambio.comida, cambio.cantidad, cambio.gramos], ['cena', 2, primero.gramos * 2]);
  await comida(p, 'Cena').getByText(primero.nombre).waitFor();
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), eran);
  await comida(p, 'Almuerzo').locator('.av-registros button').last().tap();
  await tocar('Quitar del diario');
  await aviso('quitado del diario');
  await sinHoja();
  igual((await datos(p)).registros.length, eran.registros.length - 1);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), eran);
});

prueba('copiar lo de ayer trae lo mismo, y se puede deshacer', lleno, async ({ p, tocar, aviso }) => {
  const eran = await datos(p);
  const sinId = (l) => l.map(({ id: _, fecha: __, ...r }) => r);
  const deAyer = eran.registros.filter((r) => r.fecha === dia(-1) && r.comida === 'cena');
  await tocar('Abrir Alimentación');
  // Donde ya hay algo anotado no se ofrece. Donde no, dice qué copia.
  igual(await comida(p, 'Almuerzo').locator('.av-boton-copiar').count(), 0);
  const copiar = comida(p, 'Cena').locator('.av-boton-copiar');
  await dice(copiar, new RegExp(`^Copiar lo de ayer ${deAyer[0].nombre}`));
  await copiar.tap();
  await aviso('Cena: copiado del día anterior');
  const ahora = (await datos(p)).registros;
  igual(sinId(ahora.filter((r) => r.fecha === HOY && r.comida === 'cena')), sinId(deAyer));
  igual(new Set(ahora.map((r) => r.id)).size, ahora.length, 'ids repetidos');
  await dice(comido(p), redondo(suma(ahora.filter((r) => r.fecha === HOY))));
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), eran);
});

prueba('la semana: ver otro día, anotar en él y volver a hoy', lleno, async ({ p, tocar }) => {
  const { registros } = await datos(p);
  const kcalDe = (f, l = registros) => redondo(suma(l.filter((r) => r.fecha === f)));
  await tocar('Abrir Alimentación');
  await dice(comido(p), kcalDe(HOY));
  const hace7 = dia(-7);
  await tocar('Semana anterior');
  await dice(escogido(p), Number(hace7.slice(8)));
  await dice(comido(p), kcalDe(hace7));
  // Un día sin nada no lleva punto.
  await tocar('Semana anterior');
  await dice(escogido(p), Number(dia(-14).slice(8)));
  const conPunto = await p.locator('.av-semana-dias button').evaluateAll((l) => l.map((b) => [Number(b.querySelector('.av-dia-numero').textContent), /con registros/.test(b.getAttribute('aria-label'))]));
  const anotados = new Set(registros.map((r) => r.fecha));
  const lunes = dia(-14 - ((new Date(dia(-14)).getUTCDay() + 6) % 7));
  igual(conPunto, Array.from({ length: 7 }, (_, i) => new Date(Date.parse(lunes) + i * 86_400_000).toISOString().slice(0, 10)).map((f) => [Number(f.slice(8)), anotados.has(f)]));
  await tocar('Semana siguiente');
  await tocar('Agregar a los snacks');
  await dice(p.getByRole('dialog').locator('h1'), /^Agregar a los snacks ?Del \d+ de /);
  await p.locator('.av-boton-rapido').first().tap();
  await p.locator('.aviso').waitFor();
  await tocar('Listo');
  await dice(escogido(p), Number(hace7.slice(8)));
  const ahora = (await datos(p)).registros;
  igual([ahora.at(-1).fecha, ahora.at(-1).comida], [hace7, 'snacks']);
  await dice(comido(p), kcalDe(hace7, ahora));
  await tocar('Ir a hoy');
  await dice(escogido(p), Number(HOY.slice(8)));
  await dice(comido(p), kcalDe(HOY));
  igual(await p.getByRole('button', { name: 'Ir a hoy' }).count(), 0);
  // El botón «Hoy» de abajo también vuelve a hoy.
  await tocar('Semana anterior');
  await dice(comido(p), kcalDe(hace7, ahora));
  await ir(p, 'Progreso');
  await ir(p, 'Hoy');
  await dice(comido(p), kcalDe(HOY));
});

prueba('el agua: sumar, quitar, cumplir la meta y cambiarla', vacio, async ({ p, tocar, boton, opcion, aviso, sinHoja }) => {
  await tocar('Abrir Alimentación');
  const cuenta = p.getByRole('region', { name: 'Agua', exact: true }).locator('p');
  const mas = boton(/^Agregar un vaso de agua/);
  const menos = boton('Quitar un vaso de agua');
  const llenos = () => p.locator('.av-vasos .av-lleno').count();
  cierto(await menos.isDisabled(), 'deja quitar agua que no hay');
  // Tres toques seguidos son tres vasos.
  await mas.evaluate((b) => {
    b.click();
    b.click();
    b.click();
  });
  await dice(cuenta, '3 de 8 vasos (0,75 de 2 L)');
  igual([await llenos(), (await datos(p)).agua], [3, { [HOY]: 750 }]);
  for (let i = 0; i < 5; i++) await mas.tap();
  await dice(cuenta, '¡Meta cumplida! 8 de 8 vasos');
  for (let i = 0; i < 8; i++) await menos.tap();
  await dice(cuenta, '0 de 8 vasos (0 de 2 L)');
  igual([await llenos(), (await datos(p)).agua], [0, {}]);
  // La meta se puede cambiar, y volver a la de siempre.
  await ir(p, 'Ajustes');
  await boton(/^Meta de agua/).tap();
  await opcion(/^Poner mi propia meta/);
  await girar(p, 'Vasos de agua al día', 10);
  await p.getByText('2,5 litros al día').waitFor();
  await tocar('Guardar');
  await aviso('Tu meta de agua es 10 vasos');
  await sinHoja();
  igual((await datos(p)).metaAguaMl, 2500);
  await dice(boton(/^Meta de agua/), /La pusiste a mano ?10 vasos/);
  await boton(/^Meta de agua/).tap();
  await opcion(/^La de siempre: 8 vasos/);
  await tocar('Guardar');
  await sinHoja();
  igual((await datos(p)).metaAguaMl, null);
});

prueba('los suplementos: agregar, no repetir, marcar, cambiar y quitar', vacio, async ({ p, tocar, boton, aviso, sinHoja }) => {
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  await tocar('Agregar un suplemento');
  await tocar('Creatina');
  await p.getByLabel('Cuánto tomas (opcional)').fill('5 g');
  await tocar('Agregar');
  await aviso('Creatina: agregado a tus suplementos');
  await sinHoja();
  await tocar('Agregar un suplemento');
  igual(await hojas(p).getByRole('button', { name: 'Creatina' }).count(), 0, 'la ofrece otra vez');
  await p.getByRole('textbox', { name: /^Nombre/ }).fill('  creatína ');
  await tocar('Agregar');
  await p.getByText('Ese ya está en tu lista.').waitFor();
  await tocar('Omega 3');
  await tocar('Agregar');
  await sinHoja();
  const [creatina, omega] = (await datos(p)).suplementos;
  igual([creatina.nombre, creatina.cantidad, omega.nombre, omega.cantidad], ['Creatina', '5 g', 'Omega 3', '']);

  await ir(p, 'Hoy');
  const suplementos = p.getByRole('region', { name: 'Suplementos', exact: true });
  await suplementos.locator('label').first().tap();
  await suplementos.getByText('Tomados: 1 de 2').waitFor();
  await suplementos.locator('label').last().tap();
  await suplementos.getByText('¡Listo por hoy!').waitFor();
  await suplementos.locator('label').last().tap();
  await suplementos.getByText('Tomados: 1 de 2').waitFor();
  igual((await datos(p)).tomas, { [HOY]: [creatina.id] });

  await ir(p, 'Ajustes');
  await boton(/^Creatina/).tap();
  await p.getByRole('textbox', { name: /^Nombre/ }).fill('Creatina monohidrato');
  await tocar('Guardar');
  await sinHoja();
  const d = await datos(p);
  igual([d.suplementos.map((s) => s.nombre), d.tomas], [['Creatina monohidrato', 'Omega 3'], { [HOY]: [creatina.id] }]);
  await boton(/^Creatina/).tap();
  await tocar('Quitar de la lista');
  await aviso('Creatina monohidrato: quitado de la lista');
  igual((await datos(p)).suplementos.map((s) => s.nombre), ['Omega 3']);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), d);
});

prueba('el nombre: se escribe en Ajustes, saluda en el diario y se puede quitar', vacio, async ({ p, tocar, boton, aviso, sinHoja }) => {
  const poner = async (nombre, avisa) => {
    await ir(p, 'Ajustes');
    await boton(/^Nombre/).tap();
    await p.getByRole('textbox', { name: 'Tu nombre' }).fill(nombre);
    await tocar('Guardar');
    await aviso(avisa);
    await sinHoja();
    await ir(p, 'Hoy');
  };
  await tocar('Abrir Alimentación');
  await dice(titulo(p), /^Buen(os días|as tardes|as noches)$/);
  await poner('  Lucía  ', 'Guardado');
  await dice(titulo(p), /^Buen(os días|as tardes|as noches), Lucía$/);
  await poner('', 'Nombre quitado');
  await dice(titulo(p), /^Buen(os días|as tardes|as noches)$/);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  await dice(titulo(p), /, Lucía$/);
  igual((await guardado(p, 'ajustes')).nombre, 'Lucía');
  // En una pantalla angosta, un nombre largo baja de renglón: no se corta.
  await poner('Maximiliano Bartolomé del Río', 'Guardado');
  await dice(titulo(p), /, Maximiliano Bartolomé del Río$/);
});

prueba('el aguacate dice lo mismo que las cifras: lo que queda y lo que sobra', lleno, async ({ p, tocar, opcion, sinHoja }) => {
  const kcal = Math.round(suma((await datos(p)).registros.filter((r) => r.fecha === HOY)));
  /** Cuánto borde está pintado, de 0 a 100, cuando ya terminó de llenarse. */
  const pintado = () => p.locator('.av-medidor-avance').evaluate(async (e) => {
    await Promise.all(e.getAnimations().map((a) => a.finished));
    return parseFloat(getComputedStyle(e).strokeDasharray);
  });
  const ponerMeta = async (n) => {
    await ir(p, 'Ajustes');
    await tocar('Cambiar la meta');
    await opcion(/^Poner mi propia meta/);
    await p.getByLabel('Calorías al día').fill(String(n));
    await tocar('Guardar');
    await sinHoja();
    await ir(p, 'Hoy');
  };
  await tocar('Abrir Alimentación');
  await ponerMeta(2000);
  await p.getByRole('img', { name: `Te quedan ${redondo(2000 - kcal)} de 2.000 kilocalorías` }).waitFor();
  await dice(p.locator('.av-medidor-numero'), redondo(2000 - kcal));
  igual(Math.round(await pintado()), Math.round(kcal / 20));
  await ponerMeta(1000);
  await p.getByRole('img', { name: `Te pasaste ${redondo(kcal - 1000)} kilocalorías de tu meta de 1.000` }).waitFor();
  await dice(p.locator('.av-medidor-numero'), redondo(kcal - 1000));
  await dice(p.locator('.av-medidor-pie'), 'kcal de más');
  igual(await pintado(), 100);
});

prueba('crear un alimento con la etiqueta, anotarlo, cambiarlo y borrarlo', anotando, async ({ p, tocar, boton, aviso, sinHoja }) => {
  const campo = (n) => hojas(p).last().getByRole('textbox', { name: new RegExp(`^${n}`) });
  await buscador(p).fill('granola de la tienda');
  await tocar('Crear «granola de la tienda»');
  igual(await campo('Nombre').inputValue(), 'Granola de la tienda');
  await tocar('Guardar alimento');
  await p.getByText('Escribe cuántos gramos tiene la porción: sale en la etiqueta.').waitFor();
  await campo('Porción').fill('taza');
  await campo('Peso de la porción').fill('40');
  await tocar('Guardar alimento');
  await p.getByText('Escribe las calorías o los macros.').waitFor();
  await campo('Proteínas').fill('4');
  await campo('Carbohidratos').fill('28');
  await campo('Grasas').fill('6');
  // 4 × 4 + 28 × 4 + 6 × 9 = 182
  await p.getByText('Si no pones las calorías, las calculamos con los macros: 182 kcal.').waitFor();
  await boton(/^Categoría \(opcional\)/).tap();
  await p.getByRole('radio', { name: 'Arroz, pan y cereales' }).tap();
  await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);
  await tocar('Guardar alimento');
  await aviso('Granola de la tienda: guardado en tus alimentos');
  const [propio] = (await datos(p)).propios;
  igual(
    [propio.nombre, propio.categoria, propio.kcal, propio.proteinas, propio.carbohidratos, propio.grasas, propio.porciones],
    ['Granola de la tienda', 'Arroz, pan y cereales', 455, 10, 70, 15, [{ nombre: 'taza', gramos: 40 }]],
  );
  // Queda abierto para decir cuánto fue.
  await p.getByRole('dialog', { name: 'Granola de la tienda' }).waitFor();
  await ponerEnPie(p);
  await sinHoja();
  igual((await datos(p)).registros.map((r) => [r.nombre, r.porcion, Math.round(r.kcal)]), [['Granola de la tienda', 'taza', 182]]);

  await buscador(p).fill('granola tienda');
  await p.locator('.av-fila-alimento-info').first().tap();
  await tocar('Cambiar datos o categoría');
  await campo('Calorías').fill('200');
  await tocar('Guardar cambios');
  await aviso('Cambios guardados');
  const d = await datos(p);
  igual([d.propios[0].id, d.propios[0].kcal, Math.round(d.registros[0].kcal)], [propio.id, 500, 182]);
  await tocar('Borrar de mis alimentos');
  await aviso('Granola de la tienda: borrado de tu lista. En tu diario sigue igual');
  await sinHoja();
  const sin = await datos(p);
  igual([sin.propios.length, sin.registros.length], [0, 1]);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), d);
});

prueba('calcular la meta después, desde Ajustes; con otro peso se ajusta sola', vacio, async ({ p, tocar, boton, opcion, aviso, sinHoja }) => {
  await tocar('Abrir Alimentación');
  await dice(p.locator('.av-medidor-pie'), 'kcal comidas');
  await tocar('Poner una meta de calorías');
  await boton(/^Calcular mi meta/).tap();
  // Solo las preguntas del cuerpo: ni el nombre ni el comienzo.
  await p.getByRole('heading', { name: '¿Cuál es tu sexo?' }).waitFor();
  await tocar('Volver a Ajustes');
  await boton(/^Calcular mi meta/).tap();
  await responder(p, { tocar, opcion });
  await boton('Usar esta meta').waitFor();
  igual((await datos(p)).cuerpo, null, 'guardó antes de terminar');
  await tocar('Usar esta meta');
  await dice(p.locator('.av-tarjeta-meta-cifra strong'), metaDe(62.5));
  const d = await datos(p);
  igual([d.pesos, d.metaKcal, d.permisoPeso !== '', d.permiso], [{ [HOY]: 62.5 }, null, true, SIN_ANOTAR.permiso]);

  await ir(p, 'Progreso');
  await tocar('Anotar el peso');
  await girar(p, 'Kilos', 58);
  await girar(p, 'Décimas de kilo', ',0');
  await tocar('Guardar');
  await aviso(`Peso guardado. Tu meta ahora es ${metaDe(58)} kcal`);
  await sinHoja();
  await ir(p, 'Hoy');
  await dice(meta(p), metaDe(58));
  igual((await datos(p)).pesos, { [HOY]: 58 });
});

prueba('cambiar un dato del cuerpo mueve la meta, y se puede deshacer', lleno, async ({ p, tocar, boton, opcion, aviso, sinHoja }) => {
  const eran = await datos(p);
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  await dice(p.locator('.av-tarjeta-meta-cifra strong'), '1.829');
  igual(await boton(/^Ritmo/).count(), 0, 'pregunta el ritmo sin querer subir');
  await boton(/^Objetivo/).tap();
  await opcion(/^Subir de peso/);
  await tocar('Guardar');
  await aviso(/^Guardado\. Tu meta ahora es /);
  await sinHoja();
  await boton(/^Ritmo/).waitFor();
  // La edad: con menos de 18 años no se puede guardar.
  await boton(/^Edad/).tap();
  await girar(p, 'Mes', 'diciembre');
  await girar(p, 'Día', 31);
  await girar(p, 'Año', ANIO - 18);
  cierto(HOY.slice(5) === '12-31' || (await boton('Guardar').isDisabled()), 'deja guardar una edad de menos de 18');
  await tocar('Cerrar');
  await sinHoja();
  await boton(/^Altura/).tap();
  await girar(p, 'Altura en centímetros', 180);
  await tocar('Guardar');
  await sinHoja();
  igual((await datos(p)).cuerpo, { ...eran.cuerpo, objetivo: 'subir', alturaCm: 180 });
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual((await datos(p)).cuerpo, { ...eran.cuerpo, objetivo: 'subir' });
});

prueba('la meta escrita a mano no pide ningún dato del cuerpo, y se puede quitar', vacio, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  await tocar('Ponerla a mano');
  const campo = p.getByLabel('Calorías al día');
  await campo.fill('900');
  await tocar('Guardar');
  await p.getByText('Escribe un número entre 1.000 y 6.000.').waitFor();
  await campo.fill('1100');
  await p.getByText('Es muy poco para la mayoría de los adultos').waitFor();
  await campo.fill('2100');
  igual(await p.getByText('Es muy poco para la mayoría de los adultos').count(), 0);
  await tocar('Guardar');
  await aviso('Guardado. Tu meta ahora es 2.100 kcal');
  await sinHoja();
  const d = await datos(p);
  igual([d.metaKcal, d.cuerpo, d.pesos, d.permisoPeso], [2100, null, {}, '']);
  await ir(p, 'Hoy');
  await p.getByRole('img', { name: 'Te quedan 2.100 de 2.100 kilocalorías' }).waitFor();
  await ir(p, 'Ajustes');
  await tocar('Cambiar la meta');
  await tocar('Quitar la meta');
  await aviso('Quitaste la meta');
  await sinHoja();
  await ir(p, 'Hoy');
  await p.getByRole('img', { name: '0 kilocalorías comidas' }).waitFor();
});

prueba('el peso: anotar otro día, cambiarlo y borrarlo', lleno, async ({ p, tocar, aviso, sinHoja }) => {
  const eran = await datos(p);
  const filas = p.locator('.av-peso-registros li');
  await tocar('Abrir Alimentación');
  await ir(p, 'Progreso');
  await tocar('Anotar el peso');
  await p.getByRole('dialog', { name: 'Tu peso de hoy' }).waitFor();
  await tocar('Ayer');
  await p.getByRole('dialog', { name: 'Tu peso de ayer' }).waitFor();
  await girar(p, 'Kilos', 75);
  await girar(p, 'Décimas de kilo', ',4');
  await tocar('Guardar');
  await aviso(/^Peso guardado/);
  await sinHoja();
  igual((await datos(p)).pesos, { ...eran.pesos, [dia(-1)]: 75.4 });
  await dice(filas.nth(1).locator('.av-peso-registro-kg'), '75,4 kg');
  await filas.nth(1).locator('button').tap();
  await p.getByRole('listbox', { name: 'Kilos', exact: true }).press('ArrowDown');
  await p.getByText('Ese día ya tenía 75,4 kg: este lo reemplaza.').waitFor();
  await tocar('Borrar este registro');
  await aviso(/^Peso borrado/);
  await sinHoja();
  igual((await datos(p)).pesos, eran.pesos);
  // Pesar menos se nota en la frase de arriba.
  await tocar('Anotar el peso');
  await girar(p, 'Kilos', 60);
  await tocar('Guardar');
  await sinHoja();
  await dice(p.locator('.av-peso-detalle'), /^−1\d(,\d)? kg desde el /);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), eran);
  // Primero salen cuatro; los demás, al pedirlos.
  igual(await filas.count(), 4);
  await tocar('Ver todos (15)');
  igual(await filas.count(), 15);
});

prueba('la gráfica del peso se lee con el dedo y con las flechas', lleno, async ({ p, tocar }) => {
  const pesos = Object.entries((await datos(p)).pesos).sort();
  const kg = (i) => `${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(pesos.at(i)[1])} kg`;
  await tocar('Abrir Alimentación');
  await ir(p, 'Progreso');
  const grafica = p.getByRole('slider', { name: /^Gráfica de tu peso/ });
  const globo = grafica.locator('.av-grafica-globo strong');
  const leido = async () => (await grafica.getAttribute('aria-valuetext')).split(': ')[1];
  igual([await leido(), await globo.count()], [kg(-1), 0]);
  await grafica.tap({ position: { x: 4, y: 100 } });
  await dice(globo, kg(0));
  await grafica.press('ArrowRight');
  await dice(globo, kg(1));
  await grafica.press('End');
  await dice(globo, kg(-1));
  igual(await leido(), kg(-1));
});

prueba('las tablas para Excel traen todo', lleno, async ({ p, tocar, boton }) => {
  const d = await datos(p);
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  for (const [que, nombre, filas, encabezado] of [
    [/^Descargar mi diario/, `diario-${HOY}.csv`, d.registros.length, 'Fecha;Comida;Alimento;Cantidad;Gramos;Calorías;Proteínas (g);Carbohidratos (g);Grasas (g)'],
    [/^Descargar mis pesos/, `pesos-${HOY}.csv`, Object.keys(d.pesos).length, 'Fecha;Peso (kg)'],
  ]) {
    const [bajada] = await Promise.all([p.waitForEvent('download'), boton(que).tap()]);
    igual(bajada.suggestedFilename(), nombre);
    const lineas = (await readFile(await bajada.path(), 'utf8')).split('\r\n');
    igual([lineas.length, lineas[0]], [filas + 1, `\ufeff${encabezado}`]);
  }
});

prueba('el progreso: el promedio, los días seguidos y cada día', lleno, async ({ p, tocar }) => {
  const { registros } = await datos(p);
  const dias = Array.from({ length: 7 }, (_, i) => registros.filter((r) => r.fecha === dia(i - 6)));
  await tocar('Abrir Alimentación');
  await ir(p, 'Progreso');
  const promedio = redondo(suma(dias.flat()) / dias.filter((l) => l.length).length);
  igual(await p.locator('.av-cifra strong').allInnerTexts(), [promedio, '7 de 7', '9']); // hace 9 días no se anotó nada
  await p.locator('.av-grafica-columna').nth(2).tap();
  await dice(p.locator('.av-grafica-columnas ~ .av-grafica-globo strong'), `${redondo(suma(dias[2]))} kcal`);
  await p.getByText('Ver los datos en una tabla').tap();
  igual(await p.locator('.av-tabla-datos tbody td:nth-child(2)').allInnerTexts(), dias.map((l) => `${redondo(suma(l))} kcal`));
});

prueba('buscar sin tildes, en plural y por otra palabra; filtrar; y lo que no está', { ...lleno, ruta: '/?abrir=comida' }, async ({ p, tocar, boton, opcion }) => {
  const nombres = () => p.locator('.av-fila-alimento-nombre').allTextContents();
  const hay = async (t, que) => {
    await buscador(p).fill(t);
    const l = await nombres();
    cierto(l.some((n) => que.test(n)), `«${t}» no encontró ${que}: ${l.slice(0, 5).join(', ')}`);
    return l;
  };
  // Al entrar se dibujan los que caben; los demás, enseguida.
  await p.waitForFunction((n) => document.querySelectorAll('.av-fila-alimento').length === n, ALIMENTOS.length + 2);
  igual((await hay('AREPAS', /^Arepa/))[0].slice(0, 5), 'Arepa');
  await hay('platano maduro', /^Plátano maduro/);
  await hay('frijol', /^Fríjol/);
  await hay('pollo arroz', /Arroz con pollo/i);
  await buscador(p).fill('zzzz');
  await p.getByText('No encontramos «zzzz». Puedes crearlo con los datos de la etiqueta.').waitFor();
  igual((await nombres()).length, 0);
  await boton('Crear «zzzz»').waitFor();
  await tocar('Borrar la búsqueda');
  await opcion('Frutas');
  igual((await nombres()).toSorted(), ALIMENTOS.filter((a) => a.categoria === 'Frutas').map((a) => a.nombre).toSorted());
  await opcion('Creados por ti');
  igual((await nombres()).toSorted(), ['Arepa de la tienda', 'Salsa de la casa']);
  // Al anotar, los recientes no se mueven de su puesto.
  await opcion('Recientes');
  const eran = await nombres();
  await p.locator('.av-boton-rapido').nth(3).tap();
  await p.locator('.aviso', { hasText: eran[3] }).waitFor();
  igual(await nombres(), eran);
  await tocar('Listo');
  await dice(meta(p), '1.829');
});

prueba('«atrás» cierra una cosa a la vez', lleno, async ({ p, tocar, boton }) => {
  const abiertas = (n) => p.waitForFunction((n) => document.querySelectorAll('.hoja-fondo:not(.saliendo)').length === n, n);
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  await boton(/^Alimentos creados por ti/).tap();
  await boton(/^Arepa de la tienda/).tap();
  await boton(/^Categoría \(opcional\)/).tap();
  for (const quedan of [3, 2, 1, 0]) {
    if (quedan < 3) await p.goBack();
    await abiertas(quedan);
  }
  await dice(titulo(p), 'Ajustes');
  await p.goBack();
  await comido(p).waitFor();
  await tocar('Agregar a la cena');
  await p.locator('.av-fila-alimento-info').first().tap();
  await abiertas(1);
  await p.goBack();
  await abiertas(0);
  await buscador(p).waitFor();
  await p.goBack();
  await p.getByRole('dialog').waitFor({ state: 'detached' });
  await p.goBack();
  await p.locator('#t-alimentacion').waitFor();
});

prueba('borrar todo empieza de nuevo con las preguntas, y se puede deshacer', lleno, async ({ p, tocar, boton, aviso, sinHoja }) => {
  const eran = await datos(p);
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  await tocar('Borrar todo y empezar de nuevo');
  await tocar('Cancelar');
  await sinHoja();
  await tocar('Borrar todo y empezar de nuevo');
  await tocar('Borrar los datos');
  await aviso('Datos de Alimentación borrados');
  await boton('Crear mi perfil').waitFor();
  await sinHoja();
  const d = await datos(p);
  igual([d?.registros?.length ?? 0, d?.permiso ?? ''], [0, '']);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), eran);
  await p.locator('nav').waitFor();
});

prueba('dos pestañas anotando a la vez: no se pierde nada', { ...vacio, ruta: '/?abrir=comida' }, async ({ p, contexto, url }) => {
  const q = await contexto.newPage();
  await q.goto(`${url}/?abrir=comida`);
  for (const [x, que] of [[p, 'arepa'], [q, 'pollo']]) await buscador(x).fill(que);
  const sumar = (x) => x.locator('.av-boton-rapido').first().evaluate((b) => {
    for (let i = 0; i < 5; i++) b.click();
  });
  await Promise.all([sumar(p), sumar(q)]);
  for (const x of [p, q]) await dice(x.locator('.av-agregar-pie span'), /^10 alimentos,/);
  const { registros } = await datos(p);
  igual([registros.length, new Set(registros.map((r) => r.id)).size], [10, 10]);
});

const casiMedianoche = { antesDeAbrir: (p) => p.clock.install({ time: new Date(`${HOY}T23:58:30-05:00`) }) };

prueba('a medianoche el diario pasa solo al día nuevo', { ...lleno, ...casiMedianoche }, async ({ p, tocar }) => {
  await tocar('Abrir Alimentación');
  await dice(comido(p), redondo(suma(lleno.comida.registros.filter((r) => r.fecha === HOY))));
  await p.clock.fastForward('03:00');
  await dice(escogido(p), Number(dia(1).slice(8)));
  await dice(comido(p), 0);
  igual(await p.getByRole('button', { name: 'Ir a hoy' }).count(), 0);
  cierto((await p.locator('.av-boton-copiar').count()) >= 2, 'no ofrece copiar lo de ayer');
});

prueba('si a medianoche se está anotando, queda en el día que era', { ...anotando, ...casiMedianoche }, async ({ p, tocar }) => {
  await buscador(p).fill('arepa');
  await p.clock.fastForward('03:00');
  await dice(p.getByRole('dialog').locator('h1'), /De ayer$/);
  await p.locator('.av-boton-rapido').first().tap();
  await p.locator('.aviso').waitFor();
  igual((await datos(p)).registros[0].fecha, HOY);
  await tocar('Listo');
  await dice(escogido(p), Number(HOY.slice(8)));
});

await correr({ aLaVez: 3 });
