/* Copia de src/modulos/habitos/hojas/HojaSembrar.tsx con lo de dejar: solo para el boceto. */
import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { cuantos } from '../../src/base/formato';
import { vibrar } from '../../src/piezas/avisos';
import Hoja from '../../src/piezas/Hoja';
import Icono from '../../src/piezas/Icono';
import Segmento from '../../src/piezas/Segmento';
import Flor, { type CualFlor } from '../../src/modulos/dibujos/Flor';
import { nuevoHabito, sembrar, type LoSuyo } from '../../src/modulos/habitos/cambios';
import { useHabitos, useSolos } from '../../src/modulos/habitos/contexto';
import { RATOS } from '../../src/modulos/habitos/cuentas';
import { entender } from '../../src/modulos/habitos/entender';
import { ConQue, sinVacia } from './HojaHueco';
import { Aro, IconoHueco } from './Hueco';
import { activos, DE_SIEMPRE, nombreDelHueco, pareceDejar, TOPE, type Hueco } from './huecos';
import { floresLibres } from '../../src/modulos/habitos/flores';
import { Propuestas } from '../../src/modulos/habitos/Hoy';
import Redondel from '../../src/modulos/habitos/Redondel';
import { cuando, deCuantas, deUnirlo, DIAS, esDeVasos, LETRAS } from '../../src/modulos/habitos/textos';
import { MAX_META, TODOS_LOS_DIAS, type Habito } from '../../src/modulos/habitos/tipos';

export type Modo = 'sembrar' | 'dejar';

interface PropsNuevo {
  modo?: Modo;
  texto?: string;
  huecos: readonly Hueco[];
  alDejar: (h: Pick<Hueco, 'nombre' | 'tapa'>) => void;
  alCerrar: () => void;
}

