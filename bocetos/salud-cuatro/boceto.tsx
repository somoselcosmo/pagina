/* El boceto de Salud en cuatro partes: Cómo voy, Registros, Sueño e Info. Con datos inventados, y sin conectar a la app. */
import { useCallback, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/colores.css';
import '../../src/estilos/listas.css';
import '../../src/estilos/campos.css';
import '../../src/estilos/pantallas.css';
import '../../src/estilos/movimiento.css';
import '../../src/modulos/salud/porFuera.css';
import '../../src/modulos/salud/estilos/salud.css';
import '../../src/modulos/salud/estilos/moverme.css';
import '../../src/modulos/salud/estilos/medirme.css';
import '../../src/modulos/salud/estilos/dormir.css';
import './boceto.css';
import { ejemploSalud } from '../../pruebas/ejemplo.mjs';
import { nuevoId } from '../../src/base/formato';
import { useGiro } from '../../src/base/movimiento';
import { vigilarPantalla } from '../../src/base/pantalla';
import { useHoy } from '../../src/base/useHoy';
import { Contexto, type EnSalud, type HojaSalud, type VistaSalud } from '../../src/modulos/salud/contexto';
import { medirZona } from '../../src/modulos/salud/cambios';
import { semanas as lasSemanas } from '../../src/modulos/salud/cuentas';
import Cuerpo from '../../src/modulos/salud/Cuerpo';
import { salud } from '../../src/modulos/salud/datos';
import HojaAnotar from '../../src/modulos/salud/hojas/HojaAnotar';
import HojaMedida from '../../src/modulos/salud/hojas/HojaMedida';
import HojaMeta from '../../src/modulos/salud/hojas/HojaMeta';
import HojaMetaSueno from '../../src/modulos/salud/hojas/HojaMetaSueno';
import HojaSemana from '../../src/modulos/salud/hojas/HojaSemana';
import HojaZona from '../../src/modulos/salud/hojas/HojaZona';
import HojaZonas from '../../src/modulos/salud/hojas/HojaZonas';
import Medirme from '../../src/modulos/salud/Medirme';
import { comoSuele, QUE } from '../../src/modulos/salud/ques';
import Semanas from '../../src/modulos/salud/Semanas';
import { ZONA } from '../../src/modulos/salud/zonas';
import type { DatosSalud, Que } from '../../src/modulos/salud/tipos';
import Voy from '../../src/modulos/salud/Voy';
import { ProveedorAvisos, useAviso } from '../../src/piezas/avisos';
import BarraAbajo from '../../src/piezas/BarraAbajo';
import Icono from '../../src/piezas/Icono';
import type { Dicho } from './entender';
import Info from './Info';
import { ponerMeta, useMeta } from './nada';
import Sueno, { type Rato } from './Sueno';
import Registros, { type Suyos } from './Registros';

const SECCIONES = [
  { id: 'voy', texto: 'Cómo voy', icono: 'carrera' },
  { id: 'registros', texto: 'Registros', icono: 'libreta' },
  { id: 'dormir', texto: 'Sueño', icono: 'luna' },
  { id: 'info', texto: 'Info', icono: 'info' },
] as const;
type Vista = (typeof SECCIONES)[number]['id'] | 'medir' | 'cuerpo';
const ORDEN: Vista[] = ['voy', 'registros', 'medir', 'cuerpo', 'dormir', 'info'];
const ADENTRO: Partial<Record<Vista, string>> = { medir: 'Pulso y fuerza', cuerpo: 'Tu cuerpo' };

function Boceto() {
  const hoy = useHoy();
  const avisar = useAviso();
  const quiere = useMeta();
  const [datos, setDatos] = useState<DatosSalud>(() => salud.leer(ejemploSalud(hoy)));
  const [suyos, setSuyos] = useState<Suyos>({});
  const [vista, setVista] = useState<Vista>('dormir');
  const antes = useRef<Vista>('registros');
  const [enfoca, setEnfoca] = useState(0);
  const [leidos, setLeidos] = useState<string[]>([]);
  const [rato, setRato] = useState<Rato>('dia');
  const [que, setQue] = useState<Que>('caminar');
  const n = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; h: HojaSalud }[]>([]);
  const noSePuede = useCallback((texto: string) => avisar({ texto }), [avisar]);
  const ir = useCallback((a: Vista) => { setVista((v) => { if (ADENTRO[a]) antes.current = v; return a; }); setLeidos([]); }, []);
  const cambiar = useCallback(async (hacer: (d: DatosSalud) => DatosSalud, texto?: string) => {
    setDatos(hacer(datos));
    if (texto) avisar({ texto, deshacer: async () => setDatos(datos) });
    return true;
  }, [datos, avisar]);
  const enSalud = useMemo((): EnSalud => ({
    datos, hoy, que, setQue, cambiar,
    ir: (v: VistaSalud) => (v === 'medico' ? noSePuede('Médico queda igual que hoy') : ir(v === 'mover' ? 'registros' : v)),
    irA: () => noSePuede('En el boceto no hay otros módulos'),
    abrir: (h) => setHojas((l) => [...l, { n: ++n.current, h }]),
    tapar: () => noSePuede('En el boceto no se mide ni hay cronómetro'),
    dejar: () => {},
    conOtro: async () => true,
  }), [datos, hoy, que, cambiar, ir, noSePuede]);

  const guardar = (l: Dicho[]) => {
    let d = datos;
    const nuevos: Suyos = {};
    for (const x of l) {
      if (x.es === 'medida') { d = medirZona(d, x.fecha, x.zona, x.cm); continue; }
      const id = nuevoId();
      d = { ...d, movs: [...d.movs, { id, fecha: x.fecha, que: x.que, min: x.min, como: comoSuele(x.que) as 'medio' | 'fuerte' }].sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0)) };
      nuevos[id] = { nombre: x.nombre, detalle: x.detalle };
    }
    const uno = l[0];
    setDatos(d);
    setSuyos({ ...suyos, ...nuevos });
    avisar({ texto: l.length > 1 ? `Quedaron ${l.length} cosas anotadas` : uno.es === 'medida' ? `${ZONA[uno.zona].titulo}: quedó guardado` : `Quedó anotado: ${uno.nombre || QUE[uno.que].nombre}`, deshacer: async () => { setDatos(datos); setSuyos(suyos); } });
  };

  const adentro = ADENTRO[vista] ?? (vista === 'info' && leidos.length ? 'Info' : undefined);
  const volver = () => (vista === 'info' && leidos.length ? setLeidos(leidos.slice(0, -1)) : ADENTRO[vista] ? ir(antes.current) : noSePuede('Aquí se vuelve a Inicio'));
  const giro = useGiro(String(ORDEN.indexOf(vista)));
  const semanas = lasSemanas(datos.movs, hoy);
  return (
    <Contexto value={enSalud}>
      <nav className="bo-boceto" aria-label="Opciones del boceto">
        <b>Boceto</b>
        {vista === 'dormir' ? (
          <>
            <button type="button" aria-pressed={rato === 'dia'} onClick={() => setRato('dia')}>De día</button>
            <button type="button" aria-pressed={rato !== 'dia'} onClick={() => setRato('noche')}>Antes de dormir</button>
          </>
        ) : (
          <>
            <button type="button" aria-pressed={quiere !== ''} onClick={() => ponerMeta('subir')}>Con meta de peso</button>
            <button type="button" aria-pressed={quiere === ''} onClick={() => ponerMeta('')}>Sin meta</button>
          </>
        )}
      </nav>
      <div className="app modulo-salud">
        <div className="pantalla">
          <header className="cabeza">
            <button type="button" className="boton-icono" onClick={volver} aria-label="Volver"><Icono nombre="atras" /></button>
            <h1 key={adentro ?? ''} className="aparece">{adentro ?? 'Salud'}</h1>
            {!adentro && <button type="button" className="boton boton-suave boton-corto" onClick={() => noSePuede('Médico queda igual que hoy')}>Médico</button>}
          </header>
          <main className="contenido" key={vista} data-giro={giro}>
            {vista === 'voy' && (
              <>
                <Voy />
                <section className="sa-parte"><h3>Semana por semana</h3><p className="sa-bajo">Toca una para ver qué hiciste.</p><Semanas semanas={semanas} meta={datos.meta} /></section>
              </>
            )}
            {vista === 'registros' && <Registros suyos={suyos} guardar={guardar} enfoca={enfoca} noSePuede={noSePuede} />}
            {vista === 'dormir' && <Sueno rato={rato} setRato={setRato} />}
            {vista === 'info' && <Info articulo={leidos.at(-1)} alAbrir={(id) => setLeidos([...leidos, id])} noSePuede={noSePuede} />}
            {vista === 'medir' && <Medirme />}
            {vista === 'cuerpo' && <Cuerpo />}
          </main>
          <BarraAbajo etiqueta="Secciones de Salud" botones={SECCIONES} actual={vista === 'medir' || vista === 'cuerpo' ? 'registros' : vista} alIr={ir}
            central={{ texto: 'Anotar', icono: 'mas', accion: () => { if (vista === 'dormir' && rato === 'dia') return enSalud.abrir({ que: 'noche' }); ir('registros'); setEnfoca((x) => x + 1); } }} />
        </div>
      </div>
      {hojas.map(({ n: cual, h }) => {
        const alCerrar = () => setHojas((l) => l.filter((x) => x.n !== cual));
        if (h.que === 'meta') return <HojaMeta key={cual} alCerrar={alCerrar} />;
        if (h.que === 'semana') return <HojaSemana key={cual} lunes={h.lunes} alCerrar={alCerrar} />;
        if (h.que === 'medida') return <HojaMedida key={cual} id={h.id} alCerrar={alCerrar} />;
        if (h.que === 'sueno') return <HojaMetaSueno key={cual} {...h} alCerrar={alCerrar} />;
        if (h.que === 'zona') return <HojaZona key={cual} {...h} alCerrar={alCerrar} />;
        if (h.que === 'zonas') return <HojaZonas key={cual} alCerrar={alCerrar} />;
        if (h.que === 'anotar' || h.que === 'noche') return <HojaAnotar key={cual} de={h} alCerrar={alCerrar} />;
        return null;
      })}
    </Contexto>
  );
}

const raiz = document.documentElement;
const oscuro = window.matchMedia('(prefers-color-scheme: dark)');
const ponerTema = () => { raiz.dataset.tema = ({ dark: 'oscuro', light: 'claro' } as Record<string, string>)[raiz.dataset.theme ?? ''] ?? (oscuro.matches ? 'oscuro' : 'claro'); };
ponerTema();
oscuro.addEventListener('change', ponerTema);
new MutationObserver(ponerTema).observe(raiz, { attributeFilter: ['data-theme'] });
vigilarPantalla();
createRoot(document.getElementById('raiz')!).render(<ProveedorAvisos><Boceto /></ProveedorAvisos>);
