/* El boceto de las instrucciones, con Salud de ejemplo. No está conectado a la app y no guarda nada. */
import { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/colores.css';
import '../../src/estilos/movimiento.css';
import '../../src/modulos/salud/porFuera.css';
import '../../src/modulos/salud/estilos/salud.css';
import '../../src/modulos/salud/estilos/moverme.css';
import '../../src/modulos/salud/estilos/dormir.css';
import '../../src/modulos/salud/estilos/sueno.css';
import '../../src/modulos/salud/estilos/registros.css';
import './boceto.css';
import { mayuscula } from '../../src/base/fechas';
import { vigilarPantalla } from '../../src/base/pantalla';
import { useHoy } from '../../src/base/useHoy';
import { entender, yaDiceCuanto } from '../../src/modulos/salud/entender';
import { Haciendo } from '../../src/modulos/salud/Hechos';
import { MasMenos } from '../../src/modulos/salud/piezas';
import { comoSeLlama, cuantoFue } from '../../src/modulos/salud/ques';
import { hora } from '../../src/modulos/salud/sueno/cuentas';
import LaLuna from '../../src/modulos/salud/sueno/LaLuna';
import { dia } from '../../src/modulos/salud/textos';
import type { Que } from '../../src/modulos/salud/tipos';
import Icono, { type NombreIcono } from '../../src/piezas/Icono';
import Instrucciones, { type Paso } from './Instrucciones';

// ---------- 1. Escribir ----------
const EJEMPLOS = ['Caminé 40 minutos', 'Sentadillas 3 de 12', 'Ayer nadé media hora'];
function Escribir({ texto, alCambiar }: { texto: string; alCambiar: (t: string) => void }) {
  const hoy = useHoy();
  const dichos = useMemo(() => entender(texto, hoy).filter((d) => d.es === 'ejercicio'), [texto, hoy]);
  return (
    <div className="rg-escribe">
      <div className="ins-toca" role="group" aria-label="Ejemplos">
        {EJEMPLOS.map((e) => (
          <button type="button" key={e} aria-pressed={texto === e} onClick={() => alCambiar(e)}>
            {e}
          </button>
        ))}
      </div>
      <textarea rows={2} maxLength={300} value={texto} onChange={(e) => alCambiar(e.target.value)} placeholder="O escríbelo a tu manera" aria-label="Qué ejercicio hiciste" autoCapitalize="sentences" autoComplete="off" />
      <div aria-live="polite">
        {dichos.length > 0 ? (
          <>
            <p className="ins-rotulo">Así queda</p>
            <ul className="rg-entendi">
              {dichos.map((d, i) => (
                <li key={`${i}${comoSeLlama(d)}`}>
                  <Haciendo que={d.que} cuadro={[0.95, 1.3]} />
                  <span>
                    <strong>{comoSeLlama(d)}</strong>
                    {mayuscula(dia(d.fecha, hoy))}
                  </span>
                  <b>{yaDiceCuanto(d) ? cuantoFue(d) : '¿Cuánto?'}</b>
                </li>
              ))}
            </ul>
          </>
        ) : (
          texto.trim() && <p className="ins-nota">Di qué hiciste y cuánto: minutos, series o kilómetros.</p>
        )}
      </div>
      <p className="ins-nota">Esto es una prueba y no se guarda.</p>
    </div>
  );
}

// ---------- 2. La meta ----------
const METAS: readonly { min: number; que: Que; titulo: string }[] = [
  { min: 60, que: 'caminar', titulo: 'Voy empezando' },
  { min: 100, que: 'bici', titulo: 'Me muevo a ratos' },
  { min: 150, que: 'correr', titulo: 'Lo recomendado' },
  { min: 300, que: 'gimnasio', titulo: 'Entreno seguido' },
];
function Meta({ meta, alCambiar }: { meta: number; alCambiar: (n: number) => void }) {
  return (
    <>
      <div className="ins-metas" role="radiogroup" aria-label="Tu meta de la semana">
        {METAS.map((m) => (
          <button type="button" role="radio" aria-checked={m.min === meta} key={m.min} onClick={() => alCambiar(m.min)}>
            <Haciendo que={m.que} cuadro={[0.95, 1.3]} />
            <span>
              <strong>{m.titulo}</strong>
              {m.min / 5} minutos, 5 días
            </span>
            <b>
              {m.min}
              <small>min</small>
            </b>
          </button>
        ))}
      </div>
      <p className="ins-nota">Para un adulto, la Organización Mundial de la Salud recomienda 150 minutos por semana o más.</p>
    </>
  );
}

// ---------- 3. Las noches ----------
const DORMIR = 420;
/** «a las 11:00 p. m.», «a la 1:15 a. m.» */
const alas = (min: number) => `${/^1:/.test(hora(min)) ? 'a la' : 'a las'} ${hora(min)}`;
function Noches({ levanta, alCambiar }: { levanta: number; alCambiar: (n: number) => void }) {
  const hoy = useHoy();
  return (
    <div className="ins-noches">
      <LaLuna fecha={hoy} dormi={levanta - DORMIR} desperto={levanta} meta={DORMIR} dice="Una noche de 7 horas" />
      <p className="ins-rotulo ins-medio">¿A qué hora te levantas casi siempre?</p>
      <MasMenos n={levanta} de="" enLetras={hora(levanta)} que="15 minutos" paso={15} min={180} max={720} alCambiar={alCambiar} />
      <p className="ins-nota ins-medio">Para dormir 7 horas, tienes que dormirte {alas(levanta - DORMIR)}</p>
    </div>
  );
}

// ---------- 4. Lo importante ----------
const IMPORTANTE: readonly [NombreIcono, string, string][] = [
  ['alerta', 'Detente si algo no está bien', 'Dolor o presión en el pecho, mareo, o falta de aire que no se quita al descansar: detente y pide ayuda. En Colombia, llama al 123.'],
  ['salud', 'Esto no reemplaza al médico', 'Salud no dice qué tienes ni qué tomar. Si tu médico te pidió no hacer esfuerzo, eso va primero.'],
  ['celular', 'Tus datos se quedan aquí', 'Están solo en este celular. Si lo pierdes, se pierden: saca una copia en Ajustes.'],
];
const Importante = () => (
  <ul className="ins-importante">
    {IMPORTANTE.map(([icono, titulo, dice]) => (
      <li key={titulo}>
        <Icono nombre={icono} tamano={26} />
        <div>
          <strong>{titulo}</strong>
          {dice}
        </div>
      </li>
    ))}
  </ul>
);

// ---------- 5. Dónde está cada cosa ----------
const PARTES: readonly { id: string; texto: string; icono: NombreIcono; para: string }[] = [
  { id: 'voy', texto: 'Cómo voy', icono: 'carrera', para: 'Si estás en mejor forma que hace un mes, y cómo va tu semana.' },
  { id: 'registros', texto: 'Registros', icono: 'libreta', para: 'Escribes el ejercicio y las medidas de tu cuerpo. También está el cronómetro.' },
  { id: 'anotar', texto: 'Anotar', icono: 'mas', para: 'El camino corto: lo tocas y escribes. En Sueño, anota la noche.' },
  { id: 'sueno', texto: 'Sueño', icono: 'luna', para: 'A qué hora te duermes y te despiertas, noche por noche.' },
  { id: 'info', texto: 'Info', icono: 'info', para: 'Artículos cortos sobre dormir, moverte y tu cuerpo.' },
];
function Donde() {
  const [cual, setCual] = useState(0);
  const p = PARTES[cual];
  return (
    <div className="ins-donde">
      <div className="ins-cuenta" aria-live="polite" key={p.id}>
        <Icono nombre={p.icono} tamano={34} />
        <strong>{p.texto}</strong>
        <p>{p.para}</p>
      </div>
      <div className="ins-barra" role="group" aria-label="Las partes de Salud">
        {PARTES.map((x, i) => (
          <button type="button" key={x.id} aria-pressed={i === cual} className={x.id === 'anotar' ? 'moneda' : ''} onClick={() => setCual(i)}>
            <i>
              <Icono nombre={x.icono} />
            </i>
            {x.texto}
          </button>
        ))}
      </div>
      <p className="ins-nota">Arriba a la derecha está Médico: tus citas, lo que tomas y tus datos para una emergencia.</p>
      <p className="ins-nota">Para ver esto otra vez: Ajustes, Mis módulos, Salud.</p>
    </div>
  );
}

function Boceto() {
  const [texto, setTexto] = useState(EJEMPLOS[0]);
  const [meta, setMeta] = useState(150);
  const [levanta, setLevanta] = useState(360);
  const [listo, setListo] = useState(false);
  const pasos: Paso[] = [
    { id: 'escribir', titulo: 'Escribe como hablas', dice: 'Así se anota el ejercicio. Toca un ejemplo.', que: <Escribir texto={texto} alCambiar={setTexto} /> },
    { id: 'meta', titulo: '¿Cuánto te quieres mover?', dice: 'Es la meta de tu semana. La cambias cuando quieras.', que: <Meta meta={meta} alCambiar={setMeta} /> },
    { id: 'noches', titulo: 'Cada noche es una luna', dice: 'Si duermes 7 horas, alcanza a cruzar el cielo.', que: <Noches levanta={levanta} alCambiar={setLevanta} /> },
    { id: 'importante', titulo: 'Antes de empezar', dice: 'Tres cosas que sí hay que leer.', que: <Importante />, importante: true, boton: 'Entendido' },
    { id: 'donde', titulo: 'Dónde está cada cosa', dice: 'Toca cada una.', que: <Donde />, boton: 'Entrar a Salud' },
  ];
  if (!listo) return <Instrucciones de="salud" clase="sa-letra" pasos={pasos} alTerminar={() => setListo(true)} />;
  return (
    <div className="app modulo-salud sa-letra ins">
      <main className="ins-cuerpo ins-fin">
        <p className="ins-nota">Fin del boceto</p>
        <h1>Aquí se abre Salud</h1>
        <p className="ins-dice">Ya no empieza en blanco. Queda puesto:</p>
        <ul className="ins-queda">
          <li>
            Tu meta de la semana <b>{meta} min</b>
          </li>
          <li>
            Te levantas <b>{alas(levanta)}</b>
          </li>
        </ul>
      </main>
      <footer className="ins-pie">
        <button type="button" className="boton boton-suave" onClick={() => setListo(false)}>
          Ver las instrucciones otra vez
        </button>
      </footer>
    </div>
  );
}

const raiz = document.documentElement;
const oscuro = window.matchMedia('(prefers-color-scheme: dark)');
const ponerTema = () => void (raiz.dataset.tema = ({ dark: 'oscuro', light: 'claro' } as Record<string, string>)[raiz.dataset.theme ?? ''] ?? (oscuro.matches ? 'oscuro' : 'claro'));
ponerTema();
oscuro.addEventListener('change', ponerTema);
new MutationObserver(ponerTema).observe(raiz, { attributeFilter: ['data-theme'] });
vigilarPantalla();
createRoot(document.getElementById('raiz')!).render(<Boceto />);
