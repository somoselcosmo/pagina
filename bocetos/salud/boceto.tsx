/* El boceto de Salud, con datos inventados. No está conectado a la app. */
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/listas.css';
import '../../src/estilos/campos.css';
import '../../src/estilos/pantallas.css';
import '../../src/estilos/movimiento.css';
import '../../src/modulos/dibujos/aguacate.css';
import '../../src/modulos/alimentacion/porFuera.css';
import { conPuntos } from '../../src/base/formato';
import { vigilarPantalla } from '../../src/base/pantalla';
import Aguacate from '../../src/modulos/dibujos/Aguacate';
import Icono, { type NombreIcono } from '../../src/piezas/Icono';
import Anotar, { type Anotado, type Pestana } from './Anotar';
import ComoVoy from './ComoVoy';
import Corazon from './Corazon';
import Cuidarme, { type Cita } from './Cuidarme';
import { CLIMA, COME, DESCANSOS, DOLORES, elDia, FECHAS, horas, HOY, minutosDe, movidos, MOVS, QUE, REMEDIOS, SUENO, TOMAS, type Dia, type Mov } from './datos';
import { CURITA, HACE, PULSO } from './dibujos';
import { HojaCitaNueva, HojaEmergencia, HojaMedico, HojaMeta, HojaRemedio, HojaRemedioNuevo } from './Hojas';
import Moverme from './Moverme';
import './boceto.css';

const pide = new URLSearchParams(location.hash.slice(1));
const oscuro = pide.get('tema') ? pide.get('tema') === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro';

type Vista = 'inicio' | 'voy' | 'mover' | 'cuidar';
const SECCIONES: { id: Exclude<Vista, 'inicio'>; texto: string; titulo: string; dibujo: ReactNode }[] = [
  { id: 'voy', texto: 'Cómo voy', titulo: 'Cómo voy', dibujo: PULSO },
  { id: 'mover', texto: 'Moverme', titulo: 'Moverme', dibujo: HACE.caminar },
  { id: 'cuidar', texto: 'Cuidarme', titulo: 'Cuidarme', dibujo: CURITA },
];
type LaHoja =
  | { que: 'anotar'; en?: Pestana; fecha?: string }
  | { que: 'remedio' | 'medico'; id: string }
  | { que: 'remedioNuevo' | 'citaNueva' | 'emergencia' | 'meta' };

/** La meta de Alimentación, con los días que dijo y con los que de verdad hizo. Es el ejemplo de notas/28-salud.md. */
const [DIJO, HIZO, COMIDO] = [2507, 2224, 880];

