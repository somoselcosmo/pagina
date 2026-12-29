import { Fragment, useMemo, type CSSProperties, type ReactNode } from 'react';
import { diaSemana, diasDelMes, fechaCorta, nombreDia, nombreMes, sumarMeses } from '../../base/fechas';
import { limpiar } from '../../base/formato';
import Icono from '../../piezas/Icono';
import { useAnimo } from './contexto';
import { buscar, enCuantos, partes, porDia } from './delDiario';
import { hilera, Puntos } from './Tejido';

/** Más no se alcanzan a mirar: es mejor escribir otra palabra. */
const TOPE = 100;

/** El comienzo de la hoja. Lo que se contestó va con su pregunta. */
const conSusPreguntas = (texto: string) =>
  partes(texto.slice(0, 240)).map(({ pregunta, texto: t }, i) => (
    <Fragment key={i}>
      {pregunta && <strong>{pregunta}</strong>} {t}{' '}
    </Fragment>
  ));

export interface Busca {
  texto: string;
  /** 'AAAA-MM', o '' si es el de ahora */
  mes: string;
}
interface Props {
  busca: Busca;
  alBuscar: (b: Busca) => void;
  alAbrir: (fecha: string) => void;
  alVolver: () => void;
}

/** Todas las hojas: un mes tejido y lo que se escribió en él. Al buscar, salen las de todos los meses. */
export default function TodasLasHojas({ busca, alBuscar, alAbrir, alVolver }: Props) {
  const { datos, hoy } = useAnimo();
  const dias = useMemo(() => porDia(datos.marcas), [datos.marcas]);
  const que = limpiar(busca.texto);
  const halladas = useMemo(() => buscar(datos, que), [datos, que]);
  const mes = busca.mes || hoy.slice(0, 7);
  const primero = [datos.marcas[0]?.fecha ?? hoy, datos.escritos[0]?.id ?? hoy, hoy].sort()[0].slice(0, 7);
  const delMes = datos.escritos.filter((e) => e.id.startsWith(mes)).reverse();
  const escritos = new Set(delMes.map((e) => e.id));
  const cambiarMes = (n: number) => alBuscar({ ...busca, mes: sumarMeses(mes, n) });

  const fila = (fecha: string, cuando: string, dice: ReactNode) => (
    <li key={fecha}>
      <button type="button" onClick={() => alAbrir(fecha)}>
        <i style={{ background: hilera({ marcas: dias.get(fecha) ?? [] }) }}>
          <Puntos ancho={9} alto={9} />
        </i>
        <b>{fecha === hoy ? 'Hoy' : cuando}</b>
        <span>{dice}</span>
      </button>
    </li>
  );
  return (
    <>
      <header className="cabeza ad-cabeza">
        <button type="button" className="boton-icono" onClick={alVolver} aria-label="Volver a la hoja">
          <Icono nombre="atras" />
        </button>
        <h1>Todas las hojas</h1>
      </header>
      <main className="contenido ad-todas">
        <label className="buscador">
          <Icono nombre="buscar" tamano={22} />
          <input type="search" placeholder="Una palabra o un nombre" aria-label="Buscar en el diario" value={busca.texto} autoComplete="off" enterKeyHint="search" onChange={(e) => alBuscar({ ...busca, texto: e.target.value })} />
        </label>
        {que ? (
          <>
            <p className="suave ad-cuantas" role="status">
              {halladas.length ? `${enCuantos(halladas.length)}${halladas.length > TOPE ? `. Estos son los ${TOPE} más nuevos` : ''}` : `Ninguna hoja dice «${que}».`}
            </p>
            <ul className="ad-lista">
              {halladas.slice(0, TOPE).map(({ fecha, trozo: [antes, eso, despues] }) =>
                fila(
                  fecha,
                  fechaCorta(fecha, hoy),
                  <>
                    {antes}
                    <mark>{eso}</mark>
                    {despues}
                  </>,
                ),
              )}
            </ul>
          </>
        ) : (
          <>
            <div className="ad-mes">
              <button type="button" className="boton-icono" onClick={() => cambiarMes(-1)} disabled={mes <= primero} aria-label="El mes anterior">
                <Icono nombre="atras" />
              </button>
              <h2 aria-live="polite">{nombreMes(mes)}</h2>
              <button type="button" className="boton-icono" onClick={() => cambiarMes(1)} disabled={mes >= hoy.slice(0, 7)} aria-label="El mes siguiente">
                <Icono nombre="adelante" />
              </button>
            </div>
            <div className="ad-tejido" key={mes}>
              {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => (
                <small key={i} aria-hidden="true">
                  {l}
                </small>
              ))}
              {Array.from({ length: diasDelMes(mes) }, (_, i) => {
                const f = `${mes}-${String(i + 1).padStart(2, '0')}`;
                const estilo: CSSProperties | undefined = i ? undefined : { gridColumnStart: diaSemana(f) + 1 };
                if (f > hoy)
                  return (
                    <span key={f} style={estilo}>
                      {i + 1}
                    </span>
                  );
                return (
                  <button type="button" key={f} style={estilo} onClick={() => alAbrir(f)} aria-current={f === hoy ? 'date' : undefined} aria-label={`${nombreDia(f)}${escritos.has(f) ? ', con algo escrito' : ''}`}>
                    <i style={{ background: hilera({ marcas: dias.get(f) ?? [] }) }}>
                      <Puntos ancho={9} alto={8} />
                    </i>
                    <b>{i + 1}</b>
                    <em data-si={escritos.has(f) || undefined} />
                  </button>
                );
              })}
            </div>
            {delMes.length ? (
              <ul className="ad-lista">{delMes.map((e) => fila(e.id, nombreDia(e.id).replace(/ de .*/, ''), conSusPreguntas(e.texto)))}</ul>
            ) : (
              <p className="suave ad-cuantas">{datos.escritos.length ? 'Este mes no escribiste. Toca un día si quieres contar algo.' : 'Cuando escribas, tus hojas quedan aquí. Toca un día para empezar.'}</p>
            )}
          </>
        )}
      </main>
    </>
  );
}
