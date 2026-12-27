import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useCajon } from '../../base/cajon';
import { useSeDuerme } from '../../base/dormir';
import { useGiro } from '../../base/movimiento';
import { useColorDeBarra } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import { useAviso, useGuardar } from '../../piezas/avisos';
import BarraAbajo from '../../piezas/BarraAbajo';
import Icono from '../../piezas/Icono';
import type { PropsPantalla } from '../ficha';
import { Contexto, type EnSalud, type HojaSalud, type LoDeEncima, type VistaSalud } from './contexto';
import { salud } from './datos';
import { sinCambio } from './deshacer';
import EnMarcha from './EnMarcha';
import HojaAnotar from './hojas/HojaAnotar';
import HojaCorregir from './hojas/HojaCorregir';
import HojaMedida from './hojas/HojaMedida';
import HojaMeta from './hojas/HojaMeta';
import HojaSemana from './hojas/HojaSemana';
import Medicion from './medicion/Medicion';
import Medirme from './Medirme';
import Moverme from './Moverme';
import type { DatosSalud, Que } from './tipos';
import Voy from './Voy';

const SECCIONES = [
  { id: 'voy', texto: 'Cómo voy', icono: 'carrera' },
  { id: 'mover', texto: 'Moverme', icono: 'corriendo' },
  { id: 'medir', texto: 'Medirme', icono: 'cronometro' },
] as const;
/** El fondo de Salud (porFuera.css). */
const FONDO = { claro: '#EEF0F1', oscuro: '#121416' };

/** Lo que se dejó sin guardar y se pidió de vuelta desde afuera: espera a que se vuelva a entrar. */
let pendiente: HojaSalud | undefined;

export default function Salud({ vista: v, alCambiarVista, alSalir, anotar }: PropsPantalla) {
  const vista = v as VistaSalud;
  const hoy = useHoy();
  const datos = useCajon(salud);
  const guardar = useGuardar();
  const avisar = useAviso();
  useColorDeBarra(FONDO);

  // Desde Inicio se llega a anotar o, si hay un cronómetro corriendo, a verlo.
  const [encima, setEncima] = useState<LoDeEncima | undefined>(() => (anotar && datos.marcha && !pendiente ? { que: 'marcha' } : undefined));
  const [alLlegar] = useState<HojaSalud | undefined>(() => pendiente ?? (anotar && !datos.marcha ? { que: 'anotar' } : undefined));
  const numero = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; hoja: HojaSalud }[]>(() => (alLlegar ? [{ n: 0, hoja: alLlegar }] : []));
  const abrir = useCallback((hoja: HojaSalud) => setHojas((l) => [...l, { n: ++numero.current, hoja }]), []);
  const cerrar = (n: number) => setHojas((l) => l.filter((x) => x.n !== n));
  const tapar = useCallback((x?: LoDeEncima) => {
    if (x) setHojas([]);
    setEncima(x);
  }, []);

  const estoy = useRef(false);
  useEffect(() => {
    pendiente = undefined;
    estoy.current = true;
    return () => void (estoy.current = false);
  }, []);
  const dejar = useCallback(
    (hoja: HojaSalud) =>
      avisar({
        texto: 'Quedó sin guardar',
        deshacer: async () => {
          if (estoy.current) abrir(hoja);
          else pendiente = hoja;
        },
      }),
    [avisar, abrir],
  );

  const cambiar = useCallback(
    (hacer: (d: DatosSalud) => DatosSalud, aviso?: string, desde?: DatosSalud) => {
      let antes = salud.valor();
      let despues = antes;
      return guardar(
        () => salud.cambiar((d) => (despues = hacer((antes = d)))),
        aviso ? { texto: aviso, deshacer: () => salud.cambiar((d) => sinCambio(d, desde ?? antes, despues)) } : undefined,
      );
    },
    [guardar],
  );

  const [que, setQue] = useState<Que>(() => datos.marcha?.que ?? datos.movs.at(-1)?.que ?? 'caminar');
  const giro = useGiro(String(SECCIONES.findIndex((s) => s.id === vista)));
  const ir = useCallback((a: VistaSalud) => a !== vista && alCambiarVista(a), [vista, alCambiarVista]);
  const enSalud = useMemo((): EnSalud => ({ datos, hoy, que, setQue, ir, abrir, tapar, dejar, cambiar }), [datos, hoy, que, ir, abrir, tapar, dejar, cambiar]);
  return (
    <Contexto value={enSalud}>
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={alSalir} aria-label="Volver">
          <Icono nombre="atras" />
        </button>
        <h1>Salud</h1>
      </header>
      <Contenido key={vista} giro={giro}>
        {vista === 'mover' ? <Moverme /> : vista === 'medir' ? <Medirme /> : <Voy />}
      </Contenido>
      <BarraAbajo etiqueta="Secciones de Salud" botones={SECCIONES} actual={vista} alIr={alCambiarVista} central={{ texto: 'Anotar', icono: 'mas', accion: () => abrir({ que: 'anotar' }) }} />
      {encima?.que === 'marcha' && datos.marcha && <EnMarcha marcha={datos.marcha} />}
      {encima?.que === 'medicion' && <Medicion ids={encima.ids} />}
      {hojas.map(({ n, hoja: h }) => {
        const alCerrar = () => cerrar(n);
        if (h.que === 'meta') return <HojaMeta key={n} alCerrar={alCerrar} />;
        if (h.que === 'semana') return <HojaSemana key={n} lunes={h.lunes} alCerrar={alCerrar} />;
        if (h.que === 'medida') return <HojaMedida key={n} id={h.id} alCerrar={alCerrar} />;
        if (h.que === 'corregir') return <HojaCorregir key={n} id={h.id} fecha={h.fecha} alCerrar={alCerrar} />;
        return <HojaAnotar key={n} {...h} alCerrar={alCerrar} />;
      })}
    </Contexto>
  );
}

/** El corazón late mientras alguien mire: si un rato nadie toca la pantalla, descansa. */
function Contenido({ giro, children }: { giro?: string; children: ReactNode }) {
  const yo = useRef<HTMLElement>(null);
  useSeDuerme(yo);
  return (
    <main className="contenido" ref={yo} data-giro={giro}>
      {children}
    </main>
  );
}
