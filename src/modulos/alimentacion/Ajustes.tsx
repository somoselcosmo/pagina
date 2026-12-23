import { useRef, useState } from 'react';
import { ajustes, LARGO_NOMBRE, leerNombre } from '../../base/ajustes';
import { descargar } from '../../base/archivos';
import { useCajon } from '../../base/cajon';
import { momento } from '../../base/fechas';
import { porciento } from '../../base/formato';
import { cambiarTema, useTema, type Tema } from '../../base/tema';
import { useAviso, useGuardar } from '../../piezas/avisos';
import Hoja from '../../piezas/Hoja';
import { useCopia } from '../../piezas/useCopia';
import { cambiarCuerpo, ponerMetaAgua, ponerMetaAMano, quitarMeta, usarMetaCalculada } from './cambios';
import CrearAlimento from './CrearAlimento';
import { ajuste, calcular, edad, MAYOR_DE_EDAD, metaAgua, metaDe, nutrientesDe, pesoDe, VASO } from './cuentas';
import Encabezado from './Encabezado';
import { csvDiario, csvPesos } from './excel';
import Fuentes from './Fuentes';
import HojaBorrar from './HojaBorrar';
import HojaMeta from './HojaMeta';
import HojaMetaAgua from './HojaMetaAgua';
import HojaSuplemento from './HojaSuplemento';
import Icono, { type NombreIcono } from './Icono';
import { RUTA_AGUACATE } from './MedidorAguacate';
import MetaMacros from './MetaMacros';
import { cantidadConPeso, decimal, redondo } from './porciones';
import {
  ACTIVIDADES, AYUDA_EJERCICIO, ListaOpciones, NOMBRE_RITMO, OBJETIVOS, OPCIONES_SEXO, opcionesRitmo, PREGUNTA_EJERCICIO, PREGUNTA_OBJETIVO, PREGUNTA_RITMO,
  SelectorAltura, SelectorFecha, SelectorPeso,
} from './selectores';
import type { Alimento, Cuerpo, DatosAlimentacion } from './tipos';
import { useCambios } from './useCambios';

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  /** Responder las preguntas de la meta: quien todavía no ha dado los datos de su cuerpo */
  alCompletar: () => void;
  alSalir: () => void;
  alTraer: () => void;
}

/** Lo que se puede abrir encima de la pantalla. */
type Abierta =
  | { que: 'nombre' | 'meta' | 'agua' | 'propios' | 'borrar' }
  | { que: 'cuerpo'; campo: keyof Cuerpo }
  | { que: 'suplemento'; id: string | null };

const TEMAS: readonly [Tema, string][] = [
  ['sistema', 'Automático'],
  ['claro', 'Claro'],
  ['oscuro', 'Oscuro'],
];

const tituloDe = <T,>(opciones: { valor: T; titulo: string }[], valor: T) => opciones.find((o) => o.valor === valor)!.titulo;

