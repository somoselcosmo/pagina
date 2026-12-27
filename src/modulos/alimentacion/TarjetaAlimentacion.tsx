import { ajustes } from '../../base/ajustes';
import { useCajon } from '../../base/cajon';
import { useLoVisto } from '../../base/movimiento';
import Cifra from '../../piezas/Cifra';
import TarjetaModulo from '../../piezas/TarjetaModulo';
import Aguacate from '../dibujos/Aguacate';
import type { PropsTarjeta } from '../ficha';
import { useMetaDeAgua } from './metaDeAgua';
import { VASO_ML } from './avocado/lib/agua';
import { calcularMeta } from './avocado/lib/calculos';
import { decimal, entero } from './avocado/lib/formato';
import { sumar } from './avocado/lib/nutricion';
import { perfilDe } from './cuentas';
import { alimentacion } from './datos';
import { sinDiario } from './leer';
import LoDeCocina from './LoDeCocina';
import LoDelEjercicio from './LoDelEjercicio';

/** Cuánto falta para la meta del día, sin regaños si uno se pasó. */
function loQueQueda(faltan: number): string {
  if (faltan === 0) return 'Justo en la meta';
  return faltan < 0 ? `${entero(-faltan)} kcal por encima de la meta` : `Te quedan ${entero(faltan)} kcal`;
}

/** Lo de Alimentación que se ve en Inicio, sin entrar al módulo. */
export default function TarjetaAlimentacion({ hoy, alAbrirEn, ...botones }: PropsTarjeta) {
  const datos = useCajon(alimentacion);
  const { nombre } = useCajon(ajustes);
  const { kcal } = sumar(datos.registros.filter((r) => r.fecha === hoy));
  const perfil = perfilDe(datos);
  const meta = perfil ? calcularMeta(perfil).kcal : 0;
  // Se redondea como en el medidor de Avocado: los dos dicen lo mismo.
  const faltan = Math.round(meta - kcal);
  const parte = meta && (faltan < 0 ? 1 : kcal / meta);
  const comias = useLoVisto('alimentacion.kcal', Math.round(kcal));
  const iba = useLoVisto('alimentacion.parte', parte, 0);
  const metaMl = useMetaDeAgua(hoy);
  const vacio = sinDiario(datos);
  return (
    <TarjetaModulo
      id="alimentacion"
      {...botones}
      dibujo={<Aguacate parte={parte} desde={iba} pasado={!!meta && faltan < 0} />}
      frente={
        vacio ? (
          <p className="suave">Todavía no has anotado nada.</p>
        ) : (
          <>
            <p className="suave">Comido hoy</p>
            <Cifra valor={Math.round(kcal)} desde={comias} escribir={entero} unidad="kcal" tope="2.25rem" />
          </>
        )
      }
    >
      {!vacio && perfil && (
        <p>
          <strong>{loQueQueda(faltan)}.</strong>
          {metaMl > 0 && (
            <>
              {' '}
              <span className="junto">
                Agua: {decimal((datos.agua[hoy] ?? 0) / VASO_ML)} de {metaMl / VASO_ML} {metaMl === VASO_ML ? 'vaso' : 'vasos'}.
              </span>
            </>
          )}
        </p>
      )}
      {!vacio && perfil && <LoDelEjercicio hoy={hoy} />}
      <LoDeCocina cocina={datos.cocina} hoy={hoy} conPerfil={!!perfil && !!nombre} alAbrirEn={alAbrirEn} />
    </TarjetaModulo>
  );
}
