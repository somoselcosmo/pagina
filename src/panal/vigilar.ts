import { ajustes } from '../base/ajustes';
import { hoyISO } from '../base/fechas';
import { MODULOS, type IdModulo } from '../modulos/catalogo';
import type { IdCelda } from './celdas';
import { alDia, usado, type DeDonde } from './cuentas';
import { panal } from './guardado';

/** Lo que dura el botón «Deshacer», y un poco más: algo que se deshizo no llena una celda. */
const ESPERA_MS = 7000;
/** Al abrir la app, primero se muestra. */
const AL_ABRIR_MS = 1200;

const deDonde = (): DeDonde => {
  const hora = new Date().getHours();
  return {
    datos: Object.fromEntries(MODULOS.map((m) => [m.id, m.cajon.valor()])) as DeDonde['datos'],
    ajustes: ajustes.valor(),
    hoy: hoyISO(),
    madrugada: hora >= 2 && hora < 4 && document.visibilityState === 'visible',
  };
};

/** Pone el panal al día y devuelve las celdas que se acaban de llenar. Si no cambia nada, no guarda nada. */
export async function revisarPanal(): Promise<IdCelda[]> {
  const de = deDonde();
  if (alDia(panal.valor(), de) === panal.valor()) return [];
  let recien: IdCelda[] = [];
  await panal.cambiar((p) => {
    const queda = alDia(p, de);
    recien = queda.nuevas.filter((id) => !p.llenas[id]);
    return queda;
  });
  return recien;
}

let mirarPronto = () => {};

/** Mientras la app está abierta, está pendiente de lo que cambie. Si algo falla, la app sigue: se mira otra vez después. */
export function vigilarPanal(alLlenar: (cuales: IdCelda[]) => void): () => void {
  let espera = 0;
  /** La de al abrir va aparte: lo que cambie en ese momento no la demora. */
  let alAbrir = 0;
  const mirar = () =>
    revisarPanal()
      .then((l) => l.length && alLlenar(l))
      .catch((e) => console.warn('Mi panal no se pudo poner al día:', e));
  const en = (ms: number) => {
    clearTimeout(espera);
    espera = window.setTimeout(mirar, ms);
  };
  const alEntrar = () => {
    clearTimeout(alAbrir);
    alAbrir = window.setTimeout(mirar, AL_ABRIR_MS);
  };
  const alVolver = () => document.visibilityState === 'visible' && alEntrar();
  mirarPronto = () => en(ESPERA_MS);
  const soltar = [ajustes, ...MODULOS.map((m) => m.cajon)].map((c) => c.suscribir(() => en(ESPERA_MS)));
  document.addEventListener('visibilitychange', alVolver);
  alEntrar();
  return () => {
    clearTimeout(espera);
    clearTimeout(alAbrir);
    mirarPronto = () => {};
    document.removeEventListener('visibilitychange', alVolver);
    for (const f of soltar) f();
  };
}

/** Se abrió un módulo: ese día cuenta. */
export function usarModulo(id: IdModulo) {
  const hoy = hoyISO();
  if (usado(panal.valor(), id, hoy) === panal.valor()) return;
  panal
    .cambiar((p) => usado(p, id, hoy))
    .then(() => mirarPronto())
    .catch((e) => console.warn('Mi panal no se pudo poner al día:', e));
}

/** Ya se vieron las nuevas. */
export const yaSeVieron = () => (panal.valor().nuevas.length ? panal.cambiar((p) => ({ ...p, nuevas: [] })) : Promise.resolve());
