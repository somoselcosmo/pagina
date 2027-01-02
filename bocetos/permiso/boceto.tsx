/* El boceto del permiso para lo que es de salud. No está conectado a la app y no guarda nada. */
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/listas.css';
import '../../src/estilos/colores.css';
import '../../src/estilos/movimiento.css';
import '../../src/estilos/instrucciones.css';
import '../../src/modulos/dibujos/personaje.css';
import '../../src/modulos/dibujos/aguacate.css';
import '../../src/modulos/dibujos/almanaquito.css';
import '../../src/modulos/dibujos/bolsa.css';
import '../../src/modulos/dibujos/casita.css';
import '../../src/modulos/dibujos/cometa.css';
import '../../src/modulos/dibujos/corredor.css';
import '../../src/modulos/dibujos/librito.css';
import '../../src/modulos/dibujos/marranito.css';
import '../../src/modulos/dibujos/matera.css';
import '../../src/modulos/alimentacion/porFuera.css';
import '../../src/modulos/almanaque/porFuera.css';
import '../../src/modulos/animo/porFuera.css';
import '../../src/modulos/estanteria/porFuera.css';
import '../../src/modulos/habitos/porFuera.css';
import '../../src/modulos/mercado/porFuera.css';
import '../../src/modulos/salud/porFuera.css';
import './boceto.css';
import type { IdModulo } from '../../src/modulos/catalogo';
import Personaje from '../../src/modulos/dibujos/Personaje';
import Hoja from '../../src/piezas/Hoja';
import Icono from '../../src/piezas/Icono';
import { LoImportante } from '../../src/piezas/Instrucciones';

const PIDEN: [IdModulo, string][] = [['salud', 'Salud'], ['alimentacion', 'Alimentación'], ['animo', 'Ánimo'], ['habitos', 'Hábitos']];
const LIBRES: [IdModulo, string][] = [['finanzas', 'Finanzas'], ['mercado', 'Mercado'], ['almanaque', 'Almanaque'], ['estanteria', 'Estantería']];
const Cuatro = ({ de }: { de: typeof PIDEN }) => (
  <ul className="pe-cuatro">
    {de.map(([id, nombre]) => (
      <li key={id} className={`modulo-${id}`}>
        <Personaje de={id} estado="puesto" />
        {nombre}
      </li>
    ))}
  </ul>
);
const QUE = [
  ['libreta', 'Qué se guarda', 'Lo que tú anotes: tu peso y tus medidas, lo que comes, cómo duermes, cómo te sientes, lo que tomas y lo que estás dejando. Son datos de salud.'],
  ['metas', 'Para qué', 'Para mostrarte cómo vas y calcular tus metas. Nada más.'],
  ['celular', 'Quién lo ve', 'Solo tú. Se queda en este celular y no se manda a ninguna parte, a menos que tú saques una copia.'],
  ['basura', 'Puedes arrepentirte', 'Nada es obligatorio. En Ajustes lo borras todo o quitas este permiso cuando quieras.'],
] as const;
const CASILLAS = ['Tengo 18 años o más.', 'Acepto que la app guarde en este celular los datos de salud que yo anote.'];

type Donde = 'permiso' | 'dado' | 'quitado';
function Boceto() {
  const [donde, setDonde] = useState<Donde>('permiso');
  const [si, setSi] = useState([false, false]);
  const [falta, setFalta] = useState(false);
  const [hoja, setHoja] = useState<'no' | 'quitar'>();
  const cerrar = () => setHoja(undefined);
  const volver = () => {
    cerrar();
    setSi([false, false]);
    setFalta(false);
    setDonde('permiso');
  };
  return (
    <div className="pe">
      <header className="ins-cabeza">
        <button type="button" className="boton-icono" aria-label="Volver" onClick={() => (donde === 'permiso' ? setHoja('no') : volver())}>
          <Icono nombre="atras" />
        </button>
        {donde !== 'permiso' && <b>Ajustes</b>}
      </header>
      {donde === 'permiso' ? (
        <>
          <main className="ins-cuerpo">
            <h1>Antes de empezar, tu permiso</h1>
            <p className="ins-dice">Vale para estos cuatro módulos, y se pide una sola vez.</p>
            <Cuatro de={PIDEN} />
            <LoImportante cosas={QUE} />
            <div className="pe-casillas">
              {CASILLAS.map((t, i) => (
                <label className="casilla" key={t}>
                  <input type="checkbox" checked={si[i]} aria-invalid={(falta && !si[i]) || undefined} onChange={(e) => setSi(si.with(i, e.target.checked))} />
                  <span>{t}</span>
                </label>
              ))}
              {falta && si.includes(false) && <p className="error" role="alert">Marca las dos para seguir, o toca «Ahora no».</p>}
            </div>
          </main>
          <footer className="ins-pie">
            <button type="button" className="boton" onClick={() => {
              if (!si.includes(false)) return setDonde('dado');
              setFalta(true);
              setTimeout(() => document.querySelector('.ins-cuerpo')!.scrollTo({ top: 9999, behavior: 'smooth' }), 30);
            }}>
              Dar permiso y seguir
            </button>
            <button type="button" className="enlace pe-no" onClick={() => setHoja('no')}>
              Ahora no
            </button>
          </footer>
        </>
      ) : (
        <main className="ins-cuerpo">
          <section className="tarjeta pe-ajuste">
            <h2>Tus datos de salud</h2>
            {donde === 'dado' ? (
              <>
                <p className="pe-estado"><Icono nombre="listo" tamano={20} grosor={2.8} /> Diste permiso el 2 de enero de 2027</p>
                <p className="suave">Vale para Salud, Alimentación, Ánimo y Hábitos.</p>
                <button type="button" className="boton boton-suave" onClick={() => setHoja('quitar')}>Quitar el permiso</button>
              </>
            ) : (
              <>
                <p className="suave">No has dado permiso. Salud, Alimentación, Ánimo y Hábitos están cerrados, y no guardan nada.</p>
                <button type="button" className="boton" onClick={volver}>Ver qué se pide</button>
              </>
            )}
          </section>
          <p className="ins-nota">Así se vería en Ajustes. Esto es un boceto: no guarda nada.</p>
        </main>
      )}
      {hoja === 'no' && (
        <Hoja titulo="No pasa nada" subtitulo="Sin permiso puedes usar estos cuatro. Los otros te lo preguntan cuando los abras." alCerrar={cerrar}
          pie={<div className="pie-fila"><button type="button" className="boton boton-suave" onClick={cerrar}>Leer otra vez</button><button type="button" className="boton" onClick={() => { cerrar(); setDonde('quitado'); }}>Ir a Inicio</button></div>}>
          <Cuatro de={LIBRES} />
        </Hoja>
      )}
      {hoja === 'quitar' && (
        <Hoja titulo="¿Quitar el permiso?" alCerrar={cerrar}
          pie={<><button type="button" className="boton boton-peligro" onClick={() => { cerrar(); setDonde('quitado'); }}>Quitarlo y borrar esos datos</button><button type="button" className="boton boton-suave" onClick={cerrar}>Dejarlo como está</button></>}>
          <p>Se borra de este celular lo que anotaste en Salud, Alimentación, Ánimo y Hábitos. Tus recetas y el menú se quedan, y lo de los otros módulos no se toca.</p>
          <p className="suave">Si lo quieres conservar, guarda primero una copia.</p>
        </Hoja>
      )}
    </div>
  );
}
if (new URLSearchParams(location.search).has('oscuro') || matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.tema = 'oscuro';
createRoot(document.getElementById('raiz')!).render(<Boceto />);
