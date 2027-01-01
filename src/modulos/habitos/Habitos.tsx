import { useCallback, useEffect, useRef, useState } from 'react';
import { useGiro } from '../../base/movimiento';
import { useColorDeBarra } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import { useGuardar } from '../../piezas/avisos';
import BarraAbajo from '../../piezas/BarraAbajo';
import Icono from '../../piezas/Icono';
import type { PropsPantalla } from '../ficha';
import { Contexto, useDatos, type EnHabitos, type HojaHabitos, type VistaHabitos } from './contexto';
import { habitos } from './datos';
import { sinCambio } from './deshacer';
import HojaHabito from './hojas/HojaHabito';
import HojaHueco, { HojaCambiarHueco } from './hojas/HojaHueco';
import HojaMes from './hojas/HojaMes';
import HojaNoche from './hojas/HojaNoche';
import { HojaCambiar, HojaSembrar } from './hojas/HojaSembrar';
import Hoy from './Hoy';
import Jardin from './Jardin';
import type { DatosHabitos } from './tipos';

const SECCIONES = [
  { id: 'hoy', texto: 'Hoy', icono: 'flor' },
  { id: 'jardin', texto: 'Jardín', icono: 'jardin' },
] as const;
const BARRA = { claro: '#FCF2EB', oscuro: '#19110C' };

export default function Habitos({ vista: v, alCambiarVista, alSalir, anotar }: PropsPantalla) {
  const vista = v as VistaHabitos;
  const hoy = useHoy();
  const datos = useDatos(hoy);
  /** Al marcar, cada toque cuenta. Lo que se avisa y se puede deshacer se hace una sola vez, aunque se toque dos. */
  const guardar = useGuardar({ seguidos: true });
  const guardarUno = useGuardar();
  const giro = useGiro(String(SECCIONES.findIndex((s) => s.id === vista)));
  useColorDeBarra(BARRA);

  const numero = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; hoja: HojaHabitos }[]>(() => (anotar ? [{ n: 0, hoja: { que: 'sembrar' } }] : []));
  const abrir = useCallback((hoja: HojaHabitos) => setHojas((l) => [...l, { n: ++numero.current, hoja }]), []);
  const cerrar = (n: number) => setHojas((l) => l.filter((x) => x.n !== n));
  // Lo que se quitó se lleva sus hojas.
  const suyo = (id: string) => datos.habitos.find((h) => h.id === id && !h.hasta);
  const hueco = (id: string) => datos.huecos.find((h) => h.id === id);
  const vivas = hojas.filter(({ hoja: h }) => !('id' in h) || (h.que === 'hueco' || h.que === 'cambiarHueco' ? hueco(h.id) : suyo(h.id)));
  if (vivas.length < hojas.length) setHojas(vivas);

  // Lo que se acaba de sembrar queda pintado un momento.
  const [recien, setRecien] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => {
    if (!recien.size) return;
    const t = window.setTimeout(() => setRecien(new Set()), 2400);
    return () => window.clearTimeout(t);
  }, [recien]);

  const cambiar = useCallback(
    (hacer: (d: DatosHabitos) => DatosHabitos, aviso?: string) => {
      let antes: DatosHabitos;
      let despues: DatosHabitos;
      return (aviso ? guardarUno : guardar)(
        async () => {
          await habitos.cambiar((d) => (despues = hacer((antes = d))));
          const habia = new Set([...antes.habitos, ...antes.huecos].map((h) => h.id));
          const nuevos = [...despues.habitos, ...despues.huecos].filter((h) => !habia.has(h.id));
          if (nuevos.length) setRecien(new Set(nuevos.map((h) => h.id)));
        },
        aviso ? { texto: aviso, deshacer: () => habitos.cambiar((d) => sinCambio(d, antes, despues)) } : undefined,
      );
    },
    [guardar, guardarUno],
  );

  const enHabitos: EnHabitos = { datos, hoy, abrir, cambiar, ir: alCambiarVista, recien };
  return (
    <Contexto value={enHabitos}>
      <header className="cabeza">
        <button
          type="button"
          className="boton-icono"
          onClick={() => (vista === 'jardin' ? alCambiarVista('hoy') : alSalir())}
          aria-label={vista === 'jardin' ? 'Volver a hoy' : 'Volver a Inicio'}
        >
          <Icono nombre="atras" />
        </button>
        <h1 key={vista} className="aparece">
          {vista === 'jardin' ? 'Jardín' : 'Hábitos'}
        </h1>
      </header>
      <main className="contenido" key={vista} data-giro={giro}>
        {/* Cada día empieza de nuevo, aunque la app haya quedado abierta desde ayer. */}
        {vista === 'jardin' ? <Jardin /> : <Hoy key={hoy} />}
      </main>
      <BarraAbajo
        etiqueta="Secciones de Hábitos"
        botones={SECCIONES}
        actual={vista}
        alIr={alCambiarVista}
        central={{ texto: 'Nuevo', icono: 'mas', accion: () => abrir({ que: 'sembrar' }) }}
      />
      {vivas.map(({ n, hoja: h }) => {
        const alCerrar = () => cerrar(n);
        if (h.que === 'sembrar') return <HojaSembrar key={n} texto={h.texto} modo={h.modo} alCerrar={alCerrar} />;
        if (h.que === 'mes') return <HojaMes key={n} mes={h.mes} alCerrar={alCerrar} />;
        if (h.que === 'noche') return <HojaNoche key={n} fecha={h.fecha} alCerrar={alCerrar} />;
        if (h.que === 'cambiar') return <HojaCambiar key={n} h={suyo(h.id)!} alCerrar={alCerrar} />;
        if (h.que === 'hueco') return <HojaHueco key={n} h={hueco(h.id)!} alCerrar={alCerrar} />;
        if (h.que === 'cambiarHueco') return <HojaCambiarHueco key={n} h={hueco(h.id)!} alCerrar={alCerrar} />;
        return <HojaHabito key={n} h={suyo(h.id)!} alCerrar={alCerrar} />;
      })}
    </Contexto>
  );
}
