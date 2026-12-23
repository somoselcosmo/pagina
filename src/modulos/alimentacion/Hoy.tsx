import { useMemo, type CSSProperties } from 'react';
import { ajustes } from '../../base/ajustes';
import { useCajon } from '../../base/cajon';
import { sumarDias } from '../../base/fechas';
import { enLista, minuscula } from '../../base/formato';
import { useSaludo } from '../../base/useHoy';
import { useGuardar } from '../../piezas/avisos';
import Contando from '../../piezas/Contando';
import Agua from './Agua';
import BarraMacro from './BarraMacro';
import { anotar, copiarA, quitarRegistros } from './cambios';
import { delDia, diasAnotados, metaDe, REPARTO, resumenDia } from './cuentas';
import { alimentacion } from './datos';
import Encabezado from './Encabezado';
import Icono, { type NombreIcono } from './Icono';
import MedidorAguacate from './MedidorAguacate';
import { anchoDe, cantidadConPeso, redondo } from './porciones';
import Suplementos from './Suplementos';
import TiraSemana from './TiraSemana';
import { fraseComida, nombreComida, type Comida, type DatosAlimentacion, type Nutrientes, type Registro } from './tipos';

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  fecha: string;
  alCambiarFecha: (fecha: string) => void;
  alAgregar: (comida: Comida) => void;
  alTocar: (r: Registro) => void;
  alPonerMeta: () => void;
  alSalir: () => void;
}

/** El día: la semana para escogerlo, cómo va, el agua, las comidas y los suplementos. */
export default function Hoy({ datos, hoy, fecha, alCambiarFecha, alAgregar, alTocar, alPonerMeta, alSalir }: Props) {
  const { nombre } = useCajon(ajustes);
  const saludo = useSaludo();
  const { total, comidas } = resumenDia(datos, fecha);
  const meta = metaDe(datos, hoy);
  const conRegistros = useMemo(() => diasAnotados(datos), [datos]);
  const anterior = delDia(datos, sumarDias(fecha, -1));
  const anchos = {
    '--ancho': Math.max(anchoDe(total.kcal), anchoDe(meta?.kcal ?? 0)),
    '--ancho-macro': Math.max(...MACROS.map((m) => anchoDe(total[m]) + (meta ? anchoDe(meta[m]) : 0) + DE_GRAMOS)),
  } as CSSProperties;

  return (
    <>
      <Encabezado titulo={[saludo, nombre].filter(Boolean).join(', ')} alSalir={alSalir} />

      <TiraSemana fecha={fecha} hoy={hoy} alCambiar={alCambiarFecha} conRegistros={conRegistros} />

      <section className={`av-resumen ${meta ? '' : 'av-sin-meta'}`} aria-label="Resumen del día" style={anchos}>
        {meta && <Lado etiqueta="Comido" kcal={total.kcal} />}
        <MedidorAguacate consumido={total.kcal} meta={meta?.kcal ?? null} />
        {meta && <Lado etiqueta="Meta" kcal={meta.kcal} />}
        <div className="av-macros">
          <BarraMacro nombre="Proteínas" clase="av-proteina" valor={total.proteinas} meta={meta?.proteinas ?? null} />
          <BarraMacro nombre="Carbohidratos" clase="av-carbo" valor={total.carbohidratos} meta={meta?.carbohidratos ?? null} />
          <BarraMacro nombre="Grasas" clase="av-grasa" valor={total.grasas} meta={meta?.grasas ?? null} />
        </div>
        {!meta && (
          <button type="button" className="av-boton-secundario" onClick={alPonerMeta}>
            Poner una meta de calorías
          </button>
        )}
      </section>

      <Agua datos={datos} hoy={hoy} fecha={fecha} />

      <section className="av-comidas" aria-label="Comidas del día">
        {comidas.map((c) => (
          <TarjetaComida
            key={c.comida}
            {...c}
            meta={meta && meta.kcal * REPARTO[c.comida]}
            anterior={anterior.filter((r) => r.comida === c.comida)}
            fecha={fecha}
            esHoy={fecha === hoy}
            alAgregar={() => alAgregar(c.comida)}
            alTocar={alTocar}
          />
        ))}
      </section>

      {/* Se marcan una vez al día: van al final para no empujar las comidas hacia abajo. */}
      <Suplementos datos={datos} hoy={hoy} fecha={fecha} />
    </>
  );
}

