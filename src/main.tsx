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
import { alimentacion } from './modulos/alimentacion/datos';
import { finanzas } from './modulos/finanzas/datos';
import { ProveedorAvisos } from './piezas/avisos';
import Barrera from './piezas/Barrera';
import './estilos/base.css';
import './estilos/piezas.css';
import './estilos/pantallas.css';
import './estilos/modulos.css';
import './modulos/baldosas/baldosas.css';
import './modulos/finanzas/finanzas.css';
import './modulos/alimentacion/alimentacion.css';

vigilarTema();
vigilarPantalla();
vigilarInstalacion();

const raiz: Root = createRoot(document.getElementById('raiz')!);

/** Lo que se espera a que el celular entregue los datos antes de explicar qué pasa. */
const ESPERA_MS = 5000;

/** Los datos se leen antes de mostrar nada. Si no se pueden leer, se dice: nunca se arranca «en ceros». */
async function arrancar() {
  // Aunque salga ese aviso se sigue esperando: apenas el celular responda, la app abre sola.
  const demora = setTimeout(() => noAbrio('demorado'), ESPERA_MS);
  try {
    await Promise.all([ajustes, finanzas, alimentacion, antes].map((c) => c.cargar()));
  } catch (e) {
    console.error(e);
    noAbrio(e instanceof DatosMasNuevos ? 'nueva' : 'error');
    return;
  } finally {
    clearTimeout(demora);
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
