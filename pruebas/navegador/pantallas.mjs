/*
 * Recorre todas las pantallas en varios tamaños de celular, con letra normal y grande, y
 * con datos exagerados. Busca cosas que se salen, textos cortados, botones muy pequeños
 * para el dedo y botones tapados. De Alimentación solo va Cocina: las demás son las de Avocado.
 */
import { comoAvocado, ejemplo, ejemploAlmanaque, ejemploAnimo, ejemploCasa, ejemploComida, ejemploCompleto, ejemploEstanteria, ejemploHabitos, ejemploHuecos, ejemploMercado, ejemploSalud, marcaDe, nota } from '../ejemplo.mjs';
import { sumarDias } from '../../src/base/fechas.ts';
import { cosechaDe, diciembre, enero, frasco, platosDeEnero, PRIMERO } from '../ejemplo-cosecha.mjs';
import { ALIMENTOS, correr, enFecha, HOY, panalLleno, prueba } from './ayuda.mjs';

const sencillo = ejemplo(HOY);
const completo = ejemploCompleto(HOY, 2_600_000);
const comida = ejemploComida(HOY, ALIMENTOS);
const mercado = ejemploMercado(HOY, { lista: 'tienda' });
const habitos = ejemploHabitos(HOY, { huecos: ejemploHuecos(HOY) });
const animo = ejemploAnimo(HOY, { deHoy: ['ventarron'] });
const casa = ejemploCasa(HOY);
const almanaque = ejemploAlmanaque(HOY);
const estanteria = ejemploEstanteria(HOY);
const salud = ejemploSalud(HOY);

/** Lo más grande y largo que la app deja escribir. */
function exagerado() {
  const d = ejemploCompleto(HOY, 9999999999999);
  const largo = 'Otorrinolaringólogos y más so';
  d.categorias.gasto.push(largo, 'Supercalifragilisticoespialido');
  d.movimientos.push(
    { id: 'g1', tipo: 'ingreso', monto: 9999999999999, categoria: 'Salario', fecha: HOY, nota: 'N'.repeat(120) },
    { id: 'g2', tipo: 'gasto', monto: 8888888888888, categoria: 'Supercalifragilisticoespialido', fecha: HOY, nota: 'Una nota larga que explica con mucho detalle para qué fue este gasto tan grande que se anotó hoy por la mañana en la plaza' },
    { id: 'g3', tipo: 'gasto', monto: 1777777777777, categoria: largo, fecha: HOY, nota: '' },
  );
  d.presupuestos = { ...d.presupuestos, Supercalifragilisticoespialido: 7777777777777, [largo]: 1777777777778 };
  d.metas.push({ id: 'g4', nombre: 'Apartamentofrentealmarconvistabonitayalt', objetivo: 9999999999999, fechaLimite: '2039-12-31', aportes: [{ fecha: HOY, monto: 1234567890123 }] });
  d.deudas.push({ id: 'g5', nombre: 'Cooperativa de ahorro y crédito del llano', tipo: 'debo', monto: 9999999999999, nota: 'Nota larguísima de la deuda para ver que no se salga de la pantalla nunca', abonos: [], cuota: 8888888888888, pago: HOY });
  d.cuentas.push({ id: 'g6', nombre: 'Cooperativadelosllanosor', clase: 'tarjeta' }, { id: 'g7', nombre: 'Cuenta de ahorros común', clase: 'ahorro' });
  d.traslados.push(
    { id: 'g8', fecha: HOY, monto: 7777777777777, de: 'cu-2', a: 'g6', nota: 'Una nota larga que explica para qué se pasó tanta plata de una cuenta a la otra' },
    { id: 'g9', fecha: HOY, monto: 7777777777777, de: 'g7', a: '', nota: '' },
  );
  d.fijos.push({ id: 'g10', tipo: 'gasto', monto: 9999999999999, categoria: largo, nota: 'Administración del apartamento de la playa', cuenta: 'g6', cada: 'semana', desde: d.fijos[1].desde, hasta: '', saltos: [] });
  // Para que salga entre «lo de siempre».
  for (const id of ['g11', 'g12', 'g13']) d.movimientos.push({ id, tipo: 'gasto', monto: 5555555555, categoria: largo, fecha: HOY, nota: 'Un gasto con una nota larga que se repite' });
  return d;
}

