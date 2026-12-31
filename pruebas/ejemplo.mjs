/*
 * Datos INVENTADOS para probar la app: seis meses de gastos e ingresos, límites, metas y
 * deudas, con la misma forma que guarda Mis Finanzas; seis semanas de comidas, agua, peso y
 * suplementos; dos meses de mercado; siete meses de hábitos; diez meses de ánimo; una casa con once cosas, seis
 * teléfonos y dos garantías, y una estantería con 26 cosas. Siempre salen iguales para una misma fecha.
 */

const dos = (n) => String(n).padStart(2, '0');

/** Números que parecen al azar, pero se repiten igual en cada prueba. */
function azar(semilla) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const GASTOS = [
  // categoría, notas posibles, desde, hasta (en miles), veces al mes
  ['Mercado', ['Plaza', 'Supermercado', 'Fruver'], 45, 210, 5],
  ['Restaurantes', ['Almuerzo', 'Domicilio', 'Café con amigos'], 9, 62, 7],
  ['Transporte', ['Bus', 'Taxi', 'Gasolina'], 3, 70, 8],
  ['Vivienda', ['Arriendo'], 1150, 1150, 1],
  ['Servicios', ['Luz', 'Agua', 'Internet y celular'], 58, 135, 3],
  ['Salud', ['Farmacia', ''], 15, 80, 1],
  ['Entretenimiento', ['Cine', 'Suscripción de música'], 17, 60, 2],
  ['Mascotas', ['Concentrado', 'Vacuna'], 48, 95, 1],
];

export function ejemplo(hoy) {
  const r = azar(20261222);
  const [anio, mes, dia] = hoy.split('-').map(Number);
  const movimientos = [];
  const agregar = (tipo, monto, categoria, fecha, nota) => {
    if (fecha <= hoy) movimientos.push({ id: `ej-${movimientos.length + 1}`, tipo, monto, categoria, fecha, nota });
  };
  for (let atras = 5; atras >= 0; atras--) {
    const d = new Date(Date.UTC(anio, mes - 1 - atras, 1));
    const m = `${d.getUTCFullYear()}-${dos(d.getUTCMonth() + 1)}`;
    agregar('ingreso', 3200000, 'Salario', `${m}-01`, 'Nómina');
    if (atras % 2 === 0) agregar('ingreso', Math.round(180 + r() * 420) * 1000, 'Ventas', `${m}-${dos(9 + Math.floor(r() * 8))}`, 'Ventas por encargo');
    for (const [categoria, notas, desde, hasta, veces] of GASTOS) {
      for (let v = 0; v < veces; v++) {
        const monto = (Math.round((desde + r() * (hasta - desde)) * 2) / 2) * 1000;
        const cual = categoria === 'Vivienda' ? 5 : 1 + Math.floor(r() * 28);
        agregar('gasto', monto, categoria, `${m}-${dos(cual)}`, notas[Math.floor(r() * notas.length)]);
      }
    }
  }
  agregar('gasto', 38500, 'Restaurantes', hoy, 'Almuerzo');
  agregar('gasto', 12400, 'Transporte', hoy, 'Taxi');
  return {
    version: 1,
    movimientos,
    categorias: {
      gasto: ['Mercado', 'Restaurantes', 'Transporte', 'Vivienda', 'Servicios', 'Salud', 'Entretenimiento', 'Ropa', 'Educación', 'Otros', 'Mascotas'],
      ingreso: ['Salario', 'Ventas', 'Regalos', 'Otros'],
    },
    presupuestos: { Mercado: 700000, Restaurantes: 250000, Transporte: 300000, Servicios: 300000 },
    metas: [
      { id: 'm-1', nombre: 'Fondo para emergencias', objetivo: 5000000, fechaLimite: `${anio + 1}-06-30`, aportes: [{ fecha: `${anio}-${dos(mes)}-01`, monto: 1200000 }, { fecha: hoy, monto: 350000 }] },
      { id: 'm-2', nombre: 'Computador', objetivo: 2400000, fechaLimite: '', aportes: [{ fecha: `${anio}-${dos(mes)}-01`, monto: 2400000 }] },
    ],
    deudas: [
      { id: 'd-1', nombre: 'Tarjeta de crédito', tipo: 'debo', monto: 1800000, nota: `Cuota el día ${dos(Math.min(28, dia))}`, abonos: [{ fecha: `${anio}-${dos(mes)}-01`, monto: 600000 }] },
      { id: 'd-2', nombre: 'Camila', tipo: 'medeben', monto: 150000, nota: '', abonos: [] },
    ],
  };
}

