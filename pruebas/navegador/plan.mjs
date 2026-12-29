/*
 * El plan de ejercicio es uno solo: los días que se ponen en Hábitos y lo que se contesta en Alimentación. Se prueba
 * empezando por cualquiera de los dos, lo que se ve en Inicio y en Salud, y decir cuánto duró. Con FOTOS=carpeta deja fotos.
 */
import { ejemploAlmanaque, ejemploComida, ejemploSalud } from '../ejemplo.mjs';
import { alimentacionAbierta, ALIMENTOS, celda, correr, dice, enFecha, guardado, igual, paraHoy, prueba } from './ayuda.mjs';

const MIERCOLES = '2026-12-30';
const DIA = enFecha(MIERCOLES);
const ajustes = (...modulos) => ({ version: 1, nombre: '', modulos, desde: '2026-12-01T12:00:00Z', ultimaCopia: `${MIERCOLES}T12:00:00Z` });
/** El del usuario: lo puso a mano, cuatro días. */
const cuatro = { version: 1, huecos: [], habitos: [{ id: 'h1', nombre: 'Hacer más ejercicio', rato: 'dia', forma: 'sol', color: 'amarillo', solo: 'ejercicio', planes: [{ desde: '2026-12-28', dias: [0, 1, 2, 4], veces: 0, meta: 1 }], hasta: '', hechos: {}, vistos: {} }] };
const nada = { version: 1, habitos: [], huecos: [] };
const salud = { version: 1, movs: [] };
const con = (actividad) => {
  const c = ejemploComida(MIERCOLES, ALIMENTOS);
  return { ...c, cuerpo: { ...c.cuerpo, actividad, objetivo: 'mantener' }, cocina: { ...c.cocina, menu: {} } };
};
const foto = (p, n) => process.env.FOTOS && p.waitForTimeout(500).then(() => p.screenshot({ path: `${process.env.FOTOS}/${n}.png` }));

const pregunta = (p) => p.getByRole('dialog', { name: '¿Cuál es tu plan de ejercicio?' });
const trabajo = (p) => p.getByRole('dialog', { name: '¿Tu trabajo es físico?' });
const actividad = async (p) => (await guardado(p, 'alimentacion')).cuerpo.actividad;
const planes = async (p) => (await guardado(p, 'habitos')).habitos.map((h) => [h.nombre, h.planes.at(-1).dias.join(''), h.planes.at(-1).veces]);
/** Espera a que quede guardado. */
async function queda(mirar, esperado) {
  for (let i = 0; i < 60; i++) {
    if (JSON.stringify(await mirar()) === JSON.stringify(esperado)) return;
    await new Promise((r) => setTimeout(r, 50));
  }
  igual(await mirar(), esperado);
}
async function crearPerfil({ p, tocar, opcion }, ejercicio, antes) {
  await tocar('Abrir Alimentación');
  await alimentacionAbierta(p);
  await tocar('Crear mi perfil');
  await p.getByRole('textbox', { name: 'Tu nombre' }).fill('Lucía');
  await tocar('Siguiente');
  await opcion('Hombre');
  for (const q of ['¿Cuándo naciste?', '¿Cuánto mides?', '¿Cuánto pesas hoy?']) {
    await p.getByRole('heading', { name: q }).waitFor();
    await tocar('Siguiente');
  }
  await p.getByRole('heading', { name: '¿Cuánto ejercicio vas a hacer?' }).waitFor();
  await antes?.();
  await opcion(ejercicio);
  await opcion(/^Mantener/);
  await tocar('Empezar a registrar');
  await p.locator('.resumen').waitFor();
}

prueba('primero Hábitos: la pregunta de Alimentación dice cuál va, y si escoge esa no pregunta más', { ...DIA, habitos: cuatro, ajustes: ajustes('habitos', 'alimentacion', 'salud') }, async (t) => {
  const { p } = t;
  await crearPerfil(t, /^3 a 5 días/, async () => {
    await dice(p.getByRole('radio', { name: /^3 a 5 días/ }), '3 a 5 días por semana Va con los 4 días que pusiste en Hábitos');
    await foto(p, '1-lista');
  });
  await p.waitForTimeout(500);
  igual([await pregunta(p).count(), await p.locator('#root .aviso').count(), await planes(p)], [0, 0, [['Hacer más ejercicio', '0124', 0]]]);
});

