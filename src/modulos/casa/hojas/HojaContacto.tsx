import { fechaCorta, mayuscula } from '../../../base/fechas';
import { dinero } from '../../../base/formato';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { useCasa } from '../contexto';
import { Suelta } from '../Cosas';
import { paraLlamar, paraWhatsapp, trabajosDe } from '../cuentas';
import { Iman } from '../Imanes';
import { OFICIOS } from '../surtido';
import { masOMenos } from '../textos';
import type { Contacto } from '../tipos';

/** Un imán de la nevera: llamar, escribirle y ver qué ha hecho en la casa y cuánto cobró. */
export default function HojaContacto({ contacto: c, alCerrar }: { contacto: Contacto; alCerrar: () => void }) {
  const { datos, hoy, abrir } = useCasa();
  const hizo = trabajosDe(datos, c.id);
  const [llamar, chat] = [paraLlamar(c.telefono), paraWhatsapp(c.telefono)];
  const cambiar = () => abrir({ que: 'telefono', id: c.id });
  return (
    <Hoja
      titulo={c.nombre}
      clase="modulo-casa"
      alCerrar={alCerrar}
      cabeza={
        <div className="v-cabeza v-persona">
          <Iman oficio={c.oficio} />
          <div>
            <h2>{c.nombre}</h2>
            <p className="suave">{OFICIOS[c.oficio]}</p>
          </div>
          <button type="button" className="boton-icono" onClick={cambiar} aria-label="Cambiar el nombre o el teléfono">
            <Icono nombre="lapiz" />
          </button>
        </div>
      }
      pie={
        llamar ? (
          <div className="fila-botones">
            {chat && (
              <a className="boton boton-suave" href={`https://wa.me/${chat}`} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            )}
            <a className="boton" href={`tel:${llamar}`}>
              <Icono nombre="telefono" tamano={20} />
              Llamar
            </a>
          </div>
        ) : (
          <button type="button" className="boton" onClick={cambiar}>
            Escribir el teléfono
          </button>
        )
      }
    >
      {c.telefono && <p className="v-numero">{c.telefono}</p>}
      {hizo.length > 0 ? (
        <div>
          <h3>Trabajos en tu casa</h3>
          <ul className="v-hizo">
            {hizo.map(({ tarea: t, vez: v }) => (
              <li key={v.id}>
                <span className="ficha v-ficha">
                  <Suelta id={t.cosa} />
                </span>
                <span>
                  <b>{t.nombre}</b>
                  <small>{mayuscula(v.aprox ? masOMenos(v.fecha, hoy) : fechaCorta(v.fecha, hoy))}</small>
                </span>
                {v.costo > 0 && <strong>{dinero(v.costo)}</strong>}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="suave">Cuando haga algo en tu casa, aquí queda qué fue y cuánto cobró.</p>
      )}
    </Hoja>
  );
}