/** Los mismos seis meses, con lo que Mis Finanzas no tenía: cuentas, traslados, pagos fijos, tope y una deuda con cuota. */
export function ejemploCompleto(hoy, tope = 0) {
  const d = ejemplo(hoy);
  const dia = (n) => correr(hoy, n);
  d.version = 2;
  d.cuentas = [{ id: 'principal', nombre: 'Efectivo', clase: 'efectivo' }, { id: 'cu-1', nombre: 'Nequi', clase: 'banco' }, { id: 'cu-2', nombre: 'Banco', clase: 'banco' }];
  d.movimientos.forEach((m, i) => {
    if (m.tipo === 'ingreso' || m.monto > 300000) m.cuenta = 'cu-2';
    else if (i % 3) m.cuenta = 'cu-1';
  });
  d.traslados = [
    { id: 'tr-1', fecha: dia(-60), monto: 0, de: 'cu-2', a: 'cu-1', nota: '' },
    { id: 'tr-2', fecha: dia(-9), monto: 0, de: 'cu-2', a: 'principal', nota: 'Cajero' },
    { id: 'tr-3', fecha: dia(-3), monto: 200000, de: 'cu-2', a: 'cu-1', nota: '' },
    { id: 'tr-4', fecha: dia(-1), monto: 23000, de: '', a: 'principal', nota: '' },
  ];
  // Que Nequi quede en 412.500 y el efectivo en 184.000.
  const hay = (c) =>
    d.movimientos.reduce((t, m) => ((m.cuenta ?? 'principal') === c ? t + (m.tipo === 'ingreso' ? 1 : -1) * m.monto : t), 0) +
    d.traslados.reduce((t, x) => t + (x.a === c ? x.monto : 0) - (x.de === c ? x.monto : 0), 0);
  d.traslados[0].monto = 412500 - hay('cu-1');
  d.traslados[1].monto = 184000 - hay('principal');
  const fijo = (id, tipo, monto, categoria, nota, cada, desde, cuenta) => ({ id, tipo, monto, categoria, nota, ...(cuenta && { cuenta }), cada, desde, hasta: '', saltos: [] });
  d.fijos = [
    fijo('fi-1', 'gasto', 950000, 'Vivienda', 'Arriendo', 'mes', dia(2)),
    fijo('fi-2', 'gasto', 44900, 'Entretenimiento', 'Suscripción de cine', 'mes', dia(-4)),
    fijo('fi-3', 'gasto', 78000, 'Servicios', 'Internet', 'mes', dia(1)),
    fijo('fi-4', 'ingreso', 1900000, 'Salario', '', 'mes', dia(3), 'cu-2'),
  ];
  Object.assign(d.deudas[0], { cuota: 150000, pago: dia(5) });
  d.tope = tope;
  d.apariencia = { gasto: { Mascotas: { icono: 'mascota', color: 'morado' } }, ingreso: {} };
  return d;
}

// ---------- Alimentación ----------

/** Lo que se come: [alimento, cantidad], y el nombre de la porción si no es la primera. */
const DESAYUNOS = [
  [['arepa-blanca', 1], ['pericos', 1], ['cafe-leche', 1]],
  [['calentado', 1], ['huevo-frito', 1], ['tinto', 1]],
  [['pan-tajado', 2], ['queso-campesino', 1], ['chocolate', 1]],
  [['avena-hojuelas', 1], ['banano', 1], ['tinto', 1]],
  [['huevo', 2], ['pan-sal', 1], ['cafe-leche', 1]],
  [['yogur-griego', 1], ['almendras', 1], ['fresas', 0.5]],
];
const ALMUERZOS = [
  [['sancocho', 1], ['arroz-blanco', 0.5], ['jugo-agua', 1]],
  [['frijoles-garra', 1], ['arroz-blanco', 1], ['res-asada', 1], ['aguapanela', 1]],
  [['pollo-pechuga', 1], ['arroz-blanco', 1], ['lechuga', 1], ['jugo-leche', 1]],
  [['ajiaco', 1], ['arroz-blanco', 0.5], ['aguacate', 2]],
  [['lentejas', 1], ['arroz-blanco', 1], ['tilapia-plancha', 1], ['jugo-agua', 1]],
  [['bandeja-paisa', 0.75], ['jugo-agua', 1]],
];
const CENAS = [
  [['sudado-pollo', 0.75], ['papa', 1], ['ensalada-repollo', 1]],
  [['arepa-queso', 1], ['aguapanela', 1]],
  [['arroz-pollo', 1], ['jugo-agua', 1]],
  [['huevo', 2], ['tomate', 1], ['pan-integral', 1]],
  [['pasta', 1], ['atun-agua', 1], ['jugo-agua', 1]],
  [['mondongo', 1], ['arepa-blanca', 0.5]],
];
const ENTRE_COMIDAS = [[['manzana', 1]], [['pandebono', 1], ['tinto', 1]], [['mani', 1]], [['banano', 1], ['yogur', 1]], [['empanada', 1]], []];

const correr = (fecha, dias) => {
  const [a, m, d] = fecha.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
};

