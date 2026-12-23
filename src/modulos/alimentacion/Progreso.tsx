import { useMemo, useState, type CSSProperties } from 'react';
import { fechaDe, inicialDia, nombreDia } from '../../base/fechas';
import { porciento } from '../../base/formato';
import BarraMacro from './BarraMacro';
import { diasAnotados, metaDe, racha, ultimosDias } from './cuentas';
import Encabezado from './Encabezado';
import Icono from './Icono';
import Peso from './Peso';
import { anchoDe, redondo } from './porciones';
import type { DatosAlimentacion } from './tipos';

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  alAnotar: () => void;
  alSalir: () => void;
}

/** Marcas redondas para el eje: 0, 1.000, 2.000, 3.000… */
function escala(maximo: number) {
  let paso = maximo > 2500 ? 1000 : 500;
  // Si un día quedó con un número enorme por error, la gráfica no se llena de rayas.
  while (maximo * 1.08 > paso * 7) paso *= 2;
  const tope = Math.max(paso, Math.ceil((maximo * 1.08) / paso) * paso);
  return { tope, marcas: Array.from({ length: tope / paso + 1 }, (_, i) => i * paso) };
}

/** El peso y lo que se come, juntos: cómo va cambiando cada uno. */
export default function Progreso({ datos, hoy, alAnotar, alSalir }: Props) {
  return (
    <>
      <Encabezado titulo="Progreso" alSalir={alSalir} />
      <Peso datos={datos} hoy={hoy} />
      <h2 className="av-seccion-titulo">Lo que comes</h2>
      {datos.registros.length ? (
        <LoQueComes datos={datos} hoy={hoy} />
      ) : (
        <section className="av-vacio" aria-label="Lo que comes">
          <Icono nombre="progreso" />
          <p>Cuando anotes lo que comes, aquí verás tus últimos 7 días: calorías, macros y cuántos días seguidos llevas.</p>
          <button type="button" className="av-boton-principal" onClick={alAnotar}>
            Anotar mi primera comida
          </button>
        </section>
      )}
    </>
  );
}

