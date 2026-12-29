import { useMemo } from 'react';
import { ajustes, type Ajustes } from '../base/ajustes';
import { useCajon } from '../base/cajon';
import { useDatosDeAqui, type DatosModulos } from '../base/copia';
import { isoDe, mesDe } from '../base/fechas';
import { useHoy } from '../base/useHoy';
import { MODULOS } from '../modulos/catalogo';
import { platosDe } from '../panal/cuentas';
import { panal, type DatosPanal } from '../panal/guardado';
import type { Fuente } from './cuentas';

const fuenteDe = (datos: DatosModulos, a: Ajustes, p: DatosPanal, hoy: string): Fuente => ({
  datos, modulos: a.modulos, hoy,
  platos: a.modulos.includes('alimentacion') ? platosDe(p, { datos, hoy }) : [],
  empezo: mesDe(a.desde ? isoDe(new Date(a.desde)) : hoy),
});

/** De dónde salen las cuentas, al día. Mientras no cambie nada, es la misma. */
export function useFuente(): Fuente {
  const [datos, a, p, hoy] = [useDatosDeAqui(), useCajon(ajustes), useCajon(panal), useHoy()];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => fuenteDe(datos, a, p, hoy), [...MODULOS.map((m) => datos[m.id]), a, p, hoy]);
}
