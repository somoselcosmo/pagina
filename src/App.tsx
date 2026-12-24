import { useRef, useState, type CSSProperties } from 'react';
import { ajustes, ponerModulo } from './base/ajustes';
import { yaSeVioVolver } from './base/atras';
import { pasarEncima } from './base/movimiento';
import { pendiente } from './base/version';
import { useCapa } from './base/useCapa';
import type { IdModulo } from './modulos/catalogo';
import type { VistaFinanzas } from './modulos/finanzas/contexto';
import { usePaquete } from './modulos/paquetes';
import Ajustes from './pantallas/Ajustes';
import Inicio from './pantallas/Inicio';
import Tienda from './pantallas/Tienda';
import TraerDatos, { type Fuente } from './pantallas/TraerDatos';
import BarraAbajo from './piezas/BarraAbajo';
import FaltaBajar from './piezas/FaltaBajar';
import Icono from './piezas/Icono';

type Seccion = 'inicio' | 'tienda' | 'ajustes';
type Lugar =
  | { en: Seccion }
  | { en: 'finanzas'; vista: VistaFinanzas; anotar?: boolean }
  | { en: 'alimentacion'; anotar?: boolean }
  | { en: 'traer'; fuente: Fuente; desde: Lugar };

const SECCIONES = [
  { id: 'inicio', texto: 'Inicio', icono: 'inicio' },
  { id: 'tienda', texto: 'Tienda', icono: 'tienda' },
  { id: 'ajustes', texto: 'Ajustes', icono: 'ajustes' },
] as const;

const INICIO: Lugar = { en: 'inicio' };

/** Por dónde se entra a cada módulo, y a dónde se va directo a anotar. */
const ENTRADA: Record<IdModulo, Lugar> = {
  finanzas: { en: 'finanzas', vista: 'resumen' },
  alimentacion: { en: 'alimentacion' },
};
const ANOTAR: Record<IdModulo, Lugar> = {
  finanzas: { en: 'finanzas', vista: 'resumen', anotar: true },
  alimentacion: { en: 'alimentacion', anotar: true },
};

const moduloDe = (l: Lugar): IdModulo | null => (l.en === 'finanzas' || l.en === 'alimentacion' ? l.en : null);

/** El dibujo de cada módulo: en Inicio o en la Tienda, y adentro. */
const DIBUJO_AFUERA = (id: IdModulo) => `.modulo-${id} :is(.tarjeta-dibujo, .pintado) :is(.marranito, .aguacate svg)`;
const DIBUJO_ADENTRO: Record<IdModulo, string> = { finanzas: '.contenido .marranito', alimentacion: '.medidor svg, .inicio-aguacate' };

/** Los atajos del ícono: «Anotar un gasto» abre la app con ?abrir=anotar, y «Anotar una comida», con ?abrir=comida. */
const ATAJOS: Record<string, IdModulo> = { anotar: 'finanzas', comida: 'alimentacion' };
function lugarInicial(): Lugar {
  const pide = new URLSearchParams(location.search).get('abrir');
  if (pendiente()) return { en: 'tienda' };
  if (!pide) return INICIO;
  history.replaceState(null, '', location.pathname);
  const id = Object.hasOwn(ATAJOS, pide) ? ATAJOS[pide] : null;
  return id && ajustes.valor().modulos.includes(id) ? ANOTAR[id] : INICIO;
}

/** A dónde lleva «atrás» desde cada lugar. */
function anterior(l: Lugar): Lugar {
  if (l.en === 'traer') return l.desde;
  if (l.en === 'finanzas' && l.vista !== 'resumen') return ENTRADA.finanzas;
  return INICIO;
}

/** Qué tan adentro queda cada lugar. */
const HONDO: Record<Lugar['en'], number> = { inicio: 0, tienda: 0, ajustes: 0, finanzas: 1, alimentacion: 1, traer: 2 };
/** Cómo se llegó a una pantalla: con eso se mueve (src/estilos/movimiento.css). Con «cambia» se queda quieta. */
type Paso = 'arranca' | 'entra' | 'vuelve' | 'adelante' | 'atras' | 'cambia';
function pasoDe(de: Lugar, a: Lugar): Paso {
  const cambio = HONDO[a.en] - HONDO[de.en];
  if (cambio) return cambio > 0 ? 'entra' : 'vuelve';
  // Entre Inicio, Tienda y Ajustes, por el lado de su botón.
  const [va, estaba] = [a, de].map((l) => SECCIONES.findIndex((s) => s.id === l.en));
  return va === estaba ? 'cambia' : va > estaba ? 'adelante' : 'atras';
}

