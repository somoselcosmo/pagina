/* Info: artículos cortos, enlazados entre ellos, con sus fuentes y con lo de uno al lado. */
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { hm } from '../../src/base/formato';
import Icono from '../../src/piezas/Icono';
import { useSalud } from '../../src/modulos/salud/contexto';
import { minutos, semanas } from '../../src/modulos/salud/cuentas';
import { ARTICULOS, TEMAS, type Articulo } from './articulos';

const plano = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Lo que dicen los datos de la persona sobre ese artículo. */
function useLoTuyo(): Record<string, [string, string] | undefined> {
  const { datos, hoy } = useSalud();
  const noches = datos.noches.slice(-14);
  const pulso = datos.tomas.findLast((t) => t.pulso)?.pulso;
  return {
    'cuanto-dormir': noches.length ? [hm(Math.round(noches.reduce((s, n) => s + n.desperto - n.dormi, 0) / noches.length)), 'duermes por noche, en las últimas dos semanas'] : undefined,
    'cuanto-ejercicio': [`${minutos(semanas(datos.movs, hoy).at(-1)!.dias)} min`, 'llevas esta semana'],
    pulso: pulso ? [String(pulso), 'latidos, la última vez que te lo tomaste'] : undefined,
  };
}

interface Props { articulo?: string; alAbrir: (id: string) => void; noSePuede: (t: string) => void }
export default function Info({ articulo, alAbrir, noSePuede }: Props) {
  const tuyo = useLoTuyo();
  const [busca, setBusca] = useState('');
  const abrir = (a: Articulo) => (a.lleno ? alAbrir(a.id) : noSePuede('Ese todavía no está escrito'));
  const a = ARTICULOS.find((x) => x.id === articulo);
  if (a?.lleno) return <Pagina key={a.id} a={a} tuyo={tuyo[a.id]} alAbrir={alAbrir} />;
  const q = plano(busca.trim());
  const sale = (x: Articulo) => !q || plano(`${x.titulo} ${x.corto} ${x.tema} ${x.lleno ? x.lleno.empieza + x.lleno.partes.flat(2).join(' ') : ''}`).includes(q);
  const deHoy = ARTICULOS[0];
  const hay = ARTICULOS.filter(sale);
  const renglon = (x: Articulo) => (
    <li key={x.id}>
      <button type="button" className={x.lleno ? '' : 'in-falta'} onClick={() => abrir(x)}>
        <strong>{x.titulo}</strong><span>{x.corto}</span>
      </button>
    </li>
  );
  return (
    <>
      <label className="in-busca">
        <Icono nombre="buscar" tamano={20} />
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: pulso, café, dormir…" aria-label="Buscar en Info" enterKeyHint="search" />
      </label>
      {!q && (
        <button type="button" className="in-portada" onClick={() => alAbrir(deHoy.id)}>
          <span>Para ti, hoy</span>
          <strong>{deHoy.titulo}</strong>
          <span>{tuyo[deHoy.id] ? `Tú duermes ${tuyo[deHoy.id]![0]} por noche. Mira cuánto se recomienda según la edad.` : deHoy.corto}</span>
        </button>
      )}
      {TEMAS.map((t) => {
        const l = hay.filter((x) => x.tema === t);
        return l.length > 0 && <section className="in-tema" key={t}><h3>{t}</h3><ul>{l.map(renglon)}</ul></section>;
      })}
      {!hay.length && <p className="sa-bajo in-nada">No hay nada sobre «{busca.trim()}». Prueba con otra palabra.</p>}
      <p className="sa-pie">Es información general. No reemplaza al médico.</p>
    </>
  );
}

function Pagina({ a, tuyo, alAbrir }: { a: Articulo; tuyo?: [string, string]; alAbrir: (id: string) => void }) {
  const { empieza, ficha, partes, fuentes } = a.lleno!;
  const yo = useRef<HTMLElement>(null);
  useLayoutEffect(() => { yo.current!.closest('.contenido')!.scrollTop = 0; }, []);
  const baja = (id: string) => document.getElementById(id)!.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
  /** Los enlaces a otros artículos y los números de las fuentes. */
  const conEnlaces = (t: string): ReactNode => t.split(/(\[\[.+?\]\]|\s?\{\d\})/).map((x, i) => {
    const enlace = /^\[\[(.+?)\|(.+)\]\]$/.exec(x);
    if (enlace) return <button type="button" key={i} className="in-enlace" onClick={() => alAbrir(enlace[1])}>{enlace[2]}</button>;
    const n = /\{(\d)\}/.exec(x)?.[1];
    if (n) return <button type="button" key={i} className="in-cita" aria-label={`Fuente ${n}`} onClick={() => baja('in-fuentes')}>{n}</button>;
    return <Fragment key={i}>{x}</Fragment>;
  });
  const otros = ARTICULOS.filter((x) => x.lleno && x.id !== a.id);
  return (
    <article className="in-pagina" ref={yo}>
      <h2>{a.titulo}</h2>
      <p className="in-empieza">{conEnlaces(empieza)}</p>
      {tuyo && <p className="in-tuyo"><b>{tuyo[0]}</b><span>{tuyo[1]}</span></p>}
      <table className="in-ficha">
        <caption>En corto</caption>
        <tbody>{ficha.map(([q, n]) => <tr key={q}><th scope="row">{q}</th><td>{n}</td></tr>)}</tbody>
      </table>
      <nav className="in-indice" aria-label="En este artículo">
        <h3>En este artículo</h3>
        <ol>{partes.map(([t], i) => <li key={t}><button type="button" onClick={() => baja(`in-${i}`)}>{t}</button></li>)}</ol>
      </nav>
      {partes.map(([t, ps], i) => <section key={t} id={`in-${i}`}><h3>{t}</h3>{ps.map((p) => <p key={p}>{conEnlaces(p)}</p>)}</section>)}
      <section id="in-fuentes" className="in-fuentes">
        <h3>Fuentes</h3>
        <ol>{fuentes.map(([q, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{q}</a></li>)}</ol>
        <p>Revisado en enero de 2027. Es información general: no reemplaza al médico.</p>
      </section>
      <section className="in-tema"><h3>Sigue leyendo</h3><ul>{otros.map((x) => <li key={x.id}><button type="button" onClick={() => alAbrir(x.id)}><strong>{x.titulo}</strong><span>{x.corto}</span></button></li>)}</ul></section>
    </article>
  );
}
