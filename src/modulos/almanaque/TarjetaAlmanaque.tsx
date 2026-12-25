import { useEffect, useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { horaDe } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import { cadaMinuto } from '../../base/useHoy';
import TarjetaModulo from '../../piezas/TarjetaModulo';
import Almanaquito, { type ControlAlmanaquito } from '../dibujos/Almanaquito';
import { enRojo } from './calendario';
import { useOtros } from './contexto';
import { caraDe, deLaHoja, laDelDia, loPrimero, paraInicio, sinTachar } from './cuentas';
import { almanaque } from './datos';
import { Cuadrito, Sello } from './dibujos';
import { cuandoToca } from './HojaDia';
import { elDia } from './textos';

/** Lo que espera para mecerse: que primero se acomode la pantalla. */
const SE_MECE_MS = 700;
/** Las que se ven debajo de la primera. */
const SE_VEN = 3;

/** Qué toca hoy, sin entrar: primero lo que tiene hora. Lo de Ánimo no sale aquí, aunque ponga su sello. */
export default function TarjetaAlmanaque({ hoy, ...botones }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const datos = useCajon(almanaque);
  const otros = useOtros();
  const [ahora, setAhora] = useState(() => horaDe(new Date()));
  useEffect(() => cadaMinuto(() => setAhora(horaDe(new Date()))), []);

  const fecha = laDelDia(datos, hoy);
  const cosas = deLaHoja(datos, otros, fecha, hoy);
  const [primera, ...otras] = paraInicio(cosas, fecha === hoy ? ahora : '');
  const sigue = primera ? undefined : loPrimero(datos, otros, fecha);

  const cara = caraDe(cosas, fecha);
  const dibujo = useRef<ControlAlmanaquito>(null);
  useEffect(() => {
    if (cara !== 'pesado') return;
    const t = setTimeout(() => dibujo.current?.mecer(), SE_MECE_MS);
    return () => clearTimeout(t);
  }, [cara]);

  return (
    <TarjetaModulo
      id="almanaque"
      {...botones}
      dibujo={<Almanaquito dia={Number(fecha.slice(8))} rojo={enRojo(fecha)} cara={cara} parte={cosas.length ? 1 - sinTachar(cosas).length / cosas.length : 1} control={dibujo} />}
      frente={
        primera ? (
          <>
            <p className="suave">{cuandoToca(fecha, primera.hora, hoy)}</p>
            <strong className="al-en-inicio">{primera.que}</strong>
          </>
        ) : (
          <>
            <strong className="al-en-inicio">{fecha > hoy ? 'Mañana, libre' : cosas.length ? 'Nada más por hoy' : 'Día libre'}</strong>
            <p className="suave">{sigue ? `Lo que sigue: ${sigue.que}, ${elDia(sigue.fecha, hoy)}` : 'Anota algo como lo dirías, y sale en su hoja.'}</p>
          </>
        )
      }
    >
      {otras.length > 0 && (
        <ul className="al-mas al-afuera">
          {otras.slice(0, SE_VEN).map((c) => (
            <li key={c.id}>
              {c.de === 'yo' ? <Cuadrito /> : <Sello de={c.de} id={c.id} />}
              {c.que}
            </li>
          ))}
          {otras.length > SE_VEN && <li>y {cuantos(otras.length - SE_VEN, 'cosa más', 'cosas más')}</li>}
        </ul>
      )}
    </TarjetaModulo>
  );
}
