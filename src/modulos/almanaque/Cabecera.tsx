import type { ReactNode } from 'react';
import { nombreMes, sumarMeses } from '../../base/fechas';
import Icono from '../../piezas/Icono';
import Carton from './Carton';
import { useAlmanaque } from './contexto';

export function Cabeza({ titulo }: { titulo: string }) {
  const { volver, abrir } = useAlmanaque();
  return (
    <header className="cabeza">
      <button type="button" className="boton-icono" onClick={volver} aria-label="Volver">
        <Icono nombre="atras" />
      </button>
      <h1>{titulo}</h1>
      <button type="button" className="boton-icono" onClick={() => abrir({ que: 'sellos' })} aria-label="Quién pone su sello, y el aviso">
        <Icono nombre="ajustes" />
      </button>
    </header>
  );
}

/** El cartón con el dibujo del mes y la tira de donde cuelga el taco. Al tocar el mes, se ve completo. */
export default function Cabecera({ mes, enMes, alCambiarMes, lado }: { mes: string; enMes: boolean; alCambiarMes: (mes: string) => void; lado?: ReactNode }) {
  const { ir } = useAlmanaque();
  const otro = (n: number, texto: string, icono: 'atras' | 'adelante') => (
    <button type="button" className="boton-icono" onClick={() => alCambiarMes(sumarMeses(mes, n))} aria-label={texto}>
      <Icono nombre={icono} tamano={20} />
    </button>
  );
  return (
    <>
      <div className="al-carton">
        <Carton mes={Number(mes.slice(5))} />
        <Cabeza titulo="El almanaque" />
      </div>
      <div className="al-tira">
        {enMes ? otro(-1, 'Mes anterior', 'atras') : <i className="al-grapa" />}
        <button type="button" className="al-mes" aria-expanded={enMes} onClick={() => ir(enMes ? 'hoja' : 'mes')}>
          {nombreMes(mes).replace(' de ', ' ')}
          <Icono nombre="abrir" tamano={18} grosor={2.8} />
        </button>
        {enMes ? otro(1, 'Mes siguiente', 'adelante') : (lado ?? <i className="al-grapa" />)}
      </div>
    </>
  );
}
