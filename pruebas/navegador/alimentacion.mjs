/* Usar Alimentación como lo haría una persona: dar el permiso, anotar, corregir, metas, peso, agua y suplementos. */
import { readFile } from 'node:fs/promises';
import { ejemploComida } from '../ejemplo.mjs';
import { ALIMENTOS, cierto, correr, guardado, HOY, igual, prueba, texto } from './ayuda.mjs';

const lleno = { comida: ejemploComida(HOY, ALIMENTOS) };
const SIN_ANOTAR = {
  version: 1, permiso: '2026-12-01T12:00:00.000Z', permisoPeso: '', cuerpo: null, metaKcal: null, metaAguaMl: null,
  registros: [], propios: [], agua: {}, pesos: {}, suplementos: [], tomas: {},
};
/** Ya dio el permiso y no ha anotado nada. */
const vacio = { comida: SIN_ANOTAR };
const anotando = { comida: SIN_ANOTAR, ruta: '/?abrir=comida' };

const dia = (cuantos) => new Date(Date.parse(HOY) + cuantos * 86_400_000).toISOString().slice(0, 10);
const redondo = (n) => new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Math.round(n));
const suma = (registros) => registros.reduce((t, r) => t + r.kcal, 0);
const numero = async (l) => Number((await texto(l)).replace(/\D/g, ''));
const datos = (p) => guardado(p, 'alimentacion');
const ir = (p, n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap();
const buscador = (p) => p.getByRole('textbox', { name: 'Buscar un alimento' });
const panel = (p, comida) => p.locator(`section[aria-labelledby="t-${comida}"]`);
const alimento = (id) => ALIMENTOS.find((a) => a.id === id);
const ponerEnPie = (p) => p.locator('.hoja-pie .boton').last().tap();
/** Las calorías comidas: a la izquierda del aguacate, o en la semilla si no hay meta. */
const comido = async (p) => Number((await p.locator('.resumen-lado strong, .semilla-numero').first().textContent()).replace(/\D/g, ''));
const botonMeta = (kcal) => `Meta: ${kcal} kcal. Cambiarla`;
async function irAlPeso(p) {
  await ir(p, 'Progreso');
  await p.getByRole('button', { name: /^(Ver|Llevar) mi peso$/ }).tap();
}

prueba('sin el permiso no se guarda nada; al darlo, sigue donde iba', { ajustes: { version: 1, modulos: ['alimentacion'], desde: '', ultimaCopia: '' } }, async ({ p, tocar }) => {
  await tocar('Abrir Alimentación');
  await p.getByText('Primero, tu permiso').waitFor();
  igual(await p.locator('.barra-abajo').count(), 0);
  await tocar('Ahora no');
  await p.locator('#t-alimentacion').waitFor();
  igual(await datos(p), undefined);
  await tocar('Anotar');
  await p.getByText('Primero, tu permiso').waitFor();
  await tocar('Acepto y soy mayor de 18');
  await buscador(p).waitFor();
  const d = await datos(p);
  cierto(Math.abs(Date.now() - Date.parse(d.permiso)) < 60_000, 'no quedó anotado cuándo se dio el permiso');
  igual(d.permisoPeso, '');
  await p.reload();
  await tocar('Abrir Alimentación');
  await p.getByText('Anota lo primero que comiste hoy').waitFor();
});

prueba('con el «+» cada toque cuenta, y se deshace el último', vacio, async ({ p, tocar, aviso }) => {
  await tocar('Abrir Alimentación');
  await tocar('Agregar al almuerzo');
  igual(await texto(p.locator('h1')), 'Comida de hoy');
  cierto(await p.getByRole('radio', { name: 'Almuerzo' }).isChecked(), 'no quedó en el almuerzo');
  await buscador(p).fill('sancocho');
  await p.locator('.fila-alimento .boton-mas').first().evaluate((b) => {
    b.click();
    b.click();
    b.click();
  });
  await p.getByText('3 alimentos').waitFor();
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
  await tocar('Listo');
  igual(await texto(panel(p, 'almuerzo').locator('.tarjeta-titulo p')), `${redondo(suma(registros))} kcal`);
  igual(await comido(p), Math.round(suma(registros)));
});

prueba('la porción y la cantidad: con botones, escritas y en gramos', anotando, async ({ p, tocar, boton, escoger, aviso, sinHoja }) => {
  const a = alimento('arepa-blanca');
  const delgada = a.porciones.find((x) => x.nombre === 'arepa delgada').gramos;
  await escoger('Cena');
  await buscador(p).fill('arepa blanca');
  await p.locator('.fila-alimento .fila').first().tap();
  await boton(/^arepa delgada/).tap();
  await tocar('Más');
  const campo = p.getByLabel('Cantidad de arepas delgadas');
  igual(await campo.inputValue(), '1,5');
  await campo.fill('2.25');
  igual(await campo.inputValue(), '2,25');
  cierto((await texto(p.locator('.pie-total'))).startsWith(`${redondo((a.kcal * 2.25 * delgada) / 100)} kcal`), 'el total no es el de 2¼ arepas');
  for (const [escrito, dice] of [['', 'Escribe cuánto fue.'], ['0', 'Escribe cuánto fue.'], ['51', 'Lo máximo es 50 porciones.']]) {
    await campo.fill(escrito);
    await tocar('Agregar a la cena');
    await p.getByText(dice).waitFor();
  }
  await campo.fill('2,25');
  await tocar('En gramos');
  igual(await p.getByLabel('Gramos').inputValue(), String(Math.round(2.25 * delgada)));
  await tocar('Menos');
  igual(await p.getByLabel('Gramos').inputValue(), '100');
  // Tres toques seguidos guardan una sola vez.
  await boton('Agregar a la cena').evaluate((b) => {
    b.click();
    b.click();
    b.click();
  });
  await aviso('Agregado a la cena: Arepa blanca');
  await sinHoja();
  const { registros } = await datos(p);
  igual(registros.map((r) => [r.comida, r.porcion, r.cantidad, r.gramos, r.kcal]), [['cena', 'g', 100, 100, a.kcal]]);
  await tocar('Listo');
  igual(await texto(panel(p, 'cena').locator('.registro-texto small')), '100 g');
});

prueba('cambiar, pasar de comida y quitar lo anotado, y deshacerlo', lleno, async ({ p, tocar, escoger, aviso, sinHoja }) => {
  const eran = await datos(p);
  await tocar('Abrir Alimentación');
  await panel(p, 'desayuno').locator('.registros button').first().tap();
  await tocar('2');
  await escoger('Cena');
  await tocar('Guardar cambios');
  await aviso('Cambios guardados');
  await sinHoja();
  const primero = eran.registros.find((r) => r.fecha === HOY && r.comida === 'desayuno');
  const cambio = (await datos(p)).registros.find((r) => r.id === primero.id);
  igual([cambio.comida, cambio.cantidad, cambio.gramos], ['cena', 2, primero.gramos * 2]);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), eran);
  await panel(p, 'almuerzo').locator('.registros button').last().tap();
  await tocar('Quitar del diario');
  await aviso(/^Quitaste /);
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
  // Donde ya hay algo anotado no se ofrece.
  igual(await panel(p, 'almuerzo').locator('.copiar-ayer').count(), 0);
  await panel(p, 'cena').locator('.copiar-ayer').tap();
  await aviso(/^Cena: \d+ alimentos? copiados?/);
  const ahora = (await datos(p)).registros;
  igual(sinId(ahora.filter((r) => r.fecha === HOY && r.comida === 'cena')), sinId(deAyer));
  igual(new Set(ahora.map((r) => r.id)).size, ahora.length, 'ids repetidos');
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), eran);
});

