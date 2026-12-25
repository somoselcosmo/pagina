import { ajustes } from '../../base/ajustes';
import { CAJON_AVISO, enPalabras, ETIQUETA, leerAviso, paraMostrar, porDelante, type AvisoDelDia, type PorHacer } from '../../base/avisoDelDia';
import { crearCajon } from '../../base/cajon';
import { hoyISO, mayuscula, sumarDias } from '../../base/fechas';
import { cadaMinuto } from '../../base/useHoy';
import { verCartelera, vigilarCartelera } from '../cartelera';
import { deLaHoja, laDeEncima, NADIE, sinTachar, type DeOtros } from './cuentas';
import { almanaque } from './datos';
import { aLaHora, elDia } from './textos';
import type { Cosa, DatosAlmanaque } from './tipos';

/*
 * El aviso de una vez al día (src/base/avisoDelDia.ts). Aquí se deja escrito qué hay por hacer cada día, y se pone al día
 * cada vez que cambia algo. El aviso se puede leer con el celular bloqueado: no lleva plata ni nada de Ánimo.
 */

export const aviso = crearCajon(CAJON_AVISO, leerAviso);

/** Para cuántos días queda escrito. Si no se abre la app en todo ese tiempo, deja de avisar. */
const DIAS = 45;

/**
 * Lo que hay por hacer cada día. Lo que no se tachó va pasando de hoja y acompaña a lo demás, pero solo da para un aviso
 * el día que le tocaba y el siguiente: después ya se sabe. Lo que no tiene día, como hacer mercado, también acompaña.
 */
export function porHacer(d: DatosAlmanaque, o: DeOtros, hoy: string): AvisoDelDia['dias'] {
  const dias: Record<string, PorHacer[]> = {};
  for (let i = 0; i < DIAS; i++) {
    const f = sumarDias(hoy, i);
    // La hoja de hoy, si ya se arrancó, ya no tiene nada que decir.
    if (f < laDeEncima(d, hoy)) continue;
    const l = sinTachar(deLaHoja(d, o, f, f));
    if (!l.some((c) => !c.sinDia && (!c.viene || c.viene === sumarDias(f, -1)))) continue;
    const orden = (c: Cosa) => (c.sinDia ? 2 : c.viene ? 1 : 0);
    dias[f] = l.toSorted((a, b) => orden(a) - orden(b)).map((c) => ({ dice: c.que + (c.hora && ` ${aLaHora(c.hora)}`), hora: c.hora }));
  }
  return dias;
}

const deAhora = () => {
  if (!ajustes.valor().modulos.includes('almanaque')) return {};
  return porHacer(almanaque.valor(), { ...NADIE, pagos: verCartelera('pagos'), tareas: verCartelera('tareas') }, hoyISO());
};

let porEscribir = false;
/** Lo deja escrito otra vez, si cambió. Aunque cambien varias cosas de una vez, se mira una sola. */
function ponerAlDia() {
  if (porEscribir || !aviso.valor().prendido) return;
  porEscribir = true;
  queueMicrotask(() => {
    porEscribir = false;
    const dias = deAhora();
    if (JSON.stringify(dias) !== JSON.stringify(aviso.valor().dias)) aviso.cambiar((a) => ({ ...a, dias })).catch(console.error);
  });
}

/** Desde que se abre la app, aunque no se entre al almanaque. */
export async function vigilarAviso() {
  await aviso.cargar();
  almanaque.suscribir(ponerAlDia);
  ajustes.suscribir(ponerAlDia);
  vigilarCartelera('pagos', ponerAlDia);
  vigilarCartelera('tareas', ponerAlDia);
  cadaMinuto(ponerAlDia);
  ponerAlDia();
  // El celular se olvida de la app si pasa mucho tiempo: se le recuerda.
  if (aviso.valor().prendido) await pedirQueDespierte().catch(() => {});
}

// ---------- Lo que deja el celular ----------

/** Todavía no está en los tipos del navegador. */
interface ConDespertador extends ServiceWorkerRegistration {
  periodicSync?: { register(etiqueta: string, x: { minInterval: number }): Promise<void>; unregister(etiqueta: string): Promise<void> };
}
const registro = () => navigator.serviceWorker?.getRegistration() as Promise<ConDespertador | undefined>;

/** Lo menos que se le pide esperar entre una vez y otra. El celular casi siempre espera más. */
const CADA_MS = 6 * 60 * 60 * 1000;

async function pedirQueDespierte() {
  const r = await registro();
  if (!r?.periodicSync) throw new Error('El navegador no despierta la app');
  await r.periodicSync.register(ETIQUETA, { minInterval: CADA_MS });
}

/** Qué falta para que llegue. 'nada': puede llegar. */
export type Falta = 'nada' | 'navegador' | 'permiso' | 'instalar';

/** Lo prende: pide el permiso de mostrar avisos y el de despertar la app. Devuelve qué faltó. */
export async function prender(): Promise<Falta> {
  if (!('Notification' in window) || !(await registro())?.periodicSync) return 'navegador';
  if ((await Notification.requestPermission()) !== 'granted') return 'permiso';
  try {
    await pedirQueDespierte();
  } catch {
    // Solo la despierta si está instalada.
    return 'instalar';
  }
  await aviso.cambiar((a) => ({ ...a, prendido: true, dias: deAhora() }));
  return 'nada';
}
export async function apagar() {
  await aviso.cambiar((a) => ({ ...a, prendido: false, dias: {} }));
  await (await registro())?.periodicSync?.unregister(ETIQUETA).catch(() => {});
}

/** Muestra uno ya mismo, con lo primero que haya por hacer. */
export async function probar() {
  const [hoy, dias] = [hoyISO(), deAhora()];
  dias[hoy] = porDelante(dias[hoy], new Date());
  const [dia, l] = Object.entries(dias).filter(([, l]) => l.length).sort(([a], [b]) => (a < b ? -1 : 1))[0] ?? [hoy, [{ dice: 'así se ve el aviso', hora: '' }]];
  const dicho = enPalabras(l, dia, mayuscula(elDia(dia, hoy)));
  await (await registro())?.showNotification(dicho.titulo, paraMostrar(dicho, 'almanaque'));
}
