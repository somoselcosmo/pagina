/*
 * Lo que se guarda en el celular para abrir sin internet: la base de la app y los módulos agregados.
 *
 * La base es un paquete y cada módulo es otro. Cada versión de un paquete se guarda aparte, se usa solo
 * si está completa y no se vuelve a tocar. Así, si algo sale mal al bajar una nueva, lo que ya servía
 * sigue sirviendo: ni a medias, ni mezclado con otra versión, ni trabado. Lo usan la app y src/sw.ts.
 */

export interface Archivo {
  url: string;
  /** SHA-256 del archivo: si no coincide, llegó dañado o es de otra versión */
  huella: string;
  /** De qué paquete es, con la marca de su contenido: si cambia un solo archivo, es otro paquete */
  paquete: string;
  /** Solo la página principal: la reconoce aunque el servidor le haya agregado algo suyo */
  marca?: string;
}

/** Dónde se guarda su paquete. Termina en la dirección de la app: en GitHub Pages hay otras en el mismo sitio. */
export const lugarDe = (a: Archivo, direccion: string) => `${a.paquete}-${direccion}`;
/**
 * Con qué dirección se pide y se guarda un archivo. Lleva la huella: así ni el navegador ni los
 * servidores del camino entregan una copia vieja que tengan guardada.
 */
export const claveDe = (a: Archivo, direccion: string) => `${new URL(a.url, direccion).href}?${a.huella}`;

/** No bajó. El mensaje le dice a la persona qué hacer. */
export class NoBajo extends Error {}
/** El servidor ya no tiene ese archivo: casi siempre, porque se publicó otra versión de la app. */
export class NoEsElMismo extends NoBajo {}
/** Bajó completo, pero el navegador no lo abrió. */
export class NoAbrio extends NoBajo {}

/** Cuánto silencio se aguanta. No es el tiempo total: con mala señal, un módulo pesado se demora. */
const SILENCIO_MS = 20_000;
const A_LA_VEZ = 4;

/** Pide un archivo y lo recibe completo. Se rinde solo si deja de llegar. */
async function traer(url: string) {
  const corte = new AbortController();
  let reloj = setTimeout(() => corte.abort(), SILENCIO_MS);
  try {
    const respuesta = await fetch(url, { cache: 'reload', signal: corte.signal });
    const partes: Uint8Array<ArrayBuffer>[] = [];
    const lector = respuesta.body?.getReader();
    for (let p = await lector?.read(); p && !p.done; p = await lector?.read()) {
      partes.push(p.value);
      clearTimeout(reloj);
      reloj = setTimeout(() => corte.abort(), SILENCIO_MS);
    }
    return { respuesta, cuerpo: await new Blob(partes).arrayBuffer() };
  } catch {
    throw new NoBajo('No se pudo bajar. Revisa el internet y vuelve a intentarlo.');
  } finally {
    clearTimeout(reloj);
  }
}

async function esElMismo({ huella, marca }: Archivo, cuerpo: ArrayBuffer) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', cuerpo));
  if ([...bytes].map((b) => b.toString(16).padStart(2, '0')).join('') === huella) return true;
  return !!marca && new TextDecoder().decode(cuerpo).includes(marca);
}

export const pausa = (ms: number) => new Promise<undefined>((seguir) => setTimeout(seguir, ms));

/*
 * Si el celular cierra la app a la fuerza justo mientras se guarda un archivo, ese lugar puede quedar
 * trabado: no contesta más, hasta que se reinicie el navegador. Se puede botar y empezar de nuevo.
 * Nunca se busca con `caches.match`: preguntarle así a un lugar trabado traba también a los demás.
 */
const CALLADO_MS = 3000;

/** Con el turno en la mano. Si otro lugar va y viene y este sigue callado, no es que el celular esté lento. */
async function estaTrabado(guardado: Cache, direccion: string) {
  const contesta = guardado.match(direccion).then(() => true);
  if (await Promise.race([contesta, pausa(CALLADO_MS)])) return false;
  const prueba = `prueba-${direccion}`;
  await caches.delete(prueba);
  const otro = await caches.open(prueba);
  await otro.put(direccion, new Response());
  await otro.match(direccion);
  await caches.delete(prueba);
  return !(await Promise.race([contesta, pausa(2000)]));
}

