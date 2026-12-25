/* El boceto de La casa, con datos inventados. No está conectado a la app. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/listas.css';
import '../../src/estilos/pantallas.css';
import '../../src/estilos/movimiento.css';
import { diasEntre, fechaCorta, sumarDias, sumarMeses } from '../../src/base/fechas';
import { dinero as pesos } from '../../src/base/formato';
import Icono, { type NombreIcono } from '../../src/piezas/Icono';
import Casita, { type ControlCasita } from './Casita';
import { Suelta, type IdCosa } from './cosas';
import Frente from './Frente';
import Nevera, { DibujoIman, OFICIOS, type Iman, type Papel } from './Nevera';
import PorDentro, { type EnCasa } from './PorDentro';
import Trapo, { type ControlTrapo } from './Trapo';
import './cosas.css';
import './casa.css';
import './casita.css';
import './frente.css';
import './trapo.css';
import './nevera.css';
import './boceto.css';

// ---------- Datos inventados ----------

const HOY = '2026-12-25';

interface Tarea {
  id: IdCosa;
  nombre: string;
  /** Cada cuántos meses */
  cada: number;
  ultima: string;
  quien?: string;
  costo?: number;
}
const TAREAS: Tarea[] = [
  { id: 'tanque', nombre: 'Lavar el tanque', cada: 6, ultima: '2026-06-17', quien: 'Don Álvaro', costo: 80000 },
  { id: 'nevera', nombre: 'Limpiar la nevera', cada: 3, ultima: '2026-09-26' },
  { id: 'canales', nombre: 'Limpiar las canales', cada: 6, ultima: '2026-07-10', quien: 'Don Álvaro', costo: 60000 },
  { id: 'gato', nombre: 'Vacunas de Mota', cada: 12, ultima: '2026-01-29', quien: 'Dra. Paula', costo: 95000 },
  { id: 'colchon', nombre: 'Voltear el colchón', cada: 6, ultima: '2026-08-20' },
  { id: 'ventilador', nombre: 'Limpiar el ventilador', cada: 2, ultima: '2026-12-12' },
  { id: 'lavadora', nombre: 'Limpiar la lavadora por dentro', cada: 2, ultima: '2026-12-20' },
  { id: 'calentador', nombre: 'Mantenimiento del calentador', cada: 12, ultima: '2026-05-04', costo: 120000 },
  { id: 'extintor', nombre: 'Recargar el extintor', cada: 12, ultima: '2026-06-08', costo: 45000 },
  { id: 'gas', nombre: 'Revisión del gas', cada: 60, ultima: '2022-08-16', costo: 110000 },
  { id: 'estufa', nombre: 'Limpiar los quemadores', cada: 3, ultima: '2026-12-06' },
];
const IMANES: Iman[] = [
  { id: 'a', oficio: 'plomero', nombre: 'Don Álvaro' },
  { id: 'b', oficio: 'electricista', nombre: 'Wilson' },
  { id: 'c', oficio: 'cerrajero', nombre: 'Ramiro' },
  { id: 'd', oficio: 'aseo', nombre: 'Yamile' },
  { id: 'e', oficio: 'drogueria', nombre: 'La esquina' },
  { id: 'f', oficio: 'veterinaria', nombre: 'Dra. Paula' },
];
const PAPELES: Papel[] = [
  { id: 'x', nombre: 'Licuadora', hasta: '14 de marzo', quedan: 'Quedan 79 días' },
  { id: 'y', nombre: 'Lavadora', hasta: '3 de agosto de 2028', quedan: 'Queda 1 año y medio' },
];

