/* Antes de acostarse: a qué hora dormirse. Y con la luz apagada, un solo botón para cuando se despierte. */
import { Grande } from '../../src/modulos/salud/piezas';
import { useSueno } from './contexto';
import { enHoras } from './Dormir';
import { hm, las } from './cuentas';
import PorDormir from './PorDormir';

export default function DeNoche() {
  const { meta, levanta, momento, estaNoche: { desde }, acostarse, mostrar } = useSueno();
  const acostado = momento === 'dormido';
  return (
    <>
      <h2 className="sa-pregunta">{acostado ? `Te acostaste a ${las(desde)}` : '¿A qué hora me duermo?'}</h2>
      <Grande en={acostado ? ['Que', 'descanses'] : ['Antes de', las(levanta - meta)]} abre key={momento} />
      <p className="sa-bajo">{acostado ? 'Puedes apagar la pantalla. Cuando despiertes, toca «Ya desperté».' : `Así duermes ${enHoras(meta)} y te levantas a ${las(levanta)}. Si te duermes ya, son ${hm(levanta - desde)}.`}</p>
      <PorDormir de={desde} a={levanta} meta={meta} acostado={acostado} />
      <div className="sa-empieza">
        <button type="button" className="boton" onClick={() => (acostado ? mostrar({ que: 'noche' }) : acostarse(true))}>
          {acostado ? 'Ya desperté' : 'Me voy a dormir'}
        </button>
        <button type="button" className="enlace" onClick={() => (acostado ? acostarse(false) : mostrar({ que: 'meta' }))}>
          {acostado ? 'Todavía no me duermo' : 'Cambiar la hora de levantarme'}
        </button>
      </div>
    </>
  );
}
