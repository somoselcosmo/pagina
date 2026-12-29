import { useRef, useState, type FormEvent } from 'react';
import { aplicarRespaldo, contenidoCopia, leerRespaldo, type DatosRestaurados } from '../lib/almacen';
import { ajusteObjetivo, calcularMeta, edad, MINIMO_KCAL } from '../lib/calculos';
import { entero } from '../lib/formato';
import { useCapa } from '../lib/useCapa';
import type { Actividad, Objetivo, Perfil, Ritmo, Sexo } from '../lib/tipos';
import Confirmar from './Confirmar';
import Icono from './Icono';
import { conTusDias } from '../../plan';
import { useAviso } from './aviso';
import { RUTA_AGUACATE } from './MedidorAguacate';
import {
  ACTIVIDADES, AYUDA_EJERCICIO, EDAD_MINIMA, ListaOpciones, OBJETIVOS, OPCIONES_SEXO, PREGUNTA_EJERCICIO, PREGUNTA_RITMO,
  SelectorAltura, SelectorFecha, SelectorPeso, fechaPorDefecto, opcionesRitmo,
} from './selectores';

interface Props {
  alTerminar: (p: Perfil) => void;
  /** Para quien ya tiene una copia de sus datos (celular nuevo o app reinstalada). */
  alRestaurar: (d: DatosRestaurados) => void;
}

type Borrador = {
  nombre: string;
  sexo?: Sexo;
  nacimiento: string;
  alturaCm: number;
  pesoKg: number;
  actividad?: Actividad;
  objetivo?: Objetivo;
  ritmo?: Ritmo;
};

const PASOS = ['inicio', 'nombre', 'sexo', 'nacimiento', 'altura', 'peso', 'actividad', 'objetivo', 'ritmo', 'resumen'] as const;
type Paso = (typeof PASOS)[number];
/** El paso del ritmo solo sale si se quiere subir de peso (va después del objetivo, así que los pasos de antes no se mueven). */
const pasosPara = (objetivo?: Objetivo): readonly Paso[] => (objetivo === 'subir' ? PASOS : PASOS.filter((p) => p !== 'ritmo'));

/** Valores de partida según el sexo, para que la rueda empiece cerca. */
const INICIALES: Record<Sexo, { alturaCm: number; pesoKg: number }> = {
  mujer: { alturaCm: 160, pesoKg: 60 },
  hombre: { alturaCm: 172, pesoKg: 70 },
};

