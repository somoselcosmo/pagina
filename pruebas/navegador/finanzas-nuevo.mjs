/* Lo que Finanzas hace y Mis Finanzas no hacía: cuentas, pagos fijos, tope del mes, cifras tapadas, sumas en las teclas y corregir lo anotado. */
import { ejemplo, ejemploCompleto } from '../ejemplo.mjs';
import { arrastrar, celda, cierto, correr, dice, guardado, HOY, igual, prueba, texto } from './ayuda.mjs';

const lleno = { datos: ejemplo(HOY) };
const completo = { datos: ejemploCompleto(HOY) };
const recien = { ajustes: { version: 1, modulos: ['finanzas'], desde: '', ultimaCopia: '' } };
const ir = (p, n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap();
const dia = (n) => new Date(Date.parse(`${HOY}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const plata = (n) => `$ ${n.toLocaleString('es-CO')}`;
const mov = (id, tipo, monto, categoria, fecha, mas = {}) => ({ id, tipo, monto, categoria, fecha, nota: '', ...mas });
/** Finanzas con solo lo que se diga: lo demás lo completa la app al leerlo. */
const con = (partes) => ({ datos: { version: 2, movimientos: [], ...partes } });
const finanzas = (p) => guardado(p, 'finanzas');
/** La hoja de encima, que es la que se puede tocar. */
const hoja = (p) => p.locator('.hoja-fondo:not([inert]) .hoja');
const saldo = (p) => p.locator('.franja .cifra');

prueba('separar la plata en cuentas, pasarla de una a otra y corregir el saldo', con({ movimientos: [mov('a', 'ingreso', 1_000_000, 'Salario', HOY), mov('b', 'gasto', 200_000, 'Mercado', HOY)] }), async ({ p, tocar, teclear, aviso, atras }) => {
  await tocar('Abrir Finanzas');
  await dice(saldo(p), plata(800_000));
  await tocar('Cuentas');
  await tocar('Nueva cuenta');
  await tocar('Crear cuenta');
  await p.getByText('Ponle un nombre.').waitFor();
  await p.getByLabel('Nombre').fill('Nequi');
  await p.getByLabel('Cuánto hay hoy (opcional)').fill('50000');
  await p.getByText(`Lo que tienes hoy no cambia: en Principal quedan ${plata(750_000)}.`).waitFor();
  await p.getByRole('switch', { name: /Ya está en lo que tengo hoy/ }).tap();
  await p.getByText(`Lo que tienes hoy pasa de ${plata(800_000)} a ${plata(850_000)}.`).waitFor();
  await tocar('Crear cuenta');
  await aviso('Cuenta creada');
  await hoja(p).getByRole('button', { name: /^Principal.*800\.000$/ }).waitFor();
  await hoja(p).getByRole('button', { name: /^Nequi.*50\.000$/ }).waitFor();
  // Dos no se pueden llamar igual.
  await tocar('Nueva cuenta');
  await p.getByLabel('Nombre').fill('nequi');
  await tocar('Crear cuenta');
  await p.getByText('Ya tienes una cuenta con ese nombre.').waitFor();
  await atras();
  await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);

  await tocar('Pasar plata de una a otra');
  await teclear('100000');
  await p.getByRole('group', { name: 'Sale de' }).getByRole('button', { name: 'Nequi' }).tap();
  // Al escoger la misma de los dos lados, se cambian.
  igual(await p.getByRole('group', { name: 'Llega a' }).locator('[aria-pressed="true"]').allInnerTexts(), ['Principal']);
  await p.getByRole('group', { name: 'Sale de' }).getByRole('button', { name: 'Principal' }).tap();
  await tocar('Anotar traslado');
  await aviso('Traslado anotado');
  await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);
  await hoja(p).getByRole('button', { name: /^Principal.*700\.000$/ }).waitFor();
  await hoja(p).getByRole('button', { name: /^Nequi.*150\.000$/ }).tap();

  await tocar('Corregir saldo');
  await teclear('140000');
  await tocar('Guardar saldo');
  await aviso('Saldo corregido');
  await hoja(p).getByRole('button', { name: /^Ajuste de saldo.*−\$\s10\.000$/ }).waitFor();
  await dice(hoja(p).locator('.cifra'), plata(140_000));
  // Nada de esto es un gasto ni un ingreso.
  igual(await p.locator('.cuentas-mes dd').allTextContents().then((l) => l.map((x) => x.replace(/\s/g, ' '))), [plata(40_000), plata(1_000_000), plata(200_000), plata(840_000)]);
  await dice(saldo(p), plata(840_000));

  // Al quitar la cuenta, lo suyo pasa a la otra.
  const eran = await finanzas(p);
  await tocar('Cambiar Nequi');
  await tocar('Quitar esta cuenta');
  await tocar('Quitar la cuenta');
  await aviso('Quitaste Nequi');
  const sin = await finanzas(p);
  igual([sin.cuentas.map((c) => c.nombre), sin.movimientos.length], [['Principal'], 2]);
  await dice(saldo(p), plata(840_000));
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  const otra = await finanzas(p);
  igual([otra.cuentas, otra.traslados.toSorted((a, b) => (a.id < b.id ? -1 : 1))], [eran.cuentas, eran.traslados.toSorted((a, b) => (a.id < b.id ? -1 : 1))]);
});

prueba('una tarjeta de crédito se lleva por lo que se debe', con({ movimientos: [mov('a', 'ingreso', 500_000, 'Salario', HOY)] }), async ({ p, tocar, teclear, aviso, atras, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await tocar('Cuentas');
  await tocar('Nueva cuenta');
  await p.getByLabel('Nombre').fill('Tarjeta');
  await p.getByLabel('Qué es').selectOption('tarjeta');
  await p.getByLabel('Cuánto debes hoy (opcional)').fill('120000');
  await tocar('Crear cuenta');
  await aviso('Cuenta creada');
  await hoja(p).getByRole('button', { name: /^Tarjeta.*−\$\s120\.000$/ }).tap();
  await hoja(p).getByText('Debes hoy').waitFor();
  await dice(hoja(p).locator('.cifra'), plata(120_000));
  await tocar('Corregir saldo');
  await hoja(p).getByText('¿Cuánto debes hoy?').waitFor();
  await teclear('90000');
  await tocar('Guardar saldo');
  await aviso('Saldo corregido');
  await atras();
  await atras();
  await sinHoja();
  await dice(saldo(p), plata(410_000));
  // Un gasto con la tarjeta aumenta lo que se debe.
  await ir(p, 'Anotar');
  await teclear('10000');
  await tocar('Mercado');
  await p.getByRole('group', { name: 'Cuenta' }).getByRole('button', { name: 'Tarjeta' }).tap();
  await tocar('Anotar gasto');
  await sinHoja();
  await p.locator('.en-cuentas button', { hasText: /Tarjeta\s*−\$\s100\.000/ }).waitFor();
  await dice(saldo(p), plata(400_000));
});

prueba('una cuenta nueva con plata que ya estaba contada sale de otra, y el total no cambia', con({ movimientos: [mov('a', 'ingreso', 1_000_000, 'Salario', HOY)] }), async ({ p, tocar, aviso, sinHoja, atras }) => {
  const cuentas = async () => (await p.locator('.en-cuentas button').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
  const crear = async (nombre, hay) => {
    await tocar('Nueva cuenta');
    await p.getByLabel('Nombre').fill(nombre);
    await p.getByLabel('Cuánto hay hoy (opcional)').fill(hay);
  };
  await tocar('Abrir Finanzas');
  await tocar('Cuentas');
  await crear('Banco', '300000');
  igual(await p.getByLabel('De qué cuenta sale').count(), 0); // solo hay una
  await tocar('Crear cuenta');
  await aviso('Cuenta creada');
  await p.getByText(`Entre todas hay ${plata(1_000_000)} hoy.`).waitFor();
  // Con varias, se dice de cuál. Si ninguna alcanza, es plata que faltaba por contar.
  await crear('Ahorros', '5000000');
  igual(await p.getByRole('switch').isChecked(), false);
  await p.getByLabel('Cuánto hay hoy (opcional)').fill('200000');
  igual([await p.getByRole('switch').isChecked(), await p.getByLabel('De qué cuenta sale').inputValue()], [true, 'principal']);
  await p.getByLabel('De qué cuenta sale').selectOption({ label: 'Banco' });
  await p.getByText(`Lo que tienes hoy no cambia: en Banco quedan ${plata(100_000)}.`).waitFor();
  await tocar('Crear cuenta');
  await hoja(p).getByRole('button', { name: /^Ahorros.*200\.000$/ }).waitFor();
  await atras();
  await sinHoja();
  await dice(saldo(p), plata(1_000_000));
  igual(await cuentas(), [`Principal ${plata(700_000)}`, `Banco ${plata(100_000)}`, `Ahorros ${plata(200_000)}`]);
});

prueba('pagar la tarjeta: la plata sale de otra cuenta y no se cuenta dos veces', con({ movimientos: [mov('a', 'ingreso', 500_000, 'Salario', HOY), mov('b', 'gasto', 120_000, 'Ropa', HOY)] }), async ({ p, tocar, aviso, sinHoja, atras }) => {
  await tocar('Abrir Finanzas');
  await tocar('Cuentas');
  await tocar('Nueva cuenta');
  await p.getByLabel('Nombre').fill('Tarjeta');
  await p.getByLabel('Qué es').selectOption('tarjeta');
  await p.getByLabel('Cuánto debes hoy (opcional)').fill('120000');
  await p.getByText(`Lo que tienes hoy pasa de ${plata(380_000)} a ${plata(260_000)}.`).waitFor();
  // Pero esa ropa ya está entre los gastos.
  await p.getByRole('switch', { name: /Ya anoté esas compras/ }).tap();
  await p.getByText(`Lo que tienes hoy no cambia: en Principal quedan ${plata(500_000)}.`).waitFor();
  await tocar('Crear cuenta');
  await aviso('Cuenta creada');
  await hoja(p).getByRole('button', { name: /^Tarjeta.*−\$\s120\.000$/ }).tap();
  await tocar('Pagar la tarjeta');
  igual(await p.getByLabel('Monto en pesos').inputValue(), '120.000');
  igual(await p.locator('.hoja-anotar [aria-pressed="true"]').allInnerTexts().then((l) => l.map((t) => t.trim())), ['Principal', 'Tarjeta', 'Hoy']);
  await tocar('Anotar traslado');
  await aviso('Traslado anotado');
  await dice(hoja(p).locator('.cifra'), plata(0));
  await atras();
  await atras();
  await sinHoja();
  await dice(saldo(p), plata(380_000));
  igual(await p.locator('.cuentas-mes dd').allTextContents().then((l) => l.map((x) => x.replace(/\s/g, ' '))), [plata(500_000), plata(120_000)]);
});

prueba('quien solo anota gastos puede decir cuánta plata tiene', con({ movimientos: [mov('a', 'gasto', 80_000, 'Mercado', HOY)] }), async ({ p, tocar, teclear, aviso, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await dice(saldo(p), '−$ 80.000');
  await p.getByRole('button', { name: 'Poner un tope al mes' }).waitFor();
  await tocar('Decir cuánta plata tengo hoy');
  await teclear('200000');
  await tocar('Guardar saldo');
  await aviso('Saldo corregido');
  await sinHoja();
  await dice(saldo(p), plata(200_000));
  igual(await p.getByRole('button', { name: 'Decir cuánta plata tengo hoy' }).count(), 0);
});

const arriendo = { id: 'f', tipo: 'gasto', monto: 950_000, categoria: 'Vivienda', nota: 'Arriendo', cada: 'mes', desde: dia(2), hasta: '', saltos: [] };
prueba('un pago fijo que se anota a mano se reconoce, y no se sigue recordando', con({ movimientos: [mov('a', 'ingreso', 2_000_000, 'Salario', HOY)], fijos: [arriendo] }), async ({ p, tocar, teclear, aviso, sinHoja }) => {
  const anotar = async () => {
    await ir(p, 'Anotar');
    await teclear('950000');
    await tocar('Vivienda');
  };
  const ese = p.getByRole('button', { name: 'Es mi pago fijo Arriendo' });
  await tocar('Abrir Finanzas');
  await p.locator('.pendientes .fila', { hasText: 'Arriendo' }).waitFor();
  await anotar();
  igual([await ese.getAttribute('aria-pressed'), await p.getByLabel('Se repite').count()], ['true', 0]);
  await tocar('Anotar gasto');
  await aviso('Gasto anotado: es tu pago fijo Arriendo');
  await sinHoja();
  await p.locator('.pendientes').waitFor({ state: 'detached' });
  igual((await finanzas(p)).movimientos[1].fijo, { id: 'f', fecha: dia(2) });
  await tocar('Deshacer');
  await p.locator('.pendientes .fila', { hasText: 'Arriendo' }).waitFor();
  // Si es otra cosa, basta con decirlo.
  await anotar();
  await ese.tap();
  await tocar('Anotar gasto');
  await aviso('Gasto anotado');
  await sinHoja();
  igual([(await finanzas(p)).movimientos[1].fijo, await p.locator('.pendientes .fila').count()], [undefined, 1]);
});

/** El último día del mes pasado. */
const mesPasado = dia(-Number(HOY.slice(8)));
prueba('confirmar algo atrasado del mes pasado no cambia el mes que se está viendo', con({ movimientos: [mov('a', 'ingreso', 900_000, 'Salario', HOY)], fijos: [{ ...arriendo, cada: 'anio', desde: mesPasado }, { ...arriendo, id: 'g', nota: 'Parqueadero', cada: 'anio', desde: mesPasado }] }), async ({ p, tocar, aviso, sinHoja }) => {
  const mes = p.locator('.mes-nombre strong');
  await tocar('Abrir Finanzas');
  const era = await texto(mes);
  await tocar('Ya pagué Arriendo');
  await aviso('Pagaste Arriendo');
  await p.waitForFunction(() => document.querySelectorAll('.pendientes .fila').length === 1);
  await dice(mes, era);
  // Igual si primero se mira.
  await p.locator('.pendientes .fila', { hasText: 'Parqueadero' }).tap();
  await tocar('Anotar gasto');
  await sinHoja();
  await dice(mes, era);
  igual((await finanzas(p)).movimientos.map((m) => m.fecha), [HOY, mesPasado, mesPasado]);
});

prueba('las fechas: un pago fijo no termina antes de empezar, y el próximo pago de una deuda es el que se dice', con({ deudas: [{ id: 'd', nombre: 'Banco', tipo: 'debo', monto: 500_000, nota: '', abonos: [{ fecha: HOY, monto: 100_000 }] }] }), async ({ p, tocar, teclear, aviso, sinHoja, atras }) => {
  await tocar('Abrir Finanzas');
  await ir(p, 'Presupuesto');
  await tocar('Nuevo pago fijo');
  await p.getByLabel('Nombre').fill('Gimnasio');
  await p.getByLabel('Monto').fill('90000');
  await p.getByLabel('Categoría').selectOption('Salud');
  await p.getByLabel('Hasta cuándo (opcional)').fill(dia(-1));
  await tocar('Guardar pago fijo');
  await p.getByText('Terminaría antes de empezar.').waitFor();
  // El error se alcanza a leer completo, encima del botón.
  await p.waitForFunction(() => document.querySelector('.hoja .error').getBoundingClientRect().bottom <= document.querySelector('.hoja-pie').getBoundingClientRect().top);
  await p.getByLabel('Hasta cuándo (opcional)').fill(dia(90));
  await tocar('Guardar pago fijo');
  await aviso('Pago fijo guardado');
  await sinHoja();

  // Lo que se pagó hoy no es la cuota de la otra semana.
  await ir(p, 'Metas');
  await p.locator('.avance-datos').tap();
  await tocar('Cambiar la deuda');
  await p.getByLabel('Próximo pago (opcional)').fill(dia(6));
  await tocar('Guardar cambios');
  await hoja(p).getByText('Próximo pago: en 6 días').waitFor();
  await atras();
  await sinHoja();
  await tocar('Anotar un pago de Banco');
  await teclear('50000');
  await tocar('Anotar pago');
  await sinHoja();
  // El que se anota después sí: sigue la del otro mes, y es la que sale al cambiar la deuda.
  await p.locator('.avance-datos').tap();
  igual(await hoja(p).getByText('en 6 días').count(), 0);
  await tocar('Cambiar la deuda');
  const sigue = await p.getByLabel('Próximo pago (opcional)').inputValue();
  cierto(sigue > dia(27) && sigue < dia(40), `el próximo quedó para el ${sigue}`);
  const [era] = (await finanzas(p)).deudas;
  await tocar('Guardar cambios');
  await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);
  const [es] = (await finanzas(p)).deudas;
  igual([es.pago, es.abonos], [era.pago, era.abonos]);
});

/** El día 10 del mes que viene. */
const elQueViene = `${dia(32 - Number(HOY.slice(8))).slice(0, 7)}-10`;
prueba('de un mes que no ha llegado se habla de lo que viene', con({ movimientos: [mov('a', 'ingreso', 900_000, 'Salario', HOY), mov('b', 'gasto', 60_000, 'Salud', elQueViene)], presupuestos: { Salud: 70_000 }, tope: 400_000 }), async ({ p, tocar }) => {
  await tocar('Abrir Finanzas');
  await p.getByRole('heading', { name: 'Cómo vas' }).waitFor();
  await tocar('Mes siguiente');
  await dice(p.locator('.mes .marranito'), `Te quedarían ${plata(340_000)} de tu tope de ${plata(400_000)}`);
  await p.getByText(`Quedarían ${plata(10_000)}`).waitFor();
  igual(await p.getByRole('heading', { name: 'Cómo vas' }).count(), 0);
  await ir(p, 'Presupuesto');
  await p.getByText(`Vas a gastar ${plata(60_000)} de ${plata(400_000)}.`).waitFor();
  // Uno sin nada anotado no tiene de dónde quedar.
  await ir(p, 'Resumen');
  await tocar('Mes siguiente');
  await dice(p.locator('.mes .marranito'), 'Sin movimientos');
});

prueba('un pago fijo: crearlo, anotarlo con un toque, dejarlo pasar y eliminarlo', recien, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await ir(p, 'Presupuesto');
  await tocar('Nuevo pago fijo');
  await p.getByLabel('Nombre').fill('Internet');
  await tocar('Guardar pago fijo');
  await p.getByText('Escribe de cuánto es.').waitFor();
  await p.getByLabel('Monto').fill('80000');
  await tocar('Guardar pago fijo');
  await p.getByText('Escoge una categoría.').waitFor();
  await p.getByLabel('Categoría').selectOption('Servicios');
  await tocar('Guardar pago fijo');
  await aviso('Pago fijo guardado');
  await sinHoja();
  await p.getByRole('button', { name: /^Internet Cada mes\. Hoy/ }).waitFor();
  igual((await finanzas(p)).movimientos, []); // nada se anota solo

  await ir(p, 'Resumen');
  await tocar('Ya pagué Internet');
  await aviso('Pagaste Internet');
  await p.locator('.pendientes').waitFor({ state: 'detached' });
  const [m] = (await finanzas(p)).movimientos;
  const [f] = (await finanzas(p)).fijos;
  igual([m.tipo, m.monto, m.categoria, m.fecha, m.nota, m.fijo], ['gasto', 80_000, 'Servicios', HOY, 'Internet', { id: f.id, fecha: HOY }]);
  await dice(saldo(p), '−$ 80.000');
  await tocar('Deshacer');
  await aviso('quedó como estaba');

  // Tocando el renglón se puede cambiar el monto antes de anotarlo, o dejarlo pasar.
  await p.locator('.pendientes .fila').tap();
  igual([await p.getByLabel('Monto en pesos').inputValue(), await p.getByLabel('Nota (opcional)').inputValue()], ['80.000', 'Internet']);
  await tocar('Dejar pasar esta vez');
  await aviso('Listo, esta vez no se anota');
  await p.locator('.pendientes').waitFor({ state: 'detached' });
  igual([(await finanzas(p)).movimientos, (await finanzas(p)).fijos[0].saltos], [[], [HOY]]);

  await ir(p, 'Presupuesto');
  await p.getByRole('button', { name: /^Internet Cada mes/ }).tap();
  await tocar('Eliminar este pago fijo');
  await aviso('Pago fijo eliminado');
  await sinHoja();
  igual((await finanzas(p)).fijos, []);
});

prueba('un gasto que se repite queda entre los pagos fijos', recien, async ({ p, tocar, teclear, aviso, sinHoja }) => {
  await tocar('Anotar');
  await teclear('950000');
  await tocar('Vivienda');
  await p.getByLabel('Nota (opcional)').fill('Arriendo');
  await p.getByLabel('Se repite').selectOption('mes');
  await tocar('Anotar gasto');
  await aviso('Quedó entre tus pagos fijos');
  await sinHoja();
  const d = await finanzas(p);
  igual([d.movimientos.length, d.fijos.length, d.movimientos[0].fijo], [1, 1, { id: d.fijos[0].id, fecha: HOY }]);
  // El de hoy ya quedó pago: el próximo es dentro de un mes.
  igual(await p.locator('.pendientes').count(), 0);
  await ir(p, 'Presupuesto');
  await p.getByRole('button', { name: /^Arriendo Cada mes/ }).waitFor();
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual([(await finanzas(p)).movimientos, (await finanzas(p)).fijos], [[], []]);
});

prueba('varias veces atrasadas se dejan pasar todas juntas', con({ fijos: [{ id: 'f', tipo: 'gasto', monto: 20_000, categoria: 'Mascotas', nota: 'Paseo del perro', cada: 'semana', desde: dia(-15), hasta: '', saltos: [] }] }), async ({ p, tocar, aviso }) => {
  await tocar('Abrir Finanzas');
  await p.locator('.pendientes .fila', { hasText: 'Era hace 15 días y faltan 2 más' }).tap();
  await tocar('Dejar pasar las 3 atrasadas');
  await aviso('Listo, no se anotan');
  igual((await finanzas(p)).fijos[0].saltos, [dia(-15), dia(-8), dia(-1)]);
  await p.locator('.pendientes .fila', { hasText: 'En 6 días' }).waitFor();
});

/** Con plata de antes y un saldo que se puso: el mes empieza con las dos. */
const conDeAntes = con({
  movimientos: [mov('v', 'ingreso', 150_000, 'Salario', dia(-40)), mov('a', 'ingreso', 300_000, 'Salario', HOY), mov('b', 'gasto', 60_000, 'Mercado', HOY)],
  cuentas: [{ id: 'principal', nombre: 'Principal', clase: 'efectivo' }, { id: 'banco', nombre: 'Banco', clase: 'banco' }],
  traslados: [{ id: 't', de: '', a: 'banco', monto: 80_000, fecha: HOY, nota: '' }],
});
prueba('el marranito dice qué cuenta, con lo que empezó el mes, y al tocarlo explica cada cifra', conDeAntes, async ({ p, tocar, boton, sinHoja }) => {
  const cuenta = (n) => p.getByRole('region', { name: n, exact: true });
  const foto = (n) => process.env.FOTOS && p.waitForTimeout(700).then(() => p.screenshot({ path: `${process.env.FOTOS}/${n}.png` }));
  await tocar('Abrir Finanzas');
  await dice(p.locator('.mes .marranito'), new RegExp(`^Te quedan ${plata(470_000).replace('$', '\\$')} de ${plata(530_000).replace('$', '\\$')} para [a-z]+$`));
  await dice(p.locator('.cuentas-mes'), `Empezó con ${plata(230_000)} Entró ${plata(300_000)} Salió ${plata(60_000)} Queda ${plata(470_000)}`);
  await foto('marranito');
  await p.locator('.marranito').tap();
  await cuenta('Te quedan').waitFor();
  await foto('claras');
  const hoy = await texto(cuenta('Te quedan'));
  for (const n of [150_000, 80_000, 300_000, 60_000, 470_000]) cierto(hoy.includes(plata(n)), `falta ${n} en: ${hoy}`);
  await tocar('Cerrar');
  await sinHoja();
  await tocar('¿De dónde salen estas cifras?');
  await tocar('Ponerle un tope al mes');
  await p.getByRole('dialog', { name: 'Tope del mes' }).waitFor();
});

prueba('con un tope, el marranito mide contra él y avisa si se pasa', lleno, async ({ p, tocar, teclear, aviso, sinHoja }) => {
  const gastos = lleno.datos.movimientos.filter((m) => m.tipo === 'gasto' && m.fecha.startsWith(HOY.slice(0, 7))).reduce((s, m) => s + m.monto, 0);
  const cerdito = p.locator('.mes .marranito');
  await tocar('Abrir Finanzas');
  igual(await p.locator('.cuentas-mes div').count(), 4);
  await ir(p, 'Presupuesto');
  await tocar('Poner un tope');
  await teclear('9000000');
  await tocar('Guardar tope');
  await aviso('Tope guardado');
  await sinHoja();
  await ir(p, 'Resumen');
  await dice(cerdito, `Te quedan ${plata(9_000_000 - gastos)} de tu tope de ${plata(9_000_000)}`);
  igual([await cerdito.getAttribute('data-cara'), await p.locator('.cuentas-mes div').count()], ['bien', 4]);
  await ir(p, 'Presupuesto');
  await tocar('Cambiar');
  await teclear('5000');
  await tocar('Guardar tope');
  await sinHoja();
  await ir(p, 'Resumen');
  await dice(cerdito, `Te pasaste por ${plata(gastos - 5000)} de tu tope de ${plata(5000)}`);
  igual(await cerdito.getAttribute('data-cara'), 'mal');
  await ir(p, 'Presupuesto');
  await tocar('Cambiar');
  await tocar('Quitar tope');
  await aviso('Tope quitado');
  igual((await finanzas(p)).tope, 0);
});

prueba('si el tope es la suma de las categorías, lo que no tiene tope no cuenta contra él', con({
  movimientos: [mov('a', 'gasto', 100_000, 'Mercado', HOY), mov('b', 'gasto', 900_000, 'Vivienda', HOY)], presupuestos: { Mercado: 400_000 }, tope: 400_000,
}), async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await dice(p.locator('.mes .marranito'), `Te quedan ${plata(300_000)} de tu tope de ${plata(400_000)}`);
  await p.locator('.consejo', { hasText: 'en categorías sin tope' }).filter({ hasText: '900.000' }).waitFor();
  await p.locator('.marranito').tap();
  await p.getByText('De eso, en categorías sin tope, que no cuentan').waitFor();
  if (process.env.FOTOS) { await p.waitForTimeout(600); await p.screenshot({ path: `${process.env.FOTOS}/sin-tope-2.png` }); }
  await tocar('Cerrar');
  await sinHoja();
  if (process.env.FOTOS) { await p.locator('.mes').evaluate((e) => e.scrollIntoView()); await p.screenshot({ path: `${process.env.FOTOS}/sin-tope-1.png` }); }
  await ir(p, 'Presupuesto');
  await p.getByText('Es la suma de tus topes').waitFor();
});

const elMesPasado = `${dia(-Number(HOY.slice(8))).slice(0, 7)}-15`;
prueba('en Presupuesto los topes también se deslizan, y cada barra dice cuánto se suele gastar', con({
  movimientos: [mov('a', 'gasto', 320_000, 'Mercado', elMesPasado), mov('b', 'gasto', 90_000, 'Ropa', HOY)],
}), async ({ p, tocar, boton, aviso, sinHoja }) => {
  const barra = (c) => p.getByRole('slider', { name: `Tope de ${c}` });
  const llenar = async (c, parte) => {
    const r = await barra(c).boundingBox();
    await arrastrar(p, [r.x + 30, r.y + r.height / 2], [r.x + r.width * parte, r.y + r.height / 2]);
  };
  await tocar('Abrir Finanzas');
  await ir(p, 'Presupuesto');
  await tocar('Ponerlos deslizando');
  await p.getByRole('dialog', { name: 'Topes por categoría' }).waitFor();
  await p.waitForTimeout(500);
  // De primera, en lo que más se gasta.
  await dice(barra('Mercado'), `Mercado Sin tope Sueles gastar ${plata(320_000)}`);
  igual(await p.getByRole('slider').first().getAttribute('aria-label'), 'Tope de Mercado');
  await llenar('Mercado', 0.6);
  const mercado = Number(await barra('Mercado').getAttribute('aria-valuenow'));
  cierto(mercado > 250_000, `quedó en ${mercado}`);
  await llenar('Ropa', 0.22);
  const ropa = Number(await barra('Ropa').getAttribute('aria-valuenow'));
  cierto(ropa > 0 && ropa < 90_000, `quedó en ${ropa}`);
  await dice(barra('Ropa').locator('small'), `Este mes ya llevas ${plata(90_000)}`);
  igual((await finanzas(p)).presupuestos ?? {}, {}, 'se guardó antes de tiempo');
  await tocar('Guardar topes');
  await aviso('Topes guardados');
  await sinHoja();
  const d = await finanzas(p);
  igual([d.presupuestos, d.tope], [{ Mercado: mercado, Ropa: ropa }, mercado + ropa]);
  await tocar('Deshacer');
  await boton('Ponerlos deslizando').waitFor();
  igual([(await finanzas(p)).presupuestos, (await finanzas(p)).tope], [{}, 0]);
});

prueba('sin tope para el mes, deslizar no lo pone, y la suma se ofrece con un toque', con({ presupuestos: { Mercado: 300_000, Ropa: 100_000 } }), async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await ir(p, 'Presupuesto');
  await tocar('Ajustar');
  await p.getByRole('slider', { name: 'Tope de Ropa' }).press('ArrowRight');
  await dice(p.locator('.reparto p').first(), `Entre todas ${plata(410_000)}`);
  await tocar('Guardar topes');
  await sinHoja();
  igual((await finanzas(p)).tope, 0);
  await tocar('Poner un tope');
  await tocar(new RegExp('^La suma de tus topes'));
  await tocar('Guardar tope');
  await sinHoja();
  igual((await finanzas(p)).tope, 410_000);
});

prueba('esconder las cifras: en todas partes, y también al volver a abrir', completo, async ({ p, tocar, atras, sinHoja }) => {
  /** Las cifras que se alcanzan a leer: en los textos, y en lo que se lee en voz alta. */
  const seVen = () =>
    p.evaluate(() => {
      const voz = [...document.querySelectorAll('[aria-label], [aria-valuetext]')].map((e) => `${e.ariaLabel ?? ''} ${e.ariaValueText ?? ''}`);
      return [document.body.innerText, ...voz].join('\n').match(/\$\s?[\d.]+/g) ?? [];
    });
  await tocar('Abrir Finanzas');
  cierto((await seVen()).length > 10, 'no había cifras que esconder');
  await tocar('Esconder las cifras');
  await dice(saldo(p), '$ ••••');
  for (const n of ['Resumen', 'Movimientos', 'Presupuesto', 'Metas']) {
    await ir(p, n);
    igual(await seVen(), [], n);
  }
  await p.locator('.avance-datos').first().tap();
  igual(await seVen(), [], 'una meta');
  await atras();
  await sinHoja();
  await p.reload();
  await celda(p, 'finanzas').waitFor();
  igual(await seVen(), [], 'Inicio');
  await tocar('Abrir Finanzas');
  await tocar('Esconder las cifras');
  cierto((await seVen()).length > 10, 'no volvieron');
});

prueba('una categoría cambia de nombre y de color en todas partes, y dos se pueden unir', lleno, async ({ p, tocar, aviso, sinHoja }) => {
  const eran = await finanzas(p);
  const cuantos = (d, c) => d.movimientos.filter((m) => m.tipo === 'gasto' && m.categoria === c).length;
  await tocar('Abrir Finanzas');
  await tocar('Opciones de Finanzas');
  await tocar('Mercado');
  await p.getByLabel('Nombre').fill('Comida');
  await tocar('Rojo');
  await p.getByRole('group', { name: 'Dibujo' }).getByRole('button', { name: 'Cafe' }).tap();
  await tocar('Guardar cambios');
  await aviso('Cambios guardados');
  await sinHoja();
  let d = await finanzas(p);
  igual([cuantos(d, 'Mercado'), cuantos(d, 'Comida'), d.presupuestos.Comida, d.apariencia.gasto.Comida], [0, cuantos(eran, 'Mercado'), 700_000, { color: 'rojo', icono: 'cafe' }]);
  await tocar('Restaurantes');
  await p.getByLabel('Nombre').fill('comida');
  await p.getByText('Ya tienes una que se llama Comida.').waitFor();
  await tocar('Guardar cambios');
  await aviso('Restaurantes y Comida quedaron unidas');
  await sinHoja();
  d = await finanzas(p);
  igual([cuantos(d, 'Restaurantes'), cuantos(d, 'Comida'), d.presupuestos.Comida], [0, cuantos(eran, 'Mercado') + cuantos(eran, 'Restaurantes'), 950_000]);
  cierto(!d.categorias.gasto.includes('Restaurantes') && d.categorias.gasto.includes('Comida'), 'no quedaron unidas en la lista');
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(cuantos(await finanzas(p), 'Restaurantes'), cuantos(eran, 'Restaurantes'));
});

prueba('un aporte y un pago se pueden corregir y eliminar después', lleno, async ({ p, tocar, teclear, aviso, atras, sinHoja }) => {
  const lista = async (que, i) => (await finanzas(p))[que][i].abonos ?? (await finanzas(p))[que][i].aportes;
  await tocar('Abrir Finanzas');
  await ir(p, 'Metas');
  await p.locator('.avance-datos', { hasText: 'Fondo para emergencias' }).tap();
  // El primer día del mes, el otro aporte del ejemplo también es de hoy.
  await p.locator('.historial .fila', { hasText: '350.000' }).tap();
  igual(await p.getByLabel('Monto en pesos').inputValue(), '350.000');
  await teclear('300000');
  await tocar('Ayer');
  await tocar('Guardar cambios');
  await aviso('Cambios guardados');
  igual((await lista('metas', 0))[1], { fecha: dia(-1), monto: 300_000 });
  await p.locator('.historial .fila', { hasText: 'Ayer' }).tap();
  await tocar('Eliminar');
  await aviso('Eliminado');
  igual((await lista('metas', 0)).length, 1);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual((await lista('metas', 0)).length, 2);
  await atras();
  await sinHoja();
  // Sin fechas que no han llegado: un aporte es algo que ya pasó.
  await p.locator('.avance-datos', { hasText: 'Tarjeta de crédito' }).tap();
  await p.locator('.historial .fila').first().tap();
  igual(await p.locator('.opcion-fecha input').getAttribute('max'), HOY);
  await tocar('Eliminar este pago');
  await aviso('Pago eliminado');
  igual(await lista('deudas', 0), []);
});

prueba('un pago anotado también como gasto va junto con él', con({ deudas: [{ id: 'd', nombre: 'Banco', tipo: 'debo', monto: 500_000, nota: '', abonos: [] }] }), async ({ p, tocar, teclear, aviso, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await ir(p, 'Metas');
  await tocar('Anotar un pago de Banco');
  await teclear('100000');
  await p.getByRole('switch', { name: /Anotarlo también como gasto/ }).tap();
  await tocar('Anotar pago');
  await aviso('Pago anotado, también como gasto');
  await sinHoja();
  let d = await finanzas(p);
  igual([d.movimientos[0].monto, d.movimientos[0].nota, d.deudas[0].abonos[0].mov], [100_000, 'Banco', d.movimientos[0].id]);
  // Si se corrige entre los movimientos, el pago también cambia.
  await ir(p, 'Movimientos');
  await p.locator('.dia .fila').tap();
  await p.getByText('Es un pago de «Banco»').waitFor();
  await teclear('80000');
  await tocar('Guardar cambios');
  await sinHoja();
  d = await finanzas(p);
  igual([d.movimientos[0].monto, d.deudas[0].abonos[0].monto], [80_000, 80_000]);
  // Y si se elimina el pago, el gasto se va con él.
  await ir(p, 'Metas');
  await p.locator('.avance-datos').tap();
  await p.locator('.historial .fila').tap();
  await tocar('Eliminar este pago');
  await aviso('Pago eliminado');
  d = await finanzas(p);
  igual([d.movimientos, d.deudas[0].abonos], [[], []]);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  d = await finanzas(p);
  igual([d.movimientos.length, d.deudas[0].abonos.length], [1, 1]);
});

prueba('las teclas también suman, restan, multiplican y dividen', recien, async ({ p, tocar, teclear, sinHoja }) => {
  const monto = p.getByLabel('Monto en pesos');
  await tocar('Anotar');
  await teclear('45000');
  await tocar('Más');
  await teclear('12500');
  igual([await monto.inputValue(), await texto(p.locator('.cuenta-escrita'))], ['57.500', '45.000 + 12.500']);
  // La cuenta de un almuerzo entre tres.
  await tocar('Borrar la última cifra');
  await p.getByRole('button', { name: 'Borrar la última cifra' }).evaluate(async (b) => {
    b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await new Promise((bien) => setTimeout(bien, 650));
    b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  });
  igual(await monto.inputValue(), '');
  await teclear('96000');
  await tocar('Dividir entre');
  await teclear('3');
  igual(await monto.inputValue(), '32.000');
  await tocar('Restaurantes');
  await tocar('Anotar gasto');
  await sinHoja();
  igual((await finanzas(p)).movimientos[0].monto, 32_000);
});

const pasajes = [mov('a', 'gasto', 3200, 'Transporte', dia(-3), { nota: 'Bus' }), mov('b', 'gasto', 3200, 'Transporte', dia(-2), { nota: 'Bus' }), mov('c', 'gasto', 3200, 'Transporte', dia(-1), { nota: 'Bus' })];
prueba('lo que siempre se anota igual se repite con un toque', con({ movimientos: pasajes }), async ({ p, tocar, sinHoja }) => {
  await tocar('Anotar');
  await p.getByRole('group', { name: 'Lo de siempre' }).getByRole('button', { name: /^Bus/ }).tap();
  await tocar('Anotar gasto');
  await sinHoja();
  const l = (await finanzas(p)).movimientos;
  igual([l.length, l[3].monto, l[3].categoria, l[3].nota, l[3].fecha], [4, 3200, 'Transporte', 'Bus', HOY]);
  // También desde uno que ya está.
  await ir(p, 'Movimientos');
  await p.locator('.dia .fila').first().tap();
  await tocar('Anotar otro igual');
  await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);
  igual(await p.getByLabel('Monto en pesos').inputValue(), '3.200');
  await tocar('Anotar gasto');
  await sinHoja();
  igual((await finanzas(p)).movimientos.length, 5);
});

prueba('lo que tiene fecha de mañana no cambia lo que hay hoy', con({ movimientos: [mov('a', 'ingreso', 500_000, 'Salario', HOY)] }), async ({ p, tocar, teclear, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await ir(p, 'Anotar');
  await teclear('120000');
  await tocar('Vivienda');
  await p.locator('.opcion-fecha input').fill(dia(1));
  await tocar('Anotar gasto');
  await sinHoja();
  await dice(saldo(p), plata(500_000));
  await p.getByText(`Con lo anotado para después de hoy quedarían ${plata(380_000)}.`).waitFor();
});

prueba('ver lo de una cuenta, buscar un traslado y cambiarlo', completo, async ({ p, tocar, teclear, aviso, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await dice(p.locator('.en-cuentas button').nth(0), `Efectivo ${plata(184_000)}`);
  await dice(p.locator('.en-cuentas button').nth(1), `Nequi ${plata(412_500)}`);
  await ir(p, 'Movimientos');
  await p.getByLabel('Cuenta').selectOption('cu-1');
  await p.waitForFunction(() => [...document.querySelectorAll('.dia .fila')].every((f) => /Nequi/.test(f.textContent)));
  await p.getByLabel('Buscar en tus movimientos').fill('traslado nequi');
  await p.getByText('En todos los meses').waitFor();
  await p.waitForFunction(() => document.querySelectorAll('.dia .fila').length === 2);
  await p.locator('.dia .fila').first().tap();
  await teclear('250000');
  await tocar('Guardar cambios');
  await aviso('Cambios guardados');
  await sinHoja();
  igual((await finanzas(p)).traslados.find((x) => x.id === 'tr-3').monto, 250_000);
  await ir(p, 'Resumen');
  await dice(p.locator('.en-cuentas button').nth(1), `Nequi ${plata(462_500)}`);
  // Desde una cuenta se pasa a los suyos, y el mes que se abre siempre tiene algo.
  await tocar('Mes siguiente');
  await p.locator('.en-cuentas button').nth(1).tap();
  await tocar(`Ver los de ${new Date(`${HOY}T12:00:00Z`).toLocaleDateString('es-CO', { month: 'long', timeZone: 'UTC' })}`);
  await sinHoja();
  await p.waitForFunction(() => {
    const filas = [...document.querySelectorAll('.dia .fila')];
    return filas.length > 3 && filas.every((f) => /Nequi/.test(f.textContent));
  });
});

prueba('corriendo el dedo se pasa de un mes a otro, y hacia abajo no', lleno, async ({ p, tocar }) => {
  const mes = p.locator('.mes-nombre strong');
  await tocar('Abrir Finanzas');
  const eran = await texto(mes);
  const medio = async () => {
    const c = await p.locator('.tarjeta.mes').boundingBox();
    return [c.x + c.width / 2, c.y + c.height / 2];
  };
  const [x, y] = await medio();
  await arrastrar(p, [x - 60, y], [x + 90, y]); // hacia la derecha: el de antes
  await p.waitForFunction((t) => document.querySelector('.mes-nombre strong').innerText.trim() !== t, eran);
  await arrastrar(p, [x + 60, y], [x - 90, y]);
  await dice(mes, eran);
  // Aunque se haya soltado con impulso, el toque que sigue también cuenta.
  await arrastrar(p, [x - 60, y], [x + 90, y], { ms: 100 });
  await p.waitForFunction((t) => document.querySelector('.mes-nombre strong').innerText.trim() !== t, eran);
  await tocar('Mes siguiente');
  await dice(mes, eran);
  await arrastrar(p, [x, y], [x + 30, y]); // muy poquito
  await arrastrar(p, [x, y + 60], [x + 20, y - 90]); // es bajar la pantalla
  await p.waitForTimeout(300);
  igual(await texto(mes), eran);
});

prueba('la tabla de un mes trae solo lo de ese mes, con sus cuentas', completo, async ({ p, tocar }) => {
  const { readFile } = await import('node:fs/promises');
  await tocar('Abrir Finanzas');
  await tocar('Opciones de Finanzas');
  const [baja] = await Promise.all([p.waitForEvent('download'), tocar(/^Solo lo de /)]);
  igual(baja.suggestedFilename(), `movimientos-${HOY.slice(0, 7)}.csv`);
  const filas = (await readFile(await baja.path(), 'utf8')).trim().split('\r\n');
  cierto(filas.length > 1 && filas.slice(1).every((f) => f.startsWith(HOY.slice(0, 7))), `trajo otras cosas: ${filas.slice(0, 3)}`);
  cierto(/cuenta/i.test(filas[0]), `no dice las cuentas: ${filas[0]}`);
});

await correr();
