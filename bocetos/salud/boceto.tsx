/* El boceto de Salud: todas las pantallas, con datos inventados y sin conectar a la app. */
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/colores.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/listas.css';
import '../../src/estilos/campos.css';
import '../../src/estilos/pantallas.css';
import '../../src/estilos/movimiento.css';
import { sumarDias } from '../../src/base/fechas';
import { conPuntos } from '../../src/base/formato';
import { vigilarPantalla } from '../../src/base/pantalla';
import Aguacate from '../../src/modulos/dibujos/Aguacate';
import '../../src/modulos/dibujos/aguacate.css';
import Icono, { type NombreIcono } from '../../src/piezas/Icono';
import Segmento from '../../src/piezas/Segmento';
import { ACTIVIDADES, type Que } from './actividades';
import Anotar from './Anotar';
import Carrera from './Carrera';
import { diaMes, enUnMes, lunesDe, minutos, respuesta, semana } from './cuentas';
import { cuerpo } from './cuerpo';
import { CITA, CON_MAS, CON_POCOS, EMERGENCIA, HOY, IDS, META, MOVS, REMEDIOS, SENTI, TOMAS, type Cita, type Id, type Mov, type Toma } from './datos';
import { Quieto } from './Dibujo';
import EnMarcha from './EnMarcha';
import Medico, { HojaCita, HojaEmergencia, HojaParaMedico, HojaRemedio } from './Medico';
import Medida, { HojaMedida } from './Medida';
import Medirme, { Medicion } from './Medirme';
import Moverme, { elDia } from './Moverme';
import { Fuente, Grande, Hoja, MasMenos } from './piezas';
import { LA_OMS } from './textos';
import './boceto.css';

const pide = new URLSearchParams(location.hash.slice(1));
const oscuro = pide.get('tema') ? pide.get('tema') === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro';
vigilarPantalla();

type Vista = 'inicio' | 'voy' | 'mover' | 'medir' | 'medico';
const SECCIONES: { id: Vista; texto: string; dibujo: ReactNode }[] = [
  { id: 'voy', texto: 'Cómo voy', dibujo: <><path d="M3 8.5h8M3 16.5h15" /><circle cx="13.6" cy="8.5" r="1.6" /><circle cx="19.6" cy="16.5" r="1.6" /></> },
  { id: 'mover', texto: 'Moverme', dibujo: <><circle cx="13.6" cy="4.3" r="1.7" /><path d="M12.6 8.2 10.9 14l3 2.8L15 21M10.9 14l-1.5 3.4L6 20.4M12.6 8.2 8.6 10l-1 3.2M12.6 8.2l2.6 3 3 .6" /></> },
  { id: 'medir', texto: 'Medirme', dibujo: <><circle cx="12" cy="13.6" r="7.4" /><path d="M12 13.6V9.4M9.6 2.8h4.8M12 2.8v3.4M18 7.4l1.4-1.4" /></> },
];
const ORDEN: Vista[] = ['inicio', 'voy', 'medico', 'mover', 'medir'];
type LaHoja = { que: 'anotar'; id?: string } | { que: 'medida'; id: Id } | { que: 'meta' | 'hojaMedico' | 'cita' | 'remedio' | 'emergencia' };

/** Todo lo que cambia. «La primera vez» empieza vacío. */
interface Todo {
  movs: Mov[];
  tomas: Toma[];
  meta: number;
  comida: 'falta' | 'subio' | 'igual';
  cita?: Cita;
  remedios: typeof REMEDIOS;
  tomados: ReadonlySet<string>;
  pedidos: ReadonlySet<string>;
  senti: typeof SENTI;
  emergencia: typeof EMERGENCIA;
}
const NADA: Todo = { movs: [], tomas: [], meta: META, comida: 'falta', remedios: [], tomados: new Set(), pedidos: new Set(), senti: [], emergencia: [] };
const LLENO: Todo = { ...NADA, movs: MOVS, tomas: TOMAS, cita: CITA, remedios: REMEDIOS, tomados: new Set(['o']), senti: SENTI, emergencia: EMERGENCIA };

