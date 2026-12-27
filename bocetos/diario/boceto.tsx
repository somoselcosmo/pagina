/* Boceto: el diario dentro de Ánimo. Una sola pantalla, con datos inventados y sin conectar a la app. */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/modulos/animo/porFuera.css';
import '../../src/modulos/animo/estilos/cielo.css';
import '../../src/modulos/animo/estilos/ruana.css';
import '../../src/modulos/animo/estilos/hojas.css';
import '../../src/estilos/movimiento.css';
import './boceto.css';
import { fechaDe, nombreDia, sumarDias } from '../../src/base/fechas';
import BarraAbajo from '../../src/piezas/BarraAbajo';
import Icono from '../../src/piezas/Icono';
import { climaDe, CLIMAS, escena, esDuro, lanaDe } from '../../src/modulos/animo/climas';
import Paisaje from '../../src/modulos/animo/Paisaje';
import { hilera, Puntos } from '../../src/modulos/animo/Tejido';
import { horaDe } from '../../src/modulos/animo/textos';
import { DIARIO, HOY, MARCAS, PREGUNTAS } from './datos';

const pide = new URLSearchParams(location.hash.slice(1));
const noche = pide.get('tema') === 'oscuro' || (!pide.has('tema') && matchMedia('(prefers-color-scheme: dark)').matches);
document.documentElement.dataset.tema = noche ? 'oscuro' : 'claro';

const SECCIONES = [
  { id: 'hoy', texto: 'Hoy', icono: 'cometa' },
  { id: 'diario', texto: 'Diario', icono: 'lapiz' },
  { id: 'ruana', texto: 'Ruana', icono: 'ruana' },
  { id: 'paraguas', texto: 'Paraguas', icono: 'paraguas' },
] as const;
const LETRA = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const SEMANA = [-6, -5, -4, -3, -2, -1, 0].map((n) => sumarDias(HOY, n));
const de = (fecha: string) => MARCAS.filter((m) => m.fecha === fecha);

function Diario() {
  const [fecha, setFecha] = useState(pide.get('dia') ?? HOY);
  const [diario, setDiario] = useState<Record<string, string>>(DIARIO);
  const [pregunta, setPregunta] = useState<Record<string, number>>({});
  const [aviso, setAviso] = useState('');
  const campo = useRef<HTMLTextAreaElement>(null);
  const marcas = de(fecha);
  const texto = diario[fecha] ?? '';
  const ultima = marcas.at(-1);
  const punto = ultima ?? { viento: 0.36, altura: 0.66 };
  const lista = PREGUNTAS[ultima && esDuro(ultima) ? 'duro' : 'normal'];
  const cual = pregunta[fecha];

  // La hoja crece con lo escrito: no hay una cajita que se corra por dentro.
  useLayoutEffect(() => {
    const c = campo.current!;
    c.style.height = '0';
    c.style.height = `${c.scrollHeight}px`;
  }, [texto, fecha]);

  const otra = () => {
    setPregunta((p) => ({ ...p, [fecha]: ((cual ?? -1) + 1) % lista.length }));
    campo.current?.focus();
  };
  return (
    <div className="modulo-animo d-app">
      <div className="a-cielo d-cielo" style={escena(punto, noche) as CSSProperties} data-noche={noche || undefined} data-quieta="">
        <div className="a-escena"><Paisaje /></div>
        <header className="cabeza">
          <button type="button" className="boton-icono" aria-label="Volver a hoy" onClick={() => setAviso('En la app, aquí se vuelve a la cometa')}><Icono nombre="atras" /></button>
          <h1>Diario</h1>
          <button type="button" className="boton-icono" aria-label="Buscar en el diario" onClick={() => setAviso('Buscar y ver los otros meses va en la pantalla que sigue')}><Icono nombre="buscar" /></button>
        </header>
      </div>
      <nav className="d-semana" aria-label="Los últimos siete días">
        {SEMANA.map((f) => (
          <button type="button" key={f} aria-current={f === fecha ? 'date' : undefined} aria-label={`${nombreDia(f)}${diario[f] ? ', con algo escrito' : ''}`} onClick={() => setFecha(f)}>
            <i style={{ background: hilera({ marcas: de(f) }) }}><Puntos ancho={9} alto={8} /></i>
            <span>{LETRA[fechaDe(f).getDay()]} <b>{Number(f.slice(8))}</b></span>
            <em data-si={diario[f] ? '' : undefined} />
          </button>
        ))}
      </nav>
      <main className="contenido d-hoja" key={fecha}>
        <h2>{nombreDia(fecha)}</h2>
        {marcas.length > 0 && (
          <ul className="d-marcas">
            {marcas.map((m) => (
              <li key={m.id} style={{ '--lana': lanaDe(m) } as CSSProperties}>
                <p><b>{CLIMAS[climaDe(m)].nombre}</b> <span>{horaDe(m.hora)}</span></p>
                {m.texto && <p>{m.texto}</p>}
              </li>
            ))}
          </ul>
        )}
        {cual !== undefined && <p className="d-pregunta">{lista[cual]}</p>}
        <textarea ref={campo} aria-label="Lo que quieras contar" value={texto} placeholder={cual !== undefined ? 'Escribe aquí' : fecha === HOY ? 'Cuenta lo que quieras de hoy' : '¿Qué recuerdas de este día?'}
          onChange={(e) => { setDiario((d) => ({ ...d, [fecha]: e.target.value })); setAviso(''); }} />
      </main>
      <div className="d-pie">
        <button type="button" className="enlace" onClick={otra}>{cual === undefined ? 'Dame una pregunta' : 'Otra pregunta'}</button>
        <span role="status">{aviso || (texto ? 'Se guarda solo' : '')}</span>
      </div>
      <BarraAbajo etiqueta="Secciones de Ánimo" botones={SECCIONES} actual="diario" alIr={(id) => id !== 'diario' && setAviso('Esa parte de Ánimo queda como está')} />
    </div>
  );
}
createRoot(document.getElementById('raiz')!).render(<Diario />);
