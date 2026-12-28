import { useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { mayuscula, sumarDias } from '../../../base/fechas';
import { sinMovimiento } from '../../../base/movimiento';
import Icono from '../avocado/componentes/Icono';
import { parteQueHay } from './compras';
import { cambiarDias, dejarListo, llenarSemana, losDias, platosDe } from './cambios';
import { cualDia, diaCorto, juntas } from './decir';
import { Asoma, Trazo } from './Dibujos';
import { duracion, type Receta } from './receta';
import { useTaller } from './taller';
import type { EnMenu } from './tipos';

interface Props {
  /** El día al que le acaba de llegar un plato: se ve caer */
  cae: string | null;
  alEscoger: (dia: string) => void;
  alAbrir: (dia: string) => void;
}

const HECHO = { '': '', cocinado: 'Ya lo cocinaste', anotado: 'Ya está anotado en tu diario' };

/** El menú de la semana: un portacomidas con una coca para cada día. Se arrastran de sus flechas para cambiarlas de día. */
export default function VerMenu({ cae, alEscoger, alAbrir }: Props) {
  const { datos, recetas, hoy, cambiar } = useTaller();
  const dias = losDias(hoy);
  const cocas = useRef<HTMLUListElement>(null);
  /** Los que se acaban de llenar de una vez: caen uno por uno */
  const llenados = useRef<string[]>([]);
  const manana = sumarDias(hoy, 1);
  const paraManana = platosDe(datos, manana).filter((p) => !p.listo && !p.hecho).map((p) => recetas.get(p.receta)).find((r) => r?.antes);
  const llenos = dias.filter((d) => platosDe(datos, d).length).length;

  useLayoutEffect(() => {
    const van = llenados.current;
    if (!van.length || !platosDe(datos, van[0]).length) return;
    llenados.current = [];
    if (sinMovimiento()) return;
    for (const [i, dia] of [...van].reverse().entries()) {
      cocas.current!.querySelector(`[data-dia="${dia}"]`)?.animate([{ opacity: 0, transform: 'translateY(-34px)' }, { opacity: 1, transform: 'none' }], {
        duration: 300, delay: i * 60, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards',
      });
    }
  }, [datos]);

  const llenar = () => {
    llenados.current = dias.filter((d) => !platosDe(datos, d).length);
    void cambiar((c) => llenarSemana(c, hoy, recetas.values(), `${Date.now()}`, (r) => parteQueHay(datos, r, hoy)), 'Listo. Cambia lo que no te suene');
  };
  const mover = async (i: number, j: number) => {
    const r = recetas.get(platosDe(datos, dias[i])[0]?.receta);
    if (await cambiar((c) => cambiarDias(c, hoy, dias[i], dias[j]), `${r?.nombre ?? 'El plato'}: ${cualDia(dias[j], hoy)}`)) {
      cocas.current?.querySelector<HTMLElement>(`[data-dia="${dias[j]}"] .co-agarre`)?.focus({ preventScroll: true });
    }
  };
  const conFlechas = (e: KeyboardEvent, i: number) => {
    const j = i + ({ ArrowUp: -1, ArrowDown: 1 }[e.key] ?? 0);
    if (j === i) return;
    e.preventDefault();
    if (dias[j]) void mover(i, j);
  };

  return (
    <>
      {paraManana && (
        <div className="co-nota">
          <Icono nombre="gota" />
          <p>Esta noche deja {paraManana.antes}: mañana los cocinas.</p>
          <button className="boton-texto" aria-label={`Listo, ya dejé ${paraManana.antes}`} onClick={() => void cambiar((c) => dejarListo(c, manana, paraManana.id), `Dejaste ${paraManana.antes}`)}>
            Listo
          </button>
        </div>
      )}
      <div className="co-porta">
        <div className="co-asa" />
        {platosDe(datos, hoy).some((p) => !p.hecho) && (
          <svg className="co-vapor" viewBox="0 0 120 50" aria-hidden="true">
            <path d="M30 44C18 32 42 24 30 10" />
            <path d="M60 40C48 28 72 20 60 6" />
            <path d="M90 44C78 32 102 24 90 10" />
          </svg>
        )}
        <ul className="co-cocas" ref={cocas}>
          {dias.map((dia, i) => (
            <Coca
              key={dia}
              dia={dia}
              hoy={hoy}
              platos={platosDe(datos, dia)}
              recetas={platosDe(datos, dia).flatMap((p) => recetas.get(p.receta) ?? [])}
              cae={cae === dia}
              alTocar={() => (platosDe(datos, dia).length ? alAbrir : alEscoger)(dia)}
              alAgarrar={(e) => arrastrar(e, cocas.current!, i, (j) => void mover(i, j))}
              alTeclear={(e) => conFlechas(e, i)}
            />
          ))}
        </ul>
        <div className="co-meson" />
      </div>
      <div className="co-debajo">
        {llenos < dias.length && (
          <button className={llenos ? 'boton-secundario' : 'boton-principal'} onClick={llenar}>
            <Trazo nombre="dado" />
            {llenos ? 'Llenar lo que falta' : 'Lléname la semana'}
          </button>
        )}
        <p className="suave">{llenos ? 'Arrastra una coca por sus flechas para cambiarla de día.' : 'Pon siete ideas de una vez, y cambias las que no te suenen.'}</p>
      </div>
    </>
  );
}

interface PropsCoca {
  dia: string;
  hoy: string;
  platos: readonly EnMenu[];
  recetas: readonly Receta[];
  cae: boolean;
  alTocar: () => void;
  alAgarrar: (e: PointerEvent<HTMLElement>) => void;
  alTeclear: (e: KeyboardEvent) => void;
}

function Coca({ dia, hoy, platos, recetas, cae, alTocar, alAgarrar, alTeclear }: PropsCoca) {
  const [primera, ...mas] = recetas;
  const clase = `co-coca${dia === hoy ? ' co-hoy' : ''}`;
  const cuando = (
    <span className="co-dia">
      <b>{Number(dia.slice(8))}</b>
      <small>{dia === hoy ? 'Hoy' : diaCorto(dia)}</small>
    </span>
  );
  if (!primera) {
    return (
      <li className={`${clase} co-vacia`} data-dia={dia}>
        <button className="co-frente" onClick={alTocar}>
          {cuando}
          <span className="co-que">
            <b>{platos.length ? 'Esta receta ya no está' : 'Escoger qué cocinar'}</b>
          </span>
          <Icono nombre="mas" />
        </button>
      </li>
    );
  }
  const minutos = recetas.reduce((t, r) => t + r.minutos, 0);
  const listo = platos.every((p) => p.hecho) && HECHO[platos[0].hecho];
  const dice = listo || [...(mas.length ? [`con ${juntas(mas)}`] : []), ...(minutos ? [duracion(minutos)] : []), `para ${platos[0].personas}`].join(', ');
  return (
    <li className={`${clase}${cae ? ' co-cae' : ''}`} data-dia={dia}>
      <div className="co-dentro">
        <Asoma receta={primera} />
      </div>
      <div className="co-frente">
        <button className="co-abre" onClick={alTocar}>
          {cuando}
          <span className="co-que">
            <b>{primera.nombre}</b>
            <small>{mas.length ? dice : mayuscula(dice)}</small>
          </span>
        </button>
        <button className="boton-icono co-agarre" aria-label={`Mover ${primera.nombre} a otro día. También con las flechas`} onPointerDown={alAgarrar} onKeyDown={alTeclear}>
          <Trazo nombre="agarre" />
        </button>
      </div>
    </li>
  );
}

/** Mueve una coca con el dedo. Cerca del borde, la pantalla se corre sola. Al soltarla en otro día, lo dice. */
function arrastrar(e: PointerEvent<HTMLElement>, lista: HTMLElement, desde: number, alSoltar: (hasta: number) => void) {
  if (e.button) return;
  const agarre = e.currentTarget;
  const todas = [...lista.children] as HTMLElement[];
  const coca = todas[desde];
  const rueda = lista.closest<HTMLElement>('.co-rueda')!;
  const [y0, corrido0] = [e.clientY, rueda.scrollTop];
  const sitios = todas.map((x) => x.getBoundingClientRect()).map((r) => [r.top + corrido0, r.bottom + corrido0]);
  let [y, sobre, cuadro] = [y0, desde, 0];
  agarre.setPointerCapture(e.pointerId);
  coca.dataset.agarrada = '';
  const seguir = () => {
    const { top, bottom } = rueda.getBoundingClientRect();
    if (y > bottom - 60) rueda.scrollTop += 7;
    else if (y < top + 60) rueda.scrollTop -= 7;
    coca.style.translate = `0 ${y - y0 + rueda.scrollTop - corrido0}px`;
    const encima = sitios.findIndex(([a, b]) => y + rueda.scrollTop >= a && y + rueda.scrollTop <= b);
    if (encima !== -1) sobre = encima;
    todas.forEach((x, i) => x.toggleAttribute('data-encima', i === sobre && i !== desde));
    cuadro = requestAnimationFrame(seguir);
  };
  cuadro = requestAnimationFrame(seguir);
  const mueve = (v: globalThis.PointerEvent) => void (y = v.clientY);
  const suelta = (v: globalThis.PointerEvent) => {
    cancelAnimationFrame(cuadro);
    agarre.removeEventListener('pointermove', mueve);
    for (const que of ['pointerup', 'pointercancel'] as const) agarre.removeEventListener(que, suelta);
    delete coca.dataset.agarrada;
    coca.style.translate = '';
    for (const x of todas) x.removeAttribute('data-encima');
    if (v.type === 'pointerup' && sobre !== desde) alSoltar(sobre);
  };
  agarre.addEventListener('pointermove', mueve);
  for (const que of ['pointerup', 'pointercancel'] as const) agarre.addEventListener(que, suelta);
}

/** El botón fijo de abajo: lleva a lo que falta comprar. Va fijo porque con la semana llena, debajo de las cocas no se vería. */
export function PieMenu({ faltan, conMercado, alComprar }: { faltan: number; conMercado: boolean; alComprar: () => void }) {
  return (
    <div className="co-pie">
      <button className="boton-principal co-faltan" onClick={alComprar}>
        <Trazo nombre="bolsa" />
        <span>
          {faltan === 1 ? 'Te falta una cosa' : `Te faltan ${faltan} cosas`}
          <small>{conMercado ? 'Ver y pasar a Mercado' : 'Ver qué hay que comprar'}</small>
        </span>
      </button>
    </div>
  );
}
