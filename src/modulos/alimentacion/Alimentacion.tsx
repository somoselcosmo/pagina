import { useEffect, useRef, useState } from 'react';
import { ajustes } from '../../base/ajustes';
import { useCajon } from '../../base/cajon';
import { fechaCercana, sumarDias } from '../../base/fechas';
import { useColoresDe } from '../../base/tema';
import { useHoy, useSaludo } from '../../base/useHoy';
import { useGuardar } from '../../piezas/avisos';
import BarraAbajo from '../../piezas/BarraAbajo';
import Icono from '../../piezas/Icono';
import Agregar from './Agregar';
import Alimentos from './Alimentos';
import { buscarId, CATEGORIAS, deRegistro } from './base';
import {
  aceptar, aceptarPeso, anotar, metasDe, nuevoRegistro, ponerCuerpo, ponerMetaAgua, ponerMetaAMano, ponerPeso, ponerPropio, ponerRegistro, ponerSuplemento,
  quitarMeta, quitarPeso, quitarPropio, quitarRegistros, quitarSuplemento,
} from './cambios';
import { comidaSugerida, metaAgua, metaDe, VASO } from './cuentas';
import { alimentacion } from './datos';
import Diario from './Diario';
import HojaAlimento from './HojaAlimento';
import HojaCrear from './HojaCrear';
import HojaMeta from './HojaMeta';
import HojaMetaAgua from './HojaMetaAgua';
import HojaNombre from './HojaNombre';
import HojaPeso from './HojaPeso';
import type { AlimentoPorCrear, HojaAlimentacion } from './hojas';
import HojaSuplemento from './HojaSuplemento';
import type { FiltroAlimentos } from './ListaAlimentos';
import Opciones from './Opciones';
import Permiso from './Permiso';
import Peso from './Peso';
import { redondo } from './porciones';
import Progreso from './Progreso';
import { fraseComida, type Alimento, type Comida, type DatosAlimentacion, type Registro, type Suplemento } from './tipos';

export type VistaAlimentacion = 'diario' | 'progreso' | 'peso' | 'alimentos' | 'agregar' | 'opciones';

/** El encabezado va del color del fondo, y la barra de arriba del celular también. Son los de alimentacion.css. */
const BARRA = { claro: '#F3F6E6', oscuro: '#11170D' };

/** El diario saluda, y al anotar se dice de qué día es la comida. */
const TITULOS: Record<Exclude<VistaAlimentacion, 'diario' | 'agregar'>, string> = {
  progreso: 'Progreso',
  peso: 'Tu peso',
  alimentos: 'Alimentos',
  opciones: 'Ajustes de Alimentación',
};

const SECCIONES = [
  { id: 'diario', texto: 'Hoy', icono: 'aguacate' },
  { id: 'progreso', texto: 'Progreso', icono: 'progreso' },
  { id: 'opciones', texto: 'Ajustes', icono: 'ajustes' },
] as const;

/** Las que no están en la barra: a cuál vuelven, que es la que queda marcada. */
const DENTRO_DE = {
  agregar: { id: 'diario', texto: 'Volver al diario' },
  peso: { id: 'progreso', texto: 'Volver a Progreso' },
  alimentos: { id: 'opciones', texto: 'Volver a Ajustes' },
} as const;

/** 'Comida de hoy', 'Comida de ayer' o 'Comida del 19 de diciembre' */
function tituloAgregar(fecha: string, hoy: string): string {
  const cuando = fechaCercana(fecha, hoy);
  return fecha === hoy || fecha === sumarDias(hoy, -1) ? `Comida de ${cuando.toLowerCase()}` : `Comida del ${cuando}`;
}

type D = DatosAlimentacion;

interface Props {
  vista: VistaAlimentacion;
  alCambiarVista: (v: VistaAlimentacion) => void;
  alSalir: () => void;
  alTraer: () => void;
}