/** Un diario de seis semanas. `alimentos` es la lista de Avocado (src/modulos/alimentacion/avocado/datos/alimentos.ts). */
export function ejemploComida(hoy, alimentos) {
  const r = azar(20261223);
  const porId = new Map(alimentos.map((a) => [a.id, a]));
  const registros = [];
  const agua = {};
  const pesos = {};
  const tomas = {};
  const uno = (lista) => lista[Math.floor(r() * lista.length)];
  const anotar = (fecha, comida, lista) => {
    for (const [id, cantidad] of lista) {
      const a = porId.get(id);
      const gramos = a.porciones[0].gramos * cantidad;
      const parte = (n) => (a[n] * gramos) / 100;
      registros.push({
        id: `co-${registros.length + 1}`, fecha, comida, alimentoId: id, nombre: a.nombre, porcion: a.porciones[0].nombre, cantidad, gramos,
        kcal: parte('kcal'), proteinas: parte('proteinas'), carbohidratos: parte('carbohidratos'), grasas: parte('grasas'),
      });
    }
  };
  for (let atras = 42; atras >= 0; atras--) {
    const dia = correr(hoy, -atras);
    if (atras % 3 === 0) pesos[dia] = Math.round((74.6 + atras * 0.055 + (r() - 0.5) * 0.9) * 10) / 10;
    const [desayuno, almuerzo, cena, algo] = [uno(DESAYUNOS), uno(ALMUERZOS), uno(CENAS), uno(ENTRE_COMIDAS)];
    const vasos = 4 + Math.floor(r() * 6);
    const deTodo = r() > 0.25;
    if (atras === 0) {
      // Hoy va por el almuerzo.
      anotar(dia, 'desayuno', DESAYUNOS[0]);
      anotar(dia, 'almuerzo', ALMUERZOS[0]);
      agua[dia] = 5 * 250;
      tomas[dia] = ['su-1'];
      continue;
    }
    if (atras === 9 || atras === 23) continue; // días sin anotar nada
    anotar(dia, 'desayuno', desayuno);
    anotar(dia, 'almuerzo', almuerzo);
    anotar(dia, 'snacks', algo);
    if (atras !== 4) anotar(dia, 'cena', cena);
    agua[dia] = vasos * 250;
    tomas[dia] = deTodo ? ['su-1', 'su-2'] : ['su-1'];
  }
  const cuando = `${correr(hoy, -42)}T12:00:00.000Z`;
  return {
    version: 2,
    permiso: cuando,
    permisoPeso: cuando,
    cuerpo: { sexo: 'hombre', nacimiento: '1994-05-17', alturaCm: 172, pesoKg: 77, actividad: 'ligero', objetivo: 'bajar', ritmo: 'despacio' },
    metaKcal: null,
    nivelVisto: '',
    planVisto: '',
    porSembrar: false,
    metaAguaMl: null,
    registros,
    propios: [
      { id: 'pr-1', nombre: 'Arepa de la tienda', categoria: 'Cereales y panes', kcal: 212, proteinas: 5.1, carbohidratos: 41, grasas: 2.9, porciones: [{ nombre: 'arepa', gramos: 95 }], propio: true },
      { id: 'pr-2', nombre: 'Salsa de la casa', categoria: 'Creados por ti', kcal: 165, proteinas: 1.2, carbohidratos: 7, grasas: 15, porciones: [{ nombre: 'cucharada', gramos: 15 }], propio: true },
    ],
    agua,
    pesos,
    suplementos: [{ id: 'su-1', nombre: 'Creatina', cantidad: '5 g' }, { id: 'su-2', nombre: 'Vitamina D', cantidad: '1 cápsula' }],
    tomas,
    cocina: {
      menu: {
        [correr(hoy, -1)]: [{ receta: 'sancocho', personas: 3, hecho: 'anotado', pedido: {} }],
        [hoy]: [{ receta: 'ajiaco', personas: 3, hecho: '', pedido: {} }],
        [correr(hoy, 1)]: [{ receta: 'frijoles', personas: 3, hecho: '', pedido: {} }],
        [correr(hoy, 3)]: [{ receta: 're-1', personas: 3, hecho: '', pedido: {} }],
      },
      recetas: [
        {
          id: 're-1', nombre: 'Garbanzos con chorizo', personas: 4, sarten: false, kcal: 520,
          lleva: [{ id: 'g1', texto: '1 libra de garbanzos' }, { id: 'g2', texto: '2 chorizos' }, { id: 'g3', texto: '1 cebolla cabezona' }, { id: 'g4', texto: 'sal al gusto' }],
          pasos: [{ texto: 'Sofríe la cebolla y los chorizos.', minutos: 6, echa: ['g3', 'g2'] }, { texto: 'Echa los garbanzos ya blandos y la sal.', minutos: 15, echa: ['g1', 'g4'] }],
        },
      ],
      casa: { sal: hoy, arroz: hoy }, acabado: {}, basico: false,
      personas: 3,
    },
  };
}

// nombre, pasillo, unidad, cuánto se lleva, precio de cada una y cada cuántas compras
const DE_MERCADO = [
  ['Tomate', 'verduras', 'lb', 2, 2900, 1], ['Cebolla larga', 'verduras', 'atado', 1, 2500, 2], ['Papa', 'verduras', 'lb', 5, 1900, 1], ['Banano', 'verduras', 'lb', 3, 1800, 1],
  ['Aguacate', 'verduras', '', 2, 4500, 3], ['Limón', 'verduras', 'lb', 1, 3200, 3], ['Zanahoria', 'verduras', 'lb', 1, 1700, 2], ['Pechuga de pollo', 'carnes', 'lb', 2, 9800, 1],
  ['Carne molida', 'carnes', 'lb', 1, 12500, 2], ['Leche', 'lacteos', 'bolsa', 4, 4200, 1], ['Huevos', 'lacteos', 'cubeta', 1, 16900, 2], ['Queso campesino', 'lacteos', 'lb', 1, 10900, 2],
  ['Arroz', 'despensa', 'lb', 5, 2300, 3], ['Café', 'despensa', '', 1, 17900, 3], ['Aceite', 'despensa', 'botella', 1, 11900, 4], ['Panela', 'despensa', '', 2, 3600, 3], ['Lentejas', 'despensa', 'lb', 1, 4100, 4],
  ['Arepas', 'panaderia', 'paquete', 2, 3800, 1], ['Pan tajado', 'panaderia', '', 1, 6500, 2], ['Papel higiénico', 'aseo', 'paquete', 1, 14500, 4], ['Jabón de loza', 'aseo', '', 1, 6900, 4], ['Detergente', 'aseo', '', 1, 18900, 5],
];
const FALTAN = ['Tomate', 'Cebolla larga', 'Papa', 'Banano', 'Cilantro', 'Pechuga de pollo', 'Leche', 'Huevos', 'Arroz', 'Café', 'Arepas', 'Papel higiénico'];

/**
 * Dos meses de compras y una lista. `lista` dice cómo va: 'casa' (por comprar), 'tienda' (con cuatro cosas en la bolsa),
 * 'todo' (con todo en la bolsa), 'vacia' (sin nada por comprar) o 'nada' (todavía no se ha usado).
 */
