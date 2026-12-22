import { useState } from 'react';
import { ajustes } from '../base/ajustes';
import { puedeCompartir } from '../base/archivos';
import { useCajon } from '../base/cajon';
import { antes, devolver } from '../base/copia';
import { momento } from '../base/fechas';
import { cuantos, dinero } from '../base/formato';
import { instalar, useInstalar } from '../base/instalar';
import { cambiarTema, useTema, type Tema } from '../base/tema';
import { useHoy } from '../base/useHoy';
import { saldo } from '../modulos/finanzas/cuentas';
import { finanzas } from '../modulos/finanzas/datos';
import { NOMBRE } from '../nombre';
import { useGuardar } from '../piezas/avisos';
import Confirmar from '../piezas/Confirmar';
import Icono, { type NombreIcono } from '../piezas/Icono';
import { useCopia } from '../piezas/useCopia';

const TEMAS: readonly { valor: Tema; texto: string; icono: NombreIcono }[] = [
  { valor: 'sistema', texto: 'Automático', icono: 'celular' },
  { valor: 'claro', texto: 'Claro', icono: 'sol' },
  { valor: 'oscuro', texto: 'Oscuro', icono: 'luna' },
];

export default function Ajustes({ alTraer }: { alTraer: () => void }) {
  const a = useCajon(ajustes);
  const foto = useCajon(antes);
  const f = useCajon(finanzas);
  const tema = useTema();
  const forma = useInstalar();
  const hoy = useHoy();
  const copiar = useCopia();
  const guardar = useGuardar();
  const [devolviendo, setDevolviendo] = useState(false);

  return (
    <>
      <header className="cabeza">
        <h1>Ajustes</h1>
      </header>
      <main className="contenido">
        <section className="panel">
          <h2>Copia de seguridad</h2>
          <p>Tus datos están solo en este celular. Si se pierde, o si borras los datos del navegador, se van con él.</p>
          <p className="suave">{a.ultimaCopia ? `Última copia: ${momento(a.ultimaCopia, hoy)}` : 'Todavía no has guardado ninguna copia.'}</p>
          <button type="button" className="boton boton-con-icono" onClick={() => copiar('descargar')}>
            <Icono nombre="descargar" tamano={20} /> Guardar una copia
          </button>
          {puedeCompartir() && (
            <button type="button" className="boton boton-suave boton-con-icono" onClick={() => copiar('compartir')}>
              <Icono nombre="compartir" tamano={20} /> Mandar la copia a Drive o al correo
            </button>
          )}
        </section>

        <section className="panel">
          <h2>Traer datos</h2>
          <p>Desde Mis Finanzas, o desde una copia de esta app.</p>
          <button type="button" className="boton boton-suave boton-con-icono" onClick={alTraer}>
            <Icono nombre="traer" tamano={20} /> Escoger un archivo
          </button>
          {foto && (
            <button type="button" className="boton boton-suave boton-con-icono" onClick={() => setDevolviendo(true)}>
              <Icono nombre="deshacer" tamano={20} /> Volver a como estaba antes
            </button>
          )}
        </section>

        <section className="panel">
          <h2>Apariencia</h2>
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
        </section>

        {(forma === 'boton' || forma === 'iphone') && (
          <section className="panel">
            <h2>En tu celular</h2>
            {forma === 'boton' ? (
              <button type="button" className="boton boton-suave boton-con-icono" onClick={instalar}>
                <Icono nombre="instalar" tamano={20} /> Instalar la app
              </button>
            ) : (
              <p>Para instalarla, abre esta página en Safari, toca Compartir y luego «Agregar a inicio».</p>
            )}
          </section>
        )}

        <p className="pie-pagina">
          {NOMBRE}, versión {__VERSION__}. El nombre es provisional.
        </p>
      </main>
      {devolviendo && foto && (
        <Confirmar
          titulo="Volver a como estaba antes"
          accion="Volver a como estaba"
          alCerrar={() => setDevolviendo(false)}
          alAceptar={async () => {
            if (await guardar(devolver, { texto: 'Listo, todo quedó como antes' })) setDevolviendo(false);
          }}
        >
          <p>El {momento(foto.fecha, hoy)} trajiste datos de un archivo. Al devolverte, Finanzas pasa de lo que tiene ahora a lo que tenía en ese momento:</p>
          <dl className="comparar">
            <div>
              <dt>Ahora</dt>
              <dd>
                {cuantos(f.movimientos.length, 'movimiento', 'movimientos')}, saldo {dinero(saldo(f))}
              </dd>
            </div>
            <div>
              <dt>Antes</dt>
              <dd>
                {foto.finanzas ? `${cuantos(foto.finanzas.movimientos.length, 'movimiento', 'movimientos')}, saldo ${dinero(saldo(foto.finanzas))}` : 'Nada anotado'}
              </dd>
            </div>
          </dl>
          <p>Lo que hayas anotado después de traer el archivo se pierde.</p>
        </Confirmar>
      )}
    </>
  );
}