/** Uno nuevo, para sembrar o para dejar: se escribe como se dice y se ve cómo va a quedar. */
export default function HojaNuevo({ modo: empieza = 'sembrar', texto: yaDice = '', huecos, alDejar, alCerrar }: PropsNuevo) {
  const [modo, setModo] = useState<Modo>(empieza);
  const [tapa, setTapa] = useState<Hueco['tapa']>(null);
  const dejar = modo === 'dejar';
  const lleno = dejar && activos(huecos).length >= TOPE;
  const { datos, hoy, cambiar, ir } = useHabitos();
  const solos = useSolos();
  const [texto, setTexto] = useState(yaDice);
  /** Lo que se escoge tocando manda sobre lo que se entendió. */
  const [escogido, setEscogido] = useState<Partial<LoSuyo>>({});
  const [flores] = useState(() => floresLibres(datos));
  const campo = useRef<HTMLInputElement>(null);
  const dicho = entender(texto);
  // El agua y el ejercicio quedan listos aunque el otro módulo todavía no esté: si se agrega después, ya se marcan allá.
  const suyo: LoSuyo | null = dicho && { ...dicho, ...flores[0], ...escogido, solo: escogido.solo ?? (dicho.solo !== 'gastos' || solos.includes('gastos') ? dicho.solo : '') };
  /** Dos toques seguidos siembran uno solo. */
  const guardando = useRef(false);
  const guardar = async () => {
    if (!suyo || lleno) return campo.current?.focus();
    if (dejar) return alDejar({ nombre: nombreDelHueco(texto), tapa: sinVacia(tapa) });
    if (guardando.current) return;
    guardando.current = true;
    if (!(await cambiar((d) => sembrar(d, nuevoHabito(suyo, hoy))))) return void (guardando.current = false);
    vibrar();
    ir('hoy');
    alCerrar();
  };
  /** Lo que se toca mientras se escribe no cierra el teclado. */
  const sigueEscribiendo = (e: MouseEvent) => e.preventDefault();
  return (
    <Hoja
      titulo={dejar ? '¿Qué quieres dejar?' : '¿Qué quieres hacer?'}
      clase="modulo-habitos h-hoja-sembrar"
      alCerrar={alCerrar}
      foco={yaDice ? undefined : campo}
      aMedias={texto.trim() !== ''}
      pie={
        <form
          className="h-escribir"
          onSubmit={(e) => {
            e.preventDefault();
            guardar();
          }}
        >
          <input
            ref={campo}
            type="text"
            aria-label={dejar ? 'Qué quieres dejar' : 'Qué quieres hacer'}
            placeholder={dejar ? 'Celular en la cama' : 'Leer 20 minutos de noche'}
            disabled={lleno}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={120}
            autoComplete="off"
            autoCapitalize="sentences"
            enterKeyHint="done"
          />
          <button type="submit" disabled={!suyo || lleno} onMouseDown={sigueEscribiendo} aria-label={dejar ? 'Empezar a dejarlo' : 'Sembrar'}>
            <Icono nombre="listo" tamano={26} grosor={2.8} />
          </button>
        </form>
      }
    >
      <Segmento
        etiqueta="Qué clase de hábito"
        opciones={[
          { valor: 'sembrar', texto: 'Para sembrar' },
          { valor: 'dejar', texto: 'Para dejar' },
        ]}
        valor={modo}
        alCambiar={setModo}
      />
      {!dejar && pareceDejar(texto) && (
        <button type="button" className="hu-pasalo" onMouseDown={sigueEscribiendo} onClick={() => setModo('dejar')}>
          <IconoHueco />
          <span>
            Eso parece algo para dejar. <b>Pasarlo a «Para dejar»</b>
          </span>
        </button>
      )}
      {lleno ? (
        <p className="ayuda">Ya estás dejando {TOPE} cosas a la vez. Cuando selles una, sigues con otra.</p>
      ) : dejar ? (
        nombreDelHueco(texto) ? (
          <>
            <div aria-live="polite">
              <p className="ayuda">Así va a quedar:</p>
              <div className="h-queda">
                <Aro nombre={nombreDelHueco(texto)} va={0} />
                <span className="fila-texto">
                  <span className="fila-titulo">{nombreDelHueco(texto)}</span>
                  <span className="fila-nota">Empiezas hoy. Marcas solo si caes</span>
                </span>
              </div>
            </div>
            <ConQue tapa={tapa} alCambiar={setTapa} />
          </>
        ) : (
          <div>
            <p className="ayuda">Escribe lo que haces y ya no quieres hacer. O toca uno para empezar:</p>
            <div className="opciones" role="group" aria-label="Para empezar">
              {DE_SIEMPRE.filter((x) => !activos(huecos).some((h) => h.nombre === x)).slice(0, 8).map((x) => (
                <button type="button" key={x} className="opcion" onClick={() => setTexto(x)}>
                  <Icono nombre="mas" tamano={16} grosor={3} />
                  {x}
                </button>
              ))}
            </div>
          </div>
        )
      ) : suyo ? (
        <Escoger
          suyo={suyo}
          alCambiar={(x) => setEscogido((y) => ({ ...y, ...x }))}
          flores={flores}
          sePuedeSolo={dicho!.solo !== '' && solos.includes(dicho!.solo) ? dicho!.solo : ''}
          arriba={
            <div aria-live="polite">
              <p className="ayuda">Así va a quedar:</p>
              <AsiQueda suyo={suyo} />
            </div>
          }
        />
      ) : (
        <div>
          <p className="ayuda">Escríbelo como lo dirías, con la hora o los días si quieres. O toca uno para empezar:</p>
          <Propuestas datos={datos} cuantas={8} alEscoger={setTexto} />
        </div>
      )}
    </Hoja>
  );
}

function AsiQueda({ suyo }: { suyo: LoSuyo }) {
  return (
    <div className="h-queda">
      <Redondel h={suyo} hecho={false} />
      <span className="fila-texto">
        <span className="fila-titulo">{suyo.nombre}</span>
        <span className="fila-nota">
          {cuando(suyo, suyo.rato)}
          {suyo.meta > 1 && `, ${deCuantas(suyo, suyo.meta)}`}
        </span>
      </span>
      <span className="h-queda-flor" key={suyo.forma + suyo.color}>
        <Flor forma={suyo.forma} color={suyo.color} />
      </span>
    </div>
  );
}

interface PropsEscoger {
  suyo: LoSuyo;
  alCambiar: (x: Partial<LoSuyo>) => void;
  flores: readonly CualFlor[];
  /** Lo que otro módulo puede marcar solo */
  sePuedeSolo: Habito['solo'];
  arriba: ReactNode;
}