export function ejemploMercado(hoy, { lista = 'casa' } = {}) {
  if (lista === 'nada') return { version: 1, cosas: [], compras: [] };
  const cosas = DE_MERCADO.map(([nombre, pasillo, unidad, , precio], i) => ({ id: `me-${i}`, nombre, pasillo, cantidad: 0, unidad, precio, nota: '', lista: '' }));
  const compras = [-58, -51, -44, -36, -30, -23, -16, -9, -4].map((dias, n) => {
    const lleva = DE_MERCADO.filter(([, , , , , cada], i) => (n + i) % cada === 0 && (n < 8 || i % 3 === 0));
    // Los precios van subiendo un poco: así se ve lo que costaba antes.
    const suyas = lleva.map(([nombre, pasillo, unidad, cantidad, precio]) => ({ nombre, pasillo, cantidad, unidad, precio: Math.round((precio * (0.9 + 0.1 * (n / 8))) / 100) * 100 }));
    const lugar = ['Supermercado', 'Plaza', 'Supermercado', 'Tienda del barrio'][n % 4];
    return { id: `co-${n}`, fecha: correr(hoy, dias), lugar, total: suyas.reduce((t, c) => t + c.cantidad * c.precio, 0), cosas: suyas };
  });
  if (lista !== 'vacia') {
    cosas.splice(4, 0, { id: 'me-cilantro', nombre: 'Cilantro', pasillo: 'verduras', cantidad: 0, unidad: 'atado', precio: 0, nota: '', lista: '' });
    const enLaBolsa = { casa: [], tienda: ['Tomate', 'Cebolla larga', 'Papa', 'Pechuga de pollo'], todo: FALTAN }[lista];
    for (const c of cosas) {
      if (!FALTAN.includes(c.nombre)) continue;
      const cantidad = DE_MERCADO.find(([nombre]) => nombre === c.nombre)?.[3] ?? 0;
      Object.assign(c, { cantidad, lista: enLaBolsa.includes(c.nombre) ? 'lleva' : 'falta', nota: c.nombre === 'Banano' ? 'Que no estén maduros' : '' });
    }
  }
  return { version: 1, cosas, compras };
}

const DE_HABITOS = [
  // nombre, momento, forma, color, meta, quién lo marca, hace cuántos días se sembró, qué tan seguido se cumple, racha, el día que se le perdonó, hoy
  ['Tender la cama', 'manana', 'sol', 'dorado', 1, '', 200, 0.95, 23, 0, 1],
  ['Caminar 20 minutos', 'manana', 'margarita', 'naranja', 1, '', 171, 0.62, 8, 0, 1],
  ['Tomar agua', 'dia', 'cinco', 'azul', 8, 'agua', 200, 0.6, 3, 0, 5],
  ['Anotar mis gastos', 'dia', 'estrella', 'morado', 1, 'gastos', 121, 0.72, 5, 0, 1],
  ['Leer 20 minutos', 'noche', 'corazon', 'rosado', 1, '', 142, 0.66, 12, 7, 0],
];

/**
 * Siete meses de hábitos. `como` dice cómo va hoy: 'hoy' (tres de cinco), 'todo' (todos hechos) o 'nada' (todavía no se ha usado).
 * @returns {any}
 */
export function ejemploHabitos(hoy, { como = 'hoy', huecos = /** @type {any[]} */ ([]) } = {}) {
  const con = (habitos) => ({ version: huecos.length ? 2 : 1, habitos, huecos });
  if (como === 'nada') return con([]);
  const suerte = azar(23);
  const habitos = DE_HABITOS.map(([nombre, rato, forma, color, meta, solo, hace, parte, racha, falla, deHoy], i) => {
    const dias = {};
    for (let n = hace; n > 0; n--) {
      const bien = suerte() < parte;
      const enRacha = n <= racha + (falla ? 1 : 0);
      if (enRacha ? n !== falla : bien && n > racha + (falla ? 3 : 2)) dias[correr(hoy, -n)] = meta;
      else if (meta > 1) dias[correr(hoy, -n)] = 1 + Math.floor(suerte() * (meta - 1));
    }
    const lleva = como === 'todo' ? meta : deHoy;
    if (lleva) dias[hoy] = lleva;
    return {
      id: `ha-${i}`, nombre, rato, forma, color, solo,
      planes: [{ desde: correr(hoy, -hace), dias: [0, 1, 2, 3, 4, 5, 6], veces: 0, meta }],
      hasta: '', hechos: solo ? {} : dias, vistos: solo ? dias : {},
    };
  });
  return con(habitos);
}

/** Lo que se está dejando: el café va por la mitad, el celular empieza, los domicilios ya quedaron sellados y la gaseosa ya se dejó. */
export function ejemploHuecos(hoy) {
  const hace = (...dias) => dias.map((n) => correr(hoy, -n)).sort();
  const uno = (id, nombre, desde, caidas, lugar, x = {}) => ({ id, nombre, desde: correr(hoy, -desde), caidas: hace(...caidas), tapa: null, lugar, dejado: '', ...x });
  return [
    uno('hu-gaseosa', 'Gaseosa al almuerzo', 117, [114, 109, 103, 95, 81, 70], 3, { dejado: correr(hoy, -39) }),
    uno('hu-cafe', 'Café después de las 2', 83, [82, 80, 79, 76, 73, 69, 67, 62, 58, 55, 52, 48, 45, 39, 33, 24, 19, 12], 0, { tapa: { texto: 'Un té de hierbabuena' } }),
    uno('hu-celular', 'Celular en la cama', 20, [17, 14, 10, 5, 3], 1, { tapa: { habito: 'ha-4' } }),
    uno('hu-domicilios', 'Pedir comida por no cocinar', 56, [51, 43, 32], 2),
  ];
}

/** Solo el de tomar agua: con él, el agua sale en Alimentación. */
export const habitoDelAgua = (hoy) => ({ version: 1, habitos: ejemploHabitos(hoy).habitos.filter((h) => h.solo === 'agua'), huecos: [] });

// ---------- Ánimo ----------

const DE_BUENOS = [
  'El tinto en el balcón antes de que se despertaran todos',
  'Bailar con mis primas hasta que nos dolieron los pies',
  'Caminar sin afán hasta el parque y volver con pan caliente',
  'Mi sobrina me leyó un cuento y se inventó el final',
  'Terminé lo que llevaba un mes aplazando',
];
const DE_MALOS = ['No dormí casi nada', 'Discutimos por lo mismo de siempre', 'Todo se juntó el mismo día'];
const QUE_TRAE = ['trabajo', 'familia', 'plata', 'descanso', 'salud', 'amistades'];
/** Dónde queda cada clima en el cielo: viento y altura. */
export const CIELOS = { despejado: [0.04, 0.96], sol: [0.94, 0.94], neblina: [0.05, 0.52], nublado: [0.5, 0.5], ventarron: [0.96, 0.52], lluvia: [0.06, 0.05], tormenta: [0.95, 0.06] };

