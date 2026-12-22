import { useCallback, useState } from 'react';
import { ajustes, ponerModulo } from './base/ajustes';
import { useCapa } from './base/useCapa';
import type { IdModulo } from './modulos/catalogo';
import Finanzas, { type VistaFinanzas } from './modulos/finanzas/Finanzas';
import Ajustes from './pantallas/Ajustes';
import Inicio from './pantallas/Inicio';
import Tienda from './pantallas/Tienda';
import TraerDatos from './pantallas/TraerDatos';
import AvisoVersion from './piezas/AvisoVersion';
import BarraAbajo from './piezas/BarraAbajo';

type Seccion = 'inicio' | 'tienda' | 'ajustes';
type Lugar = { en: Seccion } | { en: 'finanzas'; vista: VistaFinanzas; anotar?: boolean } | { en: 'traer'; desde: Lugar };

const SECCIONES = [
  { id: 'inicio', texto: 'Inicio', icono: 'inicio' },
  { id: 'tienda', texto: 'Tienda', icono: 'tienda' },
  { id: 'ajustes', texto: 'Ajustes', icono: 'ajustes' },
] as const;

const INICIO: Lugar = { en: 'inicio' };

/** El atajo del ícono («Anotar un gasto») abre la app en /?abrir=anotar. */
function lugarInicial(): Lugar {
  const pide = new URLSearchParams(location.search).get('abrir');
  if (pide) history.replaceState(null, '', '/');
  return pide === 'anotar' && ajustes.valor().modulos.includes('finanzas') ? { en: 'finanzas', vista: 'resumen', anotar: true } : INICIO;
}

/** A dónde lleva «atrás» desde cada lugar. */
function anterior(l: Lugar): Lugar {
  if (l.en === 'traer') return l.desde;
  if (l.en === 'finanzas' && l.vista !== 'resumen') return { en: 'finanzas', vista: 'resumen' };
  return INICIO;
}

export default function App() {
  const [lugar, setLugar] = useState<Lugar>(lugarInicial);

  useCapa(lugar.en !== 'inicio', 'pantalla', () => {
    const a = anterior(lugar);
    setLugar(a);
    return a.en !== 'inicio'; // si todavía no llega a Inicio, «atrás» sigue sirviendo
  });

  const irAFinanzas = useCallback((vista: VistaFinanzas = 'resumen', anotar = false) => setLugar({ en: 'finanzas', vista, anotar }), []);
  const abrir = (id: IdModulo) => id === 'finanzas' && irAFinanzas();
  const traer = () => setLugar((l) => ({ en: 'traer', desde: l }));

  return (
    <div className="app">
      <AvisoVersion />
      {lugar.en === 'finanzas' && (
        <Finanzas
          vista={lugar.vista}
          anotar={lugar.anotar}
          alCambiarVista={(vista) => irAFinanzas(vista)}
          alSalir={() => setLugar(INICIO)}
          alTraer={traer}
        />
      )}
      {lugar.en === 'traer' && (
        <TraerDatos
          alVolver={() => setLugar(lugar.desde)}
          alVerFinanzas={() => {
            // Si se devolvieron los datos, el módulo pudo haberse quitado: se vuelve a poner.
            ajustes.cambiar((a) => ponerModulo(a, 'finanzas')).catch(() => {});
            irAFinanzas();
          }}
        />
      )}
      {lugar.en === 'inicio' && <Inicio alAbrirFinanzas={(anotar) => irAFinanzas('resumen', anotar)} alIrATienda={() => setLugar({ en: 'tienda' })} />}
      {lugar.en === 'tienda' && <Tienda alAbrir={abrir} />}
      {lugar.en === 'ajustes' && <Ajustes alTraer={traer} />}
      {(lugar.en === 'inicio' || lugar.en === 'tienda' || lugar.en === 'ajustes') && (
        <BarraAbajo etiqueta="Secciones" botones={SECCIONES} actual={lugar.en} alIr={(en) => setLugar({ en })} />
      )}
    </div>
  );
}
