/* Lo del médico: la cita que sigue, lo que toma, lo que ha sentido y lo de una emergencia. */
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { fechaCercana, horaDe } from '../../base/fechas';
import { limpiar, paraLlamar } from '../../base/formato';
import { useContando, useDespedir } from '../../base/movimiento';
import { useGuardar, vibrar } from '../../piezas/avisos';
import Icono from '../../piezas/Icono';
import { useCartelera } from '../cartelera';
import { useHayQuien } from '../encargos';
import { useConQuePagar, type Pago } from '../gastos';
import { llevaHoy, sentir, tomar } from './cambios';
import { CATEGORIA, pagarCita, pedirEnMercado } from './conOtros';
import { comoSeToma, cuandoEs, cuantasQuedan, debajo, enGrande, enMayuscula, lasCitas, pedida, porPagar, seAcaba } from './consulta';
import { alLlegar, useSalud } from './contexto';
import { salud } from './datos';
import { conEmergencia } from './leer';
import { Grande } from './piezas';
import { LARGO, type Cita, type Remedio } from './tipos';

export default function Medico() {
  return (
    <div className="sa-medico">
      <Citas />
      <LoQueToma />
      <LoQueSiente />
      <EnEmergencia />
    </div>
  );
}

/** Lo que se agrega o se quita mientras se mira abre su sitio, o lo cierra, para que lo de abajo no salte. */
function useSitio<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  // Lo que ya estaba al entrar llega con la pantalla: ahí todavía no hay dónde.
  const [llega] = useState(() => !!document.querySelector('.sa-medico'));
  useLayoutEffect(() => {
    if (!llega) return;
    const yo = ref.current!;
    yo.style.setProperty('--alto-entero', `${yo.offsetHeight}px`);
    yo.dataset.llega = '';
  }, [llega]);
  useDespedir(ref, () => true);
  return ref;
}
const Fila = ({ children }: { children: ReactNode }) => <li ref={useSitio()}>{children}</li>;
const Parrafo = ({ clase, children }: { clase: string; children: ReactNode }) => (
  <p ref={useSitio()} className={clase}>
    {children}
  </p>
);

