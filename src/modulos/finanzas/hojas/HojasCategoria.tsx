import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { fechaCercana, mesCorto, mesDe, mesEnFrase, mesesEntre, nombreMes } from '../../../base/fechas';
import { cuantos, limpiar, porciento } from '../../../base/formato';
import { CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Pie from '../../../piezas/Pie';
import { usePlata } from '../../../piezas/plata';
import { categoriaIgual, ponerApariencia, ponerCategoria, quitarCategoria, renombrarCategoria } from '../cambios';
import { aspecto, aspectoDe, Ficha, FichaCategoria } from '../categorias';
import { useFinanzas } from '../contexto';
import { delMes, estadoPresupuesto, ordenar, total } from '../cuentas';
import FilaRenglon from '../FilaRenglon';
import { delMesSeDice } from '../frases';
import Barra from '../piezas/Barra';
import { EscogerAspecto } from '../piezas/Escoger';
import Grande from '../piezas/Grande';
import { BotonNuevo, CabezaDetalle, Estado, Vacio } from '../piezas/partes';
import { historia, paraDecir, promedio } from '../ritmo';
import { LARGO, type Apariencia, type TipoMovimiento } from '../tipos';

const PRIMEROS = 5;

/** Una categoría a lo largo del tiempo: cuánto va, su límite y sus movimientos. */
export function HojaCategoria({ tipo, nombre: pedida, alCerrar }: { tipo: TipoMovimiento; nombre: string; alCerrar: () => void }) {
  const { datos, hoy, mes, alCambiarMes, abrir, ver } = useFinanzas();
  const p = usePlata();
  const [nombre, setNombre] = useState(pedida);
  const existe = datos.categorias[tipo].includes(nombre) || datos.movimientos.some((m) => m.tipo === tipo && m.categoria === nombre);
  // Si se quitó, esta hoja se va con ella. Se espera un momento: puede que solo le hayan cambiado el nombre.
  const cerrar = useRef(alCerrar);
  cerrar.current = alCerrar;
  useEffect(() => {
    if (existe) return;
    const t = window.setTimeout(() => cerrar.current(), 250);
    return () => window.clearTimeout(t);
  }, [existe]);

  const deEsteMes = delMes(datos, mes);
  const suyos = deEsteMes.filter((m) => m.tipo === tipo && m.categoria === nombre);
  const va = total(suyos, tipo);
  const todo = total(deEsteMes, tipo);
  const actual = mesDe(hoy);
  const atras = mesesEntre(mes, actual);
  const meses = historia(datos, tipo, nombre, atras >= 0 && atras < 6 ? actual : mes);
  const mayor = Math.max(...meses.map((x) => x.monto));
  const suele = promedio(datos, mes, nombre, tipo);
  const limite = tipo === 'gasto' && Object.hasOwn(datos.presupuestos, nombre) ? datos.presupuestos[nombre] : 0;
  const queda = limite - va;
  const seDice = delMesSeDice(mes, hoy);

  return (
    <Hoja
      titulo={nombre}
      alCerrar={alCerrar}
      cabeza={
        <CabezaDetalle
          ficha={<FichaCategoria tipo={tipo} nombre={nombre} />}
          titulo={nombre}
          etiqueta={`Cambiar ${nombre}`}
          alCambiar={() => abrir({ que: 'editar-categoria', tipo, nombre, alTerminar: setNombre })}
        />
      }
      pie={
        <button type="button" className="boton" onClick={() => abrir({ que: 'anotar', tipo, como: { categoria: nombre } })}>
          {tipo === 'gasto' ? 'Anotar gasto' : 'Anotar ingreso'}
        </button>
      }
    >
      <div>
        <p className="suave">{nombreMes(mes)}</p>
        <Grande valor={va} tope="2.25rem" />
        <p className="suave">
          {todo > 0 && va > 0 && `El ${porciento(va / todo)} de lo que ${tipo === 'gasto' ? 'salió' : 'entró'}. `}
          {suele !== null && suele > 0 && (
            <>
              En promedio {mes === actual ? 'han sido' : 'venían siendo'} <b>{p.plata(paraDecir(suele))}</b> al mes.
            </>
          )}
        </p>
      </div>

      <div className="meses" role="group" aria-label="Los últimos meses" data-color={aspectoDe(datos, tipo, nombre).color}>
        {meses.map((x) => (
          <button
            type="button"
            key={x.mes}
            aria-pressed={x.mes === mes}
            aria-label={`${nombreMes(x.mes)}: ${p.plata(x.monto)}`}
            onClick={() => alCambiarMes(x.mes)}
            style={{ '--alto': mayor ? x.monto / mayor : 0 } as CSSProperties}
          >
            <i />
            <span>{mesCorto(x.mes)}</span>
          </button>
        ))}
      </div>

      {tipo === 'gasto' &&
        (limite ? (
          <button type="button" className="recuadro" onClick={() => abrir({ que: 'limite', categoria: nombre })}>
            <span className="recuadro-titulo">
              Límite de {p.plata(limite)} al mes <span className="enlace">Cambiar</span>
            </span>
            <Barra parte={va / limite} tono={estadoPresupuesto(va, limite)} />
            <Estado estado={estadoPresupuesto(va, limite)}>{queda < 0 ? `${seDice.pasado} ${p.plata(-queda)}` : `${seDice.sobran} ${p.plata(queda)}`}</Estado>
          </button>
        ) : (
          <BotonNuevo icono="presupuestos" alTocar={() => abrir({ que: 'limite', categoria: nombre })}>
            Ponerle un límite
          </BotonNuevo>
        ))}

      <div>
        <h3>{cuantos(suyos.length, 'movimiento', 'movimientos')}</h3>
        {suyos.length === 0 ? (
          <Vacio>No hay nada anotado aquí en {mesEnFrase(mes, hoy)}.</Vacio>
        ) : (
          <ul className="filas">
            {ordenar(suyos)
              .slice(0, PRIMEROS)
              .map((m) => (
                <FilaRenglon key={m.id} r={m} cuando={fechaCercana(m.fecha, hoy)} sinCategoria />
              ))}
          </ul>
        )}
        {suyos.length > PRIMEROS && (
          <button
            type="button"
            className="enlace"
            onClick={() => {
              alCerrar();
              ver({ filtro: tipo, categoria: nombre });
            }}
          >
            Ver los {suyos.length}
          </button>
        )}
      </div>
    </Hoja>
  );
}

/** Crear una categoría, o cambiarle el nombre, el dibujo y el color. */
export function HojaEditarCategoria({ tipo, nombre: vieja, alTerminar, alCerrar }: { tipo: TipoMovimiento; nombre?: string; alTerminar?: (nombre: string) => void; alCerrar: () => void }) {
  const { datos, cambiar } = useFinanzas();
  const propia = vieja && Object.hasOwn(datos.apariencia[tipo], vieja) ? datos.apariencia[tipo][vieja] : {};
  const [nombre, setNombre] = useState(vieja ?? '');
  const [ve, setVe] = useState<Apariencia>(propia);
  const [error, setError] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const n = limpiar(nombre);
  const igual = n ? categoriaIgual(datos, tipo, n, vieja) : undefined;

  const guardar = async () => {
    if (!n || (igual && !vieja)) {
      setError(n ? 'Esa categoría ya existe.' : 'Escribe el nombre de la categoría.');
      return campo.current?.focus();
    }
    const queda = igual ?? n;
    const ok = await cambiar(
      (d) => {
        const con = ponerCategoria(vieja ? renombrarCategoria(d, tipo, vieja, queda) : d, tipo, queda);
        return ve === propia ? con : ponerApariencia(con, tipo, queda, ve);
      },
      igual ? `${vieja} y ${igual} quedaron unidas` : vieja ? 'Cambios guardados' : 'Categoría creada',
    );
    if (!ok) return;
    alTerminar?.(queda);
    alCerrar();
  };
  const quitar = async () => {
    const usada = datos.movimientos.some((m) => m.tipo === tipo && m.categoria === vieja);
    if (await cambiar((d) => quitarCategoria(d, tipo, vieja!), `Quitaste ${vieja}${usada ? '. Sus movimientos siguen ahí' : ''}`)) alCerrar();
  };
  const sePuedeQuitar = vieja && datos.categorias[tipo].includes(vieja) && datos.categorias[tipo].length > 1;

  return (
    <Hoja
      titulo={vieja ? 'Cambiar categoría' : tipo === 'gasto' ? 'Nueva categoría de gasto' : 'Nueva categoría de ingreso'}
      alCerrar={alCerrar}
      foco={vieja ? undefined : campo}
      aMedias={nombre !== (vieja ?? '') || ve !== propia}
      pie={<Pie texto={vieja ? 'Guardar cambios' : 'Crear categoría'} alGuardar={guardar} eliminar={sePuedeQuitar ? { etiqueta: `Quitar ${vieja}`, accion: quitar } : undefined} />}
    >
      <div className="con-muestra">
        <Ficha nombre={n || 'A'} {...aspecto(nombre, ve)} />
        <CampoTexto
          etiqueta="Nombre"
          campo={campo}
          valor={nombre}
          alCambiar={(v) => {
            setNombre(v);
            setError('');
          }}
          maximo={LARGO.categoria}
          ejemplo={tipo === 'gasto' ? 'Mascotas' : 'Arriendo'}
          error={error}
        />
      </div>
      {igual && vieja && (
        <p className="nota-aparte" role="status">
          Ya tienes una que se llama {igual}. Al guardar, las dos quedan unidas en ella, con todos sus movimientos.
        </p>
      )}
      <EscogerAspecto nombre={nombre} valor={ve} alCambiar={setVe} />
    </Hoja>
  );
}
