import { COSA, PLATO, platoPropio, pon } from './trazos';
import type { Receta } from './receta';

/** Los dibujos de la Cocina, listos para poner en una pantalla. Los textos de adentro son siempre los de trazos.ts. */

export const Cosita = ({ dibujo, tamano = 38 }: { dibujo: string; tamano?: number }) => (
  <svg className="co-cosita" width={tamano} height={tamano} viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: COSA[dibujo] ?? COSA.libre }} />
);

export function Plato({ receta }: { receta: Pick<Receta, 'dibujo'> }) {
  const { dibujo } = receta;
  return (
    <svg className="co-plato" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="96" fill="var(--co-peltre)" stroke="var(--co-peltre-raya)" strokeWidth="5" />
      <circle cx="100" cy="100" r="77" fill="var(--co-peltre-luz)" stroke="var(--linea-fuerte)" strokeWidth="2.5" />
      <g dangerouslySetInnerHTML={{ __html: typeof dibujo === 'string' ? PLATO[dibujo] : platoPropio(dibujo) }} />
    </svg>
  );
}

/** Lo que se asoma en una coca del portacomidas. */
export function Asoma({ receta: { asoma, color } }: { receta: Receta }) {
  const paso = 300 / asoma.length;
  return (
    <svg viewBox="0 0 300 40" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g dangerouslySetInnerHTML={{ __html: asoma.map((d, i) => pon(d, paso * (i + 0.5), 21 + (i % 2) * 4, 0.72, ((i % 3) - 1) * 14)).join('') }} />
      <path d="M-40 31C-10 24 20 36 50 30S110 25 140 31S200 36 230 29S290 26 340 31V44H-40Z" fill={color} />
    </svg>
  );
}

const RAYA = 'var(--co-olla-raya)';
/** Dónde queda cada cosa que flota, desde el centro de la boca. */
const SITIOS = [[-62, -4], [0, 2], [60, -4], [-30, 8], [32, 8], [-88, 2], [86, 2], [0, -9], [-44, -10], [46, -11], [-20, 14], [20, 16]];
const LLAMAS = [118, 142, 166, 194, 218, 242];

const Cara = ({ y, escala }: { y: number; escala: number }) => (
  <g transform={`translate(180 ${y}) scale(${escala})`}>
    <g className="co-ojos-abiertos">
      <ellipse cx="-24" rx="6" ry="7.5" fill={RAYA} />
      <ellipse cx="24" rx="6" ry="7.5" fill={RAYA} />
      <circle cx="-22" cy="-3" r="2.2" fill="#fff" />
      <circle cx="26" cy="-3" r="2.2" fill="#fff" />
    </g>
    <path className="co-ojos-cerrados" d="M-31 1C-28-6-20-6-17 1M17 1C20-6 28-6 31 1" fill="none" stroke={RAYA} strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="-40" cy="13" rx="9" ry="6" fill="var(--co-mejilla)" opacity=".8" />
    <ellipse cx="40" cy="13" rx="9" ry="6" fill="var(--co-mejilla)" opacity=".8" />
    <path d="M-9 12C-5 19 5 19 9 12" fill="none" stroke={RAYA} strokeWidth="4" strokeLinecap="round" />
  </g>
);

const CuerpoSarten = () => (
  <g stroke={RAYA} strokeWidth="4" strokeLinejoin="round">
    <path d="M296 158L352 140C360 138 362 150 355 153L300 176Z" fill="var(--co-madera)" />
    <path d="M56 152C58 196 82 218 112 218H248C278 218 302 196 304 152Z" fill="var(--co-olla)" />
  </g>
);
const CuerpoOlla = () => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M74 118C44 112 44 148 74 144M286 118C316 112 316 148 286 144" fill="none" stroke={RAYA} strokeWidth="17" />
    <path d="M74 118C44 112 44 148 74 144M286 118C316 112 316 148 286 144" fill="none" stroke="var(--co-olla-luz)" strokeWidth="9" />
    <path d="M76 92V184C76 206 90 218 112 218H248C270 218 284 206 284 184V92Z" fill="var(--co-olla)" stroke={RAYA} strokeWidth="4" />
    <path d="M92 124V172" stroke="var(--co-olla-luz)" strokeWidth="7" />
  </g>
);

interface PropsOlla {
  sarten?: boolean;
  /** Los dibujos de lo que flota */
  flotan: readonly string[];
  /** El color de lo que hay adentro. null: vacía */
  color: string | null;
  fuego: boolean;
  tapada: boolean;
  /** Echa humo */
  caliente: boolean;
}

