import type { CSSProperties } from 'react';
import { CLIMAS, escena, type Clima, type Punto } from './cielo';
import Cometa from './Cometa';
import Paisaje from './Paisaje';

const PUESTOS: (Clima | string)[] = ['despejado', 'Arriba, estás bien', 'sol', 'neblina', 'nublado', 'ventarron', 'lluvia', 'Abajo, estás mal', 'tormenta'];

/** Los siete climas, cada uno donde queda en el cielo. También sirve para escoger sin arrastrar. */
export default function Mapa({ noche, alEscoger }: { noche: boolean; alEscoger: (p: Punto) => void }) {
  return (
    <div className="a-mapa">
      <b>Con calma</b>
      <i />
      <b>Con agitación</b>
      {PUESTOS.map((c) =>
        c in CLIMAS ? (
          <button type="button" key={c} onClick={() => alEscoger(CLIMAS[c as Clima])}>
            <span className="a-vidrio" style={escena(CLIMAS[c as Clima], noche) as CSSProperties} data-noche={noche || undefined}>
              <Paisaje />
              <Cometa clima={c as Clima} />
            </span>
            <strong>{CLIMAS[c as Clima].nombre}</strong>
            {CLIMAS[c as Clima].dice}
          </button>
        ) : (
          <p key={c}>{c}</p>
        ),
      )}
    </div>
  );
}
