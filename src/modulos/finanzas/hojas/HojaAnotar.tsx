import { useMemo, useRef, useState } from 'react';
import { mesDe } from '../../../base/fechas';
import { limpiar, nuevoId } from '../../../base/formato';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import Segmento from '../../../piezas/Segmento';
import { ponerFijo, ponerMovimiento, ponerTraslado, quitarMovimiento, quitarTraslado, saltar } from '../cambios';
import { FichaCategoria } from '../categorias';
import { useFinanzas, type Borrador } from '../contexto';
import { cuentaDe, esTraslado, type Renglon } from '../cuentas';
import { atrasadas, nombreFijo, parecido, volverFijo } from '../fijos';
import { CADA } from '../frases';
import { OpcionLista } from '../piezas/Campo';
import Dibujo from '../piezas/Dibujo';
import { EscogerCuenta } from '../piezas/Escoger';
import EscogerFecha from '../piezas/EscogerFecha';
import { MontoGrande, TeclasMonto, useMonto } from '../piezas/Monto';
import { Pie } from '../piezas/partes';
import { usePlata } from '../piezas/plata';
import { loDeSiempre, notasPara, porUso } from '../sugerencias';
import { FUERA, LARGO, PRINCIPAL, type Cada, type Movimiento, type TipoMovimiento, type Traslado } from '../tipos';

type Modo = TipoMovimiento | 'traslado';

const MODOS = [
  { valor: 'gasto', texto: 'Gasto' },
  { valor: 'ingreso', texto: 'Ingreso' },
  { valor: 'traslado', texto: 'Traslado' },
] as const;
const REPETIR = [{ valor: '', texto: 'No se repite' }, ...CADA] as const;
/** Las categorías que se ven al abrir. Van por uso, así que casi siempre basta con estas. */
const PRIMERAS = 5;

interface Props {
  /** Si viene, se está cambiando algo que ya se anotó */
  renglon?: Renglon;
  tipo?: Modo;
  /** Con qué empieza uno nuevo */
  como?: Borrador;
  alCerrar: () => void;
}

