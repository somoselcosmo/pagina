import { useId, type ReactNode, type Ref } from 'react';
import { cuantos } from '../base/formato';
import { modulo } from '../modulos/catalogo';
import { Petalos } from '../modulos/dibujos/Flor';
import type { Foto } from './guardado';
import { MIELES } from './mieles';

/* Los dibujos de la cosecha: el frasco, su puesto vacío y la matera de la semilla. Van dentro de un <svg>, con los colores de cosecha.css. */

/** Dónde empieza la miel, desde la tapa */
export const ARRIBA = 84;
/** El alto del frasco en la repisa */
export const ALTO = 326;

function partir(t: string, cabe: number): string[] {
  const l = [''];
  for (const p of t.split(' ')) {
    const junto = `${l.at(-1)} ${p}`.trim();
    if (junto.length > cabe && l.at(-1)) l.push(p);
    else l[l.length - 1] = junto;
  }
  return l;
}
/** En dos renglones, o más, si no cabe en uno. Parejos: que no quede una palabra sola abajo. */
export function renglones(t: string, cabe: number): string[] {
  let l = partir(t, cabe);
  for (let menos = cabe - 1; menos > 5; menos--) {
    const otra = partir(t, menos);
    if (otra.length > l.length || otra.some((x) => x.length > menos)) break;
    l = otra;
  }
  return l;
}

const cuerpo = (H: number) => `M64 52H236C262 52 278 68 278 94V${H - 45}C278 ${H - 21} 262 ${H - 7} 238 ${H - 7}H62C38 ${H - 7} 22 ${H - 21} 22 ${H - 45}V94C22 68 38 52 64 52Z`;

/** Cada módulo, una capa: más alta entre más días. Todas alcanzan para su letrero. */
function capasEn(capas: Foto['capas'], H: number) {
  const abajo = H - 18;
  const [alto, total, piso] = [abajo - ARRIBA, capas.reduce((s, c) => s + c.dias, 0), capas.length > 1 ? 23 : 0];
  let y = abajo;
  return capas.map((c, i) => {
    const h = piso + ((alto - piso * capas.length) * c.dias) / total;
    y -= h;
    return { ...c, y, h, color: MIELES[i % MIELES.length], onda: i % 2 ? 3 : -3 };
  });
}

/** El papel pegado al frasco, con la frase. */
export function Papel({ frase, y = 0 }: { frase: string; y?: number }) {
  const l = renglones(frase || 'Aquí va tu frase', 20).slice(0, 5);
  return (
    <g transform={`rotate(-2 150 ${y})`}>
      <rect className="cs-papel" x="44" y={y - 76} width="212" height="152" rx="8" />
      {l.map((t, i) => (
        <text key={i} className={`cs-papel-letra${frase ? '' : ' vacia'}`} x="150" y={y + 8 + (i - (l.length - 1) / 2) * 28}>
          {t}
        </text>
      ))}
    </g>
  );
}

interface Props {
  capas: Foto['capas'];
  alto?: number;
  /** Con el nombre de cada módulo y sus días */
  textos?: boolean;
  tapa: string;
  /** La frase pegada. '' deja el papel vacío; sin decirla, no hay papel */
  papel?: string;
  /** El `clip-path` por donde va subiendo la miel, mientras se sirve */
  nivel?: string;
  /** Lo que cae adentro */
  children?: ReactNode;
  laTapa?: Ref<SVGGElement>;
  sinTapa?: boolean;
}

