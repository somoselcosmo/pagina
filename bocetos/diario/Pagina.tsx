import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { diasEntre, fechaDe, nombreDia, sumarDias } from '../../src/base/fechas';
import Icono from '../../src/piezas/Icono';
import { climaDe, CLIMAS, escena, esDuro, lanaDe } from '../../src/modulos/animo/climas';
import { useAnimo } from '../../src/modulos/animo/contexto';
import Paisaje from '../../src/modulos/animo/Paisaje';
import { hilera, Puntos } from '../../src/modulos/animo/Tejido';
import { horaDe } from '../../src/modulos/animo/textos';
import { PREGUNTAS } from './datos';

const LETRA = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
interface Props {
  fecha: string;
  setFecha: (f: string) => void;
  diario: Record<string, string>;
  escribir: (fecha: string, texto: string) => void;
  alBuscar: () => void;
  alGuardarFrase: () => void;
}

/** La hoja de un día: el cielo que hubo, lo que se marcó y lo que se quiera contar. */
export default function Pagina({ fecha, setFecha, diario, escribir, alBuscar, alGuardarFrase }: Props) {
  const { datos, hoy, noche, abrir, volver } = useAnimo();
  const [preguntas, setPreguntas] = useState<Record<string, number>>({});
  const [escribio, setEscribio] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);
  const de = (f: string) => datos.marcas.filter((m) => m.fecha === f);
  const marcas = de(fecha);
  const ultima = marcas.at(-1);
  const texto = diario[fecha] ?? '';
  const lista = PREGUNTAS[ultima && esDuro(ultima) ? 'duro' : 'normal'];
  const cual = preguntas[fecha];
  const estrena = !Object.values(diario).some(Boolean);
  // Los últimos siete días o, si el que se lee es más viejo, los de alrededor.
  const fin = diasEntre(fecha, hoy) < 7 ? hoy : sumarDias(fecha, 3);
  const semana = [-6, -5, -4, -3, -2, -1, 0].map((n) => sumarDias(fin, n));

  // La hoja crece con lo escrito: no hay una cajita que se corra por dentro.
  useLayoutEffect(() => {
    const c = campo.current!;
    c.style.height = '0';
    c.style.height = `${c.scrollHeight}px`;
  }, [texto, fecha]);

  return (
    <>
      <div className="a-cielo d-cielo" style={escena(ultima ?? { viento: 0.36, altura: 0.66 }, noche) as CSSProperties} data-noche={noche || undefined} data-quieta="">
        <div className="a-escena"><Paisaje /></div>
        <header className="cabeza">
          <button type="button" className="boton-icono" aria-label="Volver a la cometa" onClick={volver}><Icono nombre="atras" /></button>
          <h1>Diario</h1>
          <button type="button" className="boton-icono" aria-label="Buscar y ver los otros meses" onClick={alBuscar}><Icono nombre="buscar" /></button>
        </header>
      </div>
      <nav className="d-semana" aria-label="Siete días">
        {semana.map((f) => (
          <button type="button" key={f} aria-current={f === fecha ? 'date' : undefined} aria-label={`${nombreDia(f)}${diario[f] ? ', con algo escrito' : ''}`} onClick={() => { setFecha(f); setEscribio(false); }}>
            <i style={{ background: hilera({ marcas: de(f) }) }}><Puntos ancho={9} alto={8} /></i>
            <span>{LETRA[fechaDe(f).getDay()]} <b>{Number(f.slice(8))}</b></span>
            <em data-si={diario[f] ? '' : undefined} />
          </button>
        ))}
      </nav>
      <main className="contenido d-hoja" key={fecha}>
        <h2>{nombreDia(fecha)}</h2>
        {estrena && <p className="suave d-estrena">Una hoja por cada día. Lo que marques con la cometa también sale aquí. Se guarda solo, y ningún otro módulo lo ve.</p>}
        {marcas.length > 0 && (
          <ul className="d-marcas">
            {marcas.map((m) => (
              <li key={m.id} style={{ '--lana': lanaDe(m) } as CSSProperties}>
                <button type="button" aria-label={`Corregir ${CLIMAS[climaDe(m)].nombre}`} onClick={() => abrir({ que: 'marca', fecha, id: m.id })}>
                  <b>{CLIMAS[climaDe(m)].nombre}</b> {m.hora && <span>{horaDe(m.hora)}</span>}
                  {m.texto && <em>{m.texto}</em>}
                </button>
              </li>
            ))}
          </ul>
        )}
        {cual !== undefined && <p className="d-pregunta">{lista[cual % lista.length]}</p>}
        <textarea ref={campo} aria-label="Lo que quieras contar" value={texto} placeholder={cual !== undefined ? 'Escribe aquí' : fecha === hoy ? 'Cuenta lo que quieras de hoy' : '¿Qué recuerdas de este día?'}
          onChange={(e) => { escribir(fecha, e.target.value); setEscribio(true); }} />
        <p className="suave d-guardado" role="status">{escribio && 'Guardado'}</p>
      </main>
      <div className="d-pie">
        <button type="button" className="enlace" onClick={() => { setPreguntas((p) => ({ ...p, [fecha]: ((cual ?? -1) + 1) % lista.length })); campo.current?.focus(); }}>
          {cual === undefined ? 'Dame una pregunta' : 'Otra pregunta'}
        </button>
        {texto.trim() && <button type="button" className="enlace" onClick={alGuardarFrase}><Icono nombre="paraguas" tamano={18} />Guardar frase</button>}
      </div>
    </>
  );
}
