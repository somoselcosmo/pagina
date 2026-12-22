/*
 * Datos INVENTADOS para probar la app: seis meses de gastos e ingresos, límites, metas y
 * deudas. Tienen la misma forma que guarda Mis Finanzas. Siempre salen iguales para una
 * misma fecha.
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
