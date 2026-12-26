import { useEffect, useRef, type CSSProperties } from 'react';
import { mayuscula } from '../../base/fechas';
import { sinMovimiento } from '../../base/movimiento';
import Icono from '../../piezas/Icono';
import { useEstanteria } from './contexto';
import { cabeEn, enLugar, escoger, RATOS } from './cuentas';
import { Propio } from './iconos';
import { acostado } from './medidas';
import { tiempoDe } from './textos';
import type { Cosa } from './tipos';
import { useMudanza } from './useMudanza';

/** La pila se tambalea, y uno se sale. */
const [TAMBALEA_MS, SE_SALE_MS] = [620, 830];

/** Lo que espera: uno encima del otro en un butaco. */
export default function VistaPila() {
  const { datos, ir, abrir, llega, rato, setRato } = useEstanteria();
  const pila = enLugar(datos.cosas, 'pila');
  const monton = useRef<HTMLUListElement>(null);
  useMudanza(monton, datos, llega);
  const reloj = useRef(0);
  useEffect(() => () => clearTimeout(reloj.current), []);

  const hay = pila.some((x) => cabeEn(x, rato));
  const sacar = () => {
    const x = escoger(datos.cosas, rato);
    if (!x) return;
    const mostrar = () => abrir({ que: 'escoge', id: x.id });
    if (sinMovimiento()) return mostrar();
    const l = [...monton.current!.querySelectorAll<HTMLElement>('[data-cosa]')];
    l.forEach((e, i) => {
      const n = Math.min(12, (l.length - i) * 1.3);
      e.animate([0, n, -n, n * 0.6, 0].map((dx) => ({ transform: `translateX(${dx}px)` })), { duration: TAMBALEA_MS, easing: 'ease-in-out' });
    });
    const suyo = l.find((e) => e.dataset.cosa === x.id)!;
    suyo.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    suyo.animate([{ transform: 'none' }, { transform: 'translateX(46px) rotate(3deg)' }], { delay: 560, duration: 260, easing: 'ease-out' });
    clearTimeout(reloj.current);
    reloj.current = window.setTimeout(mostrar, SE_SALE_MS);
  };

  return (
    <div className="e-vista">
      <header className="cabeza e-cabeza">
        <button type="button" className="boton-icono" onClick={() => ir('estante')} aria-label="Volver a la estantería">
          <Icono nombre="atras" />
        </button>
        <h1>La pila</h1>
      </header>
      {pila.length ? (
        <main className="contenido e-contenido">
          <p className="e-pregunta" id="e-rato">
            ¿Cuánto tiempo tienes?
          </p>
          <div className="filtros e-filtros" role="group" aria-labelledby="e-rato">
            {RATOS.map((r) => (
              <button type="button" className="opcion" key={r.id} aria-pressed={rato === r.id} onClick={() => setRato(r.id)}>
                {r.texto}
              </button>
            ))}
          </div>
          <div className="e-escena">
            <ul className="e-pila" ref={monton}>
              {pila.map((x, i) => (
                <Acostado key={x.id} x={x} puesto={i} fuera={!cabeEn(x, rato)} />
              ))}
            </ul>
            <Butaco />
          </div>
          <div className="e-pie-pila">
            <button type="button" className="boton" onClick={sacar} disabled={!hay}>
              {hay && <Propio cual="dado" />}
              {hay ? 'Escoge por mí' : 'De eso no hay en la pila'}
            </button>
          </div>
        </main>
      ) : (
        <main className="contenido e-contenido">
          <div className="e-primero e-sin-pila">
            <h2>La pila está vacía</h2>
            <p>Aquí se amontona lo que quieres leer o ver, y quién te lo recomendó.</p>
            <button type="button" className="boton" onClick={() => abrir({ que: 'poner' })}>
              Poner algo en la pila
            </button>
            <Butaco />
          </div>
          <div className="e-suelo" />
        </main>
      )}
    </div>
  );
}

const Butaco = () => (
  <svg className="e-butaco" viewBox="0 0 320 74" aria-hidden="true" focusable="false">
    <path className="e-pata-butaco" d="M44 14H66L52 73H28ZM254 14H276L292 73H268Z" />
    <rect className="e-asiento" x="2" y="2" width="316" height="17" rx="7" />
  </svg>
);

function Acostado({ x, puesto, fuera }: { x: Cosa; puesto: number; fuera: boolean }) {
  const { abrir } = useEstanteria();
  const { ancho, alto, corrido } = acostado(x, puesto);
  return (
    <li data-cosa={x.id} data-fuera={fuera || undefined} style={{ '--ancho': `${ancho}%`, '--alto': `${alto}px`, '--corrido': `${corrido}px` } as CSSProperties}>
      <LomoAcostado x={x} dice={`${mayuscula(tiempoDe(x))}${x.reco ? `. Idea de ${x.reco}` : ''}`} alTocar={() => abrir({ que: 'cosa', id: x.id })} />
    </li>
  );
}

/** Una cosa acostada, con lo que se dice de ella. */
export const LomoAcostado = ({ x, dice, alTocar }: { x: Cosa; dice: string; alTocar: () => void }) => (
  <button type="button" className="e-acostado" data-tela={x.tapa.tela} data-letra={x.tapa.letra} onClick={alTocar}>
    <Propio cual={x.clase} />
    <span>
      <b>{x.titulo}</b>
      <small>{dice}</small>
    </span>
  </button>
);
