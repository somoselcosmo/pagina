/*
 * Los topes por categoría, sin teclado: cada una es una barra que se llena con el dedo. El color sale del dibujo y llega hasta donde va el dedo.
 * De un toque se escribe la cifra exacta. Mientras no haya ninguno, un dedo lo hace solo en la primera, y se va al primer toque.
 */
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { dinero } from '../../../base/formato';
import { sinMovimiento } from '../../../base/movimiento';
import { usePlata } from '../../../piezas/plata';
import Cifra from '../../../piezas/Cifra';
import Dedo from '../../../piezas/Dedo';
import { aspectoDe, Ficha } from '../categorias';
import { alLado, enLaBarra, ESCALA, parteDe } from '../escala';
import type { DatosFinanzas } from '../tipos';
import HojaMonto from './HojaMonto';

type Limites = Record<string, number>;
/** Lo que ayuda a decidir: cuánto se suele gastar ahí al mes, y cuánto se lleva en este. */
export interface Pista {
  suele: number;
  lleva: number;
}
/** Lo que ocupa el dibujo, de donde sale el color, y lo que se deja al final para llegar cómodo. En estilos/deslizar.css van los mismos. */
const [NACE, SOBRA] = [56, 12];
/** Cuánto se mueve el dedo antes de que sea deslizar y no tocar. */
const YA_DESLIZA = 6;
const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));
const tic = () => {
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(8);
};

interface PropsBarra {
  datos: DatosFinanzas;
  nombre: string;
  monto: number;
  pista?: Pista;
  /** Lo que enseña el dedo solo: no es de la persona */
  muestra?: number;
  alCambiar: (monto: number) => void;
  alTocar: () => void;
}

function Barra({ datos, nombre, monto, pista, muestra, alCambiar, alTocar }: PropsBarra) {
  const [suelta, setSuelta] = useState(true);
  const dedo = useRef<{ x: number; desliza: boolean; va: number }>(undefined);
  /** El «click» que viene de un dedo ya se atendió. El de un lector de pantalla llega solo. */
  const conDedo = useRef(false);
  const ve = muestra ?? monto;
  const baja = (e: PointerEvent<HTMLDivElement>) => {
    conDedo.current = true;
    if (e.isPrimary && !e.button) dedo.current = { x: e.clientX, desliza: false, va: monto };
  };
  const mueve = (e: PointerEvent<HTMLDivElement>) => {
    const d = dedo.current;
    if (!d || !e.isPrimary) return;
    if (!d.desliza) {
      if (Math.abs(e.clientX - d.x) < YA_DESLIZA) return;
      d.desliza = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setSuelta(false);
    }
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const va = enLaBarra((e.clientX - left - NACE) / (width - NACE - SOBRA));
    if (va === d.va) return;
    // Un toquecito al pasar por cada cien mil, y al vaciarla.
    if (!va || Math.floor(va / 100_000) !== Math.floor(d.va / 100_000)) tic();
    d.va = va;
    alCambiar(va);
  };
  const soltar = () => {
    dedo.current = undefined;
    setSuelta(true);
  };
  /** El toque se mira al levantar el dedo: justo después de deslizar otra, el navegador se come el «click». */
  const sube = () => {
    const toco = dedo.current && !dedo.current.desliza;
    soltar();
    if (toco) alTocar();
  };
  const conTecla = (e: KeyboardEvent) => {
    const a = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (a) alCambiar(alLado(monto, a));
    else if (e.key === 'Home') alCambiar(0);
    else if (e.key === 'Enter' || e.key === ' ') alTocar();
    else return;
    e.preventDefault();
  };
  const aspecto = aspectoDe(datos, 'gasto', nombre);
  const p = usePlata();
  const yaPaso = !!pista && ve > 0 && pista.lleva > ve;
  const ayuda = !pista ? '' : yaPaso ? `Este mes ya llevas ${p.plata(pista.lleva)}` : pista.suele ? `Sueles gastar ${p.plata(pista.suele)}` : pista.lleva ? `Este mes llevas ${p.plata(pista.lleva)}` : '';
  return (
    <div
      className="tope-barra" data-color={aspecto.color} data-suelta={(suelta && muestra === undefined) || undefined} data-llena={ve > 0 || undefined} style={{ '--va': parteDe(ve) } as CSSProperties}
      role="slider" tabIndex={0} aria-label={`Tope de ${nombre}`} aria-valuemin={0} aria-valuemax={Math.max(monto, ESCALA.at(-1)!)} aria-valuenow={monto} aria-valuetext={`${monto ? `${dinero(monto)} al mes` : 'Sin tope'}${ayuda && `. ${ayuda}`}`}
      onPointerDown={baja} onPointerMove={mueve} onPointerUp={sube} onPointerCancel={soltar} onKeyDown={conTecla}
      onClick={() => {
        if (!conDedo.current) alTocar();
        conDedo.current = false;
      }}
    >
      <i className="tope-color" aria-hidden="true" />
      {!!pista?.suele && !p.tapada && <i className="tope-suele" style={{ '--suele': parteDe(pista.suele) } as CSSProperties} aria-hidden="true" />}
      <Ficha nombre={nombre} {...aspecto} />
      <span className="tope-dice">
        <span>{nombre}</span>
        <b>{ve ? dinero(ve) : 'Sin tope'}</b>
        {ayuda && <small data-ojo={yaPaso || undefined}>{ayuda}</small>}
      </span>
    </div>
  );
}