prueba('la semana: ver otro día, anotar en él y volver a hoy', lleno, async ({ p, tocar }) => {
  const { registros } = await datos(p);
  const kcalDe = (f) => Math.round(suma(registros.filter((r) => r.fecha === f)));
  const cifra = () => comido(p);
  const escogido = p.locator('.semana-dias [aria-pressed="true"]');
  await tocar('Abrir Alimentación');
  igual(await cifra(), kcalDe(HOY));
  const hace7 = dia(-7);
  await tocar('Semana anterior');
  igual(await texto(escogido.locator('b')), String(Number(hace7.slice(8))));
  igual(await cifra(), kcalDe(hace7));
  // Un día sin nada no lleva marca.
  await tocar('Semana anterior');
  await p.locator('.semana-dias button').first().waitFor();
  const conMarca = await p.locator('.semana-dias button').evaluateAll((l) => l.map((b) => [Number(b.querySelector('b').textContent), /con registros/.test(b.getAttribute('aria-label'))]));
  const anotados = new Set(registros.map((r) => r.fecha));
  const lunes = dia(-14 - ((new Date(dia(-14)).getUTCDay() + 6) % 7));
  igual(conMarca, Array.from({ length: 7 }, (_, i) => new Date(Date.parse(lunes) + i * 86_400_000).toISOString().slice(0, 10)).map((f) => [Number(f.slice(8)), anotados.has(f)]));
  await tocar('Semana siguiente');
  await tocar('Agregar entre comidas');
  cierto(/^Comida del \d+ de /.test(await texto(p.locator('h1'))), 'el título no dice de qué día');
  await p.locator('.fila-alimento .boton-mas').first().tap();
  await p.locator('.aviso').waitFor();
  await tocar('Listo');
  igual(await texto(escogido.locator('b')), String(Number(hace7.slice(8))));
  const nuevo = (await datos(p)).registros.at(-1);
  igual([nuevo.fecha, nuevo.comida], [hace7, 'snacks']);
  await tocar('Ir a hoy');
  await p.locator('.semana-cabeza .oculto', { hasText: 'Hoy' }).waitFor({ state: 'attached' });
  igual(await cifra(), kcalDe(HOY));
  igual(await p.getByRole('button', { name: 'Ir a hoy' }).count(), 0);
  // El botón «Hoy» de abajo también vuelve a hoy.
  await tocar('Semana anterior');
  igual(await cifra(), Math.round(suma((await datos(p)).registros.filter((r) => r.fecha === hace7))));
  await ir(p, 'Progreso');
  await ir(p, 'Hoy');
  igual(await cifra(), kcalDe(HOY));
});

