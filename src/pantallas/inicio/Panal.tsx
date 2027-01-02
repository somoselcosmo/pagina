import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { ajustes, ordenarModulos } from '../../base/ajustes';
import { useCajon } from '../../base/cajon';
import { sinRodar } from '../../base/dedo';
import { A_LA_VISTA, modulo, sinNada, type IdModulo } from '../../modulos/catalogo';
import Personaje from '../../modulos/dibujos/Personaje';
import { useEstado, usePaquete } from '../../modulos/paquetes';
import { useGuardar, vibrar } from '../../piezas/avisos';
import EnCelda from '../../piezas/EnCelda';
import { columnasDe, filasDe, FORMA, masCerca, mover, sitioDe, vanCorridas } from './celdas';

/** Con el dedo quieto esto, la celda se despega. */
const DESPEGA_MS = 420;
/** Hasta que el dedo no se corra esto, es un toque. */
const SE_CORRE_PX = 8;

/** Lo ancho del panal la última vez, en tamaños de letra: al volver a Inicio, las celdas ya salen en su sitio. */
let anchoDeAntes = 0;

interface Props {
  hoy: string;
  ordenando: boolean;
  alOrdenar: () => void;
  alAbrir: (id: IdModulo) => void;
  /** Uno que no se ha descargado: primero se presenta */
  alConocer: (id: IdModulo) => void;
}

/** Todos los módulos a la vista, cada uno en su celda. Los descargados van primero y se ordenan arrastrándolos; los demás, a lápiz. */
export default function Panal({ hoy, ordenando, alOrdenar, alAbrir, alConocer }: Props) {
  const a = useCajon(ajustes);
  const guardar = useGuardar({ seguidos: true });
  const yo = useRef<HTMLDivElement>(null);

  /** Cómo van quedando mientras se arrastran. Se guarda al soltar. */
  const [van, setVan] = useState<IdModulo[] | null>(null);
  const orden = van ? ordenarModulos(a, van).modulos : a.modulos;
  /** La que va en el dedo, y dónde */
  const [lleva, setLleva] = useState<{ id: IdModulo; x: number; y: number } | null>(null);
  /** La que se tocó para ponerla en otro sitio, sin arrastrar */
  const [escogida, setEscogida] = useState<IdModulo | null>(null);
  if (!ordenando && escogida) setEscogida(null);
  // Mientras se ordena, las celdas cambian de sitio pero no de puesto en la página: si no, el dedo suelta la que lleva.
  const quietas = useRef(orden);
  if (!ordenando || quietas.current.length !== orden.length) quietas.current = orden;

  const porConocer = A_LA_VISTA.filter((m) => !orden.includes(m.id));
  const [ancho, setAncho] = useState(anchoDeAntes);
  useLayoutEffect(() => {
    const medir = () => setAncho((anchoDeAntes = yo.current!.offsetWidth / parseFloat(getComputedStyle(document.documentElement).fontSize)));
    medir();
    const ojo = new ResizeObserver(medir);
    ojo.observe(yo.current!);
    return () => ojo.disconnect();
  }, []);
  const corridas = vanCorridas(A_LA_VISTA.length, ancho);
  const enSitio = (i: number) => {
    const [f, c] = sitioDe(i, corridas);
    return { '--fila': f, '--columna': c } as CSSProperties;
  };

  const poner = async (l: IdModulo[]) => {
    setVan(l);
    await guardar(() => ajustes.cambiar((d) => ordenarModulos(d, l)));
    setVan((x) => (x === l ? null : x));
  };
  const aOtroPuesto = (id: IdModulo, i: number) => {
    if (i < 0 || i >= orden.length || orden[i] === id) return;
    vibrar();
    void poner(mover(orden, id, i));
  };

  // ---------- Arrastrar ----------
  const dedo = useRef<{ id: IdModulo; x: number; y: number; dx: number; dy: number; espera: number; va: boolean } | null>(null);
  /** Lo que se acaba de soltar no es un toque */
  const recien = useRef(false);
  useEffect(() => sinRodar(yo.current!, () => !!dedo.current?.va), []);
  useEffect(() => () => window.clearTimeout(dedo.current?.espera), []);

  const donde = (x: number, y: number) => {
    const { left, top } = yo.current!.getBoundingClientRect();
    return { x: x - left - dedo.current!.dx, y: y - top - dedo.current!.dy };
  };
  const despegar = (x: number, y: number) => {
    const d = dedo.current!;
    window.clearTimeout(d.espera);
    d.va = true;
    vibrar();
    alOrdenar();
    setEscogida(null);
    setLleva({ id: d.id, ...donde(x, y) });
  };
  const alBajar = (e: PointerEvent<HTMLButtonElement>, id: IdModulo) => {
    recien.current = false;
    if (!e.isPrimary || e.button) return;
    const r = e.currentTarget.getBoundingClientRect();
    const [x, y] = [e.clientX, e.clientY];
    e.currentTarget.setPointerCapture(e.pointerId);
    dedo.current = { id, x, y, dx: x - r.left, dy: y - r.top, va: false, espera: window.setTimeout(() => dedo.current && despegar(x, y), DESPEGA_MS) };
  };
  const alMover = (e: PointerEvent<HTMLButtonElement>) => {
    const d = dedo.current;
    if (!d || !e.isPrimary) return;
    if (!d.va) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < SE_CORRE_PX) return;
      if (!ordenando) return soltar(); // se está bajando la pantalla
      despegar(e.clientX, e.clientY);
    }
    const p = donde(e.clientX, e.clientY);
    setLleva({ id: d.id, ...p });
    const celda = e.currentTarget.offsetWidth;
    const paso = (yo.current!.offsetWidth - celda) / (columnasDe(corridas) - 1);
    const i = masCerca(p.x / paso, p.y / paso, orden.length, corridas);
    if (orden[i] === d.id) return;
    vibrar();
    setVan(mover(orden, d.id, i));
  };
  const soltar = () => {
    const d = dedo.current;
    if (!d) return;
    window.clearTimeout(d.espera);
    dedo.current = null;
    recien.current = d.va;
    setLleva(null);
    if (d.va && van) void poner(van);
  };

  // ---------- Tocar ----------
  const alTocar = (id: IdModulo) => {
    if (recien.current) return void (recien.current = false);
    if (!ordenando) return alAbrir(id);
    if (!escogida) return setEscogida(id);
    aOtroPuesto(escogida, orden.indexOf(id));
    setEscogida(null);
  };
  const alTeclear = (e: KeyboardEvent, id: IdModulo) => {
    const paso = ordenando && { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    aOtroPuesto(id, orden.indexOf(id) + paso);
  };

  return (
    <section className={`panal${ordenando ? ' ordenando' : ''}`} aria-label="Tus módulos">
      <div ref={yo} className="panal-celdas" style={{ '--filas': filasDe(A_LA_VISTA.length, corridas), '--columnas': columnasDe(corridas) } as CSSProperties}>
        {/* Hasta saber lo ancho no salen: si no, se verían correr de un sitio al otro. */}
        {ancho > 0 && quietas.current.map((id) => {
          const i = orden.indexOf(id);
          const enLaMano = lleva?.id === id;
          return (
            <Celda
              key={id}
              id={id}
              hoy={hoy}
              className={enLaMano ? ' en-la-mano' : escogida === id ? ' escogida' : ''}
              style={enLaMano ? { left: lleva.x, top: lleva.y } : enSitio(i)}
              {...(ordenando ? { 'aria-label': `${modulo(id).nombre}, puesto ${i + 1} de ${orden.length}`, 'aria-pressed': escogida === id } : { 'aria-label': `Abrir ${modulo(id).nombre}`, 'aria-describedby': `dato-${id}` })}
              onPointerDown={(e) => alBajar(e, id)}
              onPointerMove={alMover}
              onPointerUp={soltar}
              onPointerCancel={soltar}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => alTeclear(e, id)}
              onClick={() => alTocar(id)}
            />
          );
        })}
        {ancho > 0 && porConocer.map((m, i) => (
          <PorConocer key={m.id} id={m.id} style={enSitio(orden.length + i)} disabled={ordenando} onClick={() => alConocer(m.id)} />
        ))}
      </div>
    </section>
  );
}

