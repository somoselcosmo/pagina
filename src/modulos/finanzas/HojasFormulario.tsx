import { useRef, useState } from 'react';
import { fechaCorta } from '../../base/fechas';
import { conSigno, cuantos, limpiar, nuevoId } from '../../base/formato';
import { CampoFecha, CampoTexto } from '../../piezas/Campo';
import Hoja from '../../piezas/Hoja';
import Icono from '../../piezas/Icono';
import { CampoMonto } from '../../piezas/Monto';
import Segmento from '../../piezas/Segmento';
import { existeCategoria } from './cambios';
import { LARGO, type Abono, type DatosFinanzas, type Deuda, type Meta, type TipoDeuda, type TipoMovimiento } from './tipos';

/** Las hojas con texto: meta, deuda y categoría. */

function Historial({ abonos, hoy, uno, varios }: { abonos: Abono[]; hoy: string; uno: string; varios: string }) {
  if (!abonos.length) return null;
  return (
    <details className="tabla">
      <summary>{cuantos(abonos.length, uno, varios)}</summary>
      <ul className="historial">
        {abonos.toReversed().map((a, i) => (
          <li key={abonos.length - i}>
            <span>{fechaCorta(a.fecha, hoy)}</span>
            <span>{conSigno(a.monto)}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

function Pie({ texto, alGuardar, eliminar }: { texto: string; alGuardar: () => void; eliminar?: { etiqueta: string; accion: () => void } }) {
  return (
    <div className="pie-fila">
      {eliminar && (
        <button type="button" className="boton boton-suave boton-solo-icono" onClick={eliminar.accion} aria-label={eliminar.etiqueta}>
          <Icono nombre="basura" />
        </button>
      )}
      <button type="button" className="boton" onClick={alGuardar}>
        {texto}
      </button>
    </div>
  );
}

export function HojaMeta({ meta: m, hoy, alGuardar, alEliminar, alCerrar }: { meta?: Meta; hoy: string; alGuardar: (m: Meta) => void; alEliminar: (m: Meta) => void; alCerrar: () => void }) {
  const [id] = useState(() => m?.id ?? nuevoId());
  const [nombre, setNombre] = useState(m?.nombre ?? '');
  const [objetivo, setObjetivo] = useState(m ? Math.round(m.objetivo) : 0);
  const [limite, setLimite] = useState(m?.fechaLimite ?? '');
  const [inicial, setInicial] = useState(0);
  const [errores, setErrores] = useState<{ nombre?: string; objetivo?: string }>({});
  const campoNombre = useRef<HTMLInputElement>(null);
  const campoObjetivo = useRef<HTMLInputElement>(null);

  const guardar = () => {
    const n = limpiar(nombre);
    const e = {
      ...(!n && { nombre: 'Ponle un nombre.' }),
      ...(objetivo <= 0 && { objetivo: 'Escribe a cuánto quieres llegar.' }),
    };
    setErrores(e);
    if (e.nombre) return campoNombre.current?.focus();
    if (e.objetivo) return campoObjetivo.current?.focus();
    alGuardar({
      id,
      nombre: n,
      objetivo: m && objetivo === Math.round(m.objetivo) ? m.objetivo : objetivo,
      fechaLimite: limite,
      aportes: m?.aportes ?? (inicial > 0 ? [{ fecha: hoy, monto: inicial }] : []),
    });
  };

  return (
    <Hoja
      titulo={m ? 'Cambiar meta' : 'Nueva meta'}
      alCerrar={alCerrar}
      foco={m ? undefined : campoNombre}
      aMedias={nombre !== (m?.nombre ?? '') || objetivo !== Math.round(m?.objetivo ?? 0) || inicial > 0}
      pie={<Pie texto={m ? 'Guardar cambios' : 'Crear meta'} alGuardar={guardar} eliminar={m && { etiqueta: 'Eliminar esta meta', accion: () => alEliminar(m) }} />}
    >
      <CampoTexto etiqueta="Nombre" campo={campoNombre} valor={nombre} alCambiar={setNombre} maximo={LARGO.nombre} ejemplo="Fondo para emergencias" error={errores.nombre} />
      <CampoMonto etiqueta="Quiero llegar a" campo={campoObjetivo} valor={objetivo} alCambiar={setObjetivo} error={errores.objetivo} />
      {!m && <CampoMonto etiqueta="Ya tengo ahorrado (opcional)" valor={inicial} alCambiar={setInicial} />}
      <CampoFecha etiqueta="Para cuándo (opcional)" valor={limite} alCambiar={setLimite} ayuda="Con una fecha, la app calcula cuánto apartar cada mes." />
      {m && <Historial abonos={m.aportes} hoy={hoy} uno="aporte anotado" varios="aportes anotados" />}
    </Hoja>
  );
}

const LADOS = [
  { valor: 'debo', texto: 'Yo debo' },
  { valor: 'medeben', texto: 'Me deben' },
] as const;

export function HojaDeuda({ deuda: d, hoy, alGuardar, alEliminar, alCerrar }: { deuda?: Deuda; hoy: string; alGuardar: (d: Deuda) => void; alEliminar: (d: Deuda) => void; alCerrar: () => void }) {
  const [id] = useState(() => d?.id ?? nuevoId());
  const [tipo, setTipo] = useState<TipoDeuda>(d?.tipo ?? 'debo');
  const [nombre, setNombre] = useState(d?.nombre ?? '');
  const [monto, setMonto] = useState(d ? Math.round(d.monto) : 0);
  const [nota, setNota] = useState(d?.nota ?? '');
  const [errores, setErrores] = useState<{ nombre?: string; monto?: string }>({});
  const campoNombre = useRef<HTMLInputElement>(null);
  const campoMonto = useRef<HTMLInputElement>(null);

  const guardar = () => {
    const n = limpiar(nombre);
    const e = {
      ...(!n && { nombre: tipo === 'debo' ? 'Escribe a quién le debes.' : 'Escribe quién te debe.' }),
      ...(monto <= 0 && { monto: 'Escribe de cuánto es.' }),
    };
    setErrores(e);
    if (e.nombre) return campoNombre.current?.focus();
    if (e.monto) return campoMonto.current?.focus();
    alGuardar({
      id,
      tipo,
      nombre: n,
      monto: d && monto === Math.round(d.monto) ? d.monto : monto,
      nota: limpiar(nota),
      abonos: d?.abonos ?? [],
    });
  };

  return (
    <Hoja
      titulo={d ? 'Cambiar deuda' : 'Nueva deuda'}
      alCerrar={alCerrar}
      foco={d ? undefined : campoNombre}
      aMedias={nombre !== (d?.nombre ?? '') || monto !== Math.round(d?.monto ?? 0) || nota !== (d?.nota ?? '')}
      pie={<Pie texto={d ? 'Guardar cambios' : 'Crear deuda'} alGuardar={guardar} eliminar={d && { etiqueta: 'Eliminar esta deuda', accion: () => alEliminar(d) }} />}
    >
      <Segmento etiqueta="De quién es la deuda" opciones={LADOS} valor={tipo} alCambiar={setTipo} />
      <CampoTexto
        etiqueta={tipo === 'debo' ? '¿A quién le debes?' : '¿Quién te debe?'}
        campo={campoNombre}
        valor={nombre}
        alCambiar={setNombre}
        maximo={LARGO.nombre}
        ejemplo={tipo === 'debo' ? 'Tarjeta de crédito' : 'Un amigo'}
        error={errores.nombre}
      />
      <CampoMonto etiqueta="Monto total" campo={campoMonto} valor={monto} alCambiar={setMonto} error={errores.monto} />
      <CampoTexto etiqueta="Nota (opcional)" valor={nota} alCambiar={setNota} maximo={LARGO.notaDeuda} ejemplo="Cuota el día 15" />
      {d && <Historial abonos={d.abonos} hoy={hoy} uno="pago anotado" varios="pagos anotados" />}
    </Hoja>
  );
}

export function HojaCategoria({ datos, tipo, alGuardar, alCerrar }: { datos: DatosFinanzas; tipo: TipoMovimiento; alGuardar: (nombre: string) => void; alCerrar: () => void }) {
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const guardar = () => {
    const n = limpiar(nombre);
    if (!n) setError('Escribe el nombre de la categoría.');
    else if (existeCategoria(datos, tipo, n)) setError('Esa categoría ya existe.');
    else return alGuardar(n);
    campo.current?.focus();
  };
  return (
    <Hoja
      titulo={tipo === 'gasto' ? 'Nueva categoría de gasto' : 'Nueva categoría de ingreso'}
      alCerrar={alCerrar}
      foco={campo}
      aMedias={nombre !== ''}
      pie={<Pie texto="Crear categoría" alGuardar={guardar} />}
    >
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
    </Hoja>
  );
}