function Boceto() {
  const [vista, setVista] = useState<Vista>((pide.get('vista') as Vista) ?? 'inicio');
  const [giro, setGiro] = useState('arranca');
  const [todo, setTodo] = useState<Todo>(pide.has('vacio') ? NADA : LLENO);
  const [hoja, setHoja] = useState<LaHoja | undefined>(() => (pide.get('hoja') ? ({ que: pide.get('hoja'), id: pide.get('id') ?? undefined } as LaHoja) : undefined));
  const [encima, setEncima] = useState<{ que: 'marcha' } | { que: 'medicion'; ids: Id[] } | undefined>(() => (pide.has('marcha') ? { que: 'marcha' } : pide.has('medicion') ? { que: 'medicion', ids: (pide.get('medicion') || IDS.join()).split(',') as Id[] } : undefined));
  const [que, setQue] = useState<Que>((pide.get('que') as Que) ?? (pide.has('vacio') ? 'caminar' : 'correr'));
  const [aviso, setAviso] = useState<{ n: number; dice: string; boton?: string; alTocar?: () => void }>();
  const { movs, tomas, meta, comida } = todo;

  const semanas = useMemo(() => {
    const lunes = lunesDe(HOY);
    const primera = movs.map((m) => m.fecha).toSorted()[0];
    return [28, 21, 14, 7, 0].map((d) => sumarDias(lunes, -d)).filter((l) => l === lunes || (primera && sumarDias(l, 6) >= primera)).map((l) => ({ lunes: l, dias: semana(movs, l, l === lunes ? (new Date(`${HOY}T12:00`).getDay() || 7) : 7) }));
  }, [movs]);
  const [haceUnMes, ahora] = [semanas.length === 5 ? semanas[0].dias : undefined, semanas.at(-1)!.dias];
  const hoy = tomas.at(-1);
  const hace = tomas.findLast((t) => t.fecha < (hoy?.fecha ?? HOY));
  const hacePara = tomas.findLast((t) => t.fecha < HOY);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(undefined), 5000);
    return () => clearTimeout(t);
  }, [aviso]);
  const avisar = (dice: string, boton?: string, alTocar?: () => void) => setAviso({ n: Date.now(), dice, boton, alTocar });
  /** Cambia algo, cierra lo que esté abierto, lo dice y deja deshacerlo. */
  const cambiar = (c: Partial<Todo>, dice: string) => {
    const antes = todo;
    setTodo({ ...todo, ...c });
    setHoja(undefined);
    setEncima(undefined);
    avisar(dice, 'Deshacer', () => { setTodo(antes); setAviso(undefined); });
  };
  const ir = (v: Vista) => {
    if (v === vista) return;
    setGiro(v === 'inicio' ? 'vuelve' : vista === 'inicio' ? 'entra' : ORDEN.indexOf(v) > ORDEN.indexOf(vista) ? 'adelante' : 'atras');
    setVista(v);
    setAviso(undefined);
  };
  const guardarMov = (m: Omit<Mov, 'id'>, id?: string) => {
    setQue(m.que);
    cambiar({ movs: id ? movs.map((x) => (x.id === id ? { ...m, id } : x)) : [...movs, { ...m, id: `n${Date.now()}` }] }, id ? 'Quedó cambiado' : `${ACTIVIDADES[m.que].hizo} ${m.min} minutos ${elDia(m.fecha)}`);
  };
  const hecho = (min: number) => guardarMov({ fecha: HOY, que, min, como: ACTIVIDADES[que].fuerte ? 'fuerte' : 'medio' });
  const medido = (v: Partial<Record<Id, number>>) => {
    cambiar({ tomas: hoy?.fecha === HOY ? [...tomas.slice(0, -1), { ...hoy, ...v }] : [...tomas, { fecha: HOY, ...v }] }, 'Quedaron tus medidas de hoy');
    if (vista !== 'voy') { setGiro('atras'); setVista('voy'); }
  };

  const enSalud = vista !== 'inicio';
  const llevo = minutos(ahora);
  const kcal = comida === 'subio' ? CON_MAS : CON_POCOS;
  const mov = hoja?.que === 'anotar' ? movs.find((m) => m.id === hoja.id) : undefined;
  const cerrar = () => setHoja(undefined);

  return (
    <div className={`app ${enSalud ? 'modulo-salud' : ''}`}>
      <div className="pantalla" data-paso={giro} key={vista}>
        {enSalud ? (
          <header className="cabeza">
            <button type="button" className="boton-icono" onClick={() => ir(vista === 'medico' ? 'voy' : 'inicio')} aria-label={vista === 'medico' ? 'Volver a Cómo voy' : 'Volver a Inicio'}><Icono nombre="atras" /></button>
            <h1>{vista === 'medico' ? 'Médico' : 'Salud'}</h1>
            {vista !== 'medico' && <button type="button" className="boton boton-suave boton-corto" onClick={() => ir('medico')}>Médico</button>}
          </header>
        ) : <header className="cabeza cabeza-inicio"><h1>Sábado, 26 de diciembre</h1></header>}

        <main className="contenido">
          {vista === 'voy' && (
            <>
              <h2 className="f-pregunta">¿Estoy en mejor forma que hace un mes?</h2>
              <Grande en={respuesta(tomas)} abre key={respuesta(tomas).join()} />
              {!hoy && <p className="f-bajo">Mídete hoy, son unos 15 minutos. En un mes te contesto.</p>}
              <Carrera antes={haceUnMes} ahora={ahora} meta={meta} />
              {hoy ? (
                <>
                  <div className="f-titulo"><h3>Las cuatro medidas</h3><p>{hace ? 'Arriba, hace un mes. Abajo, hoy.' : 'Tu punto de partida.'}</p></div>
                  <ul className="f-medidas">{IDS.filter((id) => hoy[id]).map((id) => <li key={id}><Medida id={id} antes={hace?.[id]} hoy={hoy[id]!} alTocar={() => setHoja({ que: 'medida', id })} /></li>)}</ul>
                  <p className="f-pie">Te mides otra vez el {diaMes(enUnMes(hoy.fecha))}.</p>
                </>
              ) : (
                <div className="f-empieza">
                  <button type="button" className="boton" onClick={() => setEncima({ que: 'medicion', ids: [...IDS] })}>Medirme por primera vez</button>
                  <button type="button" className="boton boton-suave" onClick={() => setHoja({ que: 'anotar' })}>Anotar lo que me moví hoy</button>
                </div>
              )}
            </>
          )}
          {vista === 'mover' && <Moverme {...{ movs, semanas, meta, que, comida }} alQue={setQue} alEmpezar={() => setEncima({ que: 'marcha' })} alMeta={() => setHoja({ que: 'meta' })} alMov={(m) => setHoja({ que: 'anotar', id: m.id })} alComida={(c) => cambiar({ comida: c }, c === 'subio' ? `Tu meta de comida subió a ${conPuntos(CON_MAS)} kcal` : `Tu meta de comida sigue en ${conPuntos(CON_POCOS)} kcal`)} />}
          {vista === 'medir' && <Medirme hoy={hoy} alMedir={(ids) => setEncima({ que: 'medicion', ids })} />}
          {vista === 'medico' && (
            <Medico
              {...todo}
              alTomar={(r) => { const ya = todo.tomados.has(r.id); setTodo({ ...todo, tomados: new Set(ya ? [...todo.tomados].filter((x) => x !== r.id) : [...todo.tomados, r.id]), remedios: todo.remedios.map((x) => (x.id === r.id ? { ...x, quedan: Math.max(0, x.quedan + (ya ? 1 : -1)) } : x)) }); }}
              alPedir={(r) => cambiar({ pedidos: new Set([...todo.pedidos, r.id]) }, `${r.nombre} quedó en tu lista de Mercado`)}
              alSentir={(x) => cambiar({ senti: [{ id: `n${Date.now()}`, fecha: HOY, que: x }, ...todo.senti] }, 'Quedó anotado para tu próxima cita')}
              alAbrir={(x) => setHoja({ que: x })}
            />
          )}
          {vista === 'inicio' && (
            <div className="pila">
              <section className="tarjeta tarjeta-modulo modulo-salud">
                <div className="tarjeta-frente">
                  <div>
                    <h2><button type="button" className="tarjeta-abrir" onClick={() => ir('voy')}>Salud<Icono nombre="adelante" tamano={18} grosor={2.6} /></button></h2>
                    <p className="suave">Esta semana</p>
                    <p className="f-en-inicio"><b>{llevo}</b> de {meta} min</p>
                  </div>
                  <div className="tarjeta-dibujo f-dos">{haceUnMes && <Quieto c={ANTES} className="otro" cuadro={[0.62, 1.04]} lineas={4} />}<Quieto c={llevo ? AHORA : PARADO} cuadro={[0.72, 1.04]} lineas={5} /></div>
                </div>
                <p>{hace ? <>¿En mejor forma que hace un mes? <strong>{respuesta(tomas).join(' ')}.</strong></> : hoy ? 'Ya tienes tu punto de partida.' : 'Mídete hoy y en un mes sabes si estás en mejor forma.'}</p>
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
                    <p className="f-en-inicio"><b>880</b> kcal</p>
                  </div>
                  <div className="tarjeta-dibujo"><Aguacate parte={880 / kcal} /></div>
                </div>
                <p><strong>Te quedan {conPuntos(kcal - 880)} kcal.</strong> {comida === 'subio' && 'Tu meta subió porque te mueves más.'}</p>
              </section>
              <div className="f-solo-boceto">
                <p>Esto es solo del boceto: mira cómo se ve Salud</p>
                <Segmento etiqueta="Cómo ver el boceto" valor={todo.tomas.length || todo.movs.length ? 'datos' : 'vacio'} alCambiar={(v) => { setTodo(v === 'datos' ? LLENO : NADA); setQue(v === 'datos' ? 'correr' : 'caminar'); setAviso(undefined); }} opciones={[{ valor: 'datos', texto: 'Con datos' }, { valor: 'vacio', texto: 'La primera vez' }]} />
              </div>
            </div>
          )}
        </main>
      </div>

      <nav className="barra-abajo" aria-label={enSalud ? 'Salud' : 'Colmena'}>
        {enSalud ? (
          <>
            <i className="barra-raya" style={{ '--de': 4, '--cual': { voy: 0, medico: 0, mover: 1, medir: 3 }[vista as 'voy'] } as CSSProperties} />
            {SECCIONES.map((s, i) => [
              i === 2 && <button type="button" key="mas" className="barra-central" onClick={() => setHoja({ que: 'anotar' })}><i><Icono nombre="mas" tamano={26} grosor={2.6} /></i><span>Anotar</span></button>,
              <button type="button" key={s.id} aria-current={s.id === vista || (s.id === 'voy' && vista === 'medico') ? 'page' : undefined} onClick={() => ir(s.id)}><Icono>{s.dibujo}</Icono><span>{s.texto}</span></button>,
            ])}
          </>
        ) : (
          <>
            <i className="barra-raya" style={{ '--de': 3, '--cual': 0 } as CSSProperties} />
            {(['inicio', 'tienda', 'ajustes'] as NombreIcono[]).map((n) => <button type="button" key={n} aria-current={n === 'inicio' ? 'page' : undefined}><Icono nombre={n} /><span>{n.replace(/^./, (l) => l.toUpperCase())}</span></button>)}
          </>
        )}
      </nav>

      <div className="modulo-salud">
        {encima?.que === 'marcha' && <EnMarcha que={que} llevaba={llevo} meta={meta} alTerminar={hecho} alSalir={(min) => { setEncima(undefined); if (min) avisar('No quedó anotado', `Anotar ${min} min`, () => hecho(min)); }} />}
        {encima?.que === 'medicion' && <Medicion ids={encima.ids} hace={hacePara} alSalir={() => setEncima(undefined)} alTerminar={medido} />}
        {hoja?.que === 'anotar' && <Anotar key={hoja.id} mov={mov} que={que} movs={movs} alCerrar={cerrar} alGuardar={(m) => guardarMov(m, mov?.id)} alBorrar={() => cambiar({ movs: movs.filter((m) => m !== mov) }, 'Quedó borrado')} />}
        {hoja?.que === 'medida' && <HojaMedida id={hoja.id} tomas={tomas} alCerrar={cerrar} alMedir={() => { setHoja(undefined); setEncima({ que: 'medicion', ids: [hoja.id] }); }} />}
        {hoja?.que === 'meta' && <HojaMeta meta={meta} alCerrar={cerrar} alGuardar={(m) => cambiar({ meta: m }, `Tu meta quedó en ${m} minutos`)} />}
        {hoja?.que === 'cita' && <HojaCita alCerrar={cerrar} alGuardar={(c) => cambiar({ cita: !todo.cita || c.fecha < todo.cita.fecha ? c : todo.cita }, 'Cita anotada. Sale también en El almanaque')} />}
        {hoja?.que === 'remedio' && <HojaRemedio alCerrar={cerrar} alGuardar={(r) => cambiar({ remedios: [...todo.remedios, { ...r, id: `n${Date.now()}` }] }, `${r.nombre} quedó en tu lista`)} />}
        {hoja?.que === 'emergencia' && <HojaEmergencia datos={todo.emergencia} alCerrar={cerrar} alGuardar={(e) => cambiar({ emergencia: e }, 'Quedó guardado')} />}
        {hoja?.que === 'hojaMedico' && todo.cita && <HojaParaMedico cita={todo.cita} remedios={todo.remedios} senti={todo.senti} semanas={semanas.slice(-4).map((s) => minutos(s.dias))} tomas={tomas} alCerrar={cerrar} alCompartir={() => avisar('En la app se abre para compartir o imprimir')} />}
      </div>

      <div className="avisos" aria-live="polite">
        {aviso && <div className="aviso" key={aviso.n}><span>{aviso.dice}</span>{aviso.boton && <button type="button" onClick={aviso.alTocar}>{aviso.boton}</button>}</div>}
      </div>
    </div>
  );
}
const [ANTES, AHORA, PARADO] = [cuerpo(0, 1), cuerpo(0.43, 2), cuerpo(0, 0)];

function HojaMeta({ meta, alGuardar, alCerrar }: { meta: number; alGuardar: (m: number) => void; alCerrar: () => void }) {
  const [m, setM] = useState(meta);
  return (
    <Hoja titulo="Tu meta de la semana" alCerrar={alCerrar} pie={<button type="button" className="boton" onClick={() => alGuardar(m)}>Guardar</button>}>
      <MasMenos n={m} de="min" que="10 minutos" paso={10} min={30} max={600} alCambiar={setM} />
      <p>Para adultos, lo mínimo que recomienda la Organización Mundial de la Salud son 150 minutos por semana de ejercicio medio, o 75 si es fuerte.</p>
      <p className="f-bajo">Si hoy es mucho, pon menos y la vas subiendo.</p>
      <Fuente de={LA_OMS} />
    </Hoja>
  );
}

createRoot(document.getElementById('raiz')!).render(<Boceto />);
