import { useState, type CSSProperties } from 'react';
import { fechaCorta, nombreDia } from '../../../base/fechas';
import { nuevoId } from '../../../base/formato';
import Hoja from '../../../piezas/Hoja';
import Pie from '../../../piezas/Pie';
import Cometa, { LANAS, type Clima } from '../../dibujos/Cometa';
import { marcar, quitarMarca } from '../cambios';
import { climaDe, CLIMAS, PUESTOS } from '../climas';
import { useAnimo } from '../contexto';
import { horaDe, horaDeAhora } from '../textos';
import { QUE, QUE_IDS, type Que } from '../tipos';
import { Papel } from './HojaEscribir';

/** Corregir una marca o, sin `id`, marcar de memoria un día que pasó. */
export default function HojaMarca({ fecha, id, alCerrar }: { fecha: string; id?: string; alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useAnimo();
  // Lo que se está corrigiendo se queda como estaba al abrir, aunque la marca se quite.
  const [era] = useState(() => datos.marcas.find((m) => m.id === id));
  const [clima, setClima] = useState<Clima | undefined>(era && climaDe(era));
  const [que, setQue] = useState<Que[]>(era?.que ?? []);
  const [dice, setDice] = useState(era?.texto ?? '');
  const [falta, setFalta] = useState(false);
  const dia = fecha === hoy ? 'hoy' : `el ${fechaCorta(fecha, hoy)}`;

  const guardar = async () => {
    if (!clima) return setFalta(true);
    // Si el clima es el mismo, la cometa se queda en el punto exacto donde se había puesto.
    const { viento, altura } = era && climaDe(era) === clima ? era : CLIMAS[clima];
    const m = { id: nuevoId(), fecha, hora: fecha === hoy ? horaDeAhora() : '', ...era, viento, altura, que: QUE_IDS.filter((q) => que.includes(q)), texto: dice };
    if (await cambiar((d) => marcar(d, m), era ? 'Quedó corregido' : `Marcaste ${dia}`)) alCerrar();
  };
  const cambio = clima !== (era && climaDe(era)) || dice.trim() !== (era?.texto ?? '') || que.length !== (era?.que.length ?? 0) || que.some((q) => !era?.que.includes(q));
  return (
    <Hoja
      titulo={era ? 'Corregir' : 'Marcar este día'}
      subtitulo={`${fecha === hoy ? 'Hoy' : nombreDia(fecha)}${era?.hora ? `, ${horaDe(era.hora)}` : ''}`}
      clase="modulo-animo"
      alCerrar={alCerrar}
      aMedias={cambio}
      pie={
        <Pie
          texto="Guardar"
          alGuardar={guardar}
          eliminar={
            era && {
              etiqueta: 'Quitar esta marca',
              accion: async () => {
                if (await cambiar((d) => quitarMarca(d, era.id), `Se quitó lo que marcaste ${dia}`)) alCerrar();
              },
            }
          }
        />
      }
    >
      <div className="campo">
        <div className="a-climas" role="group" aria-label="Cómo estaba tu cielo">
          {PUESTOS.map((c) =>
            c === 'arriba' || c === 'abajo' ? (
              <i key={c} />
            ) : (
              <button type="button" key={c} aria-pressed={c === clima} onClick={() => setClima(c)} style={{ '--lana': LANAS[c] } as CSSProperties}>
                <Cometa clima={c} />
                {CLIMAS[c].nombre}
              </button>
            ),
          )}
        </div>
        {falta && !clima && <p className="error">Escoge cómo estaba tu cielo.</p>}
      </div>
      <div>
        <h3>¿Qué lo trajo?</h3>
        <div className="a-que" role="group" aria-label="Qué lo trajo">
          {QUE_IDS.map((q) => (
            <button type="button" key={q} aria-pressed={que.includes(q)} onClick={() => setQue((l) => (l.includes(q) ? l.filter((x) => x !== q) : [...l, q]))}>
              {QUE[q]}
            </button>
          ))}
        </div>
      </div>
      <Papel de="Escribir algo" valor={dice} alCambiar={setDice} ejemplo="Escribir algo" />
    </Hoja>
  );
}