function LoQueComes({ datos, hoy }: { datos: DatosAlimentacion; hoy: string }) {
  const meta = metaDe(datos, hoy);
  const { dias, anotados, promedio } = useMemo(() => ultimosDias(datos, hoy), [datos, hoy]);
  const seguidos = useMemo(() => {
    const fechas = diasAnotados(datos);
    return racha((f) => fechas.has(f), hoy);
  }, [datos, hoy]);
  const [elegido, setElegido] = useState<number | null>(null);

  const { tope, marcas } = escala(Math.max(meta?.kcal ?? 0, ...dias.map((d) => d.total.kcal)));
  const alto = (v: number) => `${(v / tope) * 100}%`;
  const dia = elegido === null ? null : dias[elegido];

  return (
    <>
      <section
        className="av-cifras"
        aria-label="Resumen de los últimos 7 días"
        style={{ '--ancho': Math.max(SIETE_DE_SIETE, anchoDe(promedio?.kcal ?? 0)) } as CSSProperties}
      >
        <Cifra etiqueta="Promedio" valor={redondo(promedio?.kcal ?? 0)} nota="kcal al día" />
        <Cifra etiqueta="Días anotados" valor={`${anotados} de 7`} nota="últimos 7 días" />
        <Cifra etiqueta="Racha" valor={redondo(seguidos)} nota={seguidos === 1 ? 'día seguido' : 'días seguidos'} />
      </section>

      <section className="av-tarjeta-grafica" aria-labelledby="titulo-grafica">
        <h2 id="titulo-grafica">Calorías de los últimos 7 días</h2>
        {meta && <p className="av-grafica-clave">Meta diaria: {redondo(meta.kcal)} kcal</p>}
        <div className="av-grafica">
          <div className="av-grafica-area">
            {marcas.map((m) => (
              <div key={m} className="av-grafica-linea" style={{ bottom: alto(m) }}>
                <span>{redondo(m)}</span>
              </div>
            ))}
            <div
              className="av-grafica-columnas"
              // Con ratón el globo sigue al puntero; con el dedo se queda hasta tocar afuera.
              onPointerLeave={(e) => e.pointerType === 'mouse' && setElegido(null)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setElegido(null);
              }}
            >
              {dias.map((d, i) => (
                <button
                  type="button"
                  key={d.fecha}
                  className={`av-grafica-columna ${elegido === i ? 'av-elegida' : ''} ${elegido !== null && elegido !== i ? 'av-atenuada' : ''}`}
                  onClick={() => setElegido(i)}
                  onFocus={() => setElegido(i)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setElegido(i)}
                  aria-label={`${nombreDia(d.fecha)}: ${d.anotado ? `${redondo(d.total.kcal)} kcal` : 'sin registro'}`}
                >
                  {d.anotado && <span className="av-grafica-barra" style={{ '--alto': alto(d.total.kcal), '--turno': i } as CSSProperties} />}
                </button>
              ))}
            </div>
            {meta && <div className="av-grafica-meta" style={{ bottom: alto(meta.kcal) }} aria-hidden="true" />}
            {dia && elegido !== null && (
              <div
                className="av-grafica-globo"
                style={{
                  left: `${((elegido + 0.5) / 7) * 100}%`,
                  // En las orillas el globo se corre hacia adentro para no salirse de la tarjeta.
                  transform: `translateX(${elegido === 0 ? -22 : elegido === 6 ? -78 : -50}%)`,
                  bottom: `min(calc(${alto(dia.total.kcal)} + 10px), calc(100% - 52px))`,
                }}
                role="status"
              >
                <strong>{dia.anotado ? `${redondo(dia.total.kcal)} kcal` : 'Sin registro'}</strong>
                <span>{nombreDia(dia.fecha)}</span>
              </div>
            )}
          </div>
          <div className="av-grafica-eje-x" aria-hidden="true">
            {dias.map((d) => (
              <span key={d.fecha} className={d.fecha === hoy ? 'av-hoy' : ''}>
                {inicialDia(d.fecha)}
                <small>{fechaDe(d.fecha).getDate()}</small>
              </span>
            ))}
          </div>
        </div>
        <details className="av-tabla-datos">
          <summary>Ver los datos en una tabla</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">Día</th>
                <th scope="col">Calorías</th>
                {meta && <th scope="col">De la meta</th>}
              </tr>
            </thead>
            <tbody>
              {dias.map((d) => (
                <tr key={d.fecha}>
                  <th scope="row">{nombreDia(d.fecha)}</th>
                  <td>{d.anotado ? `${redondo(d.total.kcal)} kcal` : 'Sin registro'}</td>
                  {meta && <td>{d.anotado ? porciento(d.total.kcal / meta.kcal) : ''}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>

      {promedio && (
        <section className="av-tarjeta-grafica" aria-labelledby="titulo-macros">
          <h2 id="titulo-macros">Macros, promedio por día anotado</h2>
          <div className="av-macros">
            <BarraMacro nombre="Proteínas" clase="av-proteina" valor={promedio.proteinas} meta={meta?.proteinas ?? null} />
            <BarraMacro nombre="Carbohidratos" clase="av-carbo" valor={promedio.carbohidratos} meta={meta?.carbohidratos ?? null} />
            <BarraMacro nombre="Grasas" clase="av-grasa" valor={promedio.grasas} meta={meta?.grasas ?? null} />
          </div>
        </section>
      )}
    </>
  );
}

/** Lo que mide «7 de 7», en veces su letra. */
const SIETE_DE_SIETE = 2.9;

const Cifra = ({ etiqueta, valor, nota }: { etiqueta: string; valor: string; nota: string }) => (
  <div className="av-cifra">
    <span className="av-cifra-etiqueta">{etiqueta}</span>
    <strong className="av-cifra-valor">{valor}</strong>
    <span className="av-cifra-nota">{nota}</span>
  </div>
);
