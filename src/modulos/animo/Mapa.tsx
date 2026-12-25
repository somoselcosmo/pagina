import type { CSSProperties } from 'react';
import Icono from '../../piezas/Icono';
import Cometa, { type Clima } from '../dibujos/Cometa';
import { CLIMAS, escena, PUESTOS } from './climas';
import { moverA, useAnimo } from './contexto';
import Paisaje from './Paisaje';

/** Los siete climas, cada uno donde queda en el cielo. También sirve para escoger sin arrastrar. */
export default function Mapa() {
  const { noche, setBorrador, ir, volver } = useAnimo();
  const escoger = (c: Clima) => {
    setBorrador((b) => moverA(b, CLIMAS[c]));
    ir('hoy');
  };
  return (
    <>
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={volver} aria-label="Volver a hoy">
          <Icono nombre="atras" />
        </button>
        <h1>Los siete climas</h1>
      </header>
      <main className="contenido">
        <p className="suave a-mapa-dice">Toca el que más se parezca a como estás.</p>
        <div className="a-mapa">
          <b>Con calma</b>
          <i />
          <b>Con agitación</b>
          {PUESTOS.map((c) =>
            c === 'arriba' || c === 'abajo' ? (
              <p key={c}>{c === 'arriba' ? 'Arriba, estás bien' : 'Abajo, estás mal'}</p>
            ) : (
              <button type="button" key={c} onClick={() => escoger(c)}>
                <span className="a-vidrio" style={escena(CLIMAS[c], noche) as CSSProperties} data-noche={noche || undefined} inert>
                  <Paisaje />
                  <Cometa clima={c} />
                </span>
                <strong>{CLIMAS[c].nombre}</strong>
                {CLIMAS[c].dice}
              </button>
            ),
          )}
        </div>
      </main>
    </>
  );
}
