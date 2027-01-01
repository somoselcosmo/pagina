import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { hoyISO } from '../../base/fechas';
import { nuevoId } from '../../base/formato';
import { sinMovimiento } from '../../base/movimiento';
import { useAviso, useGuardar, vibrar } from '../../piezas/avisos';
import Flor, { type CualFlor } from '../dibujos/Flor';
import type { ControlMatera } from '../dibujos/Matera';
import { tocar } from './cambios';
import type { Cambiar } from './contexto';
import { noSeDevuelve, planEn, type DelDia } from './cuentas';
import { alcanza } from '../dormir';
import { elDe } from '../ejercicio';
import { conMinutos, useAnotar, useJuntos, useNocheDe } from './enLosDos';
import HojaCuanto from './hojas/HojaCuanto';
import HojaNoche from './hojas/HojaNoche';
import type { Habito } from './tipos';
import { comoFue, SE_CORRIGE } from './textos';

const VUELA_MS = 520;
const LADO = 44;
/** Lo que se queda sonriendo cuando le cae una flor. */
const SONRIE_MS = 1400;

interface Viaje {
  id: string;
  flor: CualFlor;
  /** El redondel que se tocó, y el capullo donde se va a abrir. */
  desde: DOMRect;
  hasta: DOMRect;
}

/** La flor que se abrió en el redondel hace un arco hasta su tallo. */
function UnVuelo({ viaje: { flor, desde: a, hasta: b }, alCaer, alAcabar }: { viaje: Viaje; alCaer: () => void; alAcabar: () => void }) {
  const yo = useRef<HTMLDivElement>(null);
  const avisos = useRef({ alCaer, alAcabar });
  avisos.current = { alCaer, alAcabar };
  useEffect(() => {
    const x = b.left + b.width / 2 - (a.left + a.width / 2);
    const y = b.top + b.height / 2 - (a.top + a.height / 2);
    const paso = yo.current!.animate(
      [
        { transform: 'translate(0, 0) scale(0.7) rotate(0deg)', opacity: 0.3 },
        { transform: `translate(${x * 0.35}px, ${y * 0.55 - 40}px) scale(1.1) rotate(-50deg)`, opacity: 1, offset: 0.42 },
        { transform: `translate(${x}px, ${y - 12}px) scale(0.75) rotate(-110deg)`, opacity: 1, offset: 0.86 },
        { transform: `translate(${x}px, ${y}px) scale(0.6) rotate(-120deg)`, opacity: 0 },
      ],
      { duration: VUELA_MS, easing: 'cubic-bezier(0.35, 0, 0.45, 1)', fill: 'forwards' },
    );
    const cae = window.setTimeout(() => avisos.current.alCaer(), VUELA_MS * 0.86);
    paso.onfinish = () => avisos.current.alAcabar();
    return () => {
      window.clearTimeout(cae);
      paso.onfinish = null;
      paso.cancel();
    };
  }, [a, b]);
  return createPortal(
    <div ref={yo} className="h-volando" aria-hidden="true" style={{ left: a.left + a.width / 2 - LADO / 2, top: a.top + a.height / 2 - LADO / 2 }}>
      <Flor {...flor} />
    </div>,
    document.body,
  );
}

/** Marcar con un toque, desde la lista de hoy o desde Inicio: se guarda, y la flor vuela a la matera que está en `sitio`. `suControl`, si la matera es de otra pieza. */
export function useMarcar(fecha: string, cambiar: Cambiar, sitio: RefObject<HTMLElement | null>, suControl?: RefObject<ControlMatera | null>) {
  const avisar = useAviso();
  const anotar = useAnotar(cambiar);
  const juntos = useJuntos();
  const propio = useRef<ControlMatera>(null);
  const control = suControl ?? propio;
  const [viajes, setViajes] = useState<Viaje[]>([]);
  /** El ejercicio del que se está diciendo cuánto duró */
  const [cuanto, setCuanto] = useState<Habito | null>(null);
  /** El de dormir al que le falta la noche: se anota aquí mismo, y queda en Salud */
  const [deNoche, setDeNoche] = useState<Habito | null>(null);
  const nocheDe = useNocheDe();
  const guardar = useGuardar();
  const [sonrie, setSonrie] = useState(0);
  useEffect(() => {
    if (!sonrie) return;
    const t = window.setTimeout(() => setSonrie(0), SONRIE_MS);
    return () => window.clearTimeout(t);
  }, [sonrie]);
  const caer = useCallback(() => {
    control.current?.brincar();
    setSonrie((n) => n + 1);
  }, [control]);

  const marcar = ({ h, lleva, meta }: DelDia, boton: HTMLElement) => {
    // El de dormir se marca con la noche: si ya está anotada, no hay más que decir.
    const noche = h.hechos[fecha] ? undefined : nocheDe(h, fecha);
    if (noche !== undefined) return noche ? avisar({ texto: `${comoFue(h, noche, fecha === hoyISO() ? 'Anoche' : 'Esa noche')}. ${SE_CORRIGE.sueno.hoy}` }) : setDeNoche(h);
    if (h.solo && noSeDevuelve(h, fecha, juntos(h))) return avisar({ texto: SE_CORRIGE[h.solo].hoy });
    anotar(h, fecha, (d) => tocar(d, h.id, fecha));
    vibrar();
    if (lleva + 1 !== meta) return;
    // Su nombre no dice cuánto: sin eso, en Salud suma el día pero no los minutos.
    if (h.solo === 'ejercicio' && juntos(h) && !elDe(h.nombre).min) avisar({ texto: 'Quedó también en Salud', seguir: { texto: '¿Cuánto duraste?', hacer: () => setCuanto(h) } });
    const flor = sitio.current?.querySelector(`[data-flor="${CSS.escape(h.id)}"]`)?.getBoundingClientRect();
    const ventana = sitio.current?.closest('.contenido')?.getBoundingClientRect();
    const seVe = flor && ventana && flor.top >= ventana.top - 8 && flor.bottom <= ventana.bottom;
    if (!seVe || sinMovimiento()) return caer();
    setViajes((l) => [...l, { id: nuevoId(), flor: { forma: h.forma, color: h.color }, desde: boton.querySelector('.h-redondel')!.getBoundingClientRect(), hasta: flor }]);
  };
  const vuelos = (
    <>
      {viajes.map((v) => (
        <UnVuelo key={v.id} viaje={v} alCaer={caer} alAcabar={() => setViajes((l) => l.filter((x) => x.id !== v.id))} />
      ))}
      {deNoche && <HojaNoche fecha={fecha} alAnotar={(n) => alcanza(n, planEn(deNoche, fecha)!.pide!) && caer()} alCerrar={() => setDeNoche(null)} />}
      {cuanto && (
        <HojaCuanto
          h={cuanto}
          alCerrar={() => setCuanto(null)}
          alGuardar={async (min) => {
            if (await guardar(() => conMinutos(cuanto, fecha, min), { texto: `Quedó en Salud: ${min} minutos` })) setCuanto(null);
          }}
        />
      )}
    </>
  );
  return { marcar, vuelos, llegando: viajes.length > 0, control, sonrie: sonrie > 0 };
}
