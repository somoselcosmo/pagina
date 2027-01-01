/* Info: artículos cortos, enlazados entre ellos, con sus fuentes y con lo de uno al lado. */
import { Fragment, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { diasEntre, sumarDias } from '../../../base/fechas';
import { hm, sinTildes } from '../../../base/formato';
import { sinMovimiento } from '../../../base/movimiento';
import Icono from '../../../piezas/Icono';
import { useSalud } from '../contexto';
import { cifra, minutos, semanas } from '../cuentas';
import { dura, promedio } from '../sueno/cuentas';
import { ARTICULOS, elArticulo, TEMAS, type Articulo } from './articulos';

/** Lo que dicen los datos de la persona sobre un artículo. */
interface LoTuyo {
  cuanto: string;
  que: string;
  /** Para la portada */
  invita: string;
  /** Vale la pena que lo lea: no llega a lo que se recomienda */
  importa: boolean;
}
function useLoTuyo(): Record<string, LoTuyo | undefined> {
  const { datos, hoy } = useSalud();
  return useMemo(() => {
    const noches = datos.noches.filter((n) => n.fecha > sumarDias(hoy, -14) && n.fecha <= hoy);
    const duerme = Math.round(promedio(noches.map(dura)));
    const min = minutos(semanas(datos.movs, hoy).at(-1)!.dias);
    const pulso = datos.tomas.findLast((t) => t.pulso)?.pulso;
    return {
      'cuanto-dormir': noches.length ? { cuanto: hm(duerme), que: 'duermes por noche, en las últimas dos semanas', invita: `Tú duermes ${hm(duerme)} por noche. Mira cuánto se recomienda según la edad.`, importa: duerme < 420 } : undefined,
      'cuanto-ejercicio': datos.movs.length ? { cuanto: `${cifra(min)}\u00a0min`, que: 'llevas esta semana', invita: `Llevas ${cifra(min)} minutos esta semana. Mira cuánto se recomienda.`, importa: min < 150 } : undefined,
      pulso: pulso ? { cuanto: cifra(pulso), que: 'latidos por minuto, la última vez que te lo tomaste', invita: `El tuyo, la última vez, fue de ${cifra(pulso)}. Mira qué quiere decir.`, importa: pulso < 60 || pulso > 100 } : undefined,
    };
  }, [datos, hoy]);
}
/** El de la portada: uno distinto cada día, primero entre los que más le sirven. */
function paraHoy(tuyo: Record<string, LoTuyo | undefined>, hoy: string): Articulo {
  const importan = ARTICULOS.filter((a) => tuyo[a.id]?.importa);
  const suyos = importan.length ? importan : ARTICULOS;
  return suyos[diasEntre('2027-01-01', hoy) % suyos.length] ?? ARTICULOS[0];
}
/** Todo lo que dice, para buscarlo. */
const loQueDice = (a: Articulo) => sinTildes([a.titulo, a.corto, a.tema, a.empieza, ...a.enCorto.flat(), ...a.partes.flatMap((p) => [p.titulo, ...p.textos])].join(' ').replace(/\[\[.+?\|(.+?)\]\]/g, '$1'));

const Renglon = ({ a, alAbrir }: { a: Articulo; alAbrir: (id: string) => void }) => (
  <li>
    <button type="button" onClick={() => alAbrir(a.id)}>
      <strong>{a.titulo}</strong>
      <span>{a.corto}</span>
    </button>
  </li>
);

export default function Info({ articulo, alAbrir }: { articulo?: string; alAbrir: (id: string) => void }) {
  const { hoy } = useSalud();
  const tuyo = useLoTuyo();
  const [busca, setBusca] = useState('');
  // Al volver a la lista, sigue donde iba.
  const lista = useRef<HTMLDivElement>(null);
  const iba = useRef(0);
  const a = elArticulo(articulo);
  const abrir = (id: string) => {
    iba.current = lista.current?.closest('.contenido')?.scrollTop ?? 0;
    alAbrir(id);
  };
  useLayoutEffect(() => {
    if (!a && iba.current) lista.current!.closest('.contenido')!.scrollTop = iba.current;
  }, [a]);
  if (a) return <Pagina key={a.id} a={a} tuyo={tuyo[a.id]} alAbrir={alAbrir} />;
  const q = sinTildes(busca);
  const hay = q ? ARTICULOS.filter((x) => q.split(/\s+/).every((w) => loQueDice(x).includes(w))) : ARTICULOS;
  const deHoy = paraHoy(tuyo, hoy);
  return (
    <div ref={lista}>
      <label className="in-busca">
        <Icono nombre="buscar" tamano={20} />
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} placeholder="Buscar: pulso, café, fuerza…" aria-label="Buscar en Info" enterKeyHint="search" autoComplete="off" />
      </label>
      {!q && (
        <button type="button" className="in-portada" onClick={() => abrir(deHoy.id)}>
          <span>Para ti, hoy</span>
          <strong>{deHoy.titulo}</strong>
          <span>{tuyo[deHoy.id]?.invita ?? deHoy.corto}</span>
        </button>
      )}
      {TEMAS.map((t) => {
        const suyos = hay.filter((x) => x.tema === t);
        return (
          suyos.length > 0 && (
            <section className="in-tema" key={t}>
              <h3>{t}</h3>
              <ul>
                {suyos.map((x) => (
                  <Renglon key={x.id} a={x} alAbrir={abrir} />
                ))}
              </ul>
            </section>
          )
        );
      })}
      {!hay.length && <p className="sa-bajo in-nada">No hay nada sobre «{busca.trim()}». Prueba con otra palabra.</p>}
      <p className="sa-pie">Es información general. No reemplaza al médico.</p>
    </div>
  );
}

