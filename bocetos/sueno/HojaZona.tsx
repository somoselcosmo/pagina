/* Medir una zona, y verla mes por mes. La otra hoja escoge cuáles se siguen. */
import { useRef, useState } from 'react';
import { cifra } from '../../src/modulos/salud/cuentas';
import { useAncho } from '../../src/modulos/salud/Dibujo';
import { MasMenos } from '../../src/modulos/salud/piezas';
import Hoja from '../../src/piezas/Hoja';
import { useSueno } from './contexto';
import { MESES_ZONA, ZONA, ZONAS, type Zona } from './zonas';

function Meses({ l }: { l: number[] }) {
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const [min, max] = [Math.min(...l), Math.max(...l)];
  const p = l.map((n, i) => ({ n, x: 22 + (i * (w - 44)) / (l.length - 1), y: 74 - ((n - min) / Math.max(2, max - min)) * 44 }));
  return (
    <div ref={caja} className="so-meses" role="img" aria-label={l.map((n, i) => `${MESES_ZONA[i]}, ${cifra(n)}`).join('; ')}>
      {w > 0 && <svg width={w} height="104" aria-hidden="true"><path pathLength="1" d={`M${p.map((q) => `${q.x} ${q.y}`).join('L')}`} />{p.map((q, i) => <g key={i} className={i === l.length - 1 ? 'yo' : ''}><circle cx={q.x} cy={q.y} r="4" /><text x={q.x} y={q.y - 12} textAnchor="middle">{cifra(q.n)}</text><text className="mes" x={q.x} y="100" textAnchor="middle">{MESES_ZONA[i]}</text></g>)}</svg>}
    </div>
  );
}
export function HojaZona({ z, alCerrar }: { z: Zona; alCerrar: () => void }) {
  const { medidas, ponerZona } = useSueno();
  const l = medidas[z];
  const [n, setN] = useState(l?.at(-1) ?? ZONA[z].hoy);
  return (
    <Hoja titulo={ZONA[z].titulo} subtitulo="En centímetros" clase="modulo-salud sa-letra" alCerrar={alCerrar} pie={<button type="button" className="boton" onClick={() => { ponerZona(z, n); alCerrar(); }}>Guardar {cifra(n)} cm</button>}>
      <MasMenos n={n} de="cm" que="medio centímetro" paso={0.5} min={10} max={200} alCambiar={setN} />
      {l && l.length > 1 && <Meses l={[...l.slice(0, -1), n]} />}
      <p className="so-dicho">{ZONA[z].donde}</p>
      <p className="sa-bajo">{['brazo', 'antebrazo', 'muslo', 'pantorrilla'].includes(z) ? 'Siempre del mismo lado, sin haber hecho ejercicio antes y sin apretar el metro.' : 'Sin haber hecho ejercicio antes y sin apretar el metro.'}</p>
    </Hoja>
  );
}
export function HojaZonas({ alCerrar }: { alCerrar: () => void }) {
  const { zonas, conZonas } = useSueno();
  const [ve, setVe] = useState<readonly Zona[]>(zonas);
  return (
    <Hoja titulo="¿Qué quieres seguir?" subtitulo="Escoge las que te importan" clase="modulo-salud sa-letra" alCerrar={alCerrar} pie={<button type="button" className="boton" disabled={!ve.length} onClick={() => { conZonas(ve); alCerrar(); }}>Listo</button>}>
      <div className="so-zonas">{ZONAS.map((z) => <button type="button" key={z} aria-pressed={ve.includes(z)} onClick={() => setVe(ZONAS.filter((o) => (o === z ? !ve.includes(z) : ve.includes(o))))}>{ZONA[z].titulo}</button>)}</div>
      <p className="sa-bajo">Si quitas una, lo que ya mediste no se borra. Te conviene dejar la cintura: ayuda a saber si lo que crece es músculo.</p>
    </Hoja>
  );
}
