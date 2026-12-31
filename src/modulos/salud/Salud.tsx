import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { useCajon } from '../../base/cajon';
import { useSeDuerme } from '../../base/dormir';
import { useGiro } from '../../base/movimiento';
import { useColorDeBarra } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import { useAviso, useGuardar } from '../../piezas/avisos';
import BarraAbajo from '../../piezas/BarraAbajo';
import Icono from '../../piezas/Icono';
import type { PropsPantalla } from '../ficha';
import HojaCosto from '../HojaCosto';
import { CATEGORIA } from './conOtros';
import { Contexto, type EnSalud, type HojaSalud, type LoDeEncima, type VistaSalud } from './contexto';
import Cuerpo from './Cuerpo';
import { salud } from './datos';
import { sinCambio } from './deshacer';
import EnMarcha from './EnMarcha';
import HojaAnotar from './hojas/HojaAnotar';
import HojaCita from './hojas/HojaCita';
import HojaCompre from './hojas/HojaCompre';
import HojaCorregir from './hojas/HojaCorregir';
import HojaEmergencia from './hojas/HojaEmergencia';
import HojaLlevar from './hojas/HojaLlevar';
import HojaMedida from './hojas/HojaMedida';
import HojaMeta from './hojas/HojaMeta';
import HojaMetaSueno from './hojas/HojaMetaSueno';
import HojaRemedio from './hojas/HojaRemedio';
import HojaSemana from './hojas/HojaSemana';
import HojaSenti from './hojas/HojaSenti';
import HojaZona from './hojas/HojaZona';
import HojaZonas from './hojas/HojaZonas';
import Medico from './Medico';
import Medicion from './medicion/Medicion';
import Medirme from './Medirme';
import Moverme from './Moverme';
import Dormir from './sueno/Dormir';
import type { DatosSalud, Que } from './tipos';
import Voy from './Voy';

const SECCIONES = [
  { id: 'voy', texto: 'Cómo voy', icono: 'carrera' },
  { id: 'mover', texto: 'Moverme', icono: 'corriendo' },
  { id: 'dormir', texto: 'Dormir', icono: 'luna' },
] as const;
/** Lo que no está en la barra cuelga de Cómo voy. */
const ADENTRO: Partial<Record<VistaSalud, string>> = { medico: 'Médico', medir: 'Medirme', cuerpo: 'Tu cuerpo' };
/** Al pasar de una a otra, el lado depende de este orden. */
const ORDEN: VistaSalud[] = ['voy', 'medico', 'medir', 'cuerpo', 'mover', 'dormir'];
const VISTAS: Record<VistaSalud, ComponentType> = { voy: Voy, mover: Moverme, dormir: Dormir, medir: Medirme, cuerpo: Cuerpo, medico: Medico };
/** El fondo de Salud (porFuera.css). */
const FONDO = { claro: '#EEF0F1', oscuro: '#121416' };

/** Lo que se dejó sin guardar y se pidió de vuelta desde afuera: espera a que se vuelva a entrar. */
let pendiente: HojaSalud | undefined;

export default function Salud({ vista: v, alCambiarVista, alSalir, alIrA, anotar }: PropsPantalla) {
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

  const conOtro = useCallback(
    (hacer: () => Promise<() => Promise<unknown>>, aviso: string) => {
      let alReves: () => Promise<unknown>;
      return guardar(async () => void (alReves = await hacer()), { texto: aviso, deshacer: () => alReves() });
    },
    [guardar],
  );

  const [que, setQue] = useState<Que>(() => datos.marcha?.que ?? datos.movs.at(-1)?.que ?? 'caminar');
  const giro = useGiro(String(ORDEN.indexOf(vista)));
  // Si se llegó derecho a una de adentro, como a Médico desde Almanaque, al volver se sale por donde se vino.
  const adentro = ADENTRO[vista];
  const derecho = useRef(!!adentro);
  /** A Tu cuerpo se llega desde Cómo voy o desde Medirme. */
  const deMedirme = useRef(false);
  const ir = useCallback(
    (a: VistaSalud) => {
      derecho.current = false;
      deMedirme.current = vista === 'medir' && a === 'cuerpo';
      if (a !== vista) alCambiarVista(a, deMedirme.current ? 'medir' : undefined);
    },
    [vista, alCambiarVista],
  );
  const enSalud = useMemo((): EnSalud => ({ datos, hoy, que, setQue, ir, irA: alIrA, abrir, tapar, dejar, cambiar, conOtro }), [datos, hoy, que, ir, alIrA, abrir, tapar, dejar, cambiar, conOtro]);
  const Vista = VISTAS[vista] ?? Voy;
  return (
    <Contexto value={enSalud}>
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={() => (adentro && !derecho.current ? ir(deMedirme.current ? 'medir' : 'voy') : alSalir())} aria-label="Volver">
          <Icono nombre="atras" />
        </button>
        <h1 key={adentro ?? 'Salud'} className="aparece">
          {adentro ?? 'Salud'}
        </h1>
        {!adentro && (
          <button type="button" className="boton boton-suave boton-corto" onClick={() => ir('medico')}>
            Médico
          </button>
        )}
      </header>
      <Contenido key={vista} giro={giro}>
        <Vista />
      </Contenido>
      <BarraAbajo etiqueta="Secciones de Salud" botones={SECCIONES} actual={adentro ? 'voy' : (vista as Exclude<VistaSalud, 'medico' | 'medir' | 'cuerpo'>)} alIr={ir} central={{ texto: 'Anotar', icono: 'mas', accion: () => abrir(vista === 'dormir' ? { que: 'noche', conMovi: true } : { que: 'anotar' }) }} />
      {encima?.que === 'marcha' && datos.marcha && <EnMarcha marcha={datos.marcha} />}
      {encima?.que === 'medicion' && <Medicion ids={encima.ids} />}
      {hojas.map(({ n, hoja: h }) => {
        const alCerrar = () => cerrar(n);
        if (h.que === 'meta') return <HojaMeta key={n} alCerrar={alCerrar} />;
        if (h.que === 'semana') return <HojaSemana key={n} lunes={h.lunes} alCerrar={alCerrar} />;
        if (h.que === 'medida') return <HojaMedida key={n} id={h.id} alCerrar={alCerrar} />;
        if (h.que === 'corregir') return <HojaCorregir key={n} id={h.id} fecha={h.fecha} alCerrar={alCerrar} />;
        if (h.que === 'cita') return <HojaCita key={n} {...h} alCerrar={alCerrar} />;
        if (h.que === 'llevar') return <HojaLlevar key={n} {...h} alCerrar={alCerrar} />;
        if (h.que === 'costo') return <HojaCosto key={n} clase="modulo-salud sa-letra" categoria={CATEGORIA} soloAlla {...h} alCerrar={alCerrar} />;
        if (h.que === 'remedio') return <HojaRemedio key={n} {...h} alCerrar={alCerrar} />;
        if (h.que === 'compre') return <HojaCompre key={n} {...h} alCerrar={alCerrar} />;
        if (h.que === 'senti') return <HojaSenti key={n} {...h} alCerrar={alCerrar} />;
        if (h.que === 'emergencia') return <HojaEmergencia key={n} {...h} alCerrar={alCerrar} />;
        if (h.que === 'sueno') return <HojaMetaSueno key={n} {...h} alCerrar={alCerrar} />;
        if (h.que === 'zona') return <HojaZona key={n} {...h} alCerrar={alCerrar} />;
        if (h.que === 'zonas') return <HojaZonas key={n} alCerrar={alCerrar} />;
        return <HojaAnotar key={n} de={h} alCerrar={alCerrar} />;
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
