import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ajustes } from '../../base/ajustes';
import { useCajon } from '../../base/cajon';
import { sinMovimiento } from '../../base/movimiento';
import { useColorDeBarra } from '../../base/tema';
import { useGuardar } from '../../piezas/avisos';
import type { PropsPantalla } from '../ficha';
import App from './avocado/App';
import { ProveedorAvisos, useAviso } from './avocado/componentes/aviso';
import { nombreComida } from './avocado/lib/nutricion';
import { escucharTimbre } from './cocina/coccion';
import Cocina from './cocina/Cocina';
import { Lugar } from './cocina/lugar';
import { alimentacion } from './datos';
import HojaPlan from './HojaPlan';
import { prestarPagina } from './pagina';
import { alLlegar, enPantalla } from './plan';
import { conectar } from './puente';
import type { Comida } from './tipos';

/** La barra de arriba del celular va del color del fondo de Avocado. */
const BARRA = { claro: '#F3F6E6', oscuro: '#11170D' };

/** La comida que toca a esta hora. */
const comidaDe = (hora: number): Comida => (hora < 4 ? 'snacks' : hora < 11 ? 'desayuno' : hora < 16 ? 'almuerzo' : hora < 18 ? 'snacks' : 'cena');

/**
 * Avocado, la misma aplicación, ocupando toda la página, y Cocina encima. Lo que lo une con la app está en puente.ts.
 * En la vista «cocina» se entra derecho a ella, y en «cocinar», al plato de hoy: así se puede usar sin crear el perfil.
 */
export default function Alimentacion({ vista, anotar, alSalir }: PropsPantalla) {
  const guardar = useGuardar({ seguidos: true });
  const [lugar] = useState(() => Object.assign(document.createElement('div'), { id: 'root' }));
  const [lista, setLista] = useState(false);
  /** Si los datos cambian por fuera, Avocado se abre otra vez para leerlos */
  const [vez, setVez] = useState(0);
  const [cocina, setCocina] = useState(vista === 'cocina' || vista === 'cocinar');
  /** Se entró derecho a Cocina, y no se ha salido de ella */
  const [derecho, setDerecho] = useState(cocina);
  const { cuerpo } = useCajon(alimentacion);
  const { nombre } = useCajon(ajustes);
  // Sin perfil, debajo estaría la bienvenida de Avocado.
  const sola = cocina && derecho && !(cuerpo && nombre);
  /** Una receta, o cocinar, ocupa toda la pantalla: lo de Avocado no se puede tocar */
  const [llena, setLlena] = useState(false);
  const cerrarCocina = () => {
    setCocina(false);
    setLlena(false);
    setDerecho(false);
  };
  const abrirYCerrar = useMemo(() => ({ abierta: cocina, abrir: () => setCocina(true), cerrar: cerrarCocina }), [cocina]);
  useColorDeBarra(BARRA);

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
    if (lista && anotar) botonDe(lugar, comidaDe(new Date().getHours()))?.click();
  }, [lista]);

  if (!lista) return null;
  return createPortal(
    <Lugar.Provider value={abrirYCerrar}>
      <ProveedorAvisos>
        {!sola && (
          <div inert={llena} className={cocina ? 'co-debajo-de-cocina' : undefined}>
            <App key={vez} />
          </div>
        )}
        {cocina && (
          <Cocina
            guardar={async (cambio) => {
              const quedo = await guardar(cambio);
              if (!quedo) alSalir();
              return quedo;
            }}
            alLlenar={setLlena}
            alAnotar={(comida) => {
              cerrarCocina();
              mostrarLoUltimo(lugar, comida);
            }}
            alCerrar={cerrarCocina}
            alSalir={derecho ? alSalir : undefined}
            sola={sola}
            cocinarYa={vista === 'cocinar' && derecho}
          />
        )}
        <Timbre />
        <Plan guardar={guardar} />
      </ProveedorAvisos>
    </Lugar.Provider>,
    lugar,
  );
}

const botonDe = (lugar: HTMLElement, comida: Comida) => lugar.querySelector<HTMLElement>(`[aria-label="Agregar ${nombreComida(comida).conArticulo}"]`);

/** Lo que se acaba de anotar desde Cocina se ve en su comida, marcado por un momento. */
function mostrarLoUltimo(lugar: HTMLElement, comida: Comida) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const renglon = botonDe(lugar, comida)?.closest('.comida')?.querySelector('.registros li:last-child');
      renglon?.classList.add('co-recien');
      renglon?.scrollIntoView({ block: 'center', behavior: sinMovimiento() ? 'auto' : 'smooth' });
      renglon?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    }),
  );
}

/** Siembra o pregunta por el plan de ejercicio, al contestarlo en Avocado o si se viene de Inicio a eso. */
function Plan({ guardar }: { guardar: (cambio: () => Promise<unknown>) => Promise<boolean> }) {
  const avisar = useAviso();
  const [abierta, setAbierta] = useState(!!alLlegar.aPreguntar);
  useEffect(() => {
    delete alLlegar.aPreguntar;
    enPantalla.alCambiar = () => setAbierta(true);
    enPantalla.alSembrar = (dias, deshacer) =>
      avisar({ texto: `Quedó en Hábitos: hacer ejercicio, ${dias === 7 ? 'todos los días' : `${dias} días por semana`}`, deshacer: () => void guardar(deshacer) });
    return () => {
      delete enPantalla.alCambiar;
      delete enPantalla.alSembrar;
    };
  }, [avisar]);
  return abierta && <HojaPlan guardar={guardar} alCerrar={() => setAbierta(false)} />;
}

/** Si el reloj de la cocina se cumple y no se está viendo, además de sonar lo dice. */
function Timbre() {
  const avisar = useAviso();
  useEffect(() => escucharTimbre(() => document.querySelector('.co-cocinar') || avisar({ texto: 'Se cumplió el tiempo de la cocina' })), [avisar]);
  return null;
}
