/* Un cuerpo haciendo algo. Al cambiar de actividad pasa de una a otra, la hace un momento y se queda quieto. */
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { sinMovimiento } from '../../base/movimiento';
import type { Actividad } from './actividades';
import type { Cuerpo } from './cuerpo';
import { CuerpoVivo, useAncho } from './Dibujo';
import { alPasar, Motor, pasa } from './motor';

interface Props {
  que: Pick<Actividad, 'en' | 'cosas' | 'foto' | 'avanza' | 'soloEje'>;
  alto: number;
  /** El alto del cuadro, en estaturas. */
  cielo?: number;
  /** Dónde va el cuerpo, de 0 a 1. */
  en?: number;
  /** No para. */
  sigue?: boolean;
  children?: ReactNode;
}
const PASA = 340;
export default function Escena({ que, alto, cielo = 1.24, en = 0.5, sigue = false, children }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const g = useRef<SVGGElement>(null);
  const iba = useRef<Cuerpo | undefined>(undefined);
  const w = useAncho(caja);
  const piso = Math.round(alto * cielo);

  useLayoutEffect(() => {
    if (!w) return;
    const motor = new Motor(g.current!, alto, w * en, piso);
    const foto = Math.max(0, que.foto);
    if (sinMovimiento()) return motor.cuadro(que.en(que.foto), que.cosas?.(que.foto), 0, 0, false);
    const [primero, dura] = [iba.current, sigue ? Infinity : 2300];
    let id = 0, desde = 0, antes = 0;
    let deja: Cuerpo | undefined;
    const cuadro = (h: number) => {
      desde ||= h;
      const [ms, dt] = [h - desde, Math.min(50, h - (antes || h)) / 1000];
      antes = h;
      const sale = alPasar((ms - dura) / PASA);
      const t = foto + Math.min(ms, dura) / 1000;
      let c = que.en(t);
      if (primero && ms < PASA) c = pasa(primero, c, alPasar(ms / PASA));
      if (sale) c = pasa((deja ??= c), que.en(que.foto), sale);
      iba.current = c;
      motor.cuadro(c, que.cosas?.(sale > 0.5 ? que.foto : t), que.avanza * alto * dt * (1 - sale), ms, sale < 0.6, que.soloEje);
      if (sale < 1) id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  }, [que, alto, w, en, piso, sigue]);

  return (
    <div className="sa-escena" ref={caja} style={{ height: piso + 2 }}>
      {w > 0 && (
        <svg width={w} height={piso + 2} aria-hidden="true">
          <path className="piso fuerte" d={`M0 ${piso + 0.5}H${w}`} />
          {children}
          <g ref={g}><path className="sa-cosas" /><g className="sa-deja">{Array.from({ length: 24 }, (_, i) => <path key={i} />)}</g><CuerpoVivo alto={alto} className="yo" /></g>
        </svg>
      )}
    </div>
  );
}