const tocaEl = (t: Tarea) => {
  const mes = sumarMeses(t.ultima.slice(0, 7), t.cada);
  return `${mes}-${t.ultima.slice(8)}`;
};
const faltan = (t: Tarea) => diasEntre(HOY, tocaEl(t));
/** Se empieza a empolvar tres meses antes, o cuando ya pasó un poco menos de la mitad del tiempo. */
const polvoDe = (t: Tarea) => {
  const ventana = Math.min(90, t.cada * 30 * 0.6);
  return Math.min(0.94, Math.max(0, 1 - faltan(t) / ventana) ** 1.15);
};
const cuando = (t: Tarea) => {
  const f = faltan(t);
  if (f < 0) return `Tocaba hace ${-f} días`;
  if (f < 2) return f ? 'Mañana' : 'Es hoy';
  return f < 32 ? `En ${f} días` : fechaCorta(tocaEl(t), HOY).replace(/^\d+ de /, 'En ');
};
const cadaCuanto = (m: number) => (m === 1 ? 'cada mes' : m === 12 ? 'cada año' : m % 12 ? `cada ${m} meses` : `cada ${m / 12} años`);

// ---------- Piezas ----------

const DIBUJOS = {
  casa: <path d="M3.500 10.500 12 3.500l8.500 7M5.500 9v11h13V9M5.500 14.500h13M12 9.500v10.500" />,
  nevera: <path d="M7 3h10a1.500 1.500 0 0 1 1.500 1.500v14A1.500 1.500 0 0 1 17 20H7a1.500 1.500 0 0 1-1.500-1.500v-14A1.500 1.500 0 0 1 7 3zM5.500 9.500h13M8.700 5.700v1.300M8.700 12.500v3M8 20v1M16 20v1" />,
  telefono: <path d="M6.500 3.500h3l1.600 4.200-2 1.600a12 12 0 0 0 5.600 5.600l1.600-2 4.200 1.600v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z" />,
};
const Dibujo = ({ cual, tamano, grosor }: { cual: keyof typeof DIBUJOS; tamano?: number; grosor?: number }) => (
  <Icono tamano={tamano} grosor={grosor}>
    {DIBUJOS[cual]}
  </Icono>
);

type Vista = 'inicio' | 'casa' | 'nevera' | 'empezar';

function Barra({ vista, ir }: { vista: Vista; ir: (v: Vista) => void }) {
  return (
    <nav className="barra-abajo">
      <i className="barra-raya" style={{ '--de': 3, '--cual': vista === 'nevera' ? 2 : 0 } as CSSProperties} />
      <button type="button" aria-current={vista !== 'nevera' ? 'page' : undefined} onClick={() => ir('casa')}>
        <Dibujo cual="casa" />
        <span>Casa</span>
      </button>
      <button type="button" className="barra-central" onClick={() => ir('empezar')}>
        <i>
          <Icono nombre="mas" tamano={28} grosor={2.8} />
        </i>
        <span>Agregar</span>
      </button>
      <button type="button" aria-current={vista === 'nevera' ? 'page' : undefined} onClick={() => ir('nevera')}>
        <Dibujo cual="nevera" />
        <span>Nevera</span>
      </button>
    </nav>
  );
}
const Cabeza = ({ titulo, atras, children }: { titulo: string; atras?: () => void; children?: ReactNode }) => (
  <header className="cabeza">
    {atras && (
      <button type="button" className="boton-icono" onClick={atras} aria-label="Volver">
        <Icono nombre="atras" />
      </button>
    )}
    <h1>{titulo}</h1>
    {children}
  </header>
);
const Hoja = ({ cerrar, titulo, dice, children }: { cerrar: () => void; titulo: ReactNode; dice?: ReactNode; children: ReactNode }) => (
  <div className="hoja-fondo c-hoja modulo-casa" onClick={(e) => e.target === e.currentTarget && cerrar()}>
    <section className="hoja">
      <div className="hoja-cabeza">
        <div>
          <h2>{titulo}</h2>
          {dice && <p className="suave">{dice}</p>}
        </div>
        <button type="button" className="boton-icono" onClick={cerrar} aria-label="Cerrar">
          <Icono nombre="cerrar" />
        </button>
      </div>
      <div className="hoja-cuerpo">{children}</div>
    </section>
  </div>
);

