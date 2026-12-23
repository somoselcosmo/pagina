import { useState } from 'react';
import { CATEGORIAS, CREADOS_POR_TI } from '../datos/alimentos';
import { entero } from '../lib/formato';
import { nuevoId, nutrientesDe } from '../lib/nutricion';
import type { Alimento } from '../lib/tipos';
import Hoja from './Hoja';
import Icono from './Icono';

interface Props {
  nombreInicial?: string;
  /** Categoría que ya viene puesta: la del filtro que se estaba viendo */
  categoriaInicial?: string;
  /** Si viene, se cambia ese alimento propio en vez de crear uno */
  alimento?: Alimento;
  alGuardar: (a: Alimento) => void;
  /** Si viene, muestra el botón para borrarlo */
  alBorrar?: () => void;
  alCerrar: () => void;
}

const num = (s: string) => Number(s.replace(',', '.'));
const soloNumero = (s: string) => s.replace(/[^\d.,]/g, '');
/** 23.4 → "23,4" para el campo de texto (máximo 2 decimales y sin punto de miles) */
const aTexto = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');

/** Lo que va en el formulario: el alimento que se cambia (con los valores de su porción) o uno vacío. */
function valoresIniciales(alimento: Alimento | undefined, nombre: string) {
  if (!alimento) {
    return {
      nombre: nombre.charAt(0).toUpperCase() + nombre.slice(1),
      porcion: '', gramos: '', kcal: '', proteinas: '', carbohidratos: '', grasas: '',
    };
  }
  const p = alimento.porciones[0];
  const n = nutrientesDe(alimento, p.gramos);
  return {
    nombre: alimento.nombre, porcion: p.nombre, gramos: aTexto(p.gramos), kcal: aTexto(n.kcal),
    proteinas: aTexto(n.proteinas), carbohidratos: aTexto(n.carbohidratos), grasas: aTexto(n.grasas),
  };
}

