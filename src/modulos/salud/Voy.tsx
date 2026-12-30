/* Cómo voy: si estoy en mejor forma, la carrera contra mí y lo que me medí. */
import { useMemo } from 'react';
import { diasEntre } from '../../base/fechas';
import { enLista } from '../../base/formato';
import Carrera from './Carrera';
import { useSalud } from './contexto';
import { cifra, diaMes, haceCuanto, laDeAntes, lasMedidas, porMedir, proxima, respuesta, semanas, SOLA } from './cuentas';
import Medida from './Medida';
import { Grande } from './piezas';
import { enCincoDias } from './textos';
import { IDS } from './tipos';

export default function Voy() {
  const { datos, hoy, abrir, tapar } = useSalud();
  const { movs, tomas, meta } = datos;
  const { antes, ahora } = useMemo(() => {
    const l = semanas(movs, hoy);
    return { antes: laDeAntes(l, hoy), ahora: l.at(-1)!.dias };
  }, [movs, hoy]);
  const [r, pares, cuando] = [respuesta(tomas, hoy), lasMedidas(tomas), proxima(tomas)];
  const faltan = porMedir(tomas, hoy);
  const comparo = pares.some((p) => p.antes);
  const toca = !!cuando && !faltan.length && diasEntre(hoy, cuando) <= 0;
  const hace = haceCuanto(pares);
  const medirme = () => tapar({ que: 'medicion', ids: [...IDS] });
  return (
    <>
      <h2 className="sa-pregunta">¿Estoy en mejor forma que {r.que}?</h2>
      <Grande en={r.dice} abre key={r.dice.join()} />
      {!cuando && <p className="sa-bajo">Mídete hoy, son unos 15 minutos. En un mes te contesto.</p>}
      {toca && (
        <div className="sa-toca">
          <p className="sa-bajo">{cuando === hoy ? 'Hoy te toca medirte otra vez.' : `Te tocaba medirte otra vez el ${diaMes(cuando)}.`}</p>
          <button type="button" className="boton" onClick={medirme}>
            Medirme
          </button>
        </div>
      )}
      <div className="sa-titulo">
        <h3>Tu ejercicio</h3>
        <p>
          Meta de la semana: {cifra(meta)} minutos{!movs.length && `. ${enCincoDias(meta)} Caminar también cuenta.`}
        </p>
      </div>
      <Carrera antes={antes} ahora={ahora} meta={meta} />
      {pares.length ? (
        <>
          <div className="sa-titulo">
            <h3>{pares.length === IDS.length ? 'Las cuatro medidas' : 'Tus medidas'}</h3>
            <p>{comparo ? `Arriba, ${hace ? `hace ${hace}` : 'la de antes'}. Abajo, ${pares.every((p) => p.fecha === hoy) ? 'hoy' : 'la última'}.` : 'Tu punto de partida.'}</p>
          </div>
          <ul className="sa-medidas">
            {pares.map((p) => (
              <li key={p.id}>
                <Medida par={p} suelta={comparo && !p.antes} alTocar={() => abrir({ que: 'medida', id: p.id })} />
              </li>
            ))}
          </ul>
          {faltan.length > 0 ? (
            <div className="sa-pie sa-lo-que-falta">
              <p>
                Te {faltan.length === 1 ? 'falta' : 'faltan'} {enLista(faltan.map((id) => SOLA[id]))}.
              </p>
              <button type="button" className="boton" onClick={() => tapar({ que: 'medicion', ids: faltan })}>
                Medir lo que falta
              </button>
            </div>
          ) : (
            !toca && <p className="sa-pie">Te mides otra vez el {diaMes(cuando)}.</p>
          )}
        </>
      ) : (
        <div className="sa-empieza">
          <button type="button" className="boton" onClick={medirme}>
            Medirme por primera vez
          </button>
          <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'anotar' })}>
            Anotar lo que me moví hoy
          </button>
        </div>
      )}
    </>
  );
}