/** Cada cuánto, su flor, en qué momento y cuántas veces. */
function Escoger({ suyo, alCambiar, flores, sePuedeSolo, arriba }: PropsEscoger) {
  const { dias, veces, meta } = suyo;
  const [porDias, setPorDias] = useState(false);
  const modo = veces ? 'veces' : porDias || dias.length < 7 ? 'dias' : 'todos';
  const escoger = (m: typeof modo) => {
    setPorDias(m === 'dias');
    alCambiar(m === 'veces' ? { dias: [], veces: veces || 3 } : { dias: dias.length && m === 'dias' ? dias : [...TODOS_LOS_DIAS], veces: 0 });
  };
  /** Sin ningún día no hay hábito: el último no se deja quitar. */
  const ponerDia = (n: number) => {
    const quedan = TODOS_LOS_DIAS.filter((x) => (x === n ? !dias.includes(n) : dias.includes(x)));
    if (quedan.length) alCambiar({ dias: quedan });
  };
  const pildora = (texto: string, si: boolean, alTocar: () => void) => (
    <button type="button" className="opcion" aria-pressed={si} onClick={alTocar}>
      {texto}
    </button>
  );
  const vasos = esDeVasos(suyo);
  const unir = sePuedeSolo && deUnirlo(sePuedeSolo, suyo.nombre);
  /** El ejercicio de un día se marca una sola vez, aquí o en Salud. */
  const unaSola = sePuedeSolo === 'ejercicio' && suyo.solo === 'ejercicio';
  return (
    <>
      {arriba}
      {unir && (
        <label className="interruptor h-solo">
          <span>
            {unir.titulo}
            <small>{unir.dice}</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={suyo.solo !== ''}
            onChange={(e) => alCambiar({ solo: e.target.checked ? sePuedeSolo : '', ...(sePuedeSolo === 'ejercicio' && { meta: 1 }) })}
          />
        </label>
      )}
      <div>
        <h3>Cada cuánto</h3>
        <div className="opciones" role="group" aria-label="Cada cuánto">
          {pildora('Todos los días', modo === 'todos', () => escoger('todos'))}
          {pildora('Escoger días', modo === 'dias', () => escoger('dias'))}
          {pildora('Unas veces por semana', modo === 'veces', () => escoger('veces'))}
        </div>
        {modo === 'dias' && (
          <div className="h-siete" role="group" aria-label="Qué días">
            {LETRAS.map((l, i) => (
              <button type="button" key={i} aria-pressed={dias.includes(i)} onClick={() => ponerDia(i)} aria-label={DIAS[i]}>
                <span>{l}</span>
              </button>
            ))}
          </div>
        )}
        {modo === 'veces' && <Paso valor={veces} desde={1} hasta={6} alCambiar={(n) => alCambiar({ veces: n })} dice={cuantos(veces, 'vez por semana', 'veces por semana')} que="veces por semana" />}
      </div>
      <div>
        <h3>Su flor</h3>
        <div className="filtros h-flores" role="group" aria-label="Su flor">
          {flores.map((f) => (
            <button type="button" key={f.forma + f.color} aria-pressed={f.forma === suyo.forma && f.color === suyo.color} onClick={() => alCambiar(f)} aria-label={`${NOMBRE_FORMA[f.forma]} ${f.color}`}>
              <Flor {...f} />
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3>En qué momento</h3>
        <div className="opciones" role="group" aria-label="En qué momento">
          {RATOS.map((r) => (
            <button type="button" key={r.id} className="opcion" aria-pressed={suyo.rato === r.id} onClick={() => alCambiar({ rato: r.id })}>
              <Icono nombre={r.icono} tamano={18} />
              {r.nombre}
            </button>
          ))}
        </div>
      </div>
      {!unaSola && (
        <div>
          <h3>{vasos ? 'Cuántos vasos al día' : 'Cuántas veces al día'}</h3>
          <Paso valor={meta} desde={1} hasta={MAX_META} alCambiar={(n) => alCambiar({ meta: n })} dice={deCuantas(suyo, meta)} que={vasos ? 'vasos' : 'veces'} />
        </div>
      )}
    </>
  );
}

const NOMBRE_FORMA: Record<CualFlor['forma'], string> = { corazon: 'Flor de corazones', cinco: 'Flor de cinco pétalos', sol: 'Girasol', estrella: 'Estrella', margarita: 'Margarita' };

/** Menos, cuántas, más. */
function Paso({ valor, desde, hasta, alCambiar, dice, que }: { valor: number; desde: number; hasta: number; alCambiar: (n: number) => void; dice: string; que: string }) {
  return (
    <div className="h-contar h-contar-suave">
      <button type="button" onClick={() => alCambiar(valor - 1)} disabled={valor <= desde} aria-label={`Menos ${que}`}>
        <Icono nombre="menos" grosor={2.6} />
      </button>
      <p aria-live="polite">
        <span key={valor}>{dice}</span>
      </p>
      <button type="button" onClick={() => alCambiar(valor + 1)} disabled={valor >= hasta} aria-label={`Más ${que}`}>
        <Icono nombre="mas" grosor={2.6} />
      </button>
    </div>
  );
}
