/* La cuenta en Ajustes: si no hay, la ofrece; si hay, dice cómo va la copia, y desde ahí se mira la llave, se sale o se borra. */
import { useState } from 'react';
import { ajustes } from '../base/ajustes';
import { useCajon } from '../base/cajon';
import { momento } from '../base/fechas';
import { conPermisoDe } from '../base/permiso';
import { useHoy } from '../base/useHoy';
import { useAviso, useGuardar } from '../piezas/avisos';
import Confirmar from '../piezas/Confirmar';
import Hoja from '../piezas/Hoja';
import Icono, { type NombreIcono } from '../piezas/Icono';
import Seccion from '../piezas/Seccion';
import Celda from './Celda';
import { Llave } from './Cuenta';
import { cuenta } from './guardado';
import { borrarCopia, borrarCuenta, salir, subir, useEstado, type Estado } from './nube';
import { HAY_CUENTA, SinConexion } from './sesion';

const DICE: Record<Estado, string> = {
  aldia: 'Tu copia está al día',
  subiendo: 'Guardando tu copia…',
  sinred: 'Sin conexión. Se guarda sola cuando vuelva',
  otro: 'La está guardando otro celular',
  entrar: 'Hay que entrar otra vez',
  error: 'No se pudo guardar. Se intenta otra vez',
};

