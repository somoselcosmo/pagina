import { sumarDias } from './fechas';
import type { Tomas } from './tipos';

/** Ideas para agregar con un toque. Los batidos de proteína no van aquí: tienen calorías y se anotan como comida. */
export const SUGERENCIAS: { nombre: string; cantidad: string }[] = [
  { nombre: 'Creatina', cantidad: '5 g' },
  { nombre: 'Multivitamínico', cantidad: '1 tableta' },
  { nombre: 'Omega 3', cantidad: '1 cápsula' },
  { nombre: 'Vitamina D', cantidad: '1 cápsula' },
  { nombre: 'Magnesio', cantidad: '1 cápsula' },
  { nombre: 'Colágeno', cantidad: '10 g' },
];

/** ¿Se tomó ese suplemento ese día? */
export const tomado = (tomas: Tomas, dia: string, id: string) => tomas[dia]?.includes(id) ?? false;

/** Marca o quita un suplemento en un día. Un día sin nada marcado no se guarda. */
export function alternarToma(tomas: Tomas, dia: string, id: string): Tomas {
  const delDia = tomas[dia] ?? [];
  const nuevo = delDia.includes(id) ? delDia.filter((x) => x !== id) : [...delDia, id];
  const resultado = { ...tomas };
  if (nuevo.length > 0) resultado[dia] = nuevo;
  else delete resultado[dia];
  return resultado;
}

/** Días seguidos que se ha tomado, contando hasta hoy (o hasta ayer, si hoy todavía no se ha marcado). */
export function racha(tomas: Tomas, id: string, hoy: string): number {
  let dia = tomado(tomas, hoy, id) ? hoy : sumarDias(hoy, -1);
  let dias = 0;
  while (tomado(tomas, dia, id)) {
    dias++;
    dia = sumarDias(dia, -1);
  }
  return dias;
}
