/* El boceto de Ánimo, con datos inventados. No está conectado a la app. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/pantallas.css';
import '../../src/estilos/movimiento.css';
import Icono, { type NombreIcono } from '../../src/piezas/Icono';
import Segmento from '../../src/piezas/Segmento';
import './boceto.css';
import Cielo, { type ControlCielo } from './Cielo';
import { CLIMAS, climaDe, escena, lanaDe, type Clima, type Punto } from './cielo';
import Cometa from './Cometa';
import Mapa from './Mapa';
import Paisaje from './Paisaje';
import Paraguas from './Paraguas';
import { contar, Lanas, Lanzadera, Mes, Orilla, RuanaEntera, type Dia } from './Ruana';

// ---------- Datos inventados ----------

const HOY = '2026-12-25';
function inventar(): Dia[] {
  let s = 41;
  const azar = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const dias: Dia[] = [];
  let [a, v] = [0.62, 0.3];
  for (let t = Date.UTC(2026, 1, 20), i = 0; t <= Date.UTC(2026, 11, 24); t += 864e5, i++) {
    const semana = new Date(t).getUTCDay();
    a += (0.66 + 0.26 * Math.sin(i / 19) - a) * 0.26 + (azar() - 0.5) * 0.52;
    v += (0.46 + 0.34 * Math.sin(i / 13 + 2) - v) * 0.26 + (azar() - 0.5) * 0.52;
    const lejos = (n: number) => Math.min(1, Math.max(0, 0.5 + (n - 0.5) * 1.7));
    const de = (x: number, y: number): Punto => ({ viento: lejos(x), altura: lejos(y) });
    const uno = de(v + (semana === 1 ? 0.1 : 0), a - (semana === 1 ? 0.16 : 0) + (semana === 6 || !semana ? 0.08 : 0));
    const otro = de(v + (azar() - 0.5) * 0.7, a + (azar() - 0.3) * 0.6);
    const r = azar();
    dias.push({ fecha: new Date(t).toISOString().slice(0, 10), marcas: r < 0.05 ? [] : r < 0.68 ? [uno] : [uno, otro] });
  }
  // Los últimos, escogidos a mano: que se vean de todos.
  const { sol, despejado, neblina, nublado, ventarron, lluvia, tormenta } = CLIMAS;
  [[despejado], [sol], [neblina, despejado], [tormenta], [nublado, sol], [lluvia], [ventarron, despejado], [sol]].forEach((marcas, i) => (dias[dias.length - 8 + i].marcas = marcas));
  return dias;
}
const COSAS = [
  ['El tinto en el balcón antes de que se despertaran todos', '18 de octubre, un día despejado'],
  ['Bailar con mis primas hasta que nos dolieron los pies', '7 de diciembre, un día de sol con viento'],
  ['Caminar sin afán hasta el parque y volver con pan caliente', '2 de noviembre, un día despejado'],
] as const;
const QUE = ['Trabajo', 'Familia', 'Plata', 'Descanso', 'Salud', 'Amistades'];

// ---------- Íconos nuevos ----------

const DIBUJOS = {
  cometa: <path d="M12.6 2.8 19 9.6l-6.4 7.6-6.4-7.6zM12.6 2.8v14.4M6.2 9.6H19M12.6 17.2c0 2.6-3.6 1-3.6 4" />,
  ruana: <path d="M9.3 3.8 4.6 6.1 3.4 18.4h17.2L19.4 6.1l-4.7-2.3L12 8.6zM12 8.6v9.8M6 18.6v2M10 18.6v2M14 18.6v2M18 18.6v2" />,
  paraguas: <path d="M12 3v1.6M3.4 13a8.6 8.6 0 0 1 17.2 0c-1.4-1.5-3.6-1.5-5 0-1.4-1.5-5.8-1.5-7.2 0-1.4-1.5-3.6-1.5-5 0zM12 12v6.8a2.1 2.1 0 0 1-4.2 0" />,
};
const Dibujo = ({ cual, tamano, grosor }: { cual: keyof typeof DIBUJOS; tamano?: number; grosor?: number }) => (
  <Icono tamano={tamano} grosor={grosor}>
    {DIBUJOS[cual]}
  </Icono>
);

type Vista = 'inicio' | 'hoy' | 'ruana' | 'paraguas' | 'respirar' | 'mapa';

function Barra({ vista, ir }: { vista: Vista; ir: (v: Vista) => void }) {
  return (
    <nav className="barra-abajo">
      <i className="barra-raya" style={{ '--de': 3, '--cual': vista === 'ruana' ? 2 : 0 } as CSSProperties} />
      <button type="button" aria-current={vista === 'hoy' ? 'page' : undefined} onClick={() => ir('hoy')}>
        <Dibujo cual="cometa" />
        <span>Hoy</span>
      </button>
      <button type="button" className="barra-central" onClick={() => ir('paraguas')}>
        <i>
          <Dibujo cual="paraguas" tamano={27} grosor={2.3} />
        </i>
        <span>Paraguas</span>
      </button>
      <button type="button" aria-current={vista === 'ruana' ? 'page' : undefined} onClick={() => ir('ruana')}>
        <Dibujo cual="ruana" />
        <span>Ruana</span>
      </button>
    </nav>
  );
}
const Cabeza = ({ titulo, atras, children }: { titulo: string; atras: () => void; children?: ReactNode }) => (
  <header className="cabeza">
    <button type="button" className="boton-icono" onClick={atras} aria-label="Volver">
      <Icono nombre="atras" />
    </button>
    <h1>{titulo}</h1>
    {children}
  </header>
);

// ---------- Hoy ----------

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface EnHoy {
  dias: Dia[];
  noche: boolean;
  inicio: Punto;
  marcando: boolean;
  escogidas: string[];
  alGuardar: (p: Punto) => void;
  ir: (v: Vista) => void;
}
function Hoy({ dias, noche, inicio, marcando, escogidas, alGuardar, ir }: EnHoy) {
  const [punto, setPunto] = useState(inicio);
  const [clima, setClima] = useState<Clima>(climaDe(inicio));
  const [abierto, setAbierto] = useState(marcando);
  const [que, setQue] = useState(escogidas);
  const [teje, setTeje] = useState(false);
  const cielo = useRef<ControlCielo>(null);
  const lanzadera = useRef<HTMLDivElement>(null);
  const cola = useMemo(() => dias.slice(-7).reverse().map((d) => (d.marcas.length ? lanaDe(d.marcas[d.marcas.length - 1]) : '#efe4cf')), [dias]);
  const orilla = dias.slice(-8).reverse();

  const guardar = async () => {
    // El hilo de la cometa baja y la lanzadera teje la hilera de hoy.
    setTeje(true);
    alGuardar(punto);
    const [desde, dura] = [performance.now(), 850];
    await new Promise<void>((listo) => {
      const paso = (ahora: number) => {
        const x = Math.min(1, (ahora - desde) / dura);
        const s = x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
        cielo.current?.halar(0.16 + s * 0.74);
        lanzadera.current?.style.setProperty('--va', String(0.16 + s * 0.74));
        if (x < 1) requestAnimationFrame(paso);
        else listo();
      };
      requestAnimationFrame(paso);
    });
    setAbierto(false);
    await espera(250);
    cielo.current?.halar();
    lanzadera.current?.style.setProperty('--va', '0.16');
    setTeje(false);
    setQue([]);
  };

  const c = CLIMAS[clima];
  return (
    <>
      <Cielo
        inicio={inicio}
        noche={noche}
        cola={cola}
        control={cielo}
        alCambiar={(x) => {
          setClima(x);
          setAbierto(true);
        }}
        alSoltar={(p) => {
          setPunto(p);
          setAbierto(true);
        }}
      >
        <Cabeza titulo="Ánimo" atras={() => ir('inicio')} />
      </Cielo>
      <div className="a-panel">
        <div className="a-telar" ref={lanzadera} style={{ '--lana': lanaDe(punto) } as CSSProperties} data-teje={teje || undefined}>
          <Orilla dias={orilla} nueva={teje} />
          <Lanzadera />
        </div>
        <div className="a-dice" key={abierto ? clima : 'quieta'}>
          {abierto ? (
            <>
              <h2>{c.nombre}</h2>
              <p>{c.dice}</p>
            </>
          ) : (
            <>
              <h2>¿Cómo está tu cielo?</h2>
              <p className="suave">Mueve la cometa con el dedo.</p>
            </>
          )}
        </div>
        <div className="a-mas" data-abierto={abierto || undefined} inert={!abierto}>
          <div>
            <header>
              <h3>¿Qué lo trajo?</h3>
              <button type="button" className="enlace a-escribir">
                <Icono nombre="lapiz" tamano={17} />
                Escribir algo
              </button>
            </header>
            <div className="a-que">
              {QUE.map((q) => (
                <button type="button" key={q} aria-pressed={que.includes(q)} onClick={() => setQue((l) => (l.includes(q) ? l.filter((x) => x !== q) : [...l, q]))}>
                  {q}
                </button>
              ))}
            </div>
            <button type="button" className="boton" onClick={guardar} disabled={teje}>
              Guardar
            </button>
          </div>
        </div>
      </div>
      <Barra vista="hoy" ir={ir} />
    </>
  );
}

// ---------- Ruana ----------

function VistaRuana({ dias, ir, en }: { dias: Dia[]; ir: (v: Vista) => void; en: 'ano' | 'mes' }) {
  const [ver, setVer] = useState<'ano' | 'mes'>(en);
  const mes = dias.filter((d) => d.fecha.startsWith('2026-12'));
  const [dia, setDia] = useState(mes[mes.length - 2]?.fecha);
  const escogido = mes.find((d) => d.fecha === dia);
  const gana = CLIMAS[contar(dias)[0].c];
  return (
    <>
      <Cabeza titulo="Ruana" atras={() => ir('hoy')} />
      <main className="contenido a-en-ruana">
        <Segmento etiqueta="Qué ver" opciones={[{ valor: 'mes', texto: 'Mes' }, { valor: 'ano', texto: 'Año' }]} valor={ver} alCambiar={setVer} />
        {ver === 'ano' ? (
          <>
            <RuanaEntera dias={dias} />
            <p className="a-lleva">
              Llevas <b>{dias.length} días</b> tejidos. Lo que más hay es <b>{gana.nombre.toLowerCase()}</b>.
            </p>
            <Lanas dias={dias} />
            <button type="button" className="boton boton-suave">
              Guardar como imagen
            </button>
          </>
        ) : (
          <>
            <h2 className="a-cual-mes">Diciembre</h2>
            <Mes dias={mes} escogido={dia} alEscoger={setDia} />
            {escogido && (
              <p className="a-lleva">
                <b>El {Number(escogido.fecha.slice(8))}:</b> {escogido.marcas.length ? [...new Set(escogido.marcas.map((m) => CLIMAS[climaDe(m)].nombre.toLowerCase()))].join(' y después ') : 'sin marcar'}.
              </p>
            )}
          </>
        )}
      </main>
      <Barra vista="ruana" ir={ir} />
    </>
  );
}

// ---------- Paraguas y respirar ----------

function HojaParaguas({ noche, ir }: { noche: boolean; ir: (v: Vista) => void }) {
  const [n, setN] = useState(0);
  const [dice, cuando] = COSAS[n % COSAS.length];
  return (
    <div className="a-velo" onClick={() => ir('hoy')}>
      <section className="a-hoja" onClick={(e) => e.stopPropagation()}>
        <Paraguas noche={noche} vez={n} />
        <div className="a-hoja-texto">
          <h2>Algo que te hizo bien</h2>
          <blockquote key={n}>{dice}</blockquote>
          <p className="suave">{cuando}</p>
          <div className="fila-botones">
            <button type="button" className="boton boton-suave" onClick={() => setN(n + 1)}>
              Ver otra
            </button>
            <button type="button" className="boton" onClick={() => ir('respirar')}>
              Respirar
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

/** Un minuto: en cada soplo la tormenta se va calmando. */
function Respirar({ dias, noche, desde, ir }: { dias: Dia[]; noche: boolean; desde: number; ir: (v: Vista) => void }) {
  const cielo = useRef<ControlCielo>(null);
  const [van, setVan] = useState(desde);
  const cola = useMemo(() => dias.slice(-7).reverse().map((d) => lanaDe(d.marcas[0] ?? CLIMAS.nublado)), [dias]);
  useEffect(() => {
    const inicio = performance.now() - desde * 1000;
    const reloj = setInterval(() => {
      const t = Math.min(60, (performance.now() - inicio) / 1000);
      setVan(t);
      const calma = t / 60;
      cielo.current?.ir({ viento: 0.95 * (1 - calma), altura: 0.1 + 0.68 * calma + 0.13 * Math.sin(((t % 10) / 10) * Math.PI * 2 - Math.PI / 2) });
    }, 60);
    return () => clearInterval(reloj);
  }, [desde]);
  const inhala = van % 10 < 4.4;
  const fin = van >= 60;
  return (
    <Cielo inicio={{ viento: 0.95 * (1 - desde / 60), altura: 0.1 + (0.68 * desde) / 60 }} noche={noche} cola={cola} quieta ancla={0.03} control={cielo}>
      <Cabeza titulo="" atras={() => ir('hoy')} />
      <div className="a-respira">
        <h2 key={fin ? 'fin' : inhala ? 'i' : 's'}>{fin ? 'Ya escampó' : inhala ? 'Toma aire' : 'Sopla despacio'}</h2>
        <ol aria-label={`Van ${Math.floor(van / 10)} de 6`}>
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} style={{ '--va': Math.min(1, Math.max(0, van / 10 - i)) } as CSSProperties} />
          ))}
        </ol>
      </div>
    </Cielo>
  );
}