export default function Alimentacion({ vista, alCambiarVista, alSalir, alTraer }: Props) {
  const datos = useCajon(alimentacion);
  const { nombre } = useCajon(ajustes);
  const saludo = useSaludo();
  const hoy = useHoy();
  const guardar = useGuardar();
  const sumar = useGuardar({ seguidos: true });
  const [fecha, setFecha] = useState(hoy);
  const [comida, setComida] = useState<Comida>(() => comidaSugerida(datos, hoy, hoy, new Date().getHours()));
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<FiltroAlimentos>('todos');
  const [hoja, setHoja] = useState<HojaAlimentacion | null>(null);
  /** Va encima de la hoja que esté abierta */
  const [creando, setCreando] = useState<AlimentoPorCrear | null>(null);
  const contenido = useRef<HTMLElement>(null);

  // A medianoche el diario pasa al día nuevo, menos si se estaba viendo otro día o se está anotando.
  const [hoyDeAntes, setHoyDeAntes] = useState(hoy);
  if (hoyDeAntes !== hoy) {
    setHoyDeAntes(hoy);
    if (fecha === hoyDeAntes && vista !== 'agregar') setFecha(hoy);
  }
  // Cada sección empieza sin búsqueda.
  const [vistaDeAntes, setVistaDeAntes] = useState(vista);
  if (vistaDeAntes !== vista) {
    setVistaDeAntes(vista);
    setBusqueda('');
    setFiltro('todos');
  }

  useColoresDe('alimentacion', BARRA);
  // Y desde arriba.
  useEffect(() => {
    contenido.current?.scrollTo(0, 0);
  }, [vista]);

  const cerrar = () => setHoja(null);
  /** Guarda y, si quedó, cierra la hoja. */
  const cambiar = async (hacer: (d: D) => D, texto: string, revertir: (d: D) => D) => {
    const ok = await guardar(() => alimentacion.cambiar(hacer), { texto, deshacer: () => alimentacion.cambiar(revertir) });
    if (ok) cerrar();
    return ok;
  };

  // ---------- El diario ----------

  /** Desde el diario se anota en el día que se está viendo; desde lo demás, en hoy. */
  const irAAgregar = (c?: Comida) => {
    const dia = vista === 'diario' ? fecha : hoy;
    setFecha(dia);
    setComida(c ?? comidaSugerida(datos, dia, hoy, new Date().getHours()));
    alCambiarVista('agregar');
  };
  const diaDeAnotar = vista === 'agregar' ? fecha : hoy;
  const anotarlo = (a: Alimento, porcion: string, cantidad: number, c: Comida) => {
    const r = nuevoRegistro(a, diaDeAnotar, c, porcion, cantidad);
    return {
      guardarlo: () => alimentacion.cambiar((d) => anotar(d, [r])),
      aviso: { texto: `Agregado ${fraseComida(c)}: ${a.nombre}`, deshacer: () => alimentacion.cambiar((d) => quitarRegistros(d, [r.id])) },
    };
  };
  /** El «+» de la lista: una porción de una vez. Se pueden tocar varios seguidos. */
  const sumarUno = (a: Alimento) => {
    const { guardarlo, aviso } = a.porciones.length ? anotarlo(a, a.porciones[0].nombre, 1, comida) : anotarlo(a, 'g', 100, comida);
    sumar(guardarlo, aviso);
  };
  const agregarAlimento = async (a: Alimento, porcion: string, cantidad: number, c: Comida) => {
    const { guardarlo, aviso } = anotarlo(a, porcion, cantidad, c);
    if (await guardar(guardarlo, aviso)) cerrar();
  };
  const cambiarRegistro = (era: Registro, r: Registro) => cambiar((d) => ponerRegistro(d, r), 'Cambios guardados', (d) => ponerRegistro(d, era));
  const quitarRegistro = (r: Registro) => {
    const lugar = datos.registros.findIndex((x) => x.id === r.id);
    return cambiar((d) => quitarRegistros(d, [r.id]), `Quitaste ${r.nombre}`, (d) => ponerRegistro(d, r, lugar));
  };

  // ---------- Alimentos propios ----------

  const guardarPropio = async (a: Alimento) => {
    const era = datos.propios.find((x) => x.id === a.id);
    const ok = await guardar(() => alimentacion.cambiar((d) => ponerPropio(d, a)), {
      texto: era ? 'Cambios guardados' : 'Alimento creado',
      deshacer: async () => {
        await alimentacion.cambiar((d) => (era ? ponerPropio(d, era) : quitarPropio(d, a.id)));
        if (!era) setHoja((h) => (h?.que === 'alimento' && h.alimento.id === a.id ? null : h));
      },
    });
    if (!ok) return;
    setCreando(null);
    if (era) return;
    // Lo que sigue casi siempre es anotarlo: queda abierto para decir cuánto.
    setBusqueda('');
    setHoja({ que: 'alimento', alimento: a });
  };
  const borrarPropio = (a: Alimento) => {
    const lugar = datos.propios.findIndex((x) => x.id === a.id);
    return cambiar((d) => quitarPropio(d, a.id), `Borraste ${a.nombre} de tu lista. En tu diario sigue igual`, (d) => ponerPropio(d, a, lugar));
  };
  const crear = (nombre: string) => setCreando({ nombre, categoria: CATEGORIAS.includes(filtro) ? filtro : '' });

  // ---------- Metas, peso y suplementos ----------

  /** Cambia las metas o el peso, y dice en cuánto quedó la meta si eso cambió. */
  const cambiarMetas = (hacer: (d: D) => D, texto: string) => {
    const [antes, despues] = [metaDe(datos, hoy)?.kcal, metaDe(hacer(datos), hoy)?.kcal];
    const eran = metasDe(datos);
    const meta = despues && despues !== antes ? `Tu meta ahora es ${redondo(despues)} kcal` : '';
    return cambiar(hacer, [texto, meta].filter(Boolean).join('. ') || 'Meta guardada', (d) => ({ ...d, ...eran }));
  };
  const guardarSuplemento = (s: Suplemento) => {
    const era = datos.suplementos.find((x) => x.id === s.id);
    return cambiar((d) => ponerSuplemento(d, s), era ? 'Cambios guardados' : 'Suplemento agregado', (d) => (era ? ponerSuplemento(d, era) : quitarSuplemento(d, s.id)));
  };
  const borrarSuplemento = (s: Suplemento) => {
    const lugar = datos.suplementos.findIndex((x) => x.id === s.id);
    return cambiar((d) => quitarSuplemento(d, s.id), `Quitaste ${s.nombre} de la lista`, (d) => ponerSuplemento(d, s, lugar));
  };

  if (!datos.permiso) {
    return (
      <>
        <header className="cabeza cabeza-modulo">
          <button type="button" className="boton-icono" onClick={alSalir} aria-label="Volver a Inicio">
            <Icono nombre="atras" />
          </button>
          <h1>Alimentación</h1>
        </header>
        <main className="contenido" ref={contenido}>
          <Permiso alAceptar={() => guardar(() => alimentacion.cambiar((d) => aceptar(d, new Date().toISOString())))} alSalir={alSalir} alTraer={alTraer} />
        </main>
      </>
    );
  }

  const registro = hoja?.que === 'registro' ? datos.registros.find((r) => r.id === hoja.id) : undefined;
  const propio = hoja?.que === 'alimento' ? datos.propios.find((a) => a.id === hoja.alimento.id) : undefined;
  const suplemento = hoja?.que === 'suplemento' ? datos.suplementos.find((s) => s.id === hoja.id) : undefined;
  const meta = metaDe(datos, hoy);
  const dentro = vista === 'agregar' || vista === 'peso' || vista === 'alimentos' ? DENTRO_DE[vista] : null;
  const lista = { datos, busqueda, alBuscar: setBusqueda, filtro, alFiltrar: setFiltro, alCrear: crear };

  return (
    <>
      <header className="cabeza cabeza-modulo">
        <button
          type="button"
          className="boton-icono"
          onClick={() => (dentro ? alCambiarVista(dentro.id) : alSalir())}
          aria-label={dentro ? dentro.texto : 'Volver a Inicio'}
        >
          <Icono nombre="atras" />
        </button>
        <h1>{vista === 'diario' ? [saludo, nombre].filter(Boolean).join(', ') : vista === 'agregar' ? tituloAgregar(fecha, hoy) : TITULOS[vista]}</h1>
      </header>

      {vista === 'agregar' ? (
        <Agregar
          {...lista}
          fecha={fecha}
          comida={comida}
          alCambiarComida={setComida}
          alAbrir={(alimento) => setHoja({ que: 'alimento', alimento })}
          alSumar={sumarUno}
          alTerminar={() => alCambiarVista('diario')}
        />
      ) : vista === 'alimentos' ? (
        <Alimentos {...lista} abrir={setHoja} />
      ) : (
        <main className="contenido" ref={contenido}>
          {vista === 'diario' && (
            <Diario datos={datos} hoy={hoy} fecha={fecha} alCambiarFecha={setFecha} alAgregar={irAAgregar} abrir={setHoja} alTraer={alTraer} />
          )}
          {vista === 'progreso' && <Progreso datos={datos} hoy={hoy} abrir={setHoja} alAnotar={() => irAAgregar()} alVerPeso={() => alCambiarVista('peso')} />}
          {vista === 'peso' && <Peso datos={datos} hoy={hoy} abrir={setHoja} />}
          {vista === 'opciones' && <Opciones datos={datos} hoy={hoy} abrir={setHoja} alTraer={alTraer} alVerAlimentos={() => alCambiarVista('alimentos')} />}
        </main>
      )}

      {vista !== 'agregar' && (
        <BarraAbajo
          etiqueta="Secciones de Alimentación"
          botones={SECCIONES}
          actual={vista === 'peso' || vista === 'alimentos' ? DENTRO_DE[vista].id : vista}
          alIr={(v) => {
            if (v === 'diario') setFecha(hoy);
            alCambiarVista(v);
          }}
        />
      )}

      {registro && (
        <HojaAlimento
          alimento={deRegistro(datos, registro)}
          registro={registro}
          comida={registro.comida}
          conComida
          meta={meta}
          alGuardar={(porcion, cantidad, c) => cambiarRegistro(registro, nuevoRegistro(deRegistro(datos, registro), registro.fecha, c, porcion, cantidad, registro.id))}
          alQuitar={() => quitarRegistro(registro)}
          alCerrar={cerrar}
        />
      )}
      {hoja?.que === 'alimento' && (
        <HojaAlimento
          alimento={buscarId(datos, hoja.alimento.id) ?? hoja.alimento}
          comida={vista === 'agregar' ? comida : comidaSugerida(datos, hoy, hoy, new Date().getHours())}
          conComida={vista !== 'agregar'}
          meta={meta}
          alGuardar={(porcion, cantidad, c) => agregarAlimento(buscarId(datos, hoja.alimento.id) ?? hoja.alimento, porcion, cantidad, c)}
          alCambiarAlimento={propio && (() => setCreando({ alimento: propio }))}
          alBorrarAlimento={propio && (() => borrarPropio(propio))}
          alCerrar={cerrar}
        />
      )}
      {creando && <HojaCrear {...creando} alGuardar={guardarPropio} alCerrar={() => setCreando(null)} />}
      {hoja?.que === 'meta' && (
        <HojaMeta
          datos={datos}
          hoy={hoy}
          alCalcular={(cuerpo) => {
            const ahora = new Date().toISOString();
            cambiarMetas((d) => ponerCuerpo(aceptarPeso(d, ahora), cuerpo, hoy), '');
          }}
          alEscribir={(kcal) => cambiarMetas((d) => ponerMetaAMano(d, kcal), '')}
          alQuitar={() => cambiarMetas(quitarMeta, 'Quitaste la meta')}
          alCerrar={cerrar}
        />
      )}
      {hoja?.que === 'meta-agua' && (
        <HojaMetaAgua
          datos={datos}
          hoy={hoy}
          alGuardar={(ml) => {
            const era = datos.metaAguaMl;
            const vasos = redondo(metaAgua(ponerMetaAgua(datos, ml), hoy) / VASO);
            cambiar((d) => ponerMetaAgua(d, ml), `Tu meta de agua ahora es ${vasos} vasos`, (d) => ponerMetaAgua(d, era));
          }}
          alCerrar={cerrar}
        />
      )}
      {hoja?.que === 'peso' && (
        <HojaPeso
          datos={datos}
          hoy={hoy}
          fecha={hoja.fecha}
          alGuardar={(dia, kg) => {
            const ahora = new Date().toISOString();
            cambiarMetas((d) => ponerPeso(aceptarPeso(d, ahora), dia, kg), 'Peso guardado');
          }}
          alBorrar={(dia) => cambiarMetas((d) => quitarPeso(d, dia), 'Peso borrado')}
          alCerrar={cerrar}
        />
      )}
      {hoja?.que === 'suplemento' && (!hoja.id || suplemento) && (
        <HojaSuplemento suplemento={suplemento} otros={datos.suplementos} alGuardar={guardarSuplemento} alQuitar={borrarSuplemento} alCerrar={cerrar} />
      )}
      {hoja?.que === 'nombre' && <HojaNombre alCerrar={cerrar} />}
    </>
  );
}