/** Lo que hay en un lugar. Nada, si está trabado. */
export async function loQueHay(lugar: string) {
  const guardado = await caches.open(lugar);
  const claves = (await Promise.race([guardado.keys(), pausa(CALLADO_MS)])) ?? [];
  return new Map(claves.map((k) => [k.url, guardado]));
}

/** Lo que ya está en otros paquetes. Casi todo lo pesado queda igual de una versión a otra: se copia, no se baja. */
async function loDeOtros(lugar: string, direccion: string) {
  const otros = (await caches.keys()).filter((x) => x !== lugar && x.endsWith(direccion));
  return new Map((await Promise.all(otros.map(loQueHay))).flatMap((x) => [...x]));
}

async function bajarUno(a: Archivo, clave: string) {
  const { respuesta, cuerpo } = await traer(clave);
  if (respuesta.status === 404) throw new NoEsElMismo('Se está publicando una versión nueva. Vuelve a intentarlo en unos minutos.');
  if (!respuesta.ok) throw new NoBajo('El sitio de la app no respondió bien. Vuelve a intentarlo en unos minutos.');
  if (!(await esElMismo(a, cuerpo))) throw new NoEsElMismo('No llegó bien y no se guardó. Vuelve a intentarlo.');
  // Ya está descomprimido: lo que decía cómo venía por el camino no se guarda.
  const headers = new Headers(respuesta.headers);
  for (const h of ['Content-Encoding', 'Content-Length']) headers.delete(h);
  return new Response(cuerpo, { headers });
}

async function completarPaquete(archivos: readonly Archivo[], direccion: string, aFondo: boolean) {
  const lugar = lugarDe(archivos[0], direccion);
  let guardado = await caches.open(lugar);
  if (await estaTrabado(guardado, direccion)) {
    await caches.delete(lugar);
    guardado = await caches.open(lugar);
  }
  const hay = new Set((await guardado.keys()).map((k) => k.url));
  const cola = archivos.filter((a) => aFondo || !hay.has(claveDe(a, direccion)));
  if (!cola.length) return;
  const otros = await loDeOtros(lugar, direccion);
  /** Una copia que ya esté en el celular, si está sana. */
  const copia = async (a: Archivo, clave: string, donde?: Cache) => {
    const r = await donde?.match(clave);
    const cuerpo = await r?.arrayBuffer();
    return r && cuerpo && (await esElMismo(a, cuerpo)) ? new Response(cuerpo, { headers: r.headers }) : null;
  };
  let fallo: unknown;
  const siguiente = async () => {
    for (let a = cola.shift(); a; a = cola.shift()) {
      const clave = claveDe(a, direccion);
      try {
        if (await copia(a, clave, guardado)) continue;
        await guardado.put(clave, (await copia(a, clave, otros.get(clave))) ?? (await bajarUno(a, clave)));
      } catch (e) {
        fallo ??= e;
        cola.length = 0;
      }
    }
  };
  await Promise.all(Array.from({ length: A_LA_VEZ }, siguiente));
  if (fallo) throw fallo;
}

/**
 * Baja lo que falte y revisa que llegue completo. Lo que ya está no se baja otra vez: si se corta,
 * el siguiente intento sigue donde iba. Con `aFondo` revisa también lo que ya estaba guardado.
 */
export async function completar(archivos: readonly Archivo[], direccion: string, aFondo = false): Promise<void> {
  for (const paquete of new Set(archivos.map((a) => a.paquete))) {
    const suyos = archivos.filter((a) => a.paquete === paquete);
    await conTurno(lugarDe(suyos[0], direccion), () => completarPaquete(suyos, direccion, aFondo));
  }
}

/** Hay navegadores que no dejan guardar archivos: algunas ventanas privadas, o una página dentro de otra. */
export async function sePuedeGuardar([a]: readonly Archivo[], direccion: string) {
  let lugar: Cache | undefined;
  try {
    lugar = await Promise.race([caches.open(lugarDe(a, direccion)), pausa(CALLADO_MS)]);
  } catch {
    return false;
  }
  if (!lugar) throw new Error('Lo guardado no contesta'); // no es que no deje: hay que decir que no quedó guardado
  return true;
}

/** Una cosa a la vez: que dos no guarden en el mismo lugar, ni se limpie mientras se agrega un módulo. */
export const conTurno = <T>(que: string, hacer: () => Promise<T>): Promise<T> => (navigator.locks ? navigator.locks.request(`modulos-${que}`, hacer) : hacer());