// ---------- Inicio ----------

/** Un pedacito de cielo, con la cometa quieta. La cortina lo tapa. */
export function Ventana({ punto, noche, cola, cerrada, alHalar }: { punto: Punto; noche: boolean; cola: string[]; cerrada: boolean; alHalar: () => void }) {
  return (
    <div className="a-ventana" data-cerrada={cerrada || undefined} style={escena(punto, noche) as CSSProperties} data-noche={noche || undefined}>
      <div className="a-vidrio">
        <Paisaje />
        <Cometa clima={climaDe(punto)} cola={cola} />
        <i className="a-cortina" />
        <i className="a-cortina" />
      </div>
      <i className="a-palo" />
      <button type="button" className="a-cordon" onClick={alHalar} aria-label={cerrada ? 'Abrir la cortina' : 'Cerrar la cortina'} />
    </div>
  );
}

function Inicio({ dias, punto, noche, cerrada: de, ir }: { dias: Dia[]; punto: Punto; noche: boolean; cerrada: boolean; ir: (v: Vista) => void }) {
  const [cerrada, setCerrada] = useState(de);
  const cola = dias.slice(-7).reverse().map((d) => lanaDe(d.marcas[0] ?? CLIMAS.nublado));
  const c = CLIMAS[climaDe(punto)];
  return (
    <>
      <header className="cabeza">
        <h1>Viernes, 25 de diciembre</h1>
      </header>
      <main className="contenido pila">
        <section className="tarjeta tarjeta-modulo modulo-animo">
          <div className="tarjeta-frente">
            <div>
              <h2>
                <button type="button" className="tarjeta-abrir" onClick={() => ir('hoy')}>
                  Ánimo
                  <Icono nombre="adelante" tamano={18} grosor={2.6} />
                </button>
              </h2>
              <p className="suave">{cerrada ? 'La cortina está cerrada.' : 'Hoy tu cielo está'}</p>
              {!cerrada && <strong className="a-en-inicio">{c.nombre}</strong>}
            </div>
            <Ventana punto={punto} noche={noche} cola={cola} cerrada={cerrada} alHalar={() => setCerrada(!cerrada)} />
          </div>
          <div className="fila-botones">
            <button type="button" className="boton" onClick={() => ir('hoy')}>
              Marcar
            </button>
            <button type="button" className="boton boton-suave" onClick={() => ir('ruana')}>
              Abrir
            </button>
          </div>
        </section>
        <section className="tarjeta a-otra">
          <h2>Finanzas</h2>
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
const aqui: Punto = { viento: Number(pide.get('x') ?? 0.36), altura: Number(pide.get('y') ?? 0.66) };

function Boceto() {
  const [vista, setVista] = useState<Vista>((pide.get('vista') as Vista) ?? 'hoy');
  const [dias, setDias] = useState(inventar);
  const [punto, setPunto] = useState(aqui);
  const guardar = (p: Punto) => {
    setPunto(p);
    setDias((l) => {
      const ultimo = l[l.length - 1];
      return ultimo.fecha === HOY ? [...l.slice(0, -1), { ...ultimo, marcas: [...ultimo.marcas, p] }] : [...l, { fecha: HOY, marcas: [p] }];
    });
  };
  const hoy = <Hoy dias={dias} noche={oscuro} inicio={punto} marcando={pide.has('marcando')} escogidas={pide.get('que')?.split(',') ?? []} alGuardar={guardar} ir={setVista} />;
  return (
    <div className={`app ${vista === 'inicio' ? '' : 'modulo-animo'}`}>
      <div className="pantalla" data-paso="arranca" key={vista === 'paraguas' ? 'hoy' : vista}>
        {vista === 'inicio' && <Inicio dias={dias} punto={punto} noche={oscuro} cerrada={pide.has('cerrada')} ir={setVista} />}
        {(vista === 'hoy' || vista === 'paraguas') && hoy}
        {vista === 'ruana' && <VistaRuana dias={dias} ir={setVista} en={pide.has('mes') ? 'mes' : 'ano'} />}
        {vista === 'mapa' && (
          <>
            <Cabeza titulo="Los siete climas" atras={() => setVista('hoy')} />
            <Mapa
              noche={oscuro}
              alEscoger={(p) => {
                setPunto(p);
                setVista('hoy');
              }}
            />
          </>
        )}
        {vista === 'respirar' && <Respirar dias={dias} noche={oscuro} desde={Number(pide.get('desde') ?? 0)} ir={setVista} />}
      </div>
      {vista === 'paraguas' && <HojaParaguas noche={oscuro} ir={setVista} />}
    </div>
  );
}
createRoot(document.getElementById('raiz')!).render(<Boceto />);