prueba('primero Hábitos, y en Alimentación el nivel más alto: pregunta por el trabajo y por los días, y queda un solo plan', { ...DIA, habitos: cuatro, ajustes: ajustes('habitos', 'alimentacion', 'salud') }, async (t) => {
  const { p, tocar, atras } = t;
  await crearPerfil(t, /^Todos los días y trabajo físico/);
  await trabajo(p).waitFor();
  await foto(p, '2-trabajo');
  await tocar(/^No tanto/);
  await dice(pregunta(p), /En Hábitos pusiste 4 días por semana, y tu comida cuenta con 6 o 7 días\..*4 días, como en Hábitos Tu meta baja de [\d.]+ a [\d.]+ kcal 6 días por semana Cambia tu hábito\. Tu meta sigue en [\d.]+ kcal Dejar los dos como están/);
  await foto(p, '3-dias');
  await tocar(/^4 días, como en Hábitos/);
  await pregunta(p).waitFor({ state: 'detached' });
  await queda(() => actividad(p), 'moderado');
  await atras();
  await celda(p, 'alimentacion').waitFor();
  igual(await paraHoy(p, 'Tu plan de ejercicio').count(), 0);
});

prueba('desde Inicio: si no cuadran lo dice, y se puede subir el hábito', { ...DIA, habitos: cuatro, comida: con('activo') }, async ({ p, tocar, atras }) => {
  await dice(paraHoy(p, 'Tu plan de ejercicio'), 'Tu plan de ejercicio no cuadra En Hábitos, 4 días. En tu comida, 6 o 7 Ver');
  await foto(p, '4-inicio');
  await tocar('Ver: Tu plan de ejercicio no cuadra');
  await pregunta(p).waitFor();
  await tocar(/^6 días por semana/);
  await p.locator('#root .aviso').filter({ hasText: 'Tu hábito quedó en 6 días por semana' }).waitFor();
  await queda(() => planes(p), [['Hacer más ejercicio', '012345', 0]]);
  igual(await actividad(p), 'activo');
  await atras();
  await celda(p, 'habitos').waitFor();
  igual(await paraHoy(p, 'Tu plan de ejercicio').count(), 0);
});

prueba('si los deja como están, no vuelve a preguntar', { ...DIA, ancho: 320, alto: 568, tema: 'dark', habitos: cuatro, comida: con('muy_activo') }, async ({ p, tocar, atras }) => {
  await tocar('Ver: Tu plan de ejercicio no cuadra');
  await trabajo(p).waitFor();
  await foto(p, '5-trabajo-320');
  await tocar(/^No tanto/);
  await pregunta(p).waitFor();
  await foto(p, '6-dias-320');
  await tocar(/^Dejar los dos como están/);
  await pregunta(p).waitFor({ state: 'detached' });
  await queda(async () => (await guardado(p, 'alimentacion')).planVisto, 'activo 4');
  await atras();
  await celda(p, 'habitos').waitFor();
  igual(await paraHoy(p, 'Tu plan de ejercicio').count(), 0);
});

prueba('primero Alimentación: el hábito se siembra solo, y se puede deshacer', { ...DIA, habitos: nada, ajustes: ajustes('habitos', 'alimentacion', 'salud') }, async (t) => {
  const { p, tocar } = t;
  await crearPerfil(t, /^3 a 5 días/);
  await dice(p.locator('#root .aviso'), 'Quedó en Hábitos: hacer ejercicio, 4 días por semana Deshacer');
  await foto(p, '7-sembrado');
  await queda(() => planes(p), [['Hacer ejercicio', '', 4]]);
  // Avocado no se vuelve a abrir por eso.
  await p.locator('.resumen').waitFor();
  await tocar('Deshacer');
  await queda(() => planes(p), []);
  await p.waitForTimeout(300);
  igual([await planes(p), await actividad(p)], [[], 'moderado']);
});

prueba('sin Hábitos queda guardado, y se siembra el día en que se agregue', { ...DIA, ajustes: ajustes('alimentacion') }, async (t) => {
  const { p, atras, descargar } = t;
  await crearPerfil(t, /^1 o 2 días/);
  await queda(async () => (await guardado(p, 'alimentacion')).porSembrar, true);
  igual(await p.locator('#root .aviso').count(), 0);
  await atras();
  await celda(p, 'alimentacion').waitFor();
  await p.reload();
  await descargar('Hábitos');
  await queda(() => planes(p), [['Hacer ejercicio', '', 2]]);
  await queda(async () => (await guardado(p, 'alimentacion')).porSembrar, false);
});

