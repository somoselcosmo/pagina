import { useMemo } from 'react';
import { sumarDias } from '../../base/fechas';
import { cuantos, enLista, minuscula } from '../../base/formato';
import { useGuardar } from '../../piezas/avisos';
import Cifra from '../../piezas/Cifra';
import Icono from '../../piezas/Icono';
import Agua from './Agua';
import AvanceDia from './AvanceDia';
import { anotar, copiarA, quitarRegistros } from './cambios';
import { delDia, diasAnotados, loQueQueda, metaDe, REPARTO, resumenDia } from './cuentas';
import { alimentacion } from './datos';
import type { Abrir } from './hojas';
import { estaVacio } from './leer';
import Macros, { macrosEnFrase } from './Macros';
import { cantidadDe, redondo } from './porciones';
import Semana from './Semana';
import Suplementos from './Suplementos';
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

export default function Diario({ datos, hoy, fecha, alCambiarFecha, alAgregar, abrir, alTraer }: Props) {
  const dia = resumenDia(datos, fecha);
  const meta = metaDe(datos, hoy);
  const kcal = Math.round(dia.total.kcal);
  const anotados = useMemo(() => diasAnotados(datos), [datos]);
  const ayer = delDia(datos, sumarDias(fecha, -1));

  return (
    <>
      <section className="franja" aria-label="El día">
        <Semana fecha={fecha} hoy={hoy} alCambiar={alCambiarFecha} anotados={anotados} />
        <div className="comido">
          <p>{fecha === hoy ? 'Comido hoy' : 'Comido'}</p>
          {fecha !== hoy && (
            <button type="button" className="enlace" onClick={() => alCambiarFecha(hoy)}>
              Ir a hoy
            </button>
          )}
        </div>
        <Cifra texto={redondo(kcal)} unidad="kcal" />
      </section>
      <AvanceDia key={fecha} fecha={fecha} kcal={kcal} meta={meta?.kcal ?? null} />

      {estaVacio(datos) ? (
        <section className="panel bienvenida">
          <h2>Anota lo primero que comiste hoy</h2>
          <p>Busca el alimento, toca el «+» y queda anotado. Las calorías las calcula la app.</p>
          <button type="button" className="boton" onClick={() => alAgregar()}>
            Anotar
          </button>
          <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'meta' })}>
            Poner una meta de calorías
          </button>
          <button type="button" className="boton boton-suave" onClick={alTraer}>
            Traer mis datos de Avocado
          </button>
        </section>
      ) : (
        <section className="panel" aria-label="Cómo va el día">
          {meta && (
            <div className="queda">
              <p>{loQueQueda(kcal, meta.kcal, fecha < hoy)}</p>
              <button type="button" className="enlace" onClick={() => abrir({ que: 'meta' })}>
                Meta: {redondo(meta.kcal)}
              </button>
            </div>
          )}
          <Macros n={dia.total} meta={meta} />
          {!meta && (
            <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'meta' })}>
              Poner una meta de calorías
            </button>
          )}
        </section>
      )}

      <Agua datos={datos} hoy={hoy} fecha={fecha} />

      {dia.comidas.map((c) => (
        <PanelComida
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

      <Suplementos datos={datos} hoy={hoy} fecha={fecha} />
    </>
  );
}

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

function PanelComida({ comida, registros, total, meta, ayer, esHoy, fecha, alAgregar, alTocar }: PropsComida) {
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
    <section className="panel" aria-labelledby={`t-${comida}`}>
      <div className="cabeza-fila">
        <div>
          <h2 id={`t-${comida}`}>{nombre}</h2>
          <p className="suave">
            {redondo(total.kcal)}
            {meta !== null && ` de ${redondo(meta)}`} kcal
          </p>
        </div>
        <button type="button" className="boton-mas" onClick={alAgregar} aria-label={`Agregar ${fraseComida(comida)}`}>
          <Icono nombre="mas" />
        </button>
      </div>
      {registros.length > 0 ? (
        <>
          <ul className="filas">
            {registros.map((r) => (
              <li key={r.id}>
                <button type="button" className="fila" onClick={() => alTocar(r)}>
                  <span className="fila-texto">
                    <span className="fila-titulo">{r.nombre}</span>
                    <span className="fila-nota">{cantidadDe(r.porcion, r.cantidad, r.gramos)}</span>
                  </span>
                  <span className="fila-monto">
                    {redondo(r.kcal)} <small>kcal</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="ayuda">{macrosEnFrase(total)}</p>
        </>
      ) : (
        ayer.length > 0 && (
          <button type="button" className="copiar-ayer" onClick={copiar}>
            <Icono nombre="copiar" tamano={20} />
            <span>
              <strong>{esHoy ? 'Copiar lo de ayer' : 'Copiar lo del día anterior'}</strong>
              <span className="fila-nota">
                {loDeAyer(ayer)}
              </span>
            </span>
          </button>
        )
      )}
    </section>
  );
}
