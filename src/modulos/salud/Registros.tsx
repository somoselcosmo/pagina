/* Registros: se escribe a mano lo que se hizo y, si hay una meta de peso, las medidas del cuerpo. Debajo, el cuaderno: día por día. */
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { mayuscula, sumarDias } from '../../base/fechas';
import { enLista } from '../../base/formato';
import Icono from '../../piezas/Icono';
import { anotarTodo } from './cambios';
import { alLlegar, useSalud } from './contexto';
import { cifra, diaMes } from './cuentas';
import { QUIERE, useQuiere } from './Cuerpo';
import { entender, yaDiceCuanto, type Dicho } from './entender';
import { Haciendo } from './Hechos';
import { Reloj } from './piezas';
import { comoSeLlama, cuantoFue, QUE } from './ques';
import { dia } from './textos';
import { ZONAS } from './tipos';
import { comoVan, lasZonas, ZONA } from './zonas';

const CUERPO: [number, number] = [0.95, 1.3];
/** Los días que se ven, y cuántos más salen cada vez. */
const [PRIMERO, MAS] = [7, 14];
/** Lo que se dejó escrito sin guardar: al volver, sigue ahí. */
let aMedias = '';

export default function Registros() {
  const { datos, tapar, abrir, ir } = useSalud();
  const { marcha } = datos;
  return (
    <>
      {marcha && (
        <div className="so-toca rg-marcha">
          <p className="sa-vas">
            {QUE[marcha.que].nombre}: {marcha.corre ? 'vas en' : 'en pausa, con'}{' '}
            <b>
              <Reloj marcha={marcha} />
            </b>
          </p>
          <button type="button" className="boton boton-corto" onClick={() => tapar({ que: 'marcha' })}>
            Volver
          </button>
        </div>
      )}
      <Escribir />
      <TusMedidas />
      <Cuaderno />
      <div className="so-puertas rg-otras">
        {!marcha && (
          <button type="button" className="so-ir" onClick={() => abrir({ que: 'cronometro' })}>
            <Icono nombre="cronometro" />
            <span>
              <strong>Cronómetro</strong>
              Para contar mientras lo haces
            </span>
            <Icono nombre="adelante" tamano={18} grosor={2.4} />
          </button>
        )}
        <button type="button" className="so-ir" onClick={() => ir('medir')}>
          <Icono nombre="salud" />
          <span>
            <strong>Pulso y fuerza</strong>
            Una vez al mes
          </span>
          <Icono nombre="adelante" tamano={18} grosor={2.4} />
        </button>
      </div>
    </>
  );
}

const nombreDe = (d: Dicho) => (d.es === 'medida' ? ZONA[d.zona].titulo : comoSeLlama(d));
function Escribir() {
  const { hoy, cambiar, setQue } = useSalud();
  const [texto, setTexto] = useState(aMedias);
  const campo = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    if (alLlegar.escribir) campo.current!.focus();
    delete alLlegar.escribir;
  }, []);
  const escribe = (t: string) => setTexto((aMedias = t));
  const dichos = useMemo(() => entender(texto, hoy), [texto, hoy]);
  // En un celular pequeño, con el teclado afuera, «Guardar» taparía lo que se escribe: el campo sube hasta arriba.
  const boton = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const [c, b] = [campo.current!, boton.current];
    if (b && document.activeElement === c && c.getBoundingClientRect().bottom > b.getBoundingClientRect().top - 8) c.scrollIntoView({ block: 'start' });
  }, [texto]);
  const listo = dichos.length > 0 && dichos.every(yaDiceCuanto);
  const [guardando, setGuardando] = useState(false);
  const guardar = async () => {
    if (!listo || guardando) return;
    setGuardando(true);
    const ok = await cambiar((d) => anotarTodo(d, dichos), dichos.length > 1 ? `Quedaron ${dichos.length} cosas anotadas` : `Quedó anotado: ${nombreDe(dichos[0])}`);
    setGuardando(false);
    if (!ok) return;
    const ultimo = dichos.findLast((d) => d.es === 'ejercicio');
    if (ultimo) setQue(ultimo.que);
    escribe('');
    campo.current?.blur();
  };
  const falta = !dichos.length
    ? /^\s*(?:mi )?pes[oéeó](?!\p{L}| muerto)/iu.test(texto)
      ? 'El peso se anota en Alimentación.'
      : 'Dime qué hiciste y cuánto: minutos, series o kilómetros.'
    : !listo
      ? 'Falta decir cuánto: minutos, series o kilómetros.'
      : dichos.some((d) => d.es === 'ejercicio' && !d.min)
        ? 'Sin minutos queda anotado, pero no suma a la meta de la semana.'
        : '';
  return (
    <form
      className="rg-escribe"
      onSubmit={(e) => {
        e.preventDefault();
        void guardar();
      }}
    >
      <label className="sa-pregunta" htmlFor="rg-campo">
        ¿Qué ejercicio hiciste?
      </label>
      <textarea id="rg-campo" ref={campo} rows={2} maxLength={1000} value={texto} onChange={(e) => escribe(e.target.value)} placeholder="Caminé 40 minutos, sentadillas 3 de 12" autoCapitalize="sentences" autoComplete="off" />
      {texto.trim() ? (
        <>
          <div aria-live="polite">
            {dichos.length > 0 && (
              <ul className="rg-entendi">
                {dichos.map((d, i) => (
                  <li key={i}>
                    {d.es === 'ejercicio' ? <Haciendo que={d.que} cuadro={CUERPO} /> : <span className="rg-cinta" aria-hidden="true" />}
                    <span>
                      <strong>{nombreDe(d)}</strong>
                      {mayuscula(dia(d.fecha, hoy))}
                    </span>
                    <b>{d.es === 'ejercicio' ? cuantoFue(d) || '¿Cuánto?' : `${cifra(d.cm)} cm`}</b>
                  </li>
                ))}
              </ul>
            )}
            {falta && <p className="sa-bajo">{falta}</p>}
          </div>
          <div className="rg-pie">
            <button ref={boton} type="submit" className="boton" disabled={!listo || guardando}>
              Guardar
            </button>
          </div>
        </>
      ) : (
        <p className="sa-bajo">Escribe como hablas. Si no fue hoy, di qué día.</p>
      )}
    </form>
  );
}

