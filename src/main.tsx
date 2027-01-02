import { StrictMode, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// Primero los estilos de la app, y después los que trae cada módulo.
import './estilos/base.css';
import './estilos/piezas.css';
import './estilos/colores.css';
import './estilos/listas.css';
import './estilos/campos.css';
import './estilos/pantallas.css';
import './estilos/inicio.css';
import './estilos/panal.css';
import './estilos/cosecha.css';
import './estilos/instrucciones.css';
import './estilos/permiso.css';
import './estilos/cuenta.css';
import './modulos/dibujos/marranito.css';
import './modulos/dibujos/aguacate.css';
import './modulos/dibujos/bolsa.css';
import './modulos/dibujos/matera.css';
import './modulos/dibujos/cometa.css';
import './modulos/dibujos/casita.css';
import './modulos/dibujos/almanaquito.css';
import './modulos/dibujos/librito.css';
import './modulos/dibujos/corredor.css';
import './modulos/dibujos/personaje.css';
import './modulos/sellos.css';
import './estilos/movimiento.css';
import App from './App';
import { ajustes } from './base/ajustes';
import { DatosMasNuevos } from './base/cajon';
import { antes } from './base/copia';
import { vigilarInstalacion } from './base/instalar';
import { vigilarPantalla } from './base/pantalla';
import { vigilarSelector } from './base/selector';
import { vigilarTema } from './base/tema';
import { abrirLaMasNueva, vigilarVersiones } from './base/version';
import { cuenta } from './cuenta/guardado';
import { vigilarCopia } from './cuenta/nube';
import { mensajeria } from './mensajeria/guardado';
import { MODULOS } from './modulos/catalogo';
import { cosecha } from './cosecha/guardado';
import { panal } from './panal/guardado';
import { cargar, vigilarModulos } from './modulos/paquetes';
import { ProveedorAvisos } from './piezas/avisos';
import Barrera from './piezas/Barrera';

vigilarTema();
vigilarPantalla();
vigilarInstalacion();
vigilarSelector();

const raiz: Root = createRoot(document.getElementById('raiz')!);

/** Lo que se espera a que el celular entregue los datos antes de explicar qué pasa. */
const ESPERA_MS = 5000;

/** Los datos se leen antes de mostrar nada. Si no se pueden leer, se dice: nunca se arranca «en ceros». */
async function arrancar() {
  // Aunque salga ese aviso se sigue esperando: apenas el celular responda, la app abre sola.
  const demora = setTimeout(() => noAbrio('demorado'), ESPERA_MS);
  // Los módulos agregados se van abriendo mientras llegan los datos.
  const deAjustes = ajustes.cargar();
  const modulos = deAjustes.then(
    () => Promise.allSettled(ajustes.valor().modulos.map(cargar)),
    () => {},
  );
  try {
    await Promise.all([deAjustes, ...MODULOS.map((m) => m.cajon.cargar()), antes.cargar(), mensajeria.cargar(), panal.cargar(), cosecha.cargar(), cuenta.cargar()]);
  } catch (e) {
    console.error(e);
    noAbrio(e instanceof DatosMasNuevos ? 'nueva' : 'error');
    return;
  } finally {
    clearTimeout(demora);
  }
  // Lo normal es que los módulos ya estén en el celular y abran de una. Si alguno falta, no se espera más.
  await Promise.race([modulos, new Promise((r) => setTimeout(r, 1500))]);
  vigilarModulos();
  for (const m of MODULOS) m.alArrancar?.();
  vigilarCopia();
  vigilarVersiones().catch((e) => console.warn('Sin modo sin internet:', e));
  raiz.render(
    <StrictMode>
      <Barrera>
        <ProveedorAvisos>
          <App />
        </ProveedorAvisos>
      </Barrera>
    </StrictMode>,
  );
}

const MOTIVOS = {
  nueva: {
    titulo: 'Falta actualizar la app',
    texto: 'Tus datos los guardó una versión más nueva. Siguen ahí, completos. Conéctate a internet y actualiza la app para verlos.',
    boton: 'Actualizar la app',
  },
  error: {
    titulo: 'No se pudieron abrir tus datos',
    texto: 'No se borró nada. Cierra las otras pestañas de la app y vuelve a intentarlo. Si estás en modo incógnito, ábrela en una ventana normal.',
    boton: 'Intentar otra vez',
  },
  demorado: {
    titulo: 'Tus datos se demoran en abrir',
    texto: 'No se borró nada: el celular todavía no ha respondido. Si sigue así, cierra la app del todo y ábrela otra vez.',
    boton: 'Intentar otra vez',
  },
};
type Motivo = keyof typeof MOTIVOS;

function noAbrio(motivo: Motivo) {
  raiz.render(<NoAbrio key={motivo} motivo={motivo} />);
}

function NoAbrio({ motivo }: { motivo: Motivo }) {
  const [ocupada, setOcupada] = useState(false);
  const { titulo, texto, boton } = MOTIVOS[motivo];
  return (
    <main className="app pantalla-aviso">
      <h1>{titulo}</h1>
      <p>{texto}</p>
      <button
        type="button"
        className="boton"
        disabled={ocupada}
        onClick={() => {
          setOcupada(true);
          if (motivo === 'nueva') abrirLaMasNueva();
          else if (motivo === 'demorado') location.reload();
          else arrancar().finally(() => setOcupada(false));
        }}
      >
        {motivo === 'nueva' && ocupada ? 'Actualizando…' : boton}
      </button>
    </main>
  );
}

arrancar();
