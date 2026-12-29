import { useRef, useState } from 'react';
import { metaAgua, textoVasos, VASO_ML } from '../lib/agua';
import { AguaEnAjustes } from '../../Agua';
import { conTusDias } from '../../plan';
import {
  aplicarRespaldo, contenidoCopia, crearRespaldo, guardarUltimaCopia, leerRespaldo, leerUltimaCopia,
  type DatosRestaurados,
} from '../lib/almacen';
import { ajusteObjetivo, calcularMeta, edad } from '../lib/calculos';
import { haceCuanto, hoyISO } from '../lib/fechas';
import { decimal, entero } from '../lib/formato';
import { nombreCategoria, nuevoId, nutrientesDe } from '../lib/nutricion';
import { SUGERENCIAS } from '../lib/suplementos';
import type { Alimento, Perfil, Suplemento, Tema } from '../lib/tipos';
import Confirmar from './Confirmar';
import CrearAlimento from './CrearAlimento';
import Hoja from './Hoja';
import Icono from './Icono';
import { useAviso } from './aviso';
import {
  ACTIVIDADES, AYUDA_EJERCICIO, EDAD_MINIMA, ListaOpciones, NOMBRE_RITMO, OBJETIVOS, OPCIONES_SEXO, PREGUNTA_EJERCICIO,
  PREGUNTA_RITMO, SelectorAltura, SelectorFecha, SelectorPeso, SelectorVasos, opcionesRitmo,
} from './selectores';

/** El logo de la app (sus íconos están en public/logos/). */
const LOGO = `${import.meta.env.BASE_URL}logos/clasico.svg`;

interface Props {
  perfil: Perfil;
  alCambiarPerfil: (p: Perfil | null) => void;
  /** Anota el peso de hoy (al cambiar el peso del perfil) */
  alAnotarPeso: (kg: number) => void;
  suplementos: Suplemento[];
  alGuardarSuplemento: (s: Suplemento) => void;
  alQuitarSuplemento: (s: Suplemento) => void;
  propios: Alimento[];
  alGuardarAlimento: (a: Alimento) => void;
  alBorrarAlimento: (a: Alimento) => void;
  alRestaurar: (d: DatosRestaurados) => void;
  tema: Tema;
  alCambiarTema: (t: Tema) => void;
}

type Campo = 'nombre' | 'sexo' | 'nacimiento' | 'altura' | 'peso' | 'actividad' | 'objetivo' | 'ritmo' | 'meta' | 'agua';

