/* El boceto de Dormir: Salud como quedaría, con datos inventados. No está conectado a la app. */
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
import './boceto.css';
import { sumarDias } from '../../src/base/fechas';
import { useGiro } from '../../src/base/movimiento';
import { vigilarPantalla } from '../../src/base/pantalla';
import { Contexto, type EnSalud, type HojaSalud, type VistaSalud } from '../../src/modulos/salud/contexto';
import { proxima } from '../../src/modulos/salud/cuentas';
import EnMarcha from '../../src/modulos/salud/EnMarcha';
import HojaCorregir from '../../src/modulos/salud/hojas/HojaCorregir';
import HojaMedida from '../../src/modulos/salud/hojas/HojaMedida';
import HojaMeta from '../../src/modulos/salud/hojas/HojaMeta';
import HojaSemana from '../../src/modulos/salud/hojas/HojaSemana';
import Moverme from '../../src/modulos/salud/Moverme';
import type { DatosSalud, Que } from '../../src/modulos/salud/tipos';
import { ProveedorAvisos, useAviso } from '../../src/piezas/avisos';
import BarraAbajo from '../../src/piezas/BarraAbajo';
import Icono from '../../src/piezas/Icono';
import { Sueno, type EnSueno, type HojaSueno, type Momento } from './contexto';
import { dura, hm, type Noche } from './cuentas';
import { HOY, LEVANTA, META, NOCHES, SALUD } from './datos';
import Cuerpo from './Cuerpo';
import { HojaZona, HojaZonas } from './HojaZona';
import { EMPIEZA, MEDIDAS, ZONA, type Quiere } from './zonas';
import Dormir from './Dormir';
import HojaAnotar from './HojaAnotar';
import HojaMetaSueno from './HojaMetaSueno';
import HojaNoche from './HojaNoche';
import Medirme from './Medirme';
import Voy from './Voy';

/** Dónde va cada cosa. «Medirme» sale de la barra: cuelga de Cómo voy. Aquí, en el boceto, ocupa el puesto de «médico» en las vistas. */
const SECCIONES = [
  { id: 'voy', texto: 'Cómo voy', icono: 'carrera' },
  { id: 'mover', texto: 'Moverme', icono: 'corriendo' },
  { id: 'medir', texto: 'Dormir', icono: 'luna' },
] as const;
type Vista = VistaSalud | 'cuerpo';
const ORDEN: Vista[] = ['voy', 'medico', 'cuerpo', 'mover', 'medir'];

type Modo = 'dia' | 'noche' | 'despertar' | 'primera';
const MODOS: [Modo, string][] = [['dia', 'De día'], ['noche', 'De noche'], ['despertar', 'Al despertar'], ['primera', 'Primera vez']];
const MANANA = sumarDias(HOY, 1);

/** La barra del boceto, que no es de la app. */
function Boceto() {
  const [modo, setModo] = useState<Modo>('dia');
  const [vez, setVez] = useState(0);
  return (
    <>
      <nav className="so-boceto" aria-label="Momentos del boceto">
        <b>Boceto</b>
        {MODOS.map(([m, dice]) => <button type="button" key={m} aria-pressed={m === modo} onClick={() => { setModo(m); setVez(vez + 1); }}>{dice}</button>)}
      </nav>
      <Salud key={vez} modo={modo} />
    </>
  );
}

