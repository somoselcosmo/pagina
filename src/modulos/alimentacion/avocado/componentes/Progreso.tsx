import { useMemo, useState } from 'react';
import { calcularMeta } from '../lib/calculos';
import { deISO, fechaLarga, hoyISO, INICIALES_DIA, sumarDias } from '../lib/fechas';
import { entero } from '../lib/formato';
import { sumar } from '../lib/nutricion';
import type { Perfil, Pesos, Registro } from '../lib/tipos';
import BarraMacro from './BarraMacro';
import Icono from './Icono';
import TarjetaPeso from './Peso';

interface Props {
  perfil: Perfil;
  registros: Registro[];
  pesos: Pesos;
  alAnotarPeso: (fecha: string, kg: number) => void;
  alBorrarPeso: (fecha: string) => void;
  alIrAHoy: () => void;
}

interface Dia {
  fecha: string;
  kcal: number;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
  conRegistro: boolean;
}

/** Escala "redonda" para el eje: 0, 1.000, 2.000, 3.000… */
function escala(maximo: number) {
  const paso = maximo > 2500 ? 1000 : 500;
  const tope = Math.max(paso, Math.ceil((maximo * 1.08) / paso) * paso);
  const marcas = Array.from({ length: tope / paso + 1 }, (_, i) => i * paso);
  return { tope, marcas };
}

