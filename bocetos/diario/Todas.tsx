import type { CSSProperties } from 'react';
import { diaSemana, diasDelMes, fechaCorta, nombreDia, nombreMes, sumarMeses } from '../../src/base/fechas';
import { cuantos, sinTildes } from '../../src/base/formato';
import Icono from '../../src/piezas/Icono';
import { useAnimo } from '../../src/modulos/animo/contexto';
import { hilera, Puntos } from '../../src/modulos/animo/Tejido';

interface Props {
  diario: Record<string, string>;
  busca: { texto: string; mes: string };
  setBusca: (b: { texto: string; mes: string }) => void;
  alAbrir: (fecha: string) => void;
  volver: () => void;
}

/** Todas las hojas: un mes tejido y lo que se escribió en él. Al buscar, salen las de todos los meses. */
export default function Todas({ diario, busca, setBusca, alAbrir, volver }: Props) {
  const { datos, hoy } = useAnimo();
  const { texto, mes } = busca;
  const de = (f: string) => datos.marcas.filter((m) => m.fecha === f);
  const escritas = Object.keys(diario).filter((f) => diario[f].trim()).sort().reverse();
  const q = sinTildes(texto);
  const contiene = (f: string) => [diario[f] ?? '', ...de(f).map((m) => m.texto)];
  const halladas = q ? [...new Set([...escritas, ...datos.marcas.filter((m) => m.texto).map((m) => m.fecha)])].sort().reverse().filter((f) => contiene(f).some((t) => sinTildes(t).includes(q))) : [];
  const delMes = escritas.filter((f) => f.startsWith(mes));
  const primero = [...datos.marcas.map((m) => m.fecha), ...escritas, hoy].sort()[0].slice(0, 7);

  const fila = (f: string, dice: React.ReactNode) => (
    <li key={f}>
      <button type="button" onClick={() => alAbrir(f)} aria-label={`Abrir ${nombreDia(f)}`}>
        <i style={{ background: hilera({ marcas: de(f) }) }}><Puntos ancho={9} alto={9} /></i>
        <b>{f === hoy ? 'Hoy' : q ? fechaCorta(f, hoy) : nombreDia(f).replace(/ de .*/, '')}</b>
        <span>{dice}</span>
      </button>
    </li>
  );
  return (
    <>
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={volver} aria-label="Volver a la hoja"><Icono nombre="atras" /></button>
        <h1>Todas las hojas</h1>
      </header>
      <main className="contenido d-todas">
        <label className="buscador">
          <Icono nombre="buscar" tamano={22} />
          <input type="search" placeholder="Una palabra o un nombre" aria-label="Buscar en el diario" value={texto} autoComplete="off" enterKeyHint="search" onChange={(e) => setBusca({ mes, texto: e.target.value })} />
        </label>
        {q ? (
          <>
            <p className="suave d-cuantas" role="status">{halladas.length ? `Está en ${cuantos(halladas.length, 'día', 'días')}` : `Ninguna hoja dice «${texto.trim()}».`}</p>
            <ul className="d-lista">{halladas.map((f) => fila(f, <Marcada texto={contiene(f).find((t) => sinTildes(t).includes(q))!} q={q} />))}</ul>
          </>
        ) : (
          <>
            <div className="d-mes">
              <button type="button" className="boton-icono" aria-label="El mes anterior" disabled={mes <= primero} onClick={() => setBusca({ texto, mes: sumarMeses(mes, -1) })}><Icono nombre="atras" /></button>
              <h2 aria-live="polite">{nombreMes(mes)}</h2>
              <button type="button" className="boton-icono" aria-label="El mes siguiente" disabled={mes >= hoy.slice(0, 7)} onClick={() => setBusca({ texto, mes: sumarMeses(mes, 1) })}><Icono nombre="adelante" /></button>
            </div>
            <div className="d-tejido" key={mes}>
              {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => <small key={i} aria-hidden="true">{l}</small>)}
              {Array.from({ length: diasDelMes(mes) }, (_, i) => {
                const f = `${mes}-${String(i + 1).padStart(2, '0')}`;
                const estilo = i ? undefined : ({ gridColumnStart: diaSemana(f) + 1 } as CSSProperties);
                if (f > hoy) return <span key={f} style={estilo}><b>{i + 1}</b></span>;
                return (
                  <button type="button" key={f} style={estilo} onClick={() => alAbrir(f)} data-hoy={f === hoy || undefined} aria-label={`${nombreDia(f)}${diario[f] ? ', con algo escrito' : ''}`}>
                    <i style={{ background: hilera({ marcas: de(f) }) }}><Puntos ancho={9} alto={8} /></i>
                    <b>{i + 1}</b>
                    <em data-si={diario[f] ? '' : undefined} />
                  </button>
                );
              })}
            </div>
            {delMes.length ? <ul className="d-lista">{delMes.map((f) => fila(f, diario[f]))}</ul> : <p className="suave d-cuantas">{escritas.length ? 'Este mes no escribiste. Toca un día si quieres contar algo.' : 'Cuando escribas, tus hojas quedan aquí. Toca un día para empezar.'}</p>}
          </>
        )}
      </main>
    </>
  );
}

/** El pedazo donde está lo que se buscó, con la palabra marcada. */
function Marcada({ texto, q }: { texto: string; q: string }) {
  // Letra por letra: quitar tildes no corre los puestos.
  const plano = [...texto].map((c) => sinTildes(c) || ' ').join('');
  const i = plano.indexOf(q);
  if (i < 0) return texto;
  const desde = i > 40 ? texto.indexOf(' ', i - 30) + 1 : 0;
  return <>{desde > 0 && '…'}{texto.slice(desde, i)}<mark>{texto.slice(i, i + q.length)}</mark>{texto.slice(i + q.length)}</>;
}