export default function Ajustes({
  perfil, alCambiarPerfil, alAnotarPeso, suplementos, alGuardarSuplemento, alQuitarSuplemento, propios, alGuardarAlimento, alBorrarAlimento,
  alRestaurar, tema, alCambiarTema,
}: Props) {
  const avisar = useAviso();
  const [editando, setEditando] = useState<Campo | null>(null);
  const [viendoPropios, setViendoPropios] = useState(false);
  /** El alimento propio que se está cambiando (encima de la lista) */
  const [cambiandoAlimento, setCambiandoAlimento] = useState<Alimento | null>(null);
  /** El suplemento que se edita, o 'nuevo' para agregar uno */
  const [editandoSuplemento, setEditandoSuplemento] = useState<Suplemento | 'nuevo' | null>(null);
  const [borrandoTodo, setBorrandoTodo] = useState(false);
  const [copiaPendiente, setCopiaPendiente] = useState<DatosRestaurados | null>(null);
  const [errorCopia, setErrorCopia] = useState('');
  const [ultimaCopia, setUltimaCopia] = useState(leerUltimaCopia);
  const archivo = useRef<HTMLInputElement>(null);
  const meta = calcularMeta(perfil);
  const agua = metaAgua(perfil);

  const filas: { campo: Campo; etiqueta: string; valor: string }[] = [
    { campo: 'nombre', etiqueta: 'Nombre', valor: perfil.nombre },
    { campo: 'sexo', etiqueta: 'Sexo', valor: perfil.sexo === 'mujer' ? 'Mujer' : 'Hombre' },
    { campo: 'nacimiento', etiqueta: 'Edad', valor: `${edad(perfil.nacimiento)} años` },
    { campo: 'altura', etiqueta: 'Altura', valor: `${perfil.alturaCm} cm` },
    { campo: 'peso', etiqueta: 'Peso', valor: `${decimal(perfil.pesoKg)} kg` },
    { campo: 'actividad', etiqueta: 'Ejercicio', valor: ACTIVIDADES.find((a) => a.valor === perfil.actividad)!.titulo },
    { campo: 'objetivo', etiqueta: 'Objetivo', valor: OBJETIVOS.find((o) => o.valor === perfil.objetivo)!.titulo },
  ];
  // El ritmo solo tiene sentido si el objetivo es subir de peso.
  if (perfil.objetivo === 'subir') filas.push({ campo: 'ritmo', etiqueta: 'Ritmo', valor: NOMBRE_RITMO[perfil.ritmo ?? 'despacio'] });

  const guardarCambio = (cambio: Partial<Perfil>) => {
    const nuevo = { ...perfil, ...cambio };
    const nuevaMeta = calcularMeta(nuevo).kcal;
    alCambiarPerfil(nuevo);
    // Cambiar el peso es anotar el peso de hoy: así queda también en Progreso.
    if (cambio.pesoKg !== undefined && cambio.pesoKg !== perfil.pesoKg) alAnotarPeso(cambio.pesoKg);
    setEditando(null);
    avisar({ texto: nuevaMeta !== meta.kcal ? `Guardado. Tu meta ahora es ${entero(nuevaMeta)} kcal` : 'Guardado' });
  };

  const guardarMetaAgua = (ml: number | undefined) => {
    const nuevo = { ...perfil, metaAguaMl: ml };
    alCambiarPerfil(nuevo);
    setEditando(null);
    avisar({ texto: `Guardado. Tu meta de agua es ${Math.round(metaAgua(nuevo).ml / VASO_ML)} vasos` });
  };

  const exportar = () => {
    const blob = new Blob([JSON.stringify(crearRespaldo(), null, 2)], { type: 'application/json' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(blob);
    enlace.download = `avocado-copia-${hoyISO()}.json`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    window.setTimeout(() => URL.revokeObjectURL(enlace.href), 2000);
    const ahora = new Date().toISOString();
    guardarUltimaCopia(ahora);
    setUltimaCopia(ahora);
    avisar({ texto: 'Copia guardada en Descargas' });
  };

  const elegirArchivo = async (f?: File) => {
    if (!f) return;
    setErrorCopia('');
    try {
      setCopiaPendiente(leerRespaldo(await f.text()));
    } catch (e) {
      setErrorCopia(e instanceof Error ? e.message : 'No se pudo leer el archivo.');
    } finally {
      if (archivo.current) archivo.current.value = '';
    }
  };

  const ajuste = Math.round(ajusteObjetivo(perfil.objetivo, perfil.ritmo) * 100);
  const motivo = perfil.objetivo === 'subir' ? `para subir ${perfil.ritmo === 'rapido' ? 'más rápido' : 'despacio'}` : 'por tu objetivo';

  return (
    <>
      <header className="encabezado">
        <h1>Ajustes</h1>
      </header>

      <section className="grupo" aria-labelledby="titulo-perfil">
        <h2 id="titulo-perfil">Tu perfil</h2>
        <ul className="filas">
          {filas.map((f) => (
            <li key={f.campo}>
              <button className="fila" onClick={() => setEditando(f.campo)}>
                <span className="fila-etiqueta">{f.etiqueta}</span>
                <span className="fila-valor">{f.valor}</span>
                <Icono nombre="adelante" tamano={18} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="grupo" aria-labelledby="titulo-meta">
        <h2 id="titulo-meta">Tu meta</h2>
        <div className="tarjeta-meta">
          <p className="tarjeta-meta-cifra">
            <strong>{entero(meta.kcal)}</strong> kcal al día
          </p>
          <div className="macros-meta">
            <div className="macro-meta proteina"><strong>{meta.proteinasG} g</strong><span>Proteínas</span></div>
            <div className="macro-meta carbo"><strong>{meta.carbohidratosG} g</strong><span>Carbohidratos</span></div>
            <div className="macro-meta grasa"><strong>{meta.grasasG} g</strong><span>Grasas</span></div>
          </div>
          <p className="nota">
            {meta.manual
              ? `Pusiste esta meta a mano. La calculada para ti es ${entero(meta.calculadaKcal)} kcal.`
              : `Gastas unas ${entero(meta.gasto)} kcal al día${ajuste ? ` y le ${ajuste > 0 ? 'sumamos' : 'restamos'} un ${Math.abs(ajuste)} % ${motivo}` : ''}${meta.minimoAplicado ? '. La subimos al mínimo recomendado' : ''}.`}
          </p>
          <button className="boton-secundario" onClick={() => setEditando('meta')}>
            Cambiar la meta
          </button>
        </div>
      </section>

      <AguaEnAjustes />
      <section hidden className="grupo" aria-labelledby="titulo-agua">
        <h2 id="titulo-agua">Agua</h2>
        <ul className="filas">
          <li>
            <button className="fila" onClick={() => setEditando('agua')}>
              <Icono nombre="gota" tamano={20} />
              <span className="fila-etiqueta">
                Meta de agua
                <small>{agua.manual ? 'La pusiste a mano' : 'Según tu peso'}</small>
              </span>
              <span className="fila-valor">{Math.round(agua.ml / VASO_ML)} vasos</span>
              <Icono nombre="adelante" tamano={18} />
            </button>
          </li>
        </ul>
      </section>

      <section className="grupo" aria-labelledby="titulo-ajustes-suplementos">
        <h2 id="titulo-ajustes-suplementos">Suplementos</h2>
        <ul className="filas">
          {suplementos.map((s) => (
            <li key={s.id}>
              <button className="fila" onClick={() => setEditandoSuplemento(s)}>
                <Icono nombre="pastilla" tamano={20} />
                <span className="fila-etiqueta">
                  {s.nombre}
                  {s.cantidad && <small>{s.cantidad}</small>}
                </span>
                <Icono nombre="adelante" tamano={18} />
              </button>
            </li>
          ))}
          <li>
            <button className="fila" onClick={() => setEditandoSuplemento('nuevo')}>
              <Icono nombre="mas" tamano={20} />
              <span className="fila-etiqueta">Agregar un suplemento</span>
            </button>
          </li>
        </ul>
        <p className="nota">
          {suplementos.length > 0
            ? 'Salen al final de Hoy, después de las comidas, para marcarlos cada día.'
            : 'Por ejemplo, la creatina. Sale al final de Hoy para marcarla cada día y ver cuántos días seguidos llevas.'}
        </p>
      </section>

      <section className="grupo" aria-labelledby="titulo-apariencia">
        <h2 id="titulo-apariencia">Apariencia</h2>
        <div className="segmentado" role="radiogroup" aria-labelledby="titulo-apariencia">
          {(
            [
              ['sistema', 'Automático'],
              ['claro', 'Claro'],
              ['oscuro', 'Oscuro'],
            ] as [Tema, string][]
          ).map(([t, texto]) => (
            <button key={t} role="radio" aria-checked={tema === t} className={tema === t ? 'activa' : ''} onClick={() => alCambiarTema(t)}>
              {texto}
            </button>
          ))}
        </div>
      </section>

      <section className="grupo" aria-labelledby="titulo-datos">
        <h2 id="titulo-datos">Tus datos</h2>
        <ul className="filas">
          <li>
            <button className="fila" onClick={() => setViendoPropios(true)}>
              <span className="fila-etiqueta">Alimentos creados por ti</span>
              <span className="fila-valor">{propios.length}</span>
              <Icono nombre="adelante" tamano={18} />
            </button>
          </li>
          <li>
            <button className="fila" onClick={exportar}>
              <Icono nombre="descargar" tamano={20} />
              <span className="fila-etiqueta">
                Guardar una copia
                <small>{ultimaCopia ? `Última copia: ${haceCuanto(ultimaCopia)}` : 'Aún no has guardado ninguna'}</small>
              </span>
            </button>
          </li>
          <li>
            <button className="fila" onClick={() => archivo.current?.click()}>
              <Icono nombre="subir" tamano={20} />
              <span className="fila-etiqueta">
                Restaurar una copia
                <small>Para pasar tus datos a otro celular</small>
              </span>
            </button>
          </li>
        </ul>
        <input ref={archivo} type="file" accept="application/json,.json" hidden onChange={(e) => elegirArchivo(e.target.files?.[0])} />
        {errorCopia && <p className="error" role="alert">{errorCopia}</p>}
        <p className="nota">Tus datos solo están en este celular. Guarda una copia de vez en cuando por si lo cambias o lo pierdes.</p>
      </section>

      <section className="grupo" aria-labelledby="titulo-acerca">
        <h2 id="titulo-acerca">Sobre Avocado</h2>
        <div className="acerca">
          <img src={LOGO} alt="" width={48} height={48} />
          <p>
            <strong>Avocado</strong>
            <span>Versión {__VERSION__}</span>
          </p>
        </div>
        <p className="nota">
          Las calorías de los alimentos son aproximadas y la meta es una estimación: no reemplaza a un profesional de la salud.
        </p>
      </section>

      <button className="boton-texto peligro borrar-todo" onClick={() => setBorrandoTodo(true)}>
        <Icono nombre="papelera" tamano={18} />
        Borrar todo y empezar de nuevo
      </button>

      {editando && editando !== 'meta' && editando !== 'agua' && (
        <EditarCampo campo={editando} perfil={perfil} alGuardar={guardarCambio} alCerrar={() => setEditando(null)} />
      )}
      {editando === 'meta' && (
        <EditarMeta perfil={perfil} calculada={meta.calculadaKcal} alGuardar={guardarCambio} alCerrar={() => setEditando(null)} />
      )}
      {editando === 'agua' && <EditarAgua perfil={perfil} alGuardar={guardarMetaAgua} alCerrar={() => setEditando(null)} />}
      {editandoSuplemento && (
        <EditarSuplemento
          suplemento={editandoSuplemento === 'nuevo' ? null : editandoSuplemento}
          lista={suplementos}
          alGuardar={(s) => {
            alGuardarSuplemento(s);
            setEditandoSuplemento(null);
            avisar({ texto: editandoSuplemento === 'nuevo' ? `${s.nombre}: agregado. Sale al final de Hoy` : 'Guardado' });
          }}
          alQuitar={(s) => {
            setEditandoSuplemento(null);
            alQuitarSuplemento(s);
          }}
          alCerrar={() => setEditandoSuplemento(null)}
        />
      )}

      {viendoPropios && (
        <Hoja
          titulo="Alimentos creados por ti"
          subtitulo={propios.length > 0 ? 'Toca uno para cambiar sus datos o su categoría.' : undefined}
          alCerrar={() => setViendoPropios(false)}
        >
          {propios.length === 0 ? (
            <p className="nota">Todavía no has creado alimentos. Puedes crearlos desde el buscador, copiando los datos de la etiqueta.</p>
          ) : (
            <ul className="filas">
              {propios.map((a) => {
                const p = a.porciones[0];
                return (
                  <li key={a.id}>
                    <button className="fila" onClick={() => setCambiandoAlimento(a)}>
                      <span className="fila-etiqueta">
                        {a.nombre}
                        <small>
                          1 {p.nombre} ({p.gramos} g): {entero(nutrientesDe(a, p.gramos).kcal)} kcal
                        </small>
                        <small>{nombreCategoria(a.categoria)}</small>
                      </span>
                      <Icono nombre="adelante" tamano={18} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Hoja>
      )}

      {cambiandoAlimento && (
        <CrearAlimento
          alimento={cambiandoAlimento}
          alGuardar={(a) => {
            alGuardarAlimento(a);
            setCambiandoAlimento(null);
            avisar({ texto: 'Guardado' });
          }}
          alBorrar={() => {
            setCambiandoAlimento(null);
            alBorrarAlimento(cambiandoAlimento);
          }}
          alCerrar={() => setCambiandoAlimento(null)}
        />
      )}

      {copiaPendiente && (
        <Confirmar
          titulo="¿Restaurar esta copia?"
          texto={`Tus datos actuales se reemplazan por los de la copia${
            copiaPendiente.perfil ? ` de ${copiaPendiente.perfil.nombre}` : ''
          }: ${contenidoCopia(copiaPendiente)}.`}
          accion="Restaurar"
          alConfirmar={() => {
            aplicarRespaldo(copiaPendiente);
            alRestaurar(copiaPendiente);
            setCopiaPendiente(null);
            avisar({ texto: 'Copia restaurada' });
          }}
          alCerrar={() => setCopiaPendiente(null)}
        />
      )}

      {borrandoTodo && (
        <Confirmar
          titulo="¿Borrar todo?"
          texto="Se borran tu perfil, tu diario, el agua, tus pesos, tus suplementos y los alimentos que creaste. Si quieres conservarlos, guarda una copia antes."
          accion="Borrar todo"
          peligro
          alConfirmar={() => {
            setBorrandoTodo(false);
            alCambiarPerfil(null);
          }}
          alCerrar={() => setBorrandoTodo(false)}
        />
      )}
    </>
  );
}

const TITULOS: Record<Exclude<Campo, 'meta' | 'agua'>, string> = {
  nombre: 'Tu nombre',
  sexo: 'Sexo',
  nacimiento: 'Fecha de nacimiento',
  altura: 'Altura',
  peso: 'Peso',
  actividad: PREGUNTA_EJERCICIO,
  objetivo: '¿Qué quieres lograr?',
  ritmo: PREGUNTA_RITMO,
};

function EditarCampo({
  campo, perfil, alGuardar, alCerrar,
}: {
  campo: Exclude<Campo, 'meta' | 'agua'>;
  perfil: Perfil;
  alGuardar: (c: Partial<Perfil>) => void;
  alCerrar: () => void;
}) {
  const [b, setB] = useState(perfil);
  const valido =
    campo === 'nombre' ? b.nombre.trim().length > 0 : campo === 'nacimiento' ? edad(b.nacimiento) >= EDAD_MINIMA : true;
  const cambio = (): Partial<Perfil> => {
    switch (campo) {
      case 'nombre': return { nombre: b.nombre.trim() };
      case 'sexo': return { sexo: b.sexo };
      case 'nacimiento': return { nacimiento: b.nacimiento };
      case 'altura': return { alturaCm: b.alturaCm };
      case 'peso': return { pesoKg: b.pesoKg };
      case 'actividad': return { actividad: b.actividad };
      case 'objetivo': return { objetivo: b.objetivo };
      case 'ritmo': return { ritmo: b.ritmo ?? 'despacio' };
    }
  };
  const guardar = () => valido && alGuardar(cambio());

  return (
    <Hoja
      titulo={TITULOS[campo]}
      subtitulo={
        campo === 'actividad' ? AYUDA_EJERCICIO : campo === 'peso' ? 'Queda anotado como tu peso de hoy en Progreso.' : undefined
      }
      alCerrar={alCerrar}
      pie={
        <button className="boton-principal" disabled={!valido} onClick={guardar}>
          Guardar
        </button>
      }
    >
      {campo === 'nombre' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            guardar();
          }}
        >
          <input
            className="campo campo-grande"
            autoFocus
            value={b.nombre}
            maxLength={30}
            enterKeyHint="done"
            autoCapitalize="words"
            aria-label="Tu nombre"
            onChange={(e) => setB({ ...b, nombre: e.target.value })}
          />
        </form>
      )}
      {campo === 'sexo' && <ListaOpciones opciones={OPCIONES_SEXO} valor={b.sexo} alElegir={(sexo) => setB({ ...b, sexo })} />}
      {campo === 'nacimiento' && <SelectorFecha valor={b.nacimiento} alCambiar={(nacimiento) => setB({ ...b, nacimiento })} />}
      {campo === 'altura' && <SelectorAltura valor={b.alturaCm} alCambiar={(alturaCm) => setB({ ...b, alturaCm })} />}
      {campo === 'peso' && <SelectorPeso valor={b.pesoKg} alCambiar={(pesoKg) => setB({ ...b, pesoKg })} />}
      {campo === 'actividad' && (
        <ListaOpciones opciones={conTusDias(ACTIVIDADES)} valor={b.actividad} alElegir={(actividad) => setB({ ...b, actividad })} />
      )}
      {campo === 'objetivo' && (
        <ListaOpciones opciones={OBJETIVOS} valor={b.objetivo} alElegir={(objetivo) => setB({ ...b, objetivo })} />
      )}
      {campo === 'ritmo' && (
        <ListaOpciones
          opciones={opcionesRitmo(calcularMeta(perfil).gasto)}
          valor={b.ritmo ?? 'despacio'}
          alElegir={(ritmo) => setB({ ...b, ritmo })}
        />
      )}
    </Hoja>
  );
}

function EditarMeta({
  perfil, calculada, alGuardar, alCerrar,
}: {
  perfil: Perfil;
  calculada: number;
  alGuardar: (c: Partial<Perfil>) => void;
  alCerrar: () => void;
}) {
  const [propia, setPropia] = useState(perfil.metaManualKcal !== undefined);
  const [texto, setTexto] = useState(String(perfil.metaManualKcal ?? calculada));
  const valor = Number(texto);
  const valido = !propia || (valor >= 1000 && valor <= 6000);

  return (
    <Hoja
      titulo="Tu meta de calorías"
      alCerrar={alCerrar}
      pie={
        <button
          className="boton-principal"
          disabled={!valido}
          onClick={() => alGuardar({ metaManualKcal: propia ? Math.round(valor) : undefined })}
        >
          Guardar
        </button>
      }
    >
      <ListaOpciones
        opciones={[
          { valor: 'calculada', titulo: `Usar la calculada: ${entero(calculada)} kcal`, detalle: 'Se ajusta sola si cambias tu peso o tu ejercicio' },
          { valor: 'propia', titulo: 'Poner mi propia meta', detalle: 'Por ejemplo, la que te dio tu nutricionista' },
        ]}
        valor={propia ? 'propia' : 'calculada'}
        alElegir={(v) => setPropia(v === 'propia')}
      />
      {propia && (
        <label className="campo-etiqueta">
          <span>Calorías al día</span>
          <span className="campo-con-unidad">
            <input
              className="campo"
              inputMode="numeric"
              enterKeyHint="done"
              value={texto}
              onChange={(e) => setTexto(e.target.value.replace(/\D/g, ''))}
            />
            <span>kcal</span>
          </span>
          {!valido && <small className="error">Escribe un número entre 1.000 y 6.000.</small>}
        </label>
      )}
      <p className="nota">Los macros se reparten solos a partir de esta meta.</p>
    </Hoja>
  );
}

function EditarAgua({
  perfil, alGuardar, alCerrar,
}: {
  perfil: Perfil;
  alGuardar: (ml: number | undefined) => void;
  alCerrar: () => void;
}) {
  const actual = metaAgua(perfil);
  const [propia, setPropia] = useState(actual.manual);
  const [ml, setMl] = useState(actual.ml);

  return (
    <Hoja
      titulo="Tu meta de agua"
      alCerrar={alCerrar}
      pie={
        <button className="boton-principal" onClick={() => alGuardar(propia ? ml : undefined)}>
          Guardar
        </button>
      }
    >
      <ListaOpciones
        opciones={[
          {
            valor: 'calculada',
            titulo: `Según tu peso: ${textoVasos(actual.calculadaMl)}`,
            detalle: 'Unos 35 ml por kilo. Se ajusta sola si cambias tu peso',
          },
          { valor: 'propia', titulo: 'Poner mi propia meta', detalle: 'Por ejemplo, la que te dio tu médico o tu nutricionista' },
        ]}
        valor={propia ? 'propia' : 'calculada'}
        alElegir={(v) => setPropia(v === 'propia')}
      />
      {propia && <SelectorVasos valor={ml} alCambiar={setMl} />}
      <p className="nota">Cada vaso es de 250 ml. Si entrenas o hace mucho calor, toma un poco más.</p>
    </Hoja>
  );
}

function EditarSuplemento({
  suplemento, lista, alGuardar, alQuitar, alCerrar,
}: {
  /** null para agregar uno nuevo */
  suplemento: Suplemento | null;
  lista: Suplemento[];
  alGuardar: (s: Suplemento) => void;
  alQuitar: (s: Suplemento) => void;
  alCerrar: () => void;
}) {
  const [nombre, setNombre] = useState(suplemento?.nombre ?? '');
  const [cantidad, setCantidad] = useState(suplemento?.cantidad ?? '');
  const [intento, setIntento] = useState(false);
  const valido = nombre.trim().length > 0;
  // Las ideas que todavía no están en la lista.
  const ideas = SUGERENCIAS.filter((i) => !lista.some((s) => s.nombre.toLowerCase() === i.nombre.toLowerCase()));

  const guardar = () => {
    setIntento(true);
    if (!valido) return;
    alGuardar({ id: suplemento?.id ?? nuevoId(), nombre: nombre.trim(), ...(cantidad.trim() && { cantidad: cantidad.trim() }) });
  };

  return (
    <Hoja
      titulo={suplemento ? 'Cambiar suplemento' : 'Agregar un suplemento'}
      alCerrar={alCerrar}
      pie={
        <button className="boton-principal" onClick={guardar}>
          {suplemento ? 'Guardar' : 'Agregar'}
        </button>
      }
    >
      {!suplemento && ideas.length > 0 && (
        <div className="chips envolver" role="group" aria-label="Ideas">
          {ideas.map((i) => (
            <button
              key={i.nombre}
              type="button"
              className={`chip ${nombre === i.nombre ? 'activa' : ''}`}
              aria-pressed={nombre === i.nombre}
              onClick={() => {
                setNombre(i.nombre);
                setCantidad(i.cantidad);
              }}
            >
              {i.nombre}
            </button>
          ))}
        </div>
      )}
      <form
        className="formulario"
        onSubmit={(e) => {
          e.preventDefault();
          guardar();
        }}
        // "Siguiente" en el teclado pasa a la cantidad; en la cantidad, guarda.
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || !(e.target instanceof HTMLInputElement)) return;
          e.preventDefault();
          const campos = [...e.currentTarget.querySelectorAll('input')];
          const i = campos.indexOf(e.target);
          if (i < campos.length - 1) campos[i + 1].focus();
          else {
            e.target.blur();
            guardar();
          }
        }}
      >
        <label className="campo-etiqueta">
          <span>Nombre</span>
          <input
            className="campo"
            value={nombre}
            maxLength={30}
            enterKeyHint="next"
            autoCapitalize="sentences"
            placeholder="Ej. Creatina"
            onChange={(e) => setNombre(e.target.value)}
          />
          {intento && !valido && <small className="error">Escribe el nombre del suplemento.</small>}
        </label>
        <label className="campo-etiqueta">
          <span>Cuánto tomas (opcional)</span>
          <input
            className="campo"
            value={cantidad}
            maxLength={20}
            enterKeyHint="done"
            placeholder="Ej. 5 g, 1 cápsula"
            onChange={(e) => setCantidad(e.target.value)}
          />
        </label>
      </form>
      <p className="nota">Los batidos de proteína tienen calorías: anótalos como comida en Hoy.</p>
      {suplemento && (
        <button className="boton-texto peligro" onClick={() => alQuitar(suplemento)}>
          <Icono nombre="papelera" tamano={18} />
          Quitar de la lista
        </button>
      )}
    </Hoja>
  );
}
