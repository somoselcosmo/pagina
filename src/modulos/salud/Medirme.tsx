/* Medirme: cuándo toca otra vez, y qué se mide. */
import { diasEntre, mayuscula } from '../../base/fechas';
import Icono from '../../piezas/Icono';
import { useSalud } from './contexto';
import { cifra, diaMes, lasMedidas, porMedir, proxima, SOLA } from './cuentas';
import { Quieto } from './Dibujo';
import { Grande } from './piezas';
import { POSE } from './poses';
import { MEDIDA } from './textos';
import { IDS } from './tipos';

const CUADRO: [number, number] = [1.14, 1.02];

export default function Medirme() {
  const { datos, hoy, tapar } = useSalud();
  const cuando = proxima(datos.tomas);
  const dias = cuando ? diasEntre(hoy, cuando) : 0;
  const pares = lasMedidas(datos.tomas);
  // Si quedó a medias, lo primero es terminar.
  const faltan = porMedir(datos.tomas, hoy);
  /** En dos renglones; lo que falta, cada una en el suyo. */
  const grande = () => {
    if (faltan.length) return faltan.map((id, i, { length }) => `${i ? (i === length - 1 ? 'y ' : '') + SOLA[id] : mayuscula(SOLA[id])}${i < length - 2 ? ',' : ''}`);
    if (!cuando) return ['Cuatro', 'medidas'];
    if (dias <= 0) return [dias ? 'Ya' : 'Hoy', 'te toca'];
    const [dia, ...mes] = diaMes(cuando).split(' ');
    return [`El ${dia}`, mes.join(' ')];
  };
  const [pregunta, dice, boton] = faltan.length
    ? ['¿Qué me falta medir?', 'Lo que ya te mediste quedó guardado. Sigue cuando puedas.', 'Medir lo que falta']
    : !cuando
      ? ['Tu punto de partida', 'Son unos 15 minutos, y 10 son para descansar. En un mes las repites y ves qué cambió.', 'Medirme por primera vez']
      : ['¿Cuándo me mido otra vez?', 'Una vez al mes, siempre de la misma forma: así la comparación es justa.', dias > 0 ? 'Medirme otra vez hoy' : 'Medirme'];
  return (
    <>
      <h2 className="sa-pregunta">{pregunta}</h2>
      <Grande en={grande()} abre />
      <p className="sa-bajo">{dice}</p>
      <button type="button" className={`boton sa-medir${!faltan.length && dias > 0 ? ' boton-suave' : ''}`} onClick={() => tapar({ que: 'medicion', ids: faltan.length ? faltan : [...IDS] })}>
        {boton}
      </button>
      <ul className="sa-poses">
        {IDS.map((id) => {
          const { titulo, dura, unidad } = MEDIDA[id];
          const par = pares.find((p) => p.id === id);
          return (
            <li key={id}>
              <button type="button" onClick={() => tapar({ que: 'medicion', ids: [id] })} aria-label={`Medir solo: ${titulo}. ${dura}.${par ? ` La última, ${cifra(par.ahora)} ${unidad}` : ''}`}>
                <Quieto {...POSE[id]} cuadro={CUADRO} lineas={5} />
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
        })}
      </ul>
      <p className="sa-pie">Necesitas una silla sin brazos y un metro. Toca una medida para hacer solo esa.</p>
    </>
  );
}