// ---------- La casa ----------

const enCasa = (tareas: readonly Tarea[]): EnCasa[] => tareas.map((t) => ({ id: t.id, polvo: polvoDe(t), tarde: faltan(t) < 0 }));

function VistaCasa({ tareas, noche, entra, alTocar, ir }: { tareas: Tarea[]; noche: boolean; entra: boolean; alTocar: (id: IdCosa) => void; ir: (v: Vista) => void }) {
  const [abierto, setAbierto] = useState(!entra);
  useEffect(() => {
    const t = setTimeout(() => setAbierto(true), 420);
    return () => clearTimeout(t);
  }, []);
  const orden = tareas.toSorted((a, b) => faltan(a) - faltan(b));
  const ya = orden.filter((t) => faltan(t) <= 0);
  return (
    <>
      <main className="contenido c-casa">
        <div className="c-escena" data-noche={noche || undefined}>
          <PorDentro cosas={enCasa(tareas)} noche={noche} alTocar={alTocar}>
            <Frente abierto={abierto} />
          </PorDentro>
          <Cabeza titulo="La casa" atras={() => ir('inicio')} />
        </div>
        <div className="c-panel">
          {ya.length ? (
            ya.map((t) => (
              <div className="c-ya" key={t.id}>
                <button type="button" onClick={() => alTocar(t.id)}>
                  <span className="c-cuadro">
                    <Suelta id={t.id} polvo={polvoDe(t)} />
                  </span>
                  <span>
                    <b>{t.nombre}</b>
                    <small>{cuando(t)}</small>
                  </span>
                </button>
                <button type="button" className="boton boton-corto" onClick={() => alTocar(t.id)}>
                  Ya lo hice
                </button>
              </div>
            ))
          ) : (
            <p className="c-al-dia">
              <b>La casa está al día.</b> Nada por hacer hoy.
            </p>
          )}
          <h2>Lo que sigue</h2>
          <ul className="filas">
            {orden.filter((t) => faltan(t) > 0).map((t) => (
              <li key={t.id}>
                <button type="button" className="fila" onClick={() => alTocar(t.id)}>
                  <span className="ficha c-ficha">
                    <Suelta id={t.id} polvo={polvoDe(t)} />
                  </span>
                  <span className="fila-texto">
                    <span className="fila-titulo">{t.nombre}</span>
                    <span className="fila-nota">{cuando(t)}, {cadaCuanto(t.cada)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Barra vista="casa" ir={ir} />
    </>
  );
}

// ---------- Pasar el trapo ----------

function HojaLimpiar({ tarea, noche, hecha, cerrar, alGuardar }: { tarea: Tarea; noche: boolean; hecha: boolean; cerrar: () => void; alGuardar: (t: Tarea) => void }) {
  const [t] = useState(tarea);
  const polvo = polvoDe(t);
  const [listo, setListo] = useState(hecha);
  const [costo, setCosto] = useState(hecha);
  const [quien, setQuien] = useState(t.quien ?? 'Yo');
  const trapo = useRef<ControlTrapo>(null);
  useEffect(() => {
    if (hecha) setTimeout(() => trapo.current?.solo(), 60);
  }, [hecha]);
  const nueva = { ...t, ultima: HOY };
  const limpiaYa = polvo < 0.12;
  return (
    <Hoja
      cerrar={cerrar}
      titulo={t.nombre}
      dice={listo ? `Te vuelve a tocar el ${fechaCorta(tocaEl(nueva), HOY)}.` : `${cuando(t)}. Le toca ${cadaCuanto(t.cada)}.`}
    >
      <Trapo id={t.id} noche={noche} polvo={limpiaYa ? 0 : Math.max(0.35, polvo)} tarde={faltan(t) < 0} control={trapo} alTerminar={() => setListo(true)} />
      {listo ? (
        <div className="c-despues">
          <div className="c-quien">
            <h3>¿Quién lo hizo?</h3>
            <div className="c-pastillas">
              {['Yo', t.quien ?? 'Yamile'].map((q) => (
                <button type="button" key={q} aria-pressed={quien === q} onClick={() => setQuien(q)}>
                  {q}
                </button>
              ))}
              <button type="button" className="c-otra" aria-label="Otra persona">
                <Icono nombre="mas" tamano={20} />
              </button>
            </div>
          </div>
          <button type="button" className="c-costo" aria-pressed={costo} onClick={() => setCosto(!costo)}>
            <span>
              <b>{costo ? pesos(t.costo ?? 40000) : '¿Costó algo?'}</b>
              <small>{costo ? 'También queda en Finanzas' : 'Si quieres, queda en Finanzas'}</small>
            </span>
            <Icono nombre={costo ? 'lapiz' : 'mas'} />
          </button>
          <button type="button" className="boton" onClick={() => alGuardar(nueva)}>
            Guardar
          </button>
        </div>
      ) : (
        <div className="c-antes">
          <p>
            La última vez fue el <b>{fechaCorta(t.ultima, HOY)}</b>.
            {t.quien && <> Vino <b>{t.quien}</b>{t.costo ? <> y cobró <b>{pesos(t.costo)}</b></> : null}.</>}
            {!t.quien && t.costo ? <> Costó <b>{pesos(t.costo)}</b>.</> : null}
          </p>
          {!limpiaYa && <p className="suave">Cuando lo hagas, pásale el trapo con el dedo.</p>}
          <div className="fila-botones">
            <button type="button" className="boton boton-suave">Fue otro día</button>
            <button type="button" className="boton" onClick={() => (limpiaYa ? setListo(true) : trapo.current?.solo())}>
              Ya lo hice
            </button>
          </div>
        </div>
      )}
    </Hoja>
  );
}

// ---------- La nevera ----------

function HojaIman({ iman, cerrar }: { iman: Iman; cerrar: () => void }) {
  const hizo = TAREAS.filter((t) => t.quien === iman.nombre);
  return (
    <Hoja
      cerrar={cerrar}
      titulo={
        <span className="c-persona">
          <DibujoIman oficio={iman.oficio} />
          <span>
            {iman.nombre}
            <small>{OFICIOS[iman.oficio].nombre}</small>
          </span>
        </span>
      }
    >
      {hizo.length > 0 && (
        <div>
          <h3>Trabajos en tu casa</h3>
          <ul className="c-hizo">
            {hizo.map((t) => (
              <li key={t.id}>
                <span className="ficha c-ficha">
                  <Suelta id={t.id} />
                </span>
                <span>
                  <b>{t.nombre}</b>
                  <small>{fechaCorta(t.ultima, HOY)}</small>
                </span>
                <strong>{pesos(t.costo ?? 0)}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="fila-botones">
        <button type="button" className="boton boton-suave">WhatsApp</button>
        <button type="button" className="boton">
          <Dibujo cual="telefono" tamano={20} />
          Llamar
        </button>
      </div>
    </Hoja>
  );
}

// ---------- Empezar: la casa a lápiz ----------

const SUGIERE: Partial<Record<IdCosa, [string, number]>> = {
  lavadora: ['Limpiarla por dentro', 2], tanque: ['Lavarlo', 6], nevera: ['Limpiarla', 3], canales: ['Limpiarlas', 6], gato: ['Sus vacunas', 12], colchon: ['Voltearlo', 6], ventilador: ['Limpiarlo', 2],
  calentador: ['Mantenimiento', 12], extintor: ['Recargarlo', 12], gas: ['La revisión', 60], estufa: ['Limpiar los quemadores', 3], filtro: ['Cambiar el filtro', 6], sofa: ['Lavarlo', 12], otros: ['Lo que tú escribas', 6],
};
const NOMBRES: Record<IdCosa, string> = {
  lavadora: 'Lavadora', tanque: 'Tanque', nevera: 'Nevera', canales: 'Canales', gato: 'Mascota', colchon: 'Colchón', ventilador: 'Ventilador', calentador: 'Calentador', extintor: 'Extintor', gas: 'Gas', estufa: 'Estufa', filtro: 'Filtro del agua', sofa: 'Sofá', otros: 'Otras cosas',
};

function Empezar({ noche, con, escogida, ir }: { noche: boolean; con: IdCosa[]; escogida?: IdCosa; ir: (v: Vista) => void }) {
  const [tengo, setTengo] = useState(con);
  const [cual, setCual] = useState(escogida);
  const [vez, setVez] = useState(1);
  const cosas = useMemo(() => [...tengo, ...(cual ? [cual] : [])].map((id) => ({ id, polvo: 0 })), [tengo, cual]);
  const s = cual && SUGIERE[cual];
  // En pantallas bajitas el botón quedaba escondido: al escoger algo, la pantalla sube hasta él.
  const boton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    boton.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [cual]);
  return (
    <>
      <main className="contenido c-casa">
        <div className="c-escena" data-noche={noche || undefined}>
          <PorDentro cosas={cosas} noche={noche} alTocar={(id) => !tengo.includes(id) && setCual(id)} />
          <Cabeza titulo="Agregar" atras={() => ir('casa')} />
        </div>
        <div className="c-panel c-escoger">
          {s ? (
            <>
              <h2>{NOMBRES[cual]}</h2>
              <p className="suave">{s[0]}, {cadaCuanto(s[1])}. Lo puedes cambiar.</p>
              <h3>¿Cuándo fue la última vez?</h3>
              <div className="c-pastillas">
                {['Este mes', 'Hace unos 3 meses', 'Hace más', 'No me acuerdo'].map((x, i) => (
                  <button type="button" key={x} aria-pressed={vez === i} onClick={() => setVez(i)}>
                    {x}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="boton"
                ref={boton}
                onClick={() => {
                  setTengo([...tengo, cual]);
                  setCual(undefined);
                }}
              >
                Agregar
              </button>
            </>
          ) : (
            <>
              <h2>¿Qué hay en tu casa?</h2>
              <p className="suave">Toca lo que tengas y se pinta. Lo demás se queda a lápiz.</p>
              <button type="button" className="boton" onClick={() => ir('casa')}>
                Listo
              </button>
            </>
          )}
        </div>
      </main>
    </>
  );
}

// ---------- Inicio ----------

function Inicio({ tareas, noche, ir, limpiar }: { tareas: Tarea[]; noche: boolean; ir: (v: Vista) => void; limpiar: (id: IdCosa) => void }) {
  const orden = tareas.toSorted((a, b) => faltan(a) - faltan(b));
  const ya = orden.filter((t) => faltan(t) <= 0);
  const casita = useRef<ControlCasita>(null);
  useEffect(() => {
    if (ya.length) {
      const t = setTimeout(() => casita.current?.brincar(), 700);
      return () => clearTimeout(t);
    }
  }, []);
  const aldia = tareas.filter((t) => polvoDe(t) < 0.5).length / tareas.length;
  return (
    <>
      <Cabeza titulo="Viernes, 25 de diciembre" />
      <main className="contenido pila">
        <section className="tarjeta tarjeta-modulo modulo-casa">
          <div className="tarjeta-frente">
            <div>
              <h2>
                <button type="button" className="tarjeta-abrir" onClick={() => ir('casa')}>
                  La casa
                  <Icono nombre="adelante" tamano={18} grosor={2.6} />
                </button>
              </h2>
              {ya.length ? (
                <>
                  <p className="suave">Ya es hora de</p>
                  <strong className="c-en-inicio">{ya[0].nombre.toLowerCase()}</strong>
                </>
              ) : (
                <>
                  <p className="suave">Está al día. {cuando(orden[0])} toca</p>
                  <strong className="c-en-inicio">{orden[0].nombre.toLowerCase()}</strong>
                </>
              )}
            </div>
            <div className="tarjeta-dibujo">
              <Casita parte={ya.length ? aldia : 1} polvo={ya.length ? 0.66 : 0} cara={ya.length ? 'estornudo' : 'feliz'} noche={noche} control={casita} />
            </div>
          </div>
          <div className="fila-botones">
            <button type="button" className="boton" onClick={() => limpiar(orden[0].id)}>
              {faltan(orden[0]) < 8 ? 'Ya lo hice' : 'Agregar'}
            </button>
            <button type="button" className="boton boton-suave" onClick={() => ir('casa')}>
              Abrir
            </button>
          </div>
        </section>
      </main>
      <nav className="barra-abajo">
        <i className="barra-raya" style={{ '--de': 3, '--cual': 0 } as CSSProperties} />
        {(['inicio', 'tienda', 'ajustes'] as NombreIcono[]).map((n, i) => (
          <button type="button" key={n} aria-current={i ? undefined : 'page'}>
            <Icono nombre={n} />
            <span>{['Inicio', 'Tienda', 'Ajustes'][i]}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

// ---------- Todo junto ----------

const pide = new URLSearchParams(location.hash.slice(1));
const oscuro = pide.get('tema') ? pide.get('tema') === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro';

function Boceto() {
  const [vista, setVista] = useState<Vista>((pide.get('vista') as Vista) ?? 'inicio');
  const [tareas, setTareas] = useState(() => (pide.has('aldia') ? TAREAS.map((t) => (faltan(t) <= 0 ? { ...t, ultima: sumarDias(HOY, -2) } : t)) : TAREAS));
  const [abierta, setAbierta] = useState<IdCosa | undefined>((pide.get('cosa') as IdCosa) ?? undefined);
  const [iman, setIman] = useState<Iman | undefined>(IMANES.find((i) => i.id === pide.get('iman')));
  const [entra, setEntra] = useState(!pide.has('quieta'));
  const ir = (v: Vista) => {
    setEntra(vista === 'inicio');
    setVista(v);
  };
  const tarea = tareas.find((t) => t.id === abierta);
  return (
    <div className={`app ${vista === 'inicio' ? '' : 'modulo-casa'}`}>
      <div className="pantalla" data-paso="arranca" key={vista}>
        {vista === 'inicio' && <Inicio tareas={tareas} noche={oscuro} ir={ir} limpiar={setAbierta} />}
        {vista === 'casa' && <VistaCasa tareas={tareas} noche={oscuro} entra={entra} alTocar={setAbierta} ir={ir} />}
        {vista === 'nevera' && (
          <>
            <Cabeza titulo="La nevera" atras={() => ir('casa')} />
            <main className="contenido c-nevera">
              <Nevera imanes={IMANES} papeles={PAPELES} alTocar={setIman} />
            </main>
            <Barra vista="nevera" ir={ir} />
          </>
        )}
        {vista === 'empezar' && <Empezar noche={oscuro} con={(pide.get('con')?.split(',') as IdCosa[]) ?? []} escogida={(pide.get('escoge') as IdCosa) ?? undefined} ir={ir} />}
      </div>
      {tarea && (
        <HojaLimpiar
          key={tarea.id}
          tarea={tarea}
          noche={oscuro}
          hecha={pide.has('hecha')}
          cerrar={() => setAbierta(undefined)}
          alGuardar={(n) => {
            setTareas(tareas.map((t) => (t.id === n.id ? n : t)));
            setAbierta(undefined);
          }}
        />
      )}
      {iman && <HojaIman iman={iman} cerrar={() => setIman(undefined)} />}
    </div>
  );
}
createRoot(document.getElementById('raiz')!).render(<Boceto />);
