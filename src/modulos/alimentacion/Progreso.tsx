import { useMemo } from 'react';
import { cuantos } from '../../base/formato';
import Cifra from '../../piezas/Cifra';
import { diasAnotados, metaDe, pesoDe, racha, ultimosDias } from './cuentas';
import GraficaDias from './GraficaDias';
import type { Abrir } from './hojas';
import Macros from './Macros';
import { decimal, redondo } from './porciones';
import type { DatosAlimentacion } from './tipos';

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  abrir: Abrir;
  alAnotar: () => void;
  alVerPeso: () => void;
}

/** Los últimos siete días. */
export default function Progreso({ datos, hoy, abrir, alAnotar, alVerPeso }: Props) {
  const { dias, anotados, promedio } = useMemo(() => ultimosDias(datos, hoy), [datos, hoy]);
  const seguidos = useMemo(() => {
    const con = diasAnotados(datos);
    return racha((f) => con.has(f), hoy);
  }, [datos, hoy]);
  const meta = metaDe(datos, hoy);
  const kg = pesoDe(datos, hoy);
  const peso = (
    <section className="panel">
      <h2>Tu peso</h2>
      <p>{kg === null ? 'Si lo anotas, aquí ves cómo cambia. Es opcional.' : `Ahora: ${decimal(kg)} kg.`}</p>
      <button type="button" className="boton boton-suave" onClick={alVerPeso}>
        {kg === null ? 'Llevar mi peso' : 'Ver mi peso'}
      </button>
    </section>
  );

  if (!promedio) {
    return (
      <>
        <section className="panel bienvenida">
          <h2>Aquí vas a ver tus últimos siete días</h2>
          <p>Cuando anotes lo que comes, salen las calorías y los nutrientes de cada día, y cuántos días seguidos llevas.</p>
          <button type="button" className="boton" onClick={alAnotar}>
            Anotar
          </button>
        </section>
        {peso}
      </>
    );
  }

  return (
    <>
      <section className="franja" aria-label="Promedio">
        <p>Promedio de los últimos siete días</p>
        <Cifra texto={redondo(promedio.kcal)} unidad="kcal" />
        <p>
          Anotaste {anotados} de 7 días.{seguidos > 1 && ` Llevas ${cuantos(seguidos, 'día seguido', 'días seguidos')}.`}
        </p>
      </section>
      <section className="panel">
        <h2>Calorías de cada día</h2>
        {meta ? (
          <p className="suave">La línea marca tu meta: {redondo(meta.kcal)} kcal.</p>
        ) : (
          <button type="button" className="enlace" onClick={() => abrir({ que: 'meta' })}>
            Poner una meta para comparar
          </button>
        )}
        <GraficaDias dias={dias} hoy={hoy} meta={meta?.kcal ?? null} />
      </section>
      <section className="panel">
        <h2>Nutrientes</h2>
        <p className="suave">Promedio de los días que anotaste.</p>
        <Macros n={promedio} meta={meta} />
      </section>
      {peso}
    </>
  );
}