const Hexagono = () => (
  <svg className="celda-forma" viewBox="-1.5 -1.5 103 118.47" aria-hidden="true" focusable="false">
    <path d={FORMA} />
  </svg>
);

/** Uno que no se ha descargado. Si se quitó y tiene datos, no es que falte conocerlo. */
function PorConocer({ id, ...boton }: { id: IdModulo } & Omit<ComponentProps<'button'>, 'id' | 'className'>) {
  const m = modulo(id);
  const conDatos = !sinNada(m, useCajon(m.cajon));
  const bajando = useEstado(id) === 'bajando';
  const dato = bajando ? 'Descargando…' : m.estado === 'pronto' ? 'Pronto' : conDatos ? 'Sin descargar' : 'Por conocer';
  return (
    <button type="button" className={`celda celda-nueva modulo-${id}`} {...boton} aria-label={`Conocer ${m.nombre}`} aria-describedby={`dato-${id}`}>
      <Hexagono />
      <EnCelda de={id} dibujo={<Personaje de={id} estado={bajando ? 'bajando' : 'boceto'} />} dato={dato} />
    </button>
  );
}

function Celda({ id, hoy, className, ...boton }: { id: IdModulo; hoy: string; className: string } & Omit<ComponentProps<'button'>, 'id' | 'className'>) {
  const p = usePaquete(id);
  const bajando = useEstado(id) === 'bajando';
  return (
    <button type="button" className={`celda modulo-${id}${className}`} {...boton}>
      <Hexagono />
      {/* Si a este celular le falta bajarlo, al abrirlo se dice qué hacer (piezas/FaltaBajar.tsx). */}
      {p ? <p.Celda hoy={hoy} /> : <EnCelda de={id} dibujo={<Personaje de={id} estado={bajando ? 'bajando' : 'boceto'} />} dato={bajando ? 'Bajando…' : 'Falta bajar'} />}
    </button>
  );
}