prueba('el agua: sumar, quitar y cumplir la meta', vacio, async ({ p, tocar, boton }) => {
  await tocar('Abrir Alimentación');
  const mas = boton(/^Agregar un vaso de agua/);
  const menos = boton('Quitar un vaso de agua');
  cierto(await menos.isDisabled(), 'deja quitar agua que no hay');
  // Tres toques seguidos son tres vasos.
  await mas.evaluate((b) => {
    b.click();
    b.click();
    b.click();
  });
  await panel(p, 'agua').getByText('3 de 8 vasos (0,75 de 2 L)').waitFor();
  igual((await datos(p)).agua, { [HOY]: 750 });
  for (let i = 0; i < 5; i++) await mas.tap();
  await panel(p, 'agua').getByText('¡Meta cumplida! 8 de 8 vasos').waitFor();
  for (let i = 0; i < 8; i++) await menos.tap();
  await panel(p, 'agua').getByText('0 de 8 vasos (0 de 2 L)').waitFor();
  igual((await datos(p)).agua, {});
  // La meta se puede cambiar, y volver a la de la app.
  await ir(p, 'Ajustes');
  await boton(/^Agua /).tap();
  await p.getByRole('radio', { name: /^Poner la mía/ }).locator('xpath=following-sibling::span').tap();
  const vasos = p.getByRole('textbox', { name: 'Vasos al día' });
  await vasos.fill('21');
  await tocar('Guardar meta');
  await p.getByText('Escribe un número entre 4 y 20, sin decimales.').waitFor();
  await vasos.fill('10');
  await tocar('Guardar meta');
  await p.getByText('10 vasos al día').waitFor();
  igual((await datos(p)).metaAguaMl, 2500);
});