export default function App() {
  const [{ lugar, paso }, setDonde] = useState<{ lugar: Lugar; paso: Paso }>(() => ({ lugar: lugarInicial(), paso: 'arranca' }));
  /** El alto de la pantalla donde se tocó por última vez: de ahí sale lo que se abre. */
  const toque = useRef<string>(undefined);
  const setLugar = (a: Lugar) => {
    const ir = (yaSeMueve: boolean) => setDonde(({ lugar: de }) => ({ lugar: a, paso: yaSeMueve ? 'cambia' : pasoDe(de, a) }));
    const [sale, entra] = [moduloDe(lugar), moduloDe(a)];
    // Una hoja abierta, como la de la Tienda, se va bajando mientras tanto: debajo de ella, Finanzas entra sola.
    // Alimentación no puede: es otra página completa.
    const conHoja = document.documentElement.classList.contains('con-hoja');
    if (entra && !sale && (entra === 'alimentacion' || !(HONDO[lugar.en] || conHoja))) {
      // El dibujo va por delante de todo: si hay una hoja, o se va a abrir la de anotar, no viaja.
      const viaja = !conHoja && !('anotar' in a && a.anotar);
      pasarEncima(ir, { va: 'entra', toque: toque.current, dibujo: viaja ? { antes: DIBUJO_AFUERA(entra), despues: DIBUJO_ADENTRO[entra] } : undefined });
    } else if (sale && !HONDO[a.en]) {
      pasarEncima(ir, { va: 'vuelve', dibujo: { antes: DIBUJO_ADENTRO[sale], despues: DIBUJO_AFUERA(sale) } });
    } else ir(yaSeVioVolver());
  };
  const finanzas = usePaquete('finanzas');
  const alimentacion = usePaquete('alimentacion');

  useCapa(lugar.en !== 'inicio', 'pantalla', () => {
    const a = anterior(lugar);
    setLugar(a);
    return a.en !== 'inicio'; // si todavía no llega a Inicio, «atrás» sigue sirviendo
  });

  const abrir = (id: IdModulo) => setLugar(ENTRADA[id]);
  const traer = (fuente: Fuente) => setLugar({ en: 'traer', fuente, desde: lugar });

  return (
    <div className="app" onPointerDownCapture={(e) => (toque.current = `${Math.round(e.clientY)}px`)}>
      <div className="pantalla" key={HONDO[lugar.en] ? lugar.en : 'base'} data-paso={paso} style={{ '--toque': toque.current } as CSSProperties}>
        {lugar.en === 'finanzas' && finanzas && (
          <finanzas.Pantalla
            vista={lugar.vista}
            anotar={lugar.anotar}
            alCambiarVista={(vista) => setLugar({ en: 'finanzas', vista })}
            alSalir={() => setLugar(INICIO)}
            alTraer={() => traer('mis-finanzas')}
          />
        )}
        {lugar.en === 'alimentacion' && alimentacion && (
          <alimentacion.Pantalla anotar={lugar.anotar} alSalir={() => setLugar(INICIO)} />
        )}
        {((lugar.en === 'finanzas' && !finanzas) || (lugar.en === 'alimentacion' && !alimentacion)) && (
          <>
            <header className="cabeza">
              <button type="button" className="boton-icono" onClick={() => setLugar(INICIO)} aria-label="Volver">
                <Icono nombre="atras" />
              </button>
            </header>
            <main className="contenido">
              <FaltaBajar id={lugar.en} />
            </main>
          </>
        )}
        {lugar.en === 'traer' && (
          <TraerDatos
            fuente={lugar.fuente}
            alVolver={() => setLugar(lugar.desde)}
            alVer={(id) => {
              if (!id) return setLugar(INICIO);
              // Si se devolvieron los datos, el módulo pudo haberse quitado: se vuelve a poner.
              ajustes.cambiar((a) => ponerModulo(a, id)).catch(() => {});
              abrir(id);
            }}
          />
        )}
        {lugar.en === 'inicio' && <Inicio alAbrir={abrir} alAnotar={(id) => setLugar(ANOTAR[id])} alIrATienda={() => setLugar({ en: 'tienda' })} alTraer={() => traer('copia')} />}
        {lugar.en === 'tienda' && <Tienda alAbrir={abrir} />}
        {lugar.en === 'ajustes' && <Ajustes alTraer={() => traer('copia')} />}
        {(lugar.en === 'inicio' || lugar.en === 'tienda' || lugar.en === 'ajustes') && (
          <BarraAbajo etiqueta="Secciones" botones={SECCIONES} actual={lugar.en} alIr={(en) => setLugar({ en })} />
        )}
      </div>
    </div>
  );
}
