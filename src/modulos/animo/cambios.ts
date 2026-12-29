import { poner, quitar } from '../../base/listas';
import { enLimpio } from './delDiario';
import { conEscritos, enOrden } from './orden';
import type { Cosa, DatosAnimo, Marca, Punto } from './tipos';

/*
 * Todo lo que se puede cambiar en Ánimo. Devuelven otros datos y dejan intacto lo que no tocan: así se sabe qué
 * deshacer (deshacer.ts).
 */

const tres = (n: number) => Math.round(Math.min(1, Math.max(0, n)) * 1000) / 1000;
/** Con tres decimales la cometa queda en el mismo sitio, y los datos no se llenan de números. */
export const redondo = ({ viento, altura }: Punto): Punto => ({ viento: tres(viento), altura: tres(altura) });

/** Guarda una marca nueva, o como quedó una que ya estaba. */
export const marcar = (d: DatosAnimo, m: Marca): DatosAnimo => ({ ...d, marcas: enOrden(poner(d.marcas, { ...m, ...redondo(m), texto: m.texto.trim() })) });

export const quitarMarca = (d: DatosAnimo, id: string): DatosAnimo => ({ ...d, marcas: quitar(d.marcas, id) });

export const guardarCosa = (d: DatosAnimo, c: Cosa): DatosAnimo => ({ ...d, cosas: poner(d.cosas, { ...c, texto: c.texto.trim() }) });

/** Ya no sale en el paraguas. Lo que se escribió al marcar un día sigue en ese día. */
export const sacarDelParaguas = (d: DatosAnimo, id: string): DatosAnimo =>
  d.cosas.some((c) => c.id === id) ? { ...d, cosas: quitar(d.cosas, id) } : { ...d, marcas: d.marcas.map((m) => (m.id === id ? { ...m, fuera: true } : m)) };

export const correrCortina = (d: DatosAnimo, cortina: boolean): DatosAnimo => ({ ...d, cortina });

/** La hoja de ese día queda diciendo esto. Tal cual, con sus espacios: se guarda mientras se escribe. Sin nada, se quita. */
export function escribir(d: DatosAnimo, fecha: string, hoja: string): DatosAnimo {
  const texto = enLimpio(hoja);
  return { ...d, ...conEscritos(texto ? poner(d.escritos, { id: fecha, texto }) : quitar(d.escritos, fecha)) };
}
