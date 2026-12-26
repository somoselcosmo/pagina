import { useSyncExternalStore } from 'react';
import { lista, numero, objeto, texto } from '../../../base/crudo';
import { esFecha } from '../../../base/fechas';
import type { Donde } from './olla';

/*
 * Lo que se está cocinando en este momento, con su reloj. Es de este celular y de este rato: no va en los datos ni en la
 * copia. Se guarda para que, si la app se cierra, se pueda seguir en el mismo paso.
 */

export interface Coccion extends Donde {
  receta: string;
  personas: number;
  /** El día del menú del que salió, o '' */
  dia: string;
  /** Cuándo se cumple el tiempo. 0: el reloj no está andando */
  termina: number;
  /** Lo que queda en el reloj parado, en milisegundos. null: no se ha puesto a andar en este paso */
  quedan: number | null;
  /** El `termina` que ya se avisó, para decirlo una sola vez */
  avisado: number;
  /** La última vez que se tocó */
  tocado: number;
}

const CLAVE = 'alimentacion.cocinando';
/** Pasado este tiempo ya nadie está cocinando eso. */
const SE_OLVIDA_MS = 12 * 3_600_000;

export function leerCoccion(crudo: string | null, ahora: number): Coccion | null {
  let x: ReturnType<typeof objeto>;
  try {
    x = objeto(JSON.parse(crudo ?? 'null'));
  } catch {
    return null;
  }
  const tocado = numero(x.tocado);
  if (!texto(x.receta) || !(ahora - tocado < SE_OLVIDA_MS)) return null;
  return {
    receta: texto(x.receta),
    personas: Math.max(1, numero(x.personas)),
    dia: esFecha(x.dia) ? x.dia : '',
    paso: Math.max(0, Math.floor(numero(x.paso))),
    echado: lista(x.echado).map(texto),
    termina: numero(x.termina),
    quedan: x.quedan === null || x.quedan === undefined ? null : numero(x.quedan),
    avisado: numero(x.avisado),
    tocado,
  };
}

let actual: Coccion | null | undefined;
const oyentes = new Set<() => void>();
export const laCoccion = (): Coccion | null => (actual === undefined ? (actual = leerCoccion(window.localStorage.getItem(CLAVE), Date.now())) : actual);

export function ponerCoccion(c: Coccion | null) {
  actual = c && { ...c, tocado: Date.now() };
  if (actual) window.localStorage.setItem(CLAVE, JSON.stringify(actual));
  else window.localStorage.removeItem(CLAVE);
  programar();
  for (const avisar of oyentes) avisar();
}
export const cambiarCoccion = (cambio: Partial<Coccion>) => laCoccion() && ponerCoccion({ ...laCoccion()!, ...cambio });

export const useCoccion = () =>
  useSyncExternalStore((alCambiar) => {
    oyentes.add(alCambiar);
    return () => oyentes.delete(alCambiar);
  }, laCoccion);

/** Lo que le queda al reloj de un paso que dura `minutos`, en milisegundos. */
export function loQueQueda(c: Coccion, minutos: number, ahora = Date.now()): number {
  if (c.termina) return Math.max(0, c.termina - ahora);
  return c.quedan ?? minutos * 60_000;
}

// ---------- El timbre ----------

/** Se llama cuando se cumple el tiempo, en la pantalla de Alimentación que esté abierta. */
const alCumplirse = new Set<() => void>();
export function escucharTimbre(avisar: () => void) {
  alCumplirse.add(avisar);
  const termina = laCoccion()?.termina;
  // Sonó mientras se estaba en otra parte de la app: se dice al volver.
  if (termina && termina === puesta && termina <= Date.now()) decir();
  // Si la app se había cerrado con el reloj andando, sigue contando. Y si ya se cumplió, se dice.
  else programar();
  return () => void alCumplirse.delete(avisar);
}

let alarma = 0;
let puesta = 0;
/** El timbre suena aunque la persona esté en otra parte de la app. */
function programar() {
  const termina = actual?.termina ?? 0;
  if (termina === puesta) return;
  clearTimeout(alarma);
  puesta = termina;
  if (termina && termina !== actual!.avisado) alarma = window.setTimeout(cumplir, Math.max(0, termina - Date.now()));
}
function cumplir() {
  sonar();
  decir();
}
function decir() {
  if (!alCumplirse.size || actual?.avisado === puesta) return;
  for (const avisar of alCumplirse) avisar();
  cambiarCoccion({ avisado: puesta });
}

let audio: AudioContext | null = null;
/** El celular solo deja sonar a una página después de un toque: se llama al poner a andar el reloj. */
export function alistarTimbre() {
  try {
    audio ??= new AudioContext();
    void audio.resume();
  } catch {
    /* sin sonido */
  }
}

/** Tres campanadas dobles y una vibración. */
function sonar() {
  try {
    navigator.vibrate?.([300, 150, 300, 150, 300]);
    if (!audio) return;
    for (const [i, tono] of [1046, 1318, 1046, 1318, 1046, 1318].entries()) {
      const cuando = audio.currentTime + 0.05 + Math.floor(i / 2) * 0.9 + (i % 2) * 0.18;
      const [voz, fuerza] = [audio.createOscillator(), audio.createGain()];
      voz.frequency.value = tono;
      fuerza.gain.setValueAtTime(0.0001, cuando);
      fuerza.gain.exponentialRampToValueAtTime(0.5, cuando + 0.015);
      fuerza.gain.exponentialRampToValueAtTime(0.0001, cuando + 0.7);
      voz.connect(fuerza).connect(audio.destination);
      voz.start(cuando);
      voz.stop(cuando + 0.75);
    }
  } catch {
    /* sin sonido */
  }
}
