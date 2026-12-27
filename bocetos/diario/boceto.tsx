/* Boceto del diario dentro de Ánimo, con datos inventados y sin conectar a la app. Hoy, la ruana y las hojas son las de verdad. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/colores.css';
import '../../src/estilos/listas.css';
import '../../src/estilos/campos.css';
import '../../src/modulos/dibujos/cometa.css';
import '../../src/modulos/animo/porFuera.css';
import '../../src/modulos/animo/paquete-animo';
import '../../src/estilos/movimiento.css';
import './boceto.css';
import { vigilarPantalla } from '../../src/base/pantalla';
import BarraAbajo from '../../src/piezas/BarraAbajo';
import { ProveedorAvisos, useAviso } from '../../src/piezas/avisos';
import { Contexto, type Borrador, type HojaAnimo, type VistaAnimo } from '../../src/modulos/animo/contexto';
import HojaDia from '../../src/modulos/animo/hojas/HojaDia';
import { HojaCosa, HojaEscribir } from '../../src/modulos/animo/hojas/HojaEscribir';
import HojaMarca from '../../src/modulos/animo/hojas/HojaMarca';
import HojaParaguas from '../../src/modulos/animo/hojas/HojaParaguas';
import Hoy from '../../src/modulos/animo/Hoy';
import Mapa from '../../src/modulos/animo/Mapa';
import Respirar from '../../src/modulos/animo/Respirar';
import type { DatosAnimo } from '../../src/modulos/animo/tipos';
import VistaRuana from '../../src/modulos/animo/VistaRuana';
import { DIARIO, HOY, MARCAS } from './datos';
import HojaFrase from './HojaFrase';
import Pagina from './Pagina';
import Todas from './Todas';

const pide = new URLSearchParams(location.hash.slice(1));
const noche = pide.get('tema') === 'oscuro' || (!pide.has('tema') && matchMedia('(prefers-color-scheme: dark)').matches);
document.documentElement.dataset.tema = noche ? 'oscuro' : 'claro';
vigilarPantalla();
const vacio = pide.has('vacio');

const SECCIONES = [
  { id: 'hoy', texto: 'Hoy', icono: 'cometa' },
  { id: 'diario', texto: 'Diario', icono: 'lapiz' },
  { id: 'ruana', texto: 'Ruana', icono: 'ruana' },
  { id: 'paraguas', texto: 'Paraguas', icono: 'paraguas' },
] as const;
type Vista = VistaAnimo | 'diario' | 'todas';

function Animo() {
  const avisar = useAviso();
  const [vista, setVista] = useState<Vista>((pide.get('vista') as Vista) ?? 'diario');
  const [datos, setDatos] = useState<DatosAnimo>({ version: 1, marcas: vacio ? [] : MARCAS, cosas: [], cortina: false });
  const [diario, setDiario] = useState<Record<string, string>>(vacio ? {} : DIARIO);
  const [fecha, setFecha] = useState(pide.get('dia') ?? HOY);
  const [busca, setBusca] = useState({ texto: pide.get('busca') ?? '', mes: HOY.slice(0, 7) });
  const [borrador, setBorrador] = useState<Borrador | null>(null);
  const [frase, setFrase] = useState(pide.has('frase'));
  const n = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; hoja: HojaAnimo }[]>([]);
  const abrir = useCallback((hoja: HojaAnimo) => setHojas((l) => [...l, { n: ++n.current, hoja }]), []);
  const vivos = useRef(datos);
  useEffect(() => { vivos.current = datos; }, [datos]);
  const cambiar = async (hacer: (d: DatosAnimo) => DatosAnimo, texto?: string) => {
    const antes = vivos.current;
    setDatos((vivos.current = hacer(antes)));
    if (texto) avisar({ texto, deshacer: async () => setDatos((vivos.current = antes)) });
    return true;
  };
  const volver = () => (vista === 'hoy' ? avisar({ texto: 'En la app, aquí se sale a Inicio' }) : setVista(vista === 'todas' ? 'diario' : 'hoy'));
  const irAlDia = (f: string) => { setFecha(f); setVista('diario'); };
  return (
    <Contexto value={{ datos, hoy: HOY, noche, abrir, cambiar, ir: setVista, volver, borrador, setBorrador, dejar: () => setBorrador(null) }}>
      <div className="modulo-animo d-app">
        <div className="a-vista" key={vista}>
          {vista === 'diario' ? <Pagina fecha={fecha} setFecha={setFecha} diario={diario} escribir={(f, t) => setDiario((d) => ({ ...d, [f]: t }))} alBuscar={() => setVista('todas')} alGuardarFrase={() => setFrase(true)} />
            : vista === 'todas' ? <Todas diario={diario} busca={busca} setBusca={setBusca} alAbrir={irAlDia} volver={volver} />
            : vista === 'ruana' ? <VistaRuana /> : vista === 'mapa' ? <Mapa /> : vista === 'respirar' ? <Respirar /> : <Hoy />}
        </div>
        {vista !== 'respirar' && (
          <BarraAbajo etiqueta="Secciones de Ánimo" botones={SECCIONES} actual={vista === 'mapa' ? 'hoy' : vista === 'todas' ? 'diario' : vista}
            alIr={(id) => (id === 'paraguas' ? abrir({ que: 'paraguas' }) : (id === 'diario' && setFecha(HOY), setVista(id)))} />
        )}
      </div>
      {frase && <HojaFrase fecha={fecha} texto={diario[fecha] ?? ''} alCerrar={() => setFrase(false)} />}
      {hojas.map(({ n: k, hoja: h }) => {
        const p = { key: k, alCerrar: () => setHojas((l) => l.filter((x) => x.n !== k)) };
        const { key, ...r } = p;
        if (h.que === 'paraguas') return <HojaParaguas key={key} {...r} />;
        if (h.que === 'escribir') return <HojaEscribir key={key} {...r} />;
        if (h.que === 'cosa') return <HojaCosa key={key} {...r} />;
        if (h.que === 'dia') return <HojaDia key={key} fecha={h.fecha} {...r} />;
        return <HojaMarca key={key} fecha={h.fecha} id={h.id} {...r} />;
      })}
    </Contexto>
  );
}
createRoot(document.getElementById('raiz')!).render(<ProveedorAvisos><Animo /></ProveedorAvisos>);
