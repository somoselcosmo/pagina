import { useEffect, useState } from 'react';
import { mesDe } from '../../base/fechas';
import { useCajon } from '../../base/cajon';
import { useColoresDe } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import { useGuardar, type Aviso } from '../../piezas/avisos';
import BarraAbajo from '../../piezas/BarraAbajo';
import Icono from '../../piezas/Icono';
import {
  abonar, aportar, deshacerAbono, deshacerAporte, ponerCategoria, ponerDeuda, ponerLimite, ponerMeta, ponerMovimiento, quitarCategoria,
  quitarDeuda, quitarMeta, quitarMovimiento,
} from './cambios';
import { filtrar, type Filtro } from './cuentas';
import { finanzas } from './datos';
import HojaAnotar from './HojaAnotar';
import type { HojaFinanzas } from './hojas';
import { HojaCategoria, HojaDeuda, HojaMeta } from './HojasFormulario';
import { HojaAporte, HojaLimite, HojaPago } from './HojasMontos';
import Metas from './Metas';
import Movimientos from './Movimientos';
import Opciones from './Opciones';
import Presupuestos from './Presupuestos';
import Resumen from './Resumen';
import type { DatosFinanzas, Deuda, Meta, Movimiento, TipoMovimiento } from './tipos';

export type VistaFinanzas = 'resumen' | 'movimientos' | 'presupuestos' | 'metas' | 'opciones';

const TITULOS: Record<VistaFinanzas, string> = {
  resumen: 'Finanzas',
  movimientos: 'Movimientos',
  presupuestos: 'Presupuestos',
  metas: 'Metas y deudas',
  opciones: 'Opciones de Finanzas',
};

const SECCIONES = [
  { id: 'resumen', texto: 'Resumen', icono: 'resumen' },
  { id: 'movimientos', texto: 'Movimientos', icono: 'movimientos' },
  { id: 'presupuestos', texto: 'Presupuestos', icono: 'presupuestos' },
  { id: 'metas', texto: 'Metas', icono: 'metas' },
] as const;

interface Props {
  vista: VistaFinanzas;
  alCambiarVista: (v: VistaFinanzas) => void;
  alSalir: () => void;
  alTraer: () => void;
  /** Entrar con la hoja de anotar ya abierta */
  anotar?: boolean;
}

