import { useRef, useState, type FormEvent } from 'react';
import { ajustes, LARGO_NOMBRE, leerNombre } from '../../base/ajustes';
import { porciento } from '../../base/formato';
import { useCapa } from '../../base/useCapa';
import { useGuardar } from '../../piezas/avisos';
import { aceptar, aceptarPeso, ponerCuerpo, ponerMetaAMano } from './cambios';
import { ajuste, calcular, edad, MAYOR_DE_EDAD, pesoDe, repartir } from './cuentas';
import { alimentacion } from './datos';
import HojaMeta from './HojaMeta';
import Icono from './Icono';
import { RUTA_AGUACATE } from './MedidorAguacate';
import MetaMacros from './MetaMacros';
import { redondo } from './porciones';
import {
  ACTIVIDADES, AYUDA_EJERCICIO, fechaPorDefecto, ListaOpciones, OBJETIVOS, OPCIONES_SEXO, opcionesRitmo, PESO_INICIAL, PREGUNTA_EJERCICIO, PREGUNTA_OBJETIVO,
  PREGUNTA_RITMO, SelectorAltura, SelectorFecha, SelectorPeso,
} from './selectores';
import type { Cuerpo, DatosAlimentacion, Objetivo, Sexo } from './tipos';

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  /** Solo las preguntas de la meta: quien ya usa el módulo sin haber dado los datos de su cuerpo */
  soloMeta?: boolean;
  /** Ya quedó guardado */
  alTerminar?: () => void;
  alSalir: () => void;
  alTraer: () => void;
}

type Borrador = Partial<Cuerpo> & Pick<Cuerpo, 'nacimiento' | 'alturaCm' | 'pesoKg'> & { nombre: string };

const PASOS = ['inicio', 'nombre', 'sexo', 'nacimiento', 'altura', 'peso', 'actividad', 'objetivo', 'ritmo', 'resumen'] as const;
type Paso = (typeof PASOS)[number];

/** Desde dónde empiezan las ruedas, para que haya que girarlas poco. */
const INICIALES: Record<Sexo, { alturaCm: number; pesoKg: number }> = {
  mujer: { alturaCm: 160, pesoKg: 60 },
  hombre: { alturaCm: 172, pesoKg: 70 },
};

