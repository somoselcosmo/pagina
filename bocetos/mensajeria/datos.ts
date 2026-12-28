/* Los datos inventados del boceto. Nadie de aquí existe. */
import { ejemploAlmanaque, ejemploAnimo, ejemploCasa, ejemploComida, ejemploCompleto, ejemploEstanteria, ejemploHabitos, ejemploHuecos, ejemploMercado, ejemploSalud } from '../../pruebas/ejemplo.mjs';
import { ALIMENTOS } from '../../src/modulos/alimentacion/avocado/datos/alimentos';

/** El de caminar se marca solo con lo que se anota en Salud. */
const conSalud = (d: ReturnType<typeof ejemploHabitos>) => ({ ...d, habitos: d.habitos.map((h: { nombre: string }) => (h.nombre.startsWith('Caminar') ? { ...h, solo: 'ejercicio' } : h)) });

/** Lo que guarda cada módulo, listo para usarse. */
export const losDatos = (hoy: string): Record<string, unknown> => ({
  finanzas: ejemploCompleto(hoy),
  alimentacion: ejemploComida(hoy, ALIMENTOS),
  mercado: ejemploMercado(hoy),
  habitos: conSalud(ejemploHabitos(hoy, { huecos: ejemploHuecos(hoy) })),
  animo: ejemploAnimo(hoy, { deHoy: [] }),
  casa: ejemploCasa(hoy),
  almanaque: ejemploAlmanaque(hoy, { pesado: false }),
  estanteria: ejemploEstanteria(hoy),
  salud: ejemploSalud(hoy),
});