/** Anotar un gasto, un ingreso o un traslado, o cambiar uno. */
export default function HojaAnotar({ renglon, tipo, como, alCerrar }: Props) {
  const { datos, hoy, mes, abrir, cambiar, anotado } = useFinanzas();
  const p = usePlata();
  const t = renglon && esTraslado(renglon) ? renglon : undefined;
  const m = renglon && !esTraslado(renglon) ? renglon : undefined;
  const ajuste = t && (t.de === FUERA || t.a === FUERA);
  const era: Borrador | undefined = m ?? como;
  const variasCuentas = datos.cuentas.length > 1;
  const enLista = (c: string) => (datos.cuentas.some((x) => x.id === c) ? c : PRINCIPAL);

  const [id] = useState(() => renglon?.id ?? nuevoId()); // fijo: con dos toques seguidos no se anota dos veces
  const [modo, setModo] = useState<Modo>(t ? 'traslado' : (m?.tipo ?? tipo ?? 'gasto'));
  const escrito = useMonto(renglon?.monto ?? como?.monto);
  const [categoria, setCategoria] = useState(era?.categoria ?? '');
  // Lo nuevo empieza en la cuenta que se usó de última.
  const [cuenta, setCuenta] = useState(() => enLista(cuentaDe((era?.monto || era?.cuenta ? era : datos.movimientos.at(-1)) ?? {})));
  const [de, setDe] = useState(t?.de ?? cuenta);
  const [a, setA] = useState(t?.a ?? como?.a ?? datos.cuentas.find((c) => c.id !== cuenta)?.id ?? FUERA);
  const [fecha, setFecha] = useState(renglon?.fecha ?? como?.fecha ?? hoy);
  const notaInicial = renglon?.nota ?? como?.nota ?? '';
  const [nota, setNota] = useState(notaInicial);
  const [cada, setCada] = useState<Cada | ''>('');
  /** Se parece a un pago fijo, pero la persona dijo que no es ese */
  const [aparte, setAparte] = useState(false);
  const [falta, setFalta] = useState<'monto' | 'categoria' | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const grupo = useRef<HTMLDivElement>(null);
  const { monto } = escrito;

  const enCategorias = modo === 'traslado' ? 'gasto' : modo;
  const usadas = useMemo(() => porUso(datos, enCategorias, hoy), [datos, enCategorias, hoy]);
  const [todas, setTodas] = useState(false);
  const corta = !todas && usadas.length > PRIMERAS + 1;
  const primeras = corta ? usadas.slice(0, PRIMERAS) : usadas;
  // La escogida se ve siempre, aunque no sea de las primeras o ya se haya quitado de la lista.
  const categorias = categoria && !primeras.includes(categoria) ? [...primeras, categoria] : primeras;
  const siempre = useMemo(() => (renglon || como || modo === 'traslado' ? [] : loDeSiempre(datos, modo, hoy)), [renglon, como, modo, datos, hoy]);
  const notas = modo !== 'traslado' && categoria ? notasPara(datos, modo, categoria, nota, hoy) : [];
  const fijo = datos.fijos.find((f) => f.id === era?.fijo?.id);
  const debe = m && datos.deudas.find((x) => x.abonos.some((y) => y.mov === m.id));
  // Anotado a mano, un pago fijo que falta ya no se sigue recordando.
  const igualA = !renglon && !era?.fijo && modo !== 'traslado' && monto > 0 && categoria ? parecido(datos, { tipo: modo, categoria, monto, nota: limpiar(nota), fecha }, hoy) : undefined;
  const esEse = !!igualA && !aparte;

  const cambiarModo = (nuevo: Modo) => {
    setModo(nuevo);
    if (nuevo !== 'traslado' && !datos.categorias[nuevo].includes(categoria)) setCategoria(m?.tipo === nuevo ? m.categoria : '');
  };
  const escogerCategoria = (c: string) => {
    setCategoria(c);
    setFalta(null);
  };

  const guardar = async () => {
    if (monto <= 0) {
      setFalta('monto');
      return campo.current?.focus();
    }
    if (modo === 'traslado') {
      const nuevo: Traslado = { id, fecha, monto, de, a, nota: limpiar(nota) };
      if (await cambiar((d) => ponerTraslado(d, nuevo), t ? 'Cambios guardados' : 'Traslado anotado')) {
        anotado(id, fecha);
        alCerrar();
      }
      return;
    }
    if (!categoria) {
      setFalta('categoria');
      return grupo.current?.scrollIntoView({ block: 'nearest' });
    }
    const nuevo: Movimiento = {
      id, tipo: modo, monto, categoria, fecha, nota: limpiar(nota), ...(cuenta !== PRINCIPAL && { cuenta }),
      ...(esEse ? { fijo: { id: igualA.id, fecha: igualA.fecha } } : era?.fijo && { fijo: era.fijo }),
    };
    const repite = cada && !esEse && volverFijo(nuevo, cada, nuevoId());
    const aviso = m ? 'Cambios guardados' : modo === 'gasto' ? 'Gasto anotado' : 'Ingreso anotado';
    const ok = await cambiar(
      (d) => (repite ? ponerFijo(ponerMovimiento(d, repite.movimiento), repite.fijo) : ponerMovimiento(d, nuevo)),
      repite ? `${aviso}. Quedó entre tus pagos fijos` : esEse ? `${aviso}: es tu pago fijo ${igualA.nombre}` : aviso,
    );
    if (!ok) return;
    // Un pago fijo atrasado puede ser del mes pasado: la persona sigue viendo «Lo que viene».
    if (!como?.fijo || mesDe(fecha) === mes) anotado(id, fecha, m ? undefined : modo === 'gasto' ? 'sale' : 'entra');
    alCerrar();
  };
  const hacerYCerrar = async (hacer: Parameters<typeof cambiar>[0], aviso: string) => (await cambiar(hacer, aviso)) && alCerrar();

  const viejas = fijo && !m ? atrasadas(datos, fijo, hoy) : [];
  const quePasa = ajuste ? 'Ajuste de saldo' : t ? 'Cambiar traslado' : m ? 'Cambiar movimiento' : 'Anotar';
  const eliminar = renglon && {
    etiqueta: t ? 'Eliminar' : 'Eliminar este movimiento',
    accion: () => hacerYCerrar((d) => (t ? quitarTraslado(d, id) : quitarMovimiento(d, id)), ajuste ? 'Ajuste eliminado' : t ? 'Traslado eliminado' : 'Movimiento eliminado'),
  };
  const conModos = !t && (m || !variasCuentas ? MODOS.slice(0, 2) : MODOS);

  return (
    <Hoja
      titulo={quePasa}
      subtitulo={ajuste ? 'No cuenta como gasto ni como ingreso.' : undefined}
      clase="hoja-anotar"
      alCerrar={alCerrar}
      foco={campo}
      aMedias={(monto > 0 && !escrito.intacto) || nota !== notaInicial}
      cabeza={conModos ? <Segmento etiqueta="Tipo" opciones={conModos} valor={modo} alCambiar={cambiarModo} /> : undefined}
      pie={
        <>
          <TeclasMonto escrito={escrito} />
          <Pie texto={renglon ? 'Guardar cambios' : modo === 'gasto' ? 'Anotar gasto' : modo === 'ingreso' ? 'Anotar ingreso' : 'Anotar traslado'} alGuardar={guardar} eliminar={eliminar} />
        </>
      }
    >
      <MontoGrande etiqueta="Monto en pesos" campo={campo} escrito={escrito} alEnter={guardar} error={falta === 'monto' && !monto ? 'Escribe cuánto fue.' : undefined} />
      {igualA && (
        <div className="opciones es-fijo aparece">
          <button type="button" className="opcion" aria-pressed={esEse} onClick={() => setAparte(!aparte)}>
            <Icono nombre={esEse ? 'listo' : 'calendario'} tamano={18} />
            Es mi pago fijo {igualA.nombre}
          </button>
        </div>
      )}

      {siempre.length > 0 && (
        <div className="filtros" role="group" aria-label="Lo de siempre">
          {siempre.map((x) => (
            <button
              type="button"
              key={x.id}
              className="opcion con-ficha"
              onClick={() => {
                escrito.poner(x.monto);
                escogerCategoria(x.categoria);
                setNota(x.nota);
                setCuenta(enLista(cuentaDe(x)));
              }}
            >
              <FichaCategoria tipo={x.tipo} nombre={x.categoria} tamano={17} />
              {x.nota || x.categoria} <b>{p.plata(x.monto)}</b>
            </button>
          ))}
        </div>
      )}

      {modo === 'traslado' ? (
        !ajuste && (
          <>
            <div>
              <p className="etiqueta">Sale de</p>
              <EscogerCuenta
                etiqueta="Sale de"
                valor={de}
                alCambiar={(c) => {
                  if (c === a) setA(de);
                  setDe(c);
                }}
              />
            </div>
            <div>
              <p className="etiqueta">Llega a</p>
              <EscogerCuenta
                etiqueta="Llega a"
                valor={a}
                alCambiar={(c) => {
                  if (c === de) setDe(a);
                  setA(c);
                }}
              />
            </div>
          </>
        )
      ) : (
        <div role="group" aria-label="Categoría" ref={grupo} className="grupo">
          {falta === 'categoria' && (
            <p className="error" role="alert">
              Escoge una categoría.
            </p>
          )}
          <div className="opciones aparece" key={modo}>
            {categorias.map((c) => (
              <button type="button" key={c} className="opcion con-ficha" aria-pressed={c === categoria} onClick={() => escogerCategoria(c)}>
                <FichaCategoria tipo={modo} nombre={c} tamano={17} />
                {c}
              </button>
            ))}
            {corta ? (
              <button type="button" key="mas" className="opcion opcion-nueva" onClick={() => setTodas(true)}>
                <Dibujo nombre="abrir" tamano={18} />
                Más categorías
              </button>
            ) : (
              <button type="button" key="otra" className="opcion opcion-nueva" onClick={() => abrir({ que: 'editar-categoria', tipo: modo, alTerminar: escogerCategoria })}>
                <Icono nombre="mas" tamano={18} />
                Otra categoría
              </button>
            )}
          </div>
        </div>
      )}

      <EscogerFecha fecha={fecha} hoy={hoy} alCambiar={setFecha} />

      {modo !== 'traslado' && variasCuentas && <EscogerCuenta etiqueta="Cuenta" valor={cuenta} alCambiar={setCuenta} />}

      <div>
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
        {notas.length > 0 && (
          <div className="opciones notas" role="group" aria-label="Notas que has usado">
            {notas.map((n) => (
              <button type="button" key={n} className="opcion" onClick={() => setNota(n)}>
                {n}
              </button>
            ))}
          </div>
        )}
      </div>

      {modo !== 'traslado' && (
        <div className="opciones">
          {fijo ? (
            <button type="button" className="opcion" onClick={() => abrir({ que: 'fijo', id: fijo.id })}>
              <Icono nombre="calendario" tamano={18} />
              Pago fijo: {nombreFijo(fijo)}
            </button>
          ) : (
            !debe && !esEse && <OpcionLista etiqueta="Se repite" icono="repetir" sinEscoger="Se repite" opciones={REPETIR} valor={cada} alCambiar={setCada} />
          )}
          {m && (
            <button
              type="button"
              className="opcion"
              onClick={() => {
                const { categoria: c, nota: n, cuenta: x } = m;
                alCerrar();
                abrir({ que: 'anotar', tipo: m.tipo, como: { monto: m.monto, categoria: c, nota: n, cuenta: x } });
              }}
            >
              <Icono nombre="copiar" tamano={18} />
              Anotar otro igual
            </button>
          )}
        </div>
      )}
      {debe && <p className="ayuda">Es un pago de «{debe.nombre}»: si lo cambias aquí, también cambia allá.</p>}

      {fijo && !m && como?.fijo && (
        <div className="opciones">
          <button type="button" className="enlace" onClick={() => hacerYCerrar((d) => saltar(d, fijo.id, [como.fijo!.fecha]), 'Listo, esta vez no se anota')}>
            Dejar pasar esta vez
          </button>
          {viejas.length > 1 && (
            <button type="button" className="enlace" onClick={() => hacerYCerrar((d) => saltar(d, fijo.id, viejas), 'Listo, no se anotan')}>
              Dejar pasar las {viejas.length} atrasadas
            </button>
          )}
        </div>
      )}
    </Hoja>
  );
}
