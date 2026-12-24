import { useCallback, useEffect, useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { mesDe } from '../../base/fechas';
import { useGiro } from '../../base/movimiento';
import { useColoresDe } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import { useGuardar } from '../../piezas/avisos';
import BarraAbajo from '../../piezas/BarraAbajo';
import Icono from '../../piezas/Icono';
import { Contexto, SIN_FILTRO, type EnFinanzas, type HojaFinanzas, type VistaFinanzas } from './contexto';
import { filtrar, type Buscado } from './cuentas';
import { finanzas } from './datos';
import { sinCambio } from './deshacer';
import HojaAbierta, { sigueAhi } from './hojas/HojaAbierta';
import Metas from './Metas';
import Movimientos from './Movimientos';
import Opciones from './Opciones';
import Presupuestos from './Presupuestos';
import Resumen from './Resumen';
import type { DatosFinanzas } from './tipos';

const TITULOS: Record<VistaFinanzas, string> = {
  resumen: 'Finanzas',
  movimientos: 'Movimientos',
  presupuestos: 'Presupuesto',
  metas: 'Metas y deudas',
  opciones: 'Opciones de Finanzas',
};

const SECCIONES = [
  { id: 'resumen', texto: 'Resumen', icono: 'resumen' },
  { id: 'movimientos', texto: 'Movimientos', icono: 'movimientos' },
  { id: 'presupuestos', texto: 'Presupuesto', icono: 'presupuestos' },
  { id: 'metas', texto: 'Metas', icono: 'metas' },
] as const;

/** La barra de arriba del celular va del color del fondo (estilos/colores.css). */
const BARRA = { claro: '#EEF2FB', oscuro: '#0E1424' };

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
  const [buscado, setBuscado] = useState<Buscado>(SIN_FILTRO);
  const [recien, setRecien] = useState<EnFinanzas['recien']>(null);
  useColoresDe('finanzas', BARRA);
  // Cada sección entra por el lado de su botón. Opciones, que no tiene, por la derecha.
  const giro = useGiro(String(SECCIONES.findIndex((s) => s.id === vista) + 1 || 9));

  /** Las hojas abiertas, una encima de otra. */
  const numero = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; hoja: HojaFinanzas }[]>(() => (anotar ? [{ n: 0, hoja: { que: 'anotar' } }] : []));
  const abrir = useCallback((hoja: HojaFinanzas) => setHojas((l) => [...l, { n: ++numero.current, hoja }]), []);
  const cerrar = (n: number) => setHojas((l) => l.filter((x) => x.n !== n));
  // Lo que se eliminó se lleva sus hojas.
  const vivas = hojas.filter((x) => sigueAhi(datos, x.hoja));
  if (vivas.length < hojas.length) setHojas(vivas);

  useEffect(() => {
    if (!recien) return;
    const t = window.setTimeout(() => setRecien(null), 2000);
    return () => window.clearTimeout(t);
  }, [recien]);

  const cambiar = useCallback(
    (hacer: (d: DatosFinanzas) => DatosFinanzas, aviso: string) => {
      let antes: DatosFinanzas;
      let despues: DatosFinanzas;
      return guardar(() => finanzas.cambiar((d) => (despues = hacer((antes = d)))), {
        texto: aviso,
        deshacer: () => finanzas.cambiar((d) => sinCambio(d, antes, despues)),
      });
    },
    [guardar],
  );

  const enFinanzas: EnFinanzas = {
    datos, hoy, mes, abrir, cambiar, buscado, recien,
    alCambiarMes: setMes,
    ir: alCambiarVista,
    buscar: (b) => setBuscado((antes) => ({ ...antes, ...b })),
    ver(b) {
      setBuscado({ ...SIN_FILTRO, ...b });
      alCambiarVista('movimientos');
    },
    anotado(id, fecha, va) {
      setRecien({ id, va });
      setMes(mesDe(fecha));
      // Si lo que se está buscando lo esconde, se vuelve a mostrar todo.
      setBuscado((b) => (filtrar(finanzas.valor(), b).some((r) => r.id === id) ? b : SIN_FILTRO));
    },
  };

  return (
    <Contexto value={enFinanzas}>
      <header className="cabeza">
        <button
          type="button"
          className="boton-icono"
          onClick={() => (vista === 'opciones' ? alCambiarVista('resumen') : alSalir())}
          aria-label={vista === 'opciones' ? 'Volver al resumen' : 'Volver a Inicio'}
        >
          <Icono nombre="atras" />
        </button>
        <h1 key={vista} className="aparece">
          {TITULOS[vista]}
        </h1>
        {vista !== 'opciones' && (
          <button type="button" className="boton-icono" onClick={() => alCambiarVista('opciones')} aria-label="Opciones de Finanzas">
            <Icono nombre="ajustes" />
          </button>
        )}
      </header>

      {/* Cada sección empieza desde arriba. */}
      <main className="contenido" key={vista} data-giro={giro}>
        {vista === 'resumen' && <Resumen alTraer={alTraer} />}
        {vista === 'movimientos' && <Movimientos />}
        {vista === 'presupuestos' && <Presupuestos />}
        {vista === 'metas' && <Metas />}
        {vista === 'opciones' && <Opciones alTraer={alTraer} />}
      </main>

      <BarraAbajo
        etiqueta="Secciones de Finanzas"
        botones={SECCIONES}
        actual={vista === 'opciones' ? null : vista}
        alIr={alCambiarVista}
        central={{ texto: 'Anotar', icono: 'mas', accion: () => abrir({ que: 'anotar' }) }}
      />

      {vivas.map(({ n, hoja }) => (
        <HojaAbierta key={n} hoja={hoja} alCerrar={() => cerrar(n)} />
      ))}
    </Contexto>
  );
}
