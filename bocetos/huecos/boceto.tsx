/* Boceto de «lo que estoy dejando» dentro de Hábitos, con datos inventados y sin conectar a la app. Las hojas de los hábitos son las de verdad. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/colores.css';
import '../../src/estilos/listas.css';
import '../../src/estilos/campos.css';
import '../../src/modulos/dibujos/matera.css';
import '../../src/modulos/habitos/porFuera.css';
import '../../src/modulos/habitos/paquete-habitos';
import '../../src/estilos/movimiento.css';
import './boceto.css';
import { ejemploHabitos } from '../../pruebas/ejemplo.mjs';
import { sumarDias } from '../../src/base/fechas';
import { vigilarPantalla } from '../../src/base/pantalla';
import BarraAbajo from '../../src/piezas/BarraAbajo';
import Icono from '../../src/piezas/Icono';
import { ProveedorAvisos, useAviso, vibrar } from '../../src/piezas/avisos';
import { Contexto, type HojaHabitos, type VistaHabitos } from '../../src/modulos/habitos/contexto';
import HojaHabito from '../../src/modulos/habitos/hojas/HojaHabito';
import HojaMes from '../../src/modulos/habitos/hojas/HojaMes';
import { HojaCambiar, HojaSembrar } from '../../src/modulos/habitos/hojas/HojaSembrar';
import Jardin from '../../src/modulos/habitos/Jardin';
import type { DatosHabitos } from '../../src/modulos/habitos/tipos';
import Hoy from './Hoy';
import { cayoEl, type Hueco } from './huecos';

const pide = new URLSearchParams(location.hash.slice(1));
document.documentElement.dataset.tema = pide.get('tema') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro');
vigilarPantalla();

const HOY = '2026-12-27';
const hace = (...n: number[]) => n.map((x) => sumarDias(HOY, -x));
const HUECOS: Hueco[] = [
  { id: 'cafe', nombre: 'Café después de las 2', desde: hace(41)[0], caidas: hace(12, 19, 24, 31, 33, 38) },
  { id: 'celular', nombre: 'Celular en la cama', desde: hace(20)[0], caidas: hace(3, 5, 9, 10, 14, 16, 17) },
  { id: 'domicilios', nombre: 'Pedir comida por no cocinar', desde: hace(34)[0], caidas: hace(32) },
];
const SECCIONES = [
  { id: 'hoy', texto: 'Hoy', icono: 'flor' },
  { id: 'jardin', texto: 'Jardín', icono: 'jardin' },
] as const;

function Habitos() {
  const avisar = useAviso();
  const [vista, setVista] = useState<VistaHabitos>('hoy');
  const [datos, setDatos] = useState<DatosHabitos>(() => {
    const d = ejemploHabitos(HOY) as DatosHabitos;
    return { ...d, habitos: d.habitos.map((h) => ({ ...h, solo: '' as const, hechos: { ...h.vistos, ...h.hechos }, vistos: {} })) };
  });
  const [huecos, setHuecos] = useState<Hueco[]>(HUECOS);
  const [recien, setRecien] = useState<ReadonlySet<string>>(new Set());
  const n = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; hoja: HojaHabitos }[]>([]);
  const abrir = useCallback((hoja: HojaHabitos) => setHojas((l) => [...l, { n: ++n.current, hoja }]), []);
  const vivos = useRef(datos);
  useEffect(() => { vivos.current = datos; }, [datos]);
  const cambiar = async (hacer: (d: DatosHabitos) => DatosHabitos, texto?: string) => {
    const antes = vivos.current;
    setDatos((vivos.current = hacer(antes)));
    const nuevos = vivos.current.habitos.filter((h) => !antes.habitos.some((x) => x.id === h.id));
    if (nuevos.length) setRecien(new Set(nuevos.map((h) => h.id)));
    if (texto) avisar({ texto, deshacer: async () => setDatos((vivos.current = antes)) });
    return true;
  };
  const poner = (id: string, fecha: string, si: boolean) =>
    setHuecos((l) => l.map((h) => (h.id !== id ? h : { ...h, caidas: si ? [...h.caidas, fecha].sort() : h.caidas.filter((f) => f !== fecha) })));
  const alCaer = (id: string, fecha: string) => {
    const si = !cayoEl(huecos.find((h) => h.id === id)!, fecha);
    poner(id, fecha, si);
    vibrar();
    if (si) avisar({ texto: 'Anotado. Lo demás que llevas sigue ahí', deshacer: async () => poner(id, fecha, false) });
  };
  const falta = () => avisar({ texto: 'Esta pantalla viene después, en el boceto completo' });
  const suyo = (id: string) => datos.habitos.find((h) => h.id === id && !h.hasta);
  return (
    <Contexto value={{ datos, hoy: HOY, abrir, cambiar, ir: setVista, recien }}>
      <div className="app modulo-habitos">
        <div className="pantalla">
          <header className="cabeza">
            <button type="button" className="boton-icono" onClick={() => (vista === 'jardin' ? setVista('hoy') : avisar({ texto: 'En la app, aquí se sale a Inicio' }))} aria-label="Volver">
              <Icono nombre="atras" />
            </button>
            <h1>{vista === 'jardin' ? 'Jardín' : 'Hábitos'}</h1>
          </header>
          <main className="contenido" key={vista}>
            {vista === 'jardin' ? <Jardin /> : <Hoy huecos={huecos} alCaer={alCaer} alVer={falta} />}
          </main>
          <BarraAbajo etiqueta="Secciones de Hábitos" botones={SECCIONES} actual={vista} alIr={setVista} central={{ texto: 'Nuevo', icono: 'mas', accion: () => abrir({ que: 'sembrar' }) }} />
        </div>
      </div>
      {hojas.filter(({ hoja: h }) => !('id' in h) || suyo(h.id)).map(({ n: k, hoja: h }) => {
        const alCerrar = () => setHojas((l) => l.filter((x) => x.n !== k));
        if (h.que === 'sembrar') return <HojaSembrar key={k} texto={h.texto} alCerrar={alCerrar} />;
        if (h.que === 'mes') return <HojaMes key={k} mes={h.mes} alCerrar={alCerrar} />;
        if (h.que === 'cambiar') return <HojaCambiar key={k} h={suyo(h.id)!} alCerrar={alCerrar} />;
        return <HojaHabito key={k} h={suyo(h.id)!} alCerrar={alCerrar} />;
      })}
    </Contexto>
  );
}
createRoot(document.getElementById('raiz')!).render(<ProveedorAvisos><Habitos /></ProveedorAvisos>);
