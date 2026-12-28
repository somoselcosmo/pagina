import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { diasEntre, fechaDe, nombreDia, sumarDias } from '../../base/fechas';
import { useSeDuerme } from '../../base/dormir';
import Icono from '../../piezas/Icono';
import { climaDe, CLIMAS, escena, esDuro, lanaDe } from './climas';
import { useAnimo } from './contexto';
import { porDia, PREGUNTAS } from './delDiario';
import { EN_REPOSO } from './Hoy';
import Paisaje from './Paisaje';
import { hilera, Puntos } from './Tejido';
import { horaDe } from './textos';
import { LARGO, type Marca } from './tipos';
import { useLoEscrito } from './useLoEscrito';

const LETRAS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

interface Props {
  dia: string;
  alIr: (fecha: string) => void;
  alVerTodas: () => void;
}

/** La hoja de un día: el cielo que hubo, lo que se marcó y lo que se quiera contar. */
export default function Diario({ dia, alIr, alVerTodas }: Props) {
  const { datos, hoy, noche, volver } = useAnimo();
  const cielo = useRef<HTMLDivElement>(null);
  useSeDuerme(cielo);
  const dias = useMemo(() => porDia(datos.marcas), [datos.marcas]);
  const escritos = useMemo(() => new Set(datos.escritos.map((e) => e.id)), [datos.escritos]);
  const marcas = dias.get(dia) ?? [];
  // Los últimos siete días o, si el que se lee es de antes, los de alrededor.
  const hace = diasEntre(dia, hoy);
  const fin = hace >= 0 && hace < 7 ? hoy : sumarDias(dia, hace < 0 ? 0 : 3);
  return (
    <>
      <div ref={cielo} className="a-cielo ad-cielo" style={escena(marcas.at(-1) ?? EN_REPOSO, noche) as CSSProperties} data-noche={noche || undefined} data-quieta="">
        <div className="a-escena">
          <Paisaje />
        </div>
        <header className="cabeza">
          <button type="button" className="boton-icono" onClick={volver} aria-label="Volver a hoy">
            <Icono nombre="atras" />
          </button>
          <h1>Diario</h1>
          <button type="button" className="boton-icono" onClick={alVerTodas} aria-label="Buscar y ver todas las hojas">
            <Icono nombre="buscar" />
          </button>
        </header>
      </div>
      <nav className="ad-semana" aria-label="Siete días">
        {[-6, -5, -4, -3, -2, -1, 0].map((n) => {
          const f = sumarDias(fin, n);
          return (
            <button type="button" key={f} aria-current={f === dia ? 'date' : undefined} aria-label={`${nombreDia(f)}${escritos.has(f) ? ', con algo escrito' : ''}`} onClick={() => alIr(f)}>
              <i style={{ background: hilera({ marcas: dias.get(f) ?? [] }) }}>
                <Puntos ancho={9} alto={8} />
              </i>
              <span>
                {LETRAS[fechaDe(f).getDay()]} <b>{Number(f.slice(8))}</b>
              </span>
              <em data-si={escritos.has(f) || undefined} />
            </button>
          );
        })}
      </nav>
      <Hoja key={dia} dia={dia} marcas={marcas} estrena={!escritos.size} />
    </>
  );
}

function Hoja({ dia, marcas, estrena }: { dia: string; marcas: readonly Marca[]; estrena: boolean }) {
  const { datos, hoy, abrir } = useAnimo();
  const { texto, quedo, alEmpezar, alEscribir } = useLoEscrito(dia, datos.escritos.find((e) => e.id === dia)?.texto ?? '');
  const [pregunta, setPregunta] = useState(-1);
  const [empezo] = useState(estrena);
  const campo = useRef<HTMLTextAreaElement>(null);
  const ultima = marcas.at(-1);
  const preguntas = PREGUNTAS[ultima && esDuro(ultima) ? 'duro' : 'normal'];

  // El papel crece con lo escrito: no hay una cajita que se corra por dentro. Lo que se está leyendo no se mueve.
  useLayoutEffect(() => {
    const c = campo.current!;
    const contenido = c.closest('.contenido')!;
    const acomodar = () => {
      const estaba = contenido.scrollTop;
      c.style.height = '0';
      c.style.height = `${c.scrollHeight}px`;
      contenido.scrollTop = estaba;
      // Al escribir al final, el renglón se ve completo, y debajo cabe «Guardado».
      if (document.activeElement !== c || c.selectionEnd < c.value.length) return;
      const falta = c.getBoundingClientRect().bottom + 32 - contenido.getBoundingClientRect().bottom;
      if (falta > 0) contenido.scrollTop += falta;
    };
    acomodar();
    let ancho = c.clientWidth;
    const mide = new ResizeObserver(() => {
      if (ancho === c.clientWidth) return;
      ancho = c.clientWidth;
      acomodar();
    });
    mide.observe(c);
    return () => mide.disconnect();
  }, [texto]);

  return (
    <>
      <main className="contenido ad-hoja">
        <h2>{nombreDia(dia)}</h2>
        {empezo && <p className="suave ad-estrena">Una hoja por cada día. Lo que marques con la cometa también sale aquí. Se guarda sola, y ningún otro módulo la ve.</p>}
        {marcas.length > 0 && (
          <ul className="ad-marcas">
            {marcas.map((m) => {
              const { nombre } = CLIMAS[climaDe(m)];
              return (
                <li key={m.id} style={{ '--lana': lanaDe(m) } as CSSProperties}>
                  <button type="button" onClick={() => abrir({ que: 'marca', fecha: dia, id: m.id })}>
                    <b>{nombre}</b> {m.hora && <span>{horaDe(m.hora)}</span>}
                    {m.texto && <em>{m.texto}</em>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {pregunta >= 0 && (
          <p className="ad-pregunta" key={pregunta} aria-live="polite">
            {preguntas[pregunta % preguntas.length]}
          </p>
        )}
        <textarea
          ref={campo}
          aria-label="Lo que quieras contar"
          value={texto}
          maxLength={LARGO.hoja}
          placeholder={pregunta >= 0 ? 'Escribe aquí' : dia === hoy ? 'Cuenta lo que quieras de hoy' : '¿Qué recuerdas de este día?'}
          enterKeyHint="enter"
          onFocus={alEmpezar}
          onChange={(e) => alEscribir(e.target.value)}
        />
        <p className="suave ad-guardado" role="status">
          {texto.length >= LARGO.hoja ? 'La hoja se llenó.' : quedo && 'Guardado'}
        </p>
      </main>
      <div className="ad-pie">
        <button
          type="button"
          className="enlace"
          onClick={() => {
            setPregunta((n) => n + 1);
            const c = campo.current!;
            if (document.activeElement === c) return;
            c.focus();
            // Se sigue donde se iba, no al principio.
            c.setSelectionRange(texto.length, texto.length);
          }}
        >
          {pregunta < 0 ? 'Dame una pregunta' : 'Otra pregunta'}
        </button>
        {texto.trim() && (
          <button type="button" className="enlace" onClick={() => abrir({ que: 'frase', fecha: dia, texto })}>
            <Icono nombre="paraguas" tamano={18} />
            Guardar frase
          </button>
        )}
      </div>
    </>
  );
}
