import { useRef, useState } from 'react';
import { fechaCorta, mayuscula } from '../../../base/fechas';
import { dinero, limpiar } from '../../../base/formato';
import { CampoLista, CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Pie from '../../../piezas/Pie';
import { ponerTarea, quitarTarea } from '../cambios';
import { useCasa } from '../contexto';
import { nombreDe } from '../cuentas';
import { SURTIDO } from '../surtido';
import { masOMenos, minuscula, opcionesDeCada } from '../textos';
import { LARGO, type Tarea } from '../tipos';

/** Cambiar qué se hace y cada cuánto, y ver todas las veces que se ha hecho. */
export default function HojaCambiar({ tarea: t, alCerrar }: { tarea: Tarea; alCerrar: () => void }) {
  const { datos, hoy, abrir, cambiar, cerrarTodo } = useCasa();
  const [nombre, setNombre] = useState(t.nombre);
  const [cada, setCada] = useState(t.cada);
  const [falta, setFalta] = useState(false);
  const campo = useRef<HTMLInputElement>(null);

  const guardar = async () => {
    if (!limpiar(nombre)) {
      setFalta(true);
      return campo.current?.focus();
    }
    // Las veces no se tocan aquí: se pudo haber corregido una mientras tanto.
    if (await cambiar((d) => ponerTarea(d, { ...(d.tareas.find((x) => x.id === t.id) ?? t), nombre, cada }), 'Quedó corregido')) alCerrar();
  };
  const quitar = async () => {
    if (await cambiar((d) => quitarTarea(d, t.id), `Se quitó: ${minuscula(t.nombre)}`)) cerrarTodo();
  };
  return (
    <Hoja
      titulo={SURTIDO[t.cosa].nombre}
      clase="modulo-casa"
      alCerrar={alCerrar}
      aMedias={nombre !== t.nombre || cada !== t.cada}
      pie={<Pie texto="Guardar" alGuardar={guardar} eliminar={{ etiqueta: 'Quitar de la casa', accion: quitar }} />}
    >
      <CampoTexto etiqueta="Qué hay que hacer" valor={nombre} alCambiar={setNombre} maximo={LARGO.nombre} campo={campo} error={falta && !limpiar(nombre) ? 'Escribe qué hay que hacer.' : ''} />
      <CampoLista etiqueta="Cada cuánto" opciones={opcionesDeCada(t.cada)} valor={String(cada)} alCambiar={(c) => setCada(Number(c))} />
      <div>
        <h3>Las veces que se ha hecho</h3>
        {t.veces.length ? (
          <ul className="filas">
            {t.veces.toReversed().map((v) => (
              <li key={v.id}>
                <button type="button" className="fila v-fila-vez" onClick={() => abrir({ que: 'vez', tarea: t.id, vez: v.id })}>
                  <span className="fila-texto">
                    <span className="fila-titulo">{mayuscula(v.aprox ? masOMenos(v.fecha, hoy) : fechaCorta(v.fecha, hoy))}</span>
                    {nombreDe(datos, v) && <span className="fila-nota">{nombreDe(datos, v)}</span>}
                  </span>
                  {v.costo > 0 && <span className="fila-monto">{dinero(v.costo)}</span>}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="suave">Todavía ninguna. La próxima vez que lo hagas, queda aquí.</p>
        )}
      </div>
    </Hoja>
  );
}
