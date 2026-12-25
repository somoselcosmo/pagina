import { useRef, useState } from 'react';
import { limpiar, nuevoId } from '../../../base/formato';
import { CampoFecha, CampoLista, CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import { CampoMonto } from '../../../piezas/Monto';
import Pie from '../../../piezas/Pie';
import Segmento from '../../../piezas/Segmento';
import { ponerFijo, quitarFijo } from '../cambios';
import { useFinanzas } from '../contexto';
import { nombreFijo, proxima } from '../fijos';
import { CADA } from '../frases';
import { porUso } from '../sugerencias';
import { LARGO, PRINCIPAL, type Cada, type Fijo, type TipoMovimiento } from '../tipos';

const TIPOS = [
  { valor: 'gasto', texto: 'Sale' },
  { valor: 'ingreso', texto: 'Entra' },
] as const;

/** Algo que se paga o entra cada tanto. */
export default function HojaFijo({ fijo: f, como, alCerrar }: { fijo?: Fijo; como?: Partial<Fijo>; alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useFinanzas();
  const era = f ?? como;
  const siguiente = f ? proxima(datos, f, hoy) || f.desde : hoy;
  const [id] = useState(() => f?.id ?? nuevoId());
  const [tipo, setTipo] = useState<TipoMovimiento>(era?.tipo ?? 'gasto');
  const [nombre, setNombre] = useState(era?.nota ?? '');
  const [monto, setMonto] = useState(Math.round(era?.monto ?? 0));
  const [categoria, setCategoria] = useState(era?.categoria ?? '');
  const [cada, setCada] = useState<Cada>(era?.cada ?? 'mes');
  const [cuando, setCuando] = useState(siguiente);
  const [hasta, setHasta] = useState(era?.hasta ?? '');
  const [cuenta, setCuenta] = useState(era?.cuenta ?? PRINCIPAL);
  const [errores, setErrores] = useState<{ monto?: string; categoria?: string; hasta?: string }>({});
  const campoNombre = useRef<HTMLInputElement>(null);
  const campoMonto = useRef<HTMLInputElement>(null);

  const lista = porUso(datos, tipo, hoy);
  const categorias = [
    { valor: '', texto: 'Escoge una' },
    ...(categoria && !lista.includes(categoria) ? [...lista, categoria] : lista).map((c) => ({ valor: c, texto: c })),
  ];

  const guardar = async () => {
    const e = {
      ...(monto <= 0 && { monto: 'Escribe de cuánto es.' }),
      ...(!categoria && { categoria: 'Escoge una categoría.' }),
      // A uno que ya está sí se le puede poner una fecha de antes: así se termina.
      ...(!f && hasta && hasta < cuando && { hasta: 'Terminaría antes de empezar. Escoge una fecha después de la próxima vez.' }),
    };
    setErrores(e);
    if (e.monto) return campoMonto.current?.focus();
    if (e.categoria || e.hasta) return;
    const nuevo: Fijo = {
      id, tipo, categoria, cada, hasta, nota: limpiar(nombre), saltos: f?.saltos ?? [],
      monto: f && monto === Math.round(f.monto) ? f.monto : monto,
      // Si cambia cuándo toca, se cuenta desde la próxima vez: lo de antes ya pasó.
      desde: f && cada === f.cada && cuando === siguiente ? f.desde : cuando,
      ...(cuenta !== PRINCIPAL && { cuenta }),
    };
    if (await cambiar((d) => ponerFijo(d, nuevo), f ? 'Cambios guardados' : 'Pago fijo guardado')) alCerrar();
  };

  return (
    <Hoja
      titulo={f ? nombreFijo(f) : 'Nuevo pago fijo'}
      subtitulo={f ? undefined : 'La app te lo recuerda cuando toca, y lo anotas con un toque.'}
      alCerrar={alCerrar}
      foco={f ? undefined : campoNombre}
      aMedias={nombre !== (era?.nota ?? '') || monto !== Math.round(era?.monto ?? 0)}
      pie={
        <Pie
          texto={f ? 'Guardar cambios' : 'Guardar pago fijo'}
          alGuardar={guardar}
          eliminar={f && { etiqueta: 'Eliminar este pago fijo', accion: async () => (await cambiar((d) => quitarFijo(d, f.id), 'Pago fijo eliminado')) && alCerrar() }}
        />
      }
    >
      <Segmento
        etiqueta="Entra o sale"
        opciones={TIPOS}
        valor={tipo}
        alCambiar={(t) => {
          setTipo(t);
          if (!datos.categorias[t].includes(categoria)) setCategoria('');
        }}
      />
      <CampoTexto etiqueta="Nombre" campo={campoNombre} valor={nombre} alCambiar={setNombre} maximo={LARGO.nombre} ejemplo={tipo === 'gasto' ? 'Arriendo' : 'Salario'} />
      <CampoMonto etiqueta="Monto" campo={campoMonto} valor={monto} alCambiar={setMonto} error={errores.monto} />
      <CampoLista etiqueta="Categoría" opciones={categorias} valor={categoria} alCambiar={setCategoria} error={categoria ? undefined : errores.categoria} />
      <CampoLista etiqueta="Cada cuánto" opciones={CADA} valor={cada} alCambiar={setCada} />
      <CampoFecha etiqueta={cada === 'quincena' ? 'A partir de' : 'La próxima vez'} valor={cuando} alCambiar={setCuando} obligatoria />
      <CampoFecha etiqueta="Hasta cuándo (opcional)" valor={hasta} alCambiar={setHasta} error={hasta && hasta < cuando ? errores.hasta : undefined} />
      {datos.cuentas.length > 1 && (
        <CampoLista etiqueta="Cuenta" opciones={datos.cuentas.map((c) => ({ valor: c.id, texto: c.nombre }))} valor={cuenta} alCambiar={setCuenta} />
      )}
    </Hoja>
  );
}
