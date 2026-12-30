/* Antes de acostarse: a qué hora dormirse. Y con la luz apagada, un solo botón para cuando se despierte. */
import { acostarse, levantarse } from '../cambios';
import { useSalud } from '../contexto';
import { Grande } from '../piezas';
import { enHoras, hm, las, limiteDe, type LaDeAhora } from './cuentas';
import PorDormir from './PorDormir';

export default function DeNoche({ noche: { desde, hasta }, acostado }: { noche: LaDeAhora; acostado: boolean }) {
  const { datos, abrir, cambiar } = useSalud();
  const { meta, levanta } = datos.sueno;
  return (
    <>
      <h2 className="sa-pregunta">{acostado ? `Te acostaste a ${las(desde)}` : '¿A qué hora me duermo?'}</h2>
      <Grande en={acostado ? ['Que', 'descanses'] : ['Antes de', las(limiteDe(datos.sueno))]} abre key={String(acostado)} />
      <p className="sa-bajo">
        {acostado ? 'Puedes apagar la pantalla. Cuando despiertes, toca «Ya desperté».' : `Así duermes ${enHoras(meta)} y te levantas a ${las(levanta)}. Si te duermes ya, son ${hm(hasta - desde)}.`}
      </p>
      <PorDormir de={desde} a={hasta} meta={meta} acostado={acostado} />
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
