import { lista, objeto, texto } from './crudo';
import { horaDe, isoDe, sumarDias } from './fechas';
import { enLista } from './formato';

/*
 * El aviso de una vez al día, con la app cerrada. No hay un servidor que lo mande: la app deja escrito qué hay por hacer
 * cada día, y el celular la despierta por un momento cuando él quiere. Ahí, sin pantalla y sin internet, la parte que
 * trabaja sola (src/sw.ts) mira si hay algo que decir. Por eso no tiene hora exacta.
 */

/** Dónde se guarda. No va en la copia de seguridad: es de este celular. */
export const CAJON_AVISO = 'aviso';
/** Con este nombre despierta el celular a la app, y un aviso reemplaza al anterior. */
export const ETIQUETA = 'aviso-del-dia';

export interface PorHacer {
  /** 'Odontólogo a las 3:00 p. m.' */
  dice: string;
  /** '' si es a cualquier hora */
  hora: string;
}
export interface AvisoDelDia {
  prendido: boolean;
  /** Lo que hay por hacer cada día que trae algo */
  dias: Record<string, PorHacer[]>;
  /** El último aviso: qué día salió y de qué día hablaba */
  ultimo: { salio: string; dia: string };
  /** Las últimas veces que el celular despertó a la app: así se sabe si de verdad lo hace */
  desperto: string[];
}

export function leerAviso(crudo: unknown): AvisoDelDia {
  const a = objeto(crudo);
  const ultimo = objeto(a.ultimo);
  return {
    prendido: a.prendido === true,
    dias: Object.fromEntries(Object.entries(objeto(a.dias)).map(([f, l]) => [f, lista(l).map(objeto).map((x) => ({ dice: texto(x.dice), hora: texto(x.hora) }))])),
    ultimo: { salio: texto(ultimo.salio), dia: texto(ultimo.dia) },
    desperto: lista(a.desperto).map(texto),
  };
}

export interface Dicho {
  titulo: string;
  texto: string;
  /** De qué día habla */
  dia: string;
}
/** Las que se nombran. Las demás solo se cuentan. */
const SE_NOMBRAN = 3;

/** Cómo se dice lo de un día: primero lo primero, y debajo lo demás. `cuando` es 'Hoy' o 'Mañana'. */
export function enPalabras(l: readonly PorHacer[], dia: string, cuando: string): Dicho {
  const [primera, ...otras] = l.map((x) => x.dice);
  const van = otras.length - (SE_NOMBRAN - 1);
  const debajo = van > 0 ? [...otras.slice(0, -van), van === 1 ? 'una cosa más' : `${van} cosas más`] : otras;
  return { titulo: `${cuando}: ${primera}`, texto: debajo.length ? `También ${enLista(debajo)}` : '', dia };
}

/** De lo de hoy, lo que todavía no ha pasado. Lo que no tiene hora se puede dejar por fuera. */
export const porDelante = (l: readonly PorHacer[] = [], ahora: Date, sinHora = true) => l.filter((x) => (x.hora ? x.hora > horaDe(ahora) : sinHora));

/** De nueve de la noche a siete de la mañana no se avisa. Desde las seis de la tarde ya se habla de mañana. */
const [ABRE, TARDE, CIERRA] = [7, 18, 21];

/** Lo que hay que decir si el celular despierta a la app en este momento. undefined: nada. */
export function loQueSeAvisa(a: AvisoDelDia, ahora: Date): Dicho | undefined {
  const [hoy, h] = [isoDe(ahora), ahora.getHours()];
  if (!a.prendido || h < ABRE || h >= CIERRA || a.ultimo.salio === hoy) return undefined;
  // Por la tarde, de hoy solo se dice lo que tiene hora.
  const deHoy = porDelante(a.dias[hoy], ahora, h < TARDE);
  if (deHoy.length && a.ultimo.dia < hoy) return enPalabras(deHoy, hoy, 'Hoy');
  const manana = sumarDias(hoy, 1);
  const deManana = h < TARDE ? [] : (a.dias[manana] ?? []);
  return deManana.length ? enPalabras(deManana, manana, 'Mañana') : undefined;
}

/** Las despertadas que se recuerdan. */
const SE_RECUERDAN = 10;
/** Cómo queda después de que el celular despertó a la app, haya dicho algo o no. */
export const alDespertar = (a: AvisoDelDia, ahora: Date, dicho: Dicho | undefined): AvisoDelDia => ({
  ...a,
  ultimo: dicho ? { salio: isoDe(ahora), dia: dicho.dia } : a.ultimo,
  desperto: [...a.desperto, ahora.toISOString()].slice(-SE_RECUERDAN),
});

/** Cómo se muestra. */
export const paraMostrar = ({ texto: body }: Dicho, ver: string): NotificationOptions => ({ body, tag: ETIQUETA, icon: './iconos/icono-192.png', lang: 'es-CO', data: { ver } });
