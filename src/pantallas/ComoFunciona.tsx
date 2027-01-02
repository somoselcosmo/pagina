import { useEffect, useRef, useState } from 'react';
import { ajustes, ponerModulo, quitarModulo } from '../base/ajustes';
import { useCajon } from '../base/cajon';
import { useInternet } from '../base/useInternet';
import { pendiente, tomarPendiente } from '../base/version';
import { modulo, sinNada, type IdModulo } from '../modulos/catalogo';
import Personaje from '../modulos/dibujos/Personaje';
import { agregarModulo, useAgregando } from '../modulos/paquetes';
import { useGuardar } from '../piezas/avisos';
import BorrarDatos from '../piezas/BorrarDatos';
import Confirmar from '../piezas/Confirmar';
import Hoja from '../piezas/Hoja';
import Icono from '../piezas/Icono';

interface Props {
  de: IdModulo;
  alAbrir: () => void;
  /** Verlas otra vez, si el módulo tiene */
  alVerInstrucciones?: () => void;
  alCerrar: () => void;
}

/**
 * La presentación de un módulo: qué hace, qué guarda y el botón para descargarlo. Sale la primera vez que se toca
 * en Inicio, y desde Ajustes se vuelve a ver. Ahí mismo se quita o se borran sus datos. De uno apagado, solo eso último.
 */
export default function ComoFunciona({ de, alAbrir, alVerInstrucciones, alCerrar }: Props) {
  const m = modulo(de);
  const puesto = useCajon(ajustes).modulos.includes(de);
  const datos = useCajon(m.cajon);
  const conDatos = !sinNada(m, datos);
  const bajando = useAgregando();
  const internet = useInternet();
  const guardar = useGuardar();
  const guardarNuevo = useGuardar(); // bajar un módulo puede demorarse, y mientras tanto lo demás sigue sirviendo
  const [borrando, setBorrando] = useState(false);
  const [soloParte, setSoloParte] = useState(false);

  const aqui = useRef(true); // si la persona cierra la hoja, la app no se recarga sola

  /** Primero baja completo y después se agrega: nunca queda puesto a medias. */
  const descargar = (primeraVez = true) => guardarNuevo(() => agregarModulo(de, primeraVez, () => aqui.current), { texto: `Ya puedes abrir ${m.nombre}` });
  useEffect(() => {
    aqui.current = true;
    // La app se abrió otra vez, en una versión nueva, mientras se descargaba: se sigue.
    if (pendiente() === de) {
      tomarPendiente();
      void descargar(false);
    }
    return () => {
      aqui.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const quitar = async () => {
    const ok = await guardar(() => ajustes.cambiar((x) => quitarModulo(x, de)), {
      texto: `Quitaste ${m.nombre}. Sus datos siguen guardados`,
      deshacer: () => ajustes.cambiar((x) => ponerModulo(x, de)),
    });
    if (ok) alCerrar();
  };

  return (
    <Hoja
      titulo={m.nombre}
      clase={`modulo-${de}`}
      cabeza={
        <div className="cabeza-detalle">
          <Personaje de={de} estado={puesto ? 'puesto' : bajando === de ? 'bajando' : 'boceto'} />
          <div>
            <h2>{m.nombre}</h2>
            <p className="suave">{m.frase}</p>
          </div>
        </div>
      }
      alCerrar={alCerrar}
      pie={
        m.estado === 'listo' &&
        (puesto ? (
          <button type="button" className="boton" onClick={alAbrir}>
            Abrir
          </button>
        ) : (
          <button type="button" className="boton" disabled={!!bajando} onClick={() => descargar()}>
            {bajando ? `Descargando${bajando === de ? '' : ` ${modulo(bajando).nombre}`}…` : 'Descargar'}
          </button>
        ))
      }
    >
      {m.estado === 'listo' && !puesto && !internet && (
        <p className="sin-internet" role="status">
          <Icono nombre="alerta" tamano={20} /> No hay internet, y hace falta para descargarlo. Cuando vuelva, toca «Descargar».
        </p>
      )}
      {m.estado !== 'apagado' && (
        <section>
          <h3>Cómo funciona</h3>
          <ul className="lista-hace">
            {m.hace.map((h) => (
              <li key={h}>
                <Icono nombre="listo" tamano={20} /> {h}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h3>Qué guarda</h3>
        <p>{m.guarda}</p>
      </section>
      <p className="ayuda">{{ listo: 'Se descarga una sola vez. Después funciona sin internet.', pronto: 'Todavía lo estamos haciendo.', apagado: 'Está apagado por ahora: más adelante va a ser otra cosa.' }[m.estado]}</p>
      {(puesto || conDatos) && (
        <div className="acciones-ficha">
          {puesto && m.instrucciones && alVerInstrucciones && (
            <button type="button" className="boton boton-suave" onClick={alVerInstrucciones}>
              Ver las instrucciones
            </button>
          )}
          {puesto && (
            <button type="button" className="boton boton-suave" onClick={quitar}>
              Quitar este módulo
            </button>
          )}
          {m.borraParte?.hay(datos) && (
            <button type="button" className="boton boton-suave" onClick={() => setSoloParte(true)}>
              {m.borraParte.boton}
            </button>
          )}
          {conDatos && (
            <button type="button" className="boton boton-suave texto-peligro" onClick={() => setBorrando(true)}>
              Borrar sus datos
            </button>
          )}
          <p className="ayuda">{puesto ? 'Quitarlo libera espacio y no borra tus datos: si lo descargas otra vez, siguen ahí.' : m.estado === 'apagado' ? 'Lo que anotaste sigue guardado, y va en tus copias.' : 'Tus datos siguen guardados: al descargarlo, los encuentras como estaban.'}</p>
        </div>
      )}
      {soloParte && m.borraParte && (
        <Confirmar
          titulo={m.borraParte.titulo}
          accion={m.borraParte.boton}
          peligro
          alCerrar={() => setSoloParte(false)}
          alAceptar={async () => {
            const eran = m.cajon.valor();
            if (await guardar(() => m.cajon.cambiar(m.borraParte!.hacer), { texto: m.borraParte!.listo, deshacer: () => m.cajon.cambiar(() => eran) })) setSoloParte(false);
          }}
        >
          <p>{m.borraParte.dice}</p>
        </Confirmar>
      )}
      {borrando && <BorrarDatos de={de} alCerrar={() => setBorrando(false)} />}
    </Hoja>
  );
}
