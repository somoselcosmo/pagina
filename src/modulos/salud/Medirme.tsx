/* Pulso y fuerza: el pulso al despertar y en la cama, la fuerza a cualquier hora, y el cuerpo con el metro. Se abre desde Registros y desde Cómo voy. */
import { diasEntre, mayuscula } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import Icono from '../../piezas/Icono';
import { useSalud } from './contexto';
import { cifra, diaMes, FUERZA, lasMedidas, porMedir, proxima, SOLA } from './cuentas';
import { useQuiere } from './Cuerpo';
import { Quieto } from './Dibujo';
import { Grande } from './piezas';
import { POSE } from './poses';
import EnLaCama from './sueno/EnLaCama';
import { MEDIDA } from './textos';
import type { Id } from './tipos';
import { lasZonas } from './zonas';

const CUADRO: [number, number] = [1.14, 1.02];

export default function Medirme() {
  const { datos, hoy, tapar, ir } = useSalud();
  const { quiere } = useQuiere();
  const cuando = proxima(datos.tomas);
  const dias = cuando ? diasEntre(hoy, cuando) : 0;
  const pares = lasMedidas(datos.tomas);
  const zonas = lasZonas(datos.zonas, quiere, datos.cuerpo).length;
  // Si quedó a medias, lo primero es terminar.
  const [falta] = porMedir(datos.tomas, hoy);
  // El pulso ya, y la fuerza nunca: todavía no hay nada que repetir.
  const sinFuerza = !!cuando && !datos.tomas.some((t) => FUERZA.some((id) => t[id]));
  const mide = (...ids: Id[]) => tapar({ que: 'medicion', ids });
  const grande = () => {
    if (falta) return [mayuscula(SOLA[falta])];
    if (!cuando) return ['Tres', 'medidas'];
    if (sinFuerza) return ['Falta', 'la fuerza'];
    if (dias <= 0) return [dias ? 'Ya' : 'Hoy', 'te toca'];
    const [dia, ...mes] = diaMes(cuando).split(' ');
    return [`El ${dia}`, mes.join(' ')];
  };
  const [pregunta, dice] = falta
    ? ['¿Qué me falta medir?', 'Lo que ya te mediste quedó guardado. Sigue cuando puedas.']
    : cuando && !sinFuerza
      ? ['¿Cuándo me mido otra vez?', 'Una vez al mes, siempre de la misma forma: así la comparación es justa.']
      : ['Tu punto de partida', 'En un mes las repites y ves qué cambió.'];
  const renglon = (id: Id) => {
    const { titulo, dura, unidad } = MEDIDA[id];
    const par = pares.find((p) => p.id === id);
    return (
      <li key={id}>
        <button type="button" onClick={() => mide(id)} aria-label={`Medir solo: ${titulo}. ${dura}.${par ? ` La última, ${cifra(par.ahora)} ${unidad}` : ''}`}>
          {id === 'pulso' ? <EnLaCama /> : <Quieto {...POSE[id]} cuadro={CUADRO} lineas={5} />}
          <span className="sa-pose-dice">
            <strong>{titulo}</strong>
            {dura}
          </span>
          {par ? (
            <span className="sa-pose-va">
              <b>{cifra(par.ahora)}</b>
              {unidad}
            </span>
          ) : (
            <Icono nombre="adelante" tamano={18} grosor={2.4} />
          )}
        </button>
      </li>
    );
  };
  return (
    <>
      <h2 className="sa-pregunta">{pregunta}</h2>
      <Grande en={grande()} abre />
      <p className="sa-bajo">{dice}</p>
      <section className="sa-parte">
        <h3>Al despertar</h3>
        <p className="sa-bajo">El pulso, antes de levantarte. Tres mañanas seguidas, y vale el del medio.</p>
        <ul className="sa-poses so-en-la-cama">{renglon('pulso')}</ul>
      </section>
      <section className="sa-parte">
        <h3>A cualquier hora</h3>
        <p className="sa-bajo">Las dos de fuerza, de corrido. Son unos 3 minutos.</p>
        <ul className="sa-poses">{FUERZA.map(renglon)}</ul>
        <button type="button" className={`boton so-las-dos${!falta && !sinFuerza && dias > 0 ? ' boton-suave' : ''}`} onClick={() => (falta ? mide(falta) : mide(...FUERZA))}>
          {falta ? 'Medir la que falta' : !sinFuerza && dias > 0 ? 'Hacerlas otra vez hoy' : 'Hacer las dos'}
        </button>
      </section>
      <section className="sa-parte">
        <h3>Con el metro</h3>
        <p className="sa-bajo">Las zonas del cuerpo que quieras seguir. Tú las escoges.</p>
        <button type="button" className="so-ir" onClick={() => ir('cuerpo')}>
          <Quieto {...POSE.cintura} cuadro={CUADRO} lineas={5} />
          <span>
            <strong>Tu cuerpo</strong>
            {cuantos(zonas, 'zona', 'zonas')}
          </span>
          <Icono nombre="adelante" tamano={18} grosor={2.4} />
        </button>
      </section>
      <p className="sa-pie">Necesitas una silla sin brazos y un metro. Toca una medida para hacer solo esa.</p>
    </>
  );
}