export default function Ajustes({ datos, hoy, alCompletar, alSalir, alTraer }: Props) {
  const { cambiarMetas, guardarPropio, borrarPropio, guardarSuplemento, quitarSuplemento } = useCambios(datos, hoy);
  const { nombre, ultimaCopia } = useCajon(ajustes);
  const tema = useTema();
  const avisar = useAviso();
  const copiar = useCopia();
  const [abierta, setAbierta] = useState<Abierta | null>(null);
  /** El alimento propio que se está cambiando, encima de la lista */
  const [cambiando, setCambiando] = useState<Alimento | null>(null);

  const { cuerpo, suplementos, propios } = datos;
  const kg = pesoDe(datos, hoy);
  const meta = metaDe(datos, hoy);
  const calculo = cuerpo && kg !== null ? calcular(cuerpo, kg, hoy) : null;
  const vasos = redondo(metaAgua(datos, hoy) / VASO);

  const abrir = (a: Abierta) => () => setAbierta(a);
  const cerrar = () => setAbierta(null);
  /** Cierra la hoja solo si quedó guardado. */
  const alQuedar = async (quedo: Promise<boolean>) => {
    if (await quedo) cerrar();
  };
  const bajar = (que: 'diario' | 'pesos', tabla: string) => () => {
    const archivo = `${que}-${hoy}.csv`;
    descargar(archivo, tabla, 'text/csv;charset=utf-8');
    avisar({ texto: `Tabla guardada en Descargas: ${archivo}` });
  };

  const delCuerpo: [keyof Cuerpo, string, string][] = cuerpo
    ? [
        ['sexo', 'Sexo', tituloDe(OPCIONES_SEXO, cuerpo.sexo)],
        ['nacimiento', 'Edad', `${edad(cuerpo.nacimiento, hoy)} años`],
        ['alturaCm', 'Altura', `${decimal(cuerpo.alturaCm)} cm`],
        ['pesoKg', 'Peso', `${decimal(kg ?? cuerpo.pesoKg)} kg`],
        ['actividad', 'Ejercicio', tituloDe(ACTIVIDADES, cuerpo.actividad)],
        ['objetivo', 'Objetivo', tituloDe(OBJETIVOS, cuerpo.objetivo)],
        // El ritmo solo tiene sentido si el objetivo es subir de peso.
        ...(cuerpo.objetivo === 'subir' ? ([['ritmo', 'Ritmo', NOMBRE_RITMO[cuerpo.ritmo]]] as [keyof Cuerpo, string, string][]) : []),
      ]
    : [];
  const suplemento = abierta?.que === 'suplemento' ? suplementos.find((s) => s.id === abierta.id) : undefined;

  return (
    <>
      <Encabezado titulo="Ajustes" alSalir={alSalir} />

      <Grupo titulo="Tu perfil">
        <ul className="av-filas">
          <Fila etiqueta="Nombre" valor={nombre || 'Sin nombre'} escrito alTocar={abrir({ que: 'nombre' })} />
          {delCuerpo.map(([campo, etiqueta, valor]) => (
            <Fila key={campo} etiqueta={etiqueta} valor={valor} alTocar={abrir({ que: 'cuerpo', campo })} />
          ))}
          {!cuerpo && <Fila icono="objetivo" etiqueta="Calcular mi meta" nota="Con tu edad, tu altura, tu peso y tu ejercicio" alTocar={alCompletar} />}
        </ul>
      </Grupo>

      <Grupo titulo="Tu meta">
        <div className="av-tarjeta-meta">
          {meta ? (
            <>
              <p className="av-tarjeta-meta-cifra">
                <strong>{redondo(meta.kcal)}</strong> kcal al día
              </p>
              <MetaMacros {...meta} />
              <p className="av-nota">
                {meta.aMano
                  ? `Pusiste esta meta a mano.${calculo ? ` La calculada para ti es ${redondo(calculo.kcal)}\u00a0kcal.` : ''}`
                  : calculo && cuerpo && comoSale(cuerpo, calculo)}
              </p>
            </>
          ) : (
            <p className="av-nota">Todavía no tienes una meta de calorías. Puedes calcularla con tus datos o ponerla a mano.</p>
          )}
          <button type="button" className="av-boton-secundario" onClick={abrir({ que: 'meta' })}>
            {meta ? 'Cambiar la meta' : 'Ponerla a mano'}
          </button>
        </div>
      </Grupo>

      <Grupo titulo="Agua">
        <ul className="av-filas">
          <Fila
            icono="gota"
            etiqueta="Meta de agua"
            nota={datos.metaAguaMl !== null ? 'La pusiste a mano' : kg === null ? 'La de siempre' : 'Según tu peso'}
            valor={`${vasos} vasos`}
            alTocar={abrir({ que: 'agua' })}
          />
        </ul>
      </Grupo>

      <Grupo
        titulo="Suplementos"
        nota={
          suplementos.length
            ? 'Salen al final de Hoy, después de las comidas, para marcarlos cada día.'
            : 'Por ejemplo, la creatina. Sale al final de Hoy para marcarla cada día y ver cuántos días seguidos llevas.'
        }
      >
        <ul className="av-filas">
          {suplementos.map((s) => (
            <Fila key={s.id} icono="pastilla" etiqueta={s.nombre} nota={s.cantidad} alTocar={abrir({ que: 'suplemento', id: s.id })} />
          ))}
          <Fila icono="mas" etiqueta="Agregar un suplemento" sinFlecha alTocar={abrir({ que: 'suplemento', id: null })} />
        </ul>
      </Grupo>

      <Grupo titulo="Apariencia">
        <div className="av-segmentado" role="radiogroup" aria-label="Apariencia">
          {TEMAS.map(([t, texto]) => (
            <button type="button" key={t} role="radio" aria-checked={tema === t} className={tema === t ? 'av-activa' : ''} onClick={() => cambiarTema(t)}>
              {texto}
            </button>
          ))}
        </div>
      </Grupo>

      <Grupo titulo="Tus datos" nota="Tus datos solo están en este celular. Guarda una copia de vez en cuando por si lo cambias o lo pierdes.">
        <ul className="av-filas">
          <Fila etiqueta="Alimentos creados por ti" valor={redondo(propios.length)} alTocar={abrir({ que: 'propios' })} />
          <Fila
            icono="descargar"
            etiqueta="Guardar una copia"
            nota={ultimaCopia ? `Última copia: ${momento(ultimaCopia, hoy)}` : 'De todos tus módulos, en un archivo'}
            sinFlecha
            alTocar={() => copiar()}
          />
          <Fila icono="subir" etiqueta="Traer mis datos de Avocado" nota="O de una copia, si cambias de celular" sinFlecha alTocar={alTraer} />
          {datos.registros.length > 0 && (
            <Fila icono="tabla" etiqueta="Descargar mi diario" nota="Una tabla para abrir en Excel" sinFlecha alTocar={bajar('diario', csvDiario(datos.registros))} />
          )}
          {Object.keys(datos.pesos).length > 0 && (
            <Fila icono="tabla" etiqueta="Descargar mis pesos" nota="Una tabla para abrir en Excel" sinFlecha alTocar={bajar('pesos', csvPesos(datos.pesos))} />
          )}
        </ul>
      </Grupo>

      <Grupo
        titulo="Sobre Alimentación"
        nota="Las calorías de los alimentos son aproximadas y la meta es una estimación: no reemplazan a un profesional de la salud."
      >
        <div className="av-acerca">
          <Logo />
          <p>
            <strong>Alimentación</strong>
            <span>Versión {__VERSION__}</span>
          </p>
        </div>
        <Fuentes />
      </Grupo>

      <button type="button" className="av-boton-texto av-peligro av-borrar-todo" onClick={abrir({ que: 'borrar' })}>
        <Icono nombre="papelera" tamano={18} />
        Borrar todo y empezar de nuevo
      </button>

      {abierta?.que === 'nombre' && <HojaNombre nombre={nombre} alCerrar={cerrar} />}
      {abierta?.que === 'cuerpo' && cuerpo && (
        <HojaCuerpo
          campo={abierta.campo}
          cuerpo={{ ...cuerpo, pesoKg: kg ?? cuerpo.pesoKg }}
          hoy={hoy}
          alGuardar={(cambio) => alQuedar(cambiarMetas((d) => cambiarCuerpo(d, cambio, hoy)))}
          alCerrar={cerrar}
        />
      )}
      {abierta?.que === 'meta' && (
        <HojaMeta
          calculada={calculo?.kcal ?? null}
          aMano={datos.metaKcal}
          alGuardar={(kcal) => alQuedar(cambiarMetas((d) => (kcal === null ? usarMetaCalculada(d) : ponerMetaAMano(d, kcal))))}
          // Con los datos del cuerpo siempre hay una meta: la calculada.
          alQuitar={meta && !cuerpo ? () => alQuedar(cambiarMetas(quitarMeta, 'Quitaste la meta')) : undefined}
          alCerrar={cerrar}
        />
      )}
      {abierta?.que === 'agua' && (
        <HojaMetaAgua
          datos={datos}
          hoy={hoy}
          alGuardar={(ml) =>
            alQuedar(cambiarMetas((d) => ponerMetaAgua(d, ml), `Guardado. Tu meta de agua es ${redondo(metaAgua(ponerMetaAgua(datos, ml), hoy) / VASO)} vasos`))
          }
          alCerrar={cerrar}
        />
      )}
      {abierta?.que === 'suplemento' && (abierta.id === null || suplemento) && (
        <HojaSuplemento
          suplemento={suplemento ?? null}
          lista={suplementos}
          alGuardar={(s) => alQuedar(guardarSuplemento(s))}
          alQuitar={(s) => alQuedar(quitarSuplemento(s))}
          alCerrar={cerrar}
        />
      )}
      {abierta?.que === 'propios' && (
        <Hoja titulo="Alimentos creados por ti" subtitulo={propios.length > 0 && 'Toca uno para cambiar sus datos o su categoría.'} alCerrar={cerrar}>
          {propios.length === 0 ? (
            <p className="av-nota">Todavía no has creado alimentos. Puedes crearlos desde el buscador, copiando los datos de la etiqueta.</p>
          ) : (
            <ul className="av-filas">
              {propios.map((a) => {
                const p = a.porciones[0] ?? { nombre: 'g', gramos: 100 };
                return (
                  <Fila
                    key={a.id}
                    etiqueta={a.nombre}
                    nota={`${cantidadConPeso(p.nombre, 1, p.gramos)}: ${redondo(nutrientesDe(a, p.gramos).kcal)} kcal`}
                    nota2={a.categoria || 'Sin categoría'}
                    alTocar={() => setCambiando(a)}
                  />
                );
              })}
            </ul>
          )}
        </Hoja>
      )}
      {cambiando && (
        <CrearAlimento
          alimento={cambiando}
          alGuardar={async (a) => {
            if (await guardarPropio(a)) setCambiando(null);
          }}
          alBorrar={async () => {
            if (await borrarPropio(cambiando)) setCambiando(null);
          }}
          alCerrar={() => setCambiando(null)}
        />
      )}
      {abierta?.que === 'borrar' && <HojaBorrar alCerrar={cerrar} />}
    </>
  );
}