const correrDia = (n) => new Date(Date.parse(`${HOY}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
function comidaExagerada() {
  const d = structuredClone(comida);
  const nombre = 'Supercalifragilisticoespialidosamentedeliciosoconquesoyarroz';
  const porcion = 'cucharadasoperacolmadagigantes';
  const nutrientes = { proteinas: 99.9, carbohidratos: 99.9, grasas: 99.9 };
  const anotado = { fecha: HOY, alimentoId: 'g-1', porcion, cantidad: 49.75, gramos: 248750, kcal: 2238501, proteinas: 248501, carbohidratos: 248501, grasas: 248501 };
  d.propios.unshift({ id: 'g-1', nombre, categoria: 'Arepas, amasijos y fritos', kcal: 899.9, ...nutrientes, porciones: [{ nombre: porcion, gramos: 5000 }], propio: true });
  d.registros.push(
    { ...anotado, id: 'g-2', comida: 'desayuno', nombre },
    { ...anotado, id: 'g-3', comida: 'cena', nombre: 'Arroz con pollo de la abuela con mucha verdura y papa criolla', porcion: 'g', cantidad: 5000, gramos: 5000 },
  );
  d.suplementos.push({ id: 'g-4', nombre: 'Multivitamínicoconmineralesyantioxidante', cantidad: '12345678901234567890' });
  for (const dia of Object.keys(d.tomas)) d.tomas[dia].push('g-4');
  const palabra = nombre.slice(0, 50);
  const receta = (id, suyo, x) => ({
    id, nombre: suyo, personas: 1, sarten: false, kcal: 5000, lleva: Array.from({ length: 14 }, (_, i) => ({ id: `r${i}`, texto: i % 2 ? `${nombre}ycilantropicado`.slice(0, 80) : `99 libras de ${nombre.slice(0, 40)} con cáscara` })),
    pasos: [{ texto: 'Pica todo muy menudito y déjalo listo en la tabla, porque esto va rápido y no hay tiempo de estar buscando nada en la nevera. '.repeat(3).slice(0, 300), minutos: 600, echa: ['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6'] }, { texto: nombre.repeat(5), minutos: 0, echa: ['r7'] }], ...x,
  });
  const enMenu = (r) => ({ receta: r, personas: 10, hecho: '', pedido: {} });
  const cocina = {
    menu: { [HOY]: ['g-r1', 'g-r2', 'ajiaco', 'frijoles'].map(enMenu), [correrDia(1)]: ['frijoles', 'g-r1'].map(enMenu), [correrDia(2)]: [enMenu('g-r2')], [correrDia(3)]: ['mojarra', 'sudado', 'lentejas', 'sancocho', 'crema'].map(enMenu) },
    recetas: [receta('g-r1', palabra), receta('g-r2', 'Arroz con pollo de la abuela con mucha verdura y p', { sarten: true, pasos: [] })],
    casa: { papa: HOY }, personas: 10,
  };
  return { ...d, cocina, metaKcal: 6000, metaAguaMl: 5000, agua: { ...d.agua, [HOY]: 9750 }, pesos: { ...d.pesos, [HOY]: 399.9 } };
}

function mercadoExagerado() {
  const d = structuredClone(mercado);
  const largo = 'Supercalifragilisticoespialidosamentedeliciosoconquesoyarroz';
  const frase = 'Detergente concentrado para ropa delicada de colores oscuros';
  const caro = { cantidad: 9999.5, unidad: 'paquete', precio: 9999999999 };
  d.cosas.push(
    { id: 'g-1', nombre: largo, pasillo: 'verduras', ...caro, nota: 'N'.repeat(80), lista: 'falta' },
    { id: 'g-2', nombre: frase, pasillo: 'verduras', ...caro, nota: 'Una nota larga para que no se le olvide a nadie cuál es la que toca comprar esta vez', lista: 'falta' },
    { id: 'g-3', nombre: `${frase}s`, pasillo: 'aseo', cantidad: 0, unidad: '', precio: 0, nota: '', lista: 'falta' },
    { id: 'g-4', nombre: `Otra ${largo}`.slice(0, 60), pasillo: 'aseo', ...caro, nota: '', lista: 'lleva' },
  );
  const cosas = d.cosas.slice(-4).map(({ id: _, nota: _n, lista: _l, ...c }) => c);
  for (const id of ['g-5', 'g-6']) d.compras.push({ id, fecha: HOY, lugar: 'Supercalifragilisticoespialidosoyalgomas', total: 9999999999999, cosas, gasto: 'g2' });
  return d;
}

function habitosExagerados() {
  const d = structuredClone(habitos);
  const largo = 'Supercalifragilisticoespialidosamentedeliciosoconquesoyarroz';
  const frase = 'Hacer los ejercicios de la espalda que me mandó la terapeuta';
  const [cama, , agua] = d.habitos;
  // Las cuatro grietas ocupadas, y por tres se riega hoy. Por la otra, al tocar «Caí».
  d.huecos = [largo, `${frase}s`.slice(0, 60), 'Fumar', 'Comprar por comprar'].map((nombre, i) => ({ id: `gh-${i}`, nombre, desde: '2017-01-02', caidas: [...ejemploHuecos(HOY)[i].caidas, ...(i ? [HOY] : [])], tapa: i ? { texto: largo } : { habito: 'g-1' }, lugar: i, dejado: '' }));
  d.huecos.push({ ...d.huecos[0], id: 'gh-9', dejado: '2024-02-29', caidas: ['2020-02-29'] });
  d.version = 2;
  const otro = (id, nombre, de, plan, mas) => ({ ...structuredClone(de), id, nombre, planes: [{ ...de.planes[0], ...plan }], ...mas });
  // Diez años de lo mismo: la repisa se llena.
  const siempre = Object.fromEntries(Array.from({ length: 3650 }, (_, i) => [new Date(Date.parse(HOY) - i * 86_400_000).toISOString().slice(0, 10), 30]));
  d.habitos.push(
    otro('g-1', largo, agua, { desde: '2017-01-02', meta: 30 }, { solo: '', hechos: siempre, vistos: {} }),
    otro('g-2', frase, cama, { dias: [], veces: 6 }),
    otro('g-3', `${frase}s`.slice(0, 60), cama, { dias: [0, 1, 3, 5] }, { rato: 'noche', color: 'morado' }),
    otro('g-4', `Otra ${largo}`.slice(0, 60), cama, { pausa: true }, { rato: 'noche', color: 'rojo' }),
    ...['Meditar', 'Comer una fruta', 'Llamar a mi mamá', 'Montar en bicicleta'].map((n, i) => otro(`g-${5 + i}`, n, cama, {}, { rato: ['manana', 'dia', 'noche'][i % 3], color: ['azul', 'rojo', 'turquesa'][i % 3] })),
  );
  return d;
}

/** Tres años de marcas, y hoy doce: con todo lo que se deja escribir y escoger. */
function animoExagerado() {
  const d = ejemploAnimo(HOY, { hace: 1000, deHoy: [] });
  const largo = 'Supercalifragilisticoespialidosamentedeliciosoconquesoyarroz';
  const frase = 'Una frase muy larga, para ver que no se salga de la pantalla ni se corte por la mitad, aunque la persona escriba hasta donde la app la deja y siga contando lo que pasó. '.repeat(2).slice(0, 280);
  const que = ['trabajo', 'familia', 'plata', 'descanso', 'salud', 'amistades'];
  const climas = ['tormenta', 'ventarron', 'despejado', 'sol', 'lluvia', 'neblina', 'nublado'];
  for (let i = 0; i < 12; i++) d.marcas.push(marcaDe(`g-${i}`, HOY, climas[i % 7], { hora: `${10 + i}:59`, que, texto: i % 2 ? largo : frase }));
  d.version = 2;
  d.escritos = [-70, -40, -3, -1, 0].map((n) => ({ id: sumarDias(HOY, n), texto: `${frase} ${largo.repeat(3)}\n\n${frase.repeat(6)}` }));
  d.cosas = [{ id: 'g-c', fecha: '2024-09-30', texto: frase }, { id: 'g-d', fecha: '2024-09-30', texto: largo.repeat(4) }];
  return d;
}

/** Todas las cosas de la casa, varias con dos tareas y todas para hoy, y la nevera llena: con todo lo que se deja escribir. */
function casaExagerada() {
  const d = structuredClone(casa);
  const largo = 'Supercalifragilisticoespialidosamentedeliciosoconquesoyarroz'.slice(0, 50);
  const frase = 'Lavar y desinfectar el tanque grande de la azotea ya';
  const caro = { quien: 'g-c1', costo: 9999999999999 };
  const vez = (id, fecha) => ({ id, fecha, ...caro });
  const toca = { cada: 18, desde: '2017-01-02', veces: [vez('g-1', '2018-09-30'), vez('g-2', '2024-09-30')] };
  d.tareas = [
    { id: 'g-t1', cosa: 'tanque', nombre: largo, ...toca },
    { id: 'g-t2', cosa: 'tanque', nombre: frase.slice(0, 50), ...toca, veces: [] },
    ...['canales', 'otros', 'colchon', 'ventilador', 'calentador', 'sofa', 'gato', 'nevera', 'estufa', 'filtro', 'lavadora', 'gas', 'extintor'].map((cosa, i) => ({ id: `g-t${i + 3}`, cosa, nombre: `${frase} ${cosa}`.slice(0, 50), ...toca, cada: 120 })),
  ];
  d.contactos.unshift({ id: 'g-c1', oficio: 'maestro', nombre: largo, telefono: '+57 (300) 000 0001 ext. 9' }, { id: 'g-c2', oficio: 'plomero', nombre: 'Don Hermenegildo de los Santos Reyes y de la Cruz', telefono: '300 000 0002' });
  const factura = 'En la carpeta azul de los papeles importantes, en el cajón de abajo del escritorio';
  d.garantias.push({ id: 'g-g1', nombre: largo, compra: '2024-09-30', hasta: '2089-09-30', nota: factura.slice(0, 80) }, { id: 'g-g2', nombre: frase.slice(0, 50), compra: '', hasta: '2020-09-30', nota: largo });
  return d;
}

/** Doce cosas para hoy, a lápiz y con todo lo que se deja escribir, las de ayer sin tachar, y lo que se repite de todas las maneras. */
function almanaqueExagerado() {
  const largo = 'Supercalifragilisticoespialidosamentedeliciosoconquesoyarrozcongandulesycocopues'.slice(0, 80);
  const frase = 'Acompañar a la tía Hermenegilda a la cita con el especialista del otro lado del río';
  const a = (n) => new Date(Date.parse(`${HOY}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
  const suelta = (i, x) => nota(`g-${i}`, (i % 3 ? frase : largo).slice(0, 80 - (i % 7)), HOY, x);
  return {
    version: 1,
    notas: [
      ...Array.from({ length: 8 }, (_, i) => suelta(i, { hora: i % 2 ? '' : `${10 + i}:45`, hechas: i % 4 === 3 ? [HOY] : [] })),
      ...['dia', 'semana', 'dos', 'mes', 'ano'].map((repite, i) => nota(`g-r${i}`, frase.slice(0, 80), a(-400), { repite, hora: '22:30', dias: repite === 'semana' ? [0, 1, 2, 3, 4, 5, 6] : [] })),
      nota('g-ayer', largo, a(-3)), nota('g-ayer2', frase.slice(0, 80), a(-2)),
      ...Array.from({ length: 6 }, (_, i) => nota(`g-m${i}`, frase.slice(0, 80), a(3), { hora: '23:50' })),
    ],
    pegada: HOY, sellos: { animo: true },
  };
}

/** Una estantería con los títulos, los nombres y los números más largos que se dejan escribir. */
function estanteriaExagerada() {
  const d = structuredClone(estanteria);
  const largo = 'Supercalifragilisticoespialidosamentedeliciosoconquesoyarroz'.repeat(2).slice(0, 80);
  const frase = 'Historia verdadera de los que se fueron por el río y nunca volvieron a contar nada'.slice(0, 80);
  const persona = 'Hermenegildodelossantosr';
  const de = (en) => d.cosas.filter((x) => x.en === en);
  const [libro, serie, otro] = de('voy');
  Object.assign(libro, { titulo: largo, de: largo.slice(0, 50), largo: 9999, va: 9998, reco: persona, ajeno: { de: persona, para: '2024-09-30' } });
  Object.assign(serie, { temporadas: Array(40).fill(30), largo: 1200, va: 1199 });
  Object.assign(otro, { titulo: frase, de: frase.slice(0, 50), largo: 9999, va: 1, reco: 'Don Álvaro de los Santos' });
  de('repisa').forEach((x, i) => {
    x.titulo = i % 2 ? frase.slice(i) : largo.slice(0, 80 - i * 4);
    if (x.prestado) x.prestado.a = persona;
    x.finales.at(-1).dejo = largo.repeat(2).slice(0, 120);
  });
  de('pila').forEach((x, i) => Object.assign(x, { titulo: i % 2 ? frase.slice(i) : largo, reco: persona }));
  const [dejada] = de('caja');
  dejada.titulo = largo;
  d.cosas.push({ ...structuredClone(dejada), id: 'g-1', titulo: frase });
  return d;
}

/** Más de un año moviéndose todos los días, con los números más grandes que se dejan poner y un cronómetro que va en horas; y del médico, los textos más largos que caben. */
function saludExagerada() {
  const largo = (t, n) => t.repeat(Math.ceil(n / t.length)).slice(0, n).trim();
  const que = ['caminar', 'correr', 'bici', 'bailar', 'futbol', 'gimnasio', 'casa', 'nadar', 'otro'];
  const hace3h = Date.now() - 3.2 * 3_600_000;
  return {
    version: 2,
    movs: Array.from({ length: 400 }, (_, i) => ({ id: `g-${i}`, fecha: correrDia(i - 399), que: que[i % 9], min: [600, 5, 285][i % 3], como: ['suave', 'medio', 'fuerte'][i % 3] })),
    tomas: Array.from({ length: 14 }, (_, i) => ({ id: correrDia(-31 * (13 - i)), fecha: correrDia(-31 * (13 - i)), pulso: i % 2 ? 250 : 25, silla: i % 2 ? 1 : 200, plancha: i % 2 ? 3600 : 1 })),
    noches: Array.from({ length: 400 }, (_, i) => ({ id: correrDia(i - 399), fecha: correrDia(i - 399), dormi: [-600, 700, 0][i % 3], desperto: [360, 1430, 65][i % 3], amanecio: ['descansado', 'normal', 'cansado'][i % 3] })),
    sueno: { meta: 600, levanta: 1435 },
    acostado: 0,
    cuerpo: Array.from({ length: 14 }, (_, i) => ({ id: correrDia(-31 * (13 - i)), fecha: correrDia(-31 * (13 - i)), ...Object.fromEntries(['cuello', 'pecho', 'brazo', 'antebrazo', 'cintura', 'cadera', 'muslo', 'pantorrilla'].map((z) => [z, i % 2 ? 249.5 : 130.5])) })),
    zonas: [],
    quiere: 'mantener',
    meta: 2000,
    marcha: { que: 'gimnasio', empezo: hace3h, desde: hace3h, lleva: 0, corre: true },
    vacias: {},
    citas: [-400, -30, 0, 2, 3, 40, 400].map((dias, i) => ({
      id: `ci-${i}`, que: largo('Otorrinolaringología pediátrica y ', 60), fecha: correrDia(dias), hora: dias ? '12:30' : '00:00', donde: largo('Consultorio 1204, torre de especialistas, ', 60),
      preguntas: Array.from({ length: 5 }, (_, n) => largo(`¿${n} y qué hago si me vuelve a doler cuando hago ejercicio? `, 160)),
    })),
    remedios: Array.from({ length: 6 }, (_, i) => ({
      id: `re-${i}`, nombre: largo('Hidroclorotiazida con losartán potásico 100 mg ', 60), dice: largo('Una después de cada comida, con bastante agua, ', 80), alDia: i ? 24 : 1, quedan: [999, 0, null, 1, 120, 5][i], trae: 999, fecha: HOY, veces: [1, 23, 24, 0, 2, 0][i], pedido: i === 4 ? HOY : '',
    })),
    senti: Array.from({ length: 30 }, (_, i) => ({ id: `se-${i}`, fecha: correrDia(-i * 5), que: largo('Dolor en la espalda baja al levantarme, que se me pasa caminando. ', 200) })).reverse(),
    emergencia: { sangre: 'AB−', alergias: largo('Penicilina, sulfas, mariscos, ', 160), eps: largo('Entidad Promotora de Salud de ejemplo ', 60), avisar: largo('María Alejandra Restrepo Villavicencio ', 60), telefono: '+57 (300) 000 0000 ext. 12' },
  };
}

/**
 * Corre dentro de la página: devuelve la lista de problemas de lo que se está viendo.
 * A mitad de una pantalla larga basta con soloEncimados: lo demás se mide aunque no se vea.
 */
function revisar([SE_DESLIZA, soloEncimados]) {
  const malas = new Set();
  const capa = [...document.querySelectorAll('.hoja-fondo:not(.saliendo) .hoja')].at(-1) ?? [...document.querySelectorAll('.co-llena:not([inert])')].at(-1) ?? document.querySelector('.sa-encima:not(.saliendo), .cosecha:not(.saliendo)') ?? document.querySelector('.co-cocina') ?? document.querySelector('.app');
  const marco = capa.getBoundingClientRect();
  const nombre = (el) => `<${el.tagName.toLowerCase()} class="${el.className?.baseVal ?? el.className}"> «${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 50)}»`;
  const seVe = (el) => {
    const r = el.getBoundingClientRect();
    // En Almanaque, los de hojear solo se ven al llegar con el teclado, y el número que se transparenta es un adorno.
    return r.width > 0 && r.height > 0 && !el.closest('.oculto, [inert], .tabla-corre, .al-hojear, .al-transparenta') && el.checkVisibility({ visibilityProperty: true });
  };
  const todos = [...capa.querySelectorAll('*')].filter(seVe);
  if (document.scrollingElement.scrollWidth > innerWidth + 1) malas.add('la página se corre hacia los lados');

  for (const el of soloEncimados ? [] : todos) {
    // Esos se corren hacia los lados. El cuadro del trapo, los dibujos de Almanaque, el cielo de Ánimo y las cocas del menú recortan lo suyo, y la estela de Salud se pierde por el borde.
    if (el.parentElement.closest('.filtros, .co-chips, .v-oficios, .t-cuadro, .al-paisaje, .a-escena, .al-tendedero, .co-dentro, .sa-chips, .sa-ques, .sa-escena, .sa-pista, .sa-metro, .mj-corre')) continue;
    const r = el.getBoundingClientRect();
    if (r.right > marco.right + 1 || r.left < marco.left - 1) malas.add(`se sale de la pantalla: ${nombre(el)}`);
    const textos = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (!textos.length || el.matches('textarea')) continue; // lo escrito en un campo se mide con el campo
    for (const t of textos) {
      const rango = document.createRange();
      rango.selectNodeContents(t);
      const rt = rango.getBoundingClientRect();
      if (rt.right > marco.right + 1 || rt.left < marco.left - 1) malas.add(`texto por fuera de la pantalla: ${nombre(el)} (${Math.round(rt.left)} a ${Math.round(rt.right)}, y la pantalla va de ${Math.round(marco.left)} a ${Math.round(marco.right)})`);
    }
    // Una palabra de las que caben en un renglón no se parte en dos.
    for (const t of textos) {
      for (const { 0: palabra, index } of t.textContent.matchAll(/[\p{L}\p{N}]+/gu)) {
        if (palabra.length > 20 || (palabra.length > 11 && getComputedStyle(el).hyphens === 'auto')) continue; // esas no caben, o se parten con su guion
        const rango = document.createRange();
        rango.setStart(t, index);
        rango.setEnd(t, index + palabra.length);
        if (new Set([...rango.getClientRects()].map((x) => Math.round(x.top))).size > 1) malas.add(`palabra partida: «${palabra}» en ${nombre(el)}`);
      }
    }
    // Lo que dice un botón queda dentro del botón.
    const boton = el.closest('button, .segmento span, .temas span')?.getBoundingClientRect();
    if (boton) {
      const rango = document.createRange();
      rango.selectNodeContents(el);
      const rt = rango.getBoundingClientRect();
      if (rt.right > boton.right + 1 || rt.left < boton.left - 1) malas.add(`no cabe en su botón: ${nombre(el)}`);
    }
    const s = getComputedStyle(el);
    if (s.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1) malas.add(`texto cortado: ${nombre(el)} (${el.scrollWidth} en ${el.clientWidth})`);
  }

  // Dos textos que quedaron uno encima del otro, o un texto y un botón.
  /** Solo la parte que se ve de esos rectángulos: lo que se desliza por debajo de otra cosa no cuenta. */
  const aLaVista = (el, rectangulos) => {
    const ventana = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    for (let x = el; x && x !== document.body; x = x.parentElement) {
      if (getComputedStyle(x).overflowY === 'visible') continue;
      const r = x.getBoundingClientRect();
      for (const lado of ['left', 'top']) ventana[lado] = Math.max(ventana[lado], r[lado]);
      for (const lado of ['right', 'bottom']) ventana[lado] = Math.min(ventana[lado], r[lado]);
    }
    return [...rectangulos].map((r) => ({
      el, alto: r.height, left: Math.max(r.left, ventana.left), right: Math.min(r.right, ventana.right), top: Math.max(r.top, ventana.top), bottom: Math.min(r.bottom, ventana.bottom),
    })).filter((r) => r.right > r.left && r.bottom > r.top);
  };
  /** El título de un día se queda pegado arriba y su lista pasa por debajo: está bien si es él el que se ve. */
  const pegado = new Map(todos.filter((el) => getComputedStyle(el).position === 'sticky').flatMap((el) => [el, ...el.querySelectorAll('*')].map((x) => [x, el])));
  const loTapa = (a, b) => {
    const de = pegado.get(a.el);
    if (!de || de === pegado.get(b.el) || !/^rgb\(/.test(getComputedStyle(de).backgroundColor)) return false;
    const [x, y] = [(Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2, (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2];
    return de.contains(document.elementFromPoint(x, y));
  };
  const seMontan = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1
    && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.4 * Math.min(a.alto, b.alto)
    && !loTapa(a, b) && !loTapa(b, a);
  const letreros = todos.flatMap((el) => {
    if (el.closest('svg')) return [];
    const textos = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    return textos.flatMap((t) => {
      const rango = document.createRange();
      rango.selectNodeContents(t);
      // Un número no baja de su renglón: el sitio que se guarda para la cola de una «g» queda libre.
      const cola = /^[\d.]+$/.test(t.textContent) ? Number.parseFloat(getComputedStyle(el).fontSize) * 0.35 : 0;
      return aLaVista(el, [...rango.getClientRects()].map((r) => new DOMRect(r.x, r.y, r.width, r.height - cola)));
    });
  });
  letreros.forEach((a, i) => letreros.slice(i + 1).forEach((b) => {
    // Las letras de imán de la nevera van torcidas: sus cajas se cruzan, y las letras no.
    if (a.el !== b.el && !a.el.closest('.n-letras')?.contains(b.el) && seMontan(a, b)) malas.add(`textos encimados: ${nombre(a.el)} y ${nombre(b.el)}`);
  }));
  const botones = todos.filter((el) => el.matches('button, .segmento label')).flatMap((el) => aLaVista(el, [el.getBoundingClientRect()]));
  for (const t of letreros) {
    for (const b of botones) {
      if (!b.el.contains(t.el) && !t.el.contains(b.el) && seMontan(t, b)) malas.add(`un botón encima de un texto: ${nombre(b.el)} y ${nombre(t.el)}`);
    }
  }
  if (soloEncimados) return [...malas];

  // Los toques: 44 píxeles de lado, como piden Apple y las guías de accesibilidad.
  // La moneda de «Anotar» se asoma sobre la lista, y «Guardar» se queda pegado abajo: solo estorban si ya no se puede
  // bajar más.
  const lista = capa.querySelector('.contenido');
  const sePuedeBajar = lista && lista.scrollTop + lista.clientHeight < lista.scrollHeight - 4;
  const moneda = sePuedeBajar ? capa.querySelector('.barra-central i')?.getBoundingClientRect().top : undefined;
  const toques = capa.querySelectorAll('button, summary, a[href], input:not([type=radio]):not([type=checkbox]):not([type=file]), .segmento label, .temas label, .escoger label, .casilla');
  for (const toque of toques) {
    // Un campo dentro de su nombre se abre tocando cualquiera de los dos.
    const el = toque.closest('label') ?? toque;
    if (!seVe(el) || getComputedStyle(el).pointerEvents === 'none') continue;
    const r = el.getBoundingClientRect();
    if (r.height < 43.5 || r.width < 43.5) malas.add(`muy pequeño para el dedo: ${nombre(el)} (${Math.round(r.width)}×${Math.round(r.height)})`);
    // ¿Hay algo encima? Solo si su centro está dentro de la parte que se ve.
    const caja = (el.closest('.co-tabla') ?? el.closest(SE_DESLIZA))?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight };
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    if (y <= caja.top + 1 || y >= Math.min(caja.bottom, moneda ?? caja.bottom) - 1) continue;
    const deLado = el.closest('.filtros, .co-chips, .v-oficios, .sa-chips, .sa-ques, .mj-corre')?.getBoundingClientRect(); // lo que falta por correr hacia un lado no se ve
    if (deLado && (x <= deLado.left || x >= deLado.right)) continue;
    const encima = document.elementFromPoint(x, y);
    if (pegado.has(encima) && (lista?.scrollTop > 4 || sePuedeBajar)) continue; // va pasando por debajo del título de su día
    if (encima && !el.contains(encima) && !encima.contains(el)) malas.add(`tapado: ${nombre(el)} por ${nombre(encima)}`);
  }

  // Lo de abajo siempre a la vista.
  for (const el of capa.querySelectorAll('.hoja-pie button, .barra-abajo button, .pie-fijo button, .co-pie button, .cs-abajo > .boton')) {
    if (el.closest('[inert]')) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom > innerHeight + 1 || r.top < 0) malas.add(`no se ve completo: ${nombre(el)}`);
  }
  return [...malas];
}

const TAMANOS = [
  ['320×568', { ancho: 320, alto: 568 }],
  ['360×640', { ancho: 360, alto: 640 }],
  ['412×915', { ancho: 412, alto: 915 }],
  ['acostado, 740×360', { ancho: 740, alto: 360 }],
];
const NOMBRE_LARGO = { version: 1, modulos: ['finanzas', 'alimentacion', 'mercado', 'habitos', 'animo', 'casa', 'almanaque', 'estanteria', 'salud'], desde: `${HOY}T05:00:00.000Z`, ultimaCopia: `${HOY}T05:00:00.000Z`, nombre: 'Supercalifragilisticoespialido' };
const VARIANTES = [
  ['', { datos: sencillo, comida, mercado, habitos, animo, casa, almanaque, estanteria, salud }, 16],
  [', datos exagerados', { datos: exagerado(), comida: comidaExagerada(), mercado: mercadoExagerado(), habitos: habitosExagerados(), animo: animoExagerado(), casa: casaExagerada(), almanaque: almanaqueExagerado(), estanteria: estanteriaExagerada(), salud: saludExagerada(), ajustes: NOMBRE_LARGO }, 16],
  [', letra grande', { datos: completo, comida, mercado, habitos, animo, casa, almanaque, estanteria, salud }, 22],
];

/** Lo que se desliza hacia abajo en cada pantalla. */
const SE_DESLIZA = '.hoja-cuerpo, .contenido, .co-rueda, .sa-paso';

/** Lo que comparten los recorridos: mirar cada pantalla, moverse y, al final, decir los problemas. */
async function recorrer({ p, sinHoja }, letra) {
  const problemas = new Set();
  await p.evaluate((l) => { document.documentElement.style.fontSize = `${l}px`; }, letra);
  const revisarAqui = async (donde, soloEncimados = false) => {
    for (const m of await p.evaluate(revisar, [SE_DESLIZA, soloEncimados])) problemas.add(`${donde}: ${m}`);
  };
  /** Baja lo que se está viendo esas pantallas (0 es arriba; Infinity, el final). Dice si había hasta dónde. */
  const deslizar = (pantallas) => p.evaluate(async ([cuales, pantallas]) => {
    const c = [...document.querySelectorAll(cuales)].filter((e) => !e.closest('.saliendo, [inert]')).at(-1);
    const [tope, hasta] = [c?.scrollHeight - c?.clientHeight, pantallas && pantallas * c?.clientHeight * 0.85];
    if (!c || tope <= 4 || (hasta >= tope && pantallas !== null)) return false;
    // Dos veces: en una lista larga, los renglones se miden cuando ya se van a ver.
    for (let i = 0; i < 2; i++) {
      c.scrollTo(0, pantallas === null ? c.scrollHeight : hasta);
      await new Promise((bien) => requestAnimationFrame(() => requestAnimationFrame(bien)));
    }
    return true;
  }, [SE_DESLIZA, Number.isFinite(pantallas) ? pantallas : null]);
  /** Que termine de abrir o de moverse, y que lo que se acaba de tocar vuelva a su tamaño. */
  const quieto = async () => {
    await p.waitForTimeout(60);
    // El cielo de Ánimo, la ropa de Casa, lo de Almanaque y el corazón de Salud se mueven un rato, y no corren nada de su sitio.
    await p.waitForFunction(() => !document.querySelector('button:active') && !document.getAnimations().some((a) => a.playState === 'running' && !a.effect.target?.closest('.a-cielo, .a-abrigo, .co-vapor, .co-fogon, .late') && !(a.effect.target?.closest('.o-casa, .al-contenido') && a.effect.getComputedTiming().endTime === Infinity)));
  };
  return {
    async mirar(donde) {
      await quieto();
      await revisarAqui(donde);
      // También lo que queda más abajo. En una lista larguísima, unas pantallas y el final.
      for (let i = 1; i <= 4 && (await deslizar(i)); i++) await revisarAqui(`${donde}, más abajo`, true);
      if (!(await deslizar(Infinity))) return;
      await quieto();
      await revisarAqui(`${donde}, abajo`);
    },
    subir: () => deslizar(0),
    ir: (n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap(),
    async cerrar() {
      await p.keyboard.press('Escape');
      await sinHoja();
    },
    /** Cierra la hoja de encima y deja la otra. */
    async cerrarUna() {
      const habia = await p.locator('.hoja-fondo:not(.saliendo)').count();
      await p.keyboard.press('Escape');
      await p.waitForFunction((n) => document.querySelectorAll('.hoja').length === n, habia - 1);
    },
    terminar() {
      if (problemas.size) throw new Error([...problemas].slice(0, 14).join('\n'));
    },
  };
}

/** En «Traer datos», escoge una copia de Avocado. */
async function escogerCopia(p, suyo) {
  await p.locator('input[type=file]').setInputFiles({ name: 'avocado-copia.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(comoAvocado(suyo, `${HOY}T12:00:00.000Z`))) });
  await p.getByText('Esto trae tu copia de Avocado').waitFor();
}

/** Cocina, dentro de Alimentación. */
async function deCocina(t, letra) {
  const { p, tocar, boton, atras } = t;
  const { mirar, subir, cerrar, terminar } = await recorrer(t, letra);
  const parte = (n) => p.locator('.co-arriba').getByRole('button', { name: n }).tap();
  await tocar('Abrir Alimentación');
  await p.locator('#root nav').getByRole('button', { name: 'Cocina', exact: true }).tap();
  await mirar('El menú');
  await subir();
  await p.locator('.co-hoy .co-abre').tap();
  await mirar('Un día del menú');
  await tocar('Otro plato');
  await mirar('Escoger un plato');
  await tocar('Ya no');
  await parte('Recetas');
  await mirar('Recetas');
  await subir();
  await tocar('Con lo que tengo');
  await mirar('Con lo que tengo');
  await subir();
  await tocar(/^En tu casa hay/);
  await mirar('Lo que hay en mi casa');
  await cerrar();
  await p.getByLabel('Buscar recetas').fill('nada que ver');
  await mirar('Buscar sin suerte');
  await p.getByLabel('Buscar recetas').fill('');
  await tocar('Las mías');
  await mirar('Las mías');
  await subir();
  await p.locator('.co-platos button').first().tap();
  await mirar('Una receta mía');
  await tocar('Al menú');
  await mirar('Qué día se cocina');
  await cerrar();
  await tocar('Cambiarla');
  await mirar('Cambiar una receta');
  await atras();
  await p.locator('.co-escribir').waitFor({ state: 'detached' });
  await atras();
  await tocar('Escribir una receta mía');
  await mirar('Escribir una receta');
  await tocar('Cerrar');
  await parte(/^Comprar/);
  await mirar('Lo que falta');
  await tocar(/^Pasar/);
  await p.locator('.aviso').waitFor();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 8000 });
  await mirar('Lo que ya se pidió');
  // Se cocina el primer plato del día, y en datos exagerados es una receta propia con de todo.
  await parte('Menú');
  await p.locator('.co-hoy .co-abre').tap();
  await tocar(/^Cocinar/);
  const sigue = p.locator('.co-sigue');
  for (let paso = 1; ; paso++) {
    await mirar(`Cocinando, paso ${paso}`);
    const faltan = p.locator('.co-tabla button:enabled');
    while (await faltan.count()) {
      await faltan.first().tap();
      await p.waitForFunction(() => !document.querySelector('.co-volando'));
    }
    if (await p.locator('.co-perilla').count()) {
      await mirar(`Cocinando, el reloj del paso ${paso}`);
      await p.locator('.co-perilla').tap();
      await mirar(`Cocinando, el reloj del paso ${paso} andando`);
    }
    if ((await sigue.innerText()) === 'Servir') break;
    await sigue.tap();
  }
  await sigue.tap();
  await mirar('Servir');
  await cerrar();
  await tocar('Salir de cocinar');
  await subir();
  await mirar('El menú, con algo en la olla');
  await boton(/^Dejar de cocinar/).tap();
  terminar();
}

/** Lo que hay por fuera de los módulos, y Finanzas. */
async function finanzas(t, letra) {
  const { p, tocar, boton, escoger } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  await mirar('Inicio');
  await subir();
  const otras = boton(/^Ver las otras/);
  if (await otras.count()) await otras.tap();
  await mirar('Inicio, con todo lo de hoy');
  await subir();
  await tocar('Cambiar el orden');
  await mirar('Inicio, ordenando');
  await tocar('Listo');
  await subir();
  await tocar(/^Mi panal/);
  await mirar('Mi panal');
  await p.locator('.mp-celda:not(.mp-llena)[aria-label*="lleva"]').last().tap();
  await mirar('Mi panal, una que va llenándose');
  await tocar('Volver a Inicio');
  await subir();
  await tocar('Anotar');
  await mirar('Qué anotas');
  await cerrar();
  await subir();
  await tocar('Novedades');
  await mirar('Novedades');
  await p.locator('.novedades details').evaluateAll((l) => l.forEach((d) => (d.open = true)));
  await mirar('Novedades, todas abiertas');
  await cerrar();
  await tocar('Ajustes');
  for (const m of ['Finanzas', 'Alimentación', 'Mercado', 'Hábitos', 'Ánimo', 'Casa', 'Almanaque']) {
    await tocar(`Cómo funciona ${m}`);
    await mirar(`Ficha de ${m}`);
    await cerrar();
  }
  await subir();
  await mirar('Ajustes');
  await tocar('Reiniciar la aplicación');
  await mirar('Reiniciar');
  await cerrar();
  await tocar('Escoger un archivo');
  await mirar('Traer datos');
  await escogerCopia(p, comida);
  await mirar('Traer datos, con otros aquí');
  await tocar('Volver');
  await tocar('Inicio');
  await tocar('Abrir Finanzas');
  await mirar('Resumen');
  await escoger('Seis meses');
  await p.getByText('Ver los seis meses en una tabla').tap();
  await mirar('Resumen, seis meses');
  await subir();
  await p.locator('.mes .marranito').tap();
  await p.locator('.cuenta-clara').first().waitFor();
  await mirar('De dónde salen las cifras');
  await cerrar();
  await subir();
  await boton('Mes anterior').tap();
  await mirar('Resumen, otro mes');
  await subir();
  const varias = (await p.locator('.en-cuentas').count()) > 0;
  await tocar('Cuentas');
  await mirar('Cuentas');
  await tocar('Nueva cuenta');
  await mirar('Cuenta nueva');
  await cerrarUna();
  if (varias) {
    await tocar('Pasar plata de una a otra');
    await mirar('Traslado');
    await cerrarUna();
    await p.locator('.hoja .fila').last().tap();
    await mirar('Una cuenta');
    await tocar('Corregir saldo');
    await mirar('Corregir el saldo');
    await cerrarUna();
    await tocar(/^Cambiar /);
    await mirar('Cambiar cuenta');
    await tocar('Quitar esta cuenta');
    await mirar('Quitar una cuenta');
    await cerrarUna();
    await cerrarUna();
    await cerrarUna();
    await cerrar();
  } else await cerrar();

  await ir('Movimientos');
  await mirar('Movimientos');
  await subir();
  await p.locator('.dia .fila').first().tap();
  await mirar('Cambiar movimiento');
  await cerrar();
  await p.getByLabel('Buscar en tus movimientos').fill('nada que ver');
  await mirar('Buscar sin suerte');
  await tocar('Ver todos');
  await tocar('Volver a este mes');
  await tocar('Mes siguiente');
  await tocar('Mes siguiente');
  await mirar('Un mes sin nada');
  await tocar('Volver a este mes');
  await mirar('Movimientos de este mes');

  await ir('Presupuesto');
  await mirar('Presupuesto');
  await subir();
  await tocar(varias ? 'Cambiar' : 'Poner un tope');
  await mirar('Tope');
  await cerrar();
  await p.locator('.limites button').first().tap();
  await mirar('Una categoría');
  await p.locator('.recuadro').tap();
  await mirar('Límite');
  await cerrarUna();
  await tocar(/^Cambiar /);
  await mirar('Cambiar categoría');
  await cerrarUna();
  await cerrar();
  await tocar('Nuevo pago fijo');
  await mirar('Pago fijo nuevo');
  await cerrar();
  if (varias) {
    await p.locator('.fila', { hasText: 'Cada mes' }).first().tap();
    await mirar('Cambiar pago fijo');
    await cerrar();
  }

  await ir('Metas');
  await mirar('Metas');
  for (const [n, que] of [[/^Aportar a /, 'Aporte'], [/^Anotar un pago de /, 'Pago'], ['Nueva meta', 'Meta nueva'], ['Nueva deuda', 'Deuda nueva']]) {
    await boton(n).last().tap();
    if (que === 'Pago') await p.getByRole('switch').tap();
    await mirar(que);
    await cerrar();
  }
  for (const [cual, que] of [['first', 'meta'], ['last', 'deuda']]) {
    await p.locator('.avance-datos')[cual]().tap();
    await mirar(`Una ${que}`);
    await tocar(`Cambiar la ${que}`);
    await mirar(`Cambiar ${que}`);
    await cerrarUna();
    await cerrar();
  }

  await ir('Anotar');
  await mirar('Anotar');
  await p.getByRole('group', { name: 'Categoría' }).getByRole('button').first().tap();
  await tocar('Más categorías');
  await tocar('Más');
  await tocar('7');
  await mirar('Anotar, con todo abierto');
  await tocar('Otra categoría');
  await mirar('Categoría nueva');
  await cerrarUna();
  await cerrar();
  await tocar('Opciones de Finanzas');
  await mirar('Opciones');
  await tocar('Borrar los datos de Finanzas');
  await mirar('Borrar');
  terminar();
}

async function deMercado(t, letra) {
  const { p, tocar, boton } = t;
  const { mirar, ir, subir, cerrar, terminar } = await recorrer(t, letra);
  await tocar('Abrir Mercado');
  await mirar('Lista');
  await tocar(/^En la bolsa: /);
  await mirar('Lista, con lo de la bolsa a la vista');
  await subir();
  for (const cual of ['first', 'last']) {
    await p.locator('.pasillo .cuanto')[cual]().tap();
    await mirar(`Una cosa (${cual})`);
    await cerrar();
  }
  await p.locator('.pasillo .cuanto').first().tap();
  await p.locator('.hoja').getByLabel('En qué se mide').selectOption({ label: 'Gramo' });
  await mirar('Una cosa, en gramos');
  await cerrar();
  await ir('Agregar');
  await mirar('Agregar');
  await tocar('Lácteos');
  await mirar('Agregar, por pasillo');
  const campo = p.getByRole('textbox', { name: 'Qué falta' });
  await campo.fill('2 libras de arroz a 4.200, leche x4 (deslactosada), 10 bolsas de Supercalifragilisticoespialidoso y papa');
  await mirar('Agregar, con algo escrito');
  await campo.fill(Array.from({ length: 30 }, (_, i) => `cosa número ${i + 1}`).join('\n'));
  await mirar('Agregar, con una lista larga');
  await tocar('Agregar a la lista');
  await p.getByRole('heading', { name: 'Ya quedó en la lista' }).waitFor();
  await mirar('Agregar, después de agregar');
  await cerrar();
  await tocar('Terminar');
  await mirar('Terminar');
  await tocar('Otro');
  await boton('7').tap();
  await mirar('Terminar, en otro lugar');
  const enFinanzas = p.getByRole('switch', { name: /Anotarlo en Finanzas/ });
  await enFinanzas.locator('xpath=..').tap();
  await mirar('Terminar, sin anotar el gasto');
  await cerrar();
  await ir('Compras');
  await mirar('Compras');
  await subir();
  await p.locator('.dia .fila').first().tap();
  await mirar('Una compra');
  await tocar('Poner todo en la lista');
  await p.getByRole('heading', { name: 'Mercado' }).waitFor();
  await p.locator('.aviso', { hasText: 'Quedó todo en la lista' }).waitFor();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await mirar('Lista, después de repetir una compra');
  terminar();
}

async function deHabitos(t, letra) {
  const { p, tocar } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  await tocar('Abrir Hábitos');
  await mirar('Hoy');
  await subir();
  for (const recogidos = p.locator('.h-recogido'); await recogidos.count(); ) await recogidos.first().tap();
  await mirar('Hoy, con todo abierto');
  await subir();
  await p.locator('.h-semana button').first().tap();
  await mirar('El lunes');
  await p.locator('.h-semana button:not(:disabled)').last().tap();
  for (const cual of ['first', 'last']) {
    await p.locator('.h-renglon .boton-icono')[cual]().tap();
    await mirar(`Un hábito (${cual})`);
    await p.locator('.h-dia:not(.hecho):is(button)').first().tap();
    await tocar('Mes anterior');
    await mirar(`Un hábito, otro mes (${cual})`);
    await tocar('Cambiar');
    await mirar(`Cambiar (${cual})`);
    await tocar('Cambiar el dibujo');
    await mirar(`Cambiar, los dibujos (${cual})`);
    await tocar('Cambiar el dibujo');
    await tocar('Escoger días');
    await mirar(`Cambiar, los días (${cual})`);
    await tocar('Unas veces por semana');
    await mirar(`Cambiar, unas veces (${cual})`);
    await cerrarUna();
    await cerrar();
  }
  await p.locator('.hu-renglon .hu-cai').first().tap();
  await p.locator('.aviso').waitFor();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await mirar('Hoy, al caer');
  for (const cual of ['first', 'last']) {
    await p.locator('.hu-renglon .h-marca')[cual]().tap();
    await mirar(`Lo que dejo (${cual})`);
    await p.locator('.hu-dia').first().tap();
    await tocar('Mes anterior');
    await mirar(`Lo que dejo, otro mes (${cual})`);
    await tocar('Cambiar');
    await mirar(`Cambiar lo que dejo (${cual})`);
    await tocar('Otra cosa');
    await mirar(`Cambiar lo que dejo, con otra cosa (${cual})`);
    await cerrarUna();
    await cerrar();
  }
  await ir('Nuevo');
  await t.escoger('Para dejar');
  await mirar('Nuevo, para dejar');
  if (await p.getByRole('textbox', { name: 'Qué quieres dejar' }).isEnabled()) {
    await p.getByRole('textbox', { name: 'Qué quieres dejar' }).fill('Dejar de comer tanto Supercalifragilisticoespialidoso por la noche');
    await mirar('Nuevo, para dejar, con algo escrito');
  }
  await t.escoger('Para sembrar');
  if (await p.getByRole('textbox', { name: 'Qué quieres hacer' }).inputValue()) await mirar('Nuevo, si parece algo para dejar');
  await cerrar();
  await ir('Nuevo');
  await mirar('Nuevo');
  const campo = p.getByRole('textbox', { name: 'Qué quieres hacer' });
  await campo.fill('Tomar 30 vasos de agua con Supercalifragilisticoespialidoso todos los días por la mañana');
  await mirar('Nuevo, con algo escrito');
  await tocar('Cambiar el dibujo');
  await mirar('Nuevo, los dibujos');
  await tocar('Sembrar');
  await t.sinHoja();
  await mirar('Hoy, con uno más');
  await ir('Jardín');
  await mirar('Jardín');
  await subir();
  await p.locator('.h-repisa button').first().tap();
  await mirar('Una matera de la repisa');
  await cerrar();
  await p.locator('.h-lista .h-marca').first().tap();
  await mirar('Lo que ya dejé');
  await tocar('Cambiar');
  await mirar('Cambiar lo que ya dejé');
  await cerrarUna();
  await cerrar();
  const deAntes = p.getByRole('button', { name: 'Ver las de antes' });
  if (await deAntes.count()) {
    await deAntes.tap();
    await mirar('Jardín, con todas');
  }
  terminar();
}

async function deAnimo(t, letra) {
  const { p, tocar, escoger } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  await tocar('Abrir Ánimo');
  await mirar('Hoy');
  await p.getByRole('switch', { name: 'Tapar mi cielo en Inicio' }).tap();
  await tocar('Volver a Inicio');
  await mirar('Inicio, con la cortina cerrada');
  await tocar('Abrir Ánimo');
  await tocar('Ver los siete climas');
  await mirar('Los siete climas');
  await subir();
  await tocar(/^Despejado/);
  await mirar('Hoy, marcando');
  await subir();
  await tocar('Escribir algo');
  await mirar('Escribir algo');
  await p.locator('.a-papel').fill('El tinto en el balcón, sin afán y con Supercalifragilisticoespialidosamentedeliciosoconquesoyarroz por todas partes');
  await tocar('Listo');
  await t.sinHoja();
  await tocar('Trabajo');
  await mirar('Hoy, con algo escrito');
  await tocar('Guardar');
  await p.waitForFunction(() => !document.querySelector('.a-mas').dataset.abierto);
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await mirar('Hoy, después de guardar');
  await tocar('Ver lo que marcaste hoy');
  await mirar('Lo de hoy');
  for (const cual of ['first', 'last']) {
    await p.locator('.a-fila')[cual]().tap();
    await mirar(`Corregir (${cual})`);
    await cerrarUna();
  }
  await cerrar();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await ir('Diario');
  await mirar('El diario');
  await tocar('Dame una pregunta');
  await p.locator('.ad-parte textarea').last().fill(`Con mi hermano en el cerro. ${'Supercalifragilisticoespialidosamentedeliciosoconquesoyarroz. '.repeat(6)}`);
  await p.getByText('Guardado', { exact: true }).waitFor();
  await mirar('El diario, con una pregunta y algo escrito');
  await tocar('Guardar frase');
  await p.locator('.ad-frases button').first().tap();
  await mirar('Escoger una frase');
  await cerrar();
  await tocar('Buscar y ver todas las hojas');
  await mirar('Todas las hojas');
  await subir();
  await p.getByLabel('Buscar en el diario').fill('super');
  await mirar('Buscar en el diario');
  await p.getByLabel('Buscar en el diario').fill('nada de eso, y con una palabra larguísima: Supercalifragilisticoespialidosamente');
  await mirar('Buscar algo que no está');
  await tocar('Volver a la hoja');
  await tocar('Volver a hoy');
  await ir('Paraguas');
  await mirar('Paraguas');
  for (let i = 1; i <= 3; i++) {
    await tocar('Ver otra');
    await mirar(`Paraguas, otra (${i})`);
  }
  await tocar('Guardar algo');
  await mirar('Guardar en el paraguas');
  await cerrarUna();
  await tocar('Respirar');
  await t.sinHoja();
  await mirar('Respirar');
  await tocar('Volver a hoy');
  await ir('Ruana');
  await mirar('Ruana, el año');
  await subir();
  await escoger('Semanas');
  await mirar('Ruana, las semanas');
  await subir();
  // Una semana con un día sin marcar.
  for (const s of await p.locator('.a-semana[aria-expanded=false]').all()) {
    await s.tap();
    if (await p.locator('li[data-abierta]').getByRole('button', { name: /Sin marcar$/ }).count()) break;
  }
  await mirar('Ruana, otra semana');
  await p.locator('li[data-abierta]').getByRole('button', { name: /Sin marcar$/ }).first().tap();
  await mirar('Un día sin marcar');
  await tocar('Marcar este día');
  await hojaGuardar(p).tap();
  await mirar('Marcar ese día, sin escoger el clima');
  terminar();
}

async function deCasa(t, letra) {
  const { p, tocar } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  const cosa = (nombre) => p.getByRole('button', { name: new RegExp(`^${nombre}\\. `) });
  const enHoja = (nombre) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last().getByRole('button', { name: nombre, exact: true });
  await tocar('Abrir Casa');
  await mirar('Casa');
  await subir();
  await cosa('Tanque').tap();
  const varias = p.locator('.hoja .filas .fila');
  await p.locator('.hoja').waitFor();
  if (await varias.count()) {
    await mirar('Lo que le toca al tanque');
    await varias.last().tap();
    await p.locator('.t-cuadro').waitFor();
  }
  await mirar('Lo que toca');
  await tocar('Fue otro día');
  await mirar('Fue otro día');
  await tocar('Ya lo hice');
  await p.locator('.t-cuadro[data-limpia]').waitFor();
  await mirar('Después de limpiar');
  await subir();
  await tocar(/^¿Costó algo\?/);
  await mirar('Cuánto costó');
  for (let i = 0; i < 5; i++) await tocar('Tres ceros');
  await mirar('Cuánto costó, muchísimo');
  await tocar('Listo');
  await mirar('Después de limpiar, con el costo');
  await tocar('Otra persona');
  await mirar('Quién lo hizo');
  await cerrarUna();
  await tocar('Cambiar qué se hace y cada cuánto');
  await mirar('Cambiar');
  await p.locator('.v-fila-vez').first().tap();
  await mirar('Corregir una vez');
  await cerrarUna();
  await cerrarUna();
  await cerrar();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await ir('Agregar');
  await mirar('Agregar');
  await subir();
  await cosa('Nevera').tap();
  await mirar('Agregar, con algo escogido');
  await tocar('Hace más');
  await p.getByLabel('Qué hay que hacer').or(p.locator('.v-propuesta')).first().tap();
  await mirar('Agregar, cambiando lo que se hace');
  await p.getByLabel('Qué hay que hacer').fill('');
  await p.locator('.pie-fijo .boton').tap();
  await mirar('Agregar, sin decir qué');
  await tocar('Volver');
  await tocar('Listo');
  await ir('Nevera');
  await mirar('La nevera');
  await subir();
  for (const cual of ['first', 'last']) {
    await p.locator('.n-imanes button')[cual]().tap();
    await mirar(`Un teléfono (${cual})`);
    await tocar('Cambiar el nombre o el teléfono');
    await mirar(`Corregir un teléfono (${cual})`);
    await cerrarUna();
    await cerrar();
    await p.locator('.n-papel')[cual]().tap();
    await mirar(`Una garantía (${cual})`);
    await cerrar();
  }
  await ir('Agregar');
  await mirar('Qué vas a pegar');
  await enHoja('Un teléfono').tap();
  await p.getByRole('dialog', { name: 'Un teléfono' }).waitFor();
  await enHoja('Guardar').tap();
  await mirar('Un teléfono nuevo, sin nombre');
  await cerrar();
  await ir('Agregar');
  await enHoja('Una garantía').tap();
  await p.getByRole('dialog', { name: 'Una garantía' }).waitFor();
  await tocar('Otra fecha');
  await enHoja('Guardar').tap();
  await mirar('Una garantía nueva, sin nada');
  terminar();
}

async function deAlmanaque(t, letra) {
  const { p, tocar, escoger } = t;
  const { mirar, ir, subir, cerrar, terminar } = await recorrer(t, letra);
  const enHoja = (nombre) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last().getByRole('button', { name: nombre, exact: true });
  const pasar = (cual) => p.getByRole('button', { name: new RegExp(`^Hoja ${cual}`) }).evaluate((b) => b.click());
  await tocar('Abrir Almanaque');
  await mirar('La hoja de hoy');
  for (let i = 0; i < 2; i++) await pasar('siguiente');
  await mirar('Una hoja que falta');
  for (let i = 0; i < 3; i++) await pasar('anterior');
  await mirar('La de ayer, por detrás');
  await pasar('anterior');
  await mirar('Una de antes, por detrás');
  await tocar('Hoy');
  await subir();
  await p.locator('.al-mes').tap();
  await mirar('El mes');
  await subir();
  await tocar('Mes siguiente');
  await mirar('Otro mes');
  await subir();
  await p.locator('.al-mes').tap();
  await ir('Semana');
  await mirar('La semana');
  await subir();
  const pase = p.locator('.al-pasar').first();
  if (await pase.count()) {
    await pase.tap();
    await mirar('La semana, pasando algo');
    await tocar('Dejarla ahí');
  }
  await ir('Anotar');
  await mirar('Anotar');
  await enHoja('Guardar').tap();
  await mirar('Anotar, sin escribir nada');
  await p.getByLabel('Qué vas a anotar').fill('Desparasitar a Mota los martes, miércoles y jueves a las 10 y media de la noche');
  await mirar('Anotar, con lo que se entendió');
  await enHoja('Cada año').tap();
  await enHoja('Dejarlo como lo escribí').tap();
  await mirar('Anotar, como se escribió');
  await p.keyboard.press('Escape');
  await t.sinHoja();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await ir('Hoja');
  await subir();
  await p.locator('.al-cambiar').last().tap();
  await mirar('Cambiar');
  const solo = p.getByRole('radio', { name: 'Solo la de este día' });
  if (await solo.count()) {
    await escoger('Solo la de este día');
    await mirar('Cambiar, solo la de ese día');
  }
  await cerrar();
  await tocar('Quién pone su sello, y el aviso');
  await mirar('Quién pone su sello');
  await p.locator('.al-aviso').getByRole('switch').tap();
  await p.locator('.al-aviso .error').waitFor();
  await mirar('El aviso, si no se puede');
  await cerrar();
  terminar();
}
async function deEstanteria(t, letra) {
  const { p, tocar } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  const deLaHoja = (nombre) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last().getByRole('button', { name: nombre, exact: true });
  /** Una cosa, por cómo se lee. */
  const cosa = (nombre) => p.locator('.e-cosa > button, .e-pila button').and(p.getByRole('button', { name: nombre }));
  await tocar('Abrir Estantería');
  await mirar('Estantería');
  await subir();
  for (const [i, que] of ['un libro', 'una serie', 'otro libro'].entries()) {
    await p.locator('.e-fila[data-voy] button').nth(i).tap();
    await mirar(`La cinta de ${que}`);
    if (!i) {
      await p.locator('.e-donde > button').first().tap();
      await mirar('Al mover la cinta');
      await tocar('Corregir');
      await mirar('Corregir');
      await cerrarUna();
    }
    await cerrar();
    // Lo que se movió sin guardar se avisa: que se vaya antes de seguir mirando.
    if (!i) await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  }
  await p.locator('.e-fila[data-voy] button').first().tap();
  await p.locator('.hoja-pie button').first().tap();
  await mirar('Qué tal estuvo');
  await cerrarUna();
  await cerrar();
  for (const clase of ['Libro', 'Película', 'Serie', 'Disco', 'Juego', 'Otra cosa']) {
    await cosa(new RegExp(`^${clase}: (?!.*Vas en)`)).first().tap();
    await mirar(`En su repisa: ${clase}`);
    if (clase === 'Libro') {
      await p.locator('.hoja-pie button').first().tap();
      await mirar('A quién se presta');
      await deLaHoja('Prestarlo').tap();
      await mirar('Prestarlo sin decir a quién');
      await cerrarUna();
    }
    await cerrar();
  }
  await cosa(/^El hueco de /).tap();
  await mirar('Lo que alguien tiene');
  await cerrar();
  await p.locator('.e-caja').tap();
  await mirar('Lo que se dejó');
  await cerrar();
  await subir();
  await tocar('Buscar');
  await p.getByRole('textbox', { name: 'Buscar en la estantería' }).fill('de');
  await mirar('Al buscar');
  await subir();
  await tocar('Dejar de buscar');
  await ir('La pila');
  await mirar('La pila');
  await subir();
  await p.locator('.e-pila button').first().tap();
  await mirar('Algo de la pila');
  await cerrar();
  await tocar('Escoge por mí');
  await p.locator('.hoja').waitFor();
  await mirar('Lo que salió');
  await cerrar();
  await ir('Agregar');
  for (const clase of ['Libro', 'Serie', 'Disco', 'Otra cosa']) {
    await deLaHoja(clase).tap();
    for (const donde of ['Ya empecé', 'Ya acabé']) {
      await t.escoger(donde);
      await mirar(`Poner: ${clase}, ${donde}`);
    }
  }
  await p.locator('.hoja').getByRole('switch').tap();
  await p.locator('.hoja-pie .boton').tap();
  await mirar('Poner sin decir qué ni de quién');
  await cerrar();
  terminar();
}

async function deSalud(t, letra) {
  const { p, tocar, boton } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  await tocar('Abrir Salud');
  await p.locator('.sa-carrera svg').waitFor();
  await mirar('Cómo voy');
  for (let i = 0; i < 4; i++) {
    await p.locator('.sa-medidas button').nth(i).tap();
    await mirar(`La hoja de la medida ${i + 1}`);
    await subir();
    await p.locator('.sa-meses button').first().tap();
    await mirar(`Corregir la medida ${i + 1}`);
    await cerrarUna();
    await cerrar();
  }
  await ir('Moverme');
  await p.locator('.sa-semanas svg').waitFor();
  await mirar('Moverme');
  await subir();
  await tocar('Cambiar la meta');
  await mirar('La meta de la semana');
  await cerrar();
  await p.locator('.sa-hechos button').first().tap();
  await mirar('Corregir lo que hice');
  await cerrar();
  await p.locator('.sa-semanas button').first().tap();
  await mirar('Una semana de antes');
  await tocar('Anotar algo de esa semana');
  await mirar('Anotar algo de esa semana');
  await cerrarUna();
  await cerrar();
  await subir();
  // Con los datos exagerados ya hay uno corriendo, y va en horas.
  await boton(/^(Empezar ahora|Volver al cronómetro)$/).tap();
  await p.locator('.sa-marcha svg').waitFor();
  await mirar('En marcha');
  await tocar('Pausar');
  await mirar('En marcha, en pausa');
  await tocar('Salir. El tiempo sigue');
  await p.locator('.aviso').waitFor();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await mirar('Moverme, con el cronómetro en pausa');
  await ir('Dormir');
  // Según la hora sale lo de la noche o lo de anoche.
  await p.locator('.contenido .sa-respuesta').waitFor();
  await mirar('Dormir');
  await tocar('Anotar');
  await mirar('Anotar una noche');
  await cerrar();
  await p.getByRole('button', { name: /^(Cambiar la meta|Cambiar la hora de levantarme)$/ }).first().tap();
  await mirar('La meta de sueño');
  await cerrar();
  await ir('Cómo voy');
  await p.locator('.so-puertas').getByRole('button', { name: /^Tu cuerpo/ }).tap();
  await mirar('Tu cuerpo');
  await p.getByRole('button', { name: /^Brazo/ }).tap();
  await mirar('El brazo');
  await cerrar();
  await tocar('Escoger zonas');
  await mirar('Escoger zonas');
  await cerrar();
  await tocar('Volver');
  await p.locator('.so-puertas').getByRole('button', { name: /^Medirme/ }).tap();
  await mirar('Medirme');
  await tocar(/^Medir solo: Pulso/);
  await mirar('El pulso, cómo se mide');
  await tocar('Empezar los 30 segundos');
  await p.locator('.sa-en-vivo svg').waitFor();
  await mirar('El pulso, contando');
  await tocar(/^Salir/);
  await subir();
  await p.locator('.so-las-dos').tap();
  await mirar('Antes de empezar');
  await tocar('Empecemos');
  await mirar('La silla, cómo se mide');
  await tocar('Empezar los 30 segundos');
  await p.locator('.sa-en-vivo svg').waitFor();
  await mirar('La silla, contando');
  await tocar('Saltar');
  await mirar('La plancha, cómo se mide');
  await tocar('Empezar');
  await p.locator('.sa-en-vivo svg').waitFor({ timeout: 9000 });
  await mirar('La plancha, contando');
  await tocar('Toca aquí cuando pares');
  await mirar('La plancha, lo que quedó');
  await tocar(/^Salir/);
  await tocar('Volver');
  await ir('Anotar');
  await mirar('Anotar');
  await p.getByRole('group', { name: 'Categoría' }).getByRole('button').first().tap();
  await tocar('Más categorías');
  await tocar('Más');
  await tocar('7');
  await mirar('Anotar, con todo abierto');
  await tocar('Otra categoría');
  await mirar('Categoría nueva');
  await cerrarUna();
  await cerrar();
  await tocar('Opciones de Finanzas');
  await mirar('Opciones');
  await tocar('Borrar los datos de Finanzas');
  await mirar('Borrar');
  terminar();
}

async function deMercado(t, letra) {
  const { p, tocar, boton } = t;
  const { mirar, ir, subir, cerrar, terminar } = await recorrer(t, letra);
  await tocar('Abrir Mercado');
  await mirar('Lista');
  await tocar(/^En la bolsa: /);
  await mirar('Lista, con lo de la bolsa a la vista');
  await subir();
  for (const cual of ['first', 'last']) {
    await p.locator('.pasillo .cuanto')[cual]().tap();
    await mirar(`Una cosa (${cual})`);
    await cerrar();
  }
  await p.locator('.pasillo .cuanto').first().tap();
  await p.locator('.hoja').getByLabel('En qué se mide').selectOption({ label: 'Gramo' });
  await mirar('Una cosa, en gramos');
  await cerrar();
  await ir('Agregar');
  await mirar('Agregar');
  await tocar('Lácteos');
  await mirar('Agregar, por pasillo');
  const campo = p.getByRole('textbox', { name: 'Qué falta' });
  await campo.fill('2 libras de arroz a 4.200, leche x4 (deslactosada), 10 bolsas de Supercalifragilisticoespialidoso y papa');
  await mirar('Agregar, con algo escrito');
  await campo.fill(Array.from({ length: 30 }, (_, i) => `cosa número ${i + 1}`).join('\n'));
  await mirar('Agregar, con una lista larga');
  await tocar('Agregar a la lista');
  await p.getByRole('heading', { name: 'Ya quedó en la lista' }).waitFor();
  await mirar('Agregar, después de agregar');
  await cerrar();
  await tocar('Terminar');
  await mirar('Terminar');
  await tocar('Otro');
  await boton('7').tap();
  await mirar('Terminar, en otro lugar');
  const enFinanzas = p.getByRole('switch', { name: /Anotarlo en Finanzas/ });
  await enFinanzas.locator('xpath=..').tap();
  await mirar('Terminar, sin anotar el gasto');
  await cerrar();
  await ir('Compras');
  await mirar('Compras');
  await subir();
  await p.locator('.dia .fila').first().tap();
  await mirar('Una compra');
  await tocar('Poner todo en la lista');
  await p.getByRole('heading', { name: 'Mercado' }).waitFor();
  await p.locator('.aviso', { hasText: 'Quedó todo en la lista' }).waitFor();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await mirar('Lista, después de repetir una compra');
  terminar();
}

async function deHabitos(t, letra) {
  const { p, tocar } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  await tocar('Abrir Hábitos');
  await mirar('Hoy');
  await subir();
  for (const recogidos = p.locator('.h-recogido'); await recogidos.count(); ) await recogidos.first().tap();
  await mirar('Hoy, con todo abierto');
  await subir();
  await p.locator('.h-semana button').first().tap();
  await mirar('El lunes');
  await p.locator('.h-semana button:not(:disabled)').last().tap();
  for (const cual of ['first', 'last']) {
    await p.locator('.h-renglon .boton-icono')[cual]().tap();
    await mirar(`Un hábito (${cual})`);
    await p.locator('.h-dia:not(.hecho):is(button)').first().tap();
    await tocar('Mes anterior');
    await mirar(`Un hábito, otro mes (${cual})`);
    await tocar('Cambiar');
    await mirar(`Cambiar (${cual})`);
    await tocar('Cambiar el dibujo');
    await mirar(`Cambiar, los dibujos (${cual})`);
    await tocar('Cambiar el dibujo');
    await tocar('Escoger días');
    await mirar(`Cambiar, los días (${cual})`);
    await tocar('Unas veces por semana');
    await mirar(`Cambiar, unas veces (${cual})`);
    await cerrarUna();
    await cerrar();
  }
  await p.locator('.hu-renglon .hu-cai').first().tap();
  await p.locator('.aviso').waitFor();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await mirar('Hoy, al caer');
  for (const cual of ['first', 'last']) {
    await p.locator('.hu-renglon .h-marca')[cual]().tap();
    await mirar(`Lo que dejo (${cual})`);
    await p.locator('.hu-dia').first().tap();
    await tocar('Mes anterior');
    await mirar(`Lo que dejo, otro mes (${cual})`);
    await tocar('Cambiar');
    await mirar(`Cambiar lo que dejo (${cual})`);
    await tocar('Otra cosa');
    await mirar(`Cambiar lo que dejo, con otra cosa (${cual})`);
    await cerrarUna();
    await cerrar();
  }
  await ir('Nuevo');
  await t.escoger('Para dejar');
  await mirar('Nuevo, para dejar');
  if (await p.getByRole('textbox', { name: 'Qué quieres dejar' }).isEnabled()) {
    await p.getByRole('textbox', { name: 'Qué quieres dejar' }).fill('Dejar de comer tanto Supercalifragilisticoespialidoso por la noche');
    await mirar('Nuevo, para dejar, con algo escrito');
  }
  await t.escoger('Para sembrar');
  if (await p.getByRole('textbox', { name: 'Qué quieres hacer' }).inputValue()) await mirar('Nuevo, si parece algo para dejar');
  await cerrar();
  await ir('Nuevo');
  await mirar('Nuevo');
  const campo = p.getByRole('textbox', { name: 'Qué quieres hacer' });
  await campo.fill('Tomar 30 vasos de agua con Supercalifragilisticoespialidoso todos los días por la mañana');
  await mirar('Nuevo, con algo escrito');
  await tocar('Cambiar el dibujo');
  await mirar('Nuevo, los dibujos');
  await tocar('Sembrar');
  await t.sinHoja();
  await mirar('Hoy, con uno más');
  await ir('Jardín');
  await mirar('Jardín');
  await subir();
  await p.locator('.h-repisa button').first().tap();
  await mirar('Una matera de la repisa');
  await cerrar();
  await p.locator('.h-lista .h-marca').first().tap();
  await mirar('Lo que ya dejé');
  await tocar('Cambiar');
  await mirar('Cambiar lo que ya dejé');
  await cerrarUna();
  await cerrar();
  const deAntes = p.getByRole('button', { name: 'Ver las de antes' });
  if (await deAntes.count()) {
    await deAntes.tap();
    await mirar('Jardín, con todas');
  }
  terminar();
}

async function deAnimo(t, letra) {
  const { p, tocar, escoger } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  await tocar('Abrir Ánimo');
  await mirar('Hoy');
  await p.getByRole('switch', { name: 'Tapar mi cielo en Inicio' }).tap();
  await tocar('Volver a Inicio');
  await mirar('Inicio, con la cortina cerrada');
  await tocar('Abrir Ánimo');
  await tocar('Ver los siete climas');
  await mirar('Los siete climas');
  await subir();
  await tocar(/^Despejado/);
  await mirar('Hoy, marcando');
  await subir();
  await tocar('Escribir algo');
  await mirar('Escribir algo');
  await p.locator('.a-papel').fill('El tinto en el balcón, sin afán y con Supercalifragilisticoespialidosamentedeliciosoconquesoyarroz por todas partes');
  await tocar('Listo');
  await t.sinHoja();
  await tocar('Trabajo');
  await mirar('Hoy, con algo escrito');
  await tocar('Guardar');
  await p.waitForFunction(() => !document.querySelector('.a-mas').dataset.abierto);
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await mirar('Hoy, después de guardar');
  await tocar('Ver lo que marcaste hoy');
  await mirar('Lo de hoy');
  for (const cual of ['first', 'last']) {
    await p.locator('.a-fila')[cual]().tap();
    await mirar(`Corregir (${cual})`);
    await cerrarUna();
  }
  await cerrar();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await ir('Diario');
  await mirar('El diario');
  await tocar('Dame una pregunta');
  await p.locator('.ad-parte textarea').last().fill(`Con mi hermano en el cerro. ${'Supercalifragilisticoespialidosamentedeliciosoconquesoyarroz. '.repeat(6)}`);
  await p.getByText('Guardado', { exact: true }).waitFor();
  await mirar('El diario, con una pregunta y algo escrito');
  await tocar('Guardar frase');
  await p.locator('.ad-frases button').first().tap();
  await mirar('Escoger una frase');
  await cerrar();
  await tocar('Buscar y ver todas las hojas');
  await mirar('Todas las hojas');
  await subir();
  await p.getByLabel('Buscar en el diario').fill('super');
  await mirar('Buscar en el diario');
  await p.getByLabel('Buscar en el diario').fill('nada de eso, y con una palabra larguísima: Supercalifragilisticoespialidosamente');
  await mirar('Buscar algo que no está');
  await tocar('Volver a la hoja');
  await tocar('Volver a hoy');
  await ir('Paraguas');
  await mirar('Paraguas');
  for (let i = 1; i <= 3; i++) {
    await tocar('Ver otra');
    await mirar(`Paraguas, otra (${i})`);
  }
  await tocar('Guardar algo');
  await mirar('Guardar en el paraguas');
  await cerrarUna();
  await tocar('Respirar');
  await t.sinHoja();
  await mirar('Respirar');
  await tocar('Volver a hoy');
  await ir('Ruana');
  await mirar('Ruana, el año');
  await subir();
  await escoger('Semanas');
  await mirar('Ruana, las semanas');
  await subir();
  // Una semana con un día sin marcar.
  for (const s of await p.locator('.a-semana[aria-expanded=false]').all()) {
    await s.tap();
    if (await p.locator('li[data-abierta]').getByRole('button', { name: /Sin marcar$/ }).count()) break;
  }
  await mirar('Ruana, otra semana');
  await p.locator('li[data-abierta]').getByRole('button', { name: /Sin marcar$/ }).first().tap();
  await mirar('Un día sin marcar');
  await tocar('Marcar este día');
  await hojaGuardar(p).tap();
  await mirar('Marcar ese día, sin escoger el clima');
  terminar();
}

async function deCasa(t, letra) {
  const { p, tocar } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  const cosa = (nombre) => p.getByRole('button', { name: new RegExp(`^${nombre}\\. `) });
  const enHoja = (nombre) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last().getByRole('button', { name: nombre, exact: true });
  await tocar('Abrir Casa');
  await mirar('Casa');
  await subir();
  await cosa('Tanque').tap();
  const varias = p.locator('.hoja .filas .fila');
  await p.locator('.hoja').waitFor();
  if (await varias.count()) {
    await mirar('Lo que le toca al tanque');
    await varias.last().tap();
    await p.locator('.t-cuadro').waitFor();
  }
  await mirar('Lo que toca');
  await tocar('Fue otro día');
  await mirar('Fue otro día');
  await tocar('Ya lo hice');
  await p.locator('.t-cuadro[data-limpia]').waitFor();
  await mirar('Después de limpiar');
  await subir();
  await tocar(/^¿Costó algo\?/);
  await mirar('Cuánto costó');
  for (let i = 0; i < 5; i++) await tocar('Tres ceros');
  await mirar('Cuánto costó, muchísimo');
  await tocar('Listo');
  await mirar('Después de limpiar, con el costo');
  await tocar('Otra persona');
  await mirar('Quién lo hizo');
  await cerrarUna();
  await tocar('Cambiar qué se hace y cada cuánto');
  await mirar('Cambiar');
  await p.locator('.v-fila-vez').first().tap();
  await mirar('Corregir una vez');
  await cerrarUna();
  await cerrarUna();
  await cerrar();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await ir('Agregar');
  await mirar('Agregar');
  await subir();
  await cosa('Nevera').tap();
  await mirar('Agregar, con algo escogido');
  await tocar('Hace más');
  await p.getByLabel('Qué hay que hacer').or(p.locator('.v-propuesta')).first().tap();
  await mirar('Agregar, cambiando lo que se hace');
  await p.getByLabel('Qué hay que hacer').fill('');
  await p.locator('.pie-fijo .boton').tap();
  await mirar('Agregar, sin decir qué');
  await tocar('Volver');
  await tocar('Listo');
  await ir('Nevera');
  await mirar('La nevera');
  await subir();
  for (const cual of ['first', 'last']) {
    await p.locator('.n-imanes button')[cual]().tap();
    await mirar(`Un teléfono (${cual})`);
    await tocar('Cambiar el nombre o el teléfono');
    await mirar(`Corregir un teléfono (${cual})`);
    await cerrarUna();
    await cerrar();
    await p.locator('.n-papel')[cual]().tap();
    await mirar(`Una garantía (${cual})`);
    await cerrar();
  }
  await ir('Agregar');
  await mirar('Qué vas a pegar');
  await enHoja('Un teléfono').tap();
  await p.getByRole('dialog', { name: 'Un teléfono' }).waitFor();
  await enHoja('Guardar').tap();
  await mirar('Un teléfono nuevo, sin nombre');
  await cerrar();
  await ir('Agregar');
  await enHoja('Una garantía').tap();
  await p.getByRole('dialog', { name: 'Una garantía' }).waitFor();
  await tocar('Otra fecha');
  await enHoja('Guardar').tap();
  await mirar('Una garantía nueva, sin nada');
  terminar();
}

async function deAlmanaque(t, letra) {
  const { p, tocar, escoger } = t;
  const { mirar, ir, subir, cerrar, terminar } = await recorrer(t, letra);
  const enHoja = (nombre) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last().getByRole('button', { name: nombre, exact: true });
  const pasar = (cual) => p.getByRole('button', { name: new RegExp(`^Hoja ${cual}`) }).evaluate((b) => b.click());
  await tocar('Abrir Almanaque');
  await mirar('La hoja de hoy');
  for (let i = 0; i < 2; i++) await pasar('siguiente');
  await mirar('Una hoja que falta');
  for (let i = 0; i < 3; i++) await pasar('anterior');
  await mirar('La de ayer, por detrás');
  await pasar('anterior');
  await mirar('Una de antes, por detrás');
  await tocar('Hoy');
  await subir();
  await p.locator('.al-mes').tap();
  await mirar('El mes');
  await subir();
  await tocar('Mes siguiente');
  await mirar('Otro mes');
  await subir();
  await p.locator('.al-mes').tap();
  await ir('Semana');
  await mirar('La semana');
  await subir();
  const pase = p.locator('.al-pasar').first();
  if (await pase.count()) {
    await pase.tap();
    await mirar('La semana, pasando algo');
    await tocar('Dejarla ahí');
  }
  await ir('Anotar');
  await mirar('Anotar');
  await enHoja('Guardar').tap();
  await mirar('Anotar, sin escribir nada');
  await p.getByLabel('Qué vas a anotar').fill('Desparasitar a Mota los martes, miércoles y jueves a las 10 y media de la noche');
  await mirar('Anotar, con lo que se entendió');
  await enHoja('Cada año').tap();
  await enHoja('Dejarlo como lo escribí').tap();
  await mirar('Anotar, como se escribió');
  await p.keyboard.press('Escape');
  await t.sinHoja();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await ir('Hoja');
  await subir();
  await p.locator('.al-cambiar').last().tap();
  await mirar('Cambiar');
  const solo = p.getByRole('radio', { name: 'Solo la de este día' });
  if (await solo.count()) {
    await escoger('Solo la de este día');
    await mirar('Cambiar, solo la de ese día');
  }
  await cerrar();
  await tocar('Quién pone su sello, y el aviso');
  await mirar('Quién pone su sello');
  await p.locator('.al-aviso').getByRole('switch').tap();
  await p.locator('.al-aviso .error').waitFor();
  await mirar('El aviso, si no se puede');
  await cerrar();
  terminar();
}
async function deEstanteria(t, letra) {
  const { p, tocar } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  const deLaHoja = (nombre) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last().getByRole('button', { name: nombre, exact: true });
  /** Una cosa, por cómo se lee. */
  const cosa = (nombre) => p.locator('.e-cosa > button, .e-pila button').and(p.getByRole('button', { name: nombre }));
  await tocar('Abrir Estantería');
  await mirar('Estantería');
  await subir();
  for (const [i, que] of ['un libro', 'una serie', 'otro libro'].entries()) {
    await p.locator('.e-fila[data-voy] button').nth(i).tap();
    await mirar(`La cinta de ${que}`);
    if (!i) {
      await p.locator('.e-donde > button').first().tap();
      await mirar('Al mover la cinta');
      await tocar('Corregir');
      await mirar('Corregir');
      await cerrarUna();
    }
    await cerrar();
    // Lo que se movió sin guardar se avisa: que se vaya antes de seguir mirando.
    if (!i) await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  }
  await p.locator('.e-fila[data-voy] button').first().tap();
  await p.locator('.hoja-pie button').first().tap();
  await mirar('Qué tal estuvo');
  await cerrarUna();
  await cerrar();
  for (const clase of ['Libro', 'Película', 'Serie', 'Disco', 'Juego', 'Otra cosa']) {
    await cosa(new RegExp(`^${clase}: (?!.*Vas en)`)).first().tap();
    await mirar(`En su repisa: ${clase}`);
    if (clase === 'Libro') {
      await p.locator('.hoja-pie button').first().tap();
      await mirar('A quién se presta');
      await deLaHoja('Prestarlo').tap();
      await mirar('Prestarlo sin decir a quién');
      await cerrarUna();
    }
    await cerrar();
  }
  await cosa(/^El hueco de /).tap();
  await mirar('Lo que alguien tiene');
  await cerrar();
  await p.locator('.e-caja').tap();
  await mirar('Lo que se dejó');
  await cerrar();
  await subir();
  await tocar('Buscar');
  await p.getByRole('textbox', { name: 'Buscar en la estantería' }).fill('de');
  await mirar('Al buscar');
  await subir();
  await tocar('Dejar de buscar');
  await ir('La pila');
  await mirar('La pila');
  await subir();
  await p.locator('.e-pila button').first().tap();
  await mirar('Algo de la pila');
  await cerrar();
  await tocar('Escoge por mí');
  await p.locator('.hoja').waitFor();
  await mirar('Lo que salió');
  await cerrar();
  await ir('Agregar');
  for (const clase of ['Libro', 'Serie', 'Disco', 'Otra cosa']) {
    await deLaHoja(clase).tap();
    for (const donde of ['Ya empecé', 'Ya acabé']) {
      await t.escoger(donde);
      await mirar(`Poner: ${clase}, ${donde}`);
    }
  }
  await p.locator('.hoja').getByRole('switch').tap();
  await p.locator('.hoja-pie .boton').tap();
  await mirar('Poner sin decir qué ni de quién');
  await cerrar();
  terminar();
}

async function deSalud(t, letra) {
  const { p, tocar, boton } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  await tocar('Abrir Salud');
  await p.locator('.sa-carrera svg').waitFor();
  await mirar('Cómo voy');
  for (let i = 0; i < 4; i++) {
    await p.locator('.sa-medidas button').nth(i).tap();
    await mirar(`La hoja de la medida ${i + 1}`);
    await subir();
    await p.locator('.sa-meses button').first().tap();
    await mirar(`Corregir la medida ${i + 1}`);
    await cerrarUna();
    await cerrar();
  }
  await ir('Moverme');
  await p.locator('.sa-semanas svg').waitFor();
  await mirar('Moverme');
  await subir();
  await tocar('Cambiar la meta');
  await mirar('La meta de la semana');
  await cerrar();
  await p.locator('.sa-hechos button').first().tap();
  await mirar('Corregir lo que hice');
  await cerrar();
  await p.locator('.sa-semanas button').first().tap();
  await mirar('Una semana de antes');
  await tocar('Anotar algo de esa semana');
  await mirar('Anotar algo de esa semana');
  await cerrarUna();
  await cerrar();
  await subir();
  // Con los datos exagerados ya hay uno corriendo, y va en horas.
  await boton(/^(Empezar ahora|Volver al cronómetro)$/).tap();
  await p.locator('.sa-marcha svg').waitFor();
  await mirar('En marcha');
  await tocar('Pausar');
  await mirar('En marcha, en pausa');
  await tocar('Salir. El tiempo sigue');
  await p.locator('.aviso').waitFor();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await mirar('Moverme, con el cronómetro en pausa');
  await ir('Medirme');
  await mirar('Medirme');
  await subir();
  await p.locator('.sa-medir').tap();
  await mirar('Antes de empezar');
  await tocar('Ya descansé, empecemos');
  await mirar('El pulso, cómo se mide');
  await tocar('Empezar los 30 segundos');
  await p.locator('.sa-en-vivo svg').waitFor();
  await mirar('El pulso, contando');
  await tocar('Saltar');
  await mirar('La silla, cómo se mide');
  await tocar('Empezar los 30 segundos');
  await p.locator('.sa-en-vivo svg').waitFor();
  await mirar('La silla, contando');
  await tocar('Saltar');
  await mirar('La plancha, cómo se mide');
  await tocar('Empezar');
  await p.locator('.sa-en-vivo svg').waitFor({ timeout: 9000 });
  await mirar('La plancha, contando');
  await tocar('Toca aquí cuando pares');
  await mirar('La plancha, lo que quedó');
  await tocar('Saltar');
  await mirar('La cintura');
  await tocar('Salir. Lo que ya mediste queda guardado');
  await ir('Anotar');
  await mirar('Anotar');
  await tocar('Otro día');
  await mirar('Anotar en otro día');
  await cerrar();
  terminar();
}

async function deMedico(t, letra) {
  const { p, tocar } = t;
  const { mirar, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  const parte = (titulo) => p.locator('section').filter({ has: p.getByRole('heading', { name: titulo, exact: true }) });
  await tocar('Abrir Salud');
  await tocar('Médico');
  await mirar('Médico');
  await subir();
  await tocar('Ver la hoja para llevar');
  await mirar('La hoja para llevar');
  await cerrar();
  await tocar('Otra cita');
  await mirar('Una cita');
  await tocar('Guardar');
  await p.getByText('Escribe con quién es.').waitFor();
  await mirar('Una cita a la que le falta todo');
  await p.getByLabel('Con quién y cuándo').fill('odontología cada martes a las 3');
  await mirar('Una cita a medio escribir');
  await cerrar();
  await p.getByRole('button', { name: 'Cambiar', exact: true }).first().tap();
  await mirar('Cambiar la cita');
  await cerrar();
  await p.getByRole('button', { name: /^Citas de antes/ }).tap();
  const costo = p.locator('.sa-costo button');
  if (await costo.count()) {
    await costo.tap();
    await mirar('Cuánto costó la cita');
    await cerrar();
  }
  await parte('Lo que tomas').getByRole('button', { name: 'Agregar' }).tap();
  await mirar('Algo que toma');
  await cerrar();
  await p.locator('.sa-quedan').first().tap();
  await mirar('Cambiar lo que toma');
  await cerrar();
  await p.getByRole('button', { name: /^(Compré más|Sumar las nuevas)$/ }).first().tap();
  await mirar('Compró más');
  await p.locator('.sa-costo-fila').tap();
  await mirar('Cuánto costó lo que compró');
  await cerrarUna();
  await cerrar();
  await p.locator('.sa-sentido').first().tap();
  await mirar('Lo que sintió');
  await cerrar();
  await parte('En una emergencia').getByRole('button', { name: 'Cambiar' }).tap();
  await mirar('Lo de una emergencia');
  await cerrar();
  const todas = p.getByRole('button', { name: /^Ver todo/ });
  if (await todas.count()) await todas.tap();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await mirar('Médico, con todo abierto');
  terminar();
}
/** Cocina entrando derecho desde Inicio, sin haber creado el perfil: no tiene la barra de Avocado debajo. */
async function deCocinaSola(t, letra) {
  const { p, tocar } = t;
  const { mirar, subir, terminar } = await recorrer(t, letra);
  await mirar('Inicio, con el plato de hoy');
  await subir();
  await tocar('Abrir Alimentación');
  await mirar('Por dónde empiezas');
  await tocar(/^Recetas y el menú/);
  await mirar('Cocina sola');
  await tocar('Volver');
  await subir();
  const otras = p.getByRole('button', { name: /^Ver las otras/ });
  if (await otras.count()) await otras.tap();
  await tocar(/^Cocinar /);
  const sigue = p.locator('.co-sigue');
  await sigue.waitFor();
  while ((await sigue.innerText()) !== 'Servir') await sigue.tap();
  await sigue.tap();
  await mirar('¡A comer!, sin diario');
  await p.locator('.hoja').last().getByRole('button', { name: 'Cerrar' }).first().tap();
  await tocar('Salir de cocinar');
  await tocar('Volver');
  await mirar('Inicio, con algo al fuego');
  terminar();
}
const hojaGuardar = (p) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last().getByRole('button', { name: 'Guardar', exact: true });

/** Lo que se ve la primera vez, y traer los datos de Avocado desde los Ajustes. */
async function primeraVez(t, letra, suyo) {
  const { p, tocar } = t;
  const { mirar, ir, terminar } = await recorrer(t, letra);
  /** Agrega un módulo y vuelve a abrir la app: así no hay que esperar a que se vaya el aviso. */
  const agregar = async (modulo) => {
    await tocar(`Conocer ${modulo}`);
    await tocar('Descargar');
    await p.locator('.aviso', { hasText: `Ya puedes abrir ${modulo}` }).waitFor();
    await abrirOtraVez(modulo);
  };
  const abrirOtraVez = async (modulo) => {
    await p.reload();
    await p.getByRole('button', { name: `Abrir ${modulo}`, exact: true }).waitFor();
    await p.evaluate((l) => { document.documentElement.style.fontSize = `${l}px`; }, letra);
  };
  await mirar('Inicio sin nada');
  await tocar('Conocer Finanzas');
  await mirar('Cómo funciona, sin descargar');
  await tocar('Cerrar');
  await t.sinHoja();
  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  await escogerCopia(p, suyo);
  await mirar('Lo que trae Avocado');
  await tocar('Traer estos datos');
  await mirar('Lo que trae Avocado, sin el permiso');
  for (const cual of ['first', 'last']) await p.locator('.casilla')[cual]().tap();
  await tocar('Traer estos datos');
  await p.getByText('Tus datos ya están aquí').waitFor();
  await mirar('Avocado traído');
  await tocar('Volver');
  await tocar('Inicio');
  await mirar('Inicio, después de traer');
  await agregar('Finanzas');
  await tocar('Abrir Finanzas');
  for (const n of ['Resumen', 'Movimientos', 'Presupuesto', 'Metas']) {
    await ir(n);
    await mirar(`Finanzas sin nada, ${n}`);
  }
  await tocar('Volver a Inicio');
  await agregar('Mercado');
  await tocar('Abrir Mercado');
  await mirar('Mercado sin nada');
  await ir('Agregar');
  await mirar('Agregar, la primera vez');
  await p.keyboard.press('Escape');
  await t.sinHoja();
  await ir('Compras');
  await mirar('Compras sin nada');
  await tocar('Volver a la lista');
  await p.locator('.propone .opcion').first().tap();
  await mirar('Lista, con lo primero');
  await tocar('Volver a Inicio');
  await agregar('Hábitos');
  await mirar('Inicio, con Hábitos sin nada');
  await tocar('Abrir Hábitos');
  await mirar('Hábitos sin nada');
  await ir('Nuevo');
  await mirar('Nuevo, la primera vez');
  await p.keyboard.press('Escape');
  await t.sinHoja();
  await ir('Jardín');
  await mirar('Jardín sin nada');
  await tocar('Volver a hoy');
  await tocar('Tomar agua');
  await mirar('Nuevo, con uno de los que se proponen');
  await tocar('Sembrar');
  await t.sinHoja();
  await mirar('Hoy, con el primero');
  await ir('Jardín');
  await mirar('Jardín, con el primero');
  await tocar('Volver a hoy');
  await tocar('Volver a Inicio');
  await agregar('Ánimo');
  await mirar('Inicio, con Ánimo sin nada');
  await tocar('Abrir Ánimo');
  await mirar('Ánimo sin nada');
  await ir('Diario');
  await mirar('Diario sin nada');
  await tocar('Buscar y ver todas las hojas');
  await mirar('Todas las hojas sin nada');
  await tocar('Volver a la hoja');
  await tocar('Volver a hoy');
  await ir('Paraguas');
  await mirar('Paraguas vacío');
  await p.keyboard.press('Escape');
  await t.sinHoja();
  await ir('Ruana');
  await mirar('Ruana sin nada');
  await tocar('Marcar mi cielo');
  await p.locator('.a-cielo').tap();
  await p.locator('.a-mas[data-abierto]').waitFor();
  await tocar('Guardar');
  await p.waitForFunction(() => !document.querySelector('.a-mas').dataset.abierto);
  await ir('Ruana');
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 12_000 });
  await mirar('Ruana, con el primer día');
  await t.escoger('Año');
  await mirar('Ruana, con el primer día, el año');
  await tocar('Volver a hoy');
  await tocar('Volver a Inicio');
  await agregar('Casa');
  await mirar('Inicio, con Casa sin nada');
  await tocar('Abrir Casa');
  await mirar('Casa sin nada');
  await ir('Nevera');
  await mirar('La nevera sin nada');
  await tocar('Casa');
  await p.getByRole('button', { name: /^Tanque\. / }).tap();
  await mirar('Agregar lo primero');
  await tocar('Agregar');
  await p.locator('.aviso', { hasText: 'Agregado: lavar el tanque' }).waitFor();
  await abrirOtraVez('Casa');
  await mirar('Inicio, con lo primero de Casa');
  await tocar('Abrir Casa');
  await mirar('Casa, con lo primero');
  await tocar('Volver');
  await agregar('Almanaque');
  await mirar('Inicio, con Almanaque sin nada');
  await tocar('Abrir Almanaque');
  await mirar('Almanaque, con lo de los otros');
  await tocar('Quién pone su sello, y el aviso');
  await mirar('Quién pone su sello, la primera vez');
  await p.keyboard.press('Escape');
  await t.sinHoja();
  await p.locator('.al-mes').tap();
  await mirar('El mes sin nada');
  await ir('Semana');
  await mirar('La semana, con lo de los otros');
  await tocar('Volver');
  await p.locator('.al-taco').waitFor();
  await tocar('Volver');
  await agregar('Estantería');
  await mirar('Inicio, con Estantería sin nada');
  await tocar('Abrir Estantería');
  await mirar('Estantería sin nada');
  await ir('La pila');
  await mirar('La pila sin nada');
  await tocar('Poner algo en la pila');
  await mirar('Poner lo primero');
  await p.getByLabel('¿Cómo se llama?').fill('La vorágine');
  await tocar('Ponerlo');
  await t.sinHoja();
  await abrirOtraVez('Estantería');
  await mirar('Inicio, con lo primero de Estantería');
  await tocar('Abrir Estantería');
  await mirar('Estantería, con algo solo en la pila');
  await tocar('Volver');
  await agregar('Salud');
  await mirar('Inicio, con Salud sin nada');
  await tocar('Abrir Salud');
  await p.locator('.sa-carrera svg').waitFor();
  await mirar('Cómo voy sin nada');
  await ir('Moverme');
  await mirar('Moverme sin nada');
  await ir('Dormir');
  await mirar('Dormir sin nada');
  await ir('Cómo voy');
  await tocar('Medirme por primera vez');
  await mirar('Medirme sin nada');
  await p.getByRole('button', { name: /^Tu cuerpo/ }).tap();
  await mirar('Tu cuerpo, qué quiere');
  await tocar('Mantenerlo');
  await mirar('Tu cuerpo sin nada');
  await tocar('Medir Cintura');
  await mirar('La cintura, la primera vez');
  await tocar(/^Guardar/);
  await p.locator('.aviso', { hasText: 'Cintura: quedó en' }).waitFor();
  await abrirOtraVez('Salud');
  await mirar('Inicio, con la primera medida');
  await tocar('Abrir Salud');
  await p.locator('.sa-carrera svg').waitFor();
  await mirar('Cómo voy, con la primera medida');
  await tocar('Médico');
  await mirar('Médico sin nada');
  terminar();
}

/** Mensajería: anotar todo junto. */
async function deMensajeria(t, letra) {
  const { p, tocar } = t;
  const { mirar, subir, cerrarUna, terminar } = await recorrer(t, letra);
  const campo = p.locator('.mj-campo textarea');
  const tarjeta = (que) => p.locator('.mj-cara', { hasText: que }).first();
  await tocar('Anotar');
  await campo.waitFor();
  await mirar('Anotar todo junto');
  await tocar('Qué le puedo decir');
  await mirar('Qué le puedo decir');
  await cerrarUna();
  await campo.fill('Me gasté 25 mil en el almuerzo, caminé media hora, el jueves a las 3 odontólogo, almorcé arroz con pollo y estoy cansado. Me echaron del trabajo. Compré pan');
  await tarjeta('Gastaste').waitFor();
  await mirar('Así lo entendí');
  for (const que of ['Gastaste', 'Caminaste', 'Almorzaste']) {
    await subir();
    await tarjeta(que).tap();
    await mirar(`Corregir ${que}`);
  }
  await tocar('Va a otra celda');
  await mirar('Va a otra celda');
  terminar();
}

/** La cosecha: el aviso, cada pantalla con sus hojas, la repisa y el frasco que vuelve al año. */
async function deCosecha(t, letra) {
  const { p, tocar } = t;
  const { mirar, cerrarUna, terminar } = await recorrer(t, letra);
  const paso = async (n) => {
    await p.locator('.cs-pasos button').nth(n).tap();
    await p.waitForFunction((n) => document.querySelectorAll('.cs-tira > section')[n].matches('.aqui') && document.querySelector('.cs-tira').scrollLeft % document.querySelector('.cs-tira').clientWidth < 1, n);
  };
  const abierta = () => p.locator('.cosecha section.aqui').waitFor();
  await mirar('Inicio, con el aviso de la cosecha');
  await p.locator('.aviso-cosecha').tap();
  await abierta();
  await mirar('La semilla de antes');
  await paso(1);
  await p.locator('.cosecha:not(.sirviendo)').waitFor();
  await mirar('El mes en su frasco');
  await tocar('Cambiar el nombre');
  await mirar('El nombre del mes');
  await cerrarUna();
  await tocar('Ver los números del mes');
  await mirar('Los números del mes');
  await cerrarUna();
  await paso(2);
  await mirar('Lo que lo hizo distinto');
  await paso(3);
  await mirar('El permiso para mirar el cielo');
  await tocar('Sí, puedes mirar');
  await mirar('La corazonada');
  await paso(4);
  await p.getByLabel('En una frase, si quieres').fill('Fuimos al mar con todos y Lucas vio las olas por primera vez en la vi');
  await mirar('La frase');
  await paso(5);
  await tocar('Escribir otra');
  await p.getByLabel('Algo chiquito y concreto').fill('Llamar a mi mamá todos los domingo');
  await mirar('Escribir una semilla');
  await tocar('Sembrar esta');
  await t.sinHoja();
  await mirar('Qué se siembra');
  await tocar('Sembrar y guardar el frasco');
  await p.getByRole('button', { name: 'Compartir una imagen' }).waitFor();
  await mirar('El mes guardado');
  await tocar('Compartir una imagen');
  await mirar('Compartir una imagen');
  await cerrarUna();
  await tocar('Verlo en la repisa');
  await p.locator('.cosecha').waitFor({ state: 'detached' });
  await mirar('La repisa');
  terminar();
}
async function alAno(t, letra) {
  const { p } = t;
  const { mirar, terminar } = await recorrer(t, letra);
  await mirar('Inicio, con el frasco de hace un año');
  await p.locator('.aviso-cosecha').tap();
  await p.locator('.cosecha section.aqui').waitFor();
  await mirar('El frasco de hace un año');
  terminar();
}
const LA_COSECHA = {
  ...enero(), panal: { ...panalLleno(), platos: platosDeEnero },
  cosecha: cosechaDe([...['2026-08', '2026-09', '2026-11'].map((mes) => frasco(mes, 'El mes de los tres libros', [['finanzas', 20], ['casa', 3]], { nombre: 'Supercalifragilistico mes así' })), diciembre()]),
};
const DE_HACE_UN_ANO = { ...enero(), cosecha: cosechaDe([diciembre({ nombre: 'Supercalifragilistico mes así', frase: 'Fuimos al mar con todos y Lucas vio las olas por primera vez en la vi' })], 'no') };

for (const [tamano, medidas] of TAMANOS) {
  for (const [variante, lleno, letra] of VARIANTES) {
    const opciones = { ...medidas, tema: letra === 16 ? 'light' : 'dark' };
    // Lo suyo ya es exagerado: con esos datos no cambia.
    if (!variante.includes('exagerados')) {
      prueba(`La cosecha en ${tamano}${variante}`, { ...opciones, ...LA_COSECHA, ...enFecha(PRIMERO) }, (t) => deCosecha(t, letra));
      prueba(`La cosecha de hace un año en ${tamano}${variante}`, { ...opciones, ...DE_HACE_UN_ANO, ...enFecha('2027-12-16') }, (t) => alAno(t, letra));
    }
    prueba(`Finanzas en ${tamano}${variante}`, { ...opciones, ...lleno, panal: { ...panalLleno('platos', 'pez', 'lista'), platos: ['2026-02-03 ajiaco', '2026-02-05 sudado'] } }, (t) => finanzas(t, letra));
    prueba(`Cocina en ${tamano}${variante}`, { ...opciones, ...lleno, comida: { ...comida, cocina: lleno.comida.cocina }, ajustes: undefined }, (t) => deCocina(t, letra));
    prueba(`Cocina sin perfil en ${tamano}${variante}`, { ...opciones, comida: { version: 2, cocina: lleno.comida.cocina }, almanaque: lleno.almanaque, ajustes: { version: 1, nombre: '', modulos: ['alimentacion', 'almanaque'], desde: new Date().toISOString(), ultimaCopia: new Date().toISOString() } }, (t) => deCocinaSola(t, letra));
    prueba(`Mercado en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => deMercado(t, letra));
    prueba(`Hábitos en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => deHabitos(t, letra));
    prueba(`Ánimo en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => deAnimo(t, letra));
    prueba(`Casa en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => deCasa(t, letra));
    prueba(`Almanaque en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => deAlmanaque(t, letra));
    prueba(`Estantería en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => deEstanteria(t, letra));
    prueba(`Salud en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => deSalud(t, letra));
    prueba(`Lo del médico en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => deMedico(t, letra));
    prueba(`Mensajería en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => deMensajeria(t, letra));
    prueba(`Por primera vez en ${tamano}${variante}`, opciones, (t) => primeraVez(t, letra, lleno.comida));
  }
}

await correr({ aLaVez: 6 });
