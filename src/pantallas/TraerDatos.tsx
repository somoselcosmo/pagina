import { useEffect, useRef, useState } from 'react';
import { useCajon } from '../base/cajon';
import { ArchivoNoSirve, devolver, leerArchivo, MAX_ARCHIVO, planear, traer, type Leido, type Modo } from '../base/copia';
import { fechaCorta, momento } from '../base/fechas';
import { cuantos, dinero, enLista } from '../base/formato';
import { useHoy } from '../base/useHoy';
import { totales, type Totales } from '../modulos/finanzas/cuentas';
import { finanzas } from '../modulos/finanzas/datos';
import type { Junta } from '../modulos/finanzas/juntar';
import type { Descartados } from '../modulos/finanzas/leer';
import { useGuardar } from '../piezas/avisos';
import Icono from '../piezas/Icono';

interface Props {
  alVolver: () => void;
  alVerFinanzas: () => void;
}

/** Lo que el archivo agrega, dicho en una frase. */
function loNuevo(n: Junta['nuevos']): string {
  return enLista([
    ...(n.movimientos ? [cuantos(n.movimientos, 'movimiento', 'movimientos')] : []),
    ...(n.metas ? [cuantos(n.metas, 'meta', 'metas')] : []),
    ...(n.deudas ? [cuantos(n.deudas, 'deuda', 'deudas')] : []),
    ...(n.abonos ? [cuantos(n.abonos, 'pago o aporte', 'pagos o aportes')] : []),
    ...(n.presupuestos ? [cuantos(n.presupuestos, 'límite', 'límites')] : []),
    ...(n.categorias ? [cuantos(n.categorias, 'categoría', 'categorías')] : []),
  ]);
}

function loDanado(d: Descartados): string {
  return enLista([
    ...(d.movimientos ? [cuantos(d.movimientos, 'movimiento', 'movimientos')] : []),
    ...(d.metas ? [cuantos(d.metas, 'meta', 'metas')] : []),
    ...(d.deudas ? [cuantos(d.deudas, 'deuda', 'deudas')] : []),
    ...(d.abonos ? [cuantos(d.abonos, 'pago o aporte', 'pagos o aportes')] : []),
  ]);
}

