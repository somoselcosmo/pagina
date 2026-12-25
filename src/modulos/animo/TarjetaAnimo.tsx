import { useCajon } from '../../base/cajon';
import { useDeNoche } from '../../base/useHoy';
import { useGuardar, vibrar } from '../../piezas/avisos';
import TarjetaModulo from '../../piezas/TarjetaModulo';
import { correrCortina } from './cambios';
import { climaDe, CLIMAS } from './climas';
import { colaDe } from './cuentas';
import { animo } from './datos';
import { EN_REPOSO } from './Hoy';
import Ventana from './Ventana';

/** Lo de Ánimo que se ve en Inicio: una ventana al cielo de hoy, con su cortina. */
export default function TarjetaAnimo({ hoy, ...botones }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const { marcas, cortina } = useCajon(animo);
  const noche = useDeNoche();
  const guardar = useGuardar({ seguidos: true });
  const ultima = marcas.findLast((m) => m.fecha === hoy);
  return (
    <TarjetaModulo
      id="animo"
      accion="Marcar"
      {...botones}
      dibujo={
        <Ventana
          punto={ultima ?? EN_REPOSO}
          noche={noche}
          cola={colaDe(marcas, hoy)}
          cerrada={cortina}
          alHalar={() => {
            vibrar();
            guardar(() => animo.cambiar((d) => correrCortina(d, !d.cortina)));
          }}
        />
      }
      frente={
        cortina ? (
          <p className="suave">La cortina está cerrada.</p>
        ) : ultima ? (
          <>
            <p className="suave">Tu cielo de hoy</p>
            <strong className="a-en-inicio">{CLIMAS[climaDe(ultima)].nombre}</strong>
          </>
        ) : (
          <p className="suave">¿Cómo está tu cielo?</p>
        )
      }
    />
  );
}