/** Crear un alimento copiando la etiqueta (valores para una porción de X gramos), o cambiar uno propio. */
export default function CrearAlimento({ nombreInicial = '', categoriaInicial, alimento, alGuardar, alBorrar, alCerrar }: Props) {
  const [v, setV] = useState(() => valoresIniciales(alimento, nombreInicial));
  const [categoria, setCategoria] = useState(alimento?.categoria ?? categoriaInicial ?? CREADOS_POR_TI);
  const [escogiendo, setEscogiendo] = useState(false);
  const [intento, setIntento] = useState(false);

  const g = num(v.gramos);
  const macrosKcal = num(v.proteinas || '0') * 4 + num(v.carbohidratos || '0') * 4 + num(v.grasas || '0') * 9;
  const kcal = v.kcal !== '' ? num(v.kcal) : macrosKcal;
  const errores = {
    nombre: !v.nombre.trim() ? 'Escribe el nombre del alimento.' : '',
    gramos: !(g > 0) ? 'Escribe cuántos gramos tiene la porción (sale en la etiqueta).' : '',
    kcal: !(kcal > 0) ? 'Escribe las calorías o los macros.' : '',
  };
  const valido = !errores.nombre && !errores.gramos && !errores.kcal;

  const guardar = () => {
    setIntento(true);
    if (!valido) return;
    const f = 100 / g;
    const porcion = v.porcion.trim();
    alGuardar({
      id: alimento?.id ?? `propio-${nuevoId()}`,
      nombre: v.nombre.trim(),
      categoria,
      propio: true,
      kcal: kcal * f,
      proteinas: num(v.proteinas || '0') * f,
      carbohidratos: num(v.carbohidratos || '0') * f,
      grasas: num(v.grasas || '0') * f,
      // Una porción llamada «g» se confundiría con anotar en gramos.
      porciones: [{ nombre: porcion && porcion.toLowerCase() !== 'g' ? porcion : 'porción', gramos: g }],
    });
  };

  const campo = (clave: keyof typeof v, etiqueta: string, unidad: string, placeholder = '0') => (
    <label className="campo-etiqueta">
      <span>{etiqueta}</span>
      <span className="campo-con-unidad">
        <input
          className="campo"
          inputMode="decimal"
          enterKeyHint={clave === 'grasas' ? 'done' : 'next'}
          value={v[clave]}
          placeholder={placeholder}
          onChange={(e) => setV({ ...v, [clave]: soloNumero(e.target.value) })}
        />
        <span>{unidad}</span>
      </span>
    </label>
  );

  return (
    <>
      <Hoja
        titulo={alimento ? 'Cambiar alimento' : 'Crear alimento'}
        subtitulo={alimento ? 'Lo que ya anotaste en tu diario no cambia.' : 'Copia los datos de la etiqueta para una porción.'}
        alCerrar={alCerrar}
        pie={<button className="boton-principal" onClick={guardar}>{alimento ? 'Guardar cambios' : 'Guardar alimento'}</button>}
      >
        <form
          className="formulario"
          onSubmit={(e) => {
            e.preventDefault();
            guardar();
          }}
          // "Siguiente" en el teclado pasa al próximo campo; en el último, guarda.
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
              value={v.nombre}
              enterKeyHint="next"
              autoCapitalize="sentences"
              placeholder="Ej. Proteína en polvo"
              onChange={(e) => setV({ ...v, nombre: e.target.value })}
            />
            {intento && errores.nombre && <small className="error">{errores.nombre}</small>}
          </label>

          <div className="campo-etiqueta">
            <span id="etiqueta-categoria">Categoría (opcional)</span>
            <button
              type="button"
              className="campo campo-boton"
              aria-labelledby="etiqueta-categoria valor-categoria"
              aria-haspopup="dialog"
              onClick={() => setEscogiendo(true)}
            >
              <span id="valor-categoria" className={categoria === CREADOS_POR_TI ? 'sin-escoger' : ''}>
                {categoria === CREADOS_POR_TI ? 'Escoge una' : categoria}
              </span>
              <Icono nombre="adelante" tamano={18} />
            </button>
          </div>

          <div className="dos-columnas">
            <label className="campo-etiqueta">
              <span>Porción</span>
              <input
                className="campo"
                value={v.porcion}
                enterKeyHint="next"
                placeholder="scoop, paquete…"
                onChange={(e) => setV({ ...v, porcion: e.target.value })}
              />
            </label>
            {campo('gramos', 'Peso de la porción', 'g', '30')}
          </div>
          {intento && errores.gramos && <small className="error">{errores.gramos}</small>}

          <div className="dos-columnas">
            {campo('kcal', 'Calorías', 'kcal', macrosKcal > 0 ? entero(macrosKcal) : '0')}
            {campo('proteinas', 'Proteínas', 'g')}
            {campo('carbohidratos', 'Carbohidratos', 'g')}
            {campo('grasas', 'Grasas', 'g')}
          </div>
          {v.kcal === '' && macrosKcal > 0 && (
            <p className="nota">Si no pones las calorías, las calculamos con los macros: {entero(macrosKcal)} kcal.</p>
          )}
          {intento && errores.kcal && <small className="error">{errores.kcal}</small>}
        </form>
        {alBorrar && (
          <button className="boton-texto peligro" onClick={alBorrar}>
            <Icono nombre="papelera" tamano={18} />
            Borrar de mis alimentos
          </button>
        )}
      </Hoja>
      {escogiendo && (
        <HojaCategoria
          valor={categoria}
          alElegir={(c) => {
            setCategoria(c);
            setEscogiendo(false);
          }}
          alCerrar={() => setEscogiendo(false)}
        />
      )}
    </>
  );
}

/** Las categorías de los filtros, todas a la vista. Al tocar una queda escogida y se cierra. */
function HojaCategoria({ valor, alElegir, alCerrar }: { valor: string; alElegir: (categoria: string) => void; alCerrar: () => void }) {
  return (
    <Hoja titulo="Categoría" subtitulo="Sale en ese filtro cuando agregas comida." alCerrar={alCerrar}>
      <div className="categorias" role="radiogroup" aria-label="Categoría">
        {CATEGORIAS.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={valor === c}
            className={valor === c ? 'activa' : ''}
            onClick={() => alElegir(c)}
          >
            {c}
          </button>
        ))}
      </div>
      {valor !== CREADOS_POR_TI && (
        <button className="boton-texto" onClick={() => alElegir(CREADOS_POR_TI)}>
          Quitar la categoría
        </button>
      )}
    </Hoja>
  );
}