export default function Bienvenida({ alTerminar, alRestaurar }: Props) {
  const avisar = useAviso();
  const [paso, setPaso] = useState(0);
  const archivo = useRef<HTMLInputElement>(null);
  const [copia, setCopia] = useState<DatosRestaurados | null>(null);
  const [errorCopia, setErrorCopia] = useState('');
  /** Para animar el paso desde la izquierda cuando se retrocede */
  const [atras, setAtras] = useState(false);
  const [b, setB] = useState<Borrador>({ nombre: '', nacimiento: fechaPorDefecto(), alturaCm: 168, pesoKg: 65 });
  const tocado = useRef({ altura: false, peso: false });
  const pasos = pasosPara(b.objetivo);
  const actual: Paso = pasos[paso];
  const pasoRef = useRef(paso);
  pasoRef.current = paso;

  // El gesto "atrás" del celular retrocede un paso en vez de cerrar la app.
  useCapa(paso > 0, () => {
    setAtras(true);
    if (pasoRef.current > 1) {
      setPaso((p) => p - 1);
      return true;
    }
    setPaso(0);
    return false;
  });

  const valido: Record<Paso, boolean> = {
    inicio: true,
    nombre: b.nombre.trim().length > 0,
    sexo: !!b.sexo,
    nacimiento: edad(b.nacimiento) >= EDAD_MINIMA,
    altura: true,
    peso: true,
    actividad: !!b.actividad,
    objetivo: !!b.objetivo,
    ritmo: !!b.ritmo,
    resumen: true,
  };

  const perfil: Perfil | null =
    b.sexo && b.actividad && b.objetivo
      ? {
          nombre: b.nombre.trim(), sexo: b.sexo, nacimiento: b.nacimiento, alturaCm: b.alturaCm, pesoKg: b.pesoKg,
          actividad: b.actividad, objetivo: b.objetivo, ...(b.objetivo === 'subir' && { ritmo: b.ritmo ?? 'despacio' }),
        }
      : null;

  const siguiente = (e?: FormEvent) => {
    e?.preventDefault();
    if (!valido[actual]) return;
    if (actual === 'resumen' && perfil) return alTerminar(perfil);
    setAtras(false);
    setPaso((p) => Math.min(p + 1, pasos.length - 1));
  };

  /** Elegir una opción la marca y pasa solo al siguiente paso. */
  const elegir = (cambio: Partial<Borrador>) => {
    setB((x) => {
      const nuevo = { ...x, ...cambio };
      if (cambio.sexo) {
        if (!tocado.current.altura) nuevo.alturaCm = INICIALES[cambio.sexo].alturaCm;
        if (!tocado.current.peso) nuevo.pesoKg = INICIALES[cambio.sexo].pesoKg;
      }
      return nuevo;
    });
    const desde = paso;
    setAtras(false);
    window.setTimeout(() => setPaso((p) => (p === desde ? p + 1 : p)), 220);
  };

  const elegirArchivo = async (f?: File) => {
    if (!f) return;
    setErrorCopia('');
    try {
      const d = leerRespaldo(await f.text());
      if (!d.perfil) throw new Error('Esa copia no tiene los datos de tu perfil. Elige otra o crea tu perfil.');
      setCopia(d);
    } catch (e) {
      setErrorCopia(e instanceof Error ? e.message : 'No se pudo leer el archivo.');
    } finally {
      if (archivo.current) archivo.current.value = '';
    }
  };

  const textoBoton = actual === 'inicio' ? 'Crear mi perfil' : actual === 'resumen' ? 'Empezar a registrar' : 'Siguiente';

  return (
    <form className="bienvenida" onSubmit={siguiente} noValidate>
      {paso > 0 && (
        <header className="bienvenida-cabeza">
          <button
            type="button"
            className="boton-icono"
            onClick={() => {
              setAtras(true);
              setPaso((p) => p - 1);
            }}
            aria-label="Paso anterior"
          >
            <Icono nombre="atras" />
          </button>
          <div
            className="pasos"
            role="progressbar"
            aria-label="Avance del perfil"
            aria-valuemin={1}
            aria-valuemax={pasos.length - 1}
            aria-valuenow={paso}
          >
            <div className="pasos-relleno" style={{ width: `${(paso / (pasos.length - 1)) * 100}%` }} />
          </div>
        </header>
      )}

      <div className={`bienvenida-cuerpo paso-${actual} ${atras ? 'atras' : ''}`} key={actual}>
        {actual === 'inicio' && <Inicio />}

        {actual === 'nombre' && (
          <>
            <h1>¿Cómo te llamas?</h1>
            <p className="ayuda">Así te saludamos cada día.</p>
            <input
              className="campo campo-grande"
              autoFocus
              value={b.nombre}
              maxLength={30}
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
            <p className="ayuda">Lo pide la fórmula: el cuerpo de una mujer y el de un hombre gastan energía distinto.</p>
            <ListaOpciones opciones={OPCIONES_SEXO} valor={b.sexo} alElegir={(sexo) => elegir({ sexo })} />
          </>
        )}

        {actual === 'nacimiento' && (
          <>
            <h1>¿Cuándo naciste?</h1>
            <p className="ayuda">Con los años el cuerpo gasta menos energía.</p>
            <SelectorFecha valor={b.nacimiento} alCambiar={(nacimiento) => setB({ ...b, nacimiento })} />
          </>
        )}

        {actual === 'altura' && (
          <>
            <h1>¿Cuánto mides?</h1>
            <p className="ayuda">Gira la rueda hasta tu estatura.</p>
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
            <p className="ayuda">Si no sabes el exacto, pon uno aproximado. Lo puedes cambiar después.</p>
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
            <p className="ayuda">{AYUDA_EJERCICIO} Lo puedes cambiar cuando quieras en Ajustes.</p>
            <ListaOpciones opciones={conTusDias(ACTIVIDADES)} valor={b.actividad} alElegir={(actividad) => elegir({ actividad })} />
          </>
        )}

        {actual === 'objetivo' && (
          <>
            <h1>¿Qué quieres lograr?</h1>
            <p className="ayuda">Con esto ajustamos cuánto comer cada día.</p>
            <ListaOpciones opciones={OBJETIVOS} valor={b.objetivo} alElegir={(objetivo) => elegir({ objetivo })} />
          </>
        )}

        {actual === 'ritmo' && perfil && (
          <>
            <h1>{PREGUNTA_RITMO}</h1>
            <p className="ayuda">Lo puedes cambiar cuando quieras en Ajustes.</p>
            <ListaOpciones opciones={opcionesRitmo(calcularMeta(perfil).gasto)} valor={b.ritmo} alElegir={(ritmo) => elegir({ ritmo })} />
          </>
        )}

        {actual === 'resumen' && perfil && <Resumen perfil={perfil} />}
      </div>

      <footer className="bienvenida-pie">
        <button type="submit" className="boton-principal" disabled={!valido[actual]}>
          {textoBoton}
        </button>
        {actual === 'inicio' && (
          <>
            <button type="button" className="boton-texto" onClick={() => archivo.current?.click()}>
              <Icono nombre="subir" tamano={18} />
              Restaurar una copia
            </button>
            <input
              ref={archivo}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => elegirArchivo(e.target.files?.[0])}
            />
            {errorCopia && <p className="error" role="alert">{errorCopia}</p>}
          </>
        )}
      </footer>

      {copia?.perfil && (
        <Confirmar
          titulo="¿Restaurar esta copia?"
          texto={`Se cargan los datos de ${copia.perfil.nombre}: ${contenidoCopia(copia)}.`}
          accion="Restaurar"
          alConfirmar={() => {
            aplicarRespaldo(copia);
            alRestaurar(copia);
            avisar({ texto: 'Copia restaurada' });
          }}
          alCerrar={() => setCopia(null)}
        />
      )}
    </form>
  );
}

