import { crearCajon } from '../base/cajon';

/** La cuenta con que se guarda la copia desde este celular. Nunca va en la copia: aquí está la llave. */
export interface Cuenta {
  version: 1;
  quien: string;
  correo: string;
  /** Este celular. La copia la guarda uno a la vez */
  aparato: string;
  llave: string;
  /** Aceptó que también suba lo de salud */
  salud: boolean;
  /** Cuándo dio el permiso para la nube */
  permiso: string;
  /** La huella de lo último que subió, para no subir lo mismo */
  huella: string;
  /** Cuándo quedó la última copia, o '' */
  cuando: string;
}
const texto = (x: unknown) => (typeof x === 'string' ? x : '');
export const cuenta = crearCajon<Cuenta | null>('cuenta', (crudo) => {
  const c = (crudo && typeof crudo === 'object' ? crudo : {}) as Record<string, unknown>;
  if (!c.quien || !c.aparato || !c.llave) return null;
  return {
    version: 1, quien: texto(c.quien), correo: texto(c.correo), aparato: texto(c.aparato), llave: texto(c.llave), salud: c.salud === true, permiso: texto(c.permiso), huella: texto(c.huella), cuando: texto(c.cuando),
  };
});