function Salud({ modo }: { modo: Modo }) {
  const avisar = useAviso();
  const [vista, setVista] = useState<Vista>('medir');
  const [hoy, setHoy] = useState(modo === 'despertar' ? MANANA : HOY);
  // Al despertar toca medirse: la última vez fue hace un mes.
  const [datos, setDatos] = useState<DatosSalud>(() => (modo === 'despertar' ? { ...SALUD, tomas: SALUD.tomas.slice(0, -1) } : SALUD));
  const [noches, setNoches] = useState<Noche[]>(modo === 'primera' ? [] : NOCHES);
  const [suMeta, setSuMeta] = useState({ meta: META, levanta: LEVANTA });
  const [medidas, setMedidas] = useState(MEDIDAS.subir);
  const [quiere, setQuiere] = useState<Quiere>('subir');
  const [zonas, setZonas] = useState(EMPIEZA.subir);
  const vuelve = useRef<Vista>('medico');
  const [momento, setMomento] = useState<Momento>(modo === 'noche' ? 'noche' : modo === 'despertar' ? 'dormido' : 'dia');
  const [que, setQue] = useState<Que>(() => SALUD.movs.at(-1)!.que);
  const [marcha, setMarcha] = useState(false);

  const n = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; h: HojaSalud | HojaSueno }[]>([]);
  const mostrar = useCallback((h: HojaSalud | HojaSueno) => setHojas((l) => [...l, { n: ++n.current, h }]), []);
  const cerrar = (cual: number) => setHojas((l) => l.filter((x) => x.n !== cual));
  const noSePuede = useCallback((texto: string) => avisar({ texto }), [avisar]);

  const cambiar = useCallback(async (hacer: (d: DatosSalud) => DatosSalud, texto?: string) => {
    const antes = datos;
    setDatos(hacer(antes));
    if (texto) avisar({ texto, deshacer: async () => setDatos(antes) });
    return true;
  }, [datos, avisar]);
  const enSalud = useMemo((): EnSalud => ({
    datos, hoy, que, setQue, cambiar,
    ir: setVista,
    abrir: (h) => mostrar(h.que === 'anotar' ? { que: 'anotar', cual: 'movi', id: h.id, fecha: h.fecha } : h),
    tapar: (x) => { if (x?.que === 'medicion') return noSePuede('En el boceto no se mide'); setHojas([]); setMarcha(!!x); },
    dejar: () => {},
    conOtro: async () => true,
  }), [datos, hoy, que, cambiar, mostrar, noSePuede]);
  const enSueno = useMemo((): EnSueno => ({
    noches, ...suMeta, momento, mostrar, noSePuede,
    estaNoche: { desde: modo === 'despertar' ? -70 : -100, fecha: MANANA },
    acostarse: (si) => setMomento(si ? 'dormido' : 'noche'),
    ponerNoche: (x, era) => {
      const antes = { noches, momento, hoy };
      setNoches([...noches.filter((o) => o.fecha !== x.fecha && o !== era), x].sort((a, b) => (a.fecha < b.fecha ? -1 : 1)));
      if (momento === 'dormido') { setMomento('dia'); setHoy(x.fecha); }
      avisar({ texto: `Quedó anotado: ${hm(dura(x))}`, deshacer: async () => { setNoches([...antes.noches]); setMomento(antes.momento); setHoy(antes.hoy); } });
    },
    quitarNoche: (x) => { setNoches(noches.filter((o) => o.fecha !== x.fecha)); avisar({ texto: 'Quedó borrada', deshacer: async () => setNoches([...noches]) }); },
    conMeta: (meta, levanta) => { setSuMeta({ meta, levanta }); avisar({ texto: `Tu meta quedó en ${hm(meta)}` }); },
    quiere, probar: (q) => { setQuiere(q); setMedidas(MEDIDAS[q]); setZonas(EMPIEZA[q]); },
    medidas, zonas, conZonas: setZonas,
    ponerZona: (z, n) => { setMedidas({ ...medidas, [z]: medidas[z] ? [...medidas[z].slice(0, -1), n] : [n] }); avisar({ texto: `${ZONA[z].titulo}: quedó guardado`, deshacer: async () => setMedidas(medidas) }); },
    verCuerpo: () => { vuelve.current = vista; setVista('cuerpo'); },
    tocaElPulso: proxima(datos.tomas) <= hoy,
  }), [noches, suMeta, momento, mostrar, noSePuede, modo, hoy, avisar, datos, medidas, zonas, quiere, vista]);

  // Al acostarse se apaga la luz, también con el tema claro.
  const apagada = momento === 'dormido' && vista === 'medir';
  useLayoutEffect(() => {
    raiz.toggleAttribute('data-apagada', apagada);
    ponerTema();
  }, [apagada]);
  const adentro = vista === 'medico' ? 'Medirme' : vista === 'cuerpo' ? 'Tu cuerpo' : undefined;
  const giro = useGiro(String(ORDEN.indexOf(vista)));
  return (
    <Contexto value={enSalud}>
      <Sueno value={enSueno}>
        <div className="app modulo-salud">
          <div className="pantalla">
            <header className="cabeza">
              <button type="button" className="boton-icono" onClick={() => (adentro ? setVista(vista === 'cuerpo' ? vuelve.current : 'voy') : noSePuede('Aquí se vuelve a Inicio'))} aria-label="Volver"><Icono nombre="atras" /></button>
              <h1 key={adentro ?? ''} className="aparece">{adentro ?? 'Salud'}</h1>
              {!adentro && <button type="button" className="boton boton-suave boton-corto" onClick={() => noSePuede('Médico queda igual')}>Médico</button>}
            </header>
            <main className="contenido" key={vista} data-giro={giro}>
              {vista === 'medir' ? <Dormir /> : vista === 'mover' ? <Moverme /> : vista === 'cuerpo' ? <Cuerpo /> : vista === 'medico' ? <Medirme /> : <Voy />}
            </main>
            <BarraAbajo etiqueta="Secciones de Salud" botones={SECCIONES} actual={vista === 'medico' || vista === 'cuerpo' ? 'voy' : vista} alIr={setVista} central={{ texto: 'Anotar', icono: 'mas', accion: () => mostrar({ que: 'anotar', cual: vista === 'medir' ? 'dormi' : 'movi' }) }} />
          </div>
        </div>
        {marcha && datos.marcha && <EnMarcha marcha={datos.marcha} />}
        {hojas.map(({ n: cual, h }) => {
          const alCerrar = () => cerrar(cual);
          if (h.que === 'noche') return <HojaNoche key={cual} de={h.de} alCerrar={alCerrar} />;
          if (h.que === 'anotar' && 'cual' in h) return <HojaAnotar key={cual} {...h} alCerrar={alCerrar} />;
          if (h.que === 'meta') return vista === 'medir' ? <HojaMetaSueno key={cual} alCerrar={alCerrar} /> : <HojaMeta key={cual} alCerrar={alCerrar} />;
          if (h.que === 'zona') return <HojaZona key={cual} z={h.z} alCerrar={alCerrar} />;
          if (h.que === 'zonas') return <HojaZonas key={cual} alCerrar={alCerrar} />;
          if (h.que === 'semana') return <HojaSemana key={cual} lunes={h.lunes} alCerrar={alCerrar} />;
          if (h.que === 'medida') return <HojaMedida key={cual} id={h.id} alCerrar={alCerrar} />;
          if (h.que === 'corregir') return <HojaCorregir key={cual} id={h.id} fecha={h.fecha} alCerrar={alCerrar} />;
          return null;
        })}
      </Sueno>
    </Contexto>
  );
}

// El tema: el que diga la página donde se ve o, si no dice, el del celular.
const raiz = document.documentElement;
const oscuro = window.matchMedia('(prefers-color-scheme: dark)');
const ponerTema = () => { raiz.dataset.tema = raiz.hasAttribute('data-apagada') ? 'oscuro' : ({ dark: 'oscuro', light: 'claro' } as Record<string, string>)[raiz.dataset.theme ?? ''] ?? (oscuro.matches ? 'oscuro' : 'claro'); };
ponerTema();
oscuro.addEventListener('change', ponerTema);
new MutationObserver(ponerTema).observe(raiz, { attributeFilter: ['data-theme'] });
vigilarPantalla();
createRoot(document.getElementById('raiz')!).render(<ProveedorAvisos><Boceto /></ProveedorAvisos>);
