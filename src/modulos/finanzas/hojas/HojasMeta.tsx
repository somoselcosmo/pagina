import { useRef, useState } from 'react';
import { fechaCercana, mesDe, mesEnFrase } from '../../../base/fechas';
import { cuantos, limpiar, nuevoId, porciento } from '../../../base/formato';
import { CampoFecha, CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { CampoMonto } from '../../../piezas/Monto';
import Pie from '../../../piezas/Pie';
import { usePlata } from '../../../piezas/plata';
import Segmento from '../../../piezas/Segmento';
import { aportar, ponerMeta, quitarMeta } from '../cambios';
import { aspecto, Ficha } from '../categorias';
import { useFinanzas } from '../contexto';
import { avanceMeta } from '../cuentas';
import Anillo from '../piezas/Anillo';
import { EscogerAspecto } from '../piezas/Escoger';
import EscogerFecha from '../piezas/EscogerFecha';
import HojaMonto from '../piezas/HojaMonto';
import { CabezaDetalle, Estado } from '../piezas/partes';
import { LARGO, type Abono, type Apariencia, type Meta } from '../tipos';

/** Lo que falta para una meta, y cuánto apartar para llegar a tiempo. */
export function FaltaMeta({ m }: { m: Meta }) {
  const { hoy } = useFinanzas();
  const p = usePlata();
  const a = avanceMeta(m, hoy);
  if (a.cumplida) return <Estado estado="bien">Meta cumplida</Estado>;
  if (a.porMes === null) return `Faltan ${p.plata(a.falta)}${a.vencida ? ' y la fecha ya pasó' : ''}`;
  if (a.ultimoMes) return `Aparta ${p.plata(a.falta)} este mes y llegas a tiempo`;
  const cuando = mesEnFrase(mesDe(m.fechaLimite), hoy);
  if (!a.esteMes) {
    return (
      <>
        <Estado estado="bien">Ya apartaste este mes</Estado>
        <span>Así llegas en {cuando}</span>
      </>
    );
  }
  return a.esteMes < a.porMes ? `Aparta ${p.plata(a.esteMes)} más este mes y llegas en ${cuando}` : `Aparta ${p.plata(a.porMes)} al mes y llegas en ${cuando}`;
}

/** Los aportes o los pagos que se han anotado. Al tocar uno se puede corregir o eliminar. */
export function Historial({ abonos, uno, varios, alTocar }: { abonos: Abono[]; uno: string; varios: string; alTocar: (cual: number) => void }) {
  const { hoy } = useFinanzas();
  const p = usePlata();
  if (!abonos.length) return null;
  // El más nuevo primero, sin perder cuál es cuál: van en el orden en que se anotaron.
  const orden = abonos.map((a, i) => ({ a, i })).sort((x, y) => (x.a.fecha < y.a.fecha ? 1 : x.a.fecha > y.a.fecha ? -1 : y.i - x.i));
  return (
    <div>
      <h3>{cuantos(abonos.length, uno, varios)}</h3>
      <ul className="filas historial">
        {orden.map(({ a, i }) => (
          <li key={i}>
            <button type="button" className="fila" onClick={() => alTocar(i)}>
              <span className="fila-texto">{fechaCercana(a.fecha, hoy)}</span>
              <span className={`fila-monto${a.monto < 0 ? '' : ' entro'}`}>{p.conSigno(a.monto)}</span>
              <Icono nombre="lapiz" tamano={16} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HojaMeta({ meta: m, alCerrar }: { meta: Meta; alCerrar: () => void }) {
  const { hoy, abrir } = useFinanzas();
  const p = usePlata();
  const a = avanceMeta(m, hoy);
  const ve = aspecto(m.nombre, m);
  return (
    <Hoja
      titulo={m.nombre}
      alCerrar={alCerrar}
      cabeza={<CabezaDetalle ficha={<Ficha nombre={m.nombre} {...ve} />} titulo={m.nombre} etiqueta="Cambiar la meta" alCambiar={() => abrir({ que: 'editar-meta', id: m.id })} />}
      pie={
        <div className="pie-fila">
          {a.ahorrado > 0 && (
            <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'aporte', id: m.id, retirar: true })}>
              Retirar
            </button>
          )}
          {!a.cumplida && (
            <button type="button" className="boton" onClick={() => abrir({ que: 'aporte', id: m.id })}>
              Aportar
            </button>
          )}
        </div>
      }
    >
      <div className="avance-grande" data-color={ve.color}>
        <Anillo parte={a.parte}>
          <b>{porciento(a.parte)}</b>
        </Anillo>
        <p>
          <strong>{p.plata(a.ahorrado)}</strong> de {p.plata(m.objetivo)}
        </p>
        <p className="suave avance-falta">
          <FaltaMeta m={m} />
        </p>
      </div>
      <Historial abonos={m.aportes} uno="aporte" varios="aportes" alTocar={(cual) => abrir({ que: 'aporte', id: m.id, cual })} />
    </Hoja>
  );
}

export function HojaEditarMeta({ meta: m, alCerrar }: { meta?: Meta; alCerrar: () => void }) {
  const { hoy, cambiar } = useFinanzas();
  const [id] = useState(() => m?.id ?? nuevoId());
  const [nombre, setNombre] = useState(m?.nombre ?? '');
  const [objetivo, setObjetivo] = useState(Math.round(m?.objetivo ?? 0));
  const [limite, setLimite] = useState(m?.fechaLimite ?? '');
  const [inicial, setInicial] = useState(0);
  const [ve, setVe] = useState<Apariencia>({ icono: m?.icono, color: m?.color });
  const [errores, setErrores] = useState<{ nombre?: string; objetivo?: string }>({});
  const campoNombre = useRef<HTMLInputElement>(null);
  const campoObjetivo = useRef<HTMLInputElement>(null);

  const guardar = async () => {
    const n = limpiar(nombre);
    const e = { ...(!n && { nombre: 'Ponle un nombre.' }), ...(objetivo <= 0 && { objetivo: 'Escribe a cuánto quieres llegar.' }) };
    setErrores(e);
    if (e.nombre) return campoNombre.current?.focus();
    if (e.objetivo) return campoObjetivo.current?.focus();
    const nueva: Meta = {
      id, nombre: n, fechaLimite: limite,
      objetivo: m && objetivo === Math.round(m.objetivo) ? m.objetivo : objetivo,
      aportes: m?.aportes ?? (inicial > 0 ? [{ fecha: hoy, monto: inicial, inicial: true }] : []),
      ...(ve.icono && { icono: ve.icono }), ...(ve.color && { color: ve.color }),
    };
    if (await cambiar((d) => ponerMeta(d, nueva), m ? 'Cambios guardados' : 'Meta creada')) alCerrar();
  };

  return (
    <Hoja
      titulo={m ? 'Cambiar meta' : 'Nueva meta'}
      alCerrar={alCerrar}
      foco={m ? undefined : campoNombre}
      aMedias={nombre !== (m?.nombre ?? '') || objetivo !== Math.round(m?.objetivo ?? 0) || inicial > 0}
      pie={
        <Pie
          texto={m ? 'Guardar cambios' : 'Crear meta'}
          alGuardar={guardar}
          eliminar={m && { etiqueta: 'Eliminar esta meta', accion: async () => (await cambiar((d) => quitarMeta(d, m.id), 'Meta eliminada')) && alCerrar() }}
        />
      }
    >
      <div className="con-muestra">
        <Ficha nombre={nombre || 'M'} {...aspecto(nombre, ve)} />
        <CampoTexto etiqueta="Nombre" campo={campoNombre} valor={nombre} alCambiar={setNombre} maximo={LARGO.nombre} ejemplo="Fondo para emergencias" error={errores.nombre} />
      </div>
      <CampoMonto etiqueta="Quiero llegar a" campo={campoObjetivo} valor={objetivo} alCambiar={setObjetivo} error={errores.objetivo} />
      {!m && <CampoMonto etiqueta="Ya tengo ahorrado (opcional)" valor={inicial} alCambiar={setInicial} />}
      <CampoFecha etiqueta="Para cuándo (opcional)" valor={limite} alCambiar={setLimite} ayuda="Con una fecha, la app calcula cuánto apartar cada mes." />
      <EscogerAspecto nombre={nombre} valor={ve} alCambiar={setVe} />
    </Hoja>
  );
}

const SENTIDOS = [
  { valor: 'aportar', texto: 'Aportar' },
  { valor: 'retirar', texto: 'Retirar' },
] as const;

/** Poner o sacar plata de una meta, o corregir algo que ya se anotó. Un retiro se guarda como aporte negativo. */
export function HojaAporte({ meta, retirar, cual, alCerrar }: { meta: Meta; retirar?: boolean; cual?: number; alCerrar: () => void }) {
  const { hoy, cambiar } = useFinanzas();
  const p = usePlata();
  const era = cual === undefined ? undefined : meta.aportes[cual];
  const [sentido, setSentido] = useState<'aportar' | 'retirar'>(retirar || (era && era.monto < 0) ? 'retirar' : 'aportar');
  const [fecha, setFecha] = useState(era?.fecha ?? hoy);
  const a = avanceMeta(meta, hoy);
  const sinEste = a.ahorrado - (era?.monto ?? 0);
  const saca = sentido === 'retirar';

  const revisar = (monto: number) => {
    if (monto <= 0) return saca ? 'Escribe cuánto sacas.' : 'Escribe cuánto apartas.';
    if (saca && monto > Math.round(sinEste)) return `Solo hay ${p.plata(Math.max(0, sinEste))} en esta meta.`;
    return '';
  };
  const guardar = async (monto: number) => {
    // Con centavos traídos de otra app, «todo» se ve redondeado: se guarda exacto.
    const suyo = saca ? -(monto === Math.round(sinEste) ? sinEste : monto) : monto;
    const aviso = era ? 'Cambios guardados' : saca ? 'Retiro anotado' : 'Aporte anotado';
    if (await cambiar((d) => aportar(d, meta.id, { ...era, fecha, monto: suyo }, cual), aviso)) alCerrar();
  };
  const eliminar = async () => (await cambiar((d) => aportar(d, meta.id, null, cual), 'Eliminado')) && alCerrar();

  return (
    <HojaMonto
      titulo={meta.nombre}
      subtitulo={`Llevas ${p.plata(a.ahorrado)} de ${p.plata(meta.objetivo)}.`}
      etiqueta="Monto en pesos"
      inicial={era && Math.abs(era.monto)}
      accion={era ? 'Guardar cambios' : saca ? 'Anotar retiro' : 'Anotar aporte'}
      revisar={revisar}
      alGuardar={guardar}
      alCerrar={alCerrar}
      antes={<Segmento etiqueta="Qué vas a anotar" opciones={SENTIDOS} valor={sentido} alCambiar={setSentido} />}
      opciones={
        era
          ? []
          : saca
            ? [{ texto: `Todo: ${p.plata(a.ahorrado)}`, monto: a.ahorrado }]
            : [
                ...(a.esteMes && a.esteMes < a.falta ? [{ texto: `Lo de este mes: ${p.plata(a.esteMes)}`, monto: a.esteMes }] : []),
                ...(a.falta > 0 ? [{ texto: `Lo que falta: ${p.plata(a.falta)}`, monto: a.falta }] : []),
              ]
      }
      otro={
        era && (
          <button type="button" className="boton boton-suave boton-solo-icono" onClick={eliminar} aria-label="Eliminar">
            <Icono nombre="basura" />
          </button>
        )
      }
    >
      <EscogerFecha fecha={fecha} hoy={hoy} alCambiar={setFecha} hasta={hoy} />
      <p className="ayuda">Es para llevar la cuenta de lo que apartas: lo que tienes hoy no cambia.</p>
    </HojaMonto>
  );
}