/** «Gastas unas 2.100 kcal al día y le restamos un 20 % por tu objetivo.» */
function comoSale({ objetivo, ritmo }: Cuerpo, { gasto, minimo }: { gasto: number; minimo: boolean }): string {
  const cambio = ajuste(objetivo, ritmo);
  const motivo = objetivo === 'subir' ? `para subir ${ritmo === 'rapido' ? 'más rápido' : 'despacio'}` : 'por tu objetivo';
  const conCambio = cambio ? ` y le ${cambio > 0 ? 'sumamos' : 'restamos'} un ${porciento(Math.abs(cambio))} ${motivo}` : '';
  return `Gastas unas ${redondo(gasto)} kcal al día${conCambio}.${minimo ? ' La subimos al mínimo recomendado.' : ''}`;
}

/** El logo de Avocado: el mismo dibujo, con su luz. */
const Logo = () => (
  <svg viewBox="0 0 512 512" width={48} height={48} aria-hidden="true">
    <defs>
      <radialGradient id="logo-pulpa" cx="50%" cy="62%" r="60%">
        <stop offset="0" stopColor="#F7F1AE" />
        <stop offset="0.55" stopColor="#D3E284" />
        <stop offset="1" stopColor="#93BC4C" />
      </radialGradient>
      <radialGradient id="logo-semilla" cx="38%" cy="32%" r="75%">
        <stop offset="0" stopColor="#B57D45" />
        <stop offset="1" stopColor="#6E4120" />
      </radialGradient>
    </defs>
    <rect width="512" height="512" rx="112" fill="#2C4A1C" />
    <g transform="translate(262 268) rotate(-14) scale(0.92)">
      <path d={RUTA_AGUACATE} fill="url(#logo-pulpa)" stroke="#16260E" strokeWidth="20" strokeLinejoin="round" />
      <circle cx="0" cy="52" r="64" fill="url(#logo-semilla)" />
      <ellipse cx="-24" cy="26" rx="18" ry="11" fill="#fff" opacity=".28" transform="rotate(-30 -24 26)" />
    </g>
  </svg>
);

