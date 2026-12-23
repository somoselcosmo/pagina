import { useRef, useState } from 'react';
import { mesDe } from '../../base/fechas';
import { limpiar, nuevoId } from '../../base/formato';
import EscogerFecha from '../../piezas/EscogerFecha';
import Hoja from '../../piezas/Hoja';
import Icono from '../../piezas/Icono';
import { MontoGrande, TeclasMonto } from '../../piezas/Monto';
import Segmento from '../../piezas/Segmento';
import IconoCategoria from './iconoCategoria';
import { LARGO, type DatosFinanzas, type Movimiento, type TipoMovimiento } from './tipos';

interface Props {
  datos: DatosFinanzas;
  hoy: string;
  /** El mes que se está viendo: ahí queda la fecha si no es el actual */
  mes: string;
  /** Si viene, se está cambiando uno que ya existe */
  movimiento?: Movimiento;
  tipoInicial?: TipoMovimiento;
  alGuardar: (m: Movimiento) => void;
  alEliminar: (m: Movimiento) => void;
  /** Abre la hoja de categoría nueva y devuelve el nombre, o null si se cerró sin crearla */
  alCrearCategoria: (tipo: TipoMovimiento, alCrear: (nombre: string) => void) => void;
  alCerrar: () => void;
}

const TIPOS = [
  { valor: 'gasto', texto: 'Gasto' },
  { valor: 'ingreso', texto: 'Ingreso' },
] as const;

export default function HojaAnotar({ datos, hoy, mes, movimiento: m, tipoInicial, alGuardar, alEliminar, alCrearCategoria, alCerrar }: Props) {
  const [id] = useState(() => m?.id ?? nuevoId()); // fijo: con dos toques seguidos no se anota dos veces
  const [tipo, setTipo] = useState<TipoMovimiento>(m?.tipo ?? tipoInicial ?? 'gasto');
  const [monto, setMonto] = useState(m ? Math.round(m.monto) : 0);
  const [categoria, setCategoria] = useState(m?.categoria ?? '');
  const [fecha, setFecha] = useState(m?.fecha ?? (mesDe(hoy) === mes ? hoy : `${mes}-01`));
  const [nota, setNota] = useState(m?.nota ?? '');
  const [falta, setFalta] = useState<'monto' | 'categoria' | null>(null);
  const campoMonto = useRef<HTMLInputElement>(null);
  const grupo = useRef<HTMLDivElement>(null);

  // Si la categoría ya no está en la lista (se quitó), se muestra igual para no perderla.
  const lista = datos.categorias[tipo];
  const categorias = categoria && !lista.includes(categoria) ? [...lista, categoria] : lista;

  const cambiarTipo = (t: TipoMovimiento) => {
    setTipo(t);
    setCategoria((c) => (datos.categorias[t].includes(c) ? c : m && m.tipo === t ? m.categoria : ''));
  };

  const guardar = () => {
    if (monto <= 0) {
      setFalta('monto');
      campoMonto.current?.focus();
      return;
    }
    if (!categoria) {
      setFalta('categoria');
      grupo.current?.scrollIntoView({ block: 'nearest' });
      return;
    }
    alGuardar({
      id,
      tipo,
      // Un monto traído con centavos no se redondea si no se tocó.
      monto: m && monto === Math.round(m.monto) ? m.monto : monto,
      categoria,
      fecha,
      nota: limpiar(nota),
    });
  };

  return (
    <Hoja
      titulo={m ? 'Cambiar movimiento' : 'Anotar'}
      clase="hoja-anotar"
      alCerrar={alCerrar}
      foco={campoMonto}
      aMedias={monto > 0 || nota !== ''}
      cabeza={<Segmento etiqueta="Tipo" opciones={TIPOS} valor={tipo} alCambiar={cambiarTipo} />}
      pie={
        <>
          <TeclasMonto
            valor={monto}
            alCambiar={(v) => {
              setMonto(v);
              setFalta(null);
            }}
          />
          <div className="pie-fila">
            {m && (
              <button type="button" className="boton boton-suave boton-solo-icono" onClick={() => alEliminar(m)} aria-label="Eliminar este movimiento">
                <Icono nombre="basura" />
              </button>
            )}
            <button type="button" className="boton" onClick={guardar}>
              {m ? 'Guardar cambios' : tipo === 'gasto' ? 'Anotar gasto' : 'Anotar ingreso'}
            </button>
          </div>
        </>
      }
    >
      <MontoGrande
        etiqueta="Monto en pesos"
        campo={campoMonto}
        valor={monto}
        alCambiar={(v) => {
          setMonto(v);
          setFalta(null);
        }}
        alEnter={guardar}
        error={falta === 'monto' ? 'Escribe cuánto fue.' : undefined}
      />

      <div className="grupo" role="group" aria-label="Categoría" ref={grupo}>
        {falta === 'categoria' && (
          <p className="error" role="alert">
            Escoge una categoría.
          </p>
        )}
        <div className="opciones aparece" key={tipo}>
          {categorias.map((c) => (
            <button
              type="button"
              key={c}
              className="opcion"
              aria-pressed={c === categoria}
              onClick={() => {
                setCategoria(c);
                setFalta(null);
              }}
            >
              <IconoCategoria nombre={c} tamano={18} />
              {c}
            </button>
          ))}
          <button
            type="button"
            className="opcion opcion-nueva"
            onClick={() =>
              alCrearCategoria(tipo, (nombre) => {
                setCategoria(nombre);
                setFalta(null);
              })
            }
          >
            <Icono nombre="mas" tamano={18} />
            Otra categoría
          </button>
        </div>
      </div>

      <EscogerFecha fecha={fecha} hoy={hoy} alCambiar={setFecha} />

      <input
        className="nota"
        aria-label="Nota (opcional)"
        placeholder="Nota (opcional)"
        maxLength={LARGO.nota}
        autoComplete="off"
        enterKeyHint="done"
        value={nota}
        onChange={(e) => setNota(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
    </Hoja>
  );
}
