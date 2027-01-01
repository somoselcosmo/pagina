/* Antes de acostarse: a qué hora dormirse. Y con la luz apagada, un solo botón para cuando se despierte. */
import { acostarse, levantarse } from '../cambios';
import { useSalud } from '../contexto';
import { Grande } from '../piezas';
import { aMinutos, enHoras, hm, las, limiteDe, type LaDeAhora } from './cuentas';
import LaLuna from './LaLuna';
import { useSueno } from './useSueno';

export default function DeNoche({ noche: { fecha, desde, hasta }, acostado }: { noche: LaDeAhora; acostado: boolean }) {
  const { datos, hoy, abrir, cambiar } = useSalud();
  const { ahora } = useSueno();
  const { meta, levanta } = datos.sueno;
  /** Lo que va de la noche. */
  const lleva = acostado ? aMinutos(ahora) - (fecha === hoy ? 0 : 1440) - desde : 0;
  return (
    <>
      <h2 className="sa-pregunta">{acostado ? `Te acostaste a ${las(desde)}` : '¿A qué hora me duermo?'}</h2>
      <Grande en={acostado ? ['Que', 'descanses'] : ['Antes de', las(limiteDe(datos.sueno))]} abre key={String(acostado)} />
      <p className="sa-bajo">
        {acostado ? 'Puedes apagar la pantalla. Cuando despiertes, toca «Ya desperté».' : `Así duermes ${enHoras(meta)} y te levantas a ${las(levanta)}.`}
      </p>
      <LaLuna fecha={fecha} dormi={desde} desperto={hasta} meta={meta} quieta={lleva} dice={acostado ? 'Esta noche' : `Si te duermes ya, son ${hm(hasta - desde)}`} />
      <div className="sa-empieza">
        <button type="button" className="boton" onClick={() => (acostado ? abrir({ que: 'noche' }) : cambiar((d) => acostarse(d, Date.now())))}>
          {acostado ? 'Ya desperté' : 'Me voy a dormir'}
        </button>
        <button type="button" className="enlace" onClick={() => (acostado ? cambiar(levantarse) : abrir({ que: 'sueno' }))}>
          {acostado ? 'Todavía no me duermo' : 'Cambiar la hora de levantarme'}
        </button>
      </div>
    </>
  );
}
