/* Cómo voy: si estoy en mejor forma, la carrera contra mí, lo que duermo y lo que me medí. Después, semana por semana, y lo que tiene que ver con la comida. */
import { useMemo } from 'react';
import { diasEntre } from '../../base/fechas';
import { enLista } from '../../base/formato';
import Icono from '../../piezas/Icono';
import { useCartelera } from '../cartelera';
import Carrera from './Carrera';
import Comida from './Comida';
import { alLlegar, useSalud } from './contexto';
import { cifra, diaMes, diasDeEsta, haceCuanto, laDeAntes, lasMedidas, porMedir, proxima, respuesta, semanas as lasSemanas, SOLA } from './cuentas';
import { useQuiere } from './Cuerpo';
import { Quieto } from './Dibujo';
import Medida, { Queda } from './Medida';
import { Grande } from './piezas';
import { POSE } from './poses';
import Semanas from './Semanas';
import { compara } from './sueno/cuentas';
import DosBarras from './sueno/DosBarras';
import { enCincoDias } from './textos';
import { IDS } from './tipos';
import { comoVan, cuenta, lasZonas } from './zonas';

const CUADRO: [number, number] = [1.14, 1.02];

export default function Voy() {
  const { datos, hoy, abrir, tapar, ir } = useSalud();
  const { quiere } = useQuiere();
  const { movs, tomas, meta } = datos;
  const { semanas, antes, ahora } = useMemo(() => {
    const l = lasSemanas(movs, hoy);
    return { semanas: l, antes: laDeAntes(l, hoy), ahora: l.at(-1)!.dias };
  }, [movs, hoy]);
  const plan = useCartelera('planDeEjercicio')?.[0]?.dias ?? 0;
  const van = diasDeEsta(movs, hoy);
  const [r, pares, cuando] = [respuesta(tomas, hoy), lasMedidas(tomas), proxima(tomas)];
  const faltan = porMedir(tomas, hoy);
  const comparo = pares.some((p) => p.antes);
  const toca = !!cuando && !faltan.length && diasEntre(hoy, cuando) <= 0;
  const hace = haceCuanto(pares);
  const sueno = compara(datos.noches, hoy);
  const cuerpo = cuenta(quiere || 'mantener', comoVan(datos.cuerpo), lasZonas(datos.zonas, quiere, datos.cuerpo));
  return (
    <>
      <h2 className="sa-pregunta">¿Estoy en mejor forma que {r.que}?</h2>
      <Grande en={r.dice} abre key={r.dice.join()} />
      {!cuando && <p className="sa-bajo">Mídete hoy, son unos minutos. En un mes te contesto.</p>}
      {toca && (
        <div className="sa-toca">
          <p className="sa-bajo">{cuando === hoy ? 'Hoy te toca medirte otra vez.' : `Te tocaba medirte otra vez el ${diaMes(cuando)}.`}</p>
          <button type="button" className="boton" onClick={() => ir('medir')}>
            Medirme
          </button>
        </div>
      )}
      <div className="sa-titulo">
        <h3>Tu ejercicio</h3>
        <p>
          Meta de la semana: {cifra(meta)} minutos{!movs.length && `. ${enCincoDias(meta)} Caminar también cuenta.`}{' '}
          <button type="button" className="enlace" onClick={() => abrir({ que: 'meta' })}>
            Cambiar la meta
          </button>
        </p>
      </div>
      <Carrera antes={antes} ahora={ahora} meta={meta} />
      {plan > 0 && (
        <p className="sa-bajo sa-plan">
          {van >= plan ? `Ya hiciste los ${plan === 1 ? '' : `${plan} `}días de tu plan.` : `Tu plan es de ${plan} ${plan === 1 ? 'día' : 'días'} por semana. ${van ? `${van === 1 ? 'Va' : 'Van'} ${van}.` : 'Todavía no va ninguno.'}`}
        </p>
      )}
      {(sueno || movs.length > 0 || datos.noches.length > 0) && (
        <>
          <div className="sa-titulo">
            <h3>Tu sueño</h3>
            <p>Lo que duermes por noche</p>
          </div>
          {sueno ? (
            <ul className="sa-medidas">
              <li>
                <button type="button" className="sa-medida" onClick={() => ir('dormir')}>
                  <span className="sa-medida-dice">
                    <strong>{sueno.dice}</strong>
                    <Queda queda={sueno.queda} />
                    <span>En promedio, las últimas dos semanas</span>
                  </span>
                  <DosBarras antes={sueno.antes} ahora={sueno.ahora} dice={['Hace un mes', 'Ahora']} />
                </button>
              </li>
            </ul>
          ) : (
            <div className="so-renglon">
              <p>{datos.noches.length ? 'En un mes te digo si duermes más.' : 'Todavía no sé cuánto duermes.'}</p>
              <button type="button" className="enlace" onClick={() => (datos.noches.length ? ir('dormir') : abrir({ que: 'noche' }))}>
                {datos.noches.length ? 'Ver' : 'Anotar anoche'}
              </button>
            </div>
          )}
        </>
      )}
      {pares.length ? (
        <>
          <div className="sa-titulo">
            <h3>{pares.length === IDS.length ? 'Las tres medidas' : 'Tus medidas'}</h3>
            <p>{comparo ? `Arriba, ${hace ? `hace ${hace}` : 'la de antes'}. Abajo, ${pares.every((p) => p.fecha === hoy) ? 'hoy' : 'la última'}.` : 'Tu punto de partida.'}</p>
          </div>
          <ul className="sa-medidas">
            {pares.map((p) => (
              <li key={p.id}>
                <Medida par={p} suelta={comparo && !p.antes} alTocar={() => abrir({ que: 'medida', id: p.id })} />
              </li>
            ))}
          </ul>
          {faltan.length > 0 && (
            <div className="sa-pie sa-lo-que-falta">
              <p>
                Te {faltan.length === 1 ? 'falta' : 'faltan'} {enLista(faltan.map((id) => SOLA[id]))}.
              </p>
              <button type="button" className="boton" onClick={() => tapar({ que: 'medicion', ids: faltan })}>
                Medir lo que falta
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="sa-empieza">
          <button type="button" className="boton" onClick={() => ir('medir')}>
            Medirme por primera vez
          </button>
          <button
            type="button"
            className="boton boton-suave"
            onClick={() => {
              alLlegar.escribir = true;
              ir('registros');
            }}
          >
            Anotar lo que me moví hoy
          </button>
        </div>
      )}
      <div className="so-puertas">
        <button type="button" className="so-ir" onClick={() => ir('cuerpo')}>
          <Quieto {...POSE.cintura} cuadro={CUADRO} lineas={5} />
          <span>
            <strong>Tu cuerpo</strong>
            {cuerpo.corto}
          </span>
          <Icono nombre="adelante" tamano={18} grosor={2.4} />
        </button>
        {cuando && (
          <button type="button" className="so-ir" onClick={() => ir('medir')}>
            <Quieto {...POSE.silla} cuadro={CUADRO} lineas={5} />
            <span>
              <strong>Pulso y fuerza</strong>
              {!datos.tomas.some((t) => t.silla || t.plancha) ? 'Falta la fuerza' : diasEntre(hoy, cuando) <= 0 ? 'Ya te toca' : `Otra vez el ${diaMes(cuando)}`}
            </span>
            <Icono nombre="adelante" tamano={18} grosor={2.4} />
          </button>
        )}
      </div>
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
