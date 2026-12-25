import { useRef, useState } from 'react';
import { mesDe } from '../../../base/fechas';
import { limpiar, nuevoId, porciento } from '../../../base/formato';
import { CampoFecha, CampoLista, CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { CampoMonto } from '../../../piezas/Monto';
import Pie from '../../../piezas/Pie';
import { usePlata } from '../../../piezas/plata';
import Segmento from '../../../piezas/Segmento';
import { abonar, ponerDeuda, quitarDeuda } from '../cambios';
import { Ficha } from '../categorias';
import { useFinanzas } from '../contexto';
import { avanceDeuda, cuentaDe } from '../cuentas';
import { conPago, proximoPago } from '../fijos';
import { cuandoToca } from '../frases';
import Anillo from '../piezas/Anillo';
import EscogerFecha from '../piezas/EscogerFecha';
import HojaMonto from '../piezas/HojaMonto';
import { CabezaDetalle, Estado } from '../piezas/partes';
import { porUso } from '../sugerencias';
import { LARGO, PRINCIPAL, type Deuda, type Movimiento, type TipoDeuda } from '../tipos';
import { Historial } from './HojasMeta';

export const FichaDeuda = ({ d }: { d: Deuda }) => <Ficha nombre={d.nombre} icono={d.tipo === 'debo' ? 'tarjeta' : 'persona'} color={d.tipo === 'debo' ? 'rojo' : 'turquesa'} />;

export function HojaDeuda({ deuda: d, alCerrar }: { deuda: Deuda; alCerrar: () => void }) {
  const { hoy, abrir } = useFinanzas();
  const p = usePlata();
  const a = avanceDeuda(d);
  const pago = proximoPago(d, hoy);
  return (
    <Hoja
      titulo={d.nombre}
      alCerrar={alCerrar}
      cabeza={
        <CabezaDetalle
          ficha={<FichaDeuda d={d} />}
          titulo={d.nombre}
          nota={d.tipo === 'debo' ? 'Lo que debo' : 'Lo que me deben'}
          etiqueta="Cambiar la deuda"
          alCambiar={() => abrir({ que: 'editar-deuda', id: d.id })}
        />
      }
      pie={
        !a.pagada && (
          <button type="button" className="boton" onClick={() => abrir({ que: 'pago', id: d.id })}>
            Anotar pago
          </button>
        )
      }
    >
      <div className="avance-grande" data-color={d.tipo === 'debo' ? 'rojo' : 'turquesa'}>
        <Anillo parte={a.parte}>
          <b>{porciento(a.parte)}</b>
        </Anillo>
        <p>
          <strong>{p.plata(a.pagado)}</strong> de {p.plata(d.monto)}
        </p>
        {a.pagada ? <Estado estado="bien">Pagada</Estado> : <p className="suave">Faltan {p.plata(a.falta)}</p>}
        {pago && (
          <p className={pago < hoy ? 'error' : 'suave'}>
            {d.cuota ? `Cuota de ${p.plata(Math.min(d.cuota, a.falta))}` : 'Próximo pago'}: {cuandoToca(pago, hoy).toLocaleLowerCase('es')}
          </p>
        )}
        {d.nota && <p className="suave">{d.nota}</p>}
      </div>
      <Historial abonos={d.abonos} uno="pago" varios="pagos" alTocar={(cual) => abrir({ que: 'pago', id: d.id, cual })} />
    </Hoja>
  );
}

const LADOS = [
  { valor: 'debo', texto: 'Yo debo' },
  { valor: 'medeben', texto: 'Me deben' },
] as const;

export function HojaEditarDeuda({ deuda: d, alCerrar }: { deuda?: Deuda; alCerrar: () => void }) {
  const { hoy, cambiar } = useFinanzas();
  // La que sigue, no la primera que se puso hace meses.
  const siguiente = d ? proximoPago(d, hoy) || (d.pago ?? '') : '';
  const [id] = useState(() => d?.id ?? nuevoId());
  const [tipo, setTipo] = useState<TipoDeuda>(d?.tipo ?? 'debo');
  const [nombre, setNombre] = useState(d?.nombre ?? '');
  const [monto, setMonto] = useState(Math.round(d?.monto ?? 0));
  const [cuota, setCuota] = useState(Math.round(d?.cuota ?? 0));
  const [pago, setPago] = useState(siguiente);
  const [nota, setNota] = useState(d?.nota ?? '');
  const [errores, setErrores] = useState<{ nombre?: string; monto?: string }>({});
  const campoNombre = useRef<HTMLInputElement>(null);
  const campoMonto = useRef<HTMLInputElement>(null);

  const guardar = async () => {
    const n = limpiar(nombre);
    const e = {
      ...(!n && { nombre: tipo === 'debo' ? 'Escribe a quién le debes.' : 'Escribe quién te debe.' }),
      ...(monto <= 0 && { monto: 'Escribe de cuánto es.' }),
    };
    setErrores(e);
    if (e.nombre) return campoNombre.current?.focus();
    if (e.monto) return campoMonto.current?.focus();
    const nueva: Deuda = {
      id, tipo, nombre: n, nota: limpiar(nota), abonos: d?.abonos ?? [],
      monto: d && monto === Math.round(d.monto) ? d.monto : monto,
      ...(cuota > 0 && { cuota }), ...(d?.pago && { pago: d.pago }),
    };
    const conFecha = pago === siguiente ? nueva : conPago(nueva, pago, hoy);
    if (await cambiar((x) => ponerDeuda(x, conFecha), d ? 'Cambios guardados' : 'Deuda creada')) alCerrar();
  };

  return (
    <Hoja
      titulo={d ? 'Cambiar deuda' : 'Nueva deuda'}
      alCerrar={alCerrar}
      foco={d ? undefined : campoNombre}
      aMedias={nombre !== (d?.nombre ?? '') || monto !== Math.round(d?.monto ?? 0) || nota !== (d?.nota ?? '')}
      pie={
        <Pie
          texto={d ? 'Guardar cambios' : 'Crear deuda'}
          alGuardar={guardar}
          eliminar={d && { etiqueta: 'Eliminar esta deuda', accion: async () => (await cambiar((x) => quitarDeuda(x, d.id), 'Deuda eliminada')) && alCerrar() }}
        />
      }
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
      <CampoMonto etiqueta="Cuota de cada mes (opcional)" valor={cuota} alCambiar={setCuota} />
      <CampoFecha etiqueta="Próximo pago (opcional)" valor={pago} alCambiar={setPago} ayuda="Con una fecha, la app te lo recuerda cada mes en Resumen." />
      <CampoTexto etiqueta="Nota (opcional)" valor={nota} alCambiar={setNota} maximo={LARGO.notaDeuda} ejemplo="Intereses del 2 %" />
    </Hoja>
  );
}

/** Anotar un pago, o corregir uno. Si se quiere, queda también como gasto, o como ingreso si es plata que me debían. */
export function HojaPago({ deuda: x, cual, alCerrar }: { deuda: Deuda; cual?: number; alCerrar: () => void }) {
  const { datos, hoy, mes, cambiar, anotado } = useFinanzas();
  const p = usePlata();
  const era = cual === undefined ? undefined : x.abonos[cual];
  const { falta: queda } = avanceDeuda(x);
  const falta = queda + (era?.monto ?? 0);
  const cuota = x.cuota ? Math.min(x.cuota, falta) : 0;
  const tipo = x.tipo === 'debo' ? 'gasto' : 'ingreso';
  // Se empieza como la última vez: con ese pago, su categoría y su cuenta.
  const ultimo = datos.movimientos.find((m) => m.id === (era ?? x.abonos.at(-1))?.mov);
  const [fecha, setFecha] = useState(era?.fecha ?? hoy);
  const [tambien, setTambien] = useState(!!ultimo);
  const lista = porUso(datos, tipo, hoy);
  const [categoria, setCategoria] = useState(ultimo?.categoria ?? lista.find((c) => /deuda|cr[eé]dito|pr[eé]stamo/i.test(c)) ?? lista.find((c) => c === 'Otros') ?? lista[0]);
  const [cuenta, setCuenta] = useState(ultimo ? cuentaDe(ultimo) : PRINCIPAL);

  const revisar = (monto: number) => (monto <= 0 ? 'Escribe cuánto se pagó.' : monto > Math.round(falta) ? `Solo faltan ${p.plata(falta)}.` : '');
  const guardar = async (escrito: number) => {
    // Con centavos traídos de otra app, «todo» se ve redondeado: se guarda exacto.
    const monto = escrito === Math.round(falta) ? falta : escrito;
    const nuevo: Movimiento | undefined =
      tambien && !era ? { id: nuevoId(), tipo, monto, categoria, fecha, nota: x.nombre, ...(cuenta !== PRINCIPAL && { cuenta }) } : undefined;
    const ok = await cambiar(
      (d) => abonar(d, x.id, { ...era, fecha, monto, ...(nuevo && { mov: nuevo.id }) }, cual, nuevo),
      era ? 'Cambios guardados' : nuevo ? `Pago anotado, también como ${tipo}` : 'Pago anotado',
    );
    if (!ok) return;
    // Con una fecha de otro mes, la persona sigue en el que estaba viendo.
    if (nuevo && mesDe(fecha) === mes) anotado(nuevo.id, fecha, tipo === 'gasto' ? 'sale' : 'entra');
    alCerrar();
  };

  return (
    <HojaMonto
      titulo={x.tipo === 'debo' ? `Pago a ${x.nombre}` : `Pago de ${x.nombre}`}
      subtitulo={`Faltan ${p.plata(queda)}.`}
      etiqueta="Monto en pesos"
      inicial={era?.monto ?? cuota}
      accion={era ? 'Guardar cambios' : 'Anotar pago'}
      revisar={revisar}
      alGuardar={guardar}
      alCerrar={alCerrar}
      opciones={era ? [] : [...(cuota && cuota < falta ? [{ texto: `La cuota: ${p.plata(cuota)}`, monto: cuota }] : []), { texto: `Todo: ${p.plata(falta)}`, monto: falta }]}
      otro={
        era && (
          <button
            type="button"
            className="boton boton-suave boton-solo-icono"
            onClick={async () => (await cambiar((d) => abonar(d, x.id, null, cual), 'Pago eliminado')) && alCerrar()}
            aria-label="Eliminar este pago"
          >
            <Icono nombre="basura" />
          </button>
        )
      }
    >
      <EscogerFecha fecha={fecha} hoy={hoy} alCambiar={setFecha} hasta={hoy} />
      {era ? (
        era.mov && <p className="ayuda">También está entre tus movimientos: si lo cambias aquí, cambia allá.</p>
      ) : (
        <>
          <label className="interruptor">
            <span>
              Anotarlo también como {tipo}
              <small>{tipo === 'gasto' ? 'Así se resta de lo que tienes. Si ya habías anotado esas compras, déjalo apagado.' : 'Así se suma a lo que tienes.'}</small>
            </span>
            <input type="checkbox" role="switch" checked={tambien} onChange={(e) => setTambien(e.target.checked)} />
          </label>
          {tambien && (
            <>
              <CampoLista
                etiqueta="Categoría"
                opciones={(lista.includes(categoria) ? lista : [...lista, categoria]).map((c) => ({ valor: c, texto: c }))}
                valor={categoria}
                alCambiar={setCategoria}
              />
              {datos.cuentas.length > 1 && (
                <CampoLista etiqueta="Cuenta" opciones={datos.cuentas.map((c) => ({ valor: c.id, texto: c.nombre }))} valor={cuenta} alCambiar={setCuenta} />
              )}
            </>
          )}
        </>
      )}
    </HojaMonto>
  );
}