function Grupo({ titulo, nota, children }: { titulo: string; nota?: string; children: React.ReactNode }) {
  return (
    <section className="av-grupo" aria-label={titulo}>
      <h2>{titulo}</h2>
      {children}
      {nota && <p className="av-nota">{nota}</p>}
    </section>
  );
}

interface PropsFila {
  icono?: NombreIcono;
  etiqueta: string;
  nota?: string;
  nota2?: string;
  valor?: string;
  /** El valor lo escribió la persona: puede traer una palabra que no cabe */
  escrito?: boolean;
  /** Hace algo de una vez, en lugar de abrir otra cosa */
  sinFlecha?: boolean;
  alTocar: () => void;
}

const Fila = ({ icono, etiqueta, nota, nota2, valor, escrito, sinFlecha, alTocar }: PropsFila) => (
  <li>
    <button type="button" className="av-fila" onClick={alTocar}>
      {icono && <Icono nombre={icono} tamano={20} />}
      <span className="av-fila-etiqueta">
        {etiqueta}
        {nota && <small>{nota}</small>}
        {nota2 && <small>{nota2}</small>}
      </span>
      {valor && <span className={`av-fila-valor${escrito ? ' av-escrito' : ''}`}>{valor}</span>}
      {!sinFlecha && <Icono nombre="adelante" tamano={18} />}
    </button>
  </li>
);

