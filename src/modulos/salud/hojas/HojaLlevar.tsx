import { useState, type FormEvent } from 'react';
import { limpiar } from '../../../base/formato';
import { useAviso } from '../../../piezas/avisos';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { useCartelera } from '../../cartelera';
import { preguntar, quitarPregunta } from '../cambios';
import { conPunto, cuandoEs, enMayuscula, enTexto, paraLlevar, PREGUNTAS } from '../consulta';
import { useSalud } from '../contexto';
import { LARGO } from '../tipos';

/** La hoja que se lleva a la cita: se arma sola con lo anotado, y aquí se le ponen las preguntas. */
export default function HojaLlevar({ id, borrador = '', alCerrar }: { id: string; borrador?: string; alCerrar: () => void }) {
  const { datos, hoy, cambiar, dejar } = useSalud();
  const avisar = useAviso();
  const [peso, suplementos] = [useCartelera('peso'), useCartelera('suplementos')];
  const [nueva, setNueva] = useState(borrador);
  // Al borrar la cita, la hoja se cierra con lo que decía.
  const [quieta] = useState(() => datos.citas.find((c) => c.id === id)!);
  const cita = datos.citas.find((c) => c.id === id) ?? quieta;
  const partes = paraLlevar(datos, { peso, suplementos }, hoy);

  const sumar = async (e: FormEvent) => {
    e.preventDefault();
    const que = enMayuscula(limpiar(nueva));
    if (que && (await cambiar((d) => preguntar(d, id, que)))) setNueva('');
  };
  const cerrar = () => {
    if (limpiar(nueva)) dejar({ que: 'llevar', id, borrador: nueva });
    alCerrar();
  };
  const compartir = async () => {
    const texto = enTexto(cita, partes, hoy);
    try {
      if (navigator.share) await navigator.share({ text: texto });
      else {
        await navigator.clipboard.writeText(texto);
        avisar({ texto: 'Hoja copiada: pégala en un mensaje' });
      }
    } catch (e) {
      // Cerrar el menú sin mandarla no es una falla.
      if (!(e instanceof DOMException && e.name === 'AbortError')) avisar({ texto: 'No se pudo compartir la hoja', error: true });
    }
  };
  return (
    <Hoja
      titulo={cita.que}
      subtitulo={conPunto(cuandoEs(cita, hoy)) + (cita.donde && ` ${conPunto(cita.donde)}`)}
      clase="modulo-salud sa-letra sa-papel"
      alCerrar={cerrar}
      aMedias={!!limpiar(nueva)}
      pie={
        <div className="fila-botones">
          <button type="button" className="boton boton-suave" onClick={() => window.print()}>
            Imprimir
          </button>
          <button type="button" className="boton" onClick={compartir}>
            <Icono nombre="compartir" tamano={20} />
            Compartir
          </button>
        </div>
      }
    >
      <section data-sin-nada={!cita.preguntas.length || undefined}>
        <h3>{PREGUNTAS}</h3>
        <ul>
          {cita.preguntas.map((p) => (
            <li key={p} className="sa-una-pregunta">
              {p}
              <button type="button" className="boton-icono" onClick={() => cambiar((d) => quitarPregunta(d, id, p), 'Pregunta borrada')} aria-label={`Borrar: ${p}`}>
                <Icono nombre="cerrar" tamano={18} />
              </button>
            </li>
          ))}
        </ul>
        <form className="sa-escribe" onSubmit={sumar}>
          <input value={nueva} onChange={(e) => setNueva(e.target.value)} maxLength={LARGO.pregunta} placeholder={cita.preguntas.length ? 'Otra pregunta' : '¿Puedo seguir trotando?'} aria-label="Una pregunta para la cita" enterKeyHint="done" autoComplete="off" autoCapitalize="sentences" />
          <button type="submit" className="boton boton-suave boton-corto">
            Agregar
          </button>
        </form>
      </section>
      {partes.map((p) => (
        <section key={p.titulo}>
          <h3>{p.titulo}</h3>
          <ul>
            {p.filas.map((f, i) => (
              <li key={i} data-cuanto={!!f.es || undefined}>
                {f.que}
                {f.es && <b>{f.es}</b>}
                {f.dice && <span>{f.dice}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!partes.length && <p className="sa-bajo sa-no-sale">Lo demás se llena solo con lo que anotes: lo que has sentido, lo que tomas, cuánto te mueves y tus medidas.</p>}
    </Hoja>
  );
}
