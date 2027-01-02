/* El boceto de entrar con cuenta. No está conectado a la app, no manda nada y no guarda nada. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/estilos/base.css';
import '../../src/estilos/piezas.css';
import '../../src/estilos/listas.css';
import '../../src/estilos/campos.css';
import '../../src/estilos/pantallas.css';
import '../../src/estilos/colores.css';
import '../../src/estilos/movimiento.css';
import '../../src/estilos/instrucciones.css';
import '../../src/estilos/permiso.css';
import './boceto.css';
import { vigilarPantalla } from '../../src/base/pantalla';
import Casilla from '../../src/piezas/Casilla';
import Hoja from '../../src/piezas/Hoja';
import Icono, { type NombreIcono } from '../../src/piezas/Icono';
import { LoImportante } from '../../src/piezas/Instrucciones';

const RESPALDO = ['K7MQ', '2XPD', '9RTA', 'W4HC'];
type Paso = 'ajustes' | 'correo' | 'codigo' | 'permiso' | 'respaldo' | 'probar' | 'dentro' | 'encontro' | 'abrir' | 'traida';
const NUEVA: Paso[] = ['correo', 'codigo', 'permiso', 'respaldo', 'probar'];
const VUELVE: Paso[] = ['correo', 'codigo', 'encontro', 'abrir'];

/** La G de Google, con sus colores: su guía no deja cambiarla. */
const G = () => <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z" /><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z" /><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z" /><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z" /></svg>;
/** Una celda del panal. */
const Celda = ({ children, clase = '' }: { children?: ReactNode; clase?: string }) => (
  <span className={`cu-celda ${clase}`}>
    <svg viewBox="0 0 52 58" aria-hidden="true"><path d="M26 2.500 47 14a5 5 0 0 1 2.500 4.300v21.400A5 5 0 0 1 47 44L26 55.500 5 44a5 5 0 0 1-2.500-4.300V18.300A5 5 0 0 1 5 14z" /></svg>
    <b>{children}</b>
  </span>
);

/** Lo que se escribe va cayendo en celdas. Por debajo es un campo normal: el celular puede poner el código solo. */
function EnCeldas({ valor, largo, alCambiar, mal, etiqueta, numeros }: { valor: string; largo: number; alCambiar: (v: string) => void; mal?: boolean; etiqueta: string; numeros?: true }) {
  return (
    <label className={`cu-campo${mal ? ' mal' : ''}`}>
      <input aria-label={etiqueta} value={valor} maxLength={largo} inputMode={numeros ? 'numeric' : 'text'} autoComplete={numeros ? 'one-time-code' : 'off'} autoCapitalize="characters" spellCheck={false}
        onChange={(e) => alCambiar(e.target.value.replace(numeros ? /\D/g : /[^a-z0-9]/gi, '').toUpperCase().slice(0, largo))} />
      {Array.from({ length: largo }, (_, i) => <Celda key={i} clase={valor[i] ? 'llena' : i === valor.length ? 'sigue' : ''}>{valor[i]}</Celda>)}
    </label>
  );
}

