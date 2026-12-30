import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArchivoNoSirve, conPermiso, devolver, faltaPermiso, leerArchivo, loQueTrae, planear, traer, useDatosDeAqui, type DatosModulos, type Leido, type Modo, type Plan, type PlanModulo,
} from '../base/copia';
import { momento } from '../base/fechas';
import { cuantos, enLista } from '../base/formato';
import { useGiro } from '../base/movimiento';
import { escogiendo, MAX_ARCHIVO, tomarRecibido } from '../base/recibido';
import { useHoy } from '../base/useHoy';
import { AvisoSalud, FALTA_PERMISO, TextoPermisoPeso } from '../modulos/alimentacion/Permiso';
import type { IdModulo, Modulo } from '../modulos/catalogo';
import { NOMBRE } from '../nombre';
import { useGuardar } from '../piezas/avisos';
import Casilla from '../piezas/Casilla';
import Comparar from '../piezas/Comparar';
import Escoger from '../piezas/Escoger';
import Icono from '../piezas/Icono';
import Segmento from '../piezas/Segmento';

export type Fuente = Leido['de'];

const FUENTES = [
  { valor: 'mis-finanzas', texto: 'Mis Finanzas' },
  { valor: 'avocado', texto: 'Avocado' },
  { valor: 'copia', texto: 'Esta app' },
] as const;
export const esFuente = (x: unknown): x is Fuente => FUENTES.some((f) => f.valor === x);

/** De dónde sale el archivo, según lo que se vaya a traer. */
const PASOS: Record<Fuente, { abrir: string; boton: string; archivo: string; queda: string }> = {
  'mis-finanzas': {
    abrir: 'Abre Mis Finanzas y entra a Ajustes.',
    boton: 'Descargar copia',
    archivo: 'mis-finanzas',
    queda: 'Mis Finanzas se queda como está, con todos sus datos.',
  },
  avocado: {
    abrir: 'Abre Avocado y entra a Ajustes.',
    boton: 'Guardar una copia',
    archivo: 'avocado-copia',
    queda: 'Avocado se queda como está, con todos sus datos.',
  },
  copia: {
    abrir: 'En el celular donde tienes tus datos, abre esta app y entra a Ajustes.',
    boton: 'Guardar una copia',
    archivo: 'copia-modulos',
    queda: 'Si la copia está en otro celular, pásala a este por Drive o por correo.',
  },
};

const ACEPTA = '.json,.txt,application/json,text/plain';

interface Props {
  /** Desde dónde se quiere traer, si ya se sabe */
  fuente: Fuente;
  /** Se llegó aquí al abrir la app: con una copia que se compartió, o porque el celular la cerró al escoger el archivo */
  como?: 'llega' | 'seCerro';
  alVolver: () => void;
  /** Al terminar: a un módulo, o a Inicio si el archivo traía varios */
  alVer: (id: IdModulo | null) => void;
}

