/* Sueño: si duermo lo suficiente, la noche que uno escoja, el historial y qué me ayuda. */
import { useEffect, useMemo, useState } from 'react';
import { ajustes } from '../../../base/ajustes';
import { useCajon } from '../../../base/cajon';
import { mayuscula, sumarDias } from '../../../base/fechas';
import { useLuzApagada } from '../../../base/tema';
import Icono from '../../../piezas/Icono';
import { acostarse, levantarse, sentir } from '../cambios';
import { alLlegar, useSalud } from '../contexto';
import { MANANAS, tocaPulso } from '../cuentas';
import { Fuente, Grande } from '../piezas';
import { INSOMNIO, SUENO_CDC } from '../textos';
import type { Noche } from '../tipos';
import { aMinutos, cualNoche, dura, enHoras, hm, las, lasBuenas, lasEnPunto, lasSiete, limiteDe, MINIMO, promedio, queAyuda, respuesta, sigueCansado } from './cuentas';
import DeNoche from './DeNoche';
import ElHabito from './ElHabito';
import Historial from './Historial';
import LaLuna from './LaLuna';
import { useSueno } from './useSueno';

const CANSADO = 'Duermo 7 horas o más y casi siempre amanezco cansado';
/** El pulso se toma antes de levantarse: horas después de despertar ya no se propone. */
const RECIEN = 180;
const CUAL_MANANA = ['', 'Es la primera de tres mañanas.', 'Es la segunda de tres mañanas.', 'Es la última de las tres mañanas.'];