prueba('los suplementos: agregar, no repetir, marcar, cambiar y quitar', vacio, async ({ p, tocar, boton, aviso, sinHoja }) => {
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  await tocar('Agregar un suplemento');
  await tocar('Creatina');
  await p.getByLabel('Cuánto tomas (opcional)').fill('5 g');
  await tocar('Agregar suplemento');
  await aviso('Suplemento agregado');
  await sinHoja();
  await tocar('Agregar un suplemento');
  igual(await p.locator('.hoja').getByRole('button', { name: 'Creatina' }).count(), 0);
  await p.getByLabel('Nombre').fill('  creatína ');
  await tocar('Agregar suplemento');
  await p.getByText('Ese ya está en tu lista.').waitFor();
  await tocar('Omega 3');
  await tocar('Agregar suplemento');
  await sinHoja();
  const [creatina, omega] = (await datos(p)).suplementos;
  igual([creatina.nombre, creatina.cantidad, omega.nombre, omega.cantidad], ['Creatina', '5 g', 'Omega 3', '']);

  await ir(p, 'Hoy');
  await panel(p, 'suplementos').locator('label').first().tap();
  await panel(p, 'suplementos').getByText('Tomados: 1 de 2').waitFor();
  await panel(p, 'suplementos').locator('label').last().tap();
  await panel(p, 'suplementos').getByText('¡Listo por hoy!').waitFor();
  await panel(p, 'suplementos').locator('label').last().tap();
  await panel(p, 'suplementos').getByText('Tomados: 1 de 2').waitFor();
  igual((await datos(p)).tomas, { [HOY]: [creatina.id] });

  await ir(p, 'Ajustes');
  await boton(/^Creatina/).tap();
  await p.getByLabel('Nombre').fill('Creatina monohidrato');
  await tocar('Guardar cambios');
  await sinHoja();
  const d = await datos(p);
  igual([d.suplementos.map((s) => s.nombre), d.tomas], [['Creatina monohidrato', 'Omega 3'], { [HOY]: [creatina.id] }]);
  await boton(/^Creatina/).tap();
  await tocar('Quitar de la lista');
  await aviso('Quitaste Creatina monohidrato de la lista');
  igual((await datos(p)).suplementos.map((s) => s.nombre), ['Omega 3']);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), d);
});

prueba('el nombre: se escribe en Ajustes, saluda en el diario y se puede quitar', vacio, async ({ p, tocar, boton, aviso, sinHoja }) => {
  const saluda = async (que) => cierto(que.test(await texto(p.locator('h1'))), `el saludo es «${await texto(p.locator('h1'))}»`);
  const poner = async (nombre, dice) => {
    await ir(p, 'Ajustes');
    await boton(/^Tu nombre/).tap();
    await p.getByLabel('Cómo te llamas').fill(nombre);
    await tocar('Guardar nombre');
    await aviso(dice);
    await sinHoja();
    await ir(p, 'Hoy');
  };
  await tocar('Abrir Alimentación');
  await saluda(/^Buen(os días|as tardes|as noches)$/);
  await poner('  Lucía  ', 'Nombre guardado');
  await saluda(/^Buen(os días|as tardes|as noches), Lucía$/);
  await poner('', 'Nombre quitado');
  await saluda(/^Buen(os días|as tardes|as noches)$/);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  await saluda(/, Lucía$/);
  igual((await guardado(p, 'ajustes')).nombre, 'Lucía');
  // En una pantalla angosta, un nombre largo baja de renglón: no se corta.
  await poner('Maximiliano Bartolomé del Río', 'Nombre guardado');
  await saluda(/, Maximiliano Bartolomé del Río$/);
});

prueba('el aguacate dice lo mismo que las cifras: lo que queda, lo que sobra y sin meta', lleno, async ({ p, tocar, escoger, sinHoja }) => {
  const kcal = Math.round(suma((await datos(p)).registros.filter((r) => r.fecha === HOY)));
  const lleno = async () => Number((await p.locator('.cascara-llena').getAttribute('stroke-dasharray')).split(' ')[0]);
  const ponerMeta = async (n) => {
    await tocar(/^Meta: /);
    await escoger('Escribirla yo');
    await p.getByLabel('Calorías al día').fill(String(n));
    await tocar('Guardar meta');
    await sinHoja();
    await p.waitForTimeout(250);
  };
  await tocar('Abrir Alimentación');
  await ponerMeta(2000);
  await p.getByRole('img', { name: `Quedan ${redondo(2000 - kcal)} de 2.000 kilocalorías` }).waitFor();
  igual([await p.locator('.semilla-numero').textContent(), Math.round(await lleno())], [redondo(2000 - kcal), Math.round(kcal / 20)]);
  await ponerMeta(1000);
  await p.getByRole('img', { name: `${redondo(kcal - 1000)} kilocalorías por encima de tu meta de 1.000` }).waitFor();
  await p.getByText('kcal de más').waitFor();
  igual(await lleno(), 100);
  await tocar(/^Meta: /);
  await tocar('Quitar la meta');
  await sinHoja();
  await p.getByRole('img', { name: `${redondo(kcal)} kilocalorías comidas` }).waitFor();
});

