import { StrictMode, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import App from './App';
import { ajustes } from './base/ajustes';
import { DatosMasNuevos } from './base/cajon';
import { antes } from './base/copia';
import { vigilarInstalacion } from './base/instalar';
import { vigilarPantalla } from './base/pantalla';
import { vigilarTema } from './base/tema';
import { abrirLaMasNueva } from './base/version';
import { finanzas } from './modulos/finanzas/datos';
import { ProveedorAvisos } from './piezas/avisos';
import Barrera from './piezas/Barrera';
import './estilos/base.css';
import './estilos/piezas.css';
import './estilos/pantallas.css';
import './modulos/baldosas/baldosas.css';
import './modulos/finanzas/finanzas.css';

vigilarTema();
vigilarPantalla();
vigilarInstalacion();

const raiz: Root = createRoot(document.getElementById('raiz')!);

/** Los datos se leen antes de mostrar nada. Si no se pueden leer, se dice: nunca se arranca «en ceros». */
async function arrancar() {
  try {
    await Promise.all([ajustes.cargar(), finanzas.cargar(), antes.cargar()]);
  } catch (e) {
    console.error(e);
    raiz.render(<NoAbrio nueva={e instanceof DatosMasNuevos} />);
    return;
  }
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

function NoAbrio({ nueva }: { nueva: boolean }) {
  const [ocupada, setOcupada] = useState(false);
  return (
    <main className="app pantalla-aviso">
      <h1>{nueva ? 'Falta actualizar la app' : 'No se pudieron abrir tus datos'}</h1>
      <p>
        {nueva
          ? 'Tus datos los guardó una versión más nueva. Siguen ahí, completos. Conéctate a internet y actualiza la app para verlos.'
          : 'No se borró nada. Cierra las otras pestañas de la app y vuelve a intentarlo. Si estás en modo incógnito, ábrela en una ventana normal.'}
      </p>
      <button
        type="button"
        className="boton"
        disabled={ocupada}
        onClick={() => {
          setOcupada(true);
          if (nueva) abrirLaMasNueva();
          else arrancar().finally(() => setOcupada(false));
        }}
      >
        {nueva ? (ocupada ? 'Actualizando…' : 'Actualizar la app') : 'Intentar otra vez'}
      </button>
    </main>
  );
}

arrancar();