/** El dedo que llena la primera barra, tres veces. Con «reducir movimiento» se queda quieto en el borde del color. */
function useMuestra(activa: boolean) {
  const lista = useRef<HTMLDivElement>(null);
  const dedo = useRef<SVGSVGElement>(null);
  const [muestra, setMuestra] = useState<number>();
  useEffect(() => {
    if (!activa) return;
    const [l, d] = [lista.current!, dedo.current!];
    let sigue = true;
    const pon = (parte: number, opacidad: number, escala = 1) => {
      const barra = l.querySelector<HTMLElement>('.tope-barra')!;
      const x = NACE + parte * (barra.offsetWidth - NACE - SOBRA);
      Object.assign(d.style, { transform: `translate(${x}px, ${barra.offsetTop + barra.offsetHeight * 0.55}px) scale(${escala})`, opacity: String(opacidad) });
    };
    if (sinMovimiento()) {
      pon(0, 1);
      return;
    }
    /** Va de 0 a 1 en ese tiempo, suave al salir y al llegar. */
    const lleva = (ms: number, hace: (t: number) => void) =>
      new Promise<void>((bien) => {
        const desde = performance.now();
        const cuadro = (ahora: number) => {
          const t = Math.max(0, Math.min(1, (ahora - desde) / ms));
          if (sigue) hace(t * t * (3 - 2 * t));
          if (sigue && t < 1) requestAnimationFrame(cuadro);
          else bien();
        };
        requestAnimationFrame(cuadro);
      });
    const HASTA = parteDe(400_000);
    void (async () => {
      await pausa(900);
      for (let i = 0; i < 3 && sigue; i++) {
        await lleva(320, (t) => pon(0, t));
        await lleva(140, (t) => pon(0, 1, 1 - 0.14 * t));
        await lleva(1150, (t) => {
          pon(HASTA * t, 1, 0.86);
          setMuestra(enLaBarra(HASTA * t));
        });
        await pausa(sigue ? 550 : 0);
        await lleva(300, (t) => pon(HASTA, 1 - t, 0.86 + 0.14 * t));
        await pausa(sigue ? 700 : 0);
        if (sigue) setMuestra(undefined);
        await pausa(sigue ? 1500 : 0);
      }
    })();
    return () => {
      sigue = false;
      setMuestra(undefined);
    };
  }, [activa]);
  return { lista, dedo, muestra };
}

export function Deslizar({ datos, limites, pistas, alCambiar }: { datos: DatosFinanzas; limites: Limites; pistas?: Record<string, Pista>; alCambiar: (l: Limites) => void }) {
  const [suyo, setSuyo] = useState(() => Object.values(limites).some(Boolean));
  const [escribe, setEscribe] = useState('');
  const { lista, dedo, muestra } = useMuestra(!suyo);
  const pon = (c: string, monto: number) => alCambiar({ ...limites, [c]: monto });
  return (
    <>
      <div className="topes" ref={lista} onPointerDown={() => setSuyo(true)} onKeyDown={(e) => e.key !== 'Tab' && setSuyo(true)}>
        {Object.entries(limites).map(([c, monto], i) => (
          <Barra key={c} datos={datos} nombre={c} monto={monto} pista={pistas?.[c]} muestra={i || suyo ? undefined : muestra} alCambiar={(n) => pon(c, n)} alTocar={() => setEscribe(c)} />
        ))}
        {!suyo && <Dedo ref={dedo} />}
      </div>
      {escribe && (
        <HojaMonto
          titulo={`Tope de ${escribe}`}
          subtitulo="Cuánto quieres gastar al mes. En cero queda sin tope."
          etiqueta={`Tope de ${escribe}, en pesos`}
          inicial={limites[escribe]}
          accion="Listo"
          revisar={() => ''}
          alGuardar={(n) => {
            pon(escribe, n);
            setEscribe('');
          }}
          alCerrar={() => setEscribe('')}
        />
      )}
    </>
  );
}

/** Cómo se va repartiendo el mes: el tope que queda, y un pedazo de color por categoría. */
export function Reparto({ datos, limites, tope, alDia }: { datos: DatosFinanzas; limites: Limites; tope: number; alDia: number }) {
  const suman = Object.values(limites).reduce((t, n) => t + n, 0);
  /** Sale de las barras: si no, es uno que ya se había puesto para todo. */
  const solo = tope === suman;
  const puestos = Object.entries(limites).filter(([, n]) => n > 0);
  return (
    <div className="reparto">
      <p>
        <span>{tope || !suman ? 'Tope del mes' : 'Entre todas'}</span>
        <Cifra valor={tope || suman} escribir={dinero} tope="1.5rem" />
      </p>
      <div className="reparto-tira" aria-hidden="true">
        {puestos.map(([c, n]) => (
          <i key={c} data-color={aspectoDe(datos, 'gasto', c).color} style={{ flexGrow: n / Math.max(1, tope || suman) }} />
        ))}
      </div>
      <p className="reparto-dia">{tope ? (alDia >= 100 ? `Son unos ${dinero(alDia)} al día. ${solo ? 'Lo que dejes sin tope no cuenta aquí.' : 'Es para todo lo que gastes.'}` : 'Es muy poquito para un mes.') : suman ? 'El mes completo no tiene tope: se avisa en cada una.' : 'Sin topes, el marranito mide contra lo que te entre.'}</p>
    </div>
  );
}
