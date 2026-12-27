import { useCajon } from '../../base/cajon';
import { useContando, useLoVisto } from '../../base/movimiento';
import EnCelda from '../../piezas/EnCelda';
import Aguacate from '../dibujos/Aguacate';
import type { PropsInicio } from '../ficha';
import { calcularMeta } from './avocado/lib/calculos';
import { entero } from './avocado/lib/formato';
import { sumar } from './avocado/lib/nutricion';
import { perfilDe } from './cuentas';
import { alimentacion } from './datos';
import { sinDiario } from './leer';

/** Lo de Alimentación que se ve en Inicio: lo que se lleva comido hoy, y en la cáscara, qué tanto es de la meta. */
export default function CeldaAlimentacion({ hoy }: PropsInicio) {
  const datos = useCajon(alimentacion);
  const { kcal } = sumar(datos.registros.filter((r) => r.fecha === hoy));
  const perfil = perfilDe(datos);
  const meta = perfil ? calcularMeta(perfil).kcal : 0;
  // Se redondea como en el medidor de Avocado: los dos dicen lo mismo.
  const pasado = !!meta && Math.round(meta - kcal) < 0;
  const parte = meta && (pasado ? 1 : kcal / meta);
  const iba = useLoVisto('alimentacion.parte', parte, 0);
  const cuenta = useContando(Math.round(kcal), useLoVisto('alimentacion.kcal', Math.round(kcal)));
  return <EnCelda de="alimentacion" dibujo={<Aguacate parte={parte} desde={iba} pasado={pasado} />} dato={sinDiario(datos) ? 'Nada aún' : `${entero(cuenta)} kcal`} />;
}