function TusMedidas() {
  const { datos, hoy, abrir, ir } = useSalud();
  const { quiere } = useQuiere();
  const van = useMemo(() => comoVan(datos.cuerpo), [datos.cuerpo]);
  const zonas = quiere || datos.cuerpo.length ? lasZonas(datos.zonas, quiere, datos.cuerpo) : [];
  return (
    <section className="sa-parte rg-cuerpo">
      <h3>Tus medidas</h3>
      {zonas.length > 0 && (
        <>
          <p className="sa-bajo">{quiere && `Tu meta es ${QUIERE[quiere]}. `}Toca una para medirla.</p>
          <ul>
            {zonas.map((z) => (
              <li key={z}>
                <button type="button" onClick={() => abrir({ que: 'zona', zona: z })}>
                  <span>{ZONA[z].titulo}</span>
                  {van[z] ? (
                    <>
                      <i>{dia(van[z].ahora.fecha, hoy)}</i>
                      <b>
                        {cifra(van[z].ahora.cm)} <small>cm</small>
                      </b>
                    </>
                  ) : (
                    <b className="rg-sin">Medir</b>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {quiere ? (
        <button type="button" className="enlace" onClick={() => ir('cuerpo')}>
          Ver cuánto han cambiado
        </button>
      ) : (
        <div className="so-renglon">
          <p>{zonas.length ? 'Con una meta de peso te digo en cuáles fijarte.' : 'Si pones una meta de peso, aquí anotas las medidas de tu cuerpo.'}</p>
          <button type="button" className="enlace" onClick={() => ir('cuerpo')}>
            Poner meta
          </button>
        </div>
      )}
    </section>
  );
}

/** Todo lo anotado, del día más nuevo al más viejo. */
function Cuaderno() {
  const { datos, hoy, abrir, ir } = useSalud();
  const { movs, cuerpo } = datos;
  const [cuantos, setCuantos] = useState(PRIMERO);
  const fechas = useMemo(() => [...new Set([...movs, ...cuerpo].map((x) => x.fecha))].filter((f) => f <= hoy).toSorted().toReversed(), [movs, cuerpo, hoy]);
  return (
    <section className="sa-parte rg-cuaderno">
      <h3>Lo que has anotado</h3>
      {!fechas.length && <p className="sa-bajo">Aquí va quedando, día por día.</p>}
      {fechas.slice(0, cuantos).map((f) => {
        const midio = cuerpo.find((c) => c.fecha === f);
        const suyas = midio ? ZONAS.filter((z) => midio[z]) : [];
        return (
          <div key={f} className="rg-dia">
            <h4>
              {mayuscula(dia(f, hoy))}
              {f > sumarDias(hoy, -7) && f < sumarDias(hoy, -1) && <span> {diaMes(f)}</span>}
            </h4>
            <ul>
              {movs
                .filter((m) => m.fecha === f)
                .toReversed()
                .map((m) => (
                  <li key={m.id}>
                    <button type="button" onClick={() => abrir({ que: 'anotar', id: m.id })}>
                      <Haciendo que={m.que} cuadro={CUERPO} />
                      <strong>{comoSeLlama(m)}</strong>
                      <b>{cuantoFue(m) || '¿Cuánto?'}</b>
                    </button>
                  </li>
                ))}
              {suyas.length > 0 && (
                <li>
                  <button type="button" onClick={() => ir('cuerpo')}>
                    <span className="rg-cinta" aria-hidden="true" />
                    <strong>Medidas</strong>
                    <b>{enLista(suyas.map((z) => `${ZONA[z].titulo.toLowerCase()} ${cifra(midio![z]!)}`))}</b>
                  </button>
                </li>
              )}
            </ul>
          </div>
        );
      })}
      {fechas.length > cuantos && (
        <button type="button" className="boton boton-suave" onClick={() => setCuantos(cuantos + MAS)}>
          Ver más días
        </button>
      )}
    </section>
  );
}