prueba('crear un alimento con la etiqueta, anotarlo, cambiarlo y borrarlo', anotando, async ({ p, tocar, aviso, sinHoja }) => {
  await buscador(p).fill('granola de la tienda');
  await tocar('Crear «granola de la tienda»');
  igual(await p.getByLabel('Nombre').inputValue(), 'Granola de la tienda');
  await p.getByLabel('Porción').fill('taza');
  await p.getByLabel('Lo que pesa').fill('40');
  await p.getByLabel('Proteínas').fill('4');
  await p.getByLabel('Carbohidratos').fill('28');
  await p.getByLabel('Grasas').fill('6');
  // 4 × 4 + 28 × 4 + 6 × 9 = 182
  await p.getByText('quedan las que suman los nutrientes: 182 kcal').waitFor();
  await tocar('Crear alimento');
  await aviso('Alimento creado');
  const [propio] = (await datos(p)).propios;
  igual([propio.nombre, propio.kcal, propio.proteinas, propio.carbohidratos, propio.grasas, propio.porciones], ['Granola de la tienda', 455, 10, 70, 15, [{ nombre: 'taza', gramos: 40 }]]);
  // Queda abierto para decir cuánto fue.
  await p.getByRole('dialog', { name: 'Granola de la tienda' }).waitFor();
  await ponerEnPie(p);
  await sinHoja();
  igual((await datos(p)).registros.map((r) => [r.nombre, r.porcion, Math.round(r.kcal)]), [['Granola de la tienda', 'taza', 182]]);

  await buscador(p).fill('granola tienda');
  await p.locator('.fila-alimento .fila').first().tap();
  await tocar('Cambiar sus datos');
  await p.getByLabel('Calorías').fill('200');
  await p.locator('.hoja').last().getByRole('button', { name: 'Guardar cambios' }).tap();
  await aviso('Cambios guardados');
  const d = await datos(p);
  igual([d.propios[0].id, d.propios[0].kcal, Math.round(d.registros[0].kcal)], [propio.id, 500, 182]);
  await tocar('Borrarlo de mi lista');
  await aviso('Borraste Granola de la tienda de tu lista');
  await sinHoja();
  const sin = await datos(p);
  igual([sin.propios.length, sin.registros.length], [0, 1]);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), d);
});

prueba('la meta calculada: pide permiso, no es para menores y da lo de la fórmula', vacio, async ({ p, tocar, boton, escoger, aviso, sinHoja }) => {
  const anio = Number(HOY.slice(0, 4));
  await tocar('Abrir Alimentación');
  await tocar('Poner una meta de calorías');
  await tocar('Guardar meta');
  igual(await p.locator('.hoja .error').count(), 7); // sexo, fecha, estatura, peso, ejercicio, objetivo y permiso
  await escoger('Mujer');
  const nacimiento = p.getByLabel('Fecha de nacimiento', { exact: true });
  await nacimiento.fill(`${anio - 17}-01-15`);
  await p.locator('.pie-total', { hasText: 'solo para mayores de 18 años' }).waitFor();
  await nacimiento.fill('1990-06-15');
  await p.getByLabel('Estatura', { exact: true }).fill('165');
  await p.getByLabel('Peso', { exact: true }).fill('62,5');
  await escoger(/^1 o 2 días por semana/);
  await escoger('Bajar');
  await tocar('Guardar meta');
  await p.getByText('Sin marcar esta casilla no se puede guardar.').waitFor();
  igual((await datos(p)).cuerpo, null);
  await p.locator('.casilla').tap();
  await tocar('Guardar meta');
  // Mifflin-St Jeor, hecha aparte: ejercicio ligero (×1,375) y un 20 % menos para bajar.
  const anios = anio - 1990 - (HOY.slice(5) < '06-15' ? 1 : 0);
  const meta = (kg) => redondo(Math.max(1200, (10 * kg + 6.25 * 165 - 5 * anios - 161) * 1.375 * 0.8));
  await aviso(`Tu meta ahora es ${meta(62.5)} kcal`);
  await sinHoja();
  const d = await datos(p);
  igual([d.pesos, d.metaKcal, d.permisoPeso !== ''], [{ [HOY]: 62.5 }, null, true]);
  await boton(botonMeta(meta(62.5))).waitFor();

  // Con otro peso se ajusta sola.
  await irAlPeso(p);
  await tocar('Anotar mi peso');
  igual(await p.locator('.hoja .casilla').count(), 0);
  await p.getByLabel('Peso en kilos').fill('58');
  await tocar('Guardar peso');
  await aviso(`Peso guardado. Tu meta ahora es ${meta(58)} kcal`);
  await sinHoja();
  await ir(p, 'Hoy');
  await boton(botonMeta(meta(58))).tap();
  await tocar('Quitar la meta');
  await aviso('Quitaste la meta');
  await tocar('Poner una meta de calorías');
  await tocar('Cerrar');
  igual((await datos(p)).pesos, { [HOY]: 58 });
});

