import { useRef, useState, type CSSProperties } from 'react';
import { ajustes, ponerModulo } from './base/ajustes';
import { pendiente } from './base/version';
import { useCapa } from './base/useCapa';
import type { VistaAlimentacion } from './modulos/alimentacion/Alimentacion';
import type { IdModulo } from './modulos/catalogo';
import type { VistaFinanzas } from './modulos/finanzas/Finanzas';
import { usePaquete } from './modulos/paquetes';
import Ajustes from './pantallas/Ajustes';
import Inicio from './pantallas/Inicio';
import Tienda from './pantallas/Tienda';
import TraerDatos, { type Fuente } from './pantallas/TraerDatos';
import AvisoVersion from './piezas/AvisoVersion';
import BarraAbajo from './piezas/BarraAbajo';
import FaltaBajar from './piezas/FaltaBajar';
import Icono from './piezas/Icono';

type Seccion = 'inicio' | 'tienda' | 'ajustes';
type Lugar =
  | { en: Seccion }
  | { en: 'finanzas'; vista: VistaFinanzas; anotar?: boolean }
  | { en: 'alimentacion'; vista: VistaAlimentacion }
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
  alimentacion: { en: 'alimentacion', vista: 'diario' },
};
const ANOTAR: Record<IdModulo, Lugar> = {
  finanzas: { en: 'finanzas', vista: 'resumen', anotar: true },
  alimentacion: { en: 'alimentacion', vista: 'agregar' },
};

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
  if (l.en === 'alimentacion' && l.vista !== 'diario') return ENTRADA.alimentacion;
  return INICIO;
}

/** Qué tan adentro queda cada lugar. */
const HONDO: Record<Lugar['en'], number> = { inicio: 0, tienda: 0, ajustes: 0, finanzas: 1, alimentacion: 1, traer: 2 };
/** Cómo se llegó a una pantalla: con eso se mueve (src/estilos/movimiento.css). */
type Paso = 'arranca' | 'entra' | 'vuelve' | 'cambia';

export default function App() {
  const [{ lugar, paso }, setDonde] = useState<{ lugar: Lugar; paso: Paso }>(() => ({ lugar: lugarInicial(), paso: 'arranca' }));
  /** El alto de la pantalla donde se tocó por última vez: de ahí sale lo que se abre. */
  const toque = useRef<string>(undefined);
  const setLugar = (a: Lugar) =>
    setDonde(({ lugar: de }) => {
      const cambio = HONDO[a.en] - HONDO[de.en];
      return { lugar: a, paso: cambio > 0 ? 'entra' : cambio < 0 ? 'vuelve' : 'cambia' };
    });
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
      <AvisoVersion />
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
          <alimentacion.Pantalla
            vista={lugar.vista}
            alCambiarVista={(vista) => setLugar({ en: 'alimentacion', vista })}
            alSalir={() => setLugar(INICIO)}
            alTraer={() => traer('avocado')}
          />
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
        {lugar.en === 'inicio' && <Inicio alAbrir={abrir} alAnotar={(id) => setLugar(ANOTAR[id])} alIrATienda={() => setLugar({ en: 'tienda' })} />}
        {lugar.en === 'tienda' && <Tienda alAbrir={abrir} />}
        {lugar.en === 'ajustes' && <Ajustes alTraer={() => traer('copia')} />}
        {(lugar.en === 'inicio' || lugar.en === 'tienda' || lugar.en === 'ajustes') && (
          <BarraAbajo etiqueta="Secciones" botones={SECCIONES} actual={lugar.en} alIr={(en) => setLugar({ en })} />
        )}
      </div>
    </div>
  );
}
