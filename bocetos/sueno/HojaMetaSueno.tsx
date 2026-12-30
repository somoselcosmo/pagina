/* Cuánto quiere dormir y a qué hora se levanta: de ahí sale a qué hora dormirse. */
import { useState } from 'react';
import { Fuente } from '../../src/modulos/salud/piezas';
import Hoja from '../../src/piezas/Hoja';
import Icono from '../../src/piezas/Icono';
import { useSueno } from './contexto';
import { hm, hora } from './cuentas';
import { CDC } from './Dormir';
import LaHora from './LaHora';

const [PASO, MIN, MAX] = [15, 300, 600];
export default function HojaMetaSueno({ alCerrar }: { alCerrar: () => void }) {
  const { meta, levanta, conMeta } = useSueno();
  const [x, setX] = useState({ meta, levanta });
  const va = (d: number) => setX({ ...x, meta: Math.min(MAX, Math.max(MIN, x.meta + d * PASO)) });
  return (
    <Hoja
      titulo="Tu meta de sueño"
      subtitulo="Lo que quieres dormir cada noche"
      clase="modulo-salud sa-letra"
      alCerrar={alCerrar}
      pie={<button type="button" className="boton" onClick={() => { conMeta(x.meta, x.levanta); alCerrar(); }}>Guardar</button>}
    >
      <div className="sa-masmenos">
        <button type="button" onClick={() => va(-1)} disabled={x.meta <= MIN} aria-label="Quitar 15 minutos"><Icono nombre="menos" grosor={2.4} /></button>
        <p aria-live="polite"><b>{hm(x.meta)}</b></p>
        <button type="button" onClick={() => va(1)} disabled={x.meta >= MAX} aria-label="Sumar 15 minutos"><Icono nombre="mas" grosor={2.4} /></button>
      </div>
      <p className="sa-bajo">Para adultos, lo recomendado son 7 horas o más.</p>
      <div className="so-horas">
        <LaHora titulo="Me levanto a las" min={x.levanta} alCambiar={(m) => setX({ ...x, levanta: m })} />
        <div className="so-la-hora quieta" aria-live="polite"><span>Entonces, dormirme antes de</span><b>{hora(x.levanta - x.meta)}</b></div>
      </div>
      <Fuente de={CDC} />
    </Hoja>
  );
}