function Citas() {
  const { datos, hoy, abrir } = useSalud();
  const [conLasDeAntes, setConLasDeAntes] = useState(false);
  const { vienen, pasaron } = lasCitas(datos, hoy);
  const [cita, ...otras] = vienen;
  const cambiar = (c: Cita) => abrir({ que: 'cita', id: c.id });
  const grande = cita ? enGrande(cita, hoy) : ['Sin citas'];
  return (
    <section>
      <h2 className="sa-pregunta">{!cita ? 'Lo del médico, en un solo lugar' : cita.fecha === hoy ? 'Tu cita' : 'Tu próxima cita'}</h2>
      <Grande key={grande.join()} en={grande} abre />
      {cita ? (
        <>
          <p className="sa-bajo">
            {debajo(cita, hoy)}{' '}
            <button type="button" className="enlace" onClick={() => cambiar(cita)}>
              Cambiar
            </button>
          </p>
          <div className="fila-botones sa-de-cita">
            <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'llevar', id: cita.id })}>
              Ver la hoja para llevar
            </button>
            <button type="button" className="enlace" onClick={() => abrir({ que: 'cita' })}>
              Otra cita
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="sa-bajo">Anótala como la dirías: «Odontología el jueves a las 3». De lo demás que anotes sale una hoja para llevar.</p>
          <button type="button" className="boton sa-de-cita" onClick={() => abrir({ que: 'cita' })}>
            Anotar una cita
          </button>
        </>
      )}
      <Costo />
      {otras.length > 0 && (
        <ul className="sa-filas sa-citas">
          {otras.map((c) => (
            <Fila key={c.id}>
              <button type="button" className="sa-fila" onClick={() => abrir({ que: 'llevar', id: c.id })}>
                <strong>{c.que}</strong>
                {cuandoEs(c, hoy)}
              </button>
              <button type="button" className="boton-icono" onClick={() => cambiar(c)} aria-label={`Cambiar la cita: ${c.que}`}>
                <Icono nombre="lapiz" tamano={20} />
              </button>
            </Fila>
          ))}
        </ul>
      )}
      {pasaron.length > 0 && (
        <>
          <button type="button" className="enlace sa-abrir" aria-expanded={conLasDeAntes} onClick={() => setConLasDeAntes(!conLasDeAntes)}>
            Citas de antes ({pasaron.length})
            <Icono nombre="abrir" tamano={18} grosor={2.4} />
          </button>
          {conLasDeAntes && (
            <ul className="sa-filas">
              {pasaron.map((c) => (
                <Fila key={c.id}>
                  <button type="button" className="sa-fila" onClick={() => cambiar(c)}>
                    <strong>{c.que}</strong>
                    {cuandoEs(c, hoy)}
                  </button>
                </Fila>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

/** Al salir de una cita, y solo si alguien puede anotar el gasto, se pregunta si costó algo. */
function Costo() {
  const { datos, hoy, abrir, conOtro } = useSalud();
  const conQue = useConQuePagar(CATEGORIA);
  const cita = conQue && porPagar(datos, hoy, horaDe(new Date()));
  if (!cita) return null;
  const alListo = (p: Pago) => {
    if (p.costo) conOtro(() => pagarCita(cita, p), 'El gasto quedó en Finanzas');
  };
  return (
    <Parrafo clase="sa-bajo sa-costo">
      ¿Costó algo la cita de {cita.que}?{' '}
      <button type="button" className="enlace" onClick={() => abrir({ que: 'costo', pago: { costo: 0, cuenta: conQue.ultima }, alListo })}>
        Anotar cuánto
      </button>
    </Parrafo>
  );
}

function LoQueToma() {
  const { datos, abrir } = useSalud();
  const yo = useRef<HTMLElement>(null);
  // Desde Inicio se llega a marcarlo: queda a la vista.
  useEffect(() => {
    if (alLlegar.enLoQueToma) yo.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    delete alLlegar.enLoQueToma;
  }, []);
  return (
    <section className="sa-parte" ref={yo}>
      <div className="sa-titulo">
        <h3>Lo que tomas</h3>
        <button type="button" className="enlace" onClick={() => abrir({ que: 'remedio' })}>
          Agregar
        </button>
      </div>
      {datos.remedios.length ? (
        <ul className="sa-filas">
          {datos.remedios.map((r) => (
            <UnRemedio key={r.id} r={r} />
          ))}
        </ul>
      ) : (
        <p className="sa-bajo">Si tomas algo todos los días, aquí lo marcas y te digo cuándo se está acabando.</p>
      )}
    </section>
  );
}

function UnRemedio({ r }: { r: Remedio }) {
  const { hoy, abrir, conOtro } = useSalud();
  const guardar = useGuardar({ seguidos: true });
  const hayMercado = useHayQuien('porComprar');
  const comprado = useCartelera('comprado');
  const esta = hayMercado ? pedida(r, comprado, hoy) : 'no';
  const lleva = llevaHoy(r, hoy);
  const listo = lleva >= r.alDia;
  const quedan = useContando(r.quedan ?? 0);
  const marcar = async () => {
    if ((await guardar(() => salud.cambiar((d) => tomar(d, r.id, hoy)))) && !listo) vibrar();
  };
  const compre = () => abrir({ que: 'compre', id: r.id });
  return (
    <Fila>
      <button type="button" role="checkbox" aria-checked={listo || (lleva ? 'mixed' : false)} className="sa-tomar" onClick={marcar}>
        <i aria-hidden>{listo || !lleva ? <Icono nombre="listo" tamano={18} grosor={3} /> : lleva}</i>
        <span>
          <strong>{r.nombre}</strong>
          {listo ? 'Listo por hoy' : lleva ? `Hoy llevas ${lleva} de ${r.alDia}` : comoSeToma(r)}
        </span>
      </button>
      <button type="button" className="sa-quedan" onClick={() => abrir({ que: 'remedio', id: r.id })} aria-label={`Cambiar ${r.nombre}${r.quedan === null ? '' : `. ${cuantasQuedan(r.quedan)}`}`}>
        {r.quedan === null ? <Icono nombre="lapiz" tamano={20} /> : cuantasQuedan(quedan)}
      </button>
      {(esta !== 'no' || seAcaba(r)) && (
        <Parrafo clase="sa-acaba">
          {esta === 'comprada' ? 'Ya lo compraste.' : esta === 'falta' && 'En tu lista de Mercado.'}
          {esta === 'no' && hayMercado && (
            <button type="button" className="enlace" onClick={() => conOtro(() => pedirEnMercado(r, hoy), `${r.nombre} quedó en tu lista de Mercado`)}>
              Pedir en Mercado
            </button>
          )}
          <button type="button" className="enlace" onClick={compre}>
            {esta === 'comprada' ? 'Sumar las nuevas' : 'Compré más'}
          </button>
        </Parrafo>
      )}
    </Fila>
  );
}

/** Lo que se alcanzó a escribir, si se cambió de pantalla antes de anotarlo. */
let aMedias = '';
/** Cuántas se ven sin abrir las demás. */
const SE_VEN = 4;

function LoQueSiente() {
  const { datos, hoy, abrir, cambiar } = useSalud();
  const [texto, setTexto] = useState(aMedias);
  const [todas, setTodas] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const escribir = (t: string) => setTexto((aMedias = t));
  const anotar = async (e: FormEvent) => {
    e.preventDefault();
    const que = enMayuscula(limpiar(texto));
    if (!que) return campo.current?.focus();
    if (!(await cambiar((d) => sentir(d, { fecha: hoy, que }), 'Quedó anotado para tu próxima cita'))) return;
    escribir('');
    campo.current?.blur();
  };
  const senti = datos.senti.toReversed();
  return (
    <section className="sa-parte">
      <h3>Lo que has sentido</h3>
      <form className="sa-escribe" onSubmit={anotar}>
        <input ref={campo} value={texto} onChange={(e) => escribir(e.target.value)} maxLength={LARGO.senti} placeholder="Me duele la rodilla al trotar" aria-label="Lo que sientes" enterKeyHint="done" autoComplete="off" autoCapitalize="sentences" />
        <button type="submit" className="boton boton-corto">
          Anotar
        </button>
      </form>
      {senti.length > 0 && (
        <ul className="sa-filas">
          {(todas ? senti : senti.slice(0, SE_VEN)).map((s) => (
            <Fila key={s.id}>
              <button type="button" className="sa-fila sa-sentido" onClick={() => abrir({ que: 'senti', id: s.id })}>
                {fechaCercana(s.fecha, hoy)}
                <strong>{s.que}</strong>
              </button>
            </Fila>
          ))}
        </ul>
      )}
      {!todas && senti.length > SE_VEN && (
        <button type="button" className="enlace sa-abrir" onClick={() => setTodas(true)}>
          Ver todo ({senti.length})
          <Icono nombre="abrir" tamano={18} grosor={2.4} />
        </button>
      )}
    </section>
  );
}

function EnEmergencia() {
  const { datos, abrir } = useSalud();
  const { sangre, alergias, eps, avisar, telefono } = datos.emergencia;
  const hay = conEmergencia(datos);
  return (
    <section className="sa-parte">
      <div className="sa-titulo">
        <h3>En una emergencia</h3>
        <button type="button" className="enlace" onClick={() => abrir({ que: 'emergencia' })}>
          {hay ? 'Cambiar' : 'Llenar'}
        </button>
      </div>
      {hay ? (
        <>
          <dl className="sa-datos">
            {[
              ['Sangre', sangre],
              ['Alergias', alergias],
              ['EPS', eps],
            ].map(
              ([que, es]) =>
                es && (
                  <div key={que}>
                    <dt>{que}</dt>
                    <dd>{es}</dd>
                  </div>
                ),
            )}
            {(avisar || telefono) && (
              <div>
                <dt>Avisar a</dt>
                <dd>
                  {avisar}
                  {telefono && (
                    <a href={`tel:${paraLlamar(telefono)}`} aria-label={`Llamar${avisar && ` a ${avisar}`}: ${telefono}`}>
                      <Icono nombre="telefono" tamano={18} />
                      {telefono}
                    </a>
                  )}
                </dd>
              </div>
            )}
          </dl>
          <p className="sa-pie">Con el celular bloqueado, nadie ve esto. Ponlo también en la información de emergencia de tu celular, que está en sus ajustes.</p>
        </>
      ) : (
        <p className="sa-bajo">Tu sangre, tus alergias, tu EPS y a quién avisar, para tenerlos a la mano.</p>
      )}
    </section>
  );
}
