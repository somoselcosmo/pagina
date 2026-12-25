import type { CSSProperties } from 'react';
import { CLIMAS, escena } from './cielo';
import Cometa from './Cometa';
import Paisaje from './Paisaje';

/** De la punta a la orilla, por dónde va cada varilla. */
const VARILLAS = ['M160 26C76 28 20 74 14 142', 'M160 26C116 42 82 86 72 142', 'M160 26C144 50 133 94 131 142', 'M160 26C176 50 187 94 189 142', 'M160 26C204 42 238 86 248 142', 'M160 26C244 28 300 74 306 142'];
const vuelta = (d: string) => {
  const [x, y, a, b, c, e, f, g] = d.match(/-?[\d.]+/g)!.map(Number);
  return { de: `${f} ${g}`, curva: `C${c} ${e} ${a} ${b} ${x} ${y}`, x: f };
};
const GAJOS = VARILLAS.slice(0, -1).map((v, i) => {
  const [a, b] = [vuelta(v), vuelta(VARILLAS[i + 1])];
  return `${v}Q${(a.x + b.x) / 2} 118 ${b.de}${b.curva}Z`;
});
const TELAS = [CLIMAS.sol.lana, '#fffaf0', CLIMAS.despejado.lana, '#fffaf0', CLIMAS.sol.lana];

/** Afuera llueve; debajo, la cometa está bien. */
export default function Paraguas({ noche, vez }: { noche: boolean; vez: number }) {
  return (
    <div className="a-abrigo" data-noche={noche || undefined} style={escena({ viento: 0.12, altura: 0.04 }, noche) as CSSProperties}>
      <Paisaje />
      <svg className="a-paraguas" viewBox="0 0 320 250" aria-hidden="true" focusable="false">
        <path className="a-mango" d="M160 30V214C160 240 126 240 126 216" />
        <g className="a-tela" key={vez}>
          {GAJOS.map((d, i) => (
            <path key={i} d={d} fill={TELAS[i]} />
          ))}
          <path d="M160 26V12" />
        </g>
      </svg>
      <Cometa clima="despejado" />
    </div>
  );
}
