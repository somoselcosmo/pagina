import type { MouseEvent } from 'react';
import Icono from '../../../piezas/Icono';
import { DIBUJOS, IconoHabito, type Cual } from '../iconos';
import Redondel from '../Redondel';
import type { Habito } from '../tipos';

type ConDibujo = Pick<Habito, 'nombre' | 'forma' | 'color' | 'icono'>;

/** El redondel del hábito, que se toca para escoger otro dibujo. */
export function SuDibujo({ h, abierto, alTocar }: { h: ConDibujo; abierto: boolean; alTocar: () => void }) {
  return (
    <button type="button" className="h-su-dibujo" onClick={alTocar} aria-expanded={abierto} aria-label="Cambiar el dibujo">
      <span key={h.icono ?? ''}>
        <Redondel h={h} hecho={false} />
      </span>
      <i>
        <Icono nombre={abierto ? 'cerrar' : 'lapiz'} tamano={13} grosor={2.8} />
      </i>
    </button>
  );
}

/** Todos los dibujos. «Automático» vuelve al que sale del nombre. */
export function DibujosParaEscoger({ h, alEscoger }: { h: ConDibujo; alEscoger: (icono: Cual | undefined) => void }) {
  /** La lista se cierra: el dedo, el teclado y el lector de pantalla vuelven al dibujo, que quedó arriba. */
  const escoger = (e: MouseEvent<HTMLElement>, icono?: Cual) => {
    e.currentTarget.closest('.hoja-cuerpo')?.querySelector<HTMLElement>('.h-su-dibujo')?.focus();
    alEscoger(icono);
  };
  return (
    <div className="h-dibujos" role="group" aria-label="Su dibujo">
      <button type="button" className="opcion" aria-pressed={!h.icono} onClick={(e) => escoger(e)}>
        <span className="h-dibujo-solo">
          <IconoHabito nombre={h.nombre} />
        </span>
        Automático, según el nombre
      </button>
      <div>
        {DIBUJOS.map(([cual, nombre]) => (
          <button type="button" key={cual} aria-pressed={h.icono === cual} onClick={(e) => escoger(e, cual)} aria-label={nombre}>
            <IconoHabito nombre="" icono={cual} />
          </button>
        ))}
      </div>
    </div>
  );
}
