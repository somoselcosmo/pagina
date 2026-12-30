/* Cómo voy, con el sueño adentro. De aquí cuelga Medirme, que se usa una vez al mes. */
import { useMemo } from 'react';
import { diasEntre } from '../../src/base/fechas';
import Carrera from '../../src/modulos/salud/Carrera';
import { useSalud } from '../../src/modulos/salud/contexto';
import { cifra, diaMes, laDeAntes, lasMedidas, proxima, respuesta, semanas } from '../../src/modulos/salud/cuentas';
import { Quieto } from '../../src/modulos/salud/Dibujo';
import Medida, { Queda } from '../../src/modulos/salud/Medida';
import { Grande } from '../../src/modulos/salud/piezas';
import { POSE } from '../../src/modulos/salud/poses';
import Icono from '../../src/piezas/Icono';
import { useSueno } from './contexto';
import { compara } from './cuentas';
import DosCobijas from './DosCobijas';
import { cuenta } from './zonas';

export default function Voy() {
  const { datos, hoy, abrir, ir } = useSalud();
  const { noches, mostrar, medidas, zonas, quiere, verCuerpo } = useSueno();
  const { movs, meta } = datos;
  // La cintura ya no dice si estoy en mejor forma: va con lo del cuerpo.
  const tomas = useMemo(() => datos.tomas.map(({ cintura: _, ...t }) => t), [datos.tomas]);
  const { antes, ahora } = useMemo(() => {
    const l = semanas(movs, hoy);
    return { antes: laDeAntes(l, hoy), ahora: l.at(-1)!.dias };
  }, [movs, hoy]);
  const [r, pares, cuando] = [respuesta(tomas, hoy), lasMedidas(tomas), proxima(tomas)];
  const sueno = compara(noches, hoy);
  const toca = diasEntre(hoy, cuando) <= 0;
  return (
    <>
      <h2 className="sa-pregunta">¿Estoy en mejor forma que {r.que}?</h2>
      <Grande en={r.dice} abre />
      <div className="sa-titulo">
        <h3>Tu ejercicio</h3>
        <p>Meta de la semana: {cifra(meta)} minutos</p>
      </div>
      <Carrera antes={antes} ahora={ahora} meta={meta} />
      <div className="sa-titulo">
        <h3>Tu sueño</h3>
        <p>Lo que duermes por noche</p>
      </div>
      {sueno ? (
        <ul className="sa-medidas">
          <li>
            <button type="button" className="sa-medida" onClick={() => ir('medir')}>
              <span className="sa-medida-dice">
                <strong>{sueno.dice}</strong>
                <Queda queda={sueno.queda} />
                <span>En promedio, las últimas dos semanas</span>
              </span>
              <DosCobijas antes={sueno.antes} ahora={sueno.ahora} dice={['Hace un mes', 'Ahora']} />
            </button>
          </li>
        </ul>
      ) : (
        <div className="so-renglon">
          <p>Todavía no sé cuánto duermes.</p>
          <button type="button" className="enlace" onClick={() => mostrar({ que: 'noche' })}>Anotar anoche</button>
        </div>
      )}
      <div className="sa-titulo">
        <h3>Las tres medidas</h3>
        <p>Arriba, hace un mes. Abajo, la última.</p>
      </div>
      <ul className="sa-medidas">
        {pares.map((p) => <li key={p.id}><Medida par={p} suelta={false} alTocar={() => abrir({ que: 'medida', id: p.id })} /></li>)}
      </ul>
      <button type="button" className="so-ir" onClick={verCuerpo}>
        <Quieto {...POSE.cintura} cuadro={[1.14, 1.02]} lineas={5} />
        <span><strong>Tu cuerpo</strong>{cuenta(quiere, medidas, zonas).corto}</span>
        <Icono nombre="adelante" tamano={18} grosor={2.4} />
      </button>
      <button type="button" className="so-ir" onClick={() => ir('medico')}>
        <Quieto {...POSE.silla} cuadro={[1.14, 1.02]} lineas={5} />
        <span><strong>Medirme</strong>{toca ? 'Ya te toca' : `Otra vez el ${diaMes(cuando)}`}</span>
        <Icono nombre="adelante" tamano={18} grosor={2.4} />
      </button>
    </>
  );
}
