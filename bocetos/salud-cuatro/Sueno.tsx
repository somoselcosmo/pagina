/* Sueño: la respuesta, la noche que uno escoja, el historial y qué ayuda. */
import { useMemo, useState } from 'react';
import { mayuscula, sumarDias } from '../../src/base/fechas';
import { useLuzApagada } from '../../src/base/tema';
import { useSalud } from '../../src/modulos/salud/contexto';
import { Fuente, Grande } from '../../src/modulos/salud/piezas';
import { INSOMNIO } from '../../src/modulos/salud/textos';
import { cualNoche, dura, enHoras, hm, las, lasBuenas, lasEnPunto, limiteDe, promedio, queAyuda, respuesta } from '../../src/modulos/salud/sueno/cuentas';
import type { Noche } from '../../src/modulos/salud/tipos';
import Historial from './Historial';
import LaLuna from './LaLuna';

export type Rato = 'dia' | 'noche' | 'dormido';
export default function Sueno({ rato, setRato }: { rato: Rato; setRato: (r: Rato) => void }) {
  const { datos, hoy, abrir } = useSalud();
  const { noches, sueno } = datos;
  const { meta, levanta } = sueno;
  const limite = limiteDe(sueno);
  const [vista, setVista] = useState(hoy);
  useLuzApagada(rato === 'dormido');
  const semana = noches.filter((n) => n.fecha > sumarDias(hoy, -8) && n.fecha <= hoy).slice(-7);
  const { mueve, temprano } = useMemo(() => queAyuda(datos, hoy), [datos, hoy]);
  const n = noches.find((x) => x.fecha === vista) ?? noches.at(-1)!;

  if (rato !== 'dia') {
    const acostado = rato === 'dormido';
    return (
      <>
        <h2 className="sa-pregunta">{acostado ? 'Te acostaste a las 10:40' : '¿A qué hora me duermo?'}</h2>
        <Grande en={acostado ? ['Que', 'descanses'] : ['Antes de', las(limite)]} abre key={rato} />
        <p className="sa-bajo">{acostado ? 'Puedes apagar la pantalla. Cuando despiertes, toca «Ya desperté».' : `Así duermes ${enHoras(meta)} y te levantas a ${las(levanta)}.`}</p>
        <LaLuna fecha={sumarDias(hoy, 1)} dormi={-80} desperto={levanta} meta={meta} quieta={acostado ? 75 : 0} dice={acostado ? 'Esta noche' : `Si te duermes ya, son ${hm(levanta + 80)}`} />
        <div className="sa-empieza">
          <button type="button" className="boton" onClick={() => setRato(acostado ? 'dia' : 'dormido')}>{acostado ? 'Ya desperté' : 'Me voy a dormir'}</button>
          {acostado && <button type="button" className="enlace" onClick={() => setRato('noche')}>Todavía no me duermo</button>}
        </div>
      </>
    );
  }
  const dice = respuesta(semana, meta);
  const falto = meta - dura(n);
  return (
    <>
      <h2 className="sa-pregunta">¿Estoy durmiendo lo suficiente?</h2>
      <Grande en={dice} abre key={dice.join()} />
      <p className="sa-bajo">
        {lasBuenas(semana, meta)} con {enHoras(meta)} o más. En promedio, {hm(Math.round(promedio(semana.map(dura))))}.{' '}
        <button type="button" className="enlace" onClick={() => abrir({ que: 'sueno' })}>Cambiar la meta</button>
      </p>
      <LaLuna fecha={n.fecha} dormi={n.dormi} desperto={n.desperto} meta={meta} dice={mayuscula(cualNoche(n.fecha, hoy)).replace('El ', 'Noche del ')} />
      <div className="so-renglon">
        <p>{falto > 0 ? `Faltaron ${hm(falto)}. ` : ''}{n.amanecio ? `Amaneciste ${n.amanecio}.` : '¿Cómo amaneciste?'}</p>
        <button type="button" className="enlace" onClick={() => abrir({ que: 'noche', fecha: n.fecha })}>Corregir</button>
      </div>
      <Historial noches={noches} meta={meta} hoy={hoy} cual={n.fecha} alVer={setVista} />

      <section className="sa-parte">
        <h3>Qué te ayuda a dormir</h3>
        {mueve && (
          <div className="so-ayuda">
            <h4>El día que te mueves, duermes {mueve.con - mueve.sin} minutos más</h4>
            <Barra dice="Con ejercicio" cuanto={hm(mueve.con)} parte={1} yo />
            <Barra dice="Sin ejercicio" cuanto={hm(mueve.sin)} parte={mueve.sin / mueve.con} />
          </div>
        )}
        {temprano && (
          <div className="so-ayuda">
            <h4>Si te duermes antes de {lasEnPunto(limite)}, amaneces descansado</h4>
            <Lunas dice={`Antes de ${lasEnPunto(limite)}`} noches={temprano.antes} />
            <Lunas dice="Después" noches={temprano.despues} />
            <p className="so-pie">Una luna llena es una mañana en que amaneciste descansado.</p>
          </div>
        )}
        <p className="so-pie">Sale de tus últimas cuatro semanas. Puede ser casualidad: cada mes lo miro otra vez.</p>
      </section>

      <section className="sa-parte">
        <h3>Tu hora de dormirte</h3>
        <p className="so-dicho">Para dormir {enHoras(meta)} y levantarte a {las(levanta)}, duérmete antes de <b>{las(limite)}</b>.{' '}
          <button type="button" className="enlace" onClick={() => abrir({ que: 'sueno' })}>Cambiar</button></p>
      </section>
      <p className="so-pie">Si te cuesta dormir tres noches o más por semana, desde hace tres meses, cuéntaselo al médico.</p>
      <Fuente de={INSOMNIO} />
    </>
  );
}

const Barra = ({ dice, cuanto, parte, yo }: { dice: string; cuanto: string; parte: number; yo?: boolean }) => (
  <div className={`no-barra${yo ? ' yo' : ''}`}><p><span>{dice}</span><b>{cuanto}</b></p><i style={{ width: `${parte * 100}%` }} /></div>
);
function Lunas({ dice, noches }: { dice: string; noches: readonly Noche[] }) {
  const bien = noches.filter((n) => n.amanecio === 'descansado').length;
  return (
    <div className="no-barra"><p><span>{dice}</span><b>{bien} de {noches.length}</b></p>
      <div className="no-lunas" aria-hidden="true">{noches.map((n, i) => <i key={n.fecha} className={i < bien ? 'llena' : ''} />)}</div></div>
  );
}
