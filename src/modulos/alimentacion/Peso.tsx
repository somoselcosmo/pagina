import { useState } from 'react';
import { fechaCorta, nombreDia } from '../../base/fechas';
import Cenefa from '../../piezas/Cenefa';
import Cifra from '../../piezas/Cifra';
import { diferenciaPeso, listaPesos, pesosRecientes, ultimoPeso } from './cuentas';
import GraficaPeso from './GraficaPeso';
import type { Abrir } from './hojas';
import { decimal } from './porciones';
import type { DatosAlimentacion } from './tipos';

/** Cuántos pesos se ven antes de «Ver todos». */
const POCOS = 4;

export default function Peso({ datos, hoy, abrir }: { datos: DatosAlimentacion; hoy: string; abrir: Abrir }) {
  const [todos, setTodos] = useState(false);
  const lista = listaPesos(datos.pesos);
  const actual = ultimoPeso(lista, hoy);
  const kg = actual?.kg ?? datos.cuerpo?.pesoKg ?? null;
  const recientes = pesosRecientes(lista, hoy);
  const primero = recientes[0];
  const anotar = () => abrir({ que: 'peso', fecha: hoy });

  if (kg === null) {
    return (
      <>
        <Cenefa />
        <section className="panel bienvenida">
          <h2>Mira cómo cambia tu peso</h2>
          <p>Pésate una vez por semana, en ayunas, y anótalo aquí. Con el segundo peso ya sale una gráfica.</p>
          <p className="suave">Es opcional: el diario, el agua y los suplementos funcionan igual sin él.</p>
          <button type="button" className="boton" onClick={anotar}>
            Anotar mi peso
          </button>
        </section>
      </>
    );
  }

  return (
    <>
      <section className="franja" aria-label="Peso actual">
        <p>{!actual ? 'Tu peso' : actual.fecha === hoy ? 'Tu peso hoy' : `Tu peso el ${fechaCorta(actual.fecha, hoy)}`}</p>
        <Cifra texto={decimal(kg)} unidad="kg" />
        {actual && recientes.length > 1 && (
          <p>
            {diferenciaPeso(actual.kg - primero.kg)} que el {fechaCorta(primero.fecha, hoy)}
          </p>
        )}
      </section>
      <Cenefa />
      <section className="panel" aria-label="Anotar">
        <button type="button" className="boton" onClick={anotar}>
          Anotar mi peso
        </button>
        {recientes.length < 2 && <p className="suave">Cuando lo anotes otra vez, aquí sale la gráfica de cómo va cambiando.</p>}
      </section>
      {recientes.length > 1 && (
        <section className="panel">
          <h2>Últimos tres meses</h2>
          <GraficaPeso pesos={recientes} hoy={hoy} />
        </section>
      )}
      {lista.length > 0 && (
        <section className="panel">
          <h2>Lo que has anotado</h2>
          <ul className="filas">
            {lista
              .map((p, i) => ({ ...p, cambio: i > 0 ? p.kg - lista[i - 1].kg : null }))
              .reverse()
              .slice(0, todos ? undefined : POCOS)
              .map((p) => (
                <li key={p.fecha}>
                  <button type="button" className="fila" onClick={() => abrir({ que: 'peso', fecha: p.fecha })}>
                    <span className="fila-texto">
                      <span className="fila-titulo">{p.fecha.slice(0, 4) === hoy.slice(0, 4) ? nombreDia(p.fecha) : fechaCorta(p.fecha, hoy)}</span>
                      {p.cambio !== null && <span className="fila-nota">{diferenciaPeso(p.cambio)}</span>}
                    </span>
                    <span className="fila-monto">
                      {decimal(p.kg)} <small>kg</small>
                    </span>
                  </button>
                </li>
              ))}
          </ul>
          {lista.length > POCOS && (
            <button type="button" className="boton boton-suave" onClick={() => setTodos(!todos)}>
              {todos ? 'Ver menos' : `Ver los ${lista.length}`}
            </button>
          )}
        </section>
      )}
    </>
  );
}
