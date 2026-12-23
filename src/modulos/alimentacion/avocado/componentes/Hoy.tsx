import { useMemo } from 'react';
import { metaAgua } from '../lib/agua';
import { calcularMeta, REPARTO_COMIDAS } from '../lib/calculos';
import { saludo, sumarDias } from '../lib/fechas';
import { entero, textoPorcion } from '../lib/formato';
import { COMIDAS, nuevoId, sumar } from '../lib/nutricion';
import type { Comida, Perfil, Registro, Suplemento, Tomas } from '../lib/tipos';
import Icono, { type NombreIcono } from './Icono';
import MedidorAguacate from './MedidorAguacate';
import TiraSemana from './TiraSemana';
import BarraMacro from './BarraMacro';
import TarjetaAgua from './Agua';
import TarjetaSuplementos from './Suplementos';
import { useAviso } from './aviso';

interface Props {
  perfil: Perfil;
  fecha: string;
  alCambiarFecha: (f: string) => void;
  registros: Registro[];
  /** Agua anotada en el día que se ve, en ml */
  aguaMl: number;
  alCambiarAgua: (ml: number) => void;
  suplementos: Suplemento[];
  tomas: Tomas;
  /** Marca o quita un suplemento en el día que se ve */
  alAlternarSuplemento: (id: string) => void;
  alAgregar: (c: Comida) => void;
  alEditar: (r: Registro) => void;
  alCopiar: (r: Registro[]) => void;
  alQuitar: (ids: string[]) => void;
}

const ICONO_COMIDA: Record<Comida, NombreIcono> = {
  desayuno: 'cafe',
  almuerzo: 'sol',
  cena: 'luna',
  snacks: 'manzana',
};

export default function Hoy({
  perfil, fecha, alCambiarFecha, registros, aguaMl, alCambiarAgua, suplementos, tomas, alAlternarSuplemento,
  alAgregar, alEditar, alCopiar, alQuitar,
}: Props) {
  const avisar = useAviso();
  const meta = calcularMeta(perfil);
  const delDia = registros.filter((r) => r.fecha === fecha);
  const total = sumar(delDia);
  const conRegistros = useMemo(() => new Set(registros.map((r) => r.fecha)), [registros]);
  const anterior = sumarDias(fecha, -1);

  const copiarDelDiaAnterior = (c: Comida, nombre: string) => {
    const copias = registros
      .filter((r) => r.fecha === anterior && r.comida === c)
      .map((r) => ({ ...r, id: nuevoId(), fecha }));
    alCopiar(copias);
    avisar({
      texto: `${nombre}: copiado del día anterior`,
      deshacer: () => alQuitar(copias.map((r) => r.id)),
    });
  };

  return (
    <>
      <header className="encabezado">
        <h1>
          {saludo()}, {perfil.nombre}
        </h1>
      </header>

      <TiraSemana fecha={fecha} alCambiar={alCambiarFecha} conRegistros={conRegistros} />

      <section className="resumen" aria-label="Resumen del día">
        <div className="resumen-lado">
          <span className="resumen-etiqueta">Comido</span>
          <strong className="resumen-valor">{entero(total.kcal)}</strong>
          <span className="resumen-unidad">kcal</span>
        </div>
        <MedidorAguacate consumido={total.kcal} meta={meta.kcal} />
        <div className="resumen-lado">
          <span className="resumen-etiqueta">Meta</span>
          <strong className="resumen-valor">{entero(meta.kcal)}</strong>
          <span className="resumen-unidad">kcal</span>
        </div>
        <div className="macros">
          <BarraMacro nombre="Proteínas" clase="proteina" valor={total.proteinas} meta={meta.proteinasG} />
          <BarraMacro nombre="Carbohidratos" clase="carbo" valor={total.carbohidratos} meta={meta.carbohidratosG} />
          <BarraMacro nombre="Grasas" clase="grasa" valor={total.grasas} meta={meta.grasasG} />
        </div>
      </section>

      <TarjetaAgua ml={aguaMl} metaMl={metaAgua(perfil).ml} alCambiar={alCambiarAgua} />

      <section className="comidas" aria-label="Comidas del día">
        {COMIDAS.map((c) => {
          const lista = delDia.filter((r) => r.comida === c.id);
          const suma = sumar(lista);
          const metaComida = meta.kcal * REPARTO_COMIDAS[c.id];
          const hayAnterior = registros.some((r) => r.fecha === anterior && r.comida === c.id);
          return (
            <article key={c.id} className="comida">
              <header className="comida-cabeza">
                <span className={`comida-icono ${c.id}`}>
                  <Icono nombre={ICONO_COMIDA[c.id]} />
                </span>
                <div className="comida-titulo">
                  <h2>{c.nombre}</h2>
                  <p>
                    {entero(suma.kcal)} de {entero(metaComida)} kcal
                  </p>
                </div>
                <button className="boton-mas" onClick={() => alAgregar(c.id)} aria-label={`Agregar ${c.conArticulo}`}>
                  <Icono nombre="mas" />
                </button>
              </header>

              {lista.length > 0 ? (
                <>
                  <ul className="registros">
                    {lista.map((r) => (
                      <li key={r.id}>
                        <button onClick={() => alEditar(r)}>
                          <span className="registro-texto">
                            <span className="registro-nombre">{r.nombre}</span>
                            <span className="registro-cantidad">{textoPorcion(r.porcion, r.cantidad, r.gramos)}</span>
                          </span>
                          <span className="registro-kcal">
                            {entero(r.kcal)} <small>kcal</small>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className="comida-macros">
                    <span className="m proteina" aria-label={`Proteínas ${Math.round(suma.proteinas)} gramos`}>P {Math.round(suma.proteinas)} g</span>
                    <span className="m carbo" aria-label={`Carbohidratos ${Math.round(suma.carbohidratos)} gramos`}>C {Math.round(suma.carbohidratos)} g</span>
                    <span className="m grasa" aria-label={`Grasas ${Math.round(suma.grasas)} gramos`}>G {Math.round(suma.grasas)} g</span>
                  </p>
                </>
              ) : (
                hayAnterior && (
                  <button className="boton-copiar" onClick={() => copiarDelDiaAnterior(c.id, c.nombre)}>
                    <Icono nombre="copiar" tamano={18} />
                    Copiar del día anterior
                  </button>
                )
              )}
            </article>
          );
        })}
      </section>

      {/* Se marcan una vez al día: van al final para no empujar las comidas hacia abajo. */}
      {suplementos.length > 0 && (
        <TarjetaSuplementos suplementos={suplementos} tomas={tomas} fecha={fecha} alAlternar={alAlternarSuplemento} />
      )}
    </>
  );
}
