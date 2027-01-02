import { useState } from 'react';
import { ajustes } from '../base/ajustes';
import { puedeCompartir } from '../base/archivos';
import { useCajon } from '../base/cajon';
import { copiaAtrasada, ultimoCambio, useDatosDeAqui } from '../base/copia';
import { nombreDia, sumarDias } from '../base/fechas';
import { instalar, useInstalar } from '../base/instalar';
import { useCapa } from '../base/useCapa';
import { useHoy } from '../base/useHoy';
import { pendiente } from '../base/version';
import { cuenta } from '../cuenta/guardado';
import { HAY_CUENTA } from '../cuenta/sesion';
import { permitidos } from '../base/permiso';
import { modulo, MODULOS, type IdModulo } from '../modulos/catalogo';
import type { Puerta } from '../modulos/ficha';
import AvisoCosecha from '../cosecha/AvisoCosecha';
import type { PorAbrir } from '../cosecha/cargar';
import EntradaPanal from '../panal/EntradaPanal';
import { usePaquetes } from '../modulos/paquetes';
import Campana from '../piezas/Campana';
import Recado from '../piezas/Recado';
import { useCopia } from '../piezas/useCopia';
import ComoFunciona from './ComoFunciona';
import HojaPuertas from './inicio/HojaPuertas';
import LoDeHoy from './inicio/LoDeHoy';
import Panal from './inicio/Panal';

interface Props {
  alAbrir: (id: IdModulo, vista?: string) => void;
  alAnotar: (id: IdModulo) => void;
  /** En un celular nuevo: recuperar lo que hay en una copia */
  alTraer: () => void;
  /** Ya tiene cuenta: trae su copia */
  alEntrar: () => void;
  alPanal: () => void;
  alCosecha: (que: PorAbrir) => void;
}

export default function Inicio({ alAbrir, alAnotar, alTraer, alEntrar, alPanal, alCosecha }: Props) {
  const a = useCajon(ajustes);
  const { modulos } = a;
  const hoy = useHoy();
  const vacio = modulos.length === 0;
  const paquetes = usePaquetes(modulos);
  const [entra, setEntra] = useState<{ a: IdModulo; puertas: Puerta[] } | null>(null);
  /** El que se está presentando. Si la app se abrió otra vez mientras se descargaba uno, ese. */
  const [conoce, setConoce] = useState<IdModulo | null>(pendiente);
  const entrar = (id: IdModulo) => {
    setConoce(null);
    const puertas = paquetes.get(id)?.puertas?.(modulo(id).cajon.valor()) ?? [];
    if (puertas.length) setEntra({ a: id, puertas });
    else alAbrir(id);
  };
  const [ordenando, setOrdenando] = useState(false);
  useCapa(ordenando, 'hoja', () => setOrdenando(false));
  return (
    <>
      <header className="cabeza cabeza-inicio">
        <h1>{nombreDia(hoy)}</h1>
        {ordenando ? (
          <button type="button" className="boton boton-corto" onClick={() => setOrdenando(false)}>
            Listo
          </button>
        ) : (
          <Campana estrena={vacio} />
        )}
      </header>
      <main className="contenido pila inicio">
        <AvisoInstalar />
        <AvisoCopia hoy={hoy} />
        {!vacio && !ordenando && <AvisoCosecha alAbrir={alCosecha} />}
        {vacio ? (
          <section className="empieza">
            <h2>¿Por dónde quieres empezar?</h2>
            <p>Toca un módulo para ver cómo funciona. Descargas solo los que vayas a usar.</p>
          </section>
        ) : (
          <LoDeHoy hoy={hoy} modulos={permitidos(a, modulos)} quieto={ordenando} alAbrir={alAbrir} alAnotar={alAnotar} />
        )}
        <Panal hoy={hoy} ordenando={ordenando} alOrdenar={() => setOrdenando(true)} alAbrir={entrar} alConocer={setConoce} />
        {ordenando ? (
          <p className="ordena-ayuda" role="status">
            Arrastra cada celda a donde la quieras. También puedes tocar una y después el sitio.
          </p>
        ) : (
          modulos.length > 1 && (
            <button type="button" className="enlace cambiar-orden" onClick={() => setOrdenando(true)}>
              Cambiar el orden
            </button>
          )
        )}
        {!vacio && !ordenando && <EntradaPanal alAbrir={alPanal} />}
        {vacio && (
          <button type="button" className="enlace cambiar-orden" onClick={alTraer}>
            Ya la usaba: traer mi copia
          </button>
        )}
        {vacio && HAY_CUENTA && (
          <button type="button" className="enlace cambiar-orden" onClick={alEntrar}>
            Ya tengo cuenta: entrar
          </button>
        )}
      </main>
      {conoce && <ComoFunciona de={conoce} alAbrir={() => entrar(conoce)} alCerrar={() => setConoce(null)} />}
      {entra && (
        <HojaPuertas
          de={entra.a}
          puertas={entra.puertas}
          alCerrar={() => setEntra(null)}
          alEntrar={(vista) => {
            setEntra(null);
            alAbrir(entra.a, vista);
          }}
        />
      )}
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
  // La de la cuenta también cuenta, si en ella va todo.
  const c = useCajon(cuenta);
  const enLaNube = c && (c.salud || !MODULOS.some((m) => m.sensible && !m.vacio(m.cajon.valor()))) ? c.cuando : '';
  const atraso = copiaAtrasada({ ...a, ultimaCopia: enLaNube > a.ultimaCopia ? enLaNube : a.ultimaCopia }, ultimoCambio(), hoy);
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
