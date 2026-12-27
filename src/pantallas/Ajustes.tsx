import { Fragment, useState } from 'react';
import { ajustes } from '../base/ajustes';
import { puedeCompartir } from '../base/archivos';
import { useCajon } from '../base/cajon';
import { antes, devolver, enLaFoto, useDatosDeAqui } from '../base/copia';
import { momento } from '../base/fechas';
import { enLista } from '../base/formato';
import { instalar, useInstalar } from '../base/instalar';
import { reiniciar } from '../base/reiniciar';
import { cambiarTema, useTema, type Tema } from '../base/tema';
import { useHoy } from '../base/useHoy';
import { MODULOS, sinNada } from '../modulos/catalogo';
import { NOMBRE } from '../nombre';
import { useGuardar } from '../piezas/avisos';
import Comparar from '../piezas/Comparar';
import Confirmar from '../piezas/Confirmar';
import Icono, { type NombreIcono } from '../piezas/Icono';
import Seccion from '../piezas/Seccion';
import { useCopia } from '../piezas/useCopia';

const TEMAS: readonly { valor: Tema; texto: string; icono: NombreIcono }[] = [
  { valor: 'sistema', texto: 'Automático', icono: 'celular' },
  { valor: 'claro', texto: 'Claro', icono: 'sol' },
  { valor: 'oscuro', texto: 'Oscuro', icono: 'luna' },
];

const NADA = 'Nada anotado';

interface Props {
  alTraer: () => void;
  /** Solo si la Tienda no está en la barra de abajo */
  alIrATienda?: () => void;
}

export default function Ajustes({ alTraer, alIrATienda }: Props) {
  const a = useCajon(ajustes);
  const foto = useCajon(antes);
  const aqui = useDatosDeAqui();
  const tema = useTema();
  const forma = useInstalar();
  const hoy = useHoy();
  const copiar = useCopia();
  const mandar = puedeCompartir();
  const guardar = useGuardar();
  const [devolviendo, setDevolviendo] = useState(false);
  const [reiniciando, setReiniciando] = useState(false);
  const conDatos = MODULOS.filter((m) => !sinNada(m, aqui[m.id])).map((m) => m.nombre);

  return (
    <>
      <header className="cabeza">
        <h1>Ajustes</h1>
      </header>
      <main className="contenido">
        <Seccion titulo="Copia de seguridad">
          <p>Tus datos están solo en este celular. Si se pierde, o si borras los datos del navegador, se van con él.</p>
          <p className="suave">{a.ultimaCopia ? `Última copia: ${momento(a.ultimaCopia, hoy)}` : 'Todavía no has guardado ninguna copia.'}</p>
          {mandar && (
            <button type="button" className="boton" onClick={() => copiar('compartir')}>
              <Icono nombre="compartir" tamano={20} /> Mandar a Drive o al correo
            </button>
          )}
          <button type="button" className={mandar ? 'boton boton-suave' : 'boton'} onClick={() => copiar('descargar')}>
            <Icono nombre="descargar" tamano={20} /> Guardar una copia
          </button>
          {mandar && <p className="ayuda">La que mandas queda fuera del celular. La que guardas queda aquí, en Descargas.</p>}
        </Seccion>

        <Seccion titulo="Traer datos">
          <p>Desde Mis Finanzas, desde Avocado o desde una copia de esta app.</p>
          <button type="button" className="boton boton-suave" onClick={alTraer}>
            <Icono nombre="traer" tamano={20} /> Escoger un archivo
          </button>
          {foto && (
            <button type="button" className="boton boton-suave" onClick={() => setDevolviendo(true)}>
              <Icono nombre="deshacer" tamano={20} /> Volver a como estaba antes
            </button>
          )}
        </Seccion>

        {alIrATienda && (
          <Seccion titulo="Mis módulos">
            <p>Ya los tienes todos. En la Tienda ves qué guarda cada uno, y puedes quitar los que no uses.</p>
            <button type="button" className="boton boton-suave" onClick={alIrATienda}>
              <Icono nombre="tienda" tamano={20} /> Ver mis módulos
            </button>
          </Seccion>
        )}

        <Seccion titulo="Apariencia">
          <div className="temas" role="radiogroup" aria-label="Apariencia">
            {TEMAS.map((t) => (
              <label key={t.valor}>
                <input type="radio" name="tema" checked={tema === t.valor} onChange={() => cambiarTema(t.valor)} />
                <span>
                  <Icono nombre={t.icono} />
                  {t.texto}
                </span>
              </label>
            ))}
          </div>
        </Seccion>

        {(forma === 'boton' || forma === 'iphone') && (
          <Seccion titulo="En tu celular">
            {forma === 'boton' ? (
              <button type="button" className="boton boton-suave" onClick={instalar}>
                <Icono nombre="instalar" tamano={20} /> Instalar la app
              </button>
            ) : (
              <p>Para instalarla, abre esta página en Safari, toca Compartir y luego «Agregar a inicio».</p>
            )}
          </Seccion>
        )}

        <Seccion titulo="Empezar de cero">
          <p>Borra todo lo que {NOMBRE} tiene en este celular y la deja como recién instalada.</p>
          <button type="button" className="boton boton-suave texto-peligro" onClick={() => setReiniciando(true)}>
            <Icono nombre="basura" tamano={20} /> Reiniciar la aplicación
          </button>
        </Seccion>

        <p className="pie-pagina">
          {NOMBRE}, versión {__VERSION_APP__}
        </p>
      </main>
      {reiniciando && (
        <Confirmar titulo="¿Reiniciar la aplicación?" accion="Borrar todo y reiniciar" peligro alCerrar={() => setReiniciando(false)} alAceptar={() => void guardar(reiniciar)}>
          <p>{conDatos.length ? `Se borra todo lo que anotaste en ${enLista(conDatos)}.` : 'No hay nada anotado.'} También se quitan los módulos y lo que escogiste en Ajustes.</p>
          <p>
            <b>No se puede deshacer.</b> Solo vuelve si tienes una copia.
          </p>
          {conDatos.length > 0 && (
            <button type="button" className="boton boton-suave" onClick={() => copiar()}>
              Guardar una copia antes
            </button>
          )}
        </Confirmar>
      )}
      {devolviendo && foto && (
        <Confirmar
          titulo="Volver a como estaba antes"
          accion="Volver a como estaba"
          alCerrar={() => setDevolviendo(false)}
          alAceptar={async () => {
            if (await guardar(devolver, { texto: 'Listo, todo quedó como antes' })) setDevolviendo(false);
          }}
        >
          <p>El {momento(foto.fecha, hoy)} trajiste datos de un archivo. Al devolverte, queda lo que había en ese momento:</p>
          {enLaFoto(foto).map((m) => (
            <Fragment key={m.id}>
              <h3>{m.nombre}</h3>
              <Comparar
                frases
                filas={[
                  ['Ahora', m.enUnaLinea(aqui[m.id]) || NADA],
                  ['Antes', (foto[m.id] && m.enUnaLinea(foto[m.id])) || NADA],
                ]}
              />
            </Fragment>
          ))}
          <p>Lo que hayas anotado después de traer el archivo se pierde.</p>
        </Confirmar>
      )}
    </>
  );
}
