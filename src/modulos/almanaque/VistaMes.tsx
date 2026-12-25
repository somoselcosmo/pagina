import { useMemo, useState } from 'react';
import { mayuscula, mesCorto, mesDe, sumarDias } from '../../base/fechas';
import { DIAS, diaSemana, enRojo, festivo, nombreDe, puente } from './calendario';
import Cabecera from './Cabecera';
import { useAlmanaque } from './contexto';
import { deLaHoja, laDeEncima, loQueViene, type DeOtros } from './cuentas';
import { enVozAlta } from './HojaDia';
import { cadaCuanto, cosas as cuantasCosas, laHora } from './textos';
import type { DatosAlmanaque } from './tipos';

/** Un círculo a lápiz, como el que se le hace a un día en el almanaque de la cocina. */
const Circulo = () => (
  <svg className="al-circulo" viewBox="0 0 44 40" aria-hidden="true">
    <path pathLength="1" d="M30 5C18 1 5 7 4 20C3 32 15 38 25 36C37 34 42 24 39 15C36 6 24 3 15 6" />
  </svg>
);

/** Un puente dibujado sobre los días que cubre. */
function Puente({ dias }: { dias: number }) {
  const tirantes = Array.from({ length: dias * 3 - 1 }, (_, i) => {
    const t = (i + 1) / (dias * 3);
    return `M${(t * 100).toFixed(1)} 14V${(14 - 39 * t * (1 - t)).toFixed(1)}`;
  });
  return (
    <svg viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M1 14C28 1 72 1 99 14M1 14H99${tirantes.join('')}`} />
    </svg>
  );
}

/** Los cuadros del mes, de a siete. */
function semanasDe(mes: string): string[][] {
  const uno = `${mes}-01`;
  const lunes = sumarDias(uno, -diaSemana(uno));
  return [0, 1, 2, 3, 4, 5].map((s) => DIAS.map((_, d) => sumarDias(lunes, s * 7 + d))).filter((s) => s.some((f) => mesDe(f) === mes));
}

function Cuadro({ fecha: f, mes, col, fila, datos, otros }: { fecha: string; mes: string; col: number; fila: number; datos: DatosAlmanaque; otros: DeOtros }) {
  const { hoy, verDia } = useAlmanaque();
  // De las que ya se arrancaron queda el cartón. Al tocarlas se ve cómo fue ese día.
  const arrancada = f < laDeEncima(datos, hoy);
  const hay = arrancada ? [] : deLaHoja(datos, otros, f, hoy).filter((c) => !c.hecha);
  const sellos = [...new Set(hay.map((c) => c.de))].filter((de) => de !== 'yo').slice(0, 3);
  return (
    <button
      type="button"
      className="al-dia"
      style={{ gridColumn: col + 1, gridRow: fila + 1 }}
      data-paso={arrancada || undefined}
      data-otro={mesDe(f) !== mes || undefined}
      data-rojo={enRojo(f) || undefined}
      data-mia={hay.some((c) => c.de === 'yo') || undefined}
      onClick={() => verDia(f)}
      aria-label={[enVozAlta(f), arrancada ? 'ya se arrancó' : hay.length && cuantasCosas(hay.length)].filter(Boolean).join(', ')}
      aria-current={f === hoy ? 'date' : undefined}
    >
      <b>{Number(f.slice(8))}</b>
      {f === hoy && <Circulo />}
      <i>
        {sellos.map((de) => (
          <u key={de} data-de={de} />
        ))}
      </i>
    </button>
  );
}

/** Cuántas de las que vienen se ven sin pedir más. */
const SE_VEN = 6;

/** El mes completo: los días que ya se arrancaron, los que faltan y los puentes. Debajo, lo que viene. */
export default function VistaMes({ mes, alCambiarMes }: { mes: string; alCambiarMes: (mes: string) => void }) {
  const { datos, otros, hoy, verDia } = useAlmanaque();
  const [todas, setTodas] = useState(false);
  const semanas = useMemo(() => semanasDe(mes), [mes]);
  const viene = useMemo(() => loQueViene(datos.notas, hoy), [datos.notas, hoy]);
  return (
    <>
      <Cabecera mes={mes} enMes alCambiarMes={alCambiarMes} />
      <div className="al-un-mes" key={mes}>
        <div className="al-dias" aria-hidden="true">
          {DIAS.map((d, i) => (
            <span key={d} data-rojo={i === 6 || undefined}>
              {d[0].toUpperCase()}
            </span>
          ))}
        </div>
        <div className="al-cuadros">
          {semanas.flatMap((s, fila) => [
            ...s.map((f, col) => <Cuadro key={f} {...{ fecha: f, mes, col, fila, datos, otros }} />),
            ...s.flatMap((f, col) => {
              const p = puente(f);
              // Uno que pasa de una semana a otra se dibuja en dos pedazos.
              if (!p || (p[0] !== f && col)) return [];
              const hasta = s.includes(p[1]) ? s.indexOf(p[1]) : 6;
              return [
                <span key={`p${f}`} className="al-puente" data-paso={p[1] < hoy || undefined} style={{ gridColumn: `${col + 1} / ${hasta + 2}`, gridRow: fila + 1 }}>
                  <Puente dias={hasta - col + 1} />
                </span>,
              ];
            }),
          ])}
        </div>
      </div>
      <section className="al-viene">
        <h2>Lo que viene</h2>
        {viene.length ? (
          <ul>
            {(todas ? viene : viene.slice(0, SE_VEN)).map(({ nota: n, fecha }) => (
              <li key={n.id}>
                <button type="button" onClick={() => verDia(fecha)}>
                  <span className="al-fechita" data-rojo={enRojo(fecha) || undefined}>
                    <b>{Number(fecha.slice(8))}</b>
                    {mesCorto(mesDe(fecha))}
                  </span>
                  <span>
                    <b>{n.que}</b>
                    <small>
                      {mayuscula([nombreDe(fecha), n.hora && laHora(n.hora), cadaCuanto(n)].filter(Boolean).join(', '))}
                      {festivo(fecha) && `. ${festivo(fecha)}`}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="suave">Nada escrito a lápiz. Lo que anotes para otro día sale aquí.</p>
        )}
        {!todas && viene.length > SE_VEN && (
          <button type="button" className="boton boton-suave" onClick={() => setTodas(true)}>
            Ver las {viene.length}
          </button>
        )}
      </section>
    </>
  );
}
