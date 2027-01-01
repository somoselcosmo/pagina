/* Dormir: si duermo lo suficiente, cómo fue anoche, noche por noche y qué me ayuda. */
import { useEffect, useMemo } from 'react';
import { ajustes } from '../../../base/ajustes';
import { useCajon } from '../../../base/cajon';
import { sumarDias } from '../../../base/fechas';
import { useLuzApagada } from '../../../base/tema';
import Icono from '../../../piezas/Icono';
import { acostarse, levantarse, sentir } from '../cambios';
import { alLlegar, useSalud } from '../contexto';
import { MANANAS, tocaPulso } from '../cuentas';
import { Fuente, Grande } from '../piezas';
import { INSOMNIO, SUENO_CDC } from '../textos';
import { aMinutos, dura, enHoras, hm, las, lasBuenas, lasEnPunto, limiteDe, MINIMO, promedio, queAyuda, respuesta, sigueCansado } from './cuentas';
import DeNoche from './DeNoche';
import ElHabito from './ElHabito';
import LaNoche from './LaNoche';
import Noches from './Noches';
import PorDormir from './PorDormir';
import { Amanece, Dura } from './SiNo';
import { useSueno } from './useSueno';

const CANSADO = 'Duermo 7 horas o más y casi siempre amanezco cansado';
/** El pulso se toma antes de levantarse: horas después de despertar ya no se propone. */
const RECIEN = 180;
const CUAL_MANANA = ['', 'Es la primera de tres mañanas.', 'Es la segunda de tres mañanas.', 'Es la última de las tres mañanas.'];

export default function Dormir() {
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
        <NochePorNoche />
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
        <NochePorNoche />
        <ElHabito semana={semana} />
        <AlCielo />
      </>
    );
  return datos.noches.length ? <DeDia /> : <SinNoches />;
}

/** La primera vez. */
function SinNoches() {
  const { datos, abrir } = useSalud();
  const { meta } = datos.sueno;
  return (
    <>
      <h2 className="sa-pregunta">¿Estoy durmiendo lo suficiente?</h2>
      <Grande en={respuesta([], meta)} abre />
      <p className="sa-bajo">Anota a qué hora te dormiste y a qué hora te despertaste. Con tres noches empiezo a contestarte.</p>
      <PorDormir de={-60} a={-60 + meta} meta={meta} vacia />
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

      {anoche ? (
        <>
          <LaNoche key={`${anoche.dormi} ${anoche.desperto} ${anoche.amanecio}`} n={anoche} meta={meta} dice="Anoche" />
          <div className="so-renglon">
            <p>{anoche.amanecio ? `Amaneciste ${anoche.amanecio}.` : '¿Cómo amaneciste?'}</p>
            <button type="button" className="enlace" onClick={() => abrir({ que: 'noche', fecha: hoy })}>
              {anoche.amanecio ? 'Corregir' : 'Decirlo'}
            </button>
          </div>
        </>
      ) : (
        <div className="sa-empieza">
          <button type="button" className="boton" onClick={() => abrir({ que: 'noche' })}>
            Anotar anoche
          </button>
        </div>
      )}

      <NochePorNoche />
      <ElHabito semana={semana} />

      <section className="sa-parte">
        <h3>Qué te ayuda a dormir</h3>
        {mueve && (
          <div className="so-ayuda">
            <h4>El día que te mueves, duermes {mueve.con - mueve.sin} minutos más</h4>
            <Dura dice="Con ejercicio" min={mueve.con} cabe={mueve.con} clase="yo" />
            <Dura dice="Sin ejercicio" min={mueve.sin} cabe={mueve.con} clase="otro" />
          </div>
        )}
        {temprano && (
          <div className="so-ayuda">
            <h4>Si te duermes antes de {lasEnPunto(limite)}, amaneces descansado</h4>
            <Amanece dice={`Antes de ${lasEnPunto(limite)}`} noches={temprano.antes} clase="yo" />
            <Amanece dice="Después" noches={temprano.despues} clase="otro" />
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

function NochePorNoche() {
  const { datos, hoy, abrir } = useSalud();
  const semana = useSemana();
  const { meta } = datos.sueno;
  if (!semana.length) return null;
  const horas = semana.map((n) => n.dormi);
  const [primera, ultima] = [Math.min(...horas), Math.max(...horas)];
  return (
    <section className="sa-parte">
      <h3>Noche por noche</h3>
      <p className="sa-bajo">
        {primera === ultima ? `Te dormiste a ${las(primera)}.` : `Te dormiste entre ${las(primera)} y ${las(ultima)}.`}
        {semana.some((n) => dura(n) < meta) && ` Los puntos son lo que faltó para las ${enHoras(meta)}.`}
      </p>
      <Noches noches={semana} meta={meta} hoy={hoy} alTocar={(n) => abrir({ que: 'noche', fecha: n.fecha })} />
      <p className="sa-dato">Dormirte y levantarte siempre a la misma hora, también los fines de semana, ayuda a dormir mejor.</p>
      <Fuente de={SUENO_CDC} />
    </section>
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