export default function Finanzas({ vista, alCambiarVista, alSalir, alTraer, anotar }: Props) {
  const datos = useCajon(finanzas);
  const hoy = useHoy();
  const guardar = useGuardar();
  const [mes, setMes] = useState(mesDe(hoy));
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [busqueda, setBusqueda] = useState('');
  const [hoja, setHoja] = useState<HojaFinanzas | null>(anotar ? { que: 'anotar' } : null);
  /** Categoría nueva creada sin salir de la hoja de anotar: va encima de ella */
  const [creando, setCreando] = useState<{ tipo: TipoMovimiento; alCrear: (nombre: string) => void } | null>(null);

  /** El movimiento que se acaba de guardar, mientras se ve pintado en la lista */
  const [recien, setRecien] = useState('');
  useEffect(() => {
    if (!recien) return;
    const t = window.setTimeout(() => setRecien(''), 2000);
    return () => window.clearTimeout(t);
  }, [recien]);

  useColoresDe('finanzas');

  const cerrar = () => setHoja(null);
  /** Guarda y, si quedó, cierra la hoja. */
  const cambiar = async (hacer: (d: DatosFinanzas) => DatosFinanzas, aviso: string, revertir: (d: DatosFinanzas) => DatosFinanzas) => {
    const a: Aviso = { texto: aviso, deshacer: () => finanzas.cambiar(revertir) };
    const ok = await guardar(() => finanzas.cambiar(hacer), a);
    if (ok) cerrar();
    return ok;
  };

  const guardarMovimiento = async (nuevo: Movimiento, anterior?: Movimiento) => {
    const ok = await cambiar(
      (d) => ponerMovimiento(d, nuevo),
      anterior ? 'Cambios guardados' : nuevo.tipo === 'gasto' ? 'Gasto anotado' : 'Ingreso anotado',
      (d) => (anterior ? ponerMovimiento(d, anterior) : quitarMovimiento(d, nuevo.id)),
    );
    if (!ok) return;
    // Que siempre se vea lo que se acaba de anotar: pintado, en su mes y sin un filtro que lo esconda.
    setRecien(nuevo.id);
    setMes(mesDe(nuevo.fecha));
    if (!filtrar([nuevo], filtro, busqueda).length) {
      setFiltro('todos');
      setBusqueda('');
    }
  };
  const eliminarMovimiento = (m: Movimiento) => {
    const lugar = datos.movimientos.findIndex((x) => x.id === m.id);
    return cambiar((d) => quitarMovimiento(d, m.id), 'Movimiento eliminado', (d) => ponerMovimiento(d, m, lugar));
  };

  const guardarMeta = (m: Meta) => {
    const antes = datos.metas.find((x) => x.id === m.id);
    return cambiar((d) => ponerMeta(d, m), antes ? 'Cambios guardados' : 'Meta creada', (d) => (antes ? ponerMeta(d, antes) : quitarMeta(d, m.id)));
  };
  const eliminarMeta = (m: Meta) => {
    const lugar = datos.metas.findIndex((x) => x.id === m.id);
    return cambiar((d) => quitarMeta(d, m.id), 'Meta eliminada', (d) => ponerMeta(d, m, lugar));
  };
  const guardarDeuda = (x: Deuda) => {
    const antes = datos.deudas.find((y) => y.id === x.id);
    return cambiar((d) => ponerDeuda(d, x), antes ? 'Cambios guardados' : 'Deuda creada', (d) => (antes ? ponerDeuda(d, antes) : quitarDeuda(d, x.id)));
  };
  const eliminarDeuda = (x: Deuda) => {
    const lugar = datos.deudas.findIndex((y) => y.id === x.id);
    return cambiar((d) => quitarDeuda(d, x.id), 'Deuda eliminada', (d) => ponerDeuda(d, x, lugar));
  };
  const crearCategoria = (tipo: TipoMovimiento, nombre: string) =>
    guardar(() => finanzas.cambiar((d) => ponerCategoria(d, tipo, nombre)), {
      texto: `Categoría creada: ${nombre}`,
      deshacer: () => finanzas.cambiar((d) => quitarCategoria(d, tipo, nombre)),
    });

  const movimiento = hoja?.que === 'movimiento' ? datos.movimientos.find((m) => m.id === hoja.id) : undefined;
  const meta = hoja?.que === 'meta' || hoja?.que === 'aporte' ? datos.metas.find((m) => m.id === hoja.id) : undefined;
  const deuda = hoja?.que === 'deuda' || hoja?.que === 'pago' ? datos.deudas.find((x) => x.id === hoja.id) : undefined;

  return (
    <>
      <header className="cabeza cabeza-modulo">
        <button
          type="button"
          className="boton-icono"
          onClick={() => (vista === 'opciones' ? alCambiarVista('resumen') : alSalir())}
          aria-label={vista === 'opciones' ? 'Volver al resumen' : 'Volver a Inicio'}
        >
          <Icono nombre="atras" />
        </button>
        <h1 key={vista}>{TITULOS[vista]}</h1>
        {vista !== 'opciones' && (
          <button type="button" className="boton-icono" onClick={() => alCambiarVista('opciones')} aria-label="Opciones de Finanzas">
            <Icono nombre="ajustes" />
          </button>
        )}
      </header>

      {/* Cada sección empieza desde arriba. */}
      <main className="contenido modulo-finanzas" key={vista}>
        {vista !== 'resumen' && <div className="cenefa" aria-hidden="true" />}
        {vista === 'resumen' && (
          <Resumen
            datos={datos}
            hoy={hoy}
            mes={mes}
            alCambiarMes={setMes}
            abrir={setHoja}
            alVer={(v) => {
              setFiltro('todos');
              setBusqueda('');
              alCambiarVista(v);
            }}
            alVerCategoria={(c) => {
              setFiltro('gasto');
              setBusqueda(c);
              alCambiarVista('movimientos');
            }}
            alTraer={alTraer}
            recien={recien}
          />
        )}
        {vista === 'movimientos' && (
          <Movimientos
            datos={datos}
            hoy={hoy}
            mes={mes}
            alCambiarMes={setMes}
            filtro={filtro}
            alFiltrar={setFiltro}
            busqueda={busqueda}
            alBuscar={setBusqueda}
            abrir={setHoja}
            recien={recien}
          />
        )}
        {vista === 'presupuestos' && <Presupuestos datos={datos} hoy={hoy} mes={mes} alCambiarMes={setMes} abrir={setHoja} />}
        {vista === 'metas' && <Metas datos={datos} hoy={hoy} abrir={setHoja} />}
        {vista === 'opciones' && <Opciones datos={datos} hoy={hoy} abrir={setHoja} alTraer={alTraer} />}
      </main>

      <BarraAbajo
        etiqueta="Secciones de Finanzas"
        botones={SECCIONES}
        actual={vista === 'opciones' ? null : vista}
        alIr={alCambiarVista}
        central={{ texto: 'Anotar', icono: 'mas', accion: () => setHoja({ que: 'anotar' }) }}
      />

      {(hoja?.que === 'anotar' || movimiento) && (
        <HojaAnotar
          datos={datos}
          hoy={hoy}
          mes={mes}
          movimiento={movimiento}
          tipoInicial={hoja?.que === 'anotar' ? hoja.tipo : undefined}
          alGuardar={(m) => guardarMovimiento(m, movimiento)}
          alEliminar={eliminarMovimiento}
          alCrearCategoria={(tipo, alCrear) => setCreando({ tipo, alCrear })}
          alCerrar={cerrar}
        />
      )}
      {hoja?.que === 'limite' && (
        <HojaLimite
          categoria={hoja.categoria}
          limite={Object.hasOwn(datos.presupuestos, hoja.categoria) ? datos.presupuestos[hoja.categoria] : 0}
          alGuardar={(v) => {
            const { categoria } = hoja;
            const antes = Object.hasOwn(datos.presupuestos, categoria) ? datos.presupuestos[categoria] : 0;
            cambiar((d) => ponerLimite(d, categoria, v), v > 0 ? 'Límite guardado' : 'Límite quitado', (d) => ponerLimite(d, categoria, antes));
          }}
          alCerrar={cerrar}
        />
      )}
      {hoja?.que === 'meta' && (!hoja.id || meta) && <HojaMeta meta={meta} hoy={hoy} alGuardar={guardarMeta} alEliminar={eliminarMeta} alCerrar={cerrar} />}
      {hoja?.que === 'aporte' && meta && (
        <HojaAporte
          meta={meta}
          hoy={hoy}
          retirar={hoja.retirar}
          alGuardar={(monto) => {
            const a = { fecha: hoy, monto };
            cambiar((d) => aportar(d, meta.id, a), monto > 0 ? 'Aporte anotado' : 'Retiro anotado', (d) => deshacerAporte(d, meta.id, a));
          }}
          alCerrar={cerrar}
        />
      )}
      {hoja?.que === 'deuda' && (!hoja.id || deuda) && <HojaDeuda deuda={deuda} hoy={hoy} alGuardar={guardarDeuda} alEliminar={eliminarDeuda} alCerrar={cerrar} />}
      {hoja?.que === 'pago' && deuda && (
        <HojaPago
          deuda={deuda}
          alGuardar={(monto) => {
            const a = { fecha: hoy, monto };
            cambiar((d) => abonar(d, deuda.id, a), 'Pago anotado', (d) => deshacerAbono(d, deuda.id, a));
          }}
          alCerrar={cerrar}
        />
      )}
      {hoja?.que === 'categoria' && (
        <HojaCategoria datos={datos} tipo={hoja.tipo} alGuardar={async (n) => (await crearCategoria(hoja.tipo, n)) && cerrar()} alCerrar={cerrar} />
      )}
      {creando && (
        <HojaCategoria
          datos={datos}
          tipo={creando.tipo}
          alGuardar={async (n) => {
            if (!(await crearCategoria(creando.tipo, n))) return;
            creando.alCrear(n);
            setCreando(null);
          }}
          alCerrar={() => setCreando(null)}
        />
      )}
    </>
  );
}