const baja = (id: string) => {
  const hasta = document.getElementById(id)!;
  hasta.scrollIntoView({ behavior: sinMovimiento() ? 'instant' : 'smooth', block: 'start' });
  hasta.focus({ preventScroll: true });
};
function Pagina({ a, tuyo, alAbrir }: { a: Articulo; tuyo?: LoTuyo; alAbrir: (id: string) => void }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    titulo.current!.closest('.contenido')!.scrollTop = 0;
    titulo.current!.focus({ preventScroll: true });
  }, []);
  /** Los enlaces a otros artículos, y los números de las fuentes. */
  const conEnlaces = (t: string): ReactNode =>
    t.split(/(\[\[.+?\]\]|\s?\{\d\})/).map((x, i) => {
      const enlace = /^\[\[(.+?)\|(.+)\]\]$/.exec(x);
      if (enlace)
        return (
          <button type="button" key={i} className="in-enlace" onClick={() => alAbrir(enlace[1])}>
            {enlace[2]}
          </button>
        );
      const n = /\{(\d)\}/.exec(x)?.[1];
      if (n)
        return (
          <button type="button" key={i} className="in-cita" aria-label={`Fuente ${n}`} onClick={() => baja('in-fuentes')}>
            <i>{n}</i>
          </button>
        );
      return <Fragment key={i}>{x}</Fragment>;
    });
  return (
    <article className="in-pagina">
      <h2 ref={titulo} tabIndex={-1}>
        {a.titulo}
      </h2>
      <p className="in-empieza">{conEnlaces(a.empieza)}</p>
      {tuyo && (
        <p className="in-tuyo">
          <b>{tuyo.cuanto}</b>
          <span>{tuyo.que}</span>
        </p>
      )}
      <table className="in-ficha">
        <caption>En corto</caption>
        <tbody>
          {a.enCorto.map(([que, cuanto]) => (
            <tr key={que}>
              <th scope="row">{que}</th>
              <td>{cuanto}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav className="in-indice" aria-label="En este artículo">
        <h3>En este artículo</h3>
        <ol>
          {a.partes.map((p, i) => (
            <li key={p.titulo}>
              <button type="button" onClick={() => baja(`in-${i}`)}>
                {p.titulo}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      {a.partes.map((p, i) => (
        <section key={p.titulo} id={`in-${i}`} tabIndex={-1}>
          <h3>{p.titulo}</h3>
          {p.textos.map((t) => (
            <p key={t}>{conEnlaces(t)}</p>
          ))}
        </section>
      ))}
      <section id="in-fuentes" className="in-fuentes" tabIndex={-1}>
        <h3>Fuentes</h3>
        <ol>
          {a.fuentes.map(([quien, donde]) => (
            <li key={donde}>
              <a href={donde} target="_blank" rel="noreferrer">
                {quien}
              </a>
            </li>
          ))}
        </ol>
        <p>Revisado en {a.revisado}. Es información general: no reemplaza al médico.</p>
      </section>
      <section className="in-tema">
        <h3>Sigue leyendo</h3>
        <ul>
          {ARTICULOS.filter((x) => x.id !== a.id).map((x) => (
            <Renglon key={x.id} a={x} alAbrir={alAbrir} />
          ))}
        </ul>
      </section>
    </article>
  );
}