function Inicio() {
  return (
    <div className="inicio">
      <svg className="inicio-aguacate" viewBox="-140 -196 280 376" aria-hidden="true">
        <defs>
          <radialGradient id="inicio-pulpa" cx="50%" cy="62%" r="62%">
            <stop offset="0" style={{ stopColor: 'var(--pulpa-centro)' }} />
            <stop offset="1" style={{ stopColor: 'var(--pulpa-borde)' }} />
          </radialGradient>
        </defs>
        <g transform="rotate(-10)">
          <path d={RUTA_AGUACATE} fill="url(#inicio-pulpa)" stroke="var(--piel)" strokeWidth="18" strokeLinejoin="round" />
          <circle cx="0" cy="52" r="66" fill="var(--semilla)" />
          <ellipse cx="-24" cy="26" rx="16" ry="10" fill="#fff" opacity=".22" transform="rotate(-30 -24 26)" />
        </g>
      </svg>
      <h1 className="inicio-titulo">Avocado</h1>
      <p className="inicio-lema">Cuenta lo que comes, sin complicarte.</p>
      <ul className="inicio-puntos">
        <li>
          <Icono nombre="objetivo" />
          <span>Calcula cuántas calorías y macros necesitas para tu objetivo.</span>
        </li>
        <li>
          <Icono nombre="plato" />
          <span>Anota lo que comes con porciones de casa: una arepa, un cucharón de frijoles.</span>
        </li>
        <li>
          <Icono nombre="candado" />
          <span>Tus datos se quedan en tu celular. No necesitas cuenta ni internet.</span>
        </li>
      </ul>
    </div>
  );
}

function Resumen({ perfil }: { perfil: Perfil }) {
  const m = calcularMeta(perfil);
  const ajuste = Math.round(Math.abs(ajusteObjetivo(perfil.objetivo, perfil.ritmo)) * 100);
  const deMas = entero(Math.round(Math.abs(m.calculadaKcal - m.gasto) / 10) * 10);
  const lineaObjetivo = {
    bajar: `Para bajar de peso, comes un ${ajuste} % menos.`,
    mantener: 'Para mantener tu peso, comes lo mismo que gastas.',
    subir: `Para subir ${perfil.ritmo === 'rapido' ? 'más rápido' : 'despacio'}, comes un ${ajuste}\u00a0% más (unas ${deMas}\u00a0kcal).`,
  }[perfil.objetivo];

  return (
    <div className="resumen-meta">
      <h1>{perfil.nombre}, esta es tu meta diaria</h1>
      <p className="cifra-meta">
        <strong>{entero(m.kcal)}</strong> kcal
      </p>
      <div className="macros-meta">
        <div className="macro-meta proteina"><strong>{m.proteinasG} g</strong><span>Proteínas</span></div>
        <div className="macro-meta carbo"><strong>{m.carbohidratosG} g</strong><span>Carbohidratos</span></div>
        <div className="macro-meta grasa"><strong>{m.grasasG} g</strong><span>Grasas</span></div>
      </div>
      <div className="explicacion">
        <h2>Cómo la calculamos</h2>
        <ol>
          <li>En reposo, tu cuerpo gasta unas <strong>{entero(m.tmb)} kcal</strong> al día.</li>
          <li>Con tu día a día y tu ejercicio, gastas unas <strong>{entero(m.gasto)} kcal</strong>.</li>
          <li>{lineaObjetivo}</li>
          {m.minimoAplicado && (
            <li>La subimos a {entero(MINIMO_KCAL[perfil.sexo])} kcal, el mínimo recomendado para comer seguro.</li>
          )}
        </ol>
        <p className="nota">Es una estimación. Puedes cambiarla cuando quieras en Ajustes.</p>
      </div>
    </div>
  );
}
