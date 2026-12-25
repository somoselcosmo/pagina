import { useCallback, useEffect, useRef, useState } from 'react';
import { useCajon } from '../../base/cajon';
import { useGiro } from '../../base/movimiento';
import { useColorDeBarra } from '../../base/tema';
import { useHoy } from '../../base/useHoy';
import { useAviso, useGuardar } from '../../piezas/avisos';
import BarraAbajo from '../../piezas/BarraAbajo';
import Icono from '../../piezas/Icono';
import type { PropsPantalla } from '../ficha';
import { enTexto } from './compartir';
import Compras from './Compras';
import { Contexto, type EnMercado, type HojaMercado, type VistaMercado } from './contexto';
import { cuentas } from './cuentas';
import { mercado } from './datos';
import { sinCambio } from './deshacer';
import HojaAgregar from './hojas/HojaAgregar';
import HojaCompra from './hojas/HojaCompra';
import HojaCosa from './hojas/HojaCosa';
import HojaTerminar from './hojas/HojaTerminar';
import Lista, { TiraBolsa } from './Lista';
import type { DatosMercado } from './tipos';

const SECCIONES = [
  { id: 'lista', texto: 'Lista', icono: 'mercado' },
  { id: 'compras', texto: 'Compras', icono: 'recibo' },
] as const;
const BARRA = { claro: '#F9F1F7', oscuro: '#180F16' };

export default function Mercado({ vista: v, alCambiarVista, alSalir, anotar }: PropsPantalla) {
  const vista = v as VistaMercado;
  const datos = useCajon(mercado);
  const hoy = useHoy();
  const guardar = useGuardar({ seguidos: true });
  const avisar = useAviso();
  const giro = useGiro(String(SECCIONES.findIndex((s) => s.id === vista)));
  useColorDeBarra(BARRA);

  const numero = useRef(0);
  const [hojas, setHojas] = useState<{ n: number; hoja: HojaMercado }[]>(() => (anotar ? [{ n: 0, hoja: { que: 'agregar' } }] : []));
  const abrir = useCallback((hoja: HojaMercado) => setHojas((l) => [...l, { n: ++numero.current, hoja }]), []);
  const cerrar = (n: number) => setHojas((l) => l.filter((x) => x.n !== n));
  // Lo que se quitó se lleva sus hojas.
  const sigueAhi = (h: HojaMercado) => (h.que === 'cosa' ? datos.cosas.some((c) => c.id === h.id && c.lista) : h.que !== 'compra' || datos.compras.some((c) => c.id === h.id));
  const vivas = hojas.filter((x) => sigueAhi(x.hoja));
  if (vivas.length < hojas.length) setHojas(vivas);

  // Lo nuevo de la lista queda pintado un momento.
  const [recien, setRecien] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => {
    if (!recien.size) return;
    const t = window.setTimeout(() => setRecien(new Set()), 2400);
    return () => window.clearTimeout(t);
  }, [recien]);

  const cambiar = useCallback(
    (hacer: (d: DatosMercado) => DatosMercado, aviso?: string) => {
      let antes: DatosMercado;
      let despues: DatosMercado;
      return guardar(
        async () => {
          await mercado.cambiar((d) => (despues = hacer((antes = d))));
          const estaban = new Set(antes.cosas.filter((c) => c.lista).map((c) => c.id));
          const nuevas = despues.cosas.filter((c) => c.lista === 'falta' && !estaban.has(c.id));
          if (nuevas.length) setRecien((s) => new Set([...s, ...nuevas.map((c) => c.id)]));
        },
        aviso ? { texto: aviso, deshacer: () => mercado.cambiar((d) => sinCambio(d, antes, despues)) } : undefined,
      );
    },
    [guardar],
  );

  const c = cuentas(datos);
  const compartir = async () => {
    const texto = enTexto(c.faltan);
    try {
      if (navigator.share) await navigator.share({ text: texto });
      else {
        await navigator.clipboard.writeText(texto);
        avisar({ texto: 'Lista copiada: pégala en un mensaje' });
      }
    } catch (e) {
      // Cerrar el menú sin mandarla no es una falla.
      if (!(e instanceof DOMException && e.name === 'AbortError')) avisar({ texto: 'No se pudo compartir la lista', error: true });
    }
  };

  const enMercado: EnMercado = { datos, hoy, abrir, cambiar, ir: alCambiarVista, conHoja: vivas.length > 0, recien };
  return (
    <Contexto value={enMercado}>
      <header className="cabeza">
        <button
          type="button"
          className="boton-icono"
          onClick={() => (vista === 'compras' ? alCambiarVista('lista') : alSalir())}
          aria-label={vista === 'compras' ? 'Volver a la lista' : 'Volver a Inicio'}
        >
          <Icono nombre="atras" />
        </button>
        <h1 key={vista} className="aparece">
          {vista === 'compras' ? 'Compras' : 'Mercado'}
        </h1>
        {/* Aquí se asoma la bolsa cuando la grande ya no se ve (Lista.tsx). */}
        <div id="bolsita" />
        {vista === 'lista' && c.faltan.length > 0 && (
          <button type="button" className="boton-icono" onClick={compartir} aria-label="Compartir la lista">
            <Icono nombre="compartir" />
          </button>
        )}
      </header>
      <main className="contenido" key={vista} data-giro={giro}>
        {vista === 'lista' && <Lista />}
        {vista === 'compras' && <Compras />}
      </main>
      {vista === 'lista' && c.llevas.length > 0 && <TiraBolsa />}
      <BarraAbajo
        etiqueta="Secciones de Mercado"
        botones={SECCIONES}
        actual={vista}
        alIr={alCambiarVista}
        central={{ texto: 'Agregar', icono: 'mas', accion: () => abrir({ que: 'agregar' }) }}
      />
      {vivas.map(({ n, hoja: h }) => {
        const alCerrar = () => cerrar(n);
        if (h.que === 'agregar') return <HojaAgregar key={n} alCerrar={alCerrar} />;
        if (h.que === 'terminar') return <HojaTerminar key={n} alCerrar={alCerrar} />;
        if (h.que === 'cosa') return <HojaCosa key={n} cosa={datos.cosas.find((x) => x.id === h.id)!} alCerrar={alCerrar} />;
        return <HojaCompra key={n} compra={datos.compras.find((x) => x.id === h.id)!} alCerrar={alCerrar} />;
      })}
    </Contexto>
  );
}
