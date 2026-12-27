import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { useGiro } from '../../base/movimiento';
import { useColorDeBarra } from '../../base/tema';
import { useCapa } from '../../base/useCapa';
import { useDeNoche, useHoy } from '../../base/useHoy';
import { useAviso, useGuardar } from '../../piezas/avisos';
import BarraAbajo from '../../piezas/BarraAbajo';
import type { PropsPantalla } from '../ficha';
import { colorDeArriba } from './climas';
import { Contexto, moverA, type Borrador, type EnAnimo, type HojaAnimo, type VistaAnimo } from './contexto';
import { animo } from './datos';
import { sinCambio } from './deshacer';
import HojaDia from './hojas/HojaDia';
import { HojaCosa, HojaEscribir } from './hojas/HojaEscribir';
import HojaMarca from './hojas/HojaMarca';
import HojaParaguas from './hojas/HojaParaguas';
import Hoy, { EN_REPOSO } from './Hoy';
import Mapa from './Mapa';
import Respirar, { LA_TORMENTA } from './Respirar';
import type { DatosAnimo } from './tipos';
import VistaRuana from './VistaRuana';

const SECCIONES = [
  { id: 'hoy', texto: 'Hoy', icono: 'cometa' },
  { id: 'ruana', texto: 'Ruana', icono: 'ruana' },
] as const;
const BARRA = { claro: '#E9F5F7', oscuro: '#0A171B' };
/** De la principal hacia adentro: así se sabe por qué lado entra cada una. */
const ORDEN: readonly VistaAnimo[] = ['hoy', 'mapa', 'ruana', 'respirar'];

/** Algo que se escribió y no se guardó: si se sale del módulo y se vuelve ese día, sigue ahí. */
let pendiente: { borrador: Borrador; hoy: string; marcas: DatosAnimo['marcas'] } | undefined;

export default function Animo({ vista: v, alCambiarVista, alSalir, anotar }: PropsPantalla) {
  const vista = v as VistaAnimo;
  const hoy = useHoy();
  const noche = useDeNoche();
  const datos = useCajon(animo);
  const guardar = useGuardar();
  const avisar = useAviso();
  const { marcas } = datos;
  const ultima = marcas.findLast((m) => m.fecha === hoy);

  const [borrador, setBorrador] = useState<Borrador | null>(() => {
    // Si se borraron los datos o cambiaron por otro lado, eso ya no va.
    if (pendiente?.hoy === hoy && pendiente.marcas === marcas) return pendiente.borrador;
    return anotar ? moverA(null, ultima ?? EN_REPOSO) : null;
  });
  useEffect(() => {
    pendiente = borrador?.texto && !marcas.some((m) => m.id === borrador.id) ? { borrador, hoy, marcas } : undefined;
  }, [borrador, hoy, marcas]);
  const dejar = () => {
    const era = pendiente;
    if (era)
      avisar({
        texto: 'Quedó sin guardar',
        deshacer: async () => {
          pendiente = era;
          setBorrador(era.borrador);
        },
      });
    setBorrador(null);
  };
  // Lo que se está marcando se puede dejar con «atrás», como cualquier hoja.
  useCapa(!!borrador && vista === 'hoy', 'hoja', dejar);

  // La barra del celular sigue el cielo.
  const { viento, altura } = vista === 'respirar' ? LA_TORMENTA : (borrador ?? ultima ?? EN_REPOSO);
  const arriba = colorDeArriba({ viento, altura }, noche);
  const conCielo = vista === 'hoy' || vista === 'respirar';
  useColorDeBarra(useMemo(() => (conCielo ? { claro: arriba, oscuro: arriba } : BARRA), [conCielo, arriba]));
  const giro = useGiro(String(ORDEN.indexOf(vista)));

  const numero = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; hoja: HojaAnimo }[]>([]);
  const abrir = useCallback((hoja: HojaAnimo) => setHojas((l) => [...l, { n: ++numero.current, hoja }]), []);
  const cerrar = (n: number) => setHojas((l) => l.filter((x) => x.n !== n));

  const cambiar = useCallback(
    (hacer: (d: DatosAnimo) => DatosAnimo, aviso?: string) => {
      let antes: DatosAnimo;
      let despues: DatosAnimo;
      return guardar(() => animo.cambiar((d) => (despues = hacer((antes = d)))), aviso ? { texto: aviso, deshacer: () => animo.cambiar((d) => sinCambio(d, antes, despues)) } : undefined);
    },
    [guardar],
  );

  const enAnimo: EnAnimo = { datos, hoy, noche, abrir, cambiar, ir: alCambiarVista, volver: () => (vista === 'hoy' ? alSalir() : alCambiarVista('hoy')), borrador, setBorrador, dejar };
  return (
    <Contexto value={enAnimo}>
      <div className="a-vista" key={vista} data-giro={giro}>
        {vista === 'ruana' ? <VistaRuana /> : vista === 'mapa' ? <Mapa /> : vista === 'respirar' ? <Respirar /> : <Hoy key={hoy} />}
      </div>
      {vista !== 'respirar' && (
        <BarraAbajo etiqueta="Secciones de Ánimo" botones={SECCIONES} actual={vista === 'mapa' ? 'hoy' : vista} alIr={alCambiarVista} central={{ texto: 'Paraguas', icono: 'paraguas', accion: () => abrir({ que: 'paraguas' }) }} />
      )}
      {hojas.map(({ n, hoja: h }) => {
        const alCerrar = () => cerrar(n);
        if (h.que === 'paraguas') return <HojaParaguas key={n} alCerrar={alCerrar} />;
        if (h.que === 'escribir') return <HojaEscribir key={n} alCerrar={alCerrar} />;
        if (h.que === 'cosa') return <HojaCosa key={n} alCerrar={alCerrar} />;
        if (h.que === 'dia') return <HojaDia key={n} fecha={h.fecha} alCerrar={alCerrar} />;
        return <HojaMarca key={n} fecha={h.fecha} id={h.id} alCerrar={alCerrar} />;
      })}
    </Contexto>
  );
}