export default function Sueno() {
  const { datos, abrir, cambiar } = useSalud();
  const { momento, noche } = useSueno();
  const semana = useSemana();
  useLuzApagada(momento === 'dormido');
  // Desde Inicio ya se dijo qué iba a hacer.
  useEffect(() => {
    const { meAcuesto, yaDesperte } = alLlegar;
    delete alLlegar.meAcuesto;
    delete alLlegar.yaDesperte;
    if (meAcuesto) void cambiar((d) => (d.acostado ? d : acostarse(d, Date.now())));
    else if (yaDesperte) abrir({ que: 'noche' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (momento === 'dormido') return <DeNoche noche={noche!} acostado />;
  if (momento === 'noche')
    return (
      <>
        <DeNoche noche={noche!} acostado={false} />
        <TusNoches />
        <ElHabito semana={semana} />
        <AlCielo />
      </>
    );
  if (momento === 'olvido')
    return (
      <>
        <h2 className="sa-pregunta">Te acostaste a {las(noche!.desde)}</h2>
        <Grande en={['¿A qué hora', 'despertaste?']} abre />
        <p className="sa-bajo">No quedó marcado, y no lo voy a inventar.</p>
        <div className="sa-empieza">
          <button type="button" className="boton" onClick={() => abrir({ que: 'noche' })}>
            Anotar esa noche
          </button>
          <button type="button" className="enlace" onClick={() => cambiar(levantarse, 'Esa noche no quedó anotada')}>
            No anotarla
          </button>
        </div>
        <TusNoches />
        <ElHabito semana={semana} />
        <AlCielo />
      </>
    );
  return datos.noches.length ? <DeDia /> : <SinNoches />;
}

/** La primera vez. */
function SinNoches() {
  const { datos, hoy, abrir } = useSalud();
  const { meta } = datos.sueno;
  return (
    <>
      <h2 className="sa-pregunta">¿Estoy durmiendo lo suficiente?</h2>
      <Grande en={respuesta([], meta)} abre />
      <p className="sa-bajo">Anota a qué hora te dormiste y a qué hora te despertaste. Con tres noches empiezo a contestarte.</p>
      <LaLuna fecha={hoy} dormi={-60} desperto={-60 + meta} meta={meta} quieta={0} dice="Así se va a ver tu noche" />
      <div className="sa-empieza">
        <button type="button" className="boton" onClick={() => abrir({ que: 'noche' })}>
          Anotar anoche
        </button>
      </div>
      <ElHabito semana={[]} />
      <p className="so-pie">Para adultos, lo recomendado son 7 horas o más.</p>
      <Fuente de={SUENO_CDC} />
    </>
  );
}

/** Las últimas siete anotadas, sin ir más atrás de una semana. */
function useSemana() {
  const { datos, hoy } = useSalud();
  return useMemo(() => datos.noches.filter((n) => n.fecha > sumarDias(hoy, -8) && n.fecha <= hoy).slice(-7), [datos.noches, hoy]);
}

function DeDia() {
  const { datos, hoy, abrir, tapar, cambiar } = useSalud();
  const { meta, levanta, ahora } = useSueno();
  const semana = useSemana();
  const anoche = semana.at(-1)?.fecha === hoy ? semana.at(-1) : undefined;
  const { mueve, temprano } = useMemo(() => queAyuda(datos, hoy), [datos, hoy]);
  const limite = limiteDe(datos.sueno);
  const manana = anoche && aMinutos(ahora) - anoche.desperto < RECIEN ? tocaPulso(datos.tomas, hoy) : 0;
  const contarlo = sigueCansado(datos.noches, hoy) && !datos.senti.some((s) => s.que === CANSADO && s.fecha > sumarDias(hoy, -90));
  const dice = respuesta(semana, meta);
  return (
    <>
      <h2 className="sa-pregunta">¿Estoy durmiendo lo suficiente?</h2>
      <Grande en={dice} abre key={dice.join()} />
      <p className="sa-bajo">
        {semana.length < MINIMO ? 'Con tres noches de esta semana te contesto.' : `${lasBuenas(semana, meta)} con ${enHoras(meta)} o más. En promedio, ${hm(Math.round(promedio(semana.map(dura))))}.`}{' '}
        <button type="button" className="enlace" onClick={() => abrir({ que: 'sueno' })}>
          Cambiar la meta
        </button>
      </p>

      {manana > 0 && manana <= MANANAS && (
        <div className="so-toca">
          <p>
            <strong>Hoy toca el pulso</strong>Antes de levantarte. {CUAL_MANANA[manana]}
          </p>
          <button type="button" className="boton boton-corto" onClick={() => tapar({ que: 'medicion', ids: ['pulso'] })}>
            Tomarlo
          </button>
        </div>
      )}

      {!anoche && (
        <div className="sa-empieza">
          <button type="button" className="boton" onClick={() => abrir({ que: 'noche' })}>
            Anotar anoche
          </button>
        </div>
      )}

      <TusNoches conLuna />
      <ElHabito semana={semana} />

      <section className="sa-parte">
        <h3>Qué te ayuda a dormir</h3>
        {mueve && (
          <div className="so-ayuda">
            <h4>El día que te mueves, duermes {mueve.con - mueve.sin} minutos más</h4>
            <Barra dice="Con ejercicio" min={mueve.con} cabe={mueve.con} yo />
            <Barra dice="Sin ejercicio" min={mueve.sin} cabe={mueve.con} />
          </div>
        )}
        {temprano && (
          <div className="so-ayuda">
            <h4>Si te duermes antes de {lasEnPunto(limite)}, amaneces descansado</h4>
            <Lunas dice={`Antes de ${lasEnPunto(limite)}`} noches={temprano.antes} />
            <Lunas dice="Después" noches={temprano.despues} />
            <p className="so-pie">Cada luna llena es una mañana en que amaneciste descansado.</p>
          </div>
        )}
        <p className="so-pie">
          {mueve || temprano ? 'Sale de tus últimas cuatro semanas. Puede ser casualidad: cada mes lo miro otra vez.' : 'Con unas dos semanas anotadas te digo si algo se nota.'}
        </p>
      </section>

      <AlCielo />

      <section className="sa-parte">
        <h3>Tu hora de dormirte</h3>
        <p className="so-dicho">
          Para dormir {enHoras(meta)} y levantarte a {las(levanta)}, duérmete antes de <b>{las(limite)}</b>.{' '}
          <button type="button" className="enlace" onClick={() => abrir({ que: 'sueno' })}>
            Cambiar
          </button>
        </p>
      </section>

      {contarlo && (
        <section className="sa-parte">
          <h3>Para contarle al médico</h3>
          <p className="so-dicho">
            Duermes lo suficiente y casi siempre amaneces cansado. Vale la pena contárselo.{' '}
            <button type="button" className="enlace" onClick={() => cambiar((d) => sentir(d, { fecha: hoy, que: CANSADO }), 'Quedó en Médico, en lo que has sentido')}>
              Anotarlo en Médico
            </button>
          </p>
        </section>
      )}
      <p className="so-pie">Si te cuesta dormir tres noches o más por semana, desde hace tres meses, cuéntaselo al médico.</p>
      <Fuente de={INSOMNIO} />
    </>
  );
}

/** La noche que se escoge en el historial, y el historial. Mientras se está por dormir arriba ya hay una luna, y de la escogida va solo lo que dice. */
function TusNoches({ conLuna }: { conLuna?: boolean }) {
  const { datos, hoy, abrir } = useSalud();
  const { ahora } = useSueno();
  const { meta } = datos.sueno;
  const noches = useMemo(() => datos.noches.filter((n) => n.fecha <= hoy), [datos.noches, hoy]);
  const [vista, setVista] = useState<string>();
  // Lo que se acaba de anotar o corregir es lo que se muestra.
  const [eran, setEran] = useState(noches);
  if (eran !== noches) {
    setEran(noches);
    const nueva = noches.findLast((n) => !eran.some((e) => e.fecha === n.fecha && e.dormi === n.dormi && e.desperto === n.desperto && e.amanecio === n.amanecio));
    if (nueva) setVista(nueva.fecha);
  }
  if (!noches.length) return null;
  const n = noches.find((x) => x.fecha === vista) ?? noches.at(-1)!;
  const falto = meta - dura(n);
  const cual = mayuscula(cualNoche(n.fecha, hoy)).replace('El ', 'Noche del ');
  const ultimaQuePaso = lasSiete(datos, hoy, ahora)[0];
  const suya = (
    <div className="so-renglon">
      <p>
        {!conLuna && `${cual}: ${hm(dura(n))}. `}
        {falto > 0 && `Faltaron ${hm(falto)}. `}
        {n.amanecio ? `Amaneciste ${n.amanecio}.` : '¿Cómo amaneciste?'}
      </p>
      <button type="button" className="enlace" onClick={() => abrir({ que: 'noche', fecha: n.fecha })}>
        {n.amanecio ? 'Corregir' : 'Decirlo'}
      </button>
    </div>
  );
  return (
    <>
      {conLuna && (
        <>
          <LaLuna fecha={n.fecha} dormi={n.dormi} desperto={n.desperto} meta={meta} dice={cual} />
          {suya}
        </>
      )}
      <Historial noches={noches} meta={meta} hoy={hoy} cual={n.fecha} alVer={setVista} yaPaso={(f) => f <= ultimaQuePaso} alAnotar={(f) => abrir({ que: 'noche', fecha: f })} />
      {!conLuna && suya}
      <p className="sa-dato">Dormirte y levantarte siempre a la misma hora, también los fines de semana, ayuda a dormir mejor.</p>
      <Fuente de={SUENO_CDC} />
    </>
  );
}

const Barra = ({ dice, min, cabe, yo }: { dice: string; min: number; cabe: number; yo?: boolean }) => (
  <div className={`no-barra${yo ? ' yo' : ''}`}>
    <p>
      <span>{dice}</span>
      <b>{hm(min)}</b>
    </p>
    <i style={{ width: `${(100 * min) / cabe}%` }} />
  </div>
);
/** Una luna por noche: llena si se amaneció descansado. */
function Lunas({ dice, noches }: { dice: string; noches: readonly Noche[] }) {
  const bien = noches.filter((n) => n.amanecio === 'descansado').length;
  return (
    <div className="no-barra">
      <p>
        <span>{dice}</span>
        <b>
          {bien} de {noches.length}
        </b>
      </p>
      <div className="no-lunas" aria-hidden="true">
        {noches.map((n, i) => (
          <i key={n.fecha} className={i < bien ? 'llena' : ''} />
        ))}
      </div>
    </div>
  );
}

/** A la pantalla de Ánimo que junta estas noches con el cielo de cada día. */
function AlCielo() {
  const { datos, irA } = useSalud();
  const conAnimo = useCajon(ajustes).modulos.includes('animo');
  if (!conAnimo || !datos.noches.length) return null;
  return (
    <button type="button" className="so-ir so-al-cielo" onClick={() => irA('animo', 'dormir')}>
      <Icono nombre="cometa" tamano={30} />
      <span>
        <strong>Dormir y mi cielo</strong>
        Si se te nota cuando duermes bien
      </span>
      <Icono nombre="adelante" tamano={18} grosor={2.4} />
    </button>
  );
}
