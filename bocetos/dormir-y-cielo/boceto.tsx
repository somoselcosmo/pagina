/* El boceto de «Dormir y mi cielo», con datos inventados. No está conectado a la app. */
import { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/colores.css';
import '../../src/estilos/listas.css';
import '../../src/estilos/campos.css';
import '../../src/estilos/pantallas.css';
import '../../src/estilos/movimiento.css';
import '../../src/modulos/dibujos/cometa.css';
import '../../src/modulos/dibujos/personaje.css';
import '../../src/modulos/animo/porFuera.css';
import '../../src/modulos/animo/estilos/cielo.css';
import '../../src/modulos/animo/estilos/hoy.css';
import '../../src/modulos/animo/estilos/ruana.css';
import './boceto.css';
import { useGiro } from '../../src/base/movimiento';
import { vigilarPantalla } from '../../src/base/pantalla';
import { Contexto, type EnAnimo } from '../../src/modulos/animo/contexto';
import VistaRuana from '../../src/modulos/animo/VistaRuana';
import { ProveedorAvisos, useAviso } from '../../src/piezas/avisos';
import BarraAbajo from '../../src/piezas/BarraAbajo';
import Icono from '../../src/piezas/Icono';
import { HOY, inventar, META } from './datos';
import DormirYCielo from './DormirYCielo';

const SECCIONES = [
  { id: 'hoy', texto: 'Hoy', icono: 'cometa' },
  { id: 'diario', texto: 'Diario', icono: 'libreta' },
  { id: 'ruana', texto: 'Ruana', icono: 'ruana' },
  { id: 'paraguas', texto: 'Paraguas', icono: 'paraguas' },
] as const;
const MODOS = [
  { id: 'si', texto: 'Se nota', ...inventar(54, 0.6, 1) },
  { id: 'no', texto: 'No se nota', ...inventar(54, 0, 30) },
  { id: 'falta', texto: 'Pocos días', ...inventar(9, 0.5, 8) },
];

function Boceto() {
  const [modo, setModo] = useState(0);
  const [vez, setVez] = useState(0);
  const [adentro, setAdentro] = useState(true);
  const avisar = useAviso();
  const { datos, noches } = MODOS[modo];
  const nada = () => avisar({ texto: 'En el boceto solo está esta pantalla' });
  const enAnimo = useMemo((): EnAnimo => ({
    datos, hoy: HOY, noche: false, abrir: nada, cambiar: async () => true, ir: nada, volver: () => (adentro ? setAdentro(false) : nada()), borrador: null, setBorrador: () => {}, dejar: () => {},
  }), [datos, adentro]);
  const giro = useGiro(adentro ? '1' : '0');
  return (
    <>
      <nav className="cs-boceto" aria-label="Momentos del boceto">
        <b>Boceto</b>
        {MODOS.map((m, i) => (
          <button type="button" key={m.id} aria-pressed={i === modo} onClick={() => { setModo(i); setVez(vez + 1); setAdentro(true); }}>{m.texto}</button>
        ))}
      </nav>
      <Contexto value={enAnimo}>
        <div className="app modulo-animo">
          <div className="pantalla">
            <div className="a-vista" key={`${adentro}${vez}`} data-giro={giro}>
              {adentro ? <DormirYCielo noches={noches} meta={META} /> : (
                <>
                  <VistaRuana />
                  <button type="button" className="cs-entrada" onClick={() => setAdentro(true)}>
                    <Icono nombre="luna" />
                    <span><b>Dormir y mi cielo</b>Si dormir bien se nota al otro día</span>
                    <Icono nombre="adelante" />
                  </button>
                </>
              )}
            </div>
            <BarraAbajo etiqueta="Secciones de Ánimo" botones={SECCIONES} actual="ruana" alIr={(id) => (id === 'ruana' ? setAdentro(false) : nada())} />
          </div>
        </div>
      </Contexto>
    </>
  );
}

// El tema: el que diga la página donde se ve o, si no dice, el del celular.
const raiz = document.documentElement;
const oscuro = window.matchMedia('(prefers-color-scheme: dark)');
const ponerTema = () => { raiz.dataset.tema = ({ dark: 'oscuro', light: 'claro' } as Record<string, string>)[raiz.dataset.theme ?? ''] ?? (oscuro.matches ? 'oscuro' : 'claro'); };
ponerTema();
oscuro.addEventListener('change', ponerTema);
new MutationObserver(ponerTema).observe(raiz, { attributeFilter: ['data-theme'] });
vigilarPantalla();
createRoot(document.getElementById('raiz')!).render(<ProveedorAvisos><Boceto /></ProveedorAvisos>);
