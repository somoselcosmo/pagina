import { useState } from 'react';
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

/** Las vistas de Alimentación que se abren desde otra sección, y a cuál vuelven. Las demás, al diario. */
const VUELVE_A: Partial<Record<VistaAlimentacion, VistaAlimentacion>> = { peso: 'progreso', alimentos: 'opciones' };

/** A dónde lleva «atrás» desde cada lugar. */
function anterior(l: Lugar): Lugar {
  if (l.en === 'traer') return l.desde;
  if (l.en === 'finanzas' && l.vista !== 'resumen') return ENTRADA.finanzas;
  if (l.en === 'alimentacion' && l.vista !== 'diario') return { en: 'alimentacion', vista: VUELVE_A[l.vista] ?? 'diario' };
  return INICIO;
}

export default function App() {
  const [lugar, setLugar] = useState<Lugar>(lugarInicial);
  const finanzas = usePaquete('finanzas');
  const alimentacion = usePaquete('alimentacion');

  useCapa(lugar.en !== 'inicio', 'pantalla', () => {
    const a = anterior(lugar);
    setLugar(a);
    return a.en !== 'inicio'; // si todavía no llega a Inicio, «atrás» sigue sirviendo
  });

  const abrir = (id: IdModulo) => setLugar(ENTRADA[id]);
  const traer = (fuente: Fuente) => setLugar((l) => ({ en: 'traer', fuente, desde: l }));

  return (
    <div className="app">
      <AvisoVersion />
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
  );
}
