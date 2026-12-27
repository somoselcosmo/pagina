/* Mientras me muevo: el tiempo grande y el cuerpo avanzando. El tiempo va con el reloj del celular: sigue aunque la app se cierre. */
import { useLayoutEffect, useRef } from 'react';
import { sinMovimiento } from '../../base/movimiento';
import { useAviso } from '../../piezas/avisos';
import Icono from '../../piezas/Icono';
import { ACTIVIDADES } from './actividades';
import { descartar, loAnotado, pausar, seguir, terminar } from './cambios';
import { useSalud } from './contexto';
import { cifra, DEMASIADO, loQueVa, minutos, reloj, semanas } from './cuentas';
import { CuerpoVivo, useCaja } from './Dibujo';
import { Motor } from './motor';
import { Encima } from './piezas';
import { QUE } from './ques';
import type { Marcha } from './tipos';

/** Cada cuánto va una rayita en el piso, en pixeles. */
const CADA = 34;
/** Con el movimiento apagado el cuerpo no se mueve: basta con mirar la hora de vez en cuando. */
const MIRA_MS = 250;

export default function EnMarcha({ marcha }: { marcha: Marcha }) {
  const { datos, hoy, abrir, tapar, cambiar } = useSalud();
  const avisar = useAviso();
  const caja = useRef<HTMLDivElement>(null);
  const g = useRef<SVGGElement>(null);
  const regla = useRef<SVGPathElement>(null);
  const tiempo = useRef<HTMLParagraphElement>(null);
  const total = useRef<HTMLElement>(null);
  const va = useRef<HTMLElement>(null);
  const motor = useRef<{ caja: string; m: Motor } | undefined>(undefined);
  const [w, h] = useCaja(caja);
  const { que, corre } = marcha;
  const { meta, movs } = datos;
  const llevaba = minutos(semanas(movs, hoy, 1)[0].dias);
  // Con los brazos arriba y las pesas mide 1,26 estaturas: eso es lo que tiene que caber.
  const piso = h - 9;
  const alto = Math.min(w * 0.56, piso / 1.26);
  const cabe = Math.max(meta, llevaba) * 1.3;

  useLayoutEffect(() => {
    if (!w) return;
    const a = ACTIVIDADES[que];
    if (motor.current?.caja !== `${w} ${h}`) motor.current = { caja: `${w} ${h}`, m: new Motor(g.current!, alto, w * 0.52, piso) };
    const { m } = motor.current;
    const fijo = sinMovimiento();
    const pintar = (dt: number) => {
      const ms = loQueVa(marcha, Date.now());
      const t = fijo ? a.foto : Math.max(0, a.foto) + ms / 1000;
      const anda = corre && !fijo;
      m.cuadro(a.en(t), a.cosas?.(t), anda ? a.avanza * alto * dt : 0, ms, anda);
      const corrida = m.camara % CADA;
      regla.current!.setAttribute('d', Array.from({ length: Math.ceil(w / CADA) + 1 }, (_, i) => `M${(i * CADA - corrida).toFixed(1)} ${piso + 1}v7`).join(''));
      tiempo.current!.textContent = reloj(ms);
      tiempo.current!.dataset.largo = String(ms >= 3_600_000);
      total.current!.textContent = cifra(llevaba + Math.floor(ms / 60_000));
      va.current!.style.width = `${Math.min(100, ((llevaba + ms / 60_000) / cabe) * 100)}%`;
    };
    pintar(0);
    if (!corre) return;
    if (fijo) {
      const id = window.setInterval(() => pintar(0), MIRA_MS);
      return () => window.clearInterval(id);
    }
    let [id, antes] = [0, 0];
    const cuadro = (ahora: number) => {
      pintar(Math.min(50, ahora - (antes || ahora)) / 1000);
      antes = ahora;
      id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  }, [w, h, alto, piso, marcha, que, corre, llevaba, cabe]);

  const salir = () => {
    tapar();
    avisar({ texto: corre ? 'El tiempo sigue corriendo' : 'Quedó en pausa' });
  };
  const acabar = async () => {
    const ahora = Date.now();
    const suyo = loAnotado(datos, ahora)!;
    if (loQueVa(marcha, ahora) > DEMASIADO) {
      tapar();
      return abrir({ que: 'anotar', cronometro: true });
    }
    const { min } = suyo;
    if (await (min ? cambiar((d) => terminar(d, suyo), `${QUE[que].hizo} ${min} ${min === 1 ? 'minuto' : 'minutos'}`) : cambiar(descartar, 'Fue menos de un minuto: no quedó anotado'))) tapar();
  };
  const botar = async () => {
    if (await cambiar(descartar, 'No quedó anotado')) tapar();
  };
  const { nombre } = QUE[que];
  return (
    <Encima titulo={nombre} alSalir={salir}>
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={salir} aria-label="Salir. El tiempo sigue">
          <Icono nombre="cerrar" />
        </button>
        <h1>{nombre}</h1>
      </header>
      <div className="sa-marcha">
        <p className="sa-reloj" ref={tiempo} role="timer" aria-label="Tiempo">
          0:00
        </p>
        <div className="sa-escena" ref={caja}>
          {w > 0 && (
            <svg width={w} height={h} aria-hidden="true">
              <path className="piso fuerte" d={`M0 ${piso + 0.5}H${w}`} />
              <path className="piso" ref={regla} />
              <g ref={g}>
                <path className="sa-cosas" />
                <g className="sa-deja">
                  {Array.from({ length: 34 }, (_, i) => (
                    <path key={i} />
                  ))}
                </g>
                <CuerpoVivo alto={alto} className="yo" />
              </g>
            </svg>
          )}
        </div>
        <div className="sa-van">
          <p>
            Van <b ref={total}>{cifra(llevaba)}</b> min esta semana
          </p>
          <div className="sa-barra">
            <i ref={va} />
            <em style={{ left: `${(meta / cabe) * 100}%` }}>
              <span>meta, {cifra(meta)}</span>
            </em>
          </div>
        </div>
      </div>
      <footer className="sa-botones sa-dos-botones">
        <button type="button" className="boton boton-suave" onClick={() => cambiar((d) => (corre ? pausar(d, Date.now()) : seguir(d, Date.now())))}>
          {corre ? 'Pausar' : 'Seguir'}
        </button>
        <button type="button" className="boton" onClick={acabar}>
          Terminar
        </button>
        <div className="sa-debajo">
          {corre ? (
            <p>Sigue contando aunque apagues la pantalla.</p>
          ) : (
            <button type="button" className="enlace" onClick={botar}>
              No anotarlo
            </button>
          )}
        </div>
      </footer>
    </Encima>
  );
}
