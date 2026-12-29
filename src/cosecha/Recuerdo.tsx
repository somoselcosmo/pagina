import { useEffect, useRef } from 'react';
import { useCajon } from '../base/cajon';
import { mayuscula } from '../base/fechas';
import { useGuardar } from '../piezas/avisos';
import Icono from '../piezas/Icono';
import type { DeCosecha } from './cargar';
import { conSuNombre, mesSolo, nombreDe } from './cuentas';
import Encima from './Encima';
import { useCabe } from './escenas';
import { Frasco, Papel, Tapa } from './Frasco';
import { conFrasco, cosecha, frascoDe } from './guardado';

/** Al año: el frasco se abre solo y sale el papel con lo que se escribió. */
export default function Recuerdo({ mes, x, y, alCerrar, alVerTodo }: DeCosecha & { alVerTodo: () => void }) {
  const [d, guardar] = [useCajon(cosecha), useGuardar({ seguidos: true })];
  const f = frascoDe(d, mes);
  const caja = useRef<HTMLDivElement>(null);
  const H = useCabe(caja, 350, 300, 520);
  useEffect(() => {
    // Ya volvió: no se anuncia otra vez. En la repisa sigue estando.
    if (!frascoDe(cosecha.valor(), mes)?.revisto) void guardar(() => cosecha.cambiar((q) => conFrasco(q, mes, { revisto: true })));
  }, [mes, guardar]);
  const tapa = `${mayuscula(mesSolo(mes))} ${mes.slice(0, 4)}`;
  // El papel sale del todo: por debajo apenas tapa la boca del frasco.
  const s = Math.min(0.78, (H - 178) / 274);
  return (
    <Encima titulo="Hace un año guardaste esto" x={x} y={y} clase="cs-recuerdo" alCerrar={alCerrar}>
      <header className="cs-arriba">
        <span className="cs-hueco" />
        <button type="button" className="boton-icono" onClick={alCerrar} aria-label="Cerrar">
          <Icono nombre="cerrar" />
        </button>
      </header>
      <section className="aqui">
        <div className="cs-titulo">
          <h2>Hace un año</h2>
          <p>{f && conSuNombre(mes, nombreDe(f))}</p>
        </div>
        <div className="cs-mesa" ref={caja}>
          <svg viewBox={`0 0 350 ${H}`} preserveAspectRatio="xMidYMax meet" role="img" aria-label={`Escribiste: ${f?.frase ?? ''}`}>
            <g transform={`translate(${175 - 150 * s} ${H - 326 * s - 2}) scale(${s})`}>
              <Frasco capas={f?.foto?.capas ?? []} tapa={tapa} sinTapa />
              <g className="cs-tapa cs-se-quita">
                <Tapa>{tapa}</Tapa>
              </g>
            </g>
            <g className="cs-sale">
              <g transform={`translate(${175 - 150 * 1.24} ${H - 274 * s - 199}) scale(1.24)`}>
                <Papel frase={f?.frase ?? ''} y={96} />
              </g>
            </g>
          </svg>
        </div>
      </section>
      <div className="cs-abajo">
        <p className="cs-nota">Lo escribiste cuando guardaste {mesSolo(mes)}. Sigue en tu repisa.</p>
        <button type="button" className="boton" onClick={alCerrar}>
          Volver a taparlo
        </button>
        <div className="cs-pie">
          <button type="button" className="enlace" onClick={alVerTodo}>
            Ver todo ese {mesSolo(mes)}
          </button>
        </div>
      </div>
    </Encima>
  );
}
