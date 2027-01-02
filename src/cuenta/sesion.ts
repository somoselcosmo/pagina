/*
 * Entrar con Google por medio de Supabase, sin librerías: son cuatro llamadas. Se sale a la página de Google y se vuelve con un código
 * que solo sirve junto con un secreto que se quedó en este celular (PKCE).
 * La dirección y la clave del proyecto (proyecto.json) pueden estar a la vista. Mientras estén vacías, la cuenta no sale en la app.
 */
const { url: URL_PROYECTO, clave: CLAVE } = __CUENTA__;
export const HAY_CUENTA = !!(URL_PROYECTO && CLAVE);

const [SESION, YENDO] = ['cuenta.sesion', 'cuenta.yendo'];
/** Se renueva un poco antes de que se venza. */
const MARGEN_MS = 60_000;

interface Sesion {
  entra: string;
  renueva: string;
  vence: number;
  quien: string;
  correo: string;
}
/** No hay internet, o Supabase no contesta: se intenta después. */
export class SinConexion extends Error {}
/** La sesión se venció o se cerró: hay que entrar otra vez. */
export class HayQueEntrar extends Error {}

const leer = <T>(clave: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(clave) ?? 'null') as T | null;
  } catch {
    return null;
  }
};
export const haySesion = () => !!leer<Sesion>(SESION);

async function llamar(ruta: string, { headers, ...x }: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(`${URL_PROYECTO}${ruta}`, { ...x, headers: { apikey: CLAVE, 'Content-Type': 'application/json', ...headers }, signal: AbortSignal.timeout(40_000) });
  } catch {
    throw new SinConexion();
  }
}
/** Un servidor que falla no es lo mismo que uno que dice que no. */
const revisar = (r: Response) => {
  if (r.status >= 500 || r.status === 429) throw new SinConexion();
  return r.ok;
};

interface Ficha {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: { id: string; email?: string };
}
function guardar(f: Ficha): Sesion {
  const s = { entra: f.access_token, renueva: f.refresh_token, vence: Date.now() + f.expires_in * 1000, quien: f.user.id, correo: f.user.email ?? '' };
  localStorage.setItem(SESION, JSON.stringify(s));
  return s;
}

const enUrl = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/** La misma página, sin nada detrás: es la que hay que poner en Supabase como dirección de regreso. */
const regreso = () => `${location.origin}${location.pathname}`;

/** Sale a la página de Google. `vuelve`: ya tenía cuenta, y quiere traer su copia. */
export async function irAGoogle(vuelve: boolean): Promise<void> {
  const secreto = enUrl(crypto.getRandomValues(new Uint8Array(48)));
  const reto = enUrl(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secreto))));
  localStorage.setItem(YENDO, JSON.stringify({ secreto, vuelve }));
  const pide = new URLSearchParams({ provider: 'google', redirect_to: regreso(), code_challenge: reto, code_challenge_method: 's256' });
  location.assign(`${URL_PROYECTO}/auth/v1/authorize?${pide}`);
}

export interface Regreso {
  vuelve: boolean;
  /** Se entró. Solo se puede pedir una vez */
  entrar: () => Promise<void>;
}
/** Si se acaba de volver de Google, lo que falta para entrar. Limpia la dirección, para que al recargar no se repita. */
export function volvioDeGoogle(): Regreso | null {
  const yendo = HAY_CUENTA ? leer<{ secreto: string; vuelve: boolean }>(YENDO) : null;
  const pide = new URLSearchParams(location.search);
  const codigo = pide.get('code');
  if (!yendo || !(codigo || pide.has('error'))) return null;
  localStorage.removeItem(YENDO);
  history.replaceState(null, '', location.pathname);
  return {
    vuelve: !!yendo.vuelve,
    async entrar() {
      // Se arrepintió en la página de Google, o Google no lo dejó.
      if (!codigo) throw new HayQueEntrar();
      const r = await llamar('/auth/v1/token?grant_type=pkce', { method: 'POST', body: JSON.stringify({ auth_code: codigo, code_verifier: yendo.secreto }) });
      if (!revisar(r)) throw new HayQueEntrar();
      guardar(await r.json());
    },
  };
}

/** La sesión lista para usar. Si hay dos pestañas, solo una la renueva: cada renovación sirve una vez. */
async function vigente(): Promise<Sesion> {
  const s = leer<Sesion>(SESION);
  if (!s) throw new HayQueEntrar();
  if (s.vence - MARGEN_MS > Date.now()) return s;
  return navigator.locks.request(SESION, async () => {
    const otra = leer<Sesion>(SESION);
    if (!otra) throw new HayQueEntrar();
    if (otra.vence - MARGEN_MS > Date.now()) return otra;
    const r = await llamar('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: otra.renueva }) });
    if (revisar(r)) return guardar(await r.json());
    localStorage.removeItem(SESION);
    throw new HayQueEntrar();
  });
}
export const quienEs = async () => {
  const { quien, correo } = await vigente();
  return { quien, correo };
};

/** Una llamada a los datos, a nombre de la persona. */
export async function conSesion(ruta: string, x: RequestInit = {}): Promise<Response> {
  const r = await llamar(ruta, { ...x, headers: { ...x.headers, Authorization: `Bearer ${(await vigente()).entra}` } });
  if (r.status === 401) {
    localStorage.removeItem(SESION);
    throw new HayQueEntrar();
  }
  if (!revisar(r)) throw new Error(`Supabase dijo ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r;
}

/** Cierra la sesión en este celular. Si no hay internet, igual se olvida aquí. */
export async function cerrarSesion(): Promise<void> {
  const s = leer<Sesion>(SESION);
  localStorage.removeItem(SESION);
  if (s) await llamar('/auth/v1/logout?scope=local', { method: 'POST', headers: { Authorization: `Bearer ${s.entra}` } }).catch(() => {});
}
