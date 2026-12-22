import { useRef, useState } from 'react';
import { mayuscula } from '../../base/fechas';
import { leerDecimal, limpiar, nuevoId, paraCampo } from '../../base/formato';
import { Campos, CampoNumero, CampoTexto } from '../../piezas/Campo';
import Hoja from '../../piezas/Hoja';
import Icono from '../../piezas/Icono';
import { CATEGORIAS } from './base';
import { nutrientesDe } from './cuentas';
import type { AlimentoPorCrear } from './hojas';
import { kcalDeMacros } from './Macros';
import { redondo } from './porciones';
import { LARGO, LIMITES, type Alimento } from './tipos';

interface Props extends AlimentoPorCrear {
  alGuardar: (a: Alimento) => void;
  alCerrar: () => void;
}

/** Los campos llenos con lo que tiene la primera porción del alimento, como en una etiqueta. */
function camposDe(a: Alimento | undefined, nombre = '') {
  if (!a) return { nombre: mayuscula(nombre).slice(0, LARGO.alimento), porcion: '', gramos: '', kcal: '', proteinas: '', carbohidratos: '', grasas: '' };
  const p = a.porciones[0] ?? { nombre: '', gramos: 100 };
  const n = nutrientesDe(a, p.gramos);
  return {
    nombre: a.nombre, porcion: p.nombre, gramos: paraCampo(p.gramos), kcal: paraCampo(n.kcal), proteinas: paraCampo(n.proteinas),
    carbohidratos: paraCampo(n.carbohidratos), grasas: paraCampo(n.grasas),
  };
}

