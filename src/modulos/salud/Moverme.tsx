/* Moverme: empezar ahora, lo que hice esta semana, semana por semana y qué tiene que ver con la comida. */
import { useMemo } from 'react';
import { useCartelera } from '../cartelera';
import { ACTIVIDADES } from './actividades';
import Comida from './Comida';
import { arrancar } from './cambios';
import { useSalud } from './contexto';
import { cifra, diasDeEsta, lunesDe, minutos, semanas as lasSemanas } from './cuentas';
import Escena from './Escena';
import Hechos from './Hechos';
import { Chips, Fuente, Grande, Reloj } from './piezas';
import { QUE } from './ques';
import Semanas from './Semanas';
import { UN_DIA } from './textos';
import { QUES } from './tipos';

export default function Moverme() {
  const { datos, hoy, que, setQue, abrir, tapar, cambiar } = useSalud();
  const { movs, meta, marcha } = datos;
  const semanas = useMemo(() => lasSemanas(movs, hoy), [movs, hoy]);
  const llevo = minutos(semanas.at(-1)!.dias);
  const suyos = useMemo(() => movs.filter((m) => m.fecha >= lunesDe(hoy) && m.fecha <= hoy).toReversed(), [movs, hoy]);
  const plan = useCartelera('planDeEjercicio')?.[0]?.dias ?? 0;
  const van = diasDeEsta(movs, hoy);
  const empezar = async () => {
    if (await cambiar((d) => (d.marcha ? d : arrancar(d, que, Date.now())))) tapar({ que: 'marcha' });
  };
  return (
    <>
      <Grande en={[`${cifra(llevo)} min`]} />
      <p className="sa-bajo">
        {llevo > meta ? `Esta semana, ${cifra(llevo - meta)} más que tu meta.` : llevo === meta ? 'Esta semana. Justo tu meta.' : `Esta semana. Te ${meta - llevo === 1 ? 'falta 1' : `faltan ${cifra(meta - llevo)}`} para la meta.`}{' '}
        <button type="button" className="enlace" onClick={() => abrir({ que: 'meta' })}>
          Cambiar la meta
        </button>
      </p>

      {plan > 0 && (
        <p className="sa-bajo sa-plan">
          {van >= plan ? `Ya hiciste los ${plan === 1 ? '' : `${plan} `}días de tu plan.` : `Tu plan es de ${plan} ${plan === 1 ? 'día' : 'días'} por semana. ${van ? `${van === 1 ? 'Va' : 'Van'} ${van}.` : 'Todavía no va ninguno.'}`}
        </p>
      )}

      <section className="sa-ahora">
        <Escena que={ACTIVIDADES[marcha?.que ?? que]} alto={132} en={0.46} />
        {marcha ? (
          <>
            <p className="sa-vas">
              {QUE[marcha.que].nombre}: {marcha.corre ? 'vas en' : 'en pausa, con'}{' '}
              <b>
                <Reloj marcha={marcha} />
              </b>
            </p>
            <button type="button" className="boton" onClick={() => tapar({ que: 'marcha' })}>
              Volver al cronómetro
            </button>
          </>
        ) : (
          <>
            <Chips titulo="Qué vas a hacer" opciones={QUES.map((q) => [q, QUE[q].nombre] as const)} valor={que} alCambiar={setQue} />
            <button type="button" className="boton" onClick={empezar}>
              Empezar ahora
            </button>
          </>
        )}
      </section>

      <section className="sa-parte">
        <h3>Lo que hiciste esta semana</h3>
        {suyos.length ? <Hechos movs={suyos} /> : <p className="sa-bajo">Aquí va quedando lo que hagas. Si ya te moviste hoy, toca Anotar.</p>}
        {suyos.some((m) => m.fecha === hoy && m.min && m.como !== 'suave') && (
          <>
            <p className="sa-dato">Lo de hoy ya sirve: una sola sesión ayuda a dormir mejor y baja la ansiedad.</p>
            <Fuente de={UN_DIA} />
          </>
        )}
      </section>

      {semanas.length > 1 && (
        <section className="sa-parte">
          <h3>Semana por semana</h3>
          <p className="sa-bajo">Toca una para ver qué hiciste.</p>
          <Semanas semanas={semanas} meta={meta} />
        </section>
      )}

      <Comida />
    </>
  );
}
