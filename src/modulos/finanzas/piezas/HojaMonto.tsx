import { useRef, useState, type ReactNode } from 'react';
import Hoja from '../../../piezas/Hoja';
import { MontoGrande, TeclasMonto, useMonto } from '../../../piezas/Monto';

interface Props {
  titulo: string;
  subtitulo?: ReactNode;
  /** Qué es el monto (se lee en voz alta) */
  etiqueta: string;
  inicial?: number;
  accion: string;
  /** Lo que falta o está mal, o '' si se puede guardar */
  revisar: (monto: number) => string;
  alGuardar: (monto: number) => void;
  alCerrar: () => void;
  /** Montos que se ponen con un toque */
  opciones?: { texto: string; monto: number }[];
  /** Va al lado del botón de guardar: «Quitar límite» */
  otro?: ReactNode;
  antes?: ReactNode;
  children?: ReactNode;
}

/** Una hoja que pide un solo monto: un límite, un aporte, un pago, el saldo de una cuenta. */
export default function HojaMonto({ titulo, subtitulo, etiqueta, inicial = 0, accion, revisar, alGuardar, alCerrar, opciones = [], otro, antes, children }: Props) {
  const escrito = useMonto(inicial);
  const [pidio, setPidio] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const { monto } = escrito;
  const error = pidio ? revisar(monto) : '';
  const guardar = () => {
    if (!revisar(monto)) return alGuardar(monto);
    setPidio(true);
    campo.current?.focus();
  };
  return (
    <Hoja
      titulo={titulo}
      subtitulo={subtitulo}
      alCerrar={alCerrar}
      foco={campo}
      aMedias={monto !== inicial}
      pie={
        <>
          <TeclasMonto escrito={escrito} />
          <div className="pie-fila">
            {otro}
            <button type="button" className="boton" onClick={guardar}>
              {accion}
            </button>
          </div>
        </>
      }
    >
      {antes}
      <MontoGrande etiqueta={etiqueta} campo={campo} escrito={escrito} alEnter={guardar} error={error} />
      {opciones.length > 0 && (
        <div className="opciones">
          {opciones.map((o) => (
            <button type="button" key={o.texto} className="opcion" aria-pressed={Math.round(monto) === Math.round(o.monto)} onClick={() => escrito.poner(o.monto)}>
              {o.texto}
            </button>
          ))}
        </div>
      )}
      {children}
    </Hoja>
  );
}
