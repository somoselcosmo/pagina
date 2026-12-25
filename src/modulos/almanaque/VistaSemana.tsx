import { useMemo, useState } from 'react';
import { mayuscula } from '../../base/fechas';
import { useDeNoche } from '../../base/useHoy';
import Icono from '../../piezas/Icono';
import { Cabeza } from './Cabecera';
import { pasarA } from './cambios';
import { useAlmanaque } from './contexto';
import { esPesado, laSemana, sinTachar } from './cuentas';
import { Renglon } from './HojaDia';
import Tendedero from './Tendedero';
import { alDia, elDia } from './textos';

/** La semana colgada en el patio y, debajo, lo que tiene cada día. Primero el que viene pesado, para aliviarlo. */
export default function VistaSemana() {
  const { datos, otros, hoy, verDia, cambiar } = useAlmanaque();
  const semana = useMemo(() => laSemana(datos, otros, hoy), [datos, otros, hoy]);
  const [pesada] = semana.filter((d) => esPesado(d.cosas)).sort((a, b) => sinTachar(b.cosas).length - sinTachar(a.cosas).length);
  /** Lo que se está pasando a otro día, y de cuál. */
  const [llevo, setLlevo] = useState<{ id: string; que: string; vez: string; de: string }>();

  const esta = (id: string, de: string) => llevo?.id === id && llevo.de === de;

  const alTocar = async (fecha: string) => {
    if (!llevo) return verDia(fecha);
    setLlevo(undefined);
    if (fecha !== llevo.de) await cambiar((d) => pasarA(d, llevo.id, llevo.vez, fecha), `Pasó ${alDia(fecha, hoy)}`);
  };
  return (
    <>
      <div className="al-patio" data-noche={useDeNoche() || undefined}>
        <Cabeza titulo="La semana" />
        <Tendedero dias={semana} hoy={hoy} esperan={!!llevo} alTocar={alTocar} />
      </div>
      <div className="al-panel al-afuera">
        <div role="status">
          {llevo ? (
            <div className="al-llevo">
              <p>
                Toca la hoja a la que pasa <b>{llevo.que}</b>
              </p>
              <button type="button" className="boton boton-suave boton-corto" onClick={() => setLlevo(undefined)}>
                Dejarla ahí
              </button>
            </div>
          ) : (
            pesada && (
              <div className="al-pesado">
                <h2>{mayuscula(elDia(pesada.fecha, hoy))} viene pesado</h2>
                <p>Tiene {sinTachar(pesada.cosas).length} cosas. Si quieres, pasa alguna a otro día.</p>
              </div>
            )
          )}
        </div>
        {[...semana.filter((d) => d === pesada), ...semana.filter((d) => d !== pesada)]
          .filter((d) => d.cosas.length)
          .map((d) => (
            <section key={d.fecha}>
              <h3>
                <button type="button" onClick={() => verDia(d.fecha)}>
                  {mayuscula(elDia(d.fecha, hoy).replace(/^el /, ''))}
                  <Icono nombre="adelante" tamano={16} grosor={2.6} />
                </button>
              </h3>
              <ul className="al-cosas">
                {d.cosas.map((c) => (
                  <Renglon
                    key={c.id}
                    cosa={c}
                    hoja={d.fecha}
                    pasar={c.de === 'yo' && !c.hecha ? { va: esta(c.id, d.fecha), alTocar: () => setLlevo(esta(c.id, d.fecha) ? undefined : { id: c.id, que: c.que, vez: c.viene || d.fecha, de: d.fecha }) } : null}
                  />
                ))}
              </ul>
            </section>
          ))}
        {semana.every((d) => !d.cosas.length) && <p className="al-nada">La semana está libre. Lo que anotes sale aquí colgado.</p>}
      </div>
    </>
  );
}
