/* Dormir: si duermo lo suficiente, cómo fue anoche, noche por noche y qué me ayuda. */
import { sumarDias } from '../../src/base/fechas';
import { useSalud } from '../../src/modulos/salud/contexto';
import { Fuente, Grande } from '../../src/modulos/salud/piezas';
import { useSueno } from './contexto';
import { dura, hm, las, lasBuenas, lasEnPunto, MINIMO, promedio, respuesta, type Noche } from './cuentas';
import DeNoche from './DeNoche';
import LaNoche from './LaNoche';
import Noches from './Noches';
import PorDormir from './PorDormir';
import { Amanece, Dura } from './SiNo';

export const CDC = ['CDC de Estados Unidos', 'https://www.cdc.gov/sleep/about/index.html'] as const;
export const enHoras = (meta: number) => hm(meta).replace(/ h$/, ' horas');
/** Con menos noches que estas en cada grupo, no se dice qué ayuda. Tampoco si la diferencia es pequeña: menos de 15 minutos, o de una noche de cada cuatro. */
const [POCAS, MINUTOS, PARTE] = [5, 15, 0.25];

export default function Dormir() {
  const { noches, meta, levanta, momento, mostrar, tocaElPulso, noSePuede } = useSueno();
  const { hoy, datos } = useSalud();
  const semana = noches.filter((n) => n.fecha > sumarDias(hoy, -8)).slice(-7);
  const anoche = noches.at(-1)?.fecha === hoy ? noches.at(-1) : undefined;
  if (momento !== 'dia') return <DeNoche />;
  if (!noches.length)
    return (
      <>
        <h2 className="sa-pregunta">¿Estoy durmiendo lo suficiente?</h2>
        <Grande en={respuesta([], meta)} abre />
        <p className="sa-bajo">Anota a qué hora te dormiste y a qué hora te despertaste. Con tres noches empiezo a contestarte.</p>
        <PorDormir de={-60} a={-60 + meta} meta={meta} vacia />
        <div className="sa-empieza">
          <button type="button" className="boton" onClick={() => mostrar({ que: 'noche' })}>Anotar anoche</button>
        </div>
        <p className="so-pie">Para adultos, lo recomendado son 7 horas o más.</p>
        <Fuente de={CDC} />
      </>
    );
  const ultimas = noches.slice(-28);
  const movio = new Set(datos.movs.map((m) => m.fecha));
  const parte = (si: (n: Noche) => boolean) => [ultimas.filter(si), ultimas.filter((n) => !si(n))] as const;
  const [con, sin] = parte((n) => movio.has(sumarDias(n.fecha, -1)));
  // La hora límite: para dormir la meta y levantarse a la hora de siempre.
  const limite = levanta - meta;
  const [temprano, tarde] = parte((n) => n.dormi < limite);
  const alcanza = (...l: (readonly Noche[])[]) => l.every((x) => x.length >= POCAS);
  const [siMueve, siNo] = [con, sin].map((l) => Math.round(promedio(l.map(dura))));
  const mas = siMueve - siNo;
  const [bien, menos] = [temprano, tarde].map((l) => l.filter((n) => n.amanecio === 'descansado').length / Math.max(1, l.length));
  const ayudan = [alcanza(con, sin) && mas >= MINUTOS, alcanza(temprano, tarde) && bien - menos >= PARTE];
  const horas = semana.map((n) => n.dormi);
  return (
    <>
      <h2 className="sa-pregunta">¿Estoy durmiendo lo suficiente?</h2>
      <Grande en={respuesta(semana, meta)} abre key={respuesta(semana, meta).join()} />
      <p className="sa-bajo">
        {semana.length < MINIMO ? 'Con tres noches empiezo a contestarte.' : `${lasBuenas(semana, meta)} con ${enHoras(meta)} o más. En promedio, ${hm(Math.round(promedio(semana.map(dura))))}.`}{' '}
        <button type="button" className="enlace" onClick={() => mostrar({ que: 'meta' })}>Cambiar la meta</button>
      </p>

      {tocaElPulso && anoche && (
        <div className="so-toca">
          <p><strong>Hoy toca el pulso</strong>Antes de levantarte. Es la primera de tres mañanas.</p>
          <button type="button" className="boton boton-corto" onClick={() => noSePuede('En el boceto no se mide')}>Tomarlo</button>
        </div>
      )}

      {anoche ? (
        <>
          <LaNoche key={`${anoche.dormi} ${anoche.desperto} ${anoche.amanecio}`} n={anoche} meta={meta} dice="Anoche" />
          <div className="so-renglon">
            <p>{anoche.amanecio ? `Amaneciste ${anoche.amanecio === 'normal' ? 'normal' : anoche.amanecio}.` : '¿Cómo amaneciste?'}</p>
            <button type="button" className="enlace" onClick={() => mostrar({ que: 'noche', de: anoche })}>Corregir</button>
          </div>
        </>
      ) : (
        <div className="sa-empieza"><button type="button" className="boton" onClick={() => mostrar({ que: 'noche' })}>Anotar anoche</button></div>
      )}

      <section className="sa-parte">
        <h3>Noche por noche</h3>
        <p className="sa-bajo">Te dormiste entre {las(Math.min(...horas))} y {las(Math.max(...horas))}. Los puntos son lo que faltó para las {enHoras(meta)}.</p>
        <Noches noches={semana} meta={meta} hoy={hoy} alTocar={(n) => mostrar({ que: 'noche', de: n })} />
        <p className="sa-dato">Dormirte y levantarte siempre a la misma hora, también los fines de semana, ayuda a dormir mejor.</p>
        <Fuente de={CDC} />
      </section>

      <section className="sa-parte">
        <h3>Qué te ayuda a dormir</h3>
        {ayudan[0] && (
          <div className="so-ayuda">
            <h4>El día que te mueves, duermes {mas} minutos más</h4>
            <Dura dice="Con ejercicio" min={siMueve} cabe={siMueve} clase="yo" />
            <Dura dice="Sin ejercicio" min={siNo} cabe={siMueve} clase="otro" />
          </div>
        )}
        {ayudan[1] && (
          <div className="so-ayuda">
            <h4>Si te duermes antes de {lasEnPunto(limite)}, amaneces descansado</h4>
            <Amanece dice={`Antes de ${lasEnPunto(limite)}`} noches={temprano} clase="yo" />
            <Amanece dice="Después" noches={tarde} clase="otro" />
          </div>
        )}
        <p className="so-pie">{ayudan.some(Boolean) ? 'Sale de tus últimas cuatro semanas. Puede ser casualidad: cada mes lo miro otra vez.' : 'Con unas dos semanas anotadas te digo si algo se nota.'}</p>
      </section>

      <section className="sa-parte">
        <h3>Tu hora de dormirte</h3>
        <p className="so-dicho">
          Para dormir {enHoras(meta)} y levantarte a {las(levanta)}, duérmete antes de <b>{las(limite)}</b>.{' '}
          <button type="button" className="enlace" onClick={() => mostrar({ que: 'meta' })}>Cambiar</button>
        </p>
      </section>
    </>
  );
}
