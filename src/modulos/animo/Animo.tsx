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
import Diario from './Diario';
import HojaDia from './hojas/HojaDia';
import { HojaCosa, HojaEscribir } from './hojas/HojaEscribir';
import HojaFrase from './hojas/HojaFrase';
import HojaMarca from './hojas/HojaMarca';
import HojaParaguas from './hojas/HojaParaguas';
import DormirYCielo from './DormirYCielo';
import Hoy, { EN_REPOSO } from './Hoy';
import Mapa from './Mapa';
import Respirar, { LA_TORMENTA } from './Respirar';
import TodasLasHojas from './TodasLasHojas';
import type { DatosAnimo, Punto } from './tipos';
import VistaRuana from './VistaRuana';

const SECCIONES = [
  { id: 'hoy', texto: 'Hoy', icono: 'cometa' },
  { id: 'diario', texto: 'Diario', icono: 'libreta' },
  { id: 'ruana', texto: 'Ruana', icono: 'ruana' },
  { id: 'paraguas', texto: 'Paraguas', icono: 'paraguas' },
] as const;
const BARRA = { claro: '#E9F5F7', oscuro: '#0A171B' };
/** Todas las hojas van sobre papel, como la de cada día */
const BARRA_PAPEL = { claro: '#FFFFFF', oscuro: '#12282E' };
/** De la principal hacia adentro: así se sabe por qué lado entra cada una. */
const ORDEN: readonly VistaAnimo[] = ['hoy', 'mapa', 'diario', 'ruana', 'dormir', 'respirar'];

/** Algo que se escribió y no se guardó: si se sale del módulo y se vuelve ese día, sigue ahí. */
let pendiente: { borrador: Borrador; hoy: string; marcas: DatosAnimo['marcas'] } | undefined;

export default function Animo({ vista: v, alCambiarVista, alSalir, alIrA, anotar, directo }: PropsPantalla) {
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

  // El día que se lee en el diario. Si la app quedó abierta desde anoche, amanece en la hoja de hoy, salvo que se esté escribiendo.
  const [dia, setDia] = useState(hoy);
  const [eraHoy, setEraHoy] = useState(hoy);
  if (eraHoy !== hoy && !(document.activeElement instanceof HTMLTextAreaElement)) {
    setEraHoy(hoy);
    if (dia === eraHoy) setDia(hoy);
  }
  /** Se están viendo todas las hojas, o buscando en ellas. «Atrás» vuelve a la del día. */
  const [todas, setTodas] = useState(false);
  const [busca, setBusca] = useState({ texto: '', mes: '' });
  const enTodas = todas && vista === 'diario';
  useCapa(enTodas, 'pantalla', () => setTodas(false));

  /** El cielo que se ve en «Dormir y mi cielo». */
  const [delSueno, setDelSueno] = useState<Punto>(EN_REPOSO);
  // De ahí, «atrás» vuelve a la Ruana, que es donde está su entrada.
  const ir = (a: VistaAnimo) => alCambiarVista(a, a === 'dormir' ? 'ruana' : undefined);
  const volver = () => (vista === 'hoy' || (vista === 'dormir' && directo) ? alSalir() : ir(vista === 'dormir' ? 'ruana' : 'hoy'));

  // La barra del celular sigue el cielo.
  const { viento, altura } =
    vista === 'respirar' ? LA_TORMENTA : vista === 'dormir' ? delSueno : vista === 'diario' ? (marcas.findLast((m) => m.fecha === dia) ?? EN_REPOSO) : (borrador ?? ultima ?? EN_REPOSO);
  const arriba = colorDeArriba({ viento, altura }, noche);
  const conCielo = vista === 'hoy' || vista === 'dormir' || vista === 'respirar' || (vista === 'diario' && !todas);
  useColorDeBarra(useMemo(() => (conCielo ? { claro: arriba, oscuro: arriba } : enTodas ? BARRA_PAPEL : BARRA), [conCielo, arriba, enTodas]));
  const giro = useGiro(ORDEN.indexOf(vista) + (enTodas ? '+' : ''));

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

  const alTocar = (id: (typeof SECCIONES)[number]['id']) => {
    if (id === 'paraguas') return abrir({ que: 'paraguas' });
    // Al diario se entra siempre por la hoja de hoy.
    setTodas(false);
    setDia(hoy);
    ir(id);
  };

  const enAnimo: EnAnimo = { datos, hoy, noche, abrir, cambiar, ir, irA: alIrA, volver, borrador, setBorrador, dejar };
  return (
    <Contexto value={enAnimo}>
      <div className="a-vista" key={enTodas ? 'todas' : vista} data-giro={giro}>
        {enTodas ? (
          <TodasLasHojas
            busca={busca}
            alBuscar={setBusca}
            alVolver={() => setTodas(false)}
            alAbrir={(f) => {
              setDia(f);
              setTodas(false);
            }}
          />
        ) : vista === 'diario' ? (
          <Diario dia={dia} alIr={setDia} alVerTodas={() => setTodas(true)} />
        ) : vista === 'ruana' ? <VistaRuana /> : vista === 'dormir' ? <DormirYCielo alCielo={setDelSueno} /> : vista === 'mapa' ? <Mapa /> : vista === 'respirar' ? <Respirar /> : <Hoy key={hoy} />}
      </div>
      {vista !== 'respirar' && (
        <BarraAbajo etiqueta="Secciones de Ánimo" botones={SECCIONES} actual={vista === 'mapa' ? 'hoy' : vista === 'dormir' ? 'ruana' : vista} alIr={alTocar} />
      )}
      {hojas.map(({ n, hoja: h }) => {
        const alCerrar = () => cerrar(n);
        if (h.que === 'paraguas') return <HojaParaguas key={n} alCerrar={alCerrar} />;
        if (h.que === 'escribir') return <HojaEscribir key={n} alCerrar={alCerrar} />;
        if (h.que === 'cosa') return <HojaCosa key={n} alCerrar={alCerrar} />;
        if (h.que === 'dia') return <HojaDia key={n} fecha={h.fecha} alCerrar={alCerrar} />;
        if (h.que === 'frase') return <HojaFrase key={n} fecha={h.fecha} texto={h.texto} alCerrar={alCerrar} />;
        return <HojaMarca key={n} fecha={h.fecha} id={h.id} alCerrar={alCerrar} />;
      })}
    </Contexto>
  );
}
