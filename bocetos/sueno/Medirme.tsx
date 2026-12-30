/* Medirme, como quedaría: el pulso al despertar y en la cama, la fuerza a cualquier hora, y el cuerpo con el metro. Cuelga de Cómo voy. */
import { diasEntre } from '../../src/base/fechas';
import { useSalud } from '../../src/modulos/salud/contexto';
import { cifra, diaMes, lasMedidas, proxima } from '../../src/modulos/salud/cuentas';
import { Quieto } from '../../src/modulos/salud/Dibujo';
import { curva } from '../../src/modulos/salud/figura';
import { Grande } from '../../src/modulos/salud/piezas';
import { POSE } from '../../src/modulos/salud/poses';
import { MEDIDA } from '../../src/modulos/salud/textos';
import type { Id } from '../../src/modulos/salud/tipos';
import Icono from '../../src/piezas/Icono';
import { useSueno } from './contexto';
import { Acostado } from './LaNoche';
import { cobija } from './noche';

const CUADRO: [number, number] = [1.14, 1.02];
const [ANCHO, ALTO, PISO] = [96, 80, 55];
const TAPA = cobija({ hasta: 1.12, cuantas: 6 });

/** En la cama, tapado hasta el pecho, con el corazón latiendo. */
const EnLaCama = () => (
  <svg className="sa-quieto" viewBox={`0 0 ${ANCHO} ${PISO + 1}`} aria-hidden="true">
    <Acostado alto={ALTO} x={5} piso={PISO} late>
      <path className="so-tapa" d={`${curva(TAPA.borde, ALTO, 5, PISO)}Z`} />
      <path className="so-cobija" d={[...TAPA.lineas, TAPA.doblez].map((l) => curva(l, ALTO, 5, PISO)).join('')} />
    </Acostado>
  </svg>
);

export default function Medirme() {
  const { datos, hoy, tapar } = useSalud();
  const { zonas, verCuerpo } = useSueno();
  const cuando = proxima(datos.tomas);
  const dias = diasEntre(hoy, cuando);
  const pares = lasMedidas(datos.tomas);
  const [dia, ...mes] = diaMes(cuando).split(' ');
  const mide = (...ids: Id[]) => tapar({ que: 'medicion', ids });
  const renglon = (id: Id, dura: string) => {
    const { titulo, unidad } = MEDIDA[id];
    const n = cifra(pares.find((p) => p.id === id)!.ahora);
    return (
      <li key={id}>
        <button type="button" onClick={() => mide(id)} aria-label={`Medir solo: ${titulo}. ${dura}. La última, ${n} ${unidad}`}>
          {id === 'pulso' ? <EnLaCama /> : <Quieto {...POSE[id]} cuadro={CUADRO} lineas={5} />}
          <span className="sa-pose-dice"><strong>{titulo}</strong>{dura}</span>
          <span className="sa-pose-va"><b>{n}</b>{unidad}</span>
        </button>
      </li>
    );
  };
  return (
    <>
      <h2 className="sa-pregunta">¿Cuándo me mido otra vez?</h2>
      <Grande en={dias > 0 ? [`El ${dia}`, mes.join(' ')] : [dias ? 'Ya' : 'Hoy', 'te toca']} abre />
      <p className="sa-bajo">Una vez al mes, siempre de la misma forma: así la comparación es justa.</p>
      <section className="sa-parte">
        <h3>Al despertar</h3>
        <p className="sa-bajo">El pulso, antes de levantarte. Tres mañanas seguidas, y vale el del medio.</p>
        <ul className="sa-poses so-en-la-cama">{renglon('pulso', '30 segundos')}</ul>
      </section>
      <section className="sa-parte">
        <h3>A cualquier hora</h3>
        <p className="sa-bajo">Las dos de fuerza, de corrido. Son unos 3 minutos.</p>
        <ul className="sa-poses">{(['silla', 'plancha'] as const).map((id) => renglon(id, MEDIDA[id].dura))}</ul>
        <button type="button" className={`boton so-las-tres${dias > 0 ? ' boton-suave' : ''}`} onClick={() => mide('silla', 'plancha')}>{dias > 0 ? 'Hacerlas otra vez hoy' : 'Hacer las dos'}</button>
      </section>
      <section className="sa-parte">
        <h3>Con el metro</h3>
        <p className="sa-bajo">Las zonas del cuerpo que quieras seguir. Tú las escoges.</p>
        <button type="button" className="so-ir" onClick={verCuerpo}>
          <Quieto {...POSE.cintura} cuadro={CUADRO} lineas={5} />
          <span><strong>Tu cuerpo</strong>{zonas.length} {zonas.length === 1 ? 'zona' : 'zonas'}</span>
          <Icono nombre="adelante" tamano={18} grosor={2.4} />
        </button>
      </section>
      <p className="sa-pie">Necesitas una silla sin brazos y un metro. Toca una medida para hacer solo esa.</p>
    </>
  );
}
