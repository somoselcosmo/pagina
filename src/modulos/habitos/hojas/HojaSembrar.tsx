import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { cuantos, limpiar } from '../../../base/formato';
import { vibrar } from '../../../piezas/avisos';
import { CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import Pie from '../../../piezas/Pie';
import Segmento from '../../../piezas/Segmento';
import { useCartelera } from '../../cartelera';
import Flor, { type CualFlor } from '../../dibujos/Flor';
import { cambiarHabito, dejar, nuevoHabito, nuevoHueco, quitarHabito, sembrar, type LoSuyo } from '../cambios';
import { useHabitos, useSolos } from '../contexto';
import { planActual, RATOS } from '../cuentas';
import { conSuMeta, metaQueCambia } from '../enLosDos';
import { entender } from '../entender';
import { floresLibres } from '../flores';
import { Propuestas } from '../Hoy';
import { Aro } from '../Huecos';
import { activos, esElMismo, nombreDelHueco, PARA_DEJAR, pareceDejar, TOPE } from '../losHuecos';
import { cuando, deCuantas, deUnirlo, DIAS, esDeVasos, LETRAS } from '../textos';
import { LARGO, MAX_META, TODOS_LOS_DIAS, type Habito, type Hueco } from '../tipos';
import ConQue, { enLimpio } from './ConQue';
import { DibujosParaEscoger, SuDibujo } from './SuDibujo';

type Modo = 'sembrar' | 'dejar';
const MODOS = [
  { valor: 'sembrar', texto: 'Para sembrar' },
  { valor: 'dejar', texto: 'Para dejar' },
] as const;

/** Uno nuevo, para sembrar o para dejar: se escribe como se dice y se ve cómo va a quedar. */
export function HojaSembrar({ texto: yaDice = '', modo: empieza = 'sembrar', alCerrar }: { texto?: string; modo?: Modo; alCerrar: () => void }) {
  const { datos, hoy, cambiar, ir } = useHabitos();
  const solos = useSolos();
  const [modo, setModo] = useState<Modo>(empieza);
  const [texto, setTexto] = useState(yaDice);
  /** Lo que se escoge tocando manda sobre lo que se entendió. */
  const [escogido, setEscogido] = useState<Partial<LoSuyo>>({});
  const [flores] = useState(() => floresLibres(datos));
  const [dibujos, setDibujos] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const dicho = entender(texto);
  // El agua, el ejercicio y el sueño quedan listos aunque el otro módulo todavía no esté: si se agrega después, ya se marcan allá.
  // El de dormir se marca al anotar la noche, por la mañana.
  const suyo: LoSuyo | null = dicho && { ...dicho, ...flores[0], ...(dicho.solo === 'sueno' && solos.includes('sueno') && { rato: 'manana' }), ...escogido, solo: escogido.solo ?? (dicho.solo !== 'gastos' || solos.includes('gastos') ? dicho.solo : '') };
  const paraDejar = modo === 'dejar';
  const [tapa, setTapa] = useState<Hueco['tapa']>(null);
  const dejando = activos(datos.huecos);
  const lleno = paraDejar && dejando.length >= TOPE;
  const hueco = paraDejar && !lleno ? nombreDelHueco(texto) : '';
  const yaEsta = dejando.some((h) => esElMismo(h.nombre, hueco));
  const sirve = paraDejar ? hueco !== '' && !yaEsta : !!suyo;
  /** Dos toques seguidos siembran uno solo. */
  const guardando = useRef(false);
  const guardar = async () => {
    if (!sirve || !suyo) return campo.current?.focus();
    if (guardando.current) return;
    guardando.current = true;
    if (!(await cambiar((d) => (paraDejar ? dejar(d, nuevoHueco({ nombre: hueco, tapa: enLimpio(tapa) }, hoy)) : sembrar(d, nuevoHabito(suyo, hoy)))))) return void (guardando.current = false);
    if (!paraDejar) await conSuMeta(suyo).catch(console.error);
    vibrar();
    ir('hoy');
    alCerrar();
  };
  /** Lo que se toca mientras se escribe no cierra el teclado. */
  const sigueEscribiendo = (e: MouseEvent) => e.preventDefault();
  return (
    <Hoja
      titulo={paraDejar ? '¿Qué quieres dejar?' : '¿Qué quieres hacer?'}
      clase={`modulo-habitos h-hoja-sembrar${texto.trim() ? ' h-escrito' : ''}`}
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
            aria-label={paraDejar ? 'Qué quieres dejar' : 'Qué quieres hacer'}
            placeholder={paraDejar ? 'Celular en la cama' : 'Leer 20 minutos de noche'}
            disabled={lleno}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={120}
            autoComplete="off"
            autoCapitalize="sentences"
            enterKeyHint="done"
          />
          <button type="submit" disabled={!sirve} onMouseDown={sigueEscribiendo} aria-label={paraDejar ? 'Empezar a dejarlo' : 'Sembrar'}>
            <Icono nombre="listo" tamano={26} grosor={2.8} />
          </button>
        </form>
      }
    >
      <Segmento etiqueta="Qué clase de hábito" opciones={MODOS} valor={modo} alCambiar={setModo} />
      {!paraDejar && pareceDejar(texto) && (
        <button type="button" className="hu-pasalo" onMouseDown={sigueEscribiendo} onClick={() => setModo('dejar')}>
          <Icono nombre="hueco" />
          <span>
            Eso parece algo para dejar. <b>Pasarlo a «Para dejar»</b>
          </span>
        </button>
      )}
      {lleno ? (
        <p className="ayuda">Ya estás dejando {TOPE} cosas a la vez. Cuando selles una, sigues con otra.</p>
      ) : paraDejar ? (
        hueco ? (
          <>
            <div aria-live="polite">
              <p className="ayuda">{yaEsta ? 'Ese ya lo estás dejando:' : 'Así va a quedar:'}</p>
              <div className="h-queda">
                <Aro nombre={hueco} sello={0} />
                <span className="fila-texto">
                  <span className="fila-titulo">{hueco}</span>
                  <span className="fila-nota">{yaEsta ? 'Está en tu lista, en Hoy' : 'Empiezas hoy. Marcas solo si caes'}</span>
                </span>
              </div>
            </div>
            {!yaEsta && <ConQue tapa={tapa} alCambiar={setTapa} />}
          </>
        ) : (
          <div>
            <p className="ayuda">Escribe lo que haces y ya no quieres hacer. O toca uno para empezar:</p>
            <div className="opciones" role="group" aria-label="Para empezar">
              {PARA_DEJAR.filter((x) => !dejando.some((h) => esElMismo(h.nombre, x)))
                .slice(0, 8)
                .map((x) => (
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
            <div>
              <div aria-live="polite">
                <p className="ayuda">Así va a quedar:</p>
                <AsiQueda suyo={suyo} abierto={dibujos} alTocar={() => setDibujos(!dibujos)} />
              </div>
              {dibujos && <DibujosParaEscoger h={suyo} alEscoger={(icono) => (setEscogido((y) => ({ ...y, icono })), setDibujos(false))} />}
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

/** Cambiar uno que ya está sembrado. Lo que ya se cumplió no se toca. */
export function HojaCambiar({ h, alCerrar }: { h: Habito; alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useHabitos();
  const solos = useSolos();
  const { dias, veces, meta } = planActual(h);
  const [dibujos, setDibujos] = useState(false);
  const [suyo, setSuyo] = useState<LoSuyo>({ nombre: h.nombre, rato: h.rato, forma: h.forma, color: h.color, icono: h.icono, solo: h.solo, dias, veces, meta });
  const [flores] = useState(() => floresLibres(datos, h));
  const poner = (x: Partial<LoSuyo>) => setSuyo((y) => ({ ...y, ...x }));
  const podria = h.solo || entender(suyo.nombre)?.solo || '';
  const guardar = async () => {
    const nombre = limpiar(suyo.nombre) || h.nombre;
    if (!(await cambiar((d) => cambiarHabito(d, h.id, { ...suyo, nombre }, hoy)))) return;
    await conSuMeta({ ...suyo, nombre }).catch(console.error);
    alCerrar();
  };
  return (
    <Hoja
      titulo={`Cambiar ${h.nombre}`}
      clase="modulo-habitos h-hoja-cambiar"
      alCerrar={alCerrar}
      cabeza={
        <div>
          <h2>Cambiar</h2>
        </div>
      }
      pie={<Pie texto="Guardar" alGuardar={guardar} eliminar={{ etiqueta: 'Quitar este hábito', accion: () => cambiar((d) => quitarHabito(d, h.id, hoy), `Quitaste ${h.nombre}`) }} />}
    >
      <Escoger
        suyo={suyo}
        alCambiar={poner}
        flores={flores}
        sePuedeSolo={podria && (solos.includes(podria) || h.solo) ? podria : ''}
        arriba={
          <div>
            <div className="h-nombre">
              <SuDibujo h={suyo} abierto={dibujos} alTocar={() => setDibujos(!dibujos)} />
              <CampoTexto etiqueta="Nombre" valor={suyo.nombre} alCambiar={(nombre) => poner({ nombre })} maximo={LARGO.nombre} />
            </div>
            {dibujos && <DibujosParaEscoger h={suyo} alEscoger={(icono) => (poner({ icono }), setDibujos(false))} />}
          </div>
        }
      />
    </Hoja>
  );
}

function AsiQueda({ suyo, abierto, alTocar }: { suyo: LoSuyo; abierto: boolean; alTocar: () => void }) {
  return (
    <div className="h-queda">
      <SuDibujo h={suyo} abierto={abierto} alTocar={alTocar} />
      <span className="fila-texto">
        <span className="fila-titulo">{suyo.nombre}</span>
        <span className="fila-nota">
          {cuando(suyo, suyo.rato, suyo.solo)}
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
  const deAlla = useCartelera('metaDeSueno');
  const unir = sePuedeSolo && deUnirlo(sePuedeSolo, suyo.nombre, deAlla?.[0] && { meta: deAlla[0], cambia: metaQueCambia(suyo, deAlla) });
  /** El ejercicio de un día, o la noche, se marca una sola vez, aquí o en Salud. */
  const unaSola = (sePuedeSolo === 'ejercicio' || sePuedeSolo === 'sueno') && suyo.solo === sePuedeSolo;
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
            onChange={(e) => alCambiar({ solo: e.target.checked ? sePuedeSolo : '', ...(sePuedeSolo !== 'agua' && sePuedeSolo !== 'gastos' && { meta: 1 }) })}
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