/** La olla en el fogón, o el sartén. `data-boca` dice a qué altura queda la boca, para que lo que se echa caiga adentro. */
export function Olla({ sarten, flotan, color, fuego, tapada, caliente }: PropsOlla) {
  const [cy, rx, ry] = sarten ? [152, 124, 27] : [92, 104, 24];
  const [izquierda, derecha] = [180 - rx, 180 + rx];
  return (
    <svg className={`co-fogon${tapada ? ' co-tapada' : ''}${caliente ? ' co-caliente' : ''}`} viewBox="0 0 360 280" preserveAspectRatio="xMidYMax meet" aria-hidden="true" data-boca={cy / 280}>
      <clipPath id="co-boca">
        <path d={`M${izquierda} ${cy}A${rx} ${ry} 0 0 0 ${derecha} ${cy}V-80H${izquierda}Z`} />
      </clipPath>
      <g transform="translate(0 246)" stroke="var(--co-metal-raya)">
        <rect x="24" y="0" width="312" height="30" rx="9" fill="var(--co-metal)" strokeWidth="3" />
        <path d="M96 0V-8H264V0" fill="none" strokeWidth="6" strokeLinejoin="round" />
      </g>
      {fuego &&
        LLAMAS.map((x, i) => (
          <g className="co-llama" key={x}>
            <path d={`M${x - 10} 244C${x - 14} 232 ${x - 3} 230 ${x} ${i % 2 ? 217 : 214}C${x + 3} 230 ${x + 14} 232 ${x + 10} 244Z`} fill="#4f9fd0" />
            <path d={`M${x - 5} 244C${x - 7} 237 ${x - 1} 236 ${x} 228C${x + 1} 236 ${x + 7} 237 ${x + 5} 244Z`} fill="#ffc44a" />
          </g>
        ))}
      <g className="co-cuerpo-olla">
        {sarten ? <CuerpoSarten /> : <CuerpoOlla />}
        <ellipse cx="180" cy={cy} rx={rx} ry={ry} fill="var(--co-adentro)" stroke={RAYA} strokeWidth="4" />
        <g clipPath="url(#co-boca)">
          {color && <ellipse className="co-liquido" cx="180" cy={cy + 6} rx={rx - 5} ry={ry - 5} fill={color} />}
          {flotan.map((d, i) => {
            const [x, y] = SITIOS[i % SITIOS.length];
            return (
              <g key={i} transform={`translate(${180 + x * (rx / 124)} ${cy + y})`}>
                <g className="co-flota" style={{ animationDelay: `-${i * 0.7}s` }} dangerouslySetInnerHTML={{ __html: pon(d, 0, 0, 0.7, ((i % 3) - 1) * 18) }} />
              </g>
            );
          })}
        </g>
        <path d={`M${izquierda} ${cy}A${rx} ${ry} 0 0 0 ${derecha} ${cy}`} fill="none" stroke={RAYA} strokeWidth="4" />
        {sarten ? <Cara y={193} escala={0.72} /> : <Cara y={158} escala={1} />}
        <g className="co-tapa" stroke={RAYA} strokeWidth="4">
          <path d={`M${izquierda - 8} ${cy}C${izquierda + 6} ${cy - 48} ${derecha - 6} ${cy - 48} ${derecha + 8} ${cy}A${rx + 8} ${ry} 0 0 1 ${izquierda - 8} ${cy}Z`} fill="var(--co-olla-luz)" />
          <path d={`M164 ${cy - 34}C164 ${cy - 56} 196 ${cy - 56} 196 ${cy - 34}`} fill="var(--co-madera)" />
        </g>
      </g>
      <g className="co-humo" transform={`translate(0 ${cy - 60})`}>
        <path d="M140 0C130-10 150-20 140-32" />
        <path d="M182-6C172-16 192-26 182-38" />
        <path d="M224 0C214-10 234-20 224-32" />
      </g>
    </svg>
  );
}

/** Los íconos que Avocado no tiene, con su mismo trazo. */
const TRAZOS = {
  olla: 'M4.5 10h15v6.5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3zM2.5 12.5h2M19.5 12.5h2M8 6.5c-1-1 1-2 0-3M12 6.5c-1-1 1-2 0-3M16 6.5c-1-1 1-2 0-3',
  bolsa: 'M5 8h14l1 12H4zM8.5 8V7a3.5 3.5 0 0 1 7 0v1',
  reloj: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2',
  agarre: 'M7 9l5-5 5 5M7 15l5 5 5-5',
  dado: 'M5 5h14v14H5zM9 9h.01M15 15h.01M15 9h.01M9 15h.01',
};
export type NombreTrazo = keyof typeof TRAZOS;
export const Trazo = ({ nombre, tamano = 24 }: { nombre: NombreTrazo; tamano?: number }) => (
  <svg className="icono" width={tamano} height={tamano} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d={TRAZOS[nombre]} />
  </svg>
);
