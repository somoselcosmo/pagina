/* Datos inventados. No son de nadie. */
import { sumarDias } from '../../src/base/fechas';
import type { DatosAnimo, Marca } from '../../src/modulos/animo/tipos';
import type { Noche } from './cuentas';

export const HOY = '2026-10-22';
export const META = 420;

/** Siempre salen los mismos. */
function dado(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
const entre = (x: number) => Math.min(1, Math.max(0, x));

/** `cuanto`: qué tanto se le nota el sueño al cielo, de 0 a 1. */
export function inventar(dias: number, cuanto: number, semilla: number): { noches: Noche[]; datos: DatosAnimo } {
  const d = dado(semilla);
  const noches: Noche[] = [];
  const marcas: Marca[] = [];
  for (let i = dias - 1; i >= 0; i--) {
    const fecha = sumarDias(HOY, -i);
    const min = Math.round((405 + (d() + d() + d() - 1.5) * 150) / 5) * 5;
    const suerte = d();
    const altura = entre(cuanto * (0.72 + (min - 405) / 260) + (1 - cuanto) * (0.2 + suerte * 0.95) + (d() - 0.5) * 0.4);
    const viento = entre(d() * 0.9 + (altura < 0.5 ? 0.1 : 0));
    if (d() < 0.9) noches.push({ fecha, min });
    if (d() < 0.92) marcas.push({ id: fecha, fecha, hora: '18:20', que: [], texto: '', viento, altura });
  }
  return { noches, datos: { version: 1, marcas, cosas: [], escritos: [], cortina: false } };
}