/** Lo que mide «de» y «g» en «198 de 209 g», en veces su letra. */
const DE_GRAMOS = 2.5;
const MACROS = ['proteinas', 'carbohidratos', 'grasas'] as const;

const Lado = ({ etiqueta, kcal }: { etiqueta: string; kcal: number }) => (
  <div className="av-resumen-lado">
    <span className="av-resumen-etiqueta">{etiqueta}</span>
    <strong className="av-resumen-valor">
      <Contando valor={Math.round(kcal)} formato={redondo} />
    </strong>
    <span className="av-resumen-unidad">kcal</span>
  </div>
);

const DIBUJO: Record<Comida, NombreIcono> = { desayuno: 'cafe', almuerzo: 'sol', cena: 'luna', snacks: 'manzana' };

/** «Pasta con atún y jugo de mora», «Sancocho, arroz y 2 más» */
function loQueCopia(registros: Registro[]): string {
  const nombres = registros.slice(0, registros.length > 3 ? 2 : 3).map((r, i) => (i ? minuscula(r.nombre) : r.nombre));
  return enLista(registros.length > 3 ? [...nombres, `${registros.length - 2} más`] : nombres);
}

interface PropsComida {
  comida: Comida;
  registros: Registro[];
  total: Nutrientes;
  /** Lo que le toca de la meta del día, o null si no hay */
  meta: number | null;
  /** Lo que se comió en esa comida el día anterior */
  anterior: Registro[];
  fecha: string;
  esHoy: boolean;
  alAgregar: () => void;
  alTocar: (r: Registro) => void;
}

function TarjetaComida({ comida, registros, total, meta, anterior, fecha, esHoy, alAgregar, alTocar }: PropsComida) {
  const guardar = useGuardar();
  const nombre = nombreComida(comida);
  const copiar = () => {
    const copias = copiarA(anterior, fecha);
    guardar(() => alimentacion.cambiar((d) => anotar(d, copias)), {
      texto: `${nombre}: copiado del día anterior`,
      deshacer: () => alimentacion.cambiar((d) => quitarRegistros(d, copias.map((r) => r.id))),
    });
  };

  return (
    <article className="av-comida" aria-label={nombre}>
      <header className="av-comida-cabeza">
        <span className="av-comida-icono">
          <Icono nombre={DIBUJO[comida]} />
        </span>
        <div className="av-comida-titulo">
          <h2>{nombre}</h2>
          <p>
            {redondo(total.kcal)}
            {meta !== null && ` de ${redondo(meta)}`} kcal
          </p>
        </div>
        <button type="button" className="av-boton-mas" onClick={alAgregar} aria-label={`Agregar ${fraseComida(comida)}`}>
          <Icono nombre="mas" />
        </button>
      </header>

      {registros.length > 0 ? (
        <>
          <ul className="av-registros">
            {registros.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => alTocar(r)}>
                  <span className="av-registro-texto">
                    <span className="av-registro-nombre">{r.nombre}</span>
                    <span className="av-registro-cantidad">{cantidadConPeso(r.porcion, r.cantidad, r.gramos)}</span>
                  </span>
                  <span className="av-registro-kcal">
                    {redondo(r.kcal)} <small>kcal</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="av-comida-macros">
            <Macro nombre="Proteínas" clase="av-proteina" gramos={total.proteinas} />
            <Macro nombre="Carbohidratos" clase="av-carbo" gramos={total.carbohidratos} />
            <Macro nombre="Grasas" clase="av-grasa" gramos={total.grasas} />
          </p>
        </>
      ) : (
        anterior.length > 0 && (
          <button type="button" className="av-boton-copiar" onClick={copiar}>
            <Icono nombre="copiar" tamano={18} />
            <span>
              {esHoy ? 'Copiar lo de ayer' : 'Copiar lo del día anterior'}
              <small>{loQueCopia(anterior)}</small>
            </span>
          </button>
        )
      )}
    </article>
  );
}

const Macro = ({ nombre, clase, gramos }: { nombre: string; clase: string; gramos: number }) => (
  <span className={`av-m ${clase}`}>
    <span className="oculto">
      {nombre}: {redondo(gramos)} gramos.
    </span>
    <span aria-hidden="true">
      {nombre[0]} {redondo(gramos)} g
    </span>
  </span>
);