prueba('al cambiar el ejercicio en sus ajustes también pregunta, y Avocado sigue donde estaba', { ...DIA, habitos: cuatro, comida: con('moderado') }, async ({ p, tocar, opcion }) => {
  await tocar('Abrir Alimentación');
  await alimentacionAbierta(p);
  await p.locator('#root nav').getByRole('button', { name: 'Ajustes', exact: true }).tap();
  await tocar(/^Ejercicio/);
  await opcion(/^6 o 7 días/);
  await tocar('Guardar');
  await pregunta(p).waitFor();
  await tocar(/^6 días por semana/);
  await queda(() => planes(p), [['Hacer más ejercicio', '012345', 0]]);
  await p.getByRole('button', { name: /^Ejercicio/ }).waitFor();
});

prueba('al marcarlo se puede decir cuánto duró, y Salud lleva los días del plan', { ...DIA, habitos: cuatro, salud, ajustes: ajustes('habitos', 'salud') }, async ({ p, tocar, aviso, sinHoja, atras }) => {
  await tocar('Abrir Hábitos');
  await p.locator('.h-renglon').filter({ hasText: 'Hacer más ejercicio' }).locator('.h-marca').tap();
  await aviso('Quedó también en Salud');
  await foto(p, '8-marcado');
  await tocar('¿Cuánto duraste?');
  await p.getByRole('dialog', { name: '¿Cuánto duraste?' }).waitFor();
  await foto(p, '9-cuanto');
  await tocar('45 min');
  await aviso('Quedó en Salud: 45 minutos');
  await sinHoja();
  igual((await guardado(p, 'salud')).movs.map((m) => [m.fecha, m.min, m.deHabito]), [[MIERCOLES, 45, true]]);
  await atras();
  await tocar('Abrir Salud');
  await p.getByRole('button', { name: 'Moverme' }).or(p.getByRole('tab', { name: 'Moverme' })).first().tap();
  await dice(p.locator('.sa-plan'), 'Tu plan es de 4 días por semana. Va 1.');
  await foto(p, 'a-salud');
});

prueba('Almanaque pone el ejercicio en sus días, y al hacerlo se va de la hoja', { ...DIA, habitos: cuatro, almanaque: { ...ejemploAlmanaque(MIERCOLES), notas: [], pegada: MIERCOLES }, ajustes: ajustes('habitos', 'almanaque') }, async ({ p, tocar, atras }) => {
  await tocar('Abrir Almanaque');
  const suyo = p.locator('.al-taco [data-de="habitos"]').filter({ hasText: 'Hacer ejercicio' });
  await suyo.first().waitFor();
  await foto(p, 'b-almanaque');
  await tocar('Semana');
  await foto(p, 'c-semana');
  igual(await p.locator('li[data-de="habitos"]').count(), 4);
  await atras();
  await atras();
  await tocar('Abrir Hábitos');
  await p.locator('.h-renglon').filter({ hasText: 'Hacer más ejercicio' }).locator('.h-marca').tap();
  await atras();
  await tocar('Abrir Almanaque');
  await p.locator('.al-taco').first().waitFor();
  await p.waitForTimeout(400);
  igual(await suyo.count(), 0);
});

prueba('Inicio recuerda lo que falta tomarse, sin decir qué es, y lleva derecho a marcarlo', { ...DIA, salud: ejemploSalud(MIERCOLES, { citas: [], marcha: null }), ajustes: ajustes('salud'), alto: 568, ancho: 320 }, async ({ p, tocar, atras }) => {
  const fila = p.locator('.lo-de-hoy li').filter({ hasText: 'Lo que tomas hoy' });
  await dice(fila.locator('small'), 'Va 1 de 2');
  igual(await p.locator('.lo-de-hoy').getByText('Loratadina').count(), 0);
  await foto(p, 'd-inicio');
  await tocar('Marcar: Lo que tomas hoy');
  const suyo = p.getByRole('checkbox', { name: /Loratadina/ });
  await suyo.waitFor();
  await p.waitForTimeout(500);
  const c = await suyo.boundingBox();
  igual(c.y > 0 && c.y + c.height < p.viewportSize().height - 80, true);
  await foto(p, 'e-medico');
  await suyo.tap();
  await atras();
  await p.locator('.lo-de-hoy').waitFor();
  await p.waitForTimeout(500);
  igual(await fila.count(), 0);
});

await correr();