export default function TraerDatos({ alVolver, alVerFinanzas }: Props) {
  const aqui = useCajon(finanzas);
  const hoy = useHoy();
  const guardar = useGuardar();
  const [leido, setLeido] = useState<Leido | null>(null);
  const [modo, setModo] = useState<Modo>('juntar');
  const [error, setError] = useState('');
  const [hecho, setHecho] = useState(false);
  const archivo = useRef<HTMLInputElement>(null);
  const contenido = useRef<HTMLElement>(null);
  const paso = hecho ? 'hecho' : leido ? 'revisar' : 'escoger';
  useEffect(() => {
    contenido.current?.scrollTo(0, 0);
  }, [paso]);

  const abrir = async (f: File | undefined) => {
    if (!f) return;
    setError('');
    try {
      if (f.size > MAX_ARCHIVO) throw new ArchivoNoSirve('Ese archivo es demasiado grande para ser una copia.');
      setLeido(leerArchivo(await f.text()));
      setModo('juntar');
    } catch (e) {
      setLeido(null);
      setError(e instanceof ArchivoNoSirve ? e.message : 'No se pudo leer el archivo. Escógelo otra vez.');
    }
  };

  const escoger = () => archivo.current?.click();
  const plan = leido && !hecho ? planear(aqui, leido) : null;
  const danado = leido ? loDanado(leido.descartados) : '';

  return (
    <>
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={alVolver} aria-label="Volver">
          <Icono nombre="atras" />
        </button>
        <h1>Traer datos</h1>
      </header>
      <main className="contenido" ref={contenido}>
        {/* Fuera de la vista, pero alcanzable: lo abren los botones de abajo. */}
        <input
          ref={archivo}
          type="file"
          className="oculto"
          tabIndex={-1}
          aria-label="Archivo de copia"
          accept=".json,.txt,application/json,text/plain"
          onChange={(e) => {
            abrir(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        {paso === 'escoger' && (
          <section className="panel">
            <h2>De Mis Finanzas a esta app</h2>
            <ol className="pasos">
              <li>Abre Mis Finanzas y entra a Ajustes.</li>
              <li>
                Toca «Descargar copia». El archivo queda en Descargas, con un nombre como <b>mis-finanzas-{hoy}.json</b>.
              </li>
              <li>Vuelve aquí y escógelo. Antes de guardar vas a ver lo que trae.</li>
            </ol>
            <p className="suave">Mis Finanzas se queda como está, con todos sus datos. También puedes escoger una copia hecha en esta app.</p>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
          </section>
        )}

        {paso === 'revisar' && leido && plan && (
          <>
            <section className="panel">
              <h2>{leido.de === 'mis-finanzas' ? 'Esto trae tu copia de Mis Finanzas' : 'Esto trae la copia'}</h2>
              {leido.creada && <p className="suave">Hecha el {momento(leido.creada, hoy)}.</p>}
              <Lista t={plan.archivo} hoy={hoy} />
              {leido.de === 'mis-finanzas' && (
                <p className="ayuda">Compáralo con Mis Finanzas: el saldo está en Inicio, y el número de movimientos, al final de Ajustes.</p>
              )}
              {danado && (
                <p className="error" role="alert">
                  Una parte del archivo está dañada y no se puede traer: {danado}. Lo demás está bien.
                </p>
              )}
            </section>

            {plan.yaEstaTodo ? (
              <section className="panel">
                <h2>Ya tienes todo lo de este archivo</h2>
                <p>No hay nada nuevo que traer.</p>
              </section>
            ) : (
              !plan.deUna && (
                <section className="panel">
                  <h2>Aquí ya hay datos. ¿Qué hacemos con ellos?</h2>
                  <div className="escoger" role="radiogroup" aria-label="Qué hacer con los datos de aquí">
                    <label>
                      <input type="radio" name="modo" checked={modo === 'juntar'} onChange={() => setModo('juntar')} />
                      <span>
                        <strong>Agregar lo que falta</strong>
                        {loNuevo(plan.junta.nuevos) ? `El archivo agrega ${loNuevo(plan.junta.nuevos)}. ` : 'El archivo no trae nada nuevo. '}
                        Lo que ya tienes aquí no cambia. El saldo queda en {dinero(plan.juntos.saldo)}.
                        {plan.junta.distintos > 0 && (
                          <em>
                            {cuantos(plan.junta.distintos, 'cosa está distinta', 'cosas están distintas')} en los dos lados: se {plan.junta.distintos === 1 ? 'queda' : 'quedan'} como aquí.
                          </em>
                        )}
                      </span>
                    </label>
                    <label>
                      <input type="radio" name="modo" checked={modo === 'reemplazar'} onChange={() => setModo('reemplazar')} />
                      <span>
                        <strong>Dejar solo lo del archivo</strong>
                        Quita lo que hay aquí ({cuantos(plan.aqui.movimientos, 'movimiento', 'movimientos')}) y deja lo del archivo (
                        {cuantos(plan.archivo.movimientos, 'movimiento', 'movimientos')}). El saldo queda en {dinero(plan.archivo.saldo)}.
                      </span>
                    </label>
                  </div>
                </section>
              )
            )}
          </>
        )}

        {paso === 'hecho' && (
          <section className="panel bienvenida">
            <Icono nombre="listo" tamano={40} grosor={2.4} />
            <h2>Tus datos ya están aquí</h2>
            <Lista t={totales(aqui)} hoy={hoy} />
            <p>No borres Mis Finanzas todavía. Usa esta app unas semanas y compara de vez en cuando.</p>
          </section>
        )}
      </main>

      <footer className="pie-fijo">
        {paso === 'escoger' && (
          <button type="button" className="boton" onClick={escoger}>
            Escoger el archivo
          </button>
        )}
        {paso === 'revisar' && leido && plan && (
          <>
            {plan.yaEstaTodo ? (
              <button type="button" className="boton" onClick={alVerFinanzas}>
                Ver mis finanzas
              </button>
            ) : (
              <button
                type="button"
                className="boton"
                onClick={async () => {
                  if (await guardar(() => traer(leido, plan.deUna ? 'reemplazar' : modo))) setHecho(true);
                }}
              >
                {plan.deUna ? 'Traer estos datos' : modo === 'juntar' ? 'Agregar lo que falta' : 'Dejar solo lo del archivo'}
              </button>
            )}
            <button type="button" className="boton boton-suave" onClick={escoger}>
              Escoger otro archivo
            </button>
          </>
        )}
        {paso === 'hecho' && (
          <>
            <button type="button" className="boton" onClick={alVerFinanzas}>
              Ver mis finanzas
            </button>
            <button
              type="button"
              className="boton boton-suave"
              onClick={async () => {
                if (!(await guardar(devolver, { texto: 'Listo, todo quedó como antes' }))) return;
                setHecho(false);
                setLeido(null);
              }}
            >
              Devolver lo que traje
            </button>
          </>
        )}
      </footer>
    </>
  );
}

function Lista({ t, hoy }: { t: Totales; hoy: string }) {
  const filas: [string, string][] = [
    ['Saldo disponible', dinero(t.saldo)],
    ['Movimientos', String(t.movimientos)],
    ['Ingresos en total', dinero(t.ingresos)],
    ['Gastos en total', dinero(t.gastos)],
    ...(t.primera ? [['Fechas', t.primera === t.ultima ? fechaCorta(t.primera, hoy) : `${fechaCorta(t.primera, hoy)} a ${fechaCorta(t.ultima, hoy)}`] as [string, string]] : []),
    ['Presupuestos', t.presupuestos ? `${t.presupuestos}, por ${dinero(t.presupuestado)} al mes` : 'Ninguno'],
    ['Metas', t.metas ? `${t.metas}, con ${dinero(t.ahorrado)} ahorrados` : 'Ninguna'],
    ['Deudas', t.deudas ? String(t.deudas) : 'Ninguna'],
    ...(t.debo > 0 ? [['Lo que debo', dinero(t.debo)] as [string, string]] : []),
    ...(t.meDeben > 0 ? [['Lo que me deben', dinero(t.meDeben)] as [string, string]] : []),
  ];
  return (
    <dl className="comparar">
      {filas.map(([que, cuanto]) => (
        <div key={que}>
          <dt>{que}</dt>
          <dd>{cuanto}</dd>
        </div>
      ))}
    </dl>
  );
}