/** El comienzo, paso a paso: una pregunta por pantalla y al final la meta. */
export default function Bienvenida({ datos, hoy, soloMeta = false, alTerminar, alSalir, alTraer }: Props) {
  const guardar = useGuardar();
  const [paso, setPaso] = useState(0);
  /** Para que el paso entre desde la izquierda cuando se retrocede */
  const [atras, setAtras] = useState(false);
  const [aMano, setAMano] = useState(false);
  const pesaba = pesoDe(datos, hoy);
  const [b, setB] = useState<Borrador>(() => ({
    nombre: ajustes.valor().nombre, nacimiento: fechaPorDefecto(hoy), alturaCm: 168, pesoKg: pesaba ?? PESO_INICIAL,
  }));
  const tocado = useRef({ altura: false, peso: pesaba !== null });

  // El paso del ritmo solo sale para subir de peso. Va después del objetivo: los de antes no se mueven.
  const pasos = PASOS.filter((p) => !(soloMeta && (p === 'inicio' || p === 'nombre')) && !(p === 'ritmo' && b.objetivo !== 'subir'));
  const actual: Paso = pasos[paso];

  const retroceder = () => {
    if (paso === 0) return alSalir();
    setAtras(true);
    setPaso(paso - 1);
  };
  // El gesto «atrás» del celular retrocede un paso en vez de salir.
  useCapa(soloMeta || paso > 0, 'hoja', () => {
    retroceder();
    return paso > (soloMeta ? 0 : 1);
  });

  const { nombre, sexo, actividad, objetivo, ritmo } = b;
  const cuerpo: Cuerpo | null =
    sexo && actividad && objetivo
      ? { sexo, nacimiento: b.nacimiento, alturaCm: b.alturaCm, pesoKg: Math.round(b.pesoKg * 10) / 10, actividad, objetivo, ritmo: ritmo ?? 'despacio' }
      : null;
  const listo: Partial<Record<Paso, boolean>> = {
    sexo: !!sexo, nacimiento: edad(b.nacimiento, hoy) >= MAYOR_DE_EDAD, actividad: !!actividad, objetivo: !!objetivo, ritmo: !!ritmo,
  };
  const sirve = listo[actual] ?? true;

  /** Guarda el nombre y después lo demás: con eso se abre el diario. */
  const terminar = async (hacer: (d: DatosAlimentacion, ahora: string) => DatosAlimentacion) => {
    const ahora = new Date().toISOString();
    const quedo = await guardar(async () => {
      if (!soloMeta) await ajustes.cambiar((a) => ({ ...a, nombre: leerNombre(nombre) }));
      await alimentacion.cambiar((d) => hacer(d.permiso ? d : aceptar(d, ahora), ahora));
    });
    if (quedo) alTerminar?.();
  };

  const siguiente = (e: FormEvent) => {
    e.preventDefault();
    if (!sirve) return;
    if (actual === 'resumen') return void (cuerpo && terminar((d, ahora) => ponerCuerpo(aceptarPeso(d, ahora), cuerpo, hoy)));
    setAtras(false);
    setPaso(paso + 1);
  };

  /** Escoger una opción la marca y pasa sola al paso que sigue. */
  const elegir = (cambio: Partial<Borrador>) => {
    const deEntrada = cambio.sexo && INICIALES[cambio.sexo];
    setB((x) => ({
      ...x,
      ...(deEntrada && !tocado.current.altura && { alturaCm: deEntrada.alturaCm }),
      ...(deEntrada && !tocado.current.peso && { pesoKg: deEntrada.pesoKg }),
      ...cambio,
    }));
    setAtras(false);
    window.setTimeout(() => setPaso((p) => (p === paso ? p + 1 : p)), 220);
  };

  return (
    <form className="av-bienvenida" onSubmit={siguiente} noValidate aria-label={soloMeta ? 'Tu meta de calorías' : 'Tu perfil'}>
      <header className="av-bienvenida-cabeza">
        <button type="button" className="av-boton-icono" onClick={retroceder} aria-label={paso > 0 ? 'Paso anterior' : soloMeta ? 'Volver a Ajustes' : 'Volver a Inicio'}>
          <Icono nombre="atras" />
        </button>
        {actual !== 'inicio' && (
          <div className="av-pasos" role="progressbar" aria-label="Avance" aria-valuemin={0} aria-valuemax={pasos.length - 1} aria-valuenow={paso}>
            <div className="av-pasos-relleno" style={{ width: `${((paso + (soloMeta ? 1 : 0)) / (pasos.length - (soloMeta ? 0 : 1))) * 100}%` }} />
          </div>
        )}
      </header>

      <div className={`av-bienvenida-cuerpo av-paso-${actual} ${atras ? 'av-atras' : ''}`} key={actual}>
        {actual === 'inicio' && <Inicio />}

        {actual === 'nombre' && (
          <>
            <h1>¿Cómo te llamas?</h1>
            <p className="av-ayuda">Así te saludamos cada día.</p>
            <input
              className="av-campo av-campo-grande"
              autoFocus
              value={nombre}
              maxLength={LARGO_NOMBRE}
              autoComplete="given-name"
              autoCapitalize="words"
              enterKeyHint="next"
              aria-label="Tu nombre"
              placeholder="Tu nombre"
              onChange={(e) => setB({ ...b, nombre: e.target.value })}
            />
          </>
        )}

        {actual === 'sexo' && (
          <>
            <h1>¿Cuál es tu sexo?</h1>
            <p className="av-ayuda">Lo pide la fórmula: el cuerpo de una mujer y el de un hombre gastan energía distinto.</p>
            <ListaOpciones etiqueta="Sexo" opciones={OPCIONES_SEXO} valor={sexo} alElegir={(x) => elegir({ sexo: x })} />
          </>
        )}

        {actual === 'nacimiento' && (
          <>
            <h1>¿Cuándo naciste?</h1>
            <p className="av-ayuda">Con los años el cuerpo gasta menos energía.</p>
            <SelectorFecha valor={b.nacimiento} hoy={hoy} alCambiar={(nacimiento) => setB({ ...b, nacimiento })} />
          </>
        )}

        {actual === 'altura' && (
          <>
            <h1>¿Cuánto mides?</h1>
            <p className="av-ayuda">Gira la rueda hasta tu estatura.</p>
            <SelectorAltura
              valor={b.alturaCm}
              alCambiar={(alturaCm) => {
                tocado.current.altura = true;
                setB({ ...b, alturaCm });
              }}
            />
          </>
        )}

        {actual === 'peso' && (
          <>
            <h1>¿Cuánto pesas hoy?</h1>
            <p className="av-ayuda">Si no sabes el exacto, pon uno aproximado. Lo puedes cambiar después.</p>
            <SelectorPeso
              valor={b.pesoKg}
              alCambiar={(pesoKg) => {
                tocado.current.peso = true;
                setB({ ...b, pesoKg });
              }}
            />
          </>
        )}

        {actual === 'actividad' && (
          <>
            <h1>{PREGUNTA_EJERCICIO}</h1>
            <p className="av-ayuda">{AYUDA_EJERCICIO} Lo puedes cambiar cuando quieras en Ajustes.</p>
            <ListaOpciones etiqueta="Ejercicio" opciones={ACTIVIDADES} valor={actividad} alElegir={(x) => elegir({ actividad: x })} />
          </>
        )}

        {actual === 'objetivo' && (
          <>
            <h1>{PREGUNTA_OBJETIVO}</h1>
            <p className="av-ayuda">Con esto ajustamos cuánto comer cada día.</p>
            <ListaOpciones etiqueta="Objetivo" opciones={OBJETIVOS} valor={objetivo} alElegir={(x) => elegir({ objetivo: x })} />
          </>
        )}

        {actual === 'ritmo' && cuerpo && (
          <>
            <h1>{PREGUNTA_RITMO}</h1>
            <p className="av-ayuda">Lo puedes cambiar cuando quieras en Ajustes.</p>
            <ListaOpciones
              etiqueta="Ritmo"
              opciones={opcionesRitmo(calcular(cuerpo, cuerpo.pesoKg, hoy)!.gasto)}
              valor={ritmo}
              alElegir={(x) => elegir({ ritmo: x })}
            />
          </>
        )}

        {actual === 'resumen' && cuerpo && <Resumen nombre={leerNombre(nombre)} cuerpo={cuerpo} hoy={hoy} />}
      </div>

      <footer className="av-bienvenida-pie">
        <button type="submit" className="av-boton-principal" disabled={!sirve}>
          {actual === 'inicio' ? 'Crear mi perfil' : actual !== 'resumen' ? 'Siguiente' : soloMeta ? 'Usar esta meta' : 'Empezar a registrar'}
        </button>
        {actual === 'inicio' && (
          <button type="button" className="av-boton-texto" onClick={alTraer}>
            <Icono nombre="subir" tamano={18} />
            Traer mis datos de Avocado
          </button>
        )}
        {actual === 'sexo' && !soloMeta && (
          <button type="button" className="av-boton-texto" onClick={() => setAMano(true)}>
            Prefiero poner mi meta a mano
          </button>
        )}
      </footer>

      {aMano && (
        <HojaMeta
          calculada={null}
          aMano={null}
          alGuardar={(kcal) => terminar((d) => ponerMetaAMano(d, kcal!))}
          alCerrar={() => setAMano(false)}
        />
      )}
    </form>
  );
}

