import { mayuscula } from '../../base/fechas';
import { enLista } from '../../base/formato';
import { CampoFecha, CampoLista, CampoTexto } from '../../piezas/Campo';
import Icono from '../../piezas/Icono';
import { useCasa } from './contexto';
import { CUANDO_FUE, haceMas, type Nueva } from './nueva';
import Pastillas from './Pastillas';
import { SURTIDO } from './surtido';
import { cadaCuanto, minuscula, opcionesDeCada } from './textos';
import { LARGO } from './tipos';

interface Props {
  nueva: Nueva;
  alCambiar: (n: Nueva) => void;
  /** Se quiso agregar sin decir qué hay que hacer */
  falta: boolean;
  /** Lo que ya le toca a esa misma cosa */
  yaTiene: string[];
}

/** Lo que se escogió en la casa: qué se le hace, cada cuánto y cuándo fue la última vez. */
export default function Agregar({ nueva: n, alCambiar, falta, yaTiene }: Props) {
  const { hoy } = useCasa();
  const cambiar = (x: Partial<Nueva>) => alCambiar({ ...n, ...x });
  return (
    <div className="v-agregar aparece">
      <h2>{SURTIDO[n.cosa].nombre}</h2>
      {yaTiene.length > 0 && <p className="suave">Ya tienes {enLista(yaTiene.map(minuscula))}. ¿Qué más le toca?</p>}
      {n.abierta ? (
        <div className="v-campos aparece">
          <CampoTexto
            etiqueta="Qué hay que hacer"
            valor={n.nombre}
            alCambiar={(nombre) => cambiar({ nombre })}
            maximo={LARGO.nombre}
            ejemplo={n.cosa === 'otros' ? 'Fumigar, pintar la reja…' : undefined}
            error={falta && !n.nombre.trim() ? 'Escribe qué hay que hacer.' : ''}
          />
          <CampoLista etiqueta="Cada cuánto" opciones={opcionesDeCada(n.cada)} valor={String(n.cada)} alCambiar={(c) => cambiar({ cada: Number(c) })} />
        </div>
      ) : (
        <button type="button" className="v-propuesta" onClick={() => cambiar({ abierta: true })}>
          <span>
            {n.nombre}
            <small>{mayuscula(cadaCuanto(n.cada))}. Lo puedes cambiar</small>
          </span>
          <Icono nombre="lapiz" tamano={20} />
        </button>
      )}
      <h3>¿Cuándo fue la última vez?</h3>
      <Pastillas etiqueta="Cuándo fue la última vez" opciones={CUANDO_FUE} valor={n.cuando} alEscoger={(cuando) => cambiar({ cuando })} />
      {n.cuando === 'mas' && (
        <div className="aparece">
          <CampoFecha etiqueta="Más o menos, ¿qué día?" valor={n.fecha || haceMas(n, hoy)} alCambiar={(fecha) => cambiar({ fecha })} hasta={hoy} ayuda="No tiene que ser exacto." obligatoria />
        </div>
      )}
    </div>
  );
}