export default function Progreso({ perfil, registros, pesos, alAnotarPeso, alBorrarPeso, alIrAHoy }: Props) {
  const meta = calcularMeta(perfil);
  const hoy = hoyISO();
  const [elegido, setElegido] = useState<number | null>(null);

  const dias: Dia[] = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const fecha = sumarDias(hoy, i - 6);
        const delDia = registros.filter((r) => r.fecha === fecha);
        return { fecha, ...sumar(delDia), conRegistro: delDia.length > 0 };
      }),
    [registros, hoy],
  );

  const registrados = dias.filter((d) => d.conRegistro);
  const promedio = registrados.length ? sumar(registrados).kcal / registrados.length : 0;
  const promedios = registrados.length
    ? {
        proteinas: sumar(registrados).proteinas / registrados.length,
        carbohidratos: sumar(registrados).carbohidratos / registrados.length,
        grasas: sumar(registrados).grasas / registrados.length,
      }
    : null;

  // Racha: días seguidos con algo anotado, contando hasta hoy (o hasta ayer si hoy aún no anotas).
  const racha = useMemo(() => {
    const fechas = new Set(registros.map((r) => r.fecha));
    let dia = fechas.has(hoy) ? hoy : sumarDias(hoy, -1);
    let n = 0;
    while (fechas.has(dia)) {
      n++;
      dia = sumarDias(dia, -1);
    }
    return n;
  }, [registros, hoy]);

  const { tope, marcas } = escala(Math.max(meta.kcal, ...dias.map((d) => d.kcal)));
  const alto = (v: number) => `${(v / tope) * 100}%`;
  const diaElegido = elegido !== null ? dias[elegido] : null;

  const encabezado = (
    <>
      <header className="encabezado">
        <h1>Progreso</h1>
      </header>
      <TarjetaPeso perfil={perfil} pesos={pesos} alAnotar={alAnotarPeso} alBorrar={alBorrarPeso} />
      <h2 className="seccion-titulo">Lo que comes</h2>
    </>
  );

  if (registros.length === 0) {
    return (
      <>
        {encabezado}
        <section className="vacio">
          <Icono nombre="progreso" />
          <p>Cuando anotes lo que comes, aquí verás tus últimos 7 días: calorías, macros y cuántos días seguidos llevas.</p>
          <button className="boton-principal" onClick={alIrAHoy}>
            Anotar mi primera comida
          </button>
        </section>
      </>
    );
  }

  return (
    <>
      {encabezado}

      <section className="cifras" aria-label="Resumen de los últimos 7 días">
        <div className="cifra">
          <span className="cifra-etiqueta">Promedio</span>
          <strong className="cifra-valor">{entero(promedio)}</strong>
          <span className="cifra-nota">kcal al día</span>
        </div>
        <div className="cifra">
          <span className="cifra-etiqueta">Días anotados</span>
          <strong className="cifra-valor">{registrados.length} de 7</strong>
          <span className="cifra-nota">últimos 7 días</span>
        </div>
        <div className="cifra">
          <span className="cifra-etiqueta">Racha</span>
          <strong className="cifra-valor">{racha}</strong>
          <span className="cifra-nota">{racha === 1 ? 'día seguido' : 'días seguidos'}</span>
        </div>
      </section>

      <section className="tarjeta-grafica" aria-labelledby="titulo-grafica">
        <h2 id="titulo-grafica">Calorías de los últimos 7 días</h2>
        <p className="grafica-clave">Meta diaria: {entero(meta.kcal)} kcal</p>
        <div className="grafica">
          <div className="grafica-area">
            {marcas.map((m) => (
              <div key={m} className="grafica-linea" style={{ bottom: alto(m) }}>
                <span>{entero(m)}</span>
              </div>
            ))}
            <div
              className="grafica-columnas"
              // Con ratón el globo sigue al puntero; con el dedo se queda hasta tocar fuera.
              onPointerLeave={(e) => e.pointerType === 'mouse' && setElegido(null)}
              // Al tocar fuera de las barras se esconde el globo.
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setElegido(null);
              }}
            >
              {dias.map((d, i) => (
                <button
                  key={d.fecha}
                  className={`grafica-columna ${elegido === i ? 'elegida' : ''} ${elegido !== null && elegido !== i ? 'atenuada' : ''}`}
                  onClick={() => setElegido(i)}
                  onFocus={() => setElegido(i)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setElegido(i)}
                  aria-label={`${fechaLarga(d.fecha)}: ${d.conRegistro ? `${entero(d.kcal)} kcal` : 'sin registro'}`}
                >
                  {d.conRegistro && <span className="grafica-barra" style={{ height: alto(d.kcal) }} />}
                </button>
              ))}
            </div>
            <div className="grafica-meta" style={{ bottom: alto(meta.kcal) }} aria-hidden="true" />
            {diaElegido && elegido !== null && (
              <div
                className="grafica-globo"
                style={{
                  left: `${((elegido + 0.5) / 7) * 100}%`,
                  // En las orillas el globo se corre hacia adentro para no salirse de la tarjeta.
                  transform: `translateX(${elegido === 0 ? -22 : elegido === 6 ? -78 : -50}%)`,
                  bottom: `min(calc(${alto(Math.max(diaElegido.kcal, 0))} + 10px), calc(100% - 52px))`,
                }}
                role="status"
              >
                <strong>{diaElegido.conRegistro ? `${entero(diaElegido.kcal)} kcal` : 'Sin registro'}</strong>
                <span>{fechaLarga(diaElegido.fecha)}</span>
              </div>
            )}
          </div>
          <div className="grafica-eje-x" aria-hidden="true">
            {dias.map((d) => (
              <span key={d.fecha} className={d.fecha === hoy ? 'hoy' : ''}>
                {INICIALES_DIA[(deISO(d.fecha).getDay() + 6) % 7]}
                <small>{deISO(d.fecha).getDate()}</small>
              </span>
            ))}
          </div>
        </div>
        <details className="tabla-datos">
          <summary>Ver los datos en una tabla</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">Día</th>
                <th scope="col">Calorías</th>
                <th scope="col">De la meta</th>
              </tr>
            </thead>
            <tbody>
              {dias.map((d) => (
                <tr key={d.fecha}>
                  <th scope="row">{fechaLarga(d.fecha)}</th>
                  <td>{d.conRegistro ? `${entero(d.kcal)} kcal` : 'Sin registro'}</td>
                  <td>{d.conRegistro ? `${Math.round((d.kcal / meta.kcal) * 100)} %` : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>

      {promedios && (
        <section className="tarjeta-grafica" aria-labelledby="titulo-macros">
          <h2 id="titulo-macros">Macros, promedio por día anotado</h2>
          <div className="macros">
            <BarraMacro nombre="Proteínas" clase="proteina" valor={promedios.proteinas} meta={meta.proteinasG} />
            <BarraMacro nombre="Carbohidratos" clase="carbo" valor={promedios.carbohidratos} meta={meta.carbohidratosG} />
            <BarraMacro nombre="Grasas" clase="grasa" valor={promedios.grasas} meta={meta.grasasG} />
          </div>
        </section>
      )}
    </>
  );
}