function Inicio() {
  return (
    <div className="av-inicio">
      <svg className="av-inicio-aguacate" viewBox="-140 -196 280 376" aria-hidden="true">
        <defs>
          <radialGradient id="inicio-pulpa" cx="50%" cy="62%" r="62%">
            <stop offset="0" style={{ stopColor: 'var(--pulpa-centro)' }} />
            <stop offset="1" style={{ stopColor: 'var(--pulpa-borde)' }} />
          </radialGradient>
        </defs>
        <g transform="rotate(-10)">
          <path d={RUTA_AGUACATE} fill="url(#inicio-pulpa)" stroke="var(--titulo)" strokeWidth="18" strokeLinejoin="round" />
          <circle cx="0" cy="52" r="66" fill="var(--semilla)" />
          <ellipse cx="-24" cy="26" rx="16" ry="10" fill="#fff" opacity=".22" transform="rotate(-30 -24 26)" />
        </g>
      </svg>
      <h1 className="av-inicio-titulo">Alimentación</h1>
      <p className="av-inicio-lema">Cuenta lo que comes, sin complicarte.</p>
      <ul className="av-inicio-puntos">
        <li>
          <Icono nombre="objetivo" />
          <span>Calcula cuántas calorías y macros necesitas para tu objetivo.</span>
        </li>
        <li>
          <Icono nombre="plato" />
          <span>Anota lo que comes con porciones de casa: una arepa, un cucharón de fríjoles.</span>
        </li>
        <li>
          <Icono nombre="candado" />
          <span>Tus datos se quedan en tu celular. No necesitas cuenta ni internet.</span>
        </li>
      </ul>
    </div>
  );
}

function Resumen({ nombre, cuerpo, hoy }: { nombre: string; cuerpo: Cuerpo; hoy: string }) {
  const m = calcular(cuerpo, cuerpo.pesoKg, hoy);
  if (!m) return null;
  const cambio = ajuste(cuerpo.objetivo, cuerpo.ritmo);
  const cuanto = porciento(Math.abs(cambio));
  const deMas = redondo(Math.round((m.gasto * cambio) / 10) * 10);
  const porque: Record<Objetivo, string> = {
    bajar: `Para bajar de peso, comes un ${cuanto} menos.`,
    mantener: 'Para mantener tu peso, comes lo mismo que gastas.',
    subir: `Para subir ${cuerpo.ritmo === 'rapido' ? 'más rápido' : 'despacio'}, comes un ${cuanto} más (unas ${deMas}\u00a0kcal).`,
  };

  return (
    <div className="av-resumen-meta">
      <h1>{nombre ? `${nombre}, esta es tu meta diaria` : 'Esta es tu meta diaria'}</h1>
      <p className="av-cifra-meta">
        <strong>{redondo(m.kcal)}</strong> kcal
      </p>
      <MetaMacros {...repartir(m.kcal, cuerpo.pesoKg)} />
      <div className="av-explicacion">
        <h2>Cómo la calculamos</h2>
        <ol>
          <li>
            En reposo, tu cuerpo gasta unas <strong>{redondo(m.reposo)} kcal</strong> al día.
          </li>
          <li>
            Con tu día a día y tu ejercicio, gastas unas <strong>{redondo(m.gasto)} kcal</strong>.
          </li>
          <li>{porque[cuerpo.objetivo]}</li>
          {m.minimo && <li>La subimos a {redondo(m.kcal)} kcal, el mínimo recomendado para comer seguro.</li>}
        </ol>
        <p className="av-nota">Es una estimación. Puedes cambiarla cuando quieras en Ajustes.</p>
      </div>
    </div>
  );
}
