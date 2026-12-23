import { useMemo } from 'react';
import { sumarDias } from '../../base/fechas';
import { cuantos, enLista, minuscula } from '../../base/formato';
import { useGuardar } from '../../piezas/avisos';
import Icono, { type NombreIcono } from '../../piezas/Icono';
import Agua from './Agua';
import Aguacate from './Aguacate';
import { anotar, copiarA, quitarRegistros } from './cambios';
import { delDia, diasAnotados, metaDe, REPARTO, resumenDia } from './cuentas';
import { alimentacion } from './datos';
import type { Abrir } from './hojas';
import { estaVacio } from './leer';
import { MACROS, macrosEnFrase } from './Macros';
import { cantidadDe, redondo } from './porciones';
import ResumenDia from './ResumenDia';
import Semana from './Semana';
import Suplementos from './Suplementos';
import Tarjeta from './Tarjeta';
import { fraseComida, nombreComida, type Comida, type DatosAlimentacion, type Nutrientes, type Registro } from './tipos';

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  fecha: string;
  alCambiarFecha: (fecha: string) => void;
  alAgregar: (comida?: Comida) => void;
  abrir: Abrir;
  alTraer: () => void;
}

/** El día: la semana para escogerlo, cómo va, el agua, las comidas y los suplementos. */
export default function Diario({ datos, hoy, fecha, alCambiarFecha, alAgregar, abrir, alTraer }: Props) {
  const dia = resumenDia(datos, fecha);
  const meta = metaDe(datos, hoy);
  const anotados = useMemo(() => diasAnotados(datos), [datos]);
  const ayer = delDia(datos, sumarDias(fecha, -1));
  const ponerMeta = () => abrir({ que: 'meta' });

  return (
    <div className="diario">
      <Semana fecha={fecha} hoy={hoy} alCambiar={alCambiarFecha} anotados={anotados} />

      {estaVacio(datos) ? (
        <section className="tarjeta primera-vez">
          <Aguacate fecha={fecha} kcal={0} meta={null} />
          <h2>Anota lo primero que comiste hoy</h2>
          <p>Busca el alimento, toca el «+» y queda anotado. Las calorías las calcula la app.</p>
          <button type="button" className="boton" onClick={() => alAgregar()}>
            Anotar
          </button>
          <button type="button" className="boton boton-suave" onClick={ponerMeta}>
            Poner una meta de calorías
          </button>
          <button type="button" className="boton boton-suave" onClick={alTraer}>
            Traer mis datos de Avocado
          </button>
        </section>
      ) : (
        <ResumenDia fecha={fecha} total={dia.total} meta={meta} alPonerMeta={ponerMeta} />
      )}

      <Agua datos={datos} hoy={hoy} fecha={fecha} />

      {dia.comidas.map((c) => (
        <TarjetaComida
          key={c.comida}
          {...c}
          meta={meta && meta.kcal * REPARTO[c.comida]}
          ayer={ayer.filter((r) => r.comida === c.comida)}
          esHoy={fecha === hoy}
          fecha={fecha}
          alAgregar={() => alAgregar(c.comida)}
          alTocar={(r) => abrir({ que: 'registro', id: r.id })}
        />
      ))}

      {/* Se marcan una vez al día: van al final para no empujar las comidas hacia abajo. */}
      <Suplementos datos={datos} hoy={hoy} fecha={fecha} />
    </div>
  );
}

const DIBUJO: Record<Comida, NombreIcono> = { desayuno: 'taza', almuerzo: 'sol', cena: 'luna', snacks: 'alimentos' };

/** «Pasta con atún y jugo de mora», «Sancocho, arroz y 2 más» */
function loDeAyer(ayer: Registro[]): string {
  const nombres = ayer.slice(0, ayer.length > 3 ? 2 : 3).map((r, i) => (i ? minuscula(r.nombre) : r.nombre));
  return enLista(ayer.length > 3 ? [...nombres, `${ayer.length - 2} más`] : nombres);
}

interface PropsComida {
  comida: Comida;
  registros: Registro[];
  total: Nutrientes;
  /** Lo que le toca de la meta del día, o null si no hay */
  meta: number | null;
  /** Lo que se comió en esa comida el día anterior */
  ayer: Registro[];
  esHoy: boolean;
  fecha: string;
  alAgregar: () => void;
  alTocar: (r: Registro) => void;
}

function TarjetaComida({ comida, registros, total, meta, ayer, esHoy, fecha, alAgregar, alTocar }: PropsComida) {
  const guardar = useGuardar();
  const nombre = nombreComida(comida);
  const copiar = () => {
    const copias = copiarA(ayer, fecha);
    guardar(() => alimentacion.cambiar((d) => anotar(d, copias)), {
      texto: `${nombre}: ${cuantos(copias.length, 'alimento copiado', 'alimentos copiados')}`,
      deshacer: () => alimentacion.cambiar((d) => quitarRegistros(d, copias.map((r) => r.id))),
    });
  };
  return (
    <Tarjeta
      id={`t-${comida}`}
      icono={DIBUJO[comida]}
      titulo={nombre}
      detalle={`${redondo(total.kcal)}${meta === null ? '' : ` de ${redondo(meta)}`} kcal`}
      botones={
        <button type="button" className="boton-redondo" onClick={alAgregar} aria-label={`Agregar ${fraseComida(comida)}`}>
          <Icono nombre="mas" />
        </button>
      }
    >
      {registros.length > 0 ? (
        <>
          <ul className="registros">
            {registros.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => alTocar(r)}>
                  <span className="registro-texto">
                    <strong>{r.nombre}</strong>
                    <small>{cantidadDe(r.porcion, r.cantidad, r.gramos)}</small>
                  </span>
                  <span className="registro-kcal">
                    {redondo(r.kcal)} <small>kcal</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="comida-macros">
            <span className="oculto">{macrosEnFrase(total)}</span>
            {MACROS.map((m) => (
              <span key={m.id} aria-hidden="true">
                <i className={`color-${m.id}`} />
                {m.nombre[0]} {redondo(total[m.id])} g
              </span>
            ))}
          </p>
        </>
      ) : (
        ayer.length > 0 && (
          <button type="button" className="copiar-ayer" onClick={copiar}>
            <Icono nombre="copiar" tamano={18} />
            <span>
              <strong>{esHoy ? 'Copiar lo de ayer' : 'Copiar lo del día anterior'}</strong>
              <small>{loDeAyer(ayer)}</small>
            </span>
          </button>
        )
      )}
    </Tarjeta>
  );
}
