/* Cada encargo sale de la moneda con una abeja, y llega a la celda de su módulo. */
import { sinMovimiento } from '../base/movimiento';
import type { IdModulo } from '../modulos/catalogo';
import { vibrar } from '../piezas/avisos';
import { VOLANDO } from './abeja';

const LADO = 52;
/** Entre una abeja y la siguiente. */
const CADA_MS = 170;
/** Más de estas en el aire sería un enjambre: las demás cosas llegan con la última. */
const TOPE = 7;
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Por dónde va: una curva que sube, se mece un poco y baja a la celda. */
function camino(a: DOMRect, b: DOMRect, cual: number) {
  const [x0, y0] = [a.left + a.width / 2, a.top + a.height / 2];
  const [x1, y1] = [b.left + b.width / 2, b.top + b.height * 0.36];
  const lado = cual % 2 ? 1 : -1;
  const [dx, dy] = [x1 - x0, y1 - y0];
  const largo = Math.hypot(dx, dy);
  const c1 = [x0 + dx * 0.1 + lado * 46, y0 + dy * 0.35 - 30];
  const c2 = [x1 + lado * 58, Math.min(y0, y1) - 34 - (cual % 3) * 12];
  const punto = (t: number) => {
    const [p, q] = [1 - t, Math.sin(t * Math.PI) * 6 * Math.sin(t * 13 + cual)];
    const en = (i: 0 | 1, de: number, a2: number) => p ** 3 * de + 3 * p * p * t * c1[i] + 3 * p * t * t * c2[i] + t ** 3 * a2;
    return [en(0, x0, x1) + (-dy / largo) * q, en(1, y0, y1) + (dx / largo) * q] as const;
  };
  const mira = dx < 0 ? -1 : 1;
  const pasos = 40;
  const cuadros = Array.from({ length: pasos + 1 }, (_, i) => {
    const t = i / pasos;
    const [x, y] = punto(t);
    const [ax, ay] = punto(Math.min(1, t + 0.02));
    const [bx, by] = punto(Math.max(0, t - 0.02));
    const giro = Math.max(-26, Math.min(26, (Math.atan2(ay - by, Math.abs(ax - bx) + 6) * 180) / Math.PI));
    const crece = t < 0.16 ? 0.45 + (t / 0.16) * 0.6 : t > 0.8 ? 1.05 - (t - 0.8) * 1.1 : 1.05;
    return { transform: `translate(${(x - LADO / 2).toFixed(1)}px, ${(y - LADO / 2).toFixed(1)}px) scale(${(crece * mira).toFixed(3)}, ${crece.toFixed(3)}) rotate(${giro.toFixed(1)}deg)`, opacity: t < 0.05 ? t * 20 : 1 };
  });
  return { cuadros, tarda: 720 + largo * 0.75 };
}

function poner(clase: string, dentro: string) {
  const e = document.createElement('div');
  e.className = clase;
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = dentro;
  document.body.append(e);
  return e;
}

/** Llegó: la celda late, y se asoma lo que quedó. */
function llegar(celda: HTMLElement, id: IdModulo, corto: string) {
  celda.animate({ scale: [1, 1.09, 0.98, 1] }, { duration: 420, easing: 'cubic-bezier(0.3, 0, 0.3, 1)' });
  document.querySelector(`.mj-llego.modulo-${id}`)?.remove();
  const r = celda.getBoundingClientRect();
  const e = poner(`mj-llego modulo-${id}`, '');
  e.textContent = corto;
  // Que no se salga por los lados en un celular angosto.
  const ancho = e.offsetWidth;
  e.style.left = `${Math.max(6, Math.min(innerWidth - ancho - 6, r.left + r.width / 2 - ancho / 2))}px`;
  e.style.top = `${r.top - 6}px`;
  e.animate([{ transform: 'translateY(16px) scale(0.7)', opacity: 0 }, { transform: 'translateY(-4px) scale(1.04)', opacity: 1, offset: 0.13 }, { transform: 'none', opacity: 1, offset: 0.2 }, { transform: 'none', opacity: 1, offset: 0.85 }, { transform: 'translateY(-8px)', opacity: 0 }], { duration: 1900, easing: 'ease-out' }).onfinish = () => e.remove();
}

/** Que las celdas a donde van se vean. */
async function aLaVista(panal: HTMLElement) {
  const caja = panal.closest<HTMLElement>('.contenido')!;
  const [p, v] = [panal.getBoundingClientRect(), caja.getBoundingClientRect()];
  const falta = p.top < v.top + 12 ? p.top - v.top - 12 : p.bottom > v.bottom - 12 ? Math.min(p.top - v.top - 12, p.bottom - v.bottom + 12) : 0;
  if (Math.abs(falta) < 4) return;
  caja.scrollBy({ top: falta, behavior: 'smooth' });
  await espera(380);
}

/** Un módulo que se acaba de descargar: su celda se despega del panal antes de que llegue la abeja. */
async function crecer(ids: readonly IdModulo[], panal: HTMLElement) {
  if (!ids.length) return;
  for (const id of ids) {
    let celda: HTMLElement | null = null;
    for (let k = 0; k < 20 && !(celda = panal.querySelector<HTMLElement>(`.celda.modulo-${id}:not(.celda-nueva)`)); k++) await espera(30);
    celda?.animate([{ scale: 0.86 }, { scale: 1.08, offset: 0.6 }, { scale: 1 }], { duration: 520, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
  }
  await espera(420);
}

export interface Llega {
  a: IdModulo;
  /** Lo que se asoma en la celda */
  corto: string;
}
/** De la moneda a cada celda. Es solo para verlo: todo está anotado desde antes, y si se sale de Inicio las abejas se van. */
export async function volar(van: readonly Llega[], nuevos: readonly IdModulo[], desde: DOMRect) {
  const panal = document.querySelector<HTMLElement>('.panal-celdas');
  if (!panal || sinMovimiento()) return;
  await crecer(nuevos, panal);
  await aLaVista(panal);
  const vigila = setInterval(() => {
    if (!panal.isConnected) for (const e of document.querySelectorAll('.mj-abeja, .mj-llego')) e.remove();
  }, 120);
  await Promise.all(
    van.map(async ({ a, corto }, i) => {
      await espera(Math.min(i, TOPE - 1) * CADA_MS);
      const celda = panal.querySelector<HTMLElement>(`.celda.modulo-${a}`);
      if (!celda?.isConnected) return;
      if (i < TOPE) {
        const abeja = poner(`mj-abeja modulo-${a}`, VOLANDO);
        const { cuadros, tarda } = camino(desde, celda.getBoundingClientRect(), i);
        // Si se pasa a otra app a medio vuelo, el celular para la animación.
        await Promise.race([abeja.animate(cuadros, { duration: tarda, easing: 'cubic-bezier(0.42, 0.05, 0.45, 1)', fill: 'forwards' }).finished, espera(tarda + 400)]);
        abeja.animate({ opacity: [1, 0], scale: [1, 0.6] }, { duration: 170, fill: 'forwards' }).onfinish = () => abeja.remove();
      }
      if (!celda.isConnected) return;
      vibrar();
      llegar(celda, a, corto);
    }),
  );
  await espera(250);
  clearInterval(vigila);
}
