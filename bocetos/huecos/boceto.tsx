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
import { nuevoId } from '../../src/base/formato';
import { vigilarPantalla } from '../../src/base/pantalla';
import BarraAbajo from '../../src/piezas/BarraAbajo';
import Icono from '../../src/piezas/Icono';
import { ProveedorAvisos, useAviso, vibrar } from '../../src/piezas/avisos';
import { Contexto, type HojaHabitos, type VistaHabitos } from '../../src/modulos/habitos/contexto';
import HojaHabito from '../../src/modulos/habitos/hojas/HojaHabito';
import { HojaCambiar } from '../../src/modulos/habitos/hojas/HojaSembrar';
import type { DatosHabitos } from '../../src/modulos/habitos/tipos';
import HojaHueco, { HojaCambiarHueco } from './HojaHueco';
import HojaMes from './HojaMes';
import HojaNuevo, { type Modo } from './HojaNuevo';
import Hoy from './Hoy';
import { cayoEl, DE_SIEMPRE, lugarLibre, type Hueco } from './huecos';
import Jardin from './Jardin';

const pide = new URLSearchParams(location.hash.slice(1));
document.documentElement.dataset.tema = pide.get('tema') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro');
vigilarPantalla();

const HOY = '2026-12-27';
const dias = (mes: string, ...n: number[]) => n.map((x) => `${mes}-${String(x).padStart(2, '0')}`);
const HUECOS: Hueco[] = [
  { id: 'gaseosa', nombre: 'Gaseosa al almuerzo', desde: '2026-09-01', caidas: [...dias('2026-09', 4, 9, 15, 23), ...dias('2026-10', 7, 18)], tapa: null, lugar: 3, dejado: '2026-11-18' },
  { id: 'cafe', nombre: 'Café después de las 2', desde: '2026-10-05', caidas: [...dias('2026-10', 6, 8, 9, 12, 15, 19, 21, 26, 30), ...dias('2026-11', 2, 5, 9, 12, 18, 24, 27), ...dias('2026-12', 3, 8, 15)], tapa: { texto: 'Un té de hierbabuena' }, lugar: 0, dejado: '' },
  { id: 'celular', nombre: 'Celular en la cama', desde: '2026-12-07', caidas: dias('2026-12', 10, 13, 17, 22, 24), tapa: { habito: 'ha-4' }, lugar: 1, dejado: '' },
  { id: 'domicilios', nombre: 'Pedir comida por no cocinar', desde: '2026-11-01', caidas: dias('2026-11', 6, 14, 25), tapa: null, lugar: 2, dejado: '' },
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
  const [huecos, setHuecos] = useState<Hueco[]>(pide.has('sin') ? [] : pide.has('iconos') ? [...DE_SIEMPRE, 'Comida chatarra', 'Tomar trago'].map((nombre, i) => ({ id: nombre, nombre, desde: '2026-11-20', caidas: dias('2026-12', ...[3, 5, 9, 12, 14, 20].slice(0, i % 7)), tapa: null, lugar: i % 4, dejado: '' })) : HUECOS);
  const [invita, setInvita] = useState(true);
  /** Lo que se abre de los huecos. Lo demás son las hojas de verdad */
  const [suya, setSuya] = useState<{ que: 'nuevo'; modo: Modo; texto?: string } | { que: 'hueco' | 'cambiar'; id: string } | null>(null);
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
  /** Cambia la lista, lo dice y deja deshacerlo. */
  const conAviso = (hacer: (l: Hueco[]) => Hueco[], texto: string) => {
    const antes = huecos;
    setHuecos(hacer(antes));
    avisar({ texto, deshacer: async () => setHuecos(antes) });
  };
  const elHueco = suya && 'id' in suya ? huecos.find((h) => h.id === suya.id) : undefined;
  const dejar = ({ nombre, tapa }: Pick<Hueco, 'nombre' | 'tapa'>) => {
    setHuecos((l) => [...l, { id: nuevoId(), nombre, tapa, desde: HOY, caidas: [], lugar: lugarLibre(l), dejado: '' }]);
    vibrar();
    setSuya(null);
    setHojas([]);
    setVista('hoy');
  };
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
            {vista === 'jardin' ? <Jardin huecos={huecos} /> : <Hoy huecos={huecos} alCaer={alCaer} alVer={(id) => setSuya({ que: 'hueco', id })} alDejar={() => setSuya({ que: 'nuevo', modo: 'dejar' })} invita={invita} alNoInvitar={() => setInvita(false)} />}
          </main>
          <BarraAbajo etiqueta="Secciones de Hábitos" botones={SECCIONES} actual={vista} alIr={setVista} central={{ texto: 'Nuevo', icono: 'mas', accion: () => setSuya({ que: 'nuevo', modo: 'sembrar' }) }} />
        </div>
      </div>
      {hojas.filter(({ hoja: h }) => !('id' in h) || suyo(h.id)).map(({ n: k, hoja: h }) => {
        const alCerrar = () => setHojas((l) => l.filter((x) => x.n !== k));
        if (h.que === 'sembrar') return <HojaNuevo key={k} texto={h.texto} huecos={huecos} alDejar={dejar} alCerrar={alCerrar} />;
        if (h.que === 'mes') return <HojaMes key={k} huecos={huecos} mes={h.mes} alCerrar={alCerrar} />;
        if (h.que === 'cambiar') return <HojaCambiar key={k} h={suyo(h.id)!} alCerrar={alCerrar} />;
        return <HojaHabito key={k} h={suyo(h.id)!} alCerrar={alCerrar} />;
      })}
      {suya?.que === 'nuevo' && <HojaNuevo modo={suya.modo} huecos={huecos} alDejar={dejar} alCerrar={() => setSuya(null)} />}
      {elHueco && !elHueco.dejado && (
        <HojaHueco
          h={elHueco}
          alCaer={(f) => poner(elHueco.id, f, !cayoEl(elHueco, f))}
          alCambiar={() => setSuya({ que: 'cambiar', id: elHueco.id })}
          alDejarlo={() => {
            setSuya(null);
            conAviso((l) => l.map((h) => (h.id === elHueco.id ? { ...h, dejado: HOY } : h)), 'Quedó en tu Jardín, en lo que ya dejaste');
          }}
          alCerrar={() => setSuya(null)}
        />
      )}
      {elHueco && suya?.que === 'cambiar' && (
        <HojaCambiarHueco
          h={elHueco}
          alGuardar={(x) => {
            setHuecos((l) => l.map((h) => (h.id === elHueco.id ? { ...h, ...x } : h)));
            setSuya({ que: 'hueco', id: elHueco.id });
          }}
          alQuitar={() => {
            setSuya(null);
            conAviso((l) => l.filter((h) => h.id !== elHueco.id), `Quitaste ${elHueco.nombre}`);
          }}
          alCerrar={() => setSuya({ que: 'hueco', id: elHueco.id })}
        />
      )}
    </Contexto>
  );
}
createRoot(document.getElementById('raiz')!).render(<ProveedorAvisos><Habitos /></ProveedorAvisos>);
