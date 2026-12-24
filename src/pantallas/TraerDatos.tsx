import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArchivoNoSirve, conPermiso, devolver, faltaPermiso, leerArchivo, MAX_ARCHIVO, planear, traer, useDatosDeAqui, type DatosModulos, type Leido, type Modo, type Plan,
} from '../base/copia';
import { momento } from '../base/fechas';
import { cuantos, dinero, enLista } from '../base/formato';
import { useGiro } from '../base/movimiento';
import { useHoy } from '../base/useHoy';
import * as traerA from '../modulos/alimentacion/paraTraer';
import { AvisoSalud, FALTA_PERMISO, TextoPermisoPeso } from '../modulos/alimentacion/Permiso';
import { modulo, type IdModulo } from '../modulos/catalogo';
import { totales } from '../modulos/finanzas/cuentas';
import * as traerF from '../modulos/finanzas/paraTraer';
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

const VER: Record<IdModulo, string> = { finanzas: 'Ver mis finanzas', alimentacion: 'Ver mi diario' };

interface Props {
  /** Desde dónde se quiere traer, si ya se sabe */
  fuente: Fuente;
  alVolver: () => void;
  /** Al terminar: a un módulo, o a Inicio si el archivo traía varios */
  alVer: (id: IdModulo | null) => void;
}

export default function TraerDatos({ fuente: inicial, alVolver, alVer }: Props) {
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

  const abrir = async (f: File | undefined) => {
    if (!f) return;
    setError('');
    try {
      if (f.size > MAX_ARCHIVO) throw new ArchivoNoSirve('Ese archivo es demasiado grande para ser una copia.');
      const l = leerArchivo(await f.text());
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
  const escoger = () => archivo.current?.click();

  const falta = leido && !hecho ? faltaPermiso(aqui.alimentacion, leido) : { comida: false, peso: false };
  const conPeso = !falta.peso || acepta.peso;
  /** El archivo como quedaría guardado: sin el peso, si no se dio ese permiso. */
  const listo = useMemo(() => leido && conPermiso(leido, conPeso, new Date().toISOString()), [leido, conPeso]);
  const { finanzas, alimentacion } = aqui;
  const plan = useMemo(() => (listo && !hecho ? planear({ finanzas, alimentacion }, listo) : null), [listo, hecho, finanzas, alimentacion]);

  const danado = leido ? [...(leido.finanzas ? traerF.loDanado(leido.finanzas.descartados) : []), ...(leido.alimentacion ? traerA.loDanado(leido.alimentacion.descartados) : [])] : [];
  const trae = (['finanzas', 'alimentacion'] as const).filter((m) => leido?.[m]);
  const destino = trae.length === 1 ? trae[0] : null;
  const ver = destino ? VER[destino] : 'Ir a Inicio';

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
          accept=".json,.txt,application/json,text/plain"
          onChange={(e) => {
            abrir(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <div className="pila" key={paso} data-giro={giro}>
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
          <button type="button" className="boton" onClick={escoger}>
            Escoger el archivo
          </button>
        )}
        {paso === '2-revisar' && plan && (
          <>
            {plan.yaEstaTodo ? (
              <button type="button" className="boton" onClick={() => alVer(destino)}>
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
            <button type="button" className="boton" onClick={() => alVer(destino)}>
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
  const varios = plan.finanzas && leido.alimentacion;
  return (
    <section className="tarjeta">
      <h2>{TITULO[leido.de]}</h2>
      {leido.creada && <p className="suave">Hecha el {momento(leido.creada, hoy)}</p>}
      {plan.finanzas && (
        <>
          {varios && <h3>Finanzas</h3>}
          <Comparar filas={traerF.filasTotales(plan.finanzas.archivo, hoy)} />
        </>
      )}
      {leido.alimentacion && (
        <>
          {varios && <h3>Alimentación</h3>}
          <Comparar filas={[...(leido.nombre ? [['Nombre', leido.nombre] as [string, string]] : []), ...traerA.filasTotales(leido.alimentacion.datos, hoy)]} />
        </>
      )}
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

/** Cuánto hay anotado en cada módulo, en pocas palabras. */
const loAnotado = (f: number | undefined, a: number | undefined) =>
  enLista([...(f === undefined ? [] : [cuantos(f, 'movimiento', 'movimientos')]), ...(a === undefined ? [] : [cuantos(a, 'alimento anotado', 'alimentos anotados')])]);

function ComoTraerlo({ plan: { finanzas: f, alimentacion: a }, modo, alCambiar }: { plan: Plan; modo: Modo; alCambiar: (m: Modo) => void }) {
  const nuevo = [...(f ? traerF.loNuevo(f.junta.nuevos) : []), ...(a ? traerA.loNuevo(a.junta.nuevos) : [])];
  const distintos = (f?.junta.distintos ?? 0) + (a?.junta.distintos ?? 0);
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
                {f && ` El saldo queda en ${dinero(f.juntos.saldo)}.`}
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
            detalle: `Quita lo que hay aquí (${loAnotado(f?.aqui.movimientos, a?.aqui.registros)}) y deja lo del archivo (${loAnotado(f?.archivo.movimientos, a?.archivo.registros)}).${
              f ? ` El saldo queda en ${dinero(f.archivo.saldo)}.` : ''
            }`,
          },
        ]}
      />
    </section>
  );
}

function Totales({ aqui, modulos, hoy }: { aqui: DatosModulos; modulos: readonly IdModulo[]; hoy: string }) {
  return modulos.map((m) => (
    <section className="tarjeta" key={m}>
      <h2>{modulo(m).nombre}</h2>
      <Comparar filas={m === 'finanzas' ? traerF.filasTotales(totales(aqui.finanzas), hoy) : traerA.filasTotales(aqui.alimentacion, hoy)} />
    </section>
  ));
}
