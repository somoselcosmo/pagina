/*
 * Entrar con cuenta: Google, el permiso para la nube, la llave de respaldo, y en otro celular, traer la copia.
 * Nada sube hasta que la persona acepta y demuestra que guardó la llave.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { compartir, puedeCompartir } from '../base/archivos';
import { ajustes } from '../base/ajustes';
import { useCajon } from '../base/cajon';
import { datosDeAqui, traer } from '../base/copia';
import { momento } from '../base/fechas';
import { conPermisoDe, pedirPermiso } from '../base/permiso';
import { useCapa } from '../base/useCapa';
import { useHoy } from '../base/useHoy';
import { MODULOS } from '../modulos/catalogo';
import { NOMBRE } from '../nombre';
import { useAviso } from '../piezas/avisos';
import Casilla from '../piezas/Casilla';
import Confirmar from '../piezas/Confirmar';
import Icono from '../piezas/Icono';
import { LoImportante } from '../piezas/Instrucciones';
import Celda from './Celda';
import { CopiaMasNueva, enGrupos, limpiarLlave, llaveCompleta, NoAbre, nuevaLlave } from './cifrar';
import { cuenta } from './guardado';
import { bajar, borrarCopia, mirar, nuevaCuenta, subir } from './nube';
import { HayQueEntrar, irAGoogle, quienEs, SinConexion, type Regreso } from './sesion';

/** La G de Google, con sus colores: su guía no deja cambiarla. */
const DeGoogle = () => <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.5 24 9.5z" /><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z" /><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z" /><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z" /></svg>;

type Paso = 'entrar' | 'espera' | 'permiso' | 'llave' | 'probar' | 'encontro' | 'abrir' | 'lista';
const NUEVA: readonly Paso[] = ['entrar', 'permiso', 'llave', 'probar'];
const VUELVE: readonly Paso[] = ['entrar', 'encontro', 'abrir'];
/** Las últimas de la llave que se piden, para saber que sí se guardó. */
const PRUEBA = 4;

interface Props {
  /** Ya tenía cuenta, y quiere traer su copia */
  vuelve: boolean;
  /** Se acaba de volver de Google */
  regreso?: Regreso;
  alSalir: () => void;
}

const QUE = [
  ['descargar', 'Qué se sube', 'Una copia de lo que anotas, para que no se pierda si cambias de celular.'],
  ['llave', 'Nadie más la puede leer', 'Se cierra con llave en tu celular antes de subir. Ni quien hizo la app la puede abrir.'],
  ['inicio', 'Dónde queda', 'En un servidor en Estados Unidos, del servicio Supabase, junto con tu correo.'],
  ['basura', 'Cómo se borra', 'Desde Ajustes, la copia o la cuenta entera, cuando quieras.'],
] as const;

