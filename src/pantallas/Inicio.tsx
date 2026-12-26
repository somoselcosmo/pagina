import { useState } from 'react';
import { ajustes } from '../base/ajustes';
import { puedeCompartir } from '../base/archivos';
import { useCajon } from '../base/cajon';
import { copiaAtrasada, ultimoCambio, useDatosDeAqui } from '../base/copia';
import { nombreDia, sumarDias } from '../base/fechas';
import { instalar, useInstalar } from '../base/instalar';
import { useHoy } from '../base/useHoy';
import { MODULOS, type IdModulo } from '../modulos/catalogo';
import Personaje from '../modulos/dibujos/Personaje';
import type { PropsTarjeta } from '../modulos/ficha';
import { usePaquete } from '../modulos/paquetes';
import Campana from '../piezas/Campana';
import FaltaBajar from '../piezas/FaltaBajar';
import Icono from '../piezas/Icono';
import Recado from '../piezas/Recado';
import { useCopia } from '../piezas/useCopia';

/** Los dibujos de cuando todavía no hay nada. Son ocho y ahí se quedan, aunque después haya más módulos. */
const DE_MUESTRA = MODULOS.slice(0, 8);

/** Lo que se ve de cada módulo sin entrar. */
function Tarjeta({ id, ...props }: { id: IdModulo } & PropsTarjeta) {
  const p = usePaquete(id);
  return p ? <p.Tarjeta {...props} /> : <FaltaBajar id={id} />;
}

interface Props {
  alAbrir: (id: IdModulo, vista?: string) => void;
  alAnotar: (id: IdModulo) => void;
  alIrATienda: () => void;
  /** En un celular nuevo: recuperar lo que hay en una copia */
  alTraer: () => void;
}

export default function Inicio({ alAbrir, alAnotar, alIrATienda, alTraer }: Props) {
  const a = useCajon(ajustes);
  const hoy = useHoy();
  const vacio = a.modulos.length === 0;
  return (
    <>
      <header className="cabeza cabeza-inicio">
        <h1>{nombreDia(hoy)}</h1>
        <Campana estrena={vacio} />
      </header>
      <main className="contenido pila">
        <AvisoInstalar />
        <AvisoCopia hoy={hoy} />
        {a.modulos.map((id) => (
          <Tarjeta key={id} id={id} hoy={hoy} alAbrir={() => alAbrir(id)} alAbrirEn={(vista) => alAbrir(id, vista)} alAnotar={() => alAnotar(id)} />
        ))}
        {vacio && (
          <section className="tarjeta comienzo">
            <div className="comienzo-dibujos">
              {DE_MUESTRA.map((m) => (
                <Personaje key={m.id} de={m.id} />
              ))}
            </div>
            <h2>Aquí van tus módulos</h2>
            <p>Cada módulo hace una cosa: llevar la plata, las comidas, el mercado, los hábitos, el ánimo, la casa, los libros o lo que toca hoy. En la Tienda escoges solo los que vas a usar.</p>
            <button type="button" className="boton" onClick={alIrATienda}>
              Abrir la Tienda
            </button>
            <button type="button" className="enlace" onClick={alTraer}>
              Ya la usaba: traer mi copia
            </button>
          </section>
        )}
        {!vacio && a.modulos.length < MODULOS.length && (
          <button type="button" className="hueco" onClick={alIrATienda}>
            <span className="ficha">
              <Icono nombre="mas" tamano={22} grosor={2.4} />
            </span>
            Agregar otro módulo
          </button>
        )}
      </main>
    </>
  );
}

/** Antes de anotar conviene instalarla: en iPhone, la app instalada y Safari guardan los datos aparte. */
function AvisoInstalar() {
  const forma = useInstalar();
  const [cerrado, setCerrado] = useState(() => {
    try {
      return localStorage.getItem('sin-instalar') === '1';
    } catch {
      return false;
    }
  });
  if (cerrado || forma === 'instalada' || forma === 'no') return null;
  const cerrar = () => {
    setCerrado(true);
    try {
      localStorage.setItem('sin-instalar', '1');
    } catch {
      /* la próxima vez vuelve a salir */
    }
  };
  return (
    <Recado
      icono="instalar"
      titulo="Instálala antes de anotar"
      etiqueta="Instalar la app"
      botones={
        <>
          {forma === 'boton' && (
            <button type="button" className="boton boton-corto" onClick={instalar}>
              Instalar
            </button>
          )}
          <button type="button" className="boton boton-suave boton-corto" onClick={cerrar}>
            Ahora no
          </button>
        </>
      }
    >
      {forma === 'boton' ? (
        <p>Queda con su ícono en el celular y abre sin internet.</p>
      ) : (
        <p>En Safari toca Compartir y luego «Agregar a inicio». Hazlo primero: en iPhone, lo que anotes aquí no pasa solo a la app instalada.</p>
      )}
    </Recado>
  );
}

/** Con «Ahora no», el recordatorio de la copia vuelve a los tres días. */
const LUEGO = 'copia-luego';
const DIAS_LUEGO = 3;

/** Una copia que se queda en el mismo celular se pierde con él: por eso primero se ofrece mandarla. */
function AvisoCopia({ hoy }: { hoy: string }) {
  const [luego, setLuego] = useState(() => {
    try {
      return localStorage.getItem(LUEGO) ?? '';
    } catch {
      return '';
    }
  });
  const a = useCajon(ajustes);
  useDatosDeAqui(); // para que se vuelva a mirar cuando cambien
  const copiar = useCopia();
  const atraso = copiaAtrasada(a, ultimoCambio(), hoy);
  // Si la fecha del celular se devolvió, el recordatorio no se queda escondido.
  if (atraso === null || (hoy < luego && luego <= sumarDias(hoy, DIAS_LUEGO))) return null;
  const mandar = puedeCompartir();
  const dejar = () => {
    const vuelve = sumarDias(hoy, DIAS_LUEGO);
    setLuego(vuelve);
    try {
      localStorage.setItem(LUEGO, vuelve);
    } catch {
      /* la próxima vez vuelve a salir */
    }
  };
  return (
    <Recado
      icono={mandar ? 'compartir' : 'descargar'}
      titulo={atraso === 'nunca' ? 'Todavía no tienes una copia' : `Hace ${atraso} días que no guardas una copia`}
      etiqueta="Copia de seguridad"
      botones={
        <>
          <button type="button" className="boton boton-corto" onClick={() => copiar(mandar ? 'compartir' : 'descargar')}>
            {mandar ? 'Mandarla a Drive' : 'Guardar una copia'}
          </button>
          <button type="button" className="boton boton-suave boton-corto" onClick={dejar}>
            Ahora no
          </button>
        </>
      }
    >
      <p>
        Tus datos están solo en este celular. {mandar ? 'En tu Drive o en tu correo siguen ahí si se pierde o se daña.' : 'Con una copia no los pierdes si se daña.'}
      </p>
    </Recado>
  );
}
