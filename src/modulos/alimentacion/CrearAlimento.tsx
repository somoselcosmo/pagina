import { useRef, useState, type RefObject } from 'react';
import { mayuscula } from '../../base/fechas';
import { leerDecimal, limpiar, nuevoId, paraCampo, soloDecimal } from '../../base/formato';
import Hoja from '../../piezas/Hoja';
import { CATEGORIAS } from './base';
import { nutrientesDe } from './cuentas';
import Icono from './Icono';
import { redondo } from './porciones';
import { LARGO, LIMITES, type Alimento } from './tipos';

interface Props {
  nombreInicial?: string;
  /** La que ya viene puesta: la del filtro que se estaba viendo */
  categoriaInicial?: string;
  /** Si viene, se cambia ese alimento propio en vez de crear uno */
  alimento?: Alimento;
  alGuardar: (a: Alimento) => void;
  /** Si viene, muestra el botón para borrarlo */
  alBorrar?: () => void;
  alCerrar: () => void;
}

/** Los campos: vacíos, o con lo que tiene la primera porción del alimento, como en una etiqueta. */
function camposDe(a: Alimento | undefined, nombre: string) {
  if (!a) return { nombre: mayuscula(nombre).slice(0, LARGO.alimento), porcion: '', gramos: '', kcal: '', proteinas: '', carbohidratos: '', grasas: '' };
  const p = a.porciones[0] ?? { nombre: '', gramos: 100 };
  const n = nutrientesDe(a, p.gramos);
  return {
    nombre: a.nombre, porcion: p.nombre, gramos: paraCampo(p.gramos), kcal: paraCampo(n.kcal), proteinas: paraCampo(n.proteinas),
    carbohidratos: paraCampo(n.carbohidratos), grasas: paraCampo(n.grasas),
  };
}

const NUMEROS = ['gramos', 'kcal', 'proteinas', 'carbohidratos', 'grasas'] as const;

