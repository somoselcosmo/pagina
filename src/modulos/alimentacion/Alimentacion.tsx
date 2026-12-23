import { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useColoresDe } from '../../base/tema';
import { useGuardar } from '../../piezas/avisos';
import App from './avocado/App';
import { nombreComida } from './avocado/lib/nutricion';
import { prestarPagina } from './pagina';
import { conectar } from './puente';
import type { Comida } from './tipos';

/** La barra de arriba del celular va del color del fondo de Avocado. */
const BARRA = { claro: '#F3F6E6', oscuro: '#11170D' };

/** La comida que toca a esta hora. */
const comidaDe = (hora: number): Comida => (hora < 4 ? 'snacks' : hora < 11 ? 'desayuno' : hora < 16 ? 'almuerzo' : hora < 18 ? 'snacks' : 'cena');

interface Props {
  /** Entrar directo a agregar una comida */
  anotar?: boolean;
  alSalir: () => void;
}

/** Avocado, la misma aplicación, ocupando toda la página. Lo que lo une con la app está en puente.ts. */
export default function Alimentacion({ anotar, alSalir }: Props) {
  const guardar = useGuardar({ seguidos: true });
  const [lugar] = useState(() => Object.assign(document.createElement('div'), { id: 'root' }));
  const [lista, setLista] = useState(false);
  /** Si los datos cambian por fuera, Avocado se abre otra vez para leerlos */
  const [vez, setVez] = useState(0);
  useColoresDe('alimentacion', BARRA);

  // Avocado se dibuja cuando la página ya es suya: así mide bien desde el comienzo.
  useLayoutEffect(() => {
    const soltar = conectar({ guardar, alFallar: alSalir, alCambiar: () => setVez((v) => v + 1) });
    const devolverPagina = prestarPagina(lugar);
    setLista(true);
    return () => {
      soltar();
      devolverPagina();
    };
  }, []);

  // Es como tocar el «+» de esa comida. Si todavía no hay perfil, se queda en la bienvenida.
  useEffect(() => {
    if (lista && anotar) lugar.querySelector<HTMLElement>(`[aria-label="Agregar ${nombreComida(comidaDe(new Date().getHours())).conArticulo}"]`)?.click();
  }, [lista]);

  return lista ? createPortal(<App key={vez} />, lugar) : null;
}
