import { useRef, useState, type ReactNode } from 'react';
import { quieto } from './Corazon';
import type { Dolor, Lado } from './datos';
import { Curita } from './dibujos';

export interface Sitio {
  lado: Lado;
  x: number;
  y: number;
  que: string;
}

/** Qué parte del cuerpo quedó debajo del dedo. De frente, la derecha de uno queda a la izquierda del dibujo. */
function parte(lado: Lado, x: number, y: number): string {
  const derecha = (lado === 'frente') === x < 100;
  const de = (la: string, a = true) => `${la} ${a ? (derecha ? 'derecha' : 'izquierda') : derecha ? 'derecho' : 'izquierdo'}`;
  const [centro, frente] = [Math.abs(x - 100), lado === 'frente'];
  if (y < 78) return 'La cabeza';
  if (y < 96 && centro < 24) return frente ? 'La garganta' : 'El cuello';
  if (centro > 40 && y < 236) return y < 112 ? de('El hombro', false) : y > 206 ? de('La mano') : y > 148 && y < 172 ? de('El codo', false) : de('El brazo', false);
  if (y < 142) return frente ? 'El pecho' : 'La espalda alta';
  if (y < 194) return frente ? 'La barriga' : 'La espalda baja';
  if (y < 222) return 'La cadera';
  if (y < 266) return de('El muslo', false);
  if (y < 298) return de('La rodilla');
  return y < 340 ? de(frente ? 'La pierna' : 'La pantorrilla') : de('El pie', false);
}

const zapato = <><path className="s-tenis" d="M95 338V361H66C58 361 57 353 63 349L77 338Z" /><path className="s-suela" d="M62 361H95" /></>;

export const Muneco = ({ lado, children }: { lado: Lado; children?: ReactNode }) => (
  <svg className="s-cuerpo" viewBox="0 0 200 372" aria-hidden="true">
    <g className="s-piel">
      <path className="s-hueso" d="M68 116C56 146 47 178 40 210M132 116C144 146 153 178 160 210" strokeWidth="26" />
      <path className="s-hueso" d="M82 212L79 344M118 212L121 344" strokeWidth="33" />
      <path d="M70 99C84 91 116 91 130 99C143 106 144 128 138 150C134 170 138 188 136 208C134 222 66 222 64 208C62 188 66 170 62 150C56 128 57 106 70 99Z" />
      <rect x="87" y="72" width="26" height="34" rx="10" />
      <ellipse cx="100" cy="47" rx="37" ry="38" />
      <path className="s-pantaloneta" d="M65 192H135L139 254H106L100 226L94 254H61Z" />
      {zapato}
      <g transform="matrix(-1 0 0 1 200 0)">{zapato}</g>
    </g>
    <g className="s-rasgos">
      {lado === 'frente' ? (
        <>
          <path className="s-pelo" d="M63 44C58 18 78 6 101 6S142 18 137 44C130 38 126 30 122 24C108 34 82 34 72 30C70 36 67 40 63 44Z" />
          <circle cx="87" cy="50" r="4" />
          <circle cx="113" cy="50" r="4" />
          <path d="M91 62C95 68 105 68 109 62M100 170h.01M70 192H130" />
        </>
      ) : (
        <>
          <path className="s-pelo" d="M63 48C58 20 78 6 100 6S142 20 137 48C136 66 124 74 100 74S64 66 63 48Z" />
          <path d="M100 112V182M82 122C88 128 90 138 86 146M118 122C112 128 110 138 114 146" />
        </>
      )}
    </g>
    {children}
  </svg>
);

/** El cuerpo: se toca donde duele, y ahí queda una curita. */
export default function Cuerpo({ sitio, alPoner }: { sitio?: Sitio; alPoner: (s: Sitio) => void }) {
  const [lado, setLado] = useState<Lado>(sitio?.lado ?? 'frente');
  const dibujo = useRef<HTMLButtonElement>(null);
  const voltear = () => {
    const sigue = lado === 'frente' ? 'espalda' : 'frente';
    if (quieto()) return setLado(sigue);
    dibujo.current!.animate([{ transform: 'none' }, { transform: 'rotateY(90deg)' }], { duration: 130, easing: 'ease-in' }).finished.then(() => {
      setLado(sigue);
      dibujo.current?.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
    });
  };
  return (
    <div className="s-toca">
      <span>{lado === 'frente' ? 'Derecha' : 'Izquierda'}</span>
      <button
        type="button"
        ref={dibujo}
        aria-label={`El cuerpo, ${lado === 'frente' ? 'de frente' : 'de espaldas'}. Toca donde te duele`}
        onClick={(e) => {
          const p = new DOMPoint(e.clientX, e.clientY).matrixTransform((e.currentTarget.firstElementChild as SVGSVGElement).getScreenCTM()!.inverse());
          const enPiel = document.elementsFromPoint(e.clientX, e.clientY).some((x) => x.closest('.s-piel'));
          if (enPiel) alPoner({ lado, x: Math.round(p.x), y: Math.round(p.y), que: parte(lado, p.x, p.y) });
        }}
      >
        <Muneco lado={lado}>
          {sitio?.lado === lado && (
            <g transform={`translate(${sitio.x} ${sitio.y})`} key={`${sitio.x} ${sitio.y}`}>
              <g className="s-pega"><Curita gira={((sitio.x * 7 + sitio.y) % 50) - 25} /></g>
            </g>
          )}
        </Muneco>
      </button>
      <span>{lado === 'frente' ? 'Izquierda' : 'Derecha'}</span>
      <button type="button" className="boton boton-suave boton-corto" onClick={voltear}>{lado === 'frente' ? 'Ver la espalda' : 'Ver el frente'}</button>
      {!sitio && <p className="suave">Toca donde te duele y pon una curita.</p>}
    </div>
  );
}

export const Curitas = ({ dolores, lado, despega }: { dolores: readonly Dolor[]; lado: Lado; despega?: string }) =>
  dolores.map((d) => d.sitio?.lado === lado && (
    <g key={d.id} transform={`translate(${d.sitio.x} ${d.sitio.y}) scale(1.250)`}><g className={d.id === despega ? 's-despega' : 's-pega'}><Curita gira={((d.sitio.x * 7 + d.sitio.y) % 50) - 25} /></g></g>
  ));
