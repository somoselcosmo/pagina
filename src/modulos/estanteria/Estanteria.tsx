import { useCallback, useEffect, useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { useGiro } from '../../base/movimiento';
import { useColorDeBarra } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import { useAviso, useGuardar } from '../../piezas/avisos';
import BarraAbajo from '../../piezas/BarraAbajo';
import type { PropsPantalla } from '../ficha';
import { Contexto, type EnEstanteria, type HojaEst, type Llega, type VistaEst } from './contexto';
import { laDeAhora, SIN_FILTRO, type IdRato } from './cuentas';
import { estanteria } from './datos';
import { sinCambio } from './deshacer';
import HojaCaja from './hojas/HojaCaja';
import HojaCinta from './hojas/HojaCinta';
import HojaEscoge from './hojas/HojaEscoge';
import HojaGuardada from './hojas/HojaGuardada';
import HojaPoner from './hojas/HojaPoner';
import HojaPrestada from './hojas/HojaPrestada';
import HojaPrestar from './hojas/HojaPrestar';
import HojaTerminar from './hojas/HojaTerminar';
import type { DatosEstanteria } from './tipos';
import VistaEstante from './VistaEstante';
import VistaPila from './VistaPila';

const SECCIONES = [
  { id: 'estante', texto: 'Estantería', icono: 'estante' },
  { id: 'pila', texto: 'La pila', icono: 'pila' },
] as const;
/** La pared (estilos/mueble.css). */
const PARED = { claro: '#D9DFA0', oscuro: '#2A2E13' };
/** Sin nada puesto, la estantería es un dibujo a lápiz sobre el papel (porFuera.css). */
const PAPEL = { claro: '#F4F5E1', oscuro: '#12140A' };

/** Lo que se dejó sin guardar y se pidió de vuelta desde afuera: espera a que se vuelva a entrar. */
let pendiente: HojaEst | undefined;

export default function Estanteria({ vista: v, alCambiarVista, alSalir, anotar }: PropsPantalla) {
  const vista = v as VistaEst;
  const hoy = useHoy();
  const datos = useCajon(estanteria);
  const guardar = useGuardar();
  const avisar = useAviso();
  useColorDeBarra(vista === 'estante' && !datos.cosas.length ? PAPEL : PARED);

  // Desde Inicio se llega a mover la cinta o, si no se va en nada, a poner algo.
  const [alLlegar] = useState<HojaEst | undefined>(() => {
    const ahora = laDeAhora(datos.cosas);
    return pendiente ?? (anotar ? (ahora ? { que: 'cosa', id: ahora.id } : { que: 'poner' }) : undefined);
  });
  const numero = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; hoja: HojaEst }[]>(() => (alLlegar ? [{ n: 0, hoja: alLlegar }] : []));
  const abrir = useCallback((hoja: HojaEst) => setHojas((l) => [...l, { n: ++numero.current, hoja }]), []);
  const cerrar = (n: number) => setHojas((l) => l.filter((x) => x.n !== n));

  const estoy = useRef(false);
  useEffect(() => {
    pendiente = undefined;
    estoy.current = true;
    return () => void (estoy.current = false);
  }, []);
  const dejar = useCallback(
    (hoja: HojaEst) =>
      avisar({
        texto: 'Quedó sin guardar',
        deshacer: async () => {
          if (estoy.current) abrir(hoja);
          else pendiente = hoja;
        },
      }),
    [avisar, abrir],
  );

  const [filtro, setFiltro] = useState(SIN_FILTRO);
  const [rato, setRato] = useState<IdRato>('');
  const llega = useRef<Llega | null>(null);
  const giro = useGiro(vista === 'pila' ? '1' : '0');

  const cambiar = useCallback(
    async (hacer: (d: DatosEstanteria) => DatosEstanteria, aviso: string, quien?: string) => {
      let antes = estanteria.valor();
      let despues = antes;
      const [esperaba, llegaria] = [llega.current, quien ? { id: quien, antes } : null];
      llega.current = llegaria;
      const quedo = await guardar(() => estanteria.cambiar((d) => (despues = hacer((antes = d)))), { texto: aviso, deshacer: () => estanteria.cambiar((d) => sinCambio(d, antes, despues)) });
      // Un segundo toque mientras se guarda no hace nada: la que estaba por llegar sigue siendo la primera.
      if (!quedo) llega.current = esperaba;
      return quedo;
    },
    [guardar],
  );

  const enEstanteria: EnEstanteria = {
    datos, hoy, vista, ir: (a) => a !== vista && alCambiarVista(a), alSalir, abrir, cerrarTodo: () => setHojas([]), dejar, cambiar, llega, filtro, setFiltro, rato, setRato,
  };
  return (
    <Contexto value={enEstanteria}>
      <div className="e-pantalla" key={vista} data-giro={giro}>
        {vista === 'pila' ? <VistaPila /> : <VistaEstante />}
      </div>
      <BarraAbajo etiqueta="Secciones de La estantería" botones={SECCIONES} actual={vista} alIr={alCambiarVista} central={{ texto: 'Agregar', icono: 'mas', accion: () => abrir({ que: 'poner' }) }} />
      {hojas.map(({ n, hoja: h }) => {
        const alCerrar = () => cerrar(n);
        if (h.que === 'poner') return <HojaPoner key={n} {...h} alCerrar={alCerrar} />;
        if (h.que === 'caja') return <HojaCaja key={n} alCerrar={alCerrar} />;
        if (h.que === 'escoge') return <HojaEscoge key={n} id={h.id} alCerrar={alCerrar} />;
        // Lo que mostraba se pudo haber quitado desde otra hoja: entonces no hay nada que ver.
        const x = datos.cosas.find((y) => y.id === h.id);
        if (!x) return null;
        if (h.que === 'terminar') return <HojaTerminar key={n} x={x} borrador={h.borrador} alCerrar={alCerrar} />;
        if (h.que === 'prestar') return <HojaPrestar key={n} x={x} alCerrar={alCerrar} />;
        if (x.en === 'voy') return <HojaCinta key={n} x={x} va={h.va} alCerrar={alCerrar} />;
        return x.prestado ? <HojaPrestada key={n} x={x} alCerrar={alCerrar} /> : <HojaGuardada key={n} x={x} alCerrar={alCerrar} />;
      })}
    </Contexto>
  );
}