function Boceto() {
  const [paso, setPaso] = useState<Paso>('ajustes');
  const [vuelve, setVuelve] = useState(false);
  const [correo, setCorreo] = useState('');
  const [codigo, setCodigo] = useState('');
  const [google, setGoogle] = useState(false);
  const [si, setSi] = useState({ nube: false, salud: false });
  const [prueba, setPrueba] = useState('');
  const [entero, setEntero] = useState('');
  const [error, setError] = useState('');
  const [hoja, setHoja] = useState<'google' | 'salir' | 'borrar' | 'otro' | 'perdi'>();
  const [copiado, setCopiado] = useState(false);
  const cuerpo = useRef<HTMLElement>(null);
  const ir = (a: Paso) => { setError(''); setPaso(a); };
  useEffect(() => { cuerpo.current?.scrollTo(0, 0); }, [paso]);
  const empezar = (v: boolean) => { setVuelve(v); setGoogle(false); setCodigo(''); setPrueba(''); setEntero(''); setSi({ nube: false, salud: false }); ir('correo'); };
  const orden = vuelve ? VUELVE : NUEVA;
  const n = orden.indexOf(paso);
  const cerrar = () => setHoja(undefined);
  // Las seis cifras completas entran solas.
  useEffect(() => {
    if (codigo.length < 6) return;
    const t = setTimeout(() => ir(vuelve ? 'encontro' : 'permiso'), 450);
    return () => clearTimeout(t);
  }, [codigo, vuelve]);

  const P: Record<Exclude<Paso, 'ajustes' | 'dentro' | 'traida'>, { titulo: string; dice: ReactNode; que: ReactNode; boton?: string; listo?: () => void; otro?: [string, () => void] }> = {
    correo: {
      titulo: vuelve ? 'Trae lo que tenías' : 'Entra a tu cuenta', dice: vuelve ? 'Entra igual que la primera vez: con Google o con tu correo.' : 'Sin contraseñas que recordar.',
      que: <>
        <button type="button" className="cu-google" onClick={() => setHoja('google')}><G /> Continuar con Google</button>
        <p className="cu-o"><span>o con un código a tu correo</span></p>
        <div className="campo"><label htmlFor="co">Tu correo</label><input id="co" type="email" inputMode="email" autoComplete="email" placeholder="nombre@correo.com" value={correo} onChange={(e) => { setCorreo(e.target.value); setError(''); }} />{error && <p className="error" role="alert">{error}</p>}</div>
      </>,
      boton: 'Mandarme el código', listo: () => (/^\S+@\S+\.\S+$/.test(correo) ? ir('codigo') : setError('Revisa el correo: le falta algo.')),
    },
    codigo: {
      titulo: 'Escribe el código', dice: <>Llegó a <b>{correo || 'nombre@correo.com'}</b>. Sirve por una hora.</>,
      que: <><p className="cu-aviso"><Icono nombre="info" tamano={22} /><span>El correo llega <b>a nombre de Supabase</b>, el servicio con que guardamos las cuentas. Es el nuestro: no es un engaño.</span></p><EnCeldas etiqueta="Código de seis cifras" largo={6} numeros valor={codigo} alCambiar={setCodigo} /><p className="ins-nota ins-centro">Si no lo ves, mira en los no deseados. En este boceto sirve cualquiera.</p></>,
      otro: ['Mandarlo otra vez', () => {}],
    },
    permiso: {
      titulo: 'Lo que va a salir de tu celular', dice: 'Este permiso es aparte, y lo quitas cuando quieras.',
      que: <>
        <LoImportante cosas={[
          ['descargar', 'Qué se sube', 'Una copia de lo que anotas, para que no se pierda si cambias de celular.'],
          ['etiqueta', 'Nadie más la puede leer', 'Se cierra con llave en tu celular antes de subir. Ni quien hizo la app la puede abrir.'],
          ['inicio', 'Dónde queda', 'En un servidor en Estados Unidos.'],
          ['basura', 'Cómo se borra', 'Desde Ajustes, la copia o la cuenta entera.'],
        ]} />
        <div className="permiso-casillas">
          <Casilla marcada={si.nube} alCambiar={(nube) => { setSi({ ...si, nube }); setError(''); }} error={error}>Acepto guardar mi copia en la nube.</Casilla>
          <Casilla marcada={si.salud} alCambiar={(salud) => setSi({ ...si, salud })}>También mis datos de salud. <span className="suave">Es opcional: sin esto, Salud, Alimentación, Ánimo y Hábitos se quedan solo aquí.</span></Casilla>
        </div>
      </>,
      boton: 'Seguir', listo: () => { if (si.nube) return ir('respaldo'); setError('Sin esto no hay copia que guardar.'); requestAnimationFrame(() => cuerpo.current?.scrollTo({ top: 9999, behavior: 'smooth' })); },
    },
    respaldo: {
      titulo: 'Tu llave de respaldo', dice: <>Abre tu copia en otro celular. <b>Si la pierdes junto con el celular, nadie puede recuperar tus datos,</b> ni nosotros.</>,
      que: <>
        <div className="cu-llave" aria-label={RESPALDO.join(' ')}>{RESPALDO.map((x, i) => <span key={x} style={{ animationDelay: `${i * 90}ms` }}>{x}</span>)}</div>
        <div className="cu-dos">
          <button type="button" className="boton boton-suave" onClick={() => setCopiado(true)}><Icono nombre={copiado ? 'listo' : 'copiar'} tamano={20} /> {copiado ? 'Copiada' : 'Copiar'}</button>
          <button type="button" className="boton boton-suave"><Icono nombre="compartir" tamano={20} /> Compartir</button>
        </div>
        <p className="ins-nota">Guárdala fuera de este celular: en un papel, o con alguien de confianza. No en el mismo correo o Google con que entras: quien lo abra tendría las dos cosas. En Ajustes la puedes ver otra vez mientras tengas este celular.</p>
      </>,
      boton: 'Ya la guardé', listo: () => ir('probar'),
    },
    probar: {
      titulo: 'Una prueba rápida', dice: 'Escribe las últimas cuatro, para estar seguros de que la tienes.',
      que: <><EnCeldas etiqueta="Las últimas cuatro de tu llave" largo={4} valor={prueba} mal={!!error} alCambiar={(v) => { setPrueba(v); setError(''); }} />{error && <p className="error ins-centro" role="alert">{error}</p>}<p className="ins-nota ins-centro">En este boceto: {RESPALDO[3]}</p></>,
      boton: 'Listo', listo: () => (prueba === RESPALDO[3] ? ir('dentro') : setError('No son esas. Mírala otra vez.')), otro: ['Ver la llave', () => ir('respaldo')],
    },
    encontro: {
      titulo: 'Encontramos tu copia', dice: 'Es del 2 de enero, a las 3:20 p. m.',
      que: <div className="cu-tarjeta tarjeta"><Icono nombre="celular" tamano={30} /><div><strong>Está abierta en otro celular</strong><p className="suave">Tu cuenta se usa en uno a la vez. Si sigues, el otro se queda con lo que tiene, y deja de guardar en la nube.</p></div></div>,
      boton: 'Seguir en este', listo: () => ir('abrir'), otro: ['Mejor no', () => ir('ajustes')],
    },
    abrir: {
      titulo: 'Ábrela con tu llave', dice: 'La que guardaste cuando prendiste la copia.',
      que: <><div className="campo"><label htmlFor="ll">Llave de respaldo</label><input id="ll" className="cu-escribe" autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="XXXX XXXX XXXX XXXX" value={entero} onChange={(e) => { setEntero((e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16).match(/.{1,4}/g) ?? []).join(' ')); setError(''); }} />{error && <p className="error" role="alert">{error}</p>}</div><p className="ins-nota">En este boceto: {RESPALDO.join(' ')}</p></>,
      boton: 'Traer mis datos', listo: () => (entero === RESPALDO.join(' ') ? ir('traida') : setError('Esa llave no abre la copia. Revisa letra por letra.')), otro: ['La perdí', () => setHoja('perdi')],
    },
  };

  const enAjustes = paso === 'ajustes' || paso === 'dentro';
  const x = enAjustes || paso === 'traida' ? null : P[paso];
  const Fila = ({ icono, texto, nota, peligro, alTocar }: { icono: NombreIcono; texto: string; nota?: string; peligro?: true; alTocar?: () => void }) => (
    <li><button type="button" className="fila" onClick={alTocar}><Icono nombre={icono} tamano={22} /><span className="fila-texto"><span className={`fila-titulo${peligro ? ' texto-peligro' : ''}`}>{texto}</span>{nota && <span className="fila-nota">{nota}</span>}</span><Icono nombre="adelante" tamano={18} /></button></li>
  );
  return (
    <div className="cu">
      {enAjustes && (
        <>
          <header className="cabeza"><h1>Ajustes</h1></header>
          <main className="contenido" ref={cuerpo}>
            {paso === 'ajustes' ? (
              <section className="seccion"><div className="seccion-cabeza"><h2>Tu cuenta</h2></div><div className="tarjeta cu-sin">
                <div className="cu-dibujo" aria-hidden="true"><Celda clase="llena"><Icono nombre="celular" tamano={24} /></Celda><i /><Celda clase="llena"><Icono nombre="listo" tamano={24} grosor={2.8} /></Celda></div>
                <p>Guarda tu copia sola, cerrada con llave. Si pierdes el celular, no pierdes lo tuyo.</p>
                <button type="button" className="boton" onClick={() => empezar(false)}>Guardar en mi cuenta</button>
                <button type="button" className="boton boton-suave" onClick={() => empezar(true)}>Ya tengo una</button>
                <p className="ayuda">Es opcional. Sin cuenta, la app sirve igual.</p>
              </div></section>
            ) : (
              <section className="seccion"><div className="seccion-cabeza"><h2>Tu cuenta</h2></div><div className="tarjeta">
                <p className="permiso-dado"><Icono nombre="listo" tamano={20} grosor={2.8} /> Tu copia está al día</p>
                <p className="suave">{google && 'Con Google: '}{correo || 'nombre@correo.com'}<br />Se guardó hace un momento. {si.salud ? 'Va todo.' : 'Lo de salud se queda solo en este celular.'}</p>
                <ul className="filas cu-filas">
                  <Fila icono="etiqueta" texto="Ver mi llave de respaldo" alTocar={() => ir('respaldo')} />
                  <Fila icono="listo" texto="Qué se sube" nota={si.salud ? 'Todo, también lo de salud' : 'Todo, menos lo de salud'} alTocar={() => ir('permiso')} />
                  <Fila icono="celular" texto="Salir de la cuenta" nota="Lo de este celular se queda" alTocar={() => setHoja('salir')} />
                  <Fila icono="basura" texto="Borrar mi copia o mi cuenta" peligro alTocar={() => setHoja('borrar')} />
                </ul>
              </div></section>
            )}
            <p className="ins-nota">Esto es un boceto: no manda nada ni guarda nada.</p>
          </main>
        </>
      )}
      {x && (
        <>
          <header className="ins-cabeza">
            <button type="button" className="boton-icono" aria-label="Volver" onClick={() => { setCodigo(''); ir(n > 0 ? (google && n === 2 ? 'correo' : orden[n - 1]) : 'ajustes'); }}><Icono nombre="atras" /></button>
            <div className="ins-pasos" role="progressbar" aria-label="Pasos" aria-valuemin={1} aria-valuemax={orden.length} aria-valuenow={n + 1}>{orden.map((o, i) => <i key={o} className={i <= n ? 'ya' : ''} />)}</div>
          </header>
          <main className="ins-cuerpo permiso-molde" key={paso} ref={cuerpo}><h1>{x.titulo}</h1><p className="ins-dice">{x.dice}</p>{x.que}</main>
          <footer className="ins-pie">
            {x.boton && <button type="button" className="boton" onClick={x.listo}>{x.boton}</button>}
            {x.otro && <button type="button" className="enlace cu-otro" onClick={x.otro[1]}>{x.otro[0]}</button>}
          </footer>
        </>
      )}
      {paso === 'traida' && (
        <>
          <main className="ins-cuerpo cu-fin">
            <div className="cu-dibujo" aria-hidden="true"><Celda clase="llena"><Icono nombre="listo" tamano={26} grosor={3} /></Celda></div>
            <h1>Todo volvió a su sitio</h1><p className="ins-dice">Tus módulos, tus datos y tu panal. De aquí en adelante, la copia se guarda desde este celular.</p>
          </main>
          <footer className="ins-pie"><button type="button" className="boton" onClick={() => ir('dentro')}>Ir a Ajustes</button></footer>
        </>
      )}
      {hoja === 'google' && <Hoja titulo="Aquí se abre Google" alCerrar={cerrar} pie={<button type="button" className="boton" onClick={() => { cerrar(); setGoogle(true); setCorreo('lucia@gmail.com'); ir(vuelve ? 'encontro' : 'permiso'); }}>Hacer como si ya entré</button>}><p>En la app de verdad se abre la página de Google, escoges tu cuenta y vuelves aquí.</p><p className="suave">Google le pasa a la app tu correo, tu nombre y tu foto. La app solo usa el correo. No ve lo que anotas, y la copia igual va cerrada con tu llave.</p></Hoja>}
      {hoja === 'salir' && <Hoja titulo="¿Salir de la cuenta?" alCerrar={cerrar} pie={<><button type="button" className="boton" onClick={() => { cerrar(); ir('ajustes'); }}>Salir</button><button type="button" className="boton boton-suave" onClick={cerrar}>Quedarme</button></>}><p>Lo de este celular se queda, y tu copia también. Solo deja de guardarse sola.</p></Hoja>}
      {hoja === 'borrar' && <Hoja titulo="Borrar de la nube" alCerrar={cerrar} pie={<><button type="button" className="boton boton-suave" onClick={() => { cerrar(); ir('ajustes'); }}>Borrar solo la copia</button><button type="button" className="boton boton-peligro" onClick={() => { cerrar(); ir('ajustes'); }}>Borrar mi cuenta</button></>}><p><b>La copia:</b> se borra lo que está guardado en la nube y deja de subirse.</p><p><b>La cuenta:</b> se borran la copia y tu correo.</p><p className="suave">En los dos casos, lo de este celular no se toca.</p></Hoja>}
      {hoja === 'perdi' && <Hoja titulo="Si perdiste la llave" alCerrar={cerrar} pie={<button type="button" className="boton" onClick={cerrar}>Entendido</button>}><p><b>Si tienes el otro celular,</b> ábrela ahí: está en Ajustes, Tu cuenta.</p><p><b>Si no,</b> esa copia no se puede abrir, y nosotros tampoco podemos. Puedes borrarla y empezar una nueva.</p></Hoja>}
    </div>
  );
}
if (matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.tema = 'oscuro';
vigilarPantalla();
createRoot(document.getElementById('raiz')!).render(<Boceto />);