/** Un frasco de miel. Mide 300 de ancho. */
export function Frasco({ capas, alto: H = ALTO, textos, tapa, papel, nivel, children, laTapa, sinTapa }: Props) {
  const id = useId();
  const van = capasEn(capas, H);
  return (
    <>
      <defs>
        <clipPath id={`${id}a`}>
          <path d={cuerpo(H)} transform={`translate(150 ${H / 2 + 22}) scale(.955) translate(-150 ${-H / 2 - 22})`} />
        </clipPath>
      </defs>
      <ellipse className="cs-sombra" cx="150" cy={H - 4} rx="136" ry="6" />
      <path className="cs-vidrio" d={cuerpo(H)} />
      <g clipPath={`url(#${id}a)`}>
        {children}
        <g clipPath={nivel}>
          {van.length ? (
            van.toReversed().map(({ id: de, dias, y, h, color, onda }) => (
              <g key={de} className="cs-capa">
                <path d={`M10 ${y}Q80 ${y - onda} 150 ${y}T290 ${y}V${H}H10Z`} fill={color} />
                {textos && (
                  <>
                    <text x="46" y={y + h / 2 + 5.5}>
                      {modulo(de).nombre}
                    </text>
                    <text className="cs-dias" x="258" y={y + h / 2 + 5.5}>
                      {cuantos(dias, 'día', 'días')}
                    </text>
                  </>
                )}
              </g>
            ))
          ) : (
            <path d={`M10 ${ARRIBA}Q80 ${ARRIBA - 3} 150 ${ARRIBA}T290 ${ARRIBA}V${H}H10Z`} fill={MIELES[1]} />
          )}
        </g>
      </g>
      <path className="cs-luz" d={`M34 100V${H * 0.6}M34 ${H * 0.6 + 18}V${H * 0.6 + 24}`} />
      {papel !== undefined && <Papel frase={papel} y={H / 2 + 34} />}
      {!sinTapa && (
        <g className="cs-tapa" ref={laTapa}>
          <Tapa>{tapa}</Tapa>
        </g>
      )}
    </>
  );
}
export const Tapa = ({ children }: { children: string }) => (
  <>
    <rect className="cs-tapa1" x="52" y="8" width="196" height="42" rx="10" />
    <path className="cs-tapa2" d="M52 40H248V40Q248 50 238 50H62Q52 50 52 40Z" />
    <text x="150" y="32">
      {children}
    </text>
  </>
);

/** El sitio de un mes que no tiene frasco. `lleno`, de 0 a 1: el del mes que va corriendo se está llenando. */
export function Puesto({ mes, lleno = 0 }: { mes: string; lleno?: number }) {
  const id = useId();
  const y = 316 - 230 * Math.min(1, lleno);
  return (
    <g className="cs-puesto">
      {lleno > 0 && (
        <>
          <defs>
            <clipPath id={`${id}p`}>
              <path d="M64 58H236C258 58 272 72 272 94V281C272 301 258 313 238 313H62C42 313 28 301 28 281V94C28 72 42 58 64 58Z" />
            </clipPath>
          </defs>
          <path className="cs-llenando" clipPath={`url(#${id}p)`} d={`M20 ${y}Q85 ${y - 9} 150 ${y}T280 ${y}V320H20Z`} />
        </>
      )}
      <path className="cs-raya" d="M64 52H236C262 52 278 68 278 94V281C278 305 262 319 238 319H62C38 319 22 305 22 281V94C22 68 38 52 64 52ZM62 10H238Q248 10 248 20V52H52V20Q52 10 62 10Z" />
      <text x="150" y="204">
        {mes}
      </text>
    </g>
  );
}

/** Cuánto ha crecido la semilla. `flor`: ya abrió */
export type Crecida = 'tierra' | 'brote' | 'planta' | 'flor';
/** La matera de la semilla: cabe en 120 de ancho y 150 de alto, parada en 0. */
export function Matera({ con, crece }: { con: Crecida; crece?: boolean }) {
  const alto = { tierra: 0, brote: 80, planta: 98, flor: 116 }[con];
  return (
    <>
      <ellipse className="cs-sombra" cx="60" cy="-2" rx="42" ry="4" />
      {alto > 0 && (
        <g key={con} className={crece ? 'cs-brota' : undefined}>
          <path className="cs-tallo" d={`M60-62Q56-${alto - 14} 60-${alto}`} />
          <path className="cs-hoja-verde" d={`M60-${alto - 8}q16-3 20-18q-18-1-20 18${con === 'brote' ? '' : `M60-${alto - 20}q-16-2-20-16q18-2 20 16`}`} />
          {con === 'flor' && (
            <g transform="translate(60 -122) scale(.62)">
              <Petalos forma="cinco" color="rosado" />
            </g>
          )}
        </g>
      )}
      <path className="cs-matera" d="M22-54H98L88-8Q86-2 80-2H40Q34-2 32-8Z" />
      <rect className="cs-matera" x="15" y="-64" width="90" height="15" rx="5" />
    </>
  );
}
