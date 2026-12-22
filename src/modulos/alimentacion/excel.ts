import { tablaExcel } from '../../base/tablas';
import { listaPesos } from './cuentas';
import { cantidadDe } from './porciones';
import { COMIDAS, nombreComida, type PorDia, type Registro } from './tipos';

const unDecimal = (n: number) => Math.round(n * 10) / 10;
const puesto = new Map(COMIDAS.map((c, i) => [c.id, i]));

/** El diario del día más viejo al más nuevo, y cada día en el orden de las comidas. */
export const csvDiario = (l: readonly Registro[]): string =>
  tablaExcel([
    ['Fecha', 'Comida', 'Alimento', 'Cantidad', 'Gramos', 'Calorías', 'Proteínas (g)', 'Carbohidratos (g)', 'Grasas (g)'],
    ...l
      .toSorted((a, b) => (a.fecha === b.fecha ? puesto.get(a.comida)! - puesto.get(b.comida)! : a.fecha < b.fecha ? -1 : 1))
      .map((r) => [
        r.fecha, nombreComida(r.comida), r.nombre, cantidadDe(r.porcion, r.cantidad, r.gramos), unDecimal(r.gramos), Math.round(r.kcal), unDecimal(r.proteinas),
        unDecimal(r.carbohidratos), unDecimal(r.grasas),
      ]),
  ]);

export const csvPesos = (pesos: PorDia<number>): string => tablaExcel([['Fecha', 'Peso (kg)'], ...listaPesos(pesos).map((p) => [p.fecha, p.kg])]);
