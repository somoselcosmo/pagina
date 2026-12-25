import { nombreDia } from '../../../base/fechas';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { climaDe, CLIMAS, lanaDe } from '../climas';
import { useAnimo } from '../contexto';
import { hilera, Ovillo, Puntos } from '../Tejido';
import { horaDe, loTrajo } from '../textos';

/** Lo que se marcó un día. Se toca una marca para corregirla. */
export default function HojaDia({ fecha, alCerrar }: { fecha: string; alCerrar: () => void }) {
  const { datos, hoy, abrir, ir } = useAnimo();
  const marcas = datos.marcas.filter((m) => m.fecha === fecha);
  return (
    <Hoja
      titulo={fecha === hoy ? 'Hoy' : nombreDia(fecha)}
      clase="modulo-animo"
      alCerrar={alCerrar}
      pie={
        marcas.length ? undefined : fecha === hoy ? (
          <button
            type="button"
            className="boton"
            onClick={() => {
              alCerrar();
              ir('hoy');
            }}
          >
            Marcar mi cielo
          </button>
        ) : (
          <button type="button" className="boton" onClick={() => abrir({ que: 'marca', fecha })}>
            Marcar este día
          </button>
        )
      }
    >
      <div className="a-tela a-tela-dia" style={{ background: hilera({ marcas }) }}>
        <Puntos ancho={13} alto={13} />
      </div>
      {marcas.length ? (
        <ul className="filas">
          {marcas.map((m) => (
            <li key={m.id}>
              <button type="button" className="fila a-fila" onClick={() => abrir({ que: 'marca', fecha, id: m.id })}>
                <Ovillo color={lanaDe(m)} />
                <span className="fila-texto">
                  <span className="fila-titulo">{CLIMAS[climaDe(m)].nombre}</span>
                  <span className="fila-nota">{[m.hora && horaDe(m.hora), m.que.length > 0 && loTrajo(m.que)].filter(Boolean).join(' ') || CLIMAS[climaDe(m)].dice}</span>
                  {m.texto && <span className="a-escrito">{m.texto}</span>}
                </span>
                <Icono nombre="lapiz" tamano={18} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>{fecha === hoy ? 'Hoy todavía no has marcado tu cielo.' : 'Este día no se marcó: quedó en lana sin teñir. Está bien así, o puedes marcarlo como lo recuerdes.'}</p>
      )}
    </Hoja>
  );
}