/** Una marca en ese clima. */
export const marcaDe = (id, fecha, clima, x = {}) => ({ id, fecha, hora: '09:15', viento: CIELOS[clima][0], altura: CIELOS[clima][1], que: [], texto: '', ...x });

/** Lo que Ánimo guarda. `hace` son los días desde la primera marca y `deHoy`, los climas de hoy. */
export function ejemploAnimo(hoy, { hace = 308, deHoy = ['sol'], cortina = false, escritos = [] } = {}) {
  const suerte = azar(20261225);
  const marcas = [];
  const marcar = (fecha, hora, viento, altura) => {
    const [bueno, malo] = [altura > 0.8, altura < 0.2];
    const n = marcas.length;
    const lejos = (x) => Math.round(Math.min(1, Math.max(0, x)) * 1000) / 1000;
    marcas.push({
      id: `an-${n}`, fecha, hora, viento: lejos(viento), altura: lejos(altura),
      que: suerte() < 0.7 ? QUE_TRAE.filter((_, i) => i === n % 6 || (i === (n * 5) % 7 && suerte() < 0.4)) : [],
      texto: bueno && n % 9 === 0 ? DE_BUENOS[(n / 9) % DE_BUENOS.length] : malo && n % 7 === 0 ? DE_MALOS[(n / 7) % DE_MALOS.length] : '',
    });
  };
  let [altura, viento] = [0.62, 0.3];
  for (let n = hace; n > 7; n--) {
    // El ánimo va por temporadas: cada día se parece al de antes.
    altura += (0.66 + 0.26 * Math.sin(n / 19) - altura) * 0.26 + (suerte() - 0.5) * 0.52;
    viento += (0.46 + 0.34 * Math.sin(n / 13 + 2) - viento) * 0.26 + (suerte() - 0.5) * 0.52;
    const que = suerte();
    // Unos pocos días se quedan sin marcar, salvo el primero: ese día empieza la ruana.
    if (que < 0.05 && n < hace) continue;
    const lejos = (x) => 0.5 + (x - 0.5) * 1.7;
    marcar(correr(hoy, -n), '08:20', lejos(viento), lejos(altura));
    if (que > 0.68) marcar(correr(hoy, -n), '19:45', lejos(viento + (suerte() - 0.5) * 0.7), lejos(altura + (suerte() - 0.3) * 0.6));
  }
  // Los últimos se escogen: que haya de todos.
  const ultimos = [['despejado'], ['sol'], ['neblina', 'despejado'], ['tormenta'], ['nublado', 'sol'], ['lluvia'], ['ventarron', 'despejado']];
  if (hace >= 7) ultimos.forEach((l, i) => l.forEach((c, k) => marcar(correr(hoy, i - 7), k ? '18:30' : '07:50', ...CIELOS[c])));
  deHoy.forEach((c, k) => marcar(hoy, k ? '13:05' : '07:40', ...CIELOS[c]));
  return { version: escritos.length ? 2 : 1, escritos, marcas, cosas: hace >= 7 ? [{ id: 'co-1', fecha: correr(hoy, -40), texto: 'Llamar a mi mamá a cualquier hora' }] : [], cortina };
}

/** La misma fecha, unos meses después o antes. Si ese mes no tiene el día, el último. */
const otroMes = (fecha, meses) => {
  const [a, m, d] = fecha.split('-').map(Number);
  const ultimo = new Date(a, m + meses, 0);
  return `${ultimo.getFullYear()}-${dos(ultimo.getMonth() + 1)}-${dos(Math.min(d, ultimo.getDate()))}`;
};

/** Lo que le toca a la casa: qué, cada cuántos meses, cuántos días faltan, quién lo hizo y cuánto costó. */
const EN_LA_CASA = [
  ['tanque', 'Lavar el tanque', 6, -8, 'co-alvaro', 80000],
  ['nevera', 'Limpiar la nevera', 3, 1, 'yo', 0],
  ['canales', 'Limpiar las canales', 6, 16, 'co-alvaro', 60000],
  ['gato', 'Vacunas de Mota', 12, 35, 'co-paula', 95000],
  ['colchon', 'Voltear el colchón', 6, 57, '', 0],
  ['ventilador', 'Limpiar el ventilador', 2, 49, 'yo', 0],
  ['lavadora', 'Limpiar la lavadora por dentro', 2, 57, 'co-yamile', 0],
  ['calentador', 'Mantenimiento del calentador', 12, 130, '', 120000],
  ['extintor', 'Recargar el extintor', 12, 165, '', 45000],
  ['gas', 'Revisión del gas', 60, 234, '', 110000],
  ['estufa', 'Limpiar los quemadores', 3, 71, 'co-yamile', 0],
];