export default function Cuenta({ vuelve: queria, regreso, alSalir }: Props) {
  const hoy = useHoy();
  const avisar = useAviso();
  const a = useCajon(ajustes);
  const [vuelve, setVuelve] = useState(regreso?.vuelve ?? queria);
  const [paso, setPaso] = useState<Paso>(regreso ? 'espera' : 'entrar');
  const [error, setError] = useState('');
  const [quien, setQuien] = useState({ quien: '', correo: '' });
  const [hay, setHay] = useState<{ cuando: string } | null>(null);
  const [si, setSi] = useState({ nube: false, salud: false });
  const [llave] = useState(nuevaLlave);
  const [escrita, setEscrita] = useState('');
  const [copiada, setCopiada] = useState(false);
  const [perdi, setPerdi] = useState(false);
  /** Lo que está haciendo el botón, mientras no se puede tocar otra vez. */
  const [haciendo, setHaciendo] = useState('');
  const cuerpo = useRef<HTMLElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const deUna = useRef(false);

  const ir = (b: Paso) => {
    setError('');
    setEscrita('');
    setPaso(b);
    requestAnimationFrame(() => {
      cuerpo.current?.scrollTo({ top: 0, behavior: 'instant' });
      titulo.current?.focus({ preventScroll: true });
    });
  };
  const orden = vuelve ? VUELVE : NUEVA;
  const n = orden.indexOf(paso);
  const atras = () => {
    if (n <= 1 || haciendo) return alSalir();
    ir(orden[n - 1]);
    return true;
  };
  useCapa(n > 1, 'pantalla', atras);

  const falla = (e: unknown) => {
    if (e instanceof HayQueEntrar) {
      setPaso('entrar');
      return setError('No se pudo entrar. Vuelve a intentarlo.');
    }
    if (!(e instanceof SinConexion)) console.error('La cuenta:', e);
    setError(e instanceof SinConexion ? 'No hay conexión. Inténtalo otra vez en un momento.' : 'Algo no salió bien. Inténtalo otra vez.');
  };
  /** Hace algo que se demora, con el botón ocupado. */
  const hacer = async (dice: string, que: () => Promise<void>) => {
    if (haciendo) return;
    setHaciendo(dice);
    setError('');
    try {
      await que();
    } catch (e) {
      falla(e);
    }
    setHaciendo('');
  };

  /** Ya se sabe quién es: si tiene copia, se ofrece; si no, se empieza una. */
  const seguir = async () => {
    const [yo, copia] = [await quienEs(), await mirar()];
    setQuien(yo);
    // Era la misma de este celular: solo se había vencido la sesión.
    const mia = cuenta.valor();
    if (mia?.quien === yo.quien && (!copia || copia.aparato === mia.aparato)) {
      await subir(!copia);
      setVuelve(false);
      return ir('lista');
    }
    setHay(copia);
    setVuelve(!!copia);
    if (!copia && vuelve) avisar({ texto: 'Esa cuenta todavía no tiene ninguna copia' });
    ir(copia ? 'encontro' : 'permiso');
  };
  useEffect(() => {
    if (!regreso || deUna.current) return;
    deUna.current = true; // el código de Google sirve una sola vez
    regreso.entrar().then(seguir).catch((e) => {
      setPaso('entrar');
      falla(e);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const empezar = () =>
    hacer('Guardando…', async () => {
      await nuevaCuenta({ ...quien, llave, salud: si.salud });
      // Si no alcanza a subir, no importa: queda prendida y sube sola apenas pueda.
      await subir(true);
      ir('lista');
    });
  const abrir = () => {
    if (!llaveCompleta(escrita)) return setError('Faltan letras: son 16.');
    void hacer('Abriendo…', async () => {
      try {
        const leido = await bajar(limpiarLlave(escrita), quien.quien);
        let salud = true;
        let trae = leido;
        if (leido && MODULOS.some((m) => m.sensible && leido[m.id]) && !(await pedirPermiso())) {
          salud = false;
          trae = { ...leido, modulos: leido.modulos.filter((id) => !MODULOS.find((m) => m.id === id)!.sensible), ...Object.fromEntries(MODULOS.filter((m) => m.sensible).map((m) => [m.id, null])) } as typeof leido;
        }
        salud &&= !!leido && MODULOS.some((m) => m.sensible && leido[m.id]);
        const aqui = datosDeAqui();
        if (trae) await traer(trae, MODULOS.every((m) => m.vacio(aqui[m.id])) ? 'reemplazar' : 'juntar');
        await nuevaCuenta({ ...quien, llave: limpiarLlave(escrita), salud });
        await subir(true);
        ir('lista');
      } catch (e) {
        if (e instanceof NoAbre) setError('Esa llave no abre la copia. Revísala letra por letra.');
        else if (e instanceof CopiaMasNueva) setError('La copia es de una versión más nueva de la app. Actualízala y vuelve a intentarlo.');
        else throw e;
      }
    });
  };
  const copiar = async () => {
    await navigator.clipboard.writeText(enGrupos(llave).join(' ')).then(() => setCopiada(true), () => avisar({ texto: 'No se pudo copiar. Escríbela en un papel', error: true }));
  };
  const vacio = MODULOS.every((m) => m.vacio(m.cajon.valor()));

  const PASOS: Record<Paso, { titulo: string; dice: ReactNode; que?: ReactNode; boton?: string; listo?: () => void; otro?: [string, () => void] }> = {
    entrar: {
      titulo: queria ? 'Trae lo que tenías' : 'Entra a tu cuenta',
      dice: queria ? 'Entra con el mismo Google de la otra vez.' : 'Sin contraseñas que recordar. Después escoges qué se guarda.',
      que: (
        <>
          <button type="button" className="cu-google" disabled={!!haciendo} onClick={() => void hacer('Abriendo Google…', () => irAGoogle(queria))}>
            <DeGoogle /> {haciendo || 'Continuar con Google'}
          </button>
          <p className="ins-nota">Se abre la página de Google, y ahí sale el nombre de Supabase, el servicio con que guardamos las cuentas. Es el nuestro. Google no ve lo que anotas.</p>
        </>
      ),
    },
    espera: { titulo: 'Entrando…', dice: 'Un momento.' },
    permiso: {
      titulo: 'Lo que va a salir de tu celular',
      dice: 'Este permiso es aparte, y lo quitas cuando quieras.',
      que: (
        <>
          <LoImportante cosas={QUE} />
          <div className="permiso-casillas">
            <Casilla
              marcada={si.nube}
              error={error}
              alCambiar={(nube) => {
                setSi({ ...si, nube });
                setError('');
              }}
            >
              Acepto guardar mi copia en la nube.
            </Casilla>
            {conPermisoDe(a) && (
              <Casilla marcada={si.salud} alCambiar={(salud) => setSi({ ...si, salud })}>
                También mis datos de salud. <span className="suave">Es opcional: sin esto, Salud, Alimentación, Ánimo y Hábitos se quedan solo aquí.</span>
              </Casilla>
            )}
          </div>
        </>
      ),
      boton: 'Seguir',
      listo: () => {
        if (si.nube) return ir('llave');
        setError('Sin esto no hay copia que guardar.');
        requestAnimationFrame(() => cuerpo.current?.scrollTo({ top: cuerpo.current.scrollHeight, behavior: 'smooth' }));
      },
    },
    llave: {
      titulo: 'Tu llave de respaldo',
      dice: (
        <>
          Abre tu copia en otro celular. <b>Si la pierdes junto con el celular, nadie puede recuperar tus datos,</b> ni nosotros.
        </>
      ),
      que: (
        <>
          <Llave llave={llave} />
          <div className="cu-dos">
            <button type="button" className="boton boton-suave" onClick={() => void copiar()}>
              <Icono nombre={copiada ? 'listo' : 'copiar'} tamano={20} /> {copiada ? 'Copiada' : 'Copiar'}
            </button>
            {puedeCompartir() && (
              <button type="button" className="boton boton-suave" onClick={() => void compartir('llave-de-respaldo.txt', `Llave de respaldo de ${NOMBRE}:\n${enGrupos(llave).join(' ')}`).catch(() => {})}>
                <Icono nombre="compartir" tamano={20} /> Compartir
              </button>
            )}
          </div>
          <p className="ins-nota">Guárdala fuera de este celular: en un papel, o con alguien de confianza. No en el mismo correo con que entras: quien lo abra tendría las dos cosas.</p>
        </>
      ),
      boton: 'Ya la guardé',
      listo: () => ir('probar'),
    },
    probar: {
      titulo: 'Una prueba rápida',
      dice: 'Escribe las últimas cuatro de tu llave, para estar seguros de que la tienes.',
      que: (
        <EnCeldas
          valor={escrita}
          mal={error}
          alCambiar={(x) => {
            setEscrita(x);
            setError('');
          }}
        />
      ),
      boton: 'Prender la copia',
      listo: () => (escrita === llave.slice(-PRUEBA) ? void empezar() : setError('No son esas. Mírala otra vez.')),
      otro: ['Ver la llave', () => ir('llave')],
    },
    encontro: {
      titulo: 'Encontramos tu copia',
      dice: hay ? `Se guardó: ${momento(hay.cuando, hoy)}` : '',
      que: (
        <div className="tarjeta cu-ojo">
          <Icono nombre="celular" tamano={30} />
          <p>
            <strong>Tu cuenta se usa en un celular a la vez</strong>
            Si sigues en este, el otro se queda con lo que tiene y deja de guardar en la nube.{!vacio && ' Lo que ya anotaste aquí se junta con la copia.'}
          </p>
        </div>
      ),
      boton: 'Seguir en este',
      listo: () => ir('abrir'),
      otro: ['Mejor no', alSalir],
    },
    abrir: {
      titulo: 'Ábrela con tu llave',
      dice: 'La de respaldo, que guardaste cuando prendiste la copia.',
      que: (
        <div className="campo">
          <label htmlFor="cu-llave">Llave de respaldo</label>
          <input
            id="cu-llave"
            className="cu-escribe"
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="XXXX XXXX XXXX XXXX"
            value={enGrupos(escrita).join(' ')}
            aria-invalid={!!error || undefined}
            onChange={(e) => {
              setEscrita(limpiarLlave(e.target.value));
              setError('');
            }}
          />
        </div>
      ),
      boton: 'Traer mis datos',
      listo: abrir,
      otro: ['La perdí', () => setPerdi(true)],
    },
    lista: {
      titulo: vuelve ? 'Todo volvió a su sitio' : 'Tu copia ya se guarda sola',
      dice: vuelve ? 'De aquí en adelante, la copia se guarda desde este celular.' : 'Cada vez que anotes algo y haya internet. En Ajustes ves si está al día.',
      boton: 'Listo',
      listo: alSalir,
    },
  };
  const x = PASOS[paso];
  return (
    <>
      <header className="ins-cabeza">
        {paso !== 'lista' && (
          <button type="button" className="boton-icono" onClick={atras} aria-label={n > 1 ? 'Paso anterior' : 'Volver'}>
            <Icono nombre="atras" />
          </button>
        )}
        {n >= 0 && (
          <div className="ins-pasos" role="progressbar" aria-label="Pasos" aria-valuemin={1} aria-valuemax={orden.length} aria-valuenow={n + 1}>
            {orden.map((o, i) => (
              <i key={o} className={i <= n ? 'ya' : ''} />
            ))}
          </div>
        )}
      </header>
      <main className={`ins-cuerpo cu-paso${paso === 'lista' ? ' cu-fin' : ''}`} key={paso} ref={cuerpo}>
        {paso === 'lista' && (
          <div className="cu-dibujo" aria-hidden="true">
            <Celda llena>
              <Icono nombre="listo" tamano={26} grosor={3} />
            </Celda>
          </div>
        )}
        <h1 ref={titulo} tabIndex={-1}>
          {x.titulo}
        </h1>
        <p className="ins-dice" role={paso === 'espera' ? 'status' : undefined}>
          {x.dice}
        </p>
        {x.que}
        {error && paso !== 'permiso' && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </main>
      <footer className="ins-pie">
        {x.boton && (
          <button type="button" className="boton" disabled={!!haciendo} onClick={x.listo}>
            {haciendo || x.boton}
          </button>
        )}
        {x.otro && !haciendo && (
          <button type="button" className="enlace cu-otro" onClick={x.otro[1]}>
            {x.otro[0]}
          </button>
        )}
      </footer>
      {perdi && (
        <Confirmar
          titulo="Si perdiste la llave"
          accion="Borrar esa copia y empezar otra"
          peligro
          alCerrar={() => setPerdi(false)}
          alAceptar={async () => {
            setPerdi(false);
            await hacer('Borrando…', async () => {
              await borrarCopia(quien.quien, true);
              setVuelve(false);
              ir('permiso');
            });
          }}
        >
          <p>
            <b>Si tienes el otro celular,</b> mírala ahí: está en Ajustes, Tu cuenta.
          </p>
          <p>
            <b>Si no,</b> esa copia no se puede abrir, y nosotros tampoco podemos. Puedes borrarla y empezar otra con lo que haya en este celular.
          </p>
        </Confirmar>
      )}
    </>
  );
}

/** La llave, de a cuatro. */
export const Llave = ({ llave }: { llave: string }) => (
  <div className="cu-llave" role="img" aria-label={`Tu llave: ${enGrupos(llave).map((g) => [...g].join(' ')).join(', ')}`}>
    {enGrupos(llave).map((g, i) => (
      <span key={i} style={{ animationDelay: `${i * 90}ms` }}>
        {g}
      </span>
    ))}
  </div>
);

/** Lo que se escribe va cayendo en celdas. Por debajo es un campo normal. */
function EnCeldas({ valor, mal, alCambiar }: { valor: string; mal: string; alCambiar: (v: string) => void }) {
  return (
    <label className="cu-campo" data-mal={!!mal || undefined}>
      <input
        aria-label="Las últimas cuatro de tu llave"
        value={valor}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        aria-invalid={!!mal || undefined}
        onChange={(e) => alCambiar(limpiarLlave(e.target.value).slice(0, PRUEBA))}
      />
      {Array.from({ length: PRUEBA }, (_, i) => (
        <Celda key={i} llena={!!valor[i]} sigue={i === valor.length}>
          {valor[i]}
        </Celda>
      ))}
    </label>
  );
}