prueba('la meta escrita a mano no pide ningún dato del cuerpo', vacio, async ({ p, tocar, escoger, aviso, sinHoja }) => {
  await tocar('Abrir Alimentación');
  await tocar('Poner una meta de calorías');
  await escoger('Escribirla yo');
  const campo = p.getByLabel('Calorías al día');
  await campo.fill('900');
  await tocar('Guardar meta');
  await p.getByText('Escribe un número entre 1.000 y 6.000.').waitFor();
  await campo.fill('1100');
  await p.getByText('Es muy poco para la mayoría de los adultos').waitFor();
  await campo.fill('2100');
  igual(await p.getByText('Es muy poco para la mayoría de los adultos').count(), 0);
  await tocar('Guardar meta');
  await aviso('Tu meta ahora es 2.100 kcal');
  await sinHoja();
  await p.getByRole('img', { name: 'Quedan 2.100 de 2.100 kilocalorías' }).waitFor();
  const d = await datos(p);
  igual([d.metaKcal, d.cuerpo, d.pesos, d.permisoPeso], [2100, null, {}, '']);
});

prueba('el peso: anotar otro día, cambiarlo y borrarlo', lleno, async ({ p, tocar, aviso, sinHoja }) => {
  const eran = await datos(p);
  await tocar('Abrir Alimentación');
  await irAlPeso(p);
  await tocar('Anotar mi peso');
  await tocar('Ayer');
  const campo = p.getByLabel('Peso en kilos');
  await campo.fill('500');
  await tocar('Guardar peso');
  await p.getByText('Escribe tu peso, entre 20 y 400 kg.').waitFor();
  await campo.fill('75,3');
  await tocar('Más');
  await tocar('Guardar peso');
  await aviso(/^Peso guardado/);
  await sinHoja();
  igual((await datos(p)).pesos, { ...eran.pesos, [dia(-1)]: 75.4 });
  const fila = p.locator('.filas .fila').nth(1);
  igual((await texto(fila.locator('.fila-monto'))), '75,4 kg');
  await fila.tap();
  await tocar('Borrar este peso');
  await aviso(/^Peso borrado/);
  await sinHoja();
  igual((await datos(p)).pesos, eran.pesos);
  // Pesar menos se nota en la frase de arriba.
  await tocar('Anotar mi peso');
  await campo.fill('60');
  await tocar('Guardar peso');
  await sinHoja();
  cierto(/kg menos que el /.test(await texto(p.locator('.franja'))), 'no dice cuánto cambió');
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), eran);
});