export default function TraerDatos({ fuente: inicial, como, alVolver, alVer }: Props) {
  const aqui = useDatosDeAqui();
  const hoy = useHoy();
  const guardar = useGuardar();
  const [fuente, setFuente] = useState(inicial);
  const [leido, setLeido] = useState<Leido | null>(null);
  const [modo, setModo] = useState<Modo>('juntar');
  const [acepta, setAcepta] = useState({ comida: false, peso: false });
  const [sinPermiso, setSinPermiso] = useState('');
  const [error, setError] = useState('');
  const [hecho, setHecho] = useState(false);
  const archivo = useRef<HTMLInputElement>(null);
  const casilla = useRef<HTMLInputElement>(null);
  const contenido = useRef<HTMLElement>(null);
  const paso = hecho ? '3-hecho' : leido ? '2-revisar' : '1-escoger';
  const giro = useGiro(paso);
  useEffect(() => {
    contenido.current?.scrollTo(0, 0);
  }, [paso]);

  const leer = async (sacar: () => Promise<string>) => {
    setError('');
    try {
      const l = leerArchivo(await sacar());
      setLeido(l);
      setFuente(l.de);
      setModo('juntar');
      setAcepta({ comida: false, peso: false });
      setSinPermiso('');
    } catch (e) {
      setLeido(null);
      setError(e instanceof ArchivoNoSirve ? e.message : 'No se pudo leer el archivo. Escógelo otra vez.');
    }
  };
  const abrir = (f: File | undefined) =>
    f &&
    leer(async () => {
      if (f.size > MAX_ARCHIVO) throw new ArchivoNoSirve('Ese archivo es demasiado grande para ser una copia.');
      return f.text();
    });
  const escoger = () => {
    escogiendo(fuente);
    archivo.current!.accept = ACEPTA;
    archivo.current!.click();
  };
  /** Por otro camino del navegador, y sin decirle qué archivos mostrar: en algunos celulares el de siempre cierra la app. */
  const deOtraForma = async () => {
    escogiendo(fuente);
    const { showOpenFilePicker } = window as { showOpenFilePicker?: () => Promise<{ getFile: () => Promise<File> }[]> };
    if (!showOpenFilePicker) {
      archivo.current!.accept = '';
      return archivo.current!.click();
    }
    try {
      const [cual] = await showOpenFilePicker();
      const f = await cual.getFile();
      escogiendo(null);
      await abrir(f);
    } catch (e) {
      escogiendo(null);
      // Si se arrepintió, no hay nada que decir.
      if (!(e instanceof DOMException && e.name === 'AbortError')) setError('No se pudo abrir el archivo. Prueba con «Escoger el archivo».');
    }
  };
  useEffect(() => {
    // Se cerró el selector sin escoger nada, o se salió de aquí.
    const yaNo = () => escogiendo(null);
    const campo = archivo.current!;
    campo.addEventListener('cancel', yaNo);
    return () => {
      campo.removeEventListener('cancel', yaNo);
      yaNo();
    };
  }, []);
  useEffect(() => {
    if (como !== 'llega') return;
    void leer(async () => {
      const llego = await tomarRecibido();
      if (!llego) throw new ArchivoNoSirve('El archivo no alcanzó a llegar. Compártelo otra vez o escógelo aquí.');
      return llego;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const falta = leido && !hecho ? faltaPermiso(aqui.alimentacion, leido) : { comida: false, peso: false };
  const conPeso = !falta.peso || acepta.peso;
  /** El archivo como quedaría guardado: sin el peso, si no se dio ese permiso. */
  const listo = useMemo(() => leido && conPermiso(leido, conPeso, new Date().toISOString()), [leido, conPeso]);
  // Los datos de cada módulo son los mismos mientras no cambien: con años de datos, el plan no se saca en cada toque.
  const plan = useMemo(() => (listo && !hecho ? planear(aqui, listo) : null), [listo, hecho, ...Object.values(aqui)]);

  const trae = leido ? loQueTrae(leido) : [];
  const danado = trae.flatMap((m) => m.loDanado(leido![m.id]!.descartados));
  const destino = trae.length === 1 ? trae[0] : null;
  const ver = destino ? destino.ver : 'Ir a Inicio';
  const irAVer = () => alVer(destino && destino.id);

  const traerlo = async () => {
    if (!listo || !plan) return;
    if (falta.comida && !acepta.comida) {
      setSinPermiso(FALTA_PERMISO);
      casilla.current?.focus();
      return;
    }
    if (await guardar(() => traer(listo, plan.deUna ? 'reemplazar' : modo))) setHecho(true);
  };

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
          accept={ACEPTA}
          onChange={(e) => {
            escogiendo(null);
            void abrir(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <div className="pila" key={paso} data-giro={giro}>
          {paso === '1-escoger' && como === 'seCerro' && (
            <section className="tarjeta" role="status">
              <h2>La app se cerró al escoger el archivo</h2>
              <p>Puede pasar cuando al celular le falta memoria. Tu copia sigue donde estaba. Toca <b>Abrir de otra forma</b> y escógela otra vez.</p>
              <p>
                Si se vuelve a cerrar, busca la copia en Archivos o en Drive, toca <b>Compartir</b> y escoge <b>{NOMBRE}</b>.
              </p>
            </section>
          )}
          {paso === '1-escoger' && (
            <section className="tarjeta">
              <h2>¿De dónde los traes?</h2>
              <Segmento etiqueta="De dónde traer los datos" opciones={FUENTES} valor={fuente} alCambiar={setFuente} />
              <ol className="pasos">
                <li>{PASOS[fuente].abrir}</li>
                <li>
                  Toca «{PASOS[fuente].boton}». El archivo queda en Descargas, con un nombre como{' '}
                  <b>
                    {PASOS[fuente].archivo}-{hoy}.json
                  </b>
                  .
                </li>
                <li>Vuelve aquí y escógelo. Antes de guardar vas a ver lo que trae.</li>
              </ol>
              <p className="suave">{PASOS[fuente].queda}</p>
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
            </section>
          )}

          {paso === '2-revisar' && leido && listo && plan && (
            <>
              <LoQueTrae leido={leido} plan={plan} danado={danado} hoy={hoy} />
              {plan.yaEstaTodo ? (
                <section className="tarjeta">
                  <h2>Ya tienes todo lo de este archivo</h2>
                  <p>No hay nada nuevo que traer.</p>
                </section>
              ) : (
                <>
                  {falta.comida && <AvisoSalud />}
                  {(falta.comida || falta.peso) && (
                    <section className="tarjeta">
                      <h2>Son datos de salud</h2>
                      <p>Para guardarlos aquí hace falta tu permiso. No es obligatorio darlo, y los puedes borrar cuando quieras.</p>
                      {falta.comida && (
                        <Casilla
                          campo={casilla}
                          marcada={acepta.comida}
                          alCambiar={(comida) => {
                            setAcepta({ ...acepta, comida });
                            setSinPermiso('');
                          }}
                          error={sinPermiso}
                        >
                          Acepto que la app guarde en este celular lo que como, el agua y los suplementos, para mostrarme mi diario y hacer mis cuentas. Soy mayor de 18
                          años.
                        </Casilla>
                      )}
                      {falta.peso && (
                        <>
                          <Casilla marcada={acepta.peso} alCambiar={(peso) => setAcepta({ ...acepta, peso })}>
                            <TextoPermisoPeso />
                          </Casilla>
                          <p className="ayuda">Si no marcas la del peso, esos datos no se traen y tu meta queda con el mismo número.</p>
                        </>
                      )}
                    </section>
                  )}
                  {!plan.deUna && <ComoTraerlo plan={plan} modo={modo} alCambiar={setModo} />}
                </>
              )}
            </>
          )}

          {paso === '3-hecho' && leido && (
            <>
              <section className="tarjeta comienzo">
                <span className="ficha">
                  <Icono nombre="listo" tamano={34} grosor={2.8} />
                </span>
                <h2>Tus datos ya están aquí</h2>
                {leido.de !== 'copia' && (
                  <p>No borres {leido.de === 'avocado' ? 'Avocado' : 'Mis Finanzas'} todavía. Usa esta app unas semanas y compara de vez en cuando.</p>
                )}
              </section>
              <Totales aqui={aqui} modulos={trae} hoy={hoy} />
            </>
          )}
        </div>
      </main>

      <footer className="pie-fijo">
        {paso === '1-escoger' && (
          <>
            <button type="button" className={como === 'seCerro' ? 'boton boton-suave' : 'boton'} onClick={escoger}>
              Escoger el archivo
            </button>
            <button type="button" className={como === 'seCerro' ? 'boton' : 'boton boton-suave'} onClick={deOtraForma}>
              Abrir de otra forma
            </button>
          </>
        )}
        {paso === '2-revisar' && plan && (
          <>
            {plan.yaEstaTodo ? (
              <button type="button" className="boton" onClick={irAVer}>
                {ver}
              </button>
            ) : (
              <button type="button" className="boton" onClick={traerlo}>
                {plan.deUna ? 'Traer estos datos' : modo === 'juntar' ? 'Agregar lo que falta' : 'Dejar solo lo del archivo'}
              </button>
            )}
            <button type="button" className="boton boton-suave" onClick={escoger}>
              Escoger otro archivo
            </button>
          </>
        )}
        {paso === '3-hecho' && (
          <>
            <button type="button" className="boton" onClick={irAVer}>
              {ver}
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

const TITULO: Record<Fuente, string> = {
  copia: 'Esto trae la copia',
  'mis-finanzas': 'Esto trae tu copia de Mis Finanzas',
  avocado: 'Esto trae tu copia de Avocado',
};

function LoQueTrae({ leido, plan, danado, hoy }: { leido: Leido; plan: Plan; danado: string[]; hoy: string }) {
  return (
    <section className="tarjeta">
      <h2>{TITULO[leido.de]}</h2>
      {leido.creada && <p className="suave">Hecha el {momento(leido.creada, hoy)}</p>}
      {plan.partes.map(({ m }) => (
        <Fragment key={m.id}>
          {plan.partes.length > 1 && <h3>{m.nombre}</h3>}
          <Comparar filas={[...(m.conNombre && leido.nombre ? [['Nombre', leido.nombre] as [string, string]] : []), ...m.filas(leido[m.id]!.datos, hoy)]} />
        </Fragment>
      ))}
      {leido.de === 'mis-finanzas' && (
        <p className="ayuda">Compáralo con Mis Finanzas: el saldo está en Inicio, y el número de movimientos, al final de Ajustes.</p>
      )}
      {danado.length > 0 && (
        <p className="error" role="alert">
          Una parte del archivo está dañada y no se puede traer: {enLista(danado)}. Lo demás está bien.
        </p>
      )}
    </section>
  );
}

function ComoTraerlo({ plan: { partes }, modo, alCambiar }: { plan: Plan; modo: Modo; alCambiar: (m: Modo) => void }) {
  const nuevo = partes.flatMap(({ m, junta }) => m.loNuevo(junta));
  const distintos = partes.reduce((n, p) => n + p.junta.distintos, 0);
  /** Cuánto hay anotado en cada módulo, en pocas palabras. */
  const loAnotado = (de: 'aqui' | 'archivo') => enLista(partes.map((p) => p.m.cuanto(p[de])));
  const comoQueda = (datos: (p: PlanModulo) => unknown) => partes.map((p) => p.m.comoQueda?.(datos(p)) ?? '').join('');
  const seQueda = partes.flatMap((p) => p.m.seQueda?.(p.aqui, p.archivo) || []);
  return (
    <section className="tarjeta">
      <h2>Aquí ya hay datos. ¿Qué hacemos con ellos?</h2>
      <Escoger
        etiqueta="Qué hacer con los datos de aquí"
        valor={modo}
        alCambiar={alCambiar}
        opciones={[
          {
            valor: 'juntar',
            titulo: 'Agregar lo que falta',
            detalle: (
              <>
                {nuevo.length ? `El archivo agrega ${enLista(nuevo)}. ` : 'El archivo no trae nada nuevo. '}
                Lo que ya tienes aquí no cambia.
                {comoQueda((p) => p.junta.datos)}
                {distintos > 0 && (
                  <em>
                    {cuantos(distintos, 'cosa está distinta', 'cosas están distintas')} en los dos lados: se {distintos === 1 ? 'queda' : 'quedan'} como aquí.
                  </em>
                )}
              </>
            ),
          },
          {
            valor: 'reemplazar',
            titulo: 'Dejar solo lo del archivo',
            detalle: `Quita lo que hay aquí (${loAnotado('aqui')}) y deja lo del archivo (${loAnotado('archivo')}).${comoQueda((p) => p.archivo)}${seQueda.map((x) => ` ${x}`).join('')}`,
          },
        ]}
      />
    </section>
  );
}

function Totales({ aqui, modulos, hoy }: { aqui: DatosModulos; modulos: readonly Modulo[]; hoy: string }) {
  return modulos.map((m) => (
    <section className="tarjeta" key={m.id}>
      <h2>{m.nombre}</h2>
      <Comparar filas={m.filas(aqui[m.id], hoy)} />
    </section>
  ));
}
