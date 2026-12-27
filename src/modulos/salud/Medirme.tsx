/* Medirme: cuándo toca otra vez, y qué se mide. */
import { diasEntre } from '../../base/fechas';
import Icono from '../../piezas/Icono';
import { useSalud } from './contexto';
import { cifra, diaMes, lasMedidas, proxima } from './cuentas';
import { Quieto } from './Dibujo';
import { Grande } from './piezas';
import { POSE } from './poses';
import { MEDIDA } from './textos';
import { IDS } from './tipos';

const CUADRO: [number, number] = [1.14, 1.02];

export default function Medirme() {
  const { datos, hoy, tapar } = useSalud();
  const cuando = proxima(datos.tomas);
  const falta = cuando ? diasEntre(hoy, cuando) : 0;
  const pares = lasMedidas(datos.tomas);
  const grande = () => {
    if (!cuando) return ['Cuatro', 'medidas'];
    if (falta <= 0) return [falta ? 'Ya' : 'Hoy', 'te toca'];
    const [dia, ...mes] = diaMes(cuando).split(' ');
    return [`El ${dia}`, mes.join(' ')];
  };
  return (
    <>
      <h2 className="sa-pregunta">{cuando ? '¿Cuándo me mido otra vez?' : 'Tu punto de partida'}</h2>
      <Grande en={grande()} abre />
      <p className="sa-bajo">{cuando ? 'Una vez al mes, siempre de la misma forma: así la comparación es justa.' : 'Son unos 15 minutos, y 10 son para descansar. En un mes las repites y ves qué cambió.'}</p>
      <button type="button" className={`boton sa-medir${falta > 0 ? ' boton-suave' : ''}`} onClick={() => tapar({ que: 'medicion', ids: [...IDS] })}>
        {!cuando ? 'Medirme por primera vez' : falta > 0 ? 'Medirme otra vez hoy' : 'Medirme'}
      </button>
      <ul className="sa-poses">
        {IDS.map((id) => {
          const par = pares.find((p) => p.id === id);
          return (
            <li key={id}>
              <button type="button" onClick={() => tapar({ que: 'medicion', ids: [id] })}>
                <Quieto {...POSE[id]} cuadro={CUADRO} lineas={5} />
                <span className="sa-pose-dice">
                  <span className="oculto">Medir solo: </span>
                  <strong>{MEDIDA[id].titulo}</strong>
                  {MEDIDA[id].dura}
                </span>
                {par ? (
                  <span className="sa-pose-va">
                    <span className="oculto">La última, </span>
                    <b>{cifra(par.ahora)}</b>
                    {MEDIDA[id].unidad}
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
