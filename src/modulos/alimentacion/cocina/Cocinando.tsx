import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useSeDuerme } from '../../../base/dormir';
import { sinMovimiento } from '../../../base/movimiento';
import Icono from '../avocado/componentes/Icono';
import { useCapa } from '../avocado/lib/useCapa';
import { alistarTimbre, cambiarCoccion, loQueQueda, type Coccion } from './coccion';
import { Cosita, Olla } from './Dibujos';
import { colorDe, flotan, porEchar, adentro } from './olla';
import type { Lleva, Paso, Receta } from './receta';
import { useTitulo } from './useTitulo';

interface Props {
  receta: Receta;
  coccion: Coccion;
  /** Hay una hoja encima */
  tapada: boolean;
  alServir: () => void;
  alCerrar: () => void;
}

/** Cocinar paso a paso: lo que lleva cada paso se echa a la olla con un toque, o arrastrándolo. */
export default function Cocinando({ receta: r, coccion: c, tapada, alServir, alCerrar }: Props) {
  const pantalla = useRef<HTMLDivElement>(null);
  const escena = useRef<HTMLDivElement>(null);
  const texto = useRef<HTMLParagraphElement>(null);
  /** Lo que ya se echó y todavía va por el aire */
  const [vuelan, setVuelan] = useState<readonly string[]>([]);
  useCapa(true, alCerrar);
  useTitulo(texto);
  useSeDuerme(pantalla);
  usePantallaPrendida(c.termina > 0);

  const p = r.pasos[c.paso];
  const cayo = { paso: c.paso, echado: c.echado.filter((id) => !vuelan.includes(id)) };
  const faltan = porEchar(r, cayo);
  const { quedan, anda } = useReloj(c, p.minutos ?? 0);
  const listo = !faltan.length && (!p.minutos || quedan === 0);
  const hay = adentro(r, cayo).length > 0;
  const deLleva = (ids: readonly string[] = []) => ids.flatMap((id) => r.lleva.find((x) => x.id === id) ?? []);

  const ir = (paso: number) => {
    setVuelan([]);
    cambiarCoccion({ paso, termina: 0, quedan: null });
    requestAnimationFrame(() => texto.current?.focus({ preventScroll: true }));
  };

  const echar = async (x: Lleva, boton: HTMLElement, desde?: DOMRect) => {
    if (c.echado.includes(x.id)) return;
    setVuelan((l) => [...l, x.id]);
    cambiarCoccion({ echado: [...c.echado, x.id] });
    if (!sinMovimiento()) await volar(boton.querySelector('svg')!, escena.current!, desde);
    if (!escena.current) return;
    setVuelan((l) => l.filter((id) => id !== x.id));
    // El botón que se tocó ya no está: el foco sigue con lo que falta, o con lo que sigue.
    requestAnimationFrame(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      pantalla.current?.querySelector<HTMLElement>('.co-tabla button:not(:disabled), .co-perilla, .co-sigue')?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    });
  };

  const tocarReloj = () => {
    alistarTimbre();
    if (quedan === 0) cambiarCoccion({ termina: 0, quedan: null });
    else if (anda) cambiarCoccion({ termina: 0, quedan });
    else cambiarCoccion({ termina: Date.now() + quedan, quedan: null });
  };

  return (
    <div className="pantalla-completa co-llena co-cocinar" ref={pantalla} inert={tapada}>
      <header className="co-cabeza">
        <button className="boton-icono" onClick={alCerrar} aria-label="Salir de cocinar">
          <Icono nombre="cerrar" />
        </button>
        <div className="co-avance" role="img" aria-label={`Paso ${c.paso + 1} de ${r.pasos.length}`}>
          {r.pasos.map((_, i) => (
            <i key={i} className={i <= c.paso ? 'co-ya' : undefined} />
          ))}
        </div>
        <span className="co-de">
          {c.paso + 1} de {r.pasos.length}
        </span>
      </header>
      <div className={`co-paso${p.texto.length > 130 ? ' co-largo' : ''}`} key={c.paso}>
        <p ref={texto} tabIndex={-1}>
          {p.texto}
        </p>
      </div>
      <div className="co-escena" ref={escena}>
        <div className="co-sobre">
          {faltan.length ? (
            <div className="co-tabla" role="group" aria-label="Lo que se echa">
              {deLleva(p.echa).map((x) => (
                <Echable key={x.id} x={x} personas={c.personas} echado={c.echado.includes(x.id)} alEchar={(boton, desde) => void echar(x, boton, desde)} />
              ))}
            </div>
          ) : p.minutos ? (
            <Reloj receta={r} paso={p} quedan={quedan} anda={anda} empezo={c.termina > 0 || c.quedan !== null} alTocar={tocarReloj} />
          ) : p.muestra ? (
            <div className="co-tabla">
              {deLleva(p.muestra).map((x) => (
                <div key={x.id}>
                  <Cosita dibujo={x.dibujo} tamano={58} />
                  <span>{x.cuanto(c.personas)}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <Olla sarten={r.sarten} flotan={flotan(r, cayo)} color={colorDe(r, cayo)} fuego={!p.sinFuego} caliente={!p.sinFuego && hay} tapada={!!p.tapada && !faltan.length && quedan > 0} />
      </div>
      <div className="co-pie co-fila">
        {c.paso > 0 && (
          <button className="boton-secundario co-angosto" onClick={() => ir(c.paso - 1)} aria-label="Paso anterior">
            <Icono nombre="atras" />
          </button>
        )}
        <button className={`co-sigue ${listo ? 'boton-principal' : 'boton-secundario'}`} onClick={() => (c.paso < r.pasos.length - 1 ? ir(c.paso + 1) : alServir())}>
          {c.paso < r.pasos.length - 1 ? 'Siguiente paso' : 'Servir'}
        </button>
      </div>
    </div>
  );
}

/** Algo de la tabla: se toca, o se arrastra hasta la olla. */
function Echable({ x, personas, echado, alEchar }: { x: Lleva; personas: number; echado: boolean; alEchar: (boton: HTMLElement, desde?: DOMRect) => void }) {
  const soltado = useRef(false);
  const agarrar = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button) return;
    const boton = e.currentTarget;
    const dibujo = boton.querySelector('svg')!;
    const [x0, y0] = [e.clientX, e.clientY];
    let va = false;
    boton.setPointerCapture(e.pointerId);
    const mueve = (v: globalThis.PointerEvent) => {
      const [dx, dy] = [v.clientX - x0, v.clientY - y0];
      if (!va && Math.hypot(dx, dy) < 7) return;
      va = true;
      dibujo.style.translate = `${dx}px ${dy}px`;
      dibujo.style.scale = '1.15';
    };
    const suelta = (v: globalThis.PointerEvent) => {
      boton.removeEventListener('pointermove', mueve);
      for (const que of ['pointerup', 'pointercancel'] as const) boton.removeEventListener(que, suelta);
      if (!va) return;
      const desde = dibujo.getBoundingClientRect();
      dibujo.style.translate = '';
      dibujo.style.scale = '';
      // El navegador todavía va a decir que se tocó: ese toque no cuenta.
      soltado.current = true;
      window.setTimeout(() => (soltado.current = false), 60);
      const olla = boton.closest('.co-escena')!.querySelector('.co-fogon')!.getBoundingClientRect();
      if (v.type === 'pointerup' && v.clientY > olla.top - 10 && v.clientX > olla.left) alEchar(boton, desde);
    };
    boton.addEventListener('pointermove', mueve);
    for (const que of ['pointerup', 'pointercancel'] as const) boton.addEventListener(que, suelta);
  };
  return (
    <button disabled={echado} aria-label={`Echar ${x.cuanto(personas)}`} onPointerDown={agarrar} onClick={(e) => soltado.current || alEchar(e.currentTarget)}>
      <Cosita dibujo={x.dibujo} tamano={58} />
      <span>{x.cuanto(personas)}</span>
    </button>
  );
}

/** El dibujo va por el aire y cae en la boca de la olla, que se hunde un poquito. */
async function volar(dibujo: SVGElement, escena: HTMLElement, desde = dibujo.getBoundingClientRect()) {
  const casa = escena.getBoundingClientRect();
  const olla = escena.querySelector<SVGElement>('.co-fogon')!;
  const suya = olla.getBoundingClientRect();
  const copia = dibujo.cloneNode(true) as SVGElement;
  copia.classList.add('co-volando');
  copia.style.left = `${desde.left - casa.left}px`;
  copia.style.top = `${desde.top - casa.top}px`;
  escena.append(copia);
  const x = suya.left + suya.width / 2 - desde.left - desde.width / 2;
  const y = suya.top + suya.height * Number(olla.dataset.boca) - desde.top - desde.height / 2;
  const va = copia.animate(
    [
      { transform: 'none' },
      { transform: `translate(${x * 0.6}px, ${Math.min(y * 0.2, 0) - 46}px) rotate(110deg)`, offset: 0.5, easing: 'ease-in' },
      { transform: `translate(${x}px, ${y}px) rotate(250deg) scale(.7)` },
    ],
    { duration: 480, easing: 'ease-out', fill: 'forwards' },
  );
  await va.finished.catch(() => {});
  copia.remove();
  olla.querySelector('.co-cuerpo-olla')?.animate([{ transform: 'none' }, { transform: 'translateY(5px) scale(1.02, .97)', offset: 0.4 }, { transform: 'none' }], 340);
}

// ---------- El reloj ----------

/** Lo que queda, al día mientras anda. */
function useReloj(c: Coccion, minutos: number) {
  const [, setVez] = useState(0);
  const quedan = loQueQueda(c, minutos);
  const anda = c.termina > 0 && quedan > 0;
  useEffect(() => {
    if (!anda) return;
    const t = window.setInterval(() => setVez((v) => v + 1), 250);
    return () => window.clearInterval(t);
  }, [anda]);
  return { quedan, anda };
}

const cuenta = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

interface PropsReloj {
  receta: Receta;
  paso: Paso;
  quedan: number;
  anda: boolean;
  empezo: boolean;
  alTocar: () => void;
}

function Reloj({ receta, paso, quedan, anda, empezo, alTocar }: PropsReloj) {
  const total = paso.minutos! * 60_000;
  const hierve = paso.echa?.some((id) => ['agua', 'leche'].includes(receta.lleva.find((x) => x.id === id)?.dibujo ?? ''));
  const cuando = paso.cuando ?? (hierve ? 'cuando empiece a hervir' : 'para empezar a contar');
  const ya = quedan === 0;
  return (
    <div className="co-reloj">
      <button className={`co-perilla${ya ? ' co-tin' : ''}`} onClick={alTocar} aria-label={ya ? 'Poner el reloj otra vez' : anda ? `Parar el reloj. Quedan ${cuenta(quedan)}` : 'Empezar a contar'}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="42" fill="var(--tarjeta)" stroke="var(--pista)" strokeWidth="11" />
          <circle cx="50" cy="50" r="42" fill="none" stroke="var(--principal-vivo)" strokeWidth="11" strokeLinecap="round" pathLength="100" strokeDasharray={`${(quedan / total) * 100} 100`} />
        </svg>
        <b>
          {ya ? <Icono nombre="check" tamano={40} grosor={3} /> : empezo ? cuenta(quedan) : paso.minutos}
          {!ya && <small>{!empezo ? 'min' : anda ? 'parar' : 'seguir'}</small>}
        </b>
      </button>
      <p>{ya ? 'Ya está. Mira cómo quedó y sigue.' : !empezo ? `Toca el reloj ${cuando}.` : (paso.mientras ?? 'Te aviso cuando se cumpla el tiempo.')}</p>
      <span className="oculto" role="status">
        {ya && 'Se cumplió el tiempo'}
      </span>
    </div>
  );
}

// ---------- Con las manos ocupadas ----------

const SE_APAGA_MS = 15 * 60_000;

/** La pantalla no se apaga mientras se cocina. Si en un buen rato nadie la toca, y no hay reloj andando, sí: es la batería. */
function usePantallaPrendida(conReloj: boolean) {
  const andando = useRef(conReloj);
  andando.current = conReloj;
  useEffect(() => {
    let permiso: WakeLockSentinel | null = null;
    let [viva, pidiendo, t] = [true, false, 0];
    const soltar = () => {
      void permiso?.release().catch(() => {});
      permiso = null;
    };
    const prender = async () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => (andando.current ? void prender() : soltar()), SE_APAGA_MS);
      if (pidiendo || (permiso && !permiso.released)) return;
      pidiendo = true;
      try {
        const suyo = await navigator.wakeLock.request('screen');
        if (viva) permiso = suyo;
        else void suyo.release();
      } catch {
        /* este celular no sabe, o tiene poca batería */
      }
      pidiendo = false;
    };
    const alVolver = () => document.hidden || void prender();
    void prender();
    document.addEventListener('pointerdown', prender);
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      viva = false;
      window.clearTimeout(t);
      soltar();
      document.removeEventListener('pointerdown', prender);
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, []);
}
