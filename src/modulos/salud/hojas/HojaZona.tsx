/* Medir una zona del cuerpo, y verla mes por mes. */
import { useRef, useState } from 'react';
import { fechaCercana, mesCorto, mesDe } from '../../../base/fechas';
import Hoja from '../../../piezas/Hoja';
import Pie from '../../../piezas/Pie';
import { borrarZona, medirZona } from '../cambios';
import { useSalud } from '../contexto';
import { cifra } from '../cuentas';
import { useAncho } from '../Dibujo';
import { MasMenos } from '../piezas';
import { TOPE, type Zona } from '../tipos';
import { comoVan, ZONA, type UnaVez } from '../zonas';

/** Los meses que caben en una línea. */
const CABEN = 5;

export default function HojaZona({ zona, borrador, alCerrar }: { zona: Zona; borrador?: number; alCerrar: () => void }) {
  const { datos, hoy, cambiar, dejar } = useSalud();
  const { titulo, donde, deUnLado, empieza } = ZONA[zona];
  // Como estaba al abrir, aunque se borre.
  const [l] = useState(() => comoVan(datos.cuerpo)[zona]?.l ?? []);
  const ultima = l.at(-1);
  const [primero] = useState(ultima?.cm ?? empieza);
  const [n, setN] = useState(borrador ?? primero);
  const guardar = async () => {
    if (await cambiar((d) => medirZona(d, hoy, zona, n), `${titulo}: quedó en ${cifra(n)} cm`)) alCerrar();
  };
  const quitar = async () => {
    if (await cambiar((d) => borrarZona(d, ultima!.fecha, zona), 'Quedó borrada')) alCerrar();
  };
  const cerrar = () => {
    if (n !== primero) dejar({ que: 'zona', zona, borrador: n });
    alCerrar();
  };
  // Un punto por mes: el último de cada uno, con lo de hoy.
  const meses = [...new Map([...l.filter((v) => v.fecha !== hoy), { fecha: hoy, cm: n }].map((v) => [mesDe(v.fecha), v])).values()].slice(-CABEN);
  return (
    <Hoja
      titulo={titulo}
      subtitulo={ultima ? `La última, ${cifra(ultima.cm)} cm. ${fechaCercana(ultima.fecha, hoy)}` : 'En centímetros'}
      clase="modulo-salud sa-letra"
      alCerrar={cerrar}
      aMedias={n !== primero}
      pie={<Pie texto={`Guardar ${cifra(n)} cm`} alGuardar={guardar} eliminar={ultima && { etiqueta: 'Borrar la última', accion: quitar }} />}
    >
      <MasMenos n={n} de="cm" que="medio centímetro" paso={0.5} min={TOPE.zona[0]} max={TOPE.zona[1]} alCambiar={setN} />
      {meses.length > 1 && <Meses l={meses} />}
      <p className="so-dicho">{donde}</p>
      <p className="sa-bajo">{deUnLado ? 'Siempre del mismo lado, sin' : 'Sin'} haber hecho ejercicio antes y sin apretar el metro.</p>
    </Hoja>
  );
}

function Meses({ l }: { l: UnaVez[] }) {
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const [min, max] = [Math.min(...l.map((v) => v.cm)), Math.max(...l.map((v) => v.cm))];
  const p = l.map((v, i) => ({ ...v, x: 22 + (i * (w - 44)) / (l.length - 1), y: 74 - ((v.cm - min) / Math.max(2, max - min)) * 44 }));
  return (
    <div ref={caja} className="so-meses" role="img" aria-label={l.map((v) => `${mesCorto(v.fecha)}, ${cifra(v.cm)}`).join('; ')}>
      {w > 0 && (
        <svg width={w} height="104" aria-hidden="true">
          <path pathLength="1" d={`M${p.map((q) => `${q.x} ${q.y}`).join('L')}`} />
          {p.map((q, i) => (
            <g key={q.fecha} className={i === l.length - 1 ? 'yo' : ''}>
              <circle cx={q.x} cy={q.y} r="4" />
              <text x={q.x} y={q.y - 12} textAnchor="middle">
                {cifra(q.cm)}
              </text>
              <text className="mes" x={q.x} y="100" textAnchor="middle">
                {mesCorto(q.fecha)}
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
