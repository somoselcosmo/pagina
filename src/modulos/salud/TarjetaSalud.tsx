import { useMemo } from 'react';
import { useCajon } from '../../base/cajon';
import { aLaHora } from '../../base/cuando';
import { diasEntre, sumarDias } from '../../base/fechas';
import { useContando, useLoVisto } from '../../base/movimiento';
import TarjetaModulo from '../../piezas/TarjetaModulo';
import { cifra, laDeAntes, minutos, proxima, respuesta, semanas } from './cuentas';
import { conPunto } from './consulta';
import { cuerpo } from './cuerpo';
import { salud } from './datos';
import { Quieto } from './Dibujo';
import { Reloj } from './piezas';
import { QUE } from './ques';

const [ANTES, AHORA, PARADO] = [cuerpo(0, 1), cuerpo(0.43, 2), cuerpo(0, 0)];
const [CHICO, GRANDE]: [number, number][] = [
  [0.62, 1.04],
  [0.72, 1.04],
];

/** Lo de Salud que se ve en Inicio: cuánto va en la semana y si está en mejor forma. */
export default function TarjetaSalud({ hoy, ...botones }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const { movs, tomas, meta, marcha, citas } = useCajon(salud);
  const l = useMemo(() => semanas(movs, hoy), [movs, hoy]);
  const llevo = minutos(l.at(-1)!.dias);
  const cuenta = useContando(llevo, useLoVisto('salud', llevo));
  const r = respuesta(tomas, hoy);
  const cuando = proxima(tomas);
  // Inicio lo ve cualquiera que esté al lado: no dice con quién es.
  const cita = citas.find((c) => c.fecha >= hoy && c.fecha <= sumarDias(hoy, 1));
  return (
    <TarjetaModulo
      id="salud"
      accion={marcha ? 'Ver el cronómetro' : 'Anotar'}
      {...botones}
      dibujo={
        <div className="sa-dos">
          {laDeAntes(l, hoy) && <Quieto c={ANTES} className="otro" cuadro={CHICO} />}
          <Quieto c={llevo ? AHORA : PARADO} className={llevo ? 'yo' : ''} cuadro={GRANDE} lineas={5} />
        </div>
      }
      frente={
        <>
          <p className="suave">Esta semana</p>
          <p className="sa-en-inicio">
            <b>{cifra(cuenta)}</b> <span>de {cifra(meta)} min</span>
          </p>
        </>
      }
    >
      <p>
        {marcha ? (
          <>
            {QUE[marcha.que].nombre}: {marcha.corre ? 'vas en' : 'en pausa, con'}{' '}
            <strong>
              <Reloj marcha={marcha} />
            </strong>
          </>
        ) : cita ? (
          <strong>
            {cita.fecha === hoy ? 'Hoy' : 'Mañana'} tienes una cita{cita.hora ? ` ${conPunto(aLaHora(cita.hora))}` : '.'}
          </strong>
        ) : !cuando ? (
          'Mídete hoy y en un mes sabes si estás en mejor forma.'
        ) : diasEntre(hoy, cuando) <= 0 ? (
          <strong>{cuando === hoy ? 'Hoy' : 'Ya'} te toca medirte otra vez.</strong>
        ) : r.sabe ? (
          <>
            ¿En mejor forma que {r.que}? <strong>{r.dice.join(' ')}.</strong>
          </>
        ) : (
          'Ya tienes tu punto de partida.'
        )}
      </p>
    </TarjetaModulo>
  );
}
