import { useRef, useState, type CSSProperties } from 'react';
import { deFechaAFecha, diasEntre, fechaCorta, fechaDe, sumarDias } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import { useGiro } from '../../base/movimiento';
import { useAviso } from '../../piezas/avisos';
import Icono from '../../piezas/Icono';
import Segmento from '../../piezas/Segmento';
import { useCartelera } from '../cartelera';
import { useAnimo } from './contexto';
import { contar, HILERAS, hileras, ruanas, type Dia } from './cuentas';
import { guardarRuana } from './imagen';
import { hilera, Lanas, Puntos, RuanaEntera } from './Tejido';
import { comoEstuvo, LOS_DIAS } from './textos';

/** Con pocos días, el año se ve casi vacío: se empieza por las semanas. */
const POCOS = 30;

/** La ruana del año: entera, o semana por semana. */
export default function VistaRuana() {
  const { datos, hoy, ir, volver } = useAnimo();
  /** Null si no hay dónde anotar cómo se duerme */
  const noches = useCartelera('noches');
  const todas = ruanas(datos.marcas, hoy);
  // Mientras no se escoja otra, la de ahora: es la última.
  const [escogida, setCual] = useState(Infinity);
  const cual = Math.min(escogida, todas.length - 1);
  const giro = useGiro(String(cual).padStart(3, '0'));
  const ruana = todas[cual];
  const dias = ruana ? hileras(datos.marcas, ruana, hoy) : [];
  const [ver, setVer] = useState<'semanas' | 'ano'>(dias.length > POCOS ? 'ano' : 'semanas');
  return (
    <>
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={volver} aria-label="Volver a hoy">
          <Icono nombre="atras" />
        </button>
        <h1>Ruana</h1>
      </header>
      <main className="contenido a-en-ruana">
        {ruana ? (
          <>
            <Segmento
              etiqueta="Qué ver"
              opciones={[
                { valor: 'semanas', texto: 'Semanas' },
                { valor: 'ano', texto: 'Año' },
              ]}
              valor={ver}
              alCambiar={setVer}
            />
            {todas.length > 1 && (
              <div className="a-cual">
                <button type="button" className="boton-icono" onClick={() => setCual(cual - 1)} disabled={!cual} aria-label="La ruana anterior">
                  <Icono nombre="atras" />
                </button>
                <p aria-live="polite">{deFechaAFecha(ruana.desde, dias.at(-1)!.fecha, hoy)}</p>
                <button type="button" className="boton-icono" onClick={() => setCual(cual + 1)} disabled={cual >= todas.length - 1} aria-label="La ruana siguiente">
                  <Icono nombre="adelante" />
                </button>
              </div>
            )}
            <div key={`${ver}${cual}`} className="a-lo-tejido" data-giro={giro}>
              {ver === 'ano' ? <ElAno dias={dias} termina={ruana.termina} /> : <LasSemanas dias={dias} />}
            </div>
            {noches && (
              <button type="button" className="an-entrada" onClick={() => ir('dormir')}>
                <Icono nombre="luna" />
                <span>
                  <b>Dormir y mi cielo</b>
                  Si se te nota cuando duermes bien
                </span>
                <Icono nombre="adelante" tamano={20} />
              </button>
            )}
          </>
        ) : (
          <SinTejer />
        )}
      </main>
    </>
  );
}

/** Todavía no se ha marcado nada: el telar está listo. */
function SinTejer() {
  const { ir } = useAnimo();
  return (
    <div className="a-lo-tejido">
      <RuanaEntera dias={[]} dice="El telar, sin nada tejido" />
      <h2>Aquí se teje tu ruana</h2>
      <p className="suave">Cada día que marcas es una hilera, del color de tu cielo. En un año queda lista.</p>
      <button type="button" className="boton" onClick={() => ir('hoy')}>
        Marcar mi cielo
      </button>
    </div>
  );
}

