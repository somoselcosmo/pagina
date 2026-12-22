import { useState, type ComponentType } from 'react';
import { ajustes } from '../base/ajustes';
import { useCajon } from '../base/cajon';
import { copiaAtrasada, ultimoCambio, useDatosDeAqui } from '../base/copia';
import { nombreDia } from '../base/fechas';
import { instalar, useInstalar } from '../base/instalar';
import { useHoy } from '../base/useHoy';
import TarjetaAlimentacion from '../modulos/alimentacion/TarjetaAlimentacion';
import { MODULOS, type IdModulo } from '../modulos/catalogo';
import TarjetaFinanzas from '../modulos/finanzas/TarjetaFinanzas';
import Icono from '../piezas/Icono';
import { useCopia } from '../piezas/useCopia';

/** Lo que se ve de cada módulo sin entrar. */
const TARJETAS: Record<IdModulo, ComponentType<{ hoy: string; alAbrir: () => void; alAnotar: () => void }>> = {
  finanzas: TarjetaFinanzas,
  alimentacion: TarjetaAlimentacion,
};

interface Props {
  alAbrir: (id: IdModulo) => void;
  alAnotar: (id: IdModulo) => void;
  alIrATienda: () => void;
}

export default function Inicio({ alAbrir, alAnotar, alIrATienda }: Props) {
  const a = useCajon(ajustes);
  const hoy = useHoy();
  const vacio = a.modulos.length === 0;
  return (
    <>
      <header className="cabeza">
        <h1>{nombreDia(hoy)}</h1>
      </header>
      <main className="contenido">
        <AvisoInstalar />
        <AvisoCopia hoy={hoy} />
        {a.modulos.map((id) => {
          const Tarjeta = TARJETAS[id];
          return <Tarjeta key={id} hoy={hoy} alAbrir={() => alAbrir(id)} alAnotar={() => alAnotar(id)} />;
        })}
        {vacio && (
          <section className="panel bienvenida">
            <span className="baldosas baldosas-por-poner" aria-hidden="true" />
            <h2>Aquí van tus módulos</h2>
            <p>Cada módulo hace una cosa: llevar la plata, las comidas. En la Tienda escoges solo los que vas a usar.</p>
            <button type="button" className="boton" onClick={alIrATienda}>
              Abrir la Tienda
            </button>
          </section>
        )}
        {!vacio && a.modulos.length < MODULOS.length && (
          <button type="button" className="hueco" onClick={alIrATienda}>
            <span className="hueco-baldosa" aria-hidden="true">
              <Icono nombre="mas" />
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
    <section className="panel nota-panel" aria-label="Instalar la app">
      <Icono nombre="instalar" />
      <div>
        <h2>Instálala antes de anotar</h2>
        {forma === 'boton' ? (
          <p>Queda con su ícono en el celular y abre sin internet.</p>
        ) : (
          <p>
            En Safari toca Compartir y luego «Agregar a inicio». Hazlo primero: en iPhone, lo que anotes aquí no pasa solo a la app instalada.
          </p>
        )}
        <div className="fila-botones">
          {forma === 'boton' && (
            <button type="button" className="boton boton-corto" onClick={instalar}>
              Instalar
            </button>
          )}
          <button type="button" className="boton boton-suave boton-corto" onClick={cerrar}>
            Ahora no
          </button>
        </div>
      </div>
    </section>
  );
}

function AvisoCopia({ hoy }: { hoy: string }) {
  const a = useCajon(ajustes);
  useDatosDeAqui(); // para que se vuelva a mirar cuando cambien
  const copiar = useCopia();
  const atraso = copiaAtrasada(a, ultimoCambio(), hoy);
  if (atraso === null) return null;
  return (
    <section className="panel nota-panel" aria-label="Copia de seguridad">
      <Icono nombre="descargar" />
      <div>
        <h2>{atraso === 'nunca' ? 'Todavía no tienes una copia' : `Hace ${atraso} días que no guardas una copia`}</h2>
        <p>Tus datos están solo en este celular. Con una copia no los pierdes si se daña.</p>
        <div className="fila-botones">
          <button type="button" className="boton boton-corto" onClick={() => copiar()}>
            Guardar una copia
          </button>
        </div>
      </div>
    </section>
  );
}
