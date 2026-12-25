import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { useCasa } from '../contexto';
import { Iman } from '../Imanes';
import { OFICIOS } from '../surtido';

interface Props {
  /** Los que ya se veían */
  menos: readonly string[];
  alEscoger: (contacto: string) => void;
  alCerrar: () => void;
}

/** Los demás de la nevera, y la salida para poner a alguien nuevo. */
export default function HojaQuien({ menos, alEscoger, alCerrar }: Props) {
  const { datos, abrir } = useCasa();
  return (
    <Hoja titulo="¿Quién lo hizo?" clase="modulo-casa" alCerrar={alCerrar}>
      <ul className="filas">
        {datos.contactos
          .filter((c) => !menos.includes(c.id))
          .map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className="fila v-fila-iman"
                onClick={() => {
                  alEscoger(c.id);
                  alCerrar();
                }}
              >
                <Iman oficio={c.oficio} />
                <span className="fila-texto">
                  <span className="fila-titulo">{c.nombre}</span>
                  <span className="fila-nota">{OFICIOS[c.oficio]}</span>
                </span>
              </button>
            </li>
          ))}
      </ul>
      <button
        type="button"
        className="hueco"
        onClick={() => {
          alCerrar();
          abrir({ que: 'telefono', alGuardar: alEscoger });
        }}
      >
        <Icono nombre="mas" />
        Alguien nuevo
      </button>
    </Hoja>
  );
}
