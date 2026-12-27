import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { sinMovimiento, useGiro } from '../../base/movimiento';
import { useColorDeBarra } from '../../base/tema';
import { useDeNoche, useHoy } from '../../base/useHoy';
import { useAviso, useGuardar } from '../../piezas/avisos';
import BarraAbajo from '../../piezas/BarraAbajo';
import type { PropsPantalla } from '../ficha';
import HojaCosto from '../HojaCosto';
import Adentro from './Adentro';
import { Contexto, type EnCasita, type HojaCasa, type VistaCasa } from './contexto';
import { laQueSigue } from './cuentas';
import { casa } from './datos';
import { sinCambio } from './deshacer';
import HojaCambiar from './hojas/HojaCambiar';
import HojaContacto from './hojas/HojaContacto';
import HojaGarantia from './hojas/HojaGarantia';
import HojaLimpiar from './hojas/HojaLimpiar';
import HojaPegar from './hojas/HojaPegar';
import HojaQuien from './hojas/HojaQuien';
import HojaTelefono from './hojas/HojaTelefono';
import HojaVarias from './hojas/HojaVarias';
import HojaVez from './hojas/HojaVez';
import { nuevaDe, type Nueva } from './nueva';
import type { DatosCasa } from './tipos';
import VistaNevera from './VistaNevera';

const SECCIONES = [
  { id: 'casa', texto: 'Casa', icono: 'casa' },
  { id: 'nevera', texto: 'Nevera', icono: 'nevera' },
] as const;
const BARRA = { claro: '#FDF5DF', oscuro: '#17120A' };
/** Lo de arriba del cielo (estilos/casa.css). */
const CIELO = { dia: '#A9DCF4', noche: '#10173A' };
/** Lo que se ve el frente antes de abrirse. */
const SE_ABRE_MS = 420;

/** Lo que se dejó sin guardar y se pidió de vuelta desde afuera: espera a que se vuelva a entrar. */
let pendiente: HojaCasa | undefined;

export default function Casa({ vista: v, alCambiarVista, alSalir, anotar }: PropsPantalla) {
  const hoy = useHoy();
  const noche = useDeNoche();
  const datos = useCajon(casa);
  const guardar = useGuardar();
  const avisar = useAviso();

  // Desde Inicio se llega a lo que toca o, si no toca nada, a agregar.
  const [alLlegar] = useState<HojaCasa | undefined>(() => {
    const sigue = anotar && laQueSigue(datos.tareas, hoy);
    return pendiente ?? (sigue ? { que: 'limpiar', tarea: sigue.id } : undefined);
  });
  const vista: VistaCasa = anotar && !alLlegar ? 'agregar' : (v as VistaCasa);

  const numero = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; hoja: HojaCasa }[]>(() => (alLlegar ? [{ n: 0, hoja: alLlegar }] : []));
  const abrir = useCallback((hoja: HojaCasa) => setHojas((l) => [...l, { n: ++numero.current, hoja }]), []);
  const cerrar = (n: number) => setHojas((l) => l.filter((x) => x.n !== n));

  const estoy = useRef(false);
  useEffect(() => {
    pendiente = undefined;
    estoy.current = true;
    return () => void (estoy.current = false);
  }, []);
  const dejar = useCallback(
    (hoja: HojaCasa) =>
      avisar({
        texto: 'Quedó sin guardar',
        deshacer: async () => {
          if (estoy.current) abrir(hoja);
          else pendiente = hoja;
        },
      }),
    [avisar, abrir],
  );

  const [nueva, setNueva] = useState<Nueva | null>(null);
  if (nueva && vista !== 'agregar') setNueva(null);

  const [abierta, setAbierta] = useState(sinMovimiento);
  useEffect(() => {
    const t = setTimeout(() => setAbierta(true), SE_ABRE_MS);
    return () => clearTimeout(t);
  }, []);

  // La barra del celular sigue el cielo.
  const cielo = vista === 'nevera' ? null : noche ? CIELO.noche : CIELO.dia;
  useColorDeBarra(useMemo(() => (cielo ? { claro: cielo, oscuro: cielo } : BARRA), [cielo]));
  const enNevera = vista === 'nevera';
  const giro = useGiro(enNevera ? '1' : '0');

  const cambiar = useCallback(
    (hacer: (d: DatosCasa) => DatosCasa, aviso: string) => {
      let antes: DatosCasa;
      let despues: DatosCasa;
      return guardar(() => casa.cambiar((d) => (despues = hacer((antes = d)))), { texto: aviso, deshacer: () => casa.cambiar((d) => sinCambio(d, antes, despues)) });
    },
    [guardar],
  );

  const enCasita: EnCasita = {
    datos,
    hoy,
    noche,
    abrir,
    cerrarTodo: () => setHojas([]),
    dejar,
    cambiar,
    ir: alCambiarVista,
    volver: () => (nueva ? setNueva(null) : vista === 'casa' || anotar ? alSalir() : alCambiarVista('casa')),
    nueva,
    setNueva,
    agregar(cosa) {
      setNueva(nuevaDe(cosa, datos.tareas.some((t) => t.cosa === cosa)));
      if (vista !== 'agregar') alCambiarVista('agregar');
    },
  };
  return (
    <Contexto value={enCasita}>
      <div className="v-vista" key={enNevera ? 'nevera' : 'casa'} data-giro={giro}>
        {enNevera ? <VistaNevera /> : <Adentro agregando={vista === 'agregar'} abierta={abierta} />}
      </div>
      {vista !== 'agregar' && (
        <BarraAbajo
          etiqueta="Secciones de La casa"
          botones={SECCIONES}
          actual={vista}
          alIr={alCambiarVista}
          central={{ texto: 'Agregar', icono: 'mas', accion: () => (enNevera ? abrir({ que: 'pegar' }) : alCambiarVista('agregar')) }}
        />
      )}
      {hojas.map(({ n, hoja: h }) => {
        const alCerrar = () => cerrar(n);
        // Lo que mostraba se pudo haber quitado desde otra hoja: entonces no hay nada que ver.
        const tarea = 'tarea' in h ? datos.tareas.find((t) => t.id === h.tarea) : undefined;
        if (h.que === 'limpiar') return tarea && <HojaLimpiar key={n} tarea={tarea} borrador={h.borrador} alCerrar={alCerrar} />;
        if (h.que === 'cambiar') return tarea && <HojaCambiar key={n} tarea={tarea} alCerrar={alCerrar} />;
        if (h.que === 'vez') {
          const vez = tarea?.veces.find((x) => x.id === h.vez);
          return tarea && vez && <HojaVez key={n} tarea={tarea} vez={vez} alCerrar={alCerrar} />;
        }
        if (h.que === 'varias') return <HojaVarias key={n} cosa={h.cosa} alCerrar={alCerrar} />;
        if (h.que === 'costo') return <HojaCosto key={n} clase="modulo-casa" {...h} alCerrar={alCerrar} />;
        if (h.que === 'quien') return <HojaQuien key={n} {...h} alCerrar={alCerrar} />;
        if (h.que === 'contacto') {
          const contacto = datos.contactos.find((c) => c.id === h.id);
          return contacto && <HojaContacto key={n} contacto={contacto} alCerrar={alCerrar} />;
        }
        if (h.que === 'telefono') return <HojaTelefono key={n} {...h} alCerrar={alCerrar} />;
        if (h.que === 'garantia') return <HojaGarantia key={n} id={h.id} alCerrar={alCerrar} />;
        return <HojaPegar key={n} alCerrar={alCerrar} />;
      })}
    </Contexto>
  );
}