/** Crear un alimento copiando la etiqueta, o cambiar uno propio. */
export default function HojaCrear({ alimento: a, nombre, categoria: inicial = '', alGuardar, alCerrar }: Props) {
  const [id] = useState(() => a?.id ?? `propio-${nuevoId()}`);
  const [antes] = useState(() => camposDe(a, nombre));
  const [v, setV] = useState(antes);
  const [categoria, setCategoria] = useState(a?.categoria ?? inicial);
  const [escogiendo, setEscogiendo] = useState(false);
  const [errores, setErrores] = useState<{ nombre?: string; gramos?: string; kcal?: string }>({});
  const campoNombre = useRef<HTMLInputElement>(null);
  const campoGramos = useRef<HTMLInputElement>(null);
  const campoKcal = useRef<HTMLInputElement>(null);

  const macros = { proteinas: leerDecimal(v.proteinas), carbohidratos: leerDecimal(v.carbohidratos), grasas: leerDecimal(v.grasas) };
  const calculadas = kcalDeMacros(macros);
  const kcal = v.kcal === '' ? calculadas : leerDecimal(v.kcal);
  const gramos = leerDecimal(v.gramos);
  const poner = (cual: keyof typeof v) => (t: string) => {
    setV((x) => ({ ...x, [cual]: t }));
    setErrores({});
  };

  const guardar = () => {
    const n = limpiar(v.nombre);
    const e = {
      ...(!n && { nombre: 'Escribe el nombre del alimento.' }),
      ...(!(gramos > 0) && { gramos: 'Escribe cuánto pesa la porción. Sale en la etiqueta.' }),
      ...(gramos > LIMITES.gramos[1] && { gramos: 'Lo máximo es 5.000 gramos.' }),
      ...(!(kcal > 0) && { kcal: 'Escribe las calorías o los nutrientes.' }),
    };
    setErrores(e);
    if (e.nombre) return campoNombre.current?.focus();
    if (e.gramos) return campoGramos.current?.focus();
    if (e.kcal) return campoKcal.current?.focus();
    const porcion = limpiar(v.porcion);
    const veces = 100 / gramos;
    // Lo que no se tocó no se vuelve a calcular con las cifras redondeadas del campo.
    const igual = a && (['gramos', 'kcal', 'proteinas', 'carbohidratos', 'grasas'] as const).every((c) => v[c] === antes[c]);
    const valores = igual
      ? { kcal: a.kcal, proteinas: a.proteinas, carbohidratos: a.carbohidratos, grasas: a.grasas }
      : { kcal: kcal * veces, proteinas: macros.proteinas * veces, carbohidratos: macros.carbohidratos * veces, grasas: macros.grasas * veces };
    // Una porción llamada «g» se confundiría con anotar en gramos.
    const primera = { nombre: /^g?$/i.test(porcion) ? 'porción' : porcion, gramos: igual ? a.porciones[0].gramos : gramos };
    alGuardar({ id, nombre: n, categoria, ...valores, porciones: [primera, ...(a?.porciones.slice(1).filter((p) => p.nombre !== primera.nombre) ?? [])], propio: true });
  };

  return (
    <>
      <Hoja
        titulo={a ? 'Cambiar alimento' : 'Crear alimento'}
        subtitulo={a ? 'Lo que ya anotaste en tu diario no cambia.' : 'Copia lo que dice la etiqueta para una porción.'}
        alCerrar={alCerrar}
        foco={a || v.nombre ? undefined : campoNombre}
        aMedias={JSON.stringify(v) !== JSON.stringify(antes)}
        pie={
          <button type="button" className="boton" onClick={guardar}>
            {a ? 'Guardar cambios' : 'Crear alimento'}
          </button>
        }
      >
        <Campos alTerminar={guardar}>
          <CampoTexto etiqueta="Nombre" campo={campoNombre} valor={v.nombre} alCambiar={poner('nombre')} maximo={LARGO.alimento} ejemplo="Granola de la tienda" error={errores.nombre} />
          <div className="campos-dos">
            <CampoTexto etiqueta="Porción" valor={v.porcion} alCambiar={poner('porcion')} maximo={LARGO.porcion} ejemplo="taza, paquete…" mayuscula={false} />
            <CampoNumero etiqueta="Lo que pesa" campo={campoGramos} valor={v.gramos} alCambiar={poner('gramos')} unidad="g" ejemplo="30" error={errores.gramos} />
            <CampoNumero
              etiqueta="Calorías"
              campo={campoKcal}
              valor={v.kcal}
              alCambiar={poner('kcal')}
              unidad="kcal"
              ejemplo={calculadas > 0 ? redondo(calculadas) : '120'}
              error={errores.kcal}
            />
            <CampoNumero etiqueta="Proteínas" valor={v.proteinas} alCambiar={poner('proteinas')} unidad="g" ejemplo="0" />
            <CampoNumero etiqueta="Carbohidratos" valor={v.carbohidratos} alCambiar={poner('carbohidratos')} unidad="g" ejemplo="0" />
            <CampoNumero etiqueta="Grasas" valor={v.grasas} alCambiar={poner('grasas')} unidad="g" ejemplo="0" ultimo />
          </div>
        </Campos>
        {v.kcal === '' && calculadas > 0 && <p className="ayuda">Si no escribes las calorías, quedan las que suman los nutrientes: {redondo(calculadas)} kcal.</p>}
        <div>
          <p className="etiqueta">Categoría (opcional)</p>
          <button type="button" className="boton boton-suave" onClick={() => setEscogiendo(true)}>
            <Icono nombre="etiqueta" tamano={20} /> {categoria || 'Escoger una'}
          </button>
        </div>
      </Hoja>
      {escogiendo && (
        <Hoja titulo="Categoría" subtitulo="Con ella aparece junto a los alimentos parecidos." alCerrar={() => setEscogiendo(false)}>
          <div className="opciones" role="group" aria-label="Categorías">
            {CATEGORIAS.map((c) => (
              <button
                type="button"
                key={c}
                className="opcion"
                aria-pressed={c === categoria}
                onClick={() => {
                  setCategoria(c === categoria ? '' : c);
                  setEscogiendo(false);
                }}
              >
                {c}
              </button>
            ))}
          </div>
          {categoria && (
            <button
              type="button"
              className="boton boton-suave"
              onClick={() => {
                setCategoria('');
                setEscogiendo(false);
              }}
            >
              Dejarlo sin categoría
            </button>
          )}
        </Hoja>
      )}
    </>
  );
}