function ElAno({ dias, termina }: { dias: Dia[]; termina: string }) {
  const { hoy } = useAnimo();
  const avisar = useAviso();
  const dibujo = useRef<SVGSVGElement>(null);
  const [guardando, setGuardando] = useState(false);
  const marcados = dias.filter((d) => d.marcas.length).length;
  const lista = dias.length === HILERAS;
  const [gana] = contar(dias);
  const hasta = dias.at(-1)!.fecha;
  const guardar = async () => {
    setGuardando(true);
    try {
      const nombre = await guardarRuana(dibujo.current!, dias, deFechaAFecha(dias[0].fecha, hasta, '0000'), hasta);
      avisar({ texto: `Tu ruana quedó en Descargas: ${nombre}` });
    } catch (e) {
      console.error(e);
      avisar({ texto: 'No se pudo guardar la imagen. Vuelve a intentarlo.', error: true });
    }
    setGuardando(false);
  };
  return (
    <>
      <RuanaEntera dias={dias} dice={`Tu ruana: ${cuantos(marcados, 'día tejido', 'días tejidos')}`} dibujo={dibujo} />
      <p>
        {lista ? 'Quedó lista, con ' : 'Llevas '}
        <b>{cuantos(marcados, 'día tejido', 'días tejidos')}</b>.
        {gana.dias > 0 && (
          <>
            {' '}
            Lo que más hay son <b>{LOS_DIAS[gana.clima]}</b>.
          </>
        )}
      </p>
      {!lista && <p className="suave">Se termina el {fechaCorta(termina, hoy)}.</p>}
      <Lanas dias={dias} />
      <button type="button" className="boton boton-suave" onClick={guardar} disabled={guardando}>
        <Icono nombre="descargar" tamano={20} />
        Guardar como imagen
      </button>
    </>
  );
}

// ---------- Las semanas ----------

const CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
/** El lunes de esa semana. */
const lunesDe = (iso: string) => sumarDias(iso, -((fechaDe(iso).getDay() + 6) % 7));

function LasSemanas({ dias }: { dias: Dia[] }) {
  const { hoy, abrir } = useAnimo();
  // De la más nueva a la más vieja, y así también los días: como se teje, lo último va arriba.
  const semanas: { lunes: string; suyos: Dia[] }[] = [];
  for (const d of dias.toReversed()) {
    const lunes = lunesDe(d.fecha);
    if (semanas.at(-1)?.lunes === lunes) semanas.at(-1)!.suyos.push(d);
    else semanas.push({ lunes, suyos: [d] });
  }
  const [abierta, setAbierta] = useState(semanas[0].lunes);
  const nombre = (lunes: string) => {
    const hace = diasEntre(lunes, lunesDe(hoy)) / 7;
    const domingo = sumarDias(lunes, 6);
    if (hace < 2) return hace ? 'La semana pasada' : 'Esta semana';
    // «Del 14 al 20 de diciembre», «Del 28 de septiembre al 4 de octubre»
    return `Del ${lunes.slice(5, 7) === domingo.slice(5, 7) ? Number(lunes.slice(8)) : fechaCorta(lunes, domingo)} al ${fechaCorta(domingo, hoy)}`;
  };
  return (
    <ul className="a-semanas">
      {semanas.map(({ lunes, suyos }) => {
        const si = lunes === abierta;
        return (
          <li key={lunes} data-abierta={si || undefined}>
            <button type="button" className="a-semana" aria-expanded={si} onClick={() => setAbierta(si ? '' : lunes)}>
              <span>{nombre(lunes)}</span>
              <Icono nombre="abrir" tamano={20} />
              <span className="a-tela" style={{ '--hileras': suyos.length } as CSSProperties}>
                {suyos.map((d) => (
                  <i key={d.fecha} style={{ background: hilera(d) }} />
                ))}
                <Puntos ancho={9} alto={7} />
              </span>
            </button>
            <div className="a-dias" inert={!si}>
              <ul>
                {suyos.map((d) => (
                  <li key={d.fecha}>
                    <button type="button" onClick={() => abrir({ que: 'dia', fecha: d.fecha })}>
                      <b>
                        {CORTOS[fechaDe(d.fecha).getDay()]} {Number(d.fecha.slice(8))}
                      </b>
                      <i className="a-tela" style={{ background: hilera(d) }}>
                        <Puntos ancho={9} alto={9} />
                      </i>
                      <span className={d.marcas.length ? undefined : 'suave'}>{comoEstuvo(d)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
