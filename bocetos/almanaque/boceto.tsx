/* El boceto de El almanaque, con datos inventados. No está conectado a la app. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/listas.css';
import '../../src/estilos/pantallas.css';
import '../../src/estilos/movimiento.css';
import { mayuscula } from '../../src/base/fechas';
import Icono, { type NombreIcono } from '../../src/piezas/Icono';
import Anotar from './Anotar';
import Carton from './Carton';
import { DIAS, MESES, diaSemana, enRojo, festivo, mas } from './dias';
import { Almanaquito, Sello } from './dibujos';
import { Frente, Renglon, Respaldo, enOrden, laHora, type Cosa, type Linea } from './HojaDia';
import Mes from './Mes';
import Taco, { type ControlTaco } from './Taco';
import Tendedero from './Tendedero';
import './boceto.css';

// ---------- Datos inventados ----------

const HOY = '2026-12-25';
const COSAS: Cosa[] = [
  { id: 'a', fecha: HOY, hora: '12:00', que: 'Almuerzo con mi mamá', de: 'yo' },
  { id: 'b', fecha: HOY, que: 'Llamar a la tía Nubia', de: 'yo', hecha: true },
  { id: 'c', fecha: HOY, que: 'Suscripción de cine', de: 'finanzas', cuanto: 44900 },
  { id: 'd', fecha: HOY, que: 'Lavar el tanque', de: 'casa' },
  { id: 'e', fecha: '2026-12-26', que: 'Devolver la escalera', de: 'yo' },
  { id: 'f', fecha: '2026-12-26', que: 'Limpiar la nevera', de: 'casa' },
  { id: 'g', fecha: '2026-12-27', hora: '08:00', que: 'Ciclovía con Laura', de: 'yo' },
  { id: 'h', fecha: '2026-12-28', que: 'Internet', de: 'finanzas', cuanto: 89900 },
  { id: 'i', fecha: '2026-12-30', que: 'Arriendo', de: 'finanzas', cuanto: 1100000 },
  { id: 'k', fecha: '2026-12-31', hora: '19:00', que: 'Fin de año donde la tía', de: 'yo' },
  { id: 'l', fecha: '2026-12-31', que: 'Comprar las uvas', de: 'yo' },
  { id: 'm', fecha: '2026-12-31', que: 'Luz', de: 'finanzas', cuanto: 84000 },
  { id: 'n', fecha: '2026-12-31', que: 'Hacer mercado', de: 'mercado', dato: '12 cosas' },
  { id: 'o', fecha: '2027-01-05', que: 'Agua', de: 'finanzas', cuanto: 62000 },
  { id: 'p', fecha: '2027-01-10', que: 'Limpiar las canales', de: 'casa' },
  { id: 'q', fecha: '2027-01-16', que: 'Cumpleaños de Laura', de: 'yo', repite: 'ano' },
];
const ODONTOLOGO: Cosa = { id: 'j', fecha: '2026-12-31', hora: '15:00', que: 'Odontólogo', de: 'yo' };
const DICHOS: Record<string, ReactNode> = {
  '2026-12-25': 'Los viernes suele hacerte sol',
  '2026-12-26': 'En el paraguas guardaste «el atardecer en el mirador»',
  '2026-12-28': 'Los lunes se te suelen nublar. Déjalo liviano',
  '2026-12-31': 'Mañana empieza otro taco: 365 hojas nuevas',
};
const FUE: Record<string, Linea[]> = {
  '2026-12-25': [
    { de: 'animo', dice: 'Hizo sol con viento' },
    { de: 'finanzas', dice: 'Gastaste $ 32.000' },
    { de: 'habitos', dice: 'Cumpliste 3 de 5 hábitos' },
    { de: 'alimentacion', dice: 'Tomaste 7 vasos de agua' },
    { de: 'yo', dice: 'Almuerzo con mi mamá' },
  ],
  '2026-12-24': [
    { de: 'animo', dice: 'Hizo sol todo el día' },
    { de: 'finanzas', dice: 'Gastaste $ 96.000 en 3 cosas' },
    { de: 'habitos', dice: 'Cumpliste 4 de 5 hábitos' },
    { de: 'casa', dice: 'Limpiaste la lavadora por dentro' },
    { de: 'yo', dice: 'Envolver los regalos' },
    { de: 'animo', dice: 'Guardaste en el paraguas «la novena en la cuadra»' },
  ],
};
const fue = (f: string) => FUE[f] ?? [{ de: 'habitos', dice: 'Cumpliste 4 de 5 hábitos' }, { de: 'finanzas', dice: 'No gastaste nada' }] satisfies Linea[];

// ---------- Piezas ----------

const DIBUJOS = {
  hoja: <path d="M5 5.500h14V15l-4.500 5H5zM19 15h-4.500v5M5 9h14M9 3v4M15 3v4" />,
  semana: <path d="M2 5c6 3.500 14 3.500 20 0M4.500 6.300v8.700h6V7.500M13.500 7.500V19h6V6.300M16.500 11.500v3.500" />,
};
type Vista = 'inicio' | 'hoja' | 'semana' | 'mes';
function Barra({ vista, ir, anotar }: { vista: Vista; ir: (v: Vista) => void; anotar: () => void }) {
  return (
    <nav className="barra-abajo">
      <i className="barra-raya" style={{ '--de': 3, '--cual': vista === 'semana' ? 2 : 0 } as CSSProperties} />
      <button type="button" aria-current={vista !== 'semana' ? 'page' : undefined} onClick={() => ir('hoja')}>
        <Icono>{DIBUJOS.hoja}</Icono>
        <span>Hoja</span>
      </button>
      <button type="button" className="barra-central" onClick={anotar}>
        <i><Icono nombre="lapiz" tamano={26} grosor={2.500} /></i>
        <span>Anotar</span>
      </button>
      <button type="button" aria-current={vista === 'semana' ? 'page' : undefined} onClick={() => ir('semana')}>
        <Icono>{DIBUJOS.semana}</Icono>
        <span>Semana</span>
      </button>
    </nav>
  );
}
const Cabeza = ({ titulo, atras }: { titulo: string; atras?: () => void }) => (
  <header className="cabeza">
    {atras && <button type="button" className="boton-icono" onClick={atras} aria-label="Volver"><Icono nombre="atras" /></button>}
    <h1>{titulo}</h1>
  </header>
);

// ---------- Todo junto ----------

const pide = new URLSearchParams(location.hash.slice(1));
const oscuro = pide.get('tema') ? pide.get('tema') === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro';
const quieta = pide.has('quieta');

function Boceto() {
  const [vista, setVista] = useState<Vista>((pide.get('vista') as Vista) ?? 'inicio');
  const [cosas, setCosas] = useState<Cosa[]>(() => (pide.has('con') ? [...COSAS, ODONTOLOGO] : COSAS));
  /** La primera hoja que sigue pegada: antes de ella, ya se arrancaron. */
  const [pegada, setPegada] = useState(HOY);
  const [dia, setDia] = useState(pide.get('dia') ?? HOY);
  const [mes, setMes] = useState((pide.get('dia') ?? HOY).slice(0, 7));
  const [anota, setAnota] = useState<string | undefined>(pide.get('anota') ?? undefined);
  const [enMano, setEnMano] = useState<string | undefined>(undefined);
  const [aviso, setAviso] = useState<{ dice: string; deshacer: () => void } | undefined>(undefined);
  const taco = useRef<ControlTaco>(null);

  useEffect(() => {
    const posa = pide.get('posa');
    if (posa) taco.current?.posar(posa as 'rasga');
  }, []);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(undefined), 6000);
    return () => clearTimeout(t);
  }, [aviso]);

  const ir = (v: Vista) => {
    if (v === 'hoja') setDia(pegada > HOY ? pegada : HOY);
    if (v === 'mes') setMes(dia.slice(0, 7));
    setEnMano(undefined);
    setVista(v);
  };
  const irA = (f: string) => { setDia(f); setVista('hoja'); };
  const tachar = (id: string) => setCosas((l) => l.map((c) => (c.id === id ? { ...c, hecha: !c.hecha } : c)));
  const arrancar = () => {
    const antes = { cosas, pegada, dia }, sigue = mas(dia, 1), pasan = cosas.filter((c) => c.fecha === dia && !c.hecha && !c.hora).length;
    // Lo que tenía hora ya pasó. Lo demás, si no se tachó, pasa a la hoja nueva.
    setCosas(cosas.map((c) => (c.fecha === dia && !c.hecha && !c.hora ? { ...c, fecha: sigue, viene: true } : c)));
    setPegada(sigue);
    setDia(sigue);
    if (!pide.has('posa')) setAviso({ dice: pasan ? `Pasa${pasan > 1 ? 'n' : ''} ${pasan === 1 ? 'una cosa' : `${pasan} cosas`} al ${DIAS[diaSemana(sigue)]}` : 'Hoja arrancada', deshacer: () => { setCosas(antes.cosas); setPegada(antes.pegada); setDia(antes.dia); setAviso(undefined); } });
  };

  const semana = Array.from({ length: 7 }, (_, i) => mas(HOY, i)).map((fecha) => ({ fecha, cosas: cosas.filter((c) => c.fecha === fecha) }));
  const pesada = semana.toSorted((a, b) => b.cosas.length - a.cosas.length)[0];
  const deHoy = enOrden(cosas.filter((c) => c.fecha === HOY && !c.hecha));
  const llevo = cosas.find((c) => c.id === enMano);
  const nombre = (f: string) => (f === HOY ? 'Hoy' : f === mas(HOY, 1) ? 'Mañana' : `${mayuscula(DIAS[diaSemana(f)])} ${+f.slice(8)}`);

  const pinta = (f: string) => {
    if (f < pegada) return <Respaldo fecha={f} lineas={fue(f)} />;
    const sigue = enOrden(cosas).filter((c) => c.de === 'yo' && c.fecha > f).map((c) => c.fecha).sort()[0];
    return (
      <>
        <Frente fecha={f} hoy={HOY} cosas={cosas.filter((c) => c.fecha === f)} dicho={DICHOS[f]} sigue={sigue} arrancable={f === pegada && f <= HOY} alTachar={tachar} alEscribir={() => setAnota('')} alArrancar={() => taco.current?.arrancar()} alIr={irA} />
        <Respaldo fecha={f} lineas={fue(f)} />
      </>
    );
  };
  const arriba = (
    <>
      <div className="a-carton" data-mes={vista === 'mes' ? +mes.slice(5) : +dia.slice(5, 7)}>
        <Carton mes={vista === 'mes' ? +mes.slice(5) : +dia.slice(5, 7)} />
        <Cabeza titulo="El almanaque" atras={() => ir('inicio')} />
      </div>
      <div className="a-tira">
        {vista === 'mes' ? <button type="button" className="boton-icono" aria-label="Mes anterior" onClick={() => setMes(mas(`${mes}-01`, -1).slice(0, 7))}><Icono nombre="atras" tamano={20} /></button> : <i className="a-grapa" />}
        <button type="button" className="a-mes" aria-expanded={vista === 'mes'} onClick={() => ir(vista === 'mes' ? 'hoja' : 'mes')}>
          {mayuscula(MESES[+(vista === 'mes' ? mes : dia).slice(5, 7) - 1])} {(vista === 'mes' ? mes : dia).slice(0, 4)}
          <Icono nombre="abrir" tamano={18} grosor={2.800} />
        </button>
        {vista === 'mes' ? <button type="button" className="boton-icono" aria-label="Mes siguiente" onClick={() => setMes(mas(`${mes}-28`, 5).slice(0, 7))}><Icono nombre="adelante" tamano={20} /></button> : dia !== HOY ? <button type="button" className="a-a-hoy" onClick={() => setDia(HOY)}>Hoy</button> : <i className="a-grapa" />}
      </div>
    </>
  );

  return (
    <div className={`app ${vista === 'inicio' ? '' : 'modulo-almanaque'}`}>
      <div className="pantalla" data-paso="arranca" key={vista === 'mes' ? 'hoja' : vista}>
        {vista === 'inicio' && (
          <>
            <Cabeza titulo="Viernes, 25 de diciembre" />
            <main className="contenido pila">
              <section className="tarjeta tarjeta-modulo modulo-almanaque">
                <div className="tarjeta-frente">
                  <div>
                    <h2><button type="button" className="tarjeta-abrir" onClick={() => ir('hoja')}>El almanaque<Icono nombre="adelante" tamano={18} grosor={2.600} /></button></h2>
                    <p className="suave">{deHoy[0]?.hora ? `Hoy a las ${laHora(deHoy[0].hora)}` : 'Hoy'}</p>
                    <strong className="a-en-inicio">{deHoy[0]?.que ?? 'Día libre'}</strong>
                  </div>
                  <div className="tarjeta-dibujo"><Almanaquito dia={25} rojo cara={pide.has('pesado') ? 'pesado' : 'feliz'} /></div>
                </div>
                {deHoy.length > 1 && <ul className="a-mas">{deHoy.slice(1).map((c) => <li key={c.id}>{c.de !== 'yo' && <Sello de={c.de} />}{c.que}</li>)}</ul>}
                <div className="fila-botones">
                  <button type="button" className="boton" onClick={() => setAnota('')}>Anotar</button>
                  <button type="button" className="boton boton-suave" onClick={() => ir('hoja')}>Abrir</button>
                </div>
              </section>
            </main>
            <nav className="barra-abajo">
              <i className="barra-raya" style={{ '--de': 3, '--cual': 0 } as CSSProperties} />
              {(['inicio', 'tienda', 'ajustes'] as NombreIcono[]).map((n, i) => <button type="button" key={n} aria-current={i ? undefined : 'page'}><Icono nombre={n} /><span>{['Inicio', 'Tienda', 'Ajustes'][i]}</span></button>)}
            </nav>
          </>
        )}
        {(vista === 'hoja' || vista === 'mes') && (
          <>
            <main className="contenido a-almanaque">
              {arriba}
              {vista === 'hoja' ? (
                <Taco control={taco} dia={dia} arrancable={dia === pegada && dia <= HOY} pinta={pinta} alPasar={setDia} alArrancar={arrancar} />
              ) : (
                <>
                  <Mes mes={mes} hoy={HOY} cosas={cosas} alIr={irA} />
                  <h3 className="a-titulo">Lo que viene</h3>
                  <ul className="a-lista">
                    {cosas.filter((c) => c.fecha > mas(HOY, 1) && c.de === 'yo').sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 5).map((c) => (
                      <li key={c.id}>
                        <button type="button" onClick={() => irA(c.fecha)}>
                          <span className="a-fechita" data-rojo={enRojo(c.fecha) || undefined}><b>{+c.fecha.slice(8)}</b>{MESES[+c.fecha.slice(5, 7) - 1].slice(0, 3)}</span>
                          <span><b>{c.que}</b><small>{mayuscula(DIAS[diaSemana(c.fecha)])}{c.hora ? `, ${laHora(c.hora)}` : ''}{c.repite === 'ano' ? ', cada año' : ''}{festivo(c.fecha) ? `. ${festivo(c.fecha)}` : ''}</small></span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </main>
            <Barra vista={vista} ir={ir} anotar={() => setAnota('')} />
          </>
        )}
        {vista === 'semana' && (
          <>
            <main className="contenido a-semana">
              <div className="a-patio" data-noche={oscuro || undefined}>
                <Cabeza titulo="La semana" atras={() => ir('hoja')} />
                <Tendedero dias={semana} hoy={HOY} noche={oscuro} quieta={quieta} esperan={!!llevo} alTocar={(f) => { if (llevo) { setCosas(cosas.map((c) => (c.id === llevo.id ? { ...c, fecha: f } : c))); setEnMano(undefined); } else irA(f); }} />
              </div>
              <div className="a-panel">
                {llevo ? (
                  <div className="a-llevo">
                    <p>Toca la hoja a la que pasa <b>{llevo.que}</b></p>
                    <button type="button" className="boton boton-suave boton-corto" onClick={() => setEnMano(undefined)}>Dejarla ahí</button>
                  </div>
                ) : pesada.cosas.length > 3 && (
                  <div className="a-pesado">
                    <h2>El {DIAS[diaSemana(pesada.fecha)]} viene pesado</h2>
                    <p>Tiene {pesada.cosas.length} cosas. Si quieres, pasa alguna a otro día.</p>
                  </div>
                )}
                {[...semana.filter((d) => d === pesada && d.cosas.length > 3), ...semana.filter((d) => d !== pesada || d.cosas.length <= 3)].filter((d) => d.cosas.length).map((d) => (
                  <section key={d.fecha}>
                    <h3>{nombre(d.fecha)}</h3>
                    <ul>
                      {enOrden(d.cosas).map((c) => (
                        <li key={c.id} className="a-fila" data-en-mano={c.id === enMano || undefined}>
                          <ul><Renglon cosa={c} alTachar={tachar} /></ul>
                          {c.de === 'yo' && !c.hecha && <button type="button" className="a-pasar" onClick={() => setEnMano(c.id === enMano ? undefined : c.id)}>Pasar</button>}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </main>
            <Barra vista="semana" ir={ir} anotar={() => setAnota('')} />
          </>
        )}
      </div>
      {anota !== undefined && (
        <Anotar hoy={HOY} dia={vista === 'hoja' ? dia : HOY} cosas={cosas} empieza={anota} cerrar={() => setAnota(undefined)} alGuardar={(c) => {
          setCosas([...cosas, { ...c, id: `n${cosas.length}` }]);
          setAnota(undefined);
          if (vista === 'hoja') setDia(c.fecha);
        }} />
      )}
      {aviso && <div className="a-aviso modulo-almanaque" role="status"><span>{aviso.dice}</span><button type="button" onClick={aviso.deshacer}>Deshacer</button></div>}
    </div>
  );
}
createRoot(document.getElementById('raiz')!).render(<Boceto />);