/** Lo que Casa guarda. Con `alDia` no hay nada que ya toque; `cosas` deja solo esas. Nadie de aquí existe, ni sus teléfonos. */
export function ejemploCasa(hoy, { alDia = false, cosas } = {}) {
  const tareas = EN_LA_CASA.filter(([cosa]) => !cosas || cosas.includes(cosa)).map(([cosa, nombre, cada, faltan, quien, costo]) => {
    let toca = correr(hoy, alDia && faltan < 1 ? cada * 30 - 2 : faltan);
    // Tres meses después del 30 de septiembre es el 30 de diciembre: a un 31 no se llega, y le toca al otro día.
    if (otroMes(otroMes(toca, -cada), cada) !== toca) toca = correr(toca, 1);
    const [una, otra] = [otroMes(toca, -cada), otroMes(toca, -2 * cada)];
    const vez = (id, fecha, costo) => ({ id: `ve-${cosa}-${id}`, fecha, quien, costo });
    return { id: `ta-${cosa}`, cosa, nombre, cada, desde: otra, veces: [vez(1, otra, Math.round((costo * 0.9) / 1000) * 1000), vez(2, una, costo)] };
  });
  return {
    version: 1,
    tareas,
    contactos: [
      { id: 'co-alvaro', oficio: 'plomero', nombre: 'Don Álvaro', telefono: '300 000 0001' },
      { id: 'co-wilson', oficio: 'electricista', nombre: 'Wilson', telefono: '300 000 0002' },
      { id: 'co-ramiro', oficio: 'cerrajero', nombre: 'Ramiro', telefono: '300 000 0003' },
      { id: 'co-yamile', oficio: 'aseo', nombre: 'Yamile', telefono: '300 000 0004' },
      { id: 'co-esquina', oficio: 'drogueria', nombre: 'La esquina', telefono: '(601) 000 0005' },
      { id: 'co-paula', oficio: 'veterinaria', nombre: 'Dra. Paula', telefono: '' },
    ],
    garantias: [
      { id: 'ga-licuadora', nombre: 'Licuadora', compra: otroMes(correr(hoy, 79), -12), hasta: correr(hoy, 79), nota: 'En el cajón de la sala' },
      { id: 'ga-lavadora', nombre: 'Lavadora', compra: otroMes(correr(hoy, 586), -24), hasta: correr(hoy, 586), nota: '' },
    ],
  };
}

/** Algo escrito a lápiz en Almanaque. */
export const nota = (id, que, fecha, x = {}) => ({ id, que, fecha, hora: '', repite: '', dias: [], hechas: [], menos: [], hasta: '', ...x });

/** Lo que Almanaque guarda. Con `pesado`, dentro de seis días hay muchas cosas; `ayer` deja sin arrancar esas hojas viejas. Nadie de aquí existe. */
export function ejemploAlmanaque(hoy, { pesado = true, ayer = 0, ...x } = {}) {
  const dia = (n) => correr(hoy, n);
  return {
    version: 1,
    notas: [
      nota('al-almuerzo', 'Almuerzo con mi mamá', hoy, { hora: '12:00' }),
      nota('al-tia', 'Llamar a la tía Nubia', hoy, { hechas: [hoy] }),
      nota('al-escalera', 'Devolver la escalera', dia(1)),
      nota('al-ciclovia', 'Ciclovía con Laura', dia(2), { hora: '08:00' }),
      ...(pesado
        ? [nota('al-odontologo', 'Odontólogo', dia(6), { hora: '15:00' }), nota('al-fin', 'Fin de año donde la tía', dia(6), { hora: '19:00' }), nota('al-uvas', 'Comprar las uvas', dia(6)), nota('al-luz', 'Llevar el recibo de la luz', dia(6))]
        : []),
      nota('al-laura', 'Cumpleaños de Laura', correr(hoy, 22 - 365), { repite: 'ano' }),
      nota('al-regalos', 'Envolver los regalos', dia(-1), { hechas: [dia(-1)] }),
    ],
    pegada: dia(-ayer),
    sellos: {},
    ...x,
  };
}

/** Los mismos datos de comida, como los guarda Avocado en su copia. */
export function comoAvocado(d, fecha) {
  const { cuerpo, metaKcal, metaAguaMl, registros, propios, agua, pesos, suplementos, tomas } = d;
  return {
    app: 'avocado', version: 4, fecha,
    perfil: cuerpo && { nombre: 'Persona Inventada', ...cuerpo, ...(metaKcal && { metaManualKcal: metaKcal }), ...(metaAguaMl && { metaAguaMl }) },
    registros,
    alimentosPropios: propios,
    agua, pesos, suplementos, tomas,
  };
}

/** Algo de Estantería, con todo en el orden en que la app lo guarda. */
export const cosa = (id, clase, titulo, de, largo, [tela, letra, motivo], { temporadas, finales = [], ...x } = {}) => ({
  id: `es-${id}`, clase, titulo, de, largo, ...(temporadas && { temporadas }), tapa: { tela, letra, motivo }, en: 'pila', va: x.en === 'repisa' ? largo : 0, desde: '', desdeVa: 0, movida: '', reco: '', ...x, finales,
});

