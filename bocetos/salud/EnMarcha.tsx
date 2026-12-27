/* Mientras me muevo: el tiempo grande y el cuerpo avanzando. En el boceto, un segundo vale un minuto. */
import { useEffect, useRef, useState } from 'react';
import Icono from '../../src/piezas/Icono';
import { ACTIVIDADES, type Que } from './actividades';
import { CuerpoVivo, quieto, useCaja } from './Dibujo';
import { Motor } from './motor';

export default function EnMarcha({ que, llevaba, meta, alTerminar, alSalir }: { que: Que; llevaba: number; meta: number; alTerminar: (min: number) => void; alSalir: (min: number) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const g = useRef<SVGGElement>(null);
  const regla = useRef<SVGPathElement>(null);
  const reloj = useRef<HTMLParagraphElement>(null);
  const total = useRef<HTMLElement>(null);
  const va = useRef<HTMLElement>(null);
  const seg = useRef(0);
  const [pausa, setPausa] = useState(false);
  const [w, h] = useCaja(caja);
  const a = ACTIVIDADES[que];
  // Con los brazos arriba y las pesas mide 1,26 estaturas: eso es lo que tiene que caber.
  const piso = h - 9;
  const alto = Math.min(w * 0.56, piso / 1.26);
  const motor = useRef<{ caja: string; m: Motor } | undefined>(undefined);
  const mas = Math.max(meta * 1.3, llevaba * 1.3);

  useEffect(() => {
    if (!w) return;
    if (motor.current?.caja !== `${w} ${h}`) motor.current = { caja: `${w} ${h}`, m: new Motor(g.current!, alto, w * 0.52, piso) };
    const { m } = motor.current;
    // Con el movimiento apagado el cuerpo se queda quieto, pero el tiempo sigue.
    const fijo = quieto();
    let id = 0, antes = 0;
    const cuadro = (ahora: number) => {
      const paso = (ahora - (antes || ahora)) / 1000;
      const dt = Math.min(0.05, paso);
      antes = ahora;
      if (!pausa) seg.current += paso;
      const s = seg.current;
      const t = fijo ? a.foto : Math.max(0, a.foto) + s;
      m.cuadro(a.en(t), a.cosas?.(t), pausa || fijo ? 0 : a.avanza * alto * dt, s * 1000, !pausa && !fijo);
      const cada = 34;
      const corrida = m.camara % cada;
      regla.current!.setAttribute('d', Array.from({ length: Math.ceil(w / cada) + 1 }, (_, i) => `M${(i * cada - corrida).toFixed(1)} ${piso + 1}v7`).join(''));
      const min = Math.floor(s);
      reloj.current!.textContent = `${min}:${String(Math.floor((s % 1) * 60)).padStart(2, '0')}`;
      total.current!.textContent = String(llevaba + min);
      va.current!.style.width = `${Math.min(100, ((llevaba + s) / mas) * 100)}%`;
      if (!pausa) id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  }, [w, h, alto, piso, pausa, a, llevaba, mas]);

  return (
    <div className="f-encima" role="dialog" aria-modal="true" aria-label={a.nombre}>
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={() => alSalir(Math.round(seg.current))} aria-label="Salir sin anotar"><Icono nombre="cerrar" /></button>
        <h1>{a.nombre}</h1>
      </header>
      <div className="f-marcha">
        <p className="f-reloj" ref={reloj}>0:00</p>
        <div className="f-escena" ref={caja}>
          {w > 0 && (
            <svg width={w} height={h} aria-hidden="true">
              <path className="piso fuerte" d={`M0 ${piso + 0.5}H${w}`} />
              <path className="piso" ref={regla} />
              <g ref={g}><path className="f-cosas" /><g className="f-deja">{Array.from({ length: 34 }, (_, i) => <path key={i} />)}</g><CuerpoVivo alto={alto} className="yo" /></g>
            </svg>
          )}
        </div>
        <div className="f-van">
          <p>Van <b ref={total}>{llevaba}</b> min esta semana</p>
          <div className="f-barra"><i ref={va} /><em style={{ left: `${(meta / mas) * 100}%` }}><span>meta, {meta}</span></em></div>
        </div>
      </div>
      <footer className="f-botones f-dos-botones">
        <button type="button" className="boton boton-suave" onClick={() => setPausa(!pausa)}>{pausa ? 'Seguir' : 'Pausar'}</button>
        <button type="button" className="boton" onClick={() => alTerminar(Math.max(1, Math.round(seg.current)))}>Terminar</button>
        <p>En el boceto, un segundo vale un minuto.</p>
      </footer>
    </div>
  );
}