/** Crear un alimento copiando la etiqueta (los valores de una porción), o cambiar uno propio. */
export default function CrearAlimento({ nombreInicial = '', categoriaInicial = '', alimento: a, alGuardar, alBorrar, alCerrar }: Props) {
  const [id] = useState(() => a?.id ?? `propio-${nuevoId()}`);
  const [antes] = useState(() => camposDe(a, nombreInicial));
  const [v, setV] = useState(antes);
  const [categoria, setCategoria] = useState(a?.categoria ?? categoriaInicial);
  const [escogiendo, setEscogiendo] = useState(false);
  const [intento, setIntento] = useState(false);
  const campoNombre = useRef<HTMLInputElement>(null);
  const campoGramos = useRef<HTMLInputElement>(null);
  const campoKcal = useRef<HTMLInputElement>(null);

  const macros = { proteinas: leerDecimal(v.proteinas), carbohidratos: leerDecimal(v.carbohidratos), grasas: leerDecimal(v.grasas) };
  const calculadas = macros.proteinas * 4 + macros.carbohidratos * 4 + macros.grasas * 9;
  const gramos = leerDecimal(v.gramos);
  const kcal = v.kcal === '' ? calculadas : leerDecimal(v.kcal);
  const errores = {
    nombre: limpiar(v.nombre) ? '' : 'Escribe el nombre del alimento.',
    gramos: gramos > LIMITES.gramos[1] ? 'Lo máximo es 5.000 gramos.' : gramos > 0 ? '' : 'Escribe cuántos gramos tiene la porción: sale en la etiqueta.',
    kcal: kcal > 0 ? '' : 'Escribe las calorías o los macros.',
  };

  const guardar = () => {
    setIntento(true);
    if (errores.nombre) return campoNombre.current?.focus();
    if (errores.gramos) return campoGramos.current?.focus();
    if (errores.kcal) return campoKcal.current?.focus();
    const porcion = limpiar(v.porcion);
    const veces = 100 / gramos;
    // Lo que no se tocó no se vuelve a calcular con las cifras redondeadas del campo.
    const igual = a && NUMEROS.every((c) => v[c] === antes[c]);
    const valores = igual
      ? { kcal: a.kcal, proteinas: a.proteinas, carbohidratos: a.carbohidratos, grasas: a.grasas }
      : { kcal: kcal * veces, proteinas: macros.proteinas * veces, carbohidratos: macros.carbohidratos * veces, grasas: macros.grasas * veces };
    // Una porción llamada «g» se confundiría con anotar en gramos.
    const primera = { nombre: /^g?$/i.test(porcion) ? 'porción' : porcion, gramos: (igual && a.porciones[0]?.gramos) || gramos };
    const otras = a?.porciones.slice(1).filter((p) => p.nombre !== primera.nombre) ?? [];
    alGuardar({ id, nombre: limpiar(v.nombre), categoria, ...valores, porciones: [primera, ...otras], propio: true });
  };

  const numero = (clave: (typeof NUMEROS)[number], etiqueta: string, unidad: string, ejemplo = '0', ref?: RefObject<HTMLInputElement | null>) => (
    <label className="av-campo-etiqueta">
      <span>{etiqueta}</span>
      <span className="av-campo-con-unidad">
        <input
          ref={ref}
          className="av-campo"
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint={clave === 'grasas' ? 'done' : 'next'}
          value={v[clave]}
          placeholder={ejemplo}
          onChange={(e) => setV({ ...v, [clave]: soloDecimal(e.target.value) })}
        />
        <span>{unidad}</span>
      </span>
    </label>
  );
  const error = (cual: keyof typeof errores) =>
    intento &&
    errores[cual] && (
      <small className="av-error" role="alert">
        {errores[cual]}
      </small>
    );

  return (
    <>
      <Hoja
        titulo={a ? 'Cambiar alimento' : 'Crear alimento'}
        subtitulo={a ? 'Lo que ya anotaste en tu diario no cambia.' : 'Copia los datos de la etiqueta para una porción.'}
        alCerrar={alCerrar}
        aMedias={JSON.stringify(v) !== JSON.stringify(antes)}
        pie={
          <button type="button" className="av-boton-principal" onClick={guardar}>
            {a ? 'Guardar cambios' : 'Guardar alimento'}
          </button>
        }
      >
        <form
          className="av-formulario"
          onSubmit={(e) => {
            e.preventDefault();
            guardar();
          }}
          // «Siguiente» en el teclado pasa al próximo campo; en el último, guarda.
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || !(e.target instanceof HTMLInputElement)) return;
            e.preventDefault();
            const campos = [...e.currentTarget.querySelectorAll('input')];
            const i = campos.indexOf(e.target);
            if (i < campos.length - 1) return campos[i + 1].focus();
            e.target.blur();
            guardar();
          }}
        >
          <label className="av-campo-etiqueta">
            <span>Nombre</span>
            <input
              ref={campoNombre}
              className="av-campo"
              value={v.nombre}
              maxLength={LARGO.alimento}
              enterKeyHint="next"
              autoComplete="off"
              autoCapitalize="sentences"
              placeholder="Granola de la tienda"
              onChange={(e) => setV({ ...v, nombre: e.target.value })}
            />
            {error('nombre')}
          </label>

          <div className="av-campo-etiqueta">
            <span id="etiqueta-categoria">Categoría (opcional)</span>
            <button
              type="button"
              className="av-campo av-campo-boton"
              aria-labelledby="etiqueta-categoria valor-categoria"
              aria-haspopup="dialog"
              onClick={() => setEscogiendo(true)}
            >
              <span id="valor-categoria" className={categoria ? '' : 'av-sin-escoger'}>
                {categoria || 'Escoge una'}
              </span>
              <Icono nombre="adelante" tamano={18} />
            </button>
          </div>

          <div className="av-dos-columnas">
            <label className="av-campo-etiqueta">
              <span>Porción</span>
              <input
                className="av-campo"
                value={v.porcion}
                maxLength={LARGO.porcion}
                enterKeyHint="next"
                autoComplete="off"
                autoCapitalize="none"
                placeholder="scoop, vaso…"
                onChange={(e) => setV({ ...v, porcion: e.target.value })}
              />
            </label>
            {numero('gramos', 'Peso de la porción', 'g', '30', campoGramos)}
          </div>
          {error('gramos')}

          <div className="av-dos-columnas">
            {numero('kcal', 'Calorías', 'kcal', calculadas > 0 ? redondo(calculadas) : '0', campoKcal)}
            {numero('proteinas', 'Proteínas', 'g')}
            {numero('carbohidratos', 'Carbohidratos', 'g')}
            {numero('grasas', 'Grasas', 'g')}
          </div>
          {v.kcal === '' && calculadas > 0 && (
            <p className="av-nota">Si no pones las calorías, las calculamos con los macros: {redondo(calculadas)} kcal.</p>
          )}
          {error('kcal')}
        </form>
        {alBorrar && (
          <button type="button" className="av-boton-texto av-peligro" onClick={alBorrar}>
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
      <div className="av-categorias" role="radiogroup" aria-label="Categoría">
        {CATEGORIAS.map((c) => (
          <button key={c} type="button" role="radio" aria-checked={valor === c} className={valor === c ? 'av-activa' : ''} onClick={() => alElegir(c)}>
            {c}
          </button>
        ))}
      </div>
      {valor && (
        <button type="button" className="av-boton-texto" onClick={() => alElegir('')}>
          Quitar la categoría
        </button>
      )}
    </Hoja>
  );
}