/** Cómo saludar. Es opcional: vacío, saluda sin nombre. */
function HojaNombre({ nombre: era, alCerrar }: { nombre: string; alCerrar: () => void }) {
  const [nombre, setNombre] = useState(era);
  const campo = useRef<HTMLInputElement>(null);
  const guardar = useGuardar();
  const poner = (n: string) => ajustes.cambiar((a) => ({ ...a, nombre: n }));
  const terminar = async () => {
    const listo = leerNombre(nombre);
    if (listo === era) return alCerrar();
    if (await guardar(() => poner(listo), { texto: listo ? 'Guardado' : 'Nombre quitado', deshacer: () => poner(era) })) alCerrar();
  };
  return (
    <Hoja
      titulo="Tu nombre"
      alCerrar={alCerrar}
      foco={campo}
      aMedias={nombre !== era}
      pie={
        <button type="button" className="av-boton-principal" onClick={terminar}>
          Guardar
        </button>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          terminar();
        }}
      >
        <input
          ref={campo}
          className="av-campo av-campo-grande"
          value={nombre}
          maxLength={LARGO_NOMBRE}
          enterKeyHint="done"
          autoComplete="given-name"
          autoCapitalize="words"
          aria-label="Tu nombre"
          placeholder="Tu nombre"
          onChange={(e) => setNombre(e.target.value)}
        />
      </form>
    </Hoja>
  );
}

const TITULOS: Record<keyof Cuerpo, string> = {
  sexo: 'Sexo',
  nacimiento: 'Fecha de nacimiento',
  alturaCm: 'Altura',
  pesoKg: 'Peso',
  actividad: PREGUNTA_EJERCICIO,
  objetivo: PREGUNTA_OBJETIVO,
  ritmo: PREGUNTA_RITMO,
};
const AYUDAS: Partial<Record<keyof Cuerpo, string>> = { actividad: AYUDA_EJERCICIO, pesoKg: 'Queda anotado como tu peso de hoy en Progreso.' };

interface PropsCuerpo {
  campo: keyof Cuerpo;
  cuerpo: Cuerpo;
  hoy: string;
  alGuardar: (cambio: Partial<Cuerpo>) => void;
  alCerrar: () => void;
}

/** Uno de los datos con los que se calcula la meta, con su rueda o sus opciones. */
function HojaCuerpo({ campo, cuerpo, hoy, alGuardar, alCerrar }: PropsCuerpo) {
  const [c, setC] = useState(cuerpo);
  const poner = <K extends keyof Cuerpo>(cual: K) => (valor: Cuerpo[K]) => setC((x) => ({ ...x, [cual]: valor }));
  const sirve = campo !== 'nacimiento' || edad(c.nacimiento, hoy) >= MAYOR_DE_EDAD;
  return (
    <Hoja
      titulo={TITULOS[campo]}
      subtitulo={AYUDAS[campo]}
      alCerrar={alCerrar}
      pie={
        <button type="button" className="av-boton-principal" disabled={!sirve} onClick={() => alGuardar({ [campo]: c[campo] })}>
          Guardar
        </button>
      }
    >
      {campo === 'sexo' && <ListaOpciones etiqueta="Sexo" opciones={OPCIONES_SEXO} valor={c.sexo} alElegir={poner('sexo')} />}
      {campo === 'nacimiento' && <SelectorFecha valor={c.nacimiento} hoy={hoy} alCambiar={poner('nacimiento')} />}
      {campo === 'alturaCm' && <SelectorAltura valor={c.alturaCm} alCambiar={poner('alturaCm')} />}
      {campo === 'pesoKg' && <SelectorPeso valor={c.pesoKg} alCambiar={poner('pesoKg')} />}
      {campo === 'actividad' && <ListaOpciones etiqueta="Ejercicio" opciones={ACTIVIDADES} valor={c.actividad} alElegir={poner('actividad')} />}
      {campo === 'objetivo' && <ListaOpciones etiqueta="Objetivo" opciones={OBJETIVOS} valor={c.objetivo} alElegir={poner('objetivo')} />}
      {campo === 'ritmo' && (
        <ListaOpciones etiqueta="Ritmo" opciones={opcionesRitmo(calcular(cuerpo, cuerpo.pesoKg, hoy)?.gasto ?? 0)} valor={c.ritmo} alElegir={poner('ritmo')} />
      )}
    </Hoja>
  );
}