function Boceto() {
  const [vista, setVista] = useState<Vista>((pide.get('vista') as Vista) ?? 'inicio');
  const [paso, setPaso] = useState('arranca');
  const [movs, setMovs] = useState<Mov[]>(MOVS);
  const [descansos, setDescansos] = useState<string[]>(DESCANSOS);
  const [sueno, setSueno] = useState<Record<string, number>>(SUENO);
  const [meta, setMeta] = useState(150);
  const [conAnimo, setConAnimo] = useState(!pide.has('sinanimo'));
  const [tomas, setTomas] = useState<ReadonlySet<string>>(new Set(TOMAS));
  const [remedios, setRemedios] = useState(REMEDIOS);
  const [dolores, setDolores] = useState(DOLORES);
  const [citas, setCitas] = useState<Cita[]>([{ id: 'c1', que: 'Medicina general', fecha: '2026-12-29', hora: '15:00', donde: 'Consultorio 204' }]);
  const [enMercado, setEnMercado] = useState<ReadonlySet<string>>(new Set());
  const [comida, setComida] = useState<'dijo' | 'hizo' | 'igual'>('dijo');
  const [dia, setDia] = useState(pide.get('dia') ?? HOY);
  const [cual, setCual] = useState(3);
  const [veces, setVeces] = useState(0);
  const [hoja, setHoja] = useState<LaHoja | undefined>(() => (pide.get('hoja') ? ({ que: pide.get('hoja'), en: pide.get('en') ?? undefined, id: pide.get('id') ?? undefined } as LaHoja) : undefined));
  const [aviso, setAviso] = useState<{ n: number; dice: string; boton?: string; alTocar?: () => void }>();

  const semanas = useMemo(() => {
    const dias = FECHAS.map((fecha): Dia => {
      const suyos = movs.filter((m) => m.fecha === fecha);
      return { fecha, min: suyos.length ? suyos.reduce((t, m) => t + m.min, 0) : descansos.includes(fecha) ? 0 : null, dormi: sueno[fecha], come: COME[fecha], clima: CLIMA[fecha] };
    });
    return [0, 1, 2, 3].map((i) => dias.slice(i * 7, i * 7 + 7));
  }, [movs, descansos, sueno]);
  const hoy = semanas[3].find((d) => d.fecha === HOY)!;
  const llevo = minutosDe(semanas[3]);
  const curita = dolores.some((d) => !d.hasta);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(undefined), 5000);
    return () => clearTimeout(t);
  }, [aviso]);
  const avisar = (dice: string, boton?: string, alTocar?: () => void) => setAviso({ n: Date.now(), dice, boton, alTocar });
  const deshacer = () => {
    const antes = { movs, descansos, sueno, dolores, tomas, remedios, citas };
    return () => {
      setMovs(antes.movs); setDescansos(antes.descansos); setSueno(antes.sueno); setDolores(antes.dolores); setTomas(antes.tomas); setRemedios(antes.remedios); setCitas(antes.citas);
      setAviso(undefined);
    };
  };

  const ir = (v: Vista) => {
    const orden = ['inicio', ...SECCIONES.map((s) => s.id)];
    setPaso(v === 'inicio' ? 'vuelve' : vista === 'inicio' ? 'entra' : orden.indexOf(v) > orden.indexOf(vista) ? 'adelante' : 'atras');
    setVista(v);
    setDia(HOY);
    setCual(3);
  };
  const guardar = (a: Anotado) => {
    const volver = deshacer();
    setHoja(undefined);
    if (a.que === 'movi') {
      setMovs([...movs, { ...a.mov, id: `n${Date.now()}` }]);
      setDescansos(descansos.filter((f) => f !== a.mov.fecha));
      setVeces(veces + 1);
      avisar(`${QUE[a.mov.que]}, ${a.mov.min} minutos. Quedó también en Hábitos`, 'Deshacer', volver);
    } else if (a.que === 'descanse') {
      setMovs(movs.filter((m) => m.fecha !== a.fecha));
      setDescansos([...descansos, a.fecha]);
      avisar(`Descanso, ${elDia(a.fecha)}`, 'Deshacer', volver);
    } else if (a.que === 'dormi') {
      setSueno({ ...sueno, [a.fecha]: a.horas });
      avisar(`Dormiste ${horas(a.horas)}`, 'Deshacer', volver);
    } else {
      setDolores([{ ...a.dolor, id: `n${Date.now()}` }, ...dolores]);
      avisar('Quedó anotado para la hoja del médico', 'Deshacer', volver);
    }
  };
  const alMercado = (id: string) => {
    setEnMercado(new Set([...enMercado, id]));
    avisar(`${remedios.find((r) => r.id === id)!.nombre} quedó en tu lista de Mercado`, 'Deshacer', () => { setEnMercado(enMercado); setAviso(undefined); });
  };
  const comprar = (id: string) => {
    setRemedios((l) => l.map((r) => (r.id === id ? { ...r, quedan: r.quedan + r.trae } : r)));
    setEnMercado(new Set([...enMercado].filter((x) => x !== id)));
    avisar('Una caja más', 'Anotar en Finanzas', () => avisar('En la app, aquí pones cuánto te costó y queda en Finanzas'));
  };
  const tomar = (toma: string, si: boolean) => {
    const momento = toma.split(' ')[1];
    setTomas(new Set(si ? [...tomas, toma] : [...tomas].filter((t) => t !== toma)));
    setRemedios(remedios.map((r) => (r.momento === momento ? { ...r, quedan: Math.max(0, r.quedan + (si ? -1 : 1)) } : r)));
    navigator.userActivation?.hasBeenActive && navigator.vibrate?.(12);
  };

  const dias4 = semanas.map(movidos);
  const metaComida = comida === 'hizo' ? HIZO : DIJO;
  const seccion = SECCIONES.find((s) => s.id === vista);
  const falta = remedios.find((r) => !tomas.has(`${HOY} ${r.momento}`));
  const remedio = hoja?.que === 'remedio' ? remedios.find((r) => r.id === hoja.id) : undefined;

  return (
    <div className={`app ${seccion ? 'modulo-salud' : ''}`}>
      <div className="pantalla" data-paso={paso} key={vista}>
        {seccion ? (
          <header className="cabeza">
            <button type="button" className="boton-icono" onClick={() => ir('inicio')} aria-label="Volver a Inicio"><Icono nombre="atras" /></button>
            <h1>{seccion.titulo}</h1>
            {vista === 'voy' && <button type="button" className="boton boton-suave boton-corto" onClick={() => { setCual(cual === 3 ? 2 : 3); setDia(HOY); }}>{cual === 3 ? 'Semana pasada' : 'Esta semana'}</button>}
          </header>
        ) : (
          <header className="cabeza cabeza-inicio"><h1>Sábado, 26 de diciembre</h1></header>
        )}
        <main className="contenido">
          {vista === 'voy' && (
            <ComoVoy
              {...{ semanas, movs, meta, cual, dia, conAnimo }}
              alCambiar={(n) => { setCual(n); setDia(HOY); }}
              alEscoger={(f) => setDia(f === dia && f !== HOY ? HOY : f)}
              alAnimo={setConAnimo}
              cara={llevo >= meta ? 'feliz' : 'bien'}
              camina
              alDormir={() => setHoja({ que: 'anotar', en: 'dormi' })}
              alAnotar={(fecha) => setHoja({ que: 'anotar', fecha })}
            />
          )}
          {vista === 'mover' && <Moverme {...{ semanas, movs, meta, veces, curita }} alRepetir={(m) => guardar({ que: 'movi', mov: { ...m, fecha: HOY } })} alMeta={() => setHoja({ que: 'meta' })} alComida={() => ir('inicio')} />}
          {vista === 'cuidar' && (
            <Cuidarme
              {...{ remedios, tomas, dolores, citas, enMercado, alMercado }}
              dias={FECHAS.slice(21)}
              alTomar={tomar}
              alRemedio={(id) => setHoja({ que: 'remedio', id })}
              alNuevo={(q) => setHoja(q === 'duele' ? { que: 'anotar', en: 'duele' } : { que: q === 'cita' ? 'citaNueva' : 'remedioNuevo' })}
              alPaso={(id) => {
                const volver = deshacer();
                setDolores(dolores.map((d) => (d.id === id ? { ...d, hasta: HOY } : d)));
                avisar('Qué bueno. Queda cuánto duró, para el médico', 'Deshacer', volver);
              }}
              alMedico={(id) => setHoja({ que: 'medico', id })}
              alEmergencia={() => setHoja({ que: 'emergencia' })}
            />
          )}
          {vista === 'inicio' && (
            <div className="pila">
              <section className="tarjeta tarjeta-modulo modulo-salud">
                <div className="tarjeta-frente">
                  <div>
                    <h2><button type="button" className="tarjeta-abrir" onClick={() => ir('voy')}>Salud<Icono nombre="adelante" tamano={18} grosor={2.6} /></button></h2>
                    <p className="suave">Te has movido</p>
                    <p className="s-en-inicio"><b>{llevo}</b> de {meta} min</p>
                  </div>
                  <div className="tarjeta-dibujo"><Corazon parte={llevo / meta} cara={llevo >= meta ? 'feliz' : 'bien'} curita={curita} veces={veces} /></div>
                </div>
                {falta && <p className="estado estado-cerca"><Icono nombre="pastilla" tamano={18} />Falta la pastilla de la {falta.momento === 'noche' ? 'noche' : 'mañana'}</p>}
                <div className="fila-botones">
                  <button type="button" className="boton" onClick={() => setHoja({ que: 'anotar' })}>Anotar</button>
                  <button type="button" className="boton boton-suave" onClick={() => ir('voy')}>Abrir</button>
                </div>
              </section>
              <section className="tarjeta tarjeta-modulo modulo-alimentacion">
                <div className="tarjeta-frente">
                  <div>
                    <h2><span className="tarjeta-abrir">Alimentación<Icono nombre="adelante" tamano={18} grosor={2.6} /></span></h2>
                    <p className="suave">Comido hoy</p>
                    <p className="s-en-inicio"><b>{conPuntos(COMIDO)}</b> kcal</p>
                  </div>
                  <div className="tarjeta-dibujo"><Aguacate parte={COMIDO / metaComida} /></div>
                </div>
                <p><strong>Te quedan {conPuntos(metaComida - COMIDO)} kcal.</strong></p>
                {!!hoy.min && <p className="estado estado-bien aparece" key={hoy.min}><Icono tamano={18}>{HACE.caminar}</Icono>Hoy te moviste {hoy.min} minutos. Ya está en tu meta</p>}
                {comida === 'dijo' ? (
                  <div className="s-ajuste">
                    <p><b>Tu meta cuenta con 3 a 5 días de ejercicio.</b> Estas cuatro semanas fueron {dias4.slice(0, 3).join(', ')} y {dias4[3]}.</p>
                    <div className="fila-botones">
                      <button type="button" className="boton boton-corto" onClick={() => { setComida('hizo'); avisar('Tu meta quedó en 2.224 kcal', 'Deshacer', () => { setComida('dijo'); setAviso(undefined); }); }}>Pasar a {conPuntos(HIZO)}</button>
                      <button type="button" className="boton boton-suave boton-corto" onClick={() => setComida('igual')}>Dejar {conPuntos(DIJO)}</button>
                    </div>
                  </div>
                ) : null}
              </section>
            </div>
          )}
        </main>
      </div>

      <nav className="barra-abajo">
        {seccion ? (
          <>
            <i className="barra-raya" style={{ '--de': 4, '--cual': [0, 1, 3][SECCIONES.indexOf(seccion)] } as CSSProperties} />
            {SECCIONES.map((s, i) => [
              i === 2 && (
                <button type="button" key="anotar" className="barra-central" onClick={() => setHoja({ que: 'anotar', en: vista === 'cuidar' ? 'duele' : 'movi', fecha: vista === 'voy' && cual === 3 ? dia : undefined })}>
                  <i><Icono nombre="mas" tamano={26} grosor={2.6} /></i>
                  <span>Anotar</span>
                </button>
              ),
              <button type="button" key={s.id} aria-current={s.id === vista ? 'page' : undefined} onClick={() => s.id !== vista && ir(s.id)}>
                <Icono>{s.dibujo}</Icono>
                <span>{s.texto}</span>
              </button>,
            ])}
          </>
        ) : (
          <>
            <i className="barra-raya" style={{ '--de': 3, '--cual': 0 } as CSSProperties} />
            {(['inicio', 'tienda', 'ajustes'] as NombreIcono[]).map((n) => (
              <button type="button" key={n} aria-current={n === 'inicio' ? 'page' : undefined}><Icono nombre={n} /><span>{n.replace(/^./, (l) => l.toUpperCase())}</span></button>
            ))}
          </>
        )}
      </nav>

      <div className="modulo-salud">
        {hoja?.que === 'anotar' && <Anotar key={`${hoja.en}${hoja.fecha}`} empieza={hoja.en} fecha={hoja.fecha} dormidas={sueno[HOY]} alCerrar={() => setHoja(undefined)} alGuardar={guardar} />}
        {remedio && <HojaRemedio r={remedio} tomas={tomas} enMercado={enMercado.has(remedio.id)} alMercado={() => alMercado(remedio.id)} alComprar={() => comprar(remedio.id)} alCerrar={() => setHoja(undefined)} />}
        {hoja?.que === 'remedioNuevo' && <HojaRemedioNuevo alCerrar={() => setHoja(undefined)} alGuardar={(r) => { const volver = deshacer(); setRemedios([...remedios, { ...r, id: `n${Date.now()}` }]); setHoja(undefined); avisar(`${r.nombre} ya está en el pastillero`, 'Deshacer', volver); }} />}
        {hoja?.que === 'citaNueva' && <HojaCitaNueva alCerrar={() => setHoja(undefined)} alGuardar={(c) => { const volver = deshacer(); setCitas([...citas, { ...c, id: `n${Date.now()}` }].toSorted((a, b) => a.fecha.localeCompare(b.fecha))); setHoja(undefined); avisar('Cita anotada. Sale también en El almanaque', 'Deshacer', volver); }} />}
        {hoja?.que === 'medico' && <HojaMedico cita={citas.find((c) => c.id === hoja.id) ?? citas[0]} {...{ remedios, tomas, dolores, semanas }} alCerrar={() => setHoja(undefined)} alMandar={() => avisar('En la app se abre para compartir, imprimir o guardar')} />}
        {hoja?.que === 'emergencia' && <HojaEmergencia remedios={remedios} alCerrar={() => setHoja(undefined)} alImagen={() => avisar('En la app se baja la imagen, lista para ponerla de fondo')} />}
        {hoja?.que === 'meta' && <HojaMeta meta={meta} alCerrar={() => setHoja(undefined)} alGuardar={(m) => { setMeta(m); setHoja(undefined); avisar(`Tu meta quedó en ${m} minutos`, 'Deshacer', () => { setMeta(meta); setAviso(undefined); }); }} />}
      </div>

      <div className="avisos" aria-live="polite">
        {aviso && (
          <div className="aviso" key={aviso.n}>
            <span>{aviso.dice}</span>
            {aviso.boton && <button type="button" onClick={aviso.alTocar}>{aviso.boton}</button>}
          </div>
        )}
      </div>
    </div>
  );
}

vigilarPantalla();
createRoot(document.getElementById('raiz')!).render(<Boceto />);