/** Una estantería: tres cosas empezadas, quince terminadas en dos años, una en la caja y siete en la pila. La gente no existe; los libros sí. */
export function ejemploEstanteria(hoy) {
  const dia = (n) => correr(hoy, n);
  const voy = (va, dias, x) => ({ en: 'voy', va, desde: dia(-dias), movida: dia(x?.movida ?? 0), ...x, ...(x?.movida !== undefined && { movida: dia(x.movida) }) });
  const lista = (id, hace, parecio, x) => ({ en: 'repisa', finales: [{ id: `fi-${id}`, fecha: dia(-hace), parecio, dejo: x?.dejo ?? '' }], ...x, dejo: undefined });
  const l = [
    cosa('cien', 'libro', 'Cien años de soledad', 'Gabriel García Márquez', 471, ['mostaza', 'cuento', 'mariposas'], voy(212, 20, { reco: 'Laura' })),
    cosa('dark', 'serie', 'Dark', 'En la casa de Camila', 26, ['negro', 'recta', 'tunel'], voy(14, 14, { temporadas: [10, 8, 8], movida: -1 })),
    cosa('voragine', 'libro', 'La vorágine', 'José Eustasio Rivera', 352, ['verde', 'cuento', 'selva'], voy(40, 6, { ajeno: { de: 'la biblioteca', para: dia(13) }, movida: -2 })),
    cosa('satanas', 'libro', 'Satanás', 'Mario Mendoza', 284, ['rojo', 'recta', 'ojo'], lista('satanas', 36, 'gusto')),
    cosa('verdor', 'libro', 'Un verdor terrible', 'Benjamín Labatut', 216, ['turquesa', 'mano', 'estrella'], lista('verdor', 58, 'gusto', { prestado: { a: 'Camila', desde: dia(-53) } })),
    cosa('delirio', 'libro', 'Delirio', 'Laura Restrepo', 342, ['morado', 'cuento', 'luna'], lista('delirio', 103, 'gusto')),
    cosa('olvido', 'libro', 'El olvido que seremos', 'Héctor Abad Faciolince', 274, ['crema', 'cuento', 'corazon'], lista('olvido', 146, 'encanto', { dejo: 'Llamar más a mi papá.', reco: 'Don Álvaro' })),
    cosa('abrazo', 'pelicula', 'El abrazo de la serpiente', 'Ciro Guerra', 125, ['negro', 'recta', 'olas'], lista('abrazo', 160, 'gusto')),
    cosa('clandestino', 'disco', 'Clandestino', 'Manu Chao', 46, ['naranja', 'cuento', 'sol'], lista('clandestino', 181, 'encanto', { dejo: 'Para lavar los platos.' })),
    cosa('coco', 'pelicula', 'Coco', 'Lee Unkrich', 105, ['azul', 'mano', 'estrella'], lista('coco', 230, 'gusto', { dejo: 'La vi con mi mamá y lloramos.' })),
    cosa('stardew', 'juego', 'Stardew Valley', 'En el computador', 60, ['verde', 'mano', 'gallina'], lista('stardew', 268, 'encanto')),
    cosa('paramo', 'libro', 'Pedro Páramo', 'Juan Rulfo', 132, ['naranja', 'recta', 'monte'], lista('paramo', 321, 'gusto')),
    cosa('rayuela', 'libro', 'Rayuela', 'Julio Cortázar', 736, ['azul', 'mano', 'rayuela'], lista('rayuela', 376, 'asi', { dejo: 'Brinqué capítulos, como dice él.' })),
    cosa('oro', 'otra', 'Museo del Oro', 'Un paseo', 3, ['mostaza', 'cuento', 'sol'], lista('oro', 441, 'encanto')),
    cosa('breaking', 'serie', 'Breaking Bad', '', 62, ['verde', 'recta', 'estrella'], lista('breaking', 452, 'gusto', { temporadas: [7, 13, 13, 13, 16] })),
    cosa('principito', 'libro', 'El principito', 'Antoine de Saint-Exupéry', 96, ['azul', 'mano', 'luna'], lista('principito', 573, 'gusto')),
    cosa('espiritus', 'libro', 'La casa de los espíritus', 'Isabel Allende', 456, ['rosado', 'cuento', 'casa'], lista('espiritus', 615, 'gusto')),
    cosa('relatos', 'pelicula', 'Relatos salvajes', 'Damián Szifron', 122, ['rojo', 'recta', 'ojo'], lista('relatos', 658, 'gusto')),
    cosa('ulises', 'libro', 'Ulises', 'James Joyce', 732, ['turquesa', 'cuento', 'olas'], { en: 'caja', va: 61 }),
    cosa('aura', 'libro', 'Aura', 'Carlos Fuentes', 62, ['morado', 'cuento', 'ojo'], { reco: 'Camila' }),
    cosa('perfect', 'pelicula', 'Perfect Days', 'Wim Wenders', 124, ['turquesa', 'recta', 'sol'], { reco: 'Laura' }),
    cosa('buena', 'disco', 'Buena Vista Social Club', 'Buena Vista Social Club', 60, ['crema', 'cuento', 'casa'], { reco: 'mi papá' }),
    cosa('huracanes', 'libro', 'Temporada de huracanes', 'Fernanda Melchor', 222, ['rojo', 'mano', 'olas']),
    cosa('severance', 'serie', 'Severance', '', 19, ['azul', 'recta', 'tunel'], { reco: 'Camila', temporadas: [9, 10] }),
    cosa('junco', 'libro', 'El infinito en un junco', 'Irene Vallejo', 452, ['mostaza', 'mano', 'selva'], { reco: 'Don Álvaro' }),
    cosa('detectives', 'libro', 'Los detectives salvajes', 'Roberto Bolaño', 609, ['negro', 'cuento', 'estrella']),
  ];
  return JSON.parse(JSON.stringify({ version: 1, cosas: l }));
}

// ---------- Salud ----------

