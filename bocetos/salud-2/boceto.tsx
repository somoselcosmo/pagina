/* La primera pantalla de Salud, para ver el estilo. Con datos inventados y sin conectar a la app. */
import { useState, type CSSProperties, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/listas.css';
import '../../src/estilos/campos.css';
import '../../src/estilos/pantallas.css';
import '../../src/estilos/movimiento.css';
import Icono from '../../src/piezas/Icono';
import Carrera from './Carrera';
import { ESTA_SEMANA, HACE_UN_MES, MEDIDAS, META } from './datos';
import Medida from './Medida';
import './boceto.css';

const pide = new URLSearchParams(location.hash.slice(1));
const oscuro = pide.get('tema') ? pide.get('tema') === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro';

const SECCIONES: { texto: string; dibujo: ReactNode }[] = [
  { texto: 'Cómo voy', dibujo: <><path d="M3 8.5h8M3 16.5h15" /><circle cx="13.6" cy="8.5" r="1.6" /><circle cx="19.6" cy="16.5" r="1.6" /></> },
  { texto: 'Moverme', dibujo: <><circle cx="13.6" cy="4.3" r="1.7" /><path d="M12.6 8.2 10.9 14l3 2.8L15 21M10.9 14l-1.5 3.4L6 20.4M12.6 8.2 8.6 10l-1 3.2M12.6 8.2l2.6 3 3 .6" /></> },
  { texto: 'Medirme', dibujo: <><circle cx="12" cy="13.6" r="7.4" /><path d="M12 13.6V9.4M9.6 2.8h4.8M12 2.8v3.4M18 7.4l1.4-1.4" /></> },
];

function Boceto() {
  const [aviso, setAviso] = useState<number>();
  const luego = () => { setAviso(Date.now()); };
  return (
    <div className="app modulo-salud">
      <div className="pantalla" data-paso="entra">
        <header className="cabeza">
          <button type="button" className="boton-icono" onClick={luego} aria-label="Volver a Inicio"><Icono nombre="atras" /></button>
          <h1>Salud</h1>
        </header>
        <main className="contenido">
          <h2 className="f-pregunta">¿Estoy en mejor forma que hace un mes?</h2>
          <p className="f-respuesta"><span>Sí, en tres</span> <span>de cuatro</span></p>
          <Carrera antes={HACE_UN_MES} ahora={ESTA_SEMANA} meta={META} />
          <div className="f-titulo">
            <h3>Las cuatro medidas</h3>
            <p>Arriba, hace un mes. Abajo, hoy.</p>
          </div>
          <ul className="f-medidas">{MEDIDAS.map((m) => <li key={m.id}><Medida {...m} /></li>)}</ul>
          <p className="f-pie">Te mides otra vez el 26 de enero.</p>
        </main>
      </div>
      <nav className="barra-abajo" aria-label="Salud">
        <i className="barra-raya" style={{ '--de': 4, '--cual': 0 } as CSSProperties} />
        {SECCIONES.map((s, i) => [
          i === 2 && <button type="button" key="mas" className="barra-central" onClick={luego}><i><Icono nombre="mas" tamano={26} grosor={2.6} /></i><span>Anotar</span></button>,
          <button type="button" key={s.texto} aria-current={i ? undefined : 'page'} onClick={() => i > 0 && luego()}><Icono>{s.dibujo}</Icono><span>{s.texto}</span></button>,
        ])}
      </nav>
      <div className="avisos" aria-live="polite">{aviso && <div className="aviso" key={aviso} onAnimationEnd={(e) => e.animationName === 'f-seva' && setAviso(undefined)}><span>Por ahora solo está esta pantalla</span></div>}</div>
    </div>
  );
}

createRoot(document.getElementById('raiz')!).render(<Boceto />);