export default function TuCuenta({ alEntrar }: { alEntrar: (vuelve: boolean) => void }) {
  const c = useCajon(cuenta);
  const conSalud = conPermisoDe(useCajon(ajustes));
  const estado = useEstado();
  const hoy = useHoy();
  const guardar = useGuardar();
  const avisar = useAviso();
  const [hoja, setHoja] = useState<'llave' | 'salud' | 'salir' | 'copia' | 'cuenta' | 'otro'>();
  const cerrar = () => setHoja(undefined);
  if (!HAY_CUENTA) return null;
  if (!c)
    return (
      <Seccion titulo="Tu cuenta">
        <div className="cu-dibujo" aria-hidden="true">
          <Celda llena>
            <Icono nombre="celular" tamano={24} />
          </Celda>
          <i />
          <Celda llena>
            <Icono nombre="llave" tamano={24} />
          </Celda>
        </div>
        <p>Guarda tu copia sola, cerrada con llave. Si pierdes el celular, no pierdes lo tuyo.</p>
        <button type="button" className="boton" onClick={() => alEntrar(false)}>
          Guardar en mi cuenta
        </button>
        <button type="button" className="boton boton-suave" onClick={() => alEntrar(true)}>
          Ya tengo una
        </button>
        <p className="ayuda">Es opcional. Sin cuenta, la app sirve igual.</p>
      </Seccion>
    );
  /** Lo que necesita internet: si no hay, lo dice y no hace nada a medias. */
  const enLaNube = async (que: () => Promise<void>, texto: string) => {
    try {
      await que();
      cerrar();
      avisar({ texto });
    } catch (e) {
      console.warn('La cuenta:', e);
      avisar({ texto: e instanceof SinConexion ? 'No hay conexión. Inténtalo otra vez en un momento' : 'No se pudo borrar. Entra otra vez y vuelve a intentarlo', error: true });
    }
  };
  const Fila = ({ icono, texto, nota, peligro, alTocar }: { icono: NombreIcono; texto: string; nota?: string; peligro?: true; alTocar: () => void }) => (
    <li>
      <button type="button" className="fila" onClick={alTocar}>
        <Icono nombre={icono} tamano={22} />
        <span className="fila-texto">
          <span className={`fila-titulo${peligro ? ' texto-peligro' : ''}`}>{texto}</span>
          {nota && <span className="fila-nota">{nota}</span>}
        </span>
        <Icono nombre="adelante" tamano={18} />
      </button>
    </li>
  );
  const bien = estado === 'aldia' && c.cuando;
  return (
    <Seccion titulo="Tu cuenta">
      <p className={bien ? 'permiso-dado' : 'cu-estado'} role="status">
        <Icono nombre={bien ? 'listo' : 'info'} tamano={20} grosor={bien ? 2.8 : undefined} /> {estado === 'aldia' && !c.cuando ? DICE.sinred : DICE[estado]}
      </p>
      <p className="suave">
        {c.correo}
        <br />
        {c.cuando && `Última copia: ${momento(c.cuando, hoy)}`}
        {c.cuando && <br />}
        {c.salud && conSalud ? 'Va todo.' : 'Lo de salud se queda solo en este celular.'}
      </p>
      {estado === 'entrar' && (
        <button type="button" className="boton" onClick={() => alEntrar(true)}>
          Entrar otra vez
        </button>
      )}
      {estado === 'otro' && (
        <button type="button" className="boton" onClick={() => setHoja('otro')}>
          Guardar desde este
        </button>
      )}
      {(estado === 'sinred' || estado === 'error') && (
        <button type="button" className="boton boton-suave" onClick={() => void subir()}>
          Intentar ahora
        </button>
      )}
      <ul className="filas cu-filas">
        <Fila icono="llave" texto="Ver mi llave de respaldo" alTocar={() => setHoja('llave')} />
        {conSalud && <Fila icono="descargar" texto="Qué se sube" nota={c.salud ? 'Todo, también lo de salud' : 'Todo, menos lo de salud'} alTocar={() => setHoja('salud')} />}
        <Fila icono="celular" texto="Salir de la cuenta" nota="Lo de este celular se queda" alTocar={() => setHoja('salir')} />
        <Fila icono="basura" texto="Borrar mi copia de la nube" peligro alTocar={() => setHoja('copia')} />
        <Fila icono="basura" texto="Borrar mi cuenta" peligro alTocar={() => setHoja('cuenta')} />
      </ul>
      {hoja === 'llave' && (
        <Hoja titulo="Tu llave de respaldo" subtitulo="Abre tu copia en otro celular. Guárdala fuera de este." alCerrar={cerrar}>
          <Llave llave={c.llave} />
        </Hoja>
      )}
      {hoja === 'salud' && (
        <Confirmar
          titulo={c.salud ? '¿Dejar de subir lo de salud?' : '¿Subir también lo de salud?'}
          accion={c.salud ? 'Dejar de subirlo' : 'Acepto que también suba'}
          alCerrar={cerrar}
          alAceptar={async () => {
            if (await guardar(() => cuenta.cambiar((x) => x && { ...x, salud: !x.salud }))) cerrar();
            void subir();
          }}
        >
          <p>
            {c.salud
              ? 'Lo de Salud, Alimentación, Ánimo y Hábitos sale de tu copia en la próxima guardada, y se queda solo en este celular.'
              : 'Lo que anotes en Salud, Alimentación, Ánimo y Hábitos va en tu copia, cerrado con tu llave. Son datos de salud: aceptarlo es opcional.'}
          </p>
        </Confirmar>
      )}
      {hoja === 'otro' && (
        <Confirmar
          titulo="¿Guardar desde este celular?"
          accion="Guardar desde este"
          alCerrar={cerrar}
          alAceptar={async () => {
            await subir(true);
            cerrar();
          }}
        >
          <p>La copia de la nube queda con lo que hay en este celular. Lo que se anotó solo en el otro no va en ella, y el otro deja de guardar.</p>
        </Confirmar>
      )}
      {hoja === 'salir' && (
        <Confirmar
          titulo="¿Salir de la cuenta?"
          accion="Salir"
          alCerrar={cerrar}
          alAceptar={async () => {
            if (await guardar(salir, { texto: 'Saliste de la cuenta' })) cerrar();
          }}
        >
          <p>Lo de este celular se queda, y tu copia también. Solo deja de guardarse sola. Para volver a entrar vas a necesitar tu llave.</p>
        </Confirmar>
      )}
      {hoja === 'copia' && (
        <Confirmar titulo="¿Borrar tu copia de la nube?" accion="Borrar la copia" peligro alCerrar={cerrar} alAceptar={() => enLaNube(() => borrarCopia(c.quien), 'Copia borrada de la nube')}>
          <p>Se borra lo que está guardado en la nube y deja de subirse. Lo de este celular no se toca.</p>
        </Confirmar>
      )}
      {hoja === 'cuenta' && (
        <Confirmar titulo="¿Borrar tu cuenta?" accion="Borrar mi cuenta" peligro alCerrar={cerrar} alAceptar={() => enLaNube(borrarCuenta, 'Cuenta borrada')}>
          <p>Se borran tu copia de la nube y tu correo. Lo de este celular no se toca.</p>
        </Confirmar>
      )}
    </Seccion>
  );
}
