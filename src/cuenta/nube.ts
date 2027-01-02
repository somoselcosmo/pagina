/* La copia en Supabase: subirla sola, traerla en otro celular y borrarla. Lo que llega allá ya va cifrado (cifrar.ts). */
import { useSyncExternalStore } from 'react';
import { ajustes } from '../base/ajustes';
import { ArchivoNoSirve, armarCopia, datosDeAqui, leerArchivo, type ArchivoCopia, type Leido } from '../base/copia';
import { conPermisoDe, esSensible } from '../base/permiso';
import { cosecha, sinLoDelModulo as cosechaSin } from '../cosecha/guardado';
import { mensajeria, sinLoDe } from '../mensajeria/guardado';
import { MODULOS } from '../modulos/catalogo';
import { panal, sinLoDelModulo as panalSin } from '../panal/guardado';
import { cifrar, descifrar } from './cifrar';
import { cuenta, type Cuenta } from './guardado';
import { cerrarSesion, conSesion, HAY_CUENTA, HayQueEntrar, haySesion, SinConexion } from './sesion';

/** 'otro': la está guardando otro celular. 'entrar': se cerró la sesión. */
export type Estado = 'aldia' | 'subiendo' | 'sinred' | 'otro' | 'entrar' | 'error';
let estado: Estado = 'aldia';
const oyentes = new Set<() => void>();
const poner = (e: Estado) => {
  estado = e;
  for (const f of oyentes) f();
};
export const useEstado = () => useSyncExternalStore((f) => (oyentes.add(f), () => void oyentes.delete(f)), () => estado);

/** Lo que sube: lo mismo de la copia de siempre. Lo de salud, solo si lo aceptó y el permiso de salud sigue dado. */
export function paraSubir(conSalud: boolean): ArchivoCopia {
  const a = ajustes.valor();
  const copia = armarCopia(a, datosDeAqui(), new Date().toISOString(), mensajeria.valor().aprendido, panal.valor(), cosecha.valor());
  if (conSalud && conPermisoDe(a)) return copia;
  const fuera = MODULOS.filter((m) => m.sensible).map((m) => m.id);
  return {
    ...copia,
    modulos: copia.modulos.filter((id) => !esSensible(id)),
    datos: { ...copia.datos, ...Object.fromEntries(fuera.map((id) => [id, null])) },
    ...(copia.aprendido && { aprendido: fuera.reduce(sinLoDe, copia.aprendido) }),
    ...(copia.panal && { panal: fuera.reduce(panalSin, copia.panal) }),
    ...(copia.cosecha && { cosecha: fuera.reduce(cosechaSin, copia.cosecha) }),
  };
}
const huellaDe = async (c: ArchivoCopia) => {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({ ...c, creada: '' })));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
};

/** Sube la copia, si algo cambió. `tomar`: este celular es el que sigue. Devuelve si quedó al día. */
async function subirYa(tomar: boolean): Promise<boolean> {
  const c = cuenta.valor();
  if (!c) return false;
  try {
    if (!haySesion()) throw new HayQueEntrar();
    const copia = paraSubir(c.salud);
    const huella = await huellaDe(copia);
    if (!tomar && huella === c.huella) {
      poner('aldia');
      return true;
    }
    poner('subiendo');
    const contenido = await cifrar(JSON.stringify(copia), c.llave, c.quien);
    // Mientras se cifraba se pudo haber salido de la cuenta.
    if (cuenta.valor()?.quien !== c.quien) return false;
    const r = await conSesion('/rest/v1/rpc/guardar_copia', { method: 'POST', body: JSON.stringify({ aparato: c.aparato, contenido, tomar }) });
    const cuando = (await r.json()) as string | null;
    if (!cuando) {
      poner('otro');
      return false;
    }
    await cuenta.cambiar((x) => x && { ...x, huella, cuando });
    poner('aldia');
    return true;
  } catch (e) {
    if (!(e instanceof SinConexion || e instanceof HayQueEntrar)) console.error('La copia en la cuenta:', e);
    poner(e instanceof SinConexion ? 'sinred' : e instanceof HayQueEntrar ? 'entrar' : 'error');
    return false;
  }
}
/** Una a la vez: si se pide otra mientras sube, va después. */
let fila: Promise<unknown> = Promise.resolve();
export const subir = (tomar = false): Promise<boolean> => {
  const va = fila.then(() => subirYa(tomar));
  fila = va.catch(() => {});
  return va;
};

/** Lo que se espera después de un cambio, para no subir en cada toque. */
const ESPERA_MS = 15_000;
/** Sube sola: al abrir la app, un momento después de anotar algo, al volver el internet y al dejar la app. */
export function vigilarCopia() {
  if (!HAY_CUENTA) return;
  let reloj: ReturnType<typeof setTimeout> | undefined;
  let para = Infinity;
  /** Si ya iba a subir antes, se deja: anotar sin parar no la puede aplazar. */
  const pronto = (ms = ESPERA_MS) => {
    // Si la tiene otro celular, este no insiste: la persona decide en Ajustes.
    if (!cuenta.valor() || estado === 'otro' || Date.now() + ms >= para) return;
    clearTimeout(reloj);
    para = Date.now() + ms;
    reloj = setTimeout(() => {
      para = Infinity;
      void subir();
    }, ms);
  };
  for (const c of [...MODULOS.map((m) => m.cajon), ajustes, mensajeria, panal, cosecha]) c.suscribir(() => pronto());
  addEventListener('online', () => pronto(1000));
  document.addEventListener('visibilitychange', () => pronto(document.hidden ? 0 : 1000));
  pronto(3000);
}

/** La que hay en la nube, sin bajarla: cuándo es y qué celular la guarda. */
export async function mirar(): Promise<{ aparato: string; cuando: string } | null> {
  const [fila] = (await (await conSesion('/rest/v1/copias?select=aparato,cuando')).json()) as { aparato: string; cuando: string }[];
  return fila ?? null;
}
/** La baja y la abre. null: estaba vacía, porque se guardó sin nada anotado. */
export async function bajar(llave: string, quien: string): Promise<Leido | null> {
  const [fila] = (await (await conSesion('/rest/v1/copias?select=contenido')).json()) as { contenido: string }[];
  if (!fila) return null;
  const texto = await descifrar(fila.contenido, llave, quien);
  try {
    return leerArchivo(texto);
  } catch (e) {
    if (e instanceof ArchivoNoSirve && Object.values((JSON.parse(texto) as ArchivoCopia).datos).every((d) => !d)) return null;
    throw e;
  }
}

export const nuevaCuenta = (x: Pick<Cuenta, 'quien' | 'correo' | 'llave' | 'salud'>): Promise<Cuenta | null> =>
  cuenta.cambiar(() => ({ version: 1, ...x, aparato: crypto.randomUUID(), permiso: new Date().toISOString(), huella: '', cuando: '' }));

/** Este celular se olvida de la cuenta. Lo anotado no se toca. */
export async function salir(): Promise<void> {
  await cuenta.cambiar(() => null);
  poner('aldia');
  await cerrarSesion();
}
/** `sigue`: se queda con la sesión abierta, para empezar otra. */
export async function borrarCopia(quien: string, sigue = false): Promise<void> {
  await conSesion(`/rest/v1/copias?dueno=eq.${encodeURIComponent(quien)}`, { method: 'DELETE' });
  if (!sigue) await salir();
}
export async function borrarCuenta(): Promise<void> {
  await conSesion('/rest/v1/rpc/borrar_mi_cuenta', { method: 'POST', body: '{}' });
  await salir();
}