/** Seis semanas de moverse: cuántos días antes de hoy, qué y cuántos minutos. */
const DE_MOVERSE = [
  [39, 'caminar', 20, 'suave'], [32, 'caminar', 25, 'suave'], [28, 'caminar', 35], [25, 'caminar', 30], [23, 'bailar', 35], [21, 'caminar', 30], [19, 'caminar', 30],
  [17, 'correr', 25, 'fuerte'], [15, 'caminar', 40], [13, 'bici', 45], [12, 'caminar', 40], [10, 'correr', 30, 'fuerte'],
  [8, 'futbol', 60, 'fuerte'], [6, 'caminar', 35], [5, 'caminar', 35], [4, 'correr', 30, 'fuerte'], [2, 'bailar', 45], [1, 'caminar', 40], [0, 'correr', 40, 'fuerte'],
];
/** Tres meses de medidas, y la de hoy. */
const DE_MEDIRSE = [[91, 82, 12, 20], [61, 80, 13, 28], [30, 78, 14, 35], [0, 72, 17, 48]];
/** Los mismos días, con el metro: la cintura, el brazo y el muslo. */
const DEL_CUERPO = [[91, 91, 29, 52], [61, 90, 29.5, 52], [30, 88, 30, 52.5], [0, 88, 30.5, 53]];
/** La última semana de dormir, de anoche hacia atrás: a qué hora se durmió y se despertó, en minutos desde la medianoche. */
const DE_DORMIR = [[-75, 370, 'descansado'], [-65, 365, 'normal'], [-10, 360, 'cansado'], [-70, 365, 'descansado'], [10, 485, 'normal'], [-20, 440, 'normal'], [5, 360, 'cansado']];
/** Un número que parece al azar, pero siempre es el mismo. */
const comoAlAzar = (n) => (((Math.sin(n * 91.7 + 4.1) * 1e4) % 1) + 1) % 1;
/** Seis semanas de noches: hace un mes se acostaba más tarde, y si se movió, un poco antes. */
function nochesDe(de) {
  return Array.from({ length: 42 }, (_, d) => {
    const fecha = de(d);
    let [dormi, desperto, amanecio] = DE_DORMIR[d] ?? [];
    if (d > 6) {
      const seMovio = DE_MOVERSE.some(([m]) => m === d + 1);
      dormi = Math.round((-72 + d * 1.5 + comoAlAzar(d) * 60 - (seMovio ? 34 : 0)) / 5) * 5;
      desperto = Math.round((352 + comoAlAzar(d + 50) * 24) / 5) * 5;
      amanecio = dormi < -60 ? 'descansado' : desperto - dormi < 390 ? 'cansado' : 'normal';
    }
    return { id: fecha, fecha, dormi, desperto, amanecio };
  }).reverse();
}
/** Un mes y medio moviéndose cada vez más. Con el sábado 26 de diciembre de 2026 sale igual al boceto. */
export function ejemploSalud(hoy, x = {}) {
  const de = (dias) => correr(hoy, -dias);
  return {
    version: 2,
    movs: DE_MOVERSE.map(([dias, que, min, como = 'medio']) => ({ id: `m-${dias}`, fecha: de(dias), que, min, como })),
    tomas: DE_MEDIRSE.map(([dias, pulso, silla, plancha]) => ({ id: de(dias), fecha: de(dias), pulso, silla, plancha })),
    meta: 150,
    marcha: null,
    vacias: {},
    citas: [
      { id: 'c-antes', que: 'Odontología', fecha: de(40), hora: '09:30', donde: '', preguntas: [] },
      { id: 'c-sigue', que: 'Medicina general', fecha: de(-3), hora: '15:00', donde: 'Consultorio 204', preguntas: ['¿Puedo seguir trotando?'] },
    ],
    remedios: [
      { id: 'r-1', nombre: 'Omeprazol 20 mg', dice: 'Una en ayunas', alDia: 1, quedan: 8, trae: 30, fecha: hoy, veces: 1, pedido: '' },
      { id: 'r-2', nombre: 'Loratadina 10 mg', dice: 'Una antes de dormir', alDia: 1, quedan: 3, trae: 30, fecha: de(1), veces: 1, pedido: '' },
    ],
    senti: [
      { id: 's-1', fecha: de(17), que: 'Dolor de cabeza toda la tarde' },
      { id: 's-2', fecha: de(4), que: 'Dolor en la espalda baja al levantarme' },
    ],
    emergencia: { sangre: 'O+', alergias: 'Penicilina', eps: 'EPS de ejemplo', avisar: 'Mamá', telefono: '300 000 0000' },
    noches: nochesDe(de),
    sueno: { meta: 420, levanta: 360 },
    acostado: 0,
    cuerpo: DEL_CUERPO.map(([dias, cintura, brazo, muslo]) => ({ id: de(dias), fecha: de(dias), brazo, cintura, muslo })),
    zonas: [],
    quiere: '',
    ...x,
  };
}

/** Ocho semanas de noches y de cielos: durmiendo bien, casi siempre sale claro. Con `seNota` en falso, el cielo va por su lado. */
export function ejemploDormirYCielo(hoy, { seNota = true, dias = 56 } = {}) {
  const suerte = azar(20261231);
  const [noches, marcas] = [[], []];
  for (let d = dias - 1; d >= 0; d--) {
    const [fecha, cuanto, va, cual] = [correr(hoy, -d), suerte(), suerte(), suerte()];
    const min = Math.round((275 + (cuanto < 0.4 ? cuanto * 320 : 90 + cuanto * 170)) / 5) * 5;
    noches.push({ id: fecha, fecha, dormi: 360 - min, desperto: 360 });
    const claro = va < (seNota ? (min >= 420 ? 0.82 : 0.26) : 0.5);
    const clima = claro ? (cual < 0.6 ? 'despejado' : 'sol') : ['nublado', 'neblina', 'ventarron', 'lluvia', 'tormenta'][Math.floor(cual * 5)];
    if (d % 11 !== 5) marcas.push(marcaDe(`dy-${d}`, fecha, clima));
  }
  return { salud: ejemploSalud(hoy, { noches, movs: [], tomas: [] }), animo: { version: 1, marcas, cosas: [], cortina: false } };
}

/** De todos los módulos, para Mensajería: el hábito de caminar se marca solo con lo de Salud, y también está dejando de fumar. */
export function deLaMensajeria(hoy, alimentos) {
  const habitos = ejemploHabitos(hoy, { huecos: [...ejemploHuecos(hoy), { id: 'hu-fumar', nombre: 'Fumar', desde: '2026-12-01', caidas: [], tapa: null, lugar: 2, dejado: '' }] });
  return {
    finanzas: ejemploCompleto(hoy),
    alimentacion: ejemploComida(hoy, alimentos),
    mercado: ejemploMercado(hoy),
    habitos: { ...habitos, habitos: habitos.habitos.map((h) => (h.nombre.startsWith('Caminar') ? { ...h, solo: 'ejercicio' } : h)) },
    animo: ejemploAnimo(hoy, { deHoy: [] }),
    casa: ejemploCasa(hoy),
    almanaque: ejemploAlmanaque(hoy, { pesado: false }),
    estanteria: ejemploEstanteria(hoy),
    salud: ejemploSalud(hoy),
  };
}