prueba('la gráfica del peso se lee con el dedo y con las flechas', lleno, async ({ p, tocar }) => {
  const pesos = Object.entries((await datos(p)).pesos).sort();
  const kg = (i) => `${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(pesos.at(i)[1])} kg`;
  await tocar('Abrir Alimentación');
  await irAlPeso(p);
  const grafica = p.getByRole('slider', { name: 'Peso de los últimos tres meses' });
  const lectura = p.locator('.lectura strong');
  igual(await texto(lectura), kg(-1));
  await grafica.scrollIntoViewIfNeeded();
  const primero = Number(await p.locator('.punto').first().getAttribute('cx'));
  await grafica.tap({ position: { x: primero + 4, y: 100 } });
  igual(await texto(lectura), kg(0));
  await grafica.press('ArrowRight');
  igual(await texto(lectura), kg(1));
  await grafica.press('End');
  igual(await texto(lectura), kg(-1));
});

prueba('borrar solo el peso deja el diario y la meta como estaban', lleno, async ({ p, tocar, boton, aviso }) => {
  const eran = await datos(p);
  await tocar('Abrir Alimentación');
  const meta = await numero(boton(/^Meta: /));
  await ir(p, 'Ajustes');
  await tocar('Borrar mi peso');
  await p.locator('.hoja').getByRole('button', { name: 'Borrar mi peso' }).tap();
  await aviso('Peso y datos del cuerpo borrados');
  const d = await datos(p);
  igual([d.cuerpo, d.pesos, d.permisoPeso, d.metaKcal], [null, {}, '', meta]);
  igual([d.registros, d.agua, d.tomas], [eran.registros, eran.agua, eran.tomas]);
  igual(await boton('Borrar mi peso').count(), 0);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await datos(p), eran);
});

prueba('las tablas para Excel traen todo', lleno, async ({ p, tocar }) => {
  const d = await datos(p);
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  for (const [boton, nombre, filas, titulo] of [
    ['Descargar mi diario', `diario-${HOY}.csv`, d.registros.length, 'Fecha;Comida;Alimento;Cantidad;Gramos;Calorías;Proteínas (g);Carbohidratos (g);Grasas (g)'],
    ['Descargar mis pesos', `pesos-${HOY}.csv`, Object.keys(d.pesos).length, 'Fecha;Peso (kg)'],
  ]) {
    const [bajada] = await Promise.all([p.waitForEvent('download'), tocar(boton)]);
    igual(bajada.suggestedFilename(), nombre);
    const lineas = (await readFile(await bajada.path(), 'utf8')).split('\r\n');
    igual([lineas.length, lineas[0]], [filas + 1, `\ufeff${titulo}`]);
  }
});

prueba('el progreso: el promedio, los días seguidos y cada día', lleno, async ({ p, tocar }) => {
  const { registros } = await datos(p);
  const dias = Array.from({ length: 7 }, (_, i) => registros.filter((r) => r.fecha === dia(i - 6)));
  await tocar('Abrir Alimentación');
  await ir(p, 'Progreso');
  igual(await numero(p.locator('.franja .cifra')), Math.round(suma(dias.flat()) / dias.filter((l) => l.length).length));
  await p.getByText('Anotaste 7 de 7 días. Llevas 9 días seguidos.').waitFor(); // hace 9 días no se anotó nada
  await p.locator('.tramo').nth(2).tap();
  cierto((await texto(p.locator('.lectura'))).startsWith(`${redondo(suma(dias[2]))} kcal`), 'la lectura no es la del día que se tocó');
  await p.getByText('Ver los siete días en una tabla').tap();
  igual(await p.locator('.tabla tbody tr td:nth-child(2)').allInnerTexts(), dias.map((l) => redondo(suma(l))));
});

