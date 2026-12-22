import { useRef, useState } from 'react';
import { dinero } from '../../base/formato';
import Hoja from '../../piezas/Hoja';
import { MontoGrande, TeclasMonto } from '../../piezas/Monto';
import Segmento from '../../piezas/Segmento';
import { avanceDeuda, avanceMeta } from './cuentas';
import type { Deuda, Meta } from './tipos';

/** Las tres hojas que solo piden un monto: límite, aporte y pago. */

export function HojaLimite({ categoria, limite, alGuardar, alCerrar }: { categoria: string; limite: number; alGuardar: (v: number) => void; alCerrar: () => void }) {
  const [monto, setMonto] = useState(Math.round(limite));
  const [error, setError] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const cambiar = (v: number) => {
    setMonto(v);
    setError('');
  };
  const guardar = () => (monto > 0 ? alGuardar(monto === Math.round(limite) ? limite : monto) : setError('Escribe cuánto quieres gastar al mes.'));
  return (
    <Hoja
      titulo={`Límite de ${categoria}`}
      subtitulo="Es el mismo todos los meses."
      alCerrar={alCerrar}
      foco={campo}
      aMedias={monto !== Math.round(limite)}
      pie={
        <>
          <TeclasMonto valor={monto} alCambiar={cambiar} />
          <div className="pie-fila">
            {limite > 0 && (
              <button type="button" className="boton boton-suave" onClick={() => alGuardar(0)}>
                Quitar límite
              </button>
            )}
            <button type="button" className="boton" onClick={guardar}>
              Guardar límite
            </button>
          </div>
        </>
      }
    >
      <MontoGrande etiqueta="Límite al mes, en pesos" campo={campo} valor={monto} alCambiar={cambiar} alEnter={guardar} error={error} />
    </Hoja>
  );
}

const SENTIDOS = [
  { valor: 'aportar', texto: 'Aportar' },
  { valor: 'retirar', texto: 'Retirar' },
] as const;

/** Poner o sacar plata de una meta. Un retiro se guarda como aporte negativo. */
export function HojaAporte({ meta, hoy, retirar, alGuardar, alCerrar }: { meta: Meta; hoy: string; retirar?: boolean; alGuardar: (monto: number) => void; alCerrar: () => void }) {
  const [sentido, setSentido] = useState<'aportar' | 'retirar'>(retirar ? 'retirar' : 'aportar');
  const [monto, setMonto] = useState(0);
  const [error, setError] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const a = avanceMeta(meta, hoy);
  const cambiar = (v: number) => {
    setMonto(v);
    setError('');
  };
  const guardar = () => {
    if (monto <= 0) setError(sentido === 'aportar' ? 'Escribe cuánto apartas.' : 'Escribe cuánto sacas.');
    else if (sentido === 'retirar' && monto > a.ahorrado) setError(`Solo hay ${dinero(a.ahorrado)} en esta meta.`);
    else alGuardar(sentido === 'aportar' ? monto : -monto);
  };
  return (
    <Hoja
      titulo={meta.nombre}
      subtitulo={`Llevas ${dinero(a.ahorrado)} de ${dinero(meta.objetivo)}.`}
      alCerrar={alCerrar}
      foco={campo}
      aMedias={monto > 0}
      pie={
        <>
          <TeclasMonto valor={monto} alCambiar={cambiar} />
          <button type="button" className="boton" onClick={guardar}>
            {sentido === 'aportar' ? 'Anotar aporte' : 'Anotar retiro'}
          </button>
        </>
      }
    >
      <Segmento
        etiqueta="Qué vas a anotar"
        opciones={SENTIDOS}
        valor={sentido}
        alCambiar={(v) => {
          setSentido(v);
          setError('');
        }}
      />
      <MontoGrande etiqueta="Monto en pesos" campo={campo} valor={monto} alCambiar={cambiar} alEnter={guardar} error={error} />
    </Hoja>
  );
}

export function HojaPago({ deuda, alGuardar, alCerrar }: { deuda: Deuda; alGuardar: (monto: number) => void; alCerrar: () => void }) {
  const [monto, setMonto] = useState(0);
  const [error, setError] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const { falta } = avanceDeuda(deuda);
  const cambiar = (v: number) => {
    setMonto(v);
    setError('');
  };
  const guardar = () => {
    if (monto <= 0) setError('Escribe cuánto se pagó.');
    // Con centavos traídos de otra app, «todo» se ve redondeado: se guarda exacto.
    else if (monto === Math.round(falta)) alGuardar(falta);
    else if (monto > falta) setError(`Solo faltan ${dinero(falta)}.`);
    else alGuardar(monto);
  };
  return (
    <Hoja
      titulo={deuda.tipo === 'debo' ? `Pago a ${deuda.nombre}` : `Pago de ${deuda.nombre}`}
      subtitulo={`Faltan ${dinero(falta)}.`}
      alCerrar={alCerrar}
      foco={campo}
      aMedias={monto > 0}
      pie={
        <>
          <TeclasMonto valor={monto} alCambiar={cambiar} />
          <button type="button" className="boton" onClick={guardar}>
            Anotar pago
          </button>
        </>
      }
    >
      <MontoGrande etiqueta="Monto en pesos" campo={campo} valor={monto} alCambiar={cambiar} alEnter={guardar} error={error} />
      <div className="opciones">
        <button type="button" className="opcion" aria-pressed={monto === Math.round(falta)} onClick={() => cambiar(Math.round(falta))}>
          Todo: {dinero(falta)}
        </button>
      </div>
    </Hoja>
  );
}
