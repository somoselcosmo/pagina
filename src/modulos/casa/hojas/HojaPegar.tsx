import Hoja from '../../../piezas/Hoja';
import { useCasa, type HojaCasa } from '../contexto';
import { Iman, LETRAS } from '../Imanes';

/** Qué se va a poner en la nevera. */
export default function HojaPegar({ alCerrar }: { alCerrar: () => void }) {
  const { abrir } = useCasa();
  const ir = (h: HojaCasa) => () => {
    alCerrar();
    abrir(h);
  };
  return (
    <Hoja titulo="¿Qué vas a pegar?" clase="modulo-casa" alCerrar={alCerrar}>
      <div className="v-pegar">
        <button type="button" onClick={ir({ que: 'telefono' })}>
          <span>
            <Iman oficio="plomero" />
          </span>
          Un teléfono
        </button>
        <button type="button" onClick={ir({ que: 'garantia' })}>
          <span aria-hidden="true">
            <span className="n-papel">
              <i className="n-boton" style={{ background: LETRAS[3] }} />
              <i />
              <i />
              <i />
            </span>
          </span>
          Una garantía
        </button>
      </div>
    </Hoja>
  );
}