prueba('buscar sin tildes, en plural y por otra palabra; filtrar; y lo que no está', { ...lleno, ruta: '/?abrir=comida' }, async ({ p, tocar, boton }) => {
  // «textContent»: el navegador deja para el cuadro siguiente el dibujo de las filas, y las de abajo, para cuando se vean.
  const nombres = () => p.locator('.fila-alimento .fila-titulo').allTextContents();
  const hay = async (t, que) => {
    await buscador(p).fill(t);
    const l = await nombres();
    cierto(l.some((n) => que.test(n)), `«${t}» no encontró ${que}: ${l.slice(0, 5).join(', ')}`);
    return l;
  };
  igual((await hay('AREPAS', /^Arepa/))[0].slice(0, 5), 'Arepa');
  await hay('platano maduro', /^Plátano maduro/);
  await hay('frijol', /^Fríjol/);
  await hay('pollo arroz', /Arroz con pollo/i);
  await buscador(p).fill('zzzz');
  await p.getByText('No encontramos «zzzz»').waitFor();
  igual((await nombres()).length, 0);
  await tocar('Borrar la búsqueda');
  await p.locator('.filtros').getByRole('button', { name: 'Frutas' }).tap();
  igual(await p.locator('.grupo-alimentos h2').allInnerTexts(), ['Frutas']);
  igual((await nombres()).length, ALIMENTOS.filter((a) => a.categoria === 'Frutas').length);
  // Al anotar, los recientes no se mueven de su puesto.
  await p.locator('.filtros').getByRole('button', { name: 'Recientes' }).tap();
  const eran = await nombres();
  await p.locator('.fila-alimento .boton-mas').nth(3).tap();
  await p.locator('.aviso', { hasText: eran[3] }).waitFor();
  igual(await nombres(), eran);
  await tocar('Listo');
  await boton(botonMeta('1.829')).waitFor();
});

prueba('«atrás» cierra una cosa a la vez', lleno, async ({ p, tocar }) => {
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  await tocar('Ver la lista de alimentos');
  await p.locator('.filtros').getByRole('button', { name: 'Creados por ti' }).tap();
  await p.locator('.fila-alimento .fila').first().tap();
  await tocar('Cambiar sus datos');
  igual(await p.locator('.hoja').count(), 2);
  await p.goBack();
  await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);
  await p.goBack();
  await p.locator('.hoja').waitFor({ state: 'detached' });
  igual(await texto(p.locator('h1')), 'Alimentos');
  await p.goBack();
  await p.locator('h1', { hasText: 'Ajustes de Alimentación' }).waitFor();
  await p.goBack();
  await p.locator('.diario').waitFor();
  await p.goBack();
  await p.locator('#t-alimentacion').waitFor();
});

prueba('dos pestañas anotando a la vez: no se pierde nada', { ...vacio, ruta: '/?abrir=comida' }, async ({ p, contexto, url }) => {
  const q = await contexto.newPage();
  await q.goto(`${url}/?abrir=comida`);
  for (const [x, que] of [[p, 'arepa'], [q, 'pollo']]) await buscador(x).fill(que);
  const sumar = (x) => x.locator('.fila-alimento .boton-mas').first().evaluate((b) => {
    for (let i = 0; i < 5; i++) b.click();
  });
  await Promise.all([sumar(p), sumar(q)]);
  for (const x of [p, q]) await x.getByText(/^10 alimentos,/).waitFor();
  const { registros } = await datos(p);
  igual([registros.length, new Set(registros.map((r) => r.id)).size], [10, 10]);
});

const casiMedianoche = { antesDeAbrir: (p) => p.clock.install({ time: new Date(`${HOY}T23:58:30-05:00`) }) };

prueba('a medianoche el diario pasa solo al día nuevo', { ...lleno, ...casiMedianoche }, async ({ p, tocar }) => {
  await tocar('Abrir Alimentación');
  cierto((await comido(p)) > 0, 'el ejemplo no trae nada hoy');
  await p.clock.fastForward('03:00');
  await p.waitForFunction((n) => document.querySelector('.semana-dias [aria-pressed="true"] b').textContent === n, String(Number(dia(1).slice(8))));
  igual(await comido(p), 0);
  igual(await texto(p.locator('.semana-cabeza .oculto')), 'Hoy');
  cierto((await p.locator('.copiar-ayer').count()) >= 2, 'no ofrece copiar lo de ayer');
});

prueba('si a medianoche se está anotando, queda en el día que era', { ...anotando, ...casiMedianoche }, async ({ p, tocar }) => {
  await buscador(p).fill('arepa');
  await p.clock.fastForward('03:00');
  await p.locator('h1', { hasText: 'Comida de ayer' }).waitFor();
  await p.locator('.fila-alimento .boton-mas').first().tap();
  await p.locator('.aviso').waitFor();
  igual((await datos(p)).registros[0].fecha, HOY);
  await tocar('Listo');
  await p.locator('.semana-cabeza .oculto', { hasText: 'Ayer' }).waitFor({ state: 'attached' });
});

await correr({ aLaVez: 5 });
