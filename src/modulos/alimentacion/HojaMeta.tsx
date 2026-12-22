import { useRef, useState } from 'react';
import { leerDecimal, paraCampo, porciento } from '../../base/formato';
import { Campos, CampoFecha, CampoNumero } from '../../piezas/Campo';
import Casilla from '../../piezas/Casilla';
import Escoger from '../../piezas/Escoger';
import Hoja from '../../piezas/Hoja';
import Icono from '../../piezas/Icono';
import Segmento from '../../piezas/Segmento';
import { ajuste, calcular, edad, kilosAlMes, MAYOR_DE_EDAD, META_BAJA, metaDe, pesoDe } from './cuentas';
import { FALTA_PERMISO, TextoPermisoPeso } from './Permiso';
import { decimal, redondo } from './porciones';
import { dentro, LIMITES, type Actividad, type Cuerpo, type DatosAlimentacion, type Objetivo, type Ritmo, type Sexo } from './tipos';

const FORMAS = [
  { valor: 'calculada', texto: 'Calcularla' },
  { valor: 'a-mano', texto: 'Escribirla yo' },
] as const;
type Forma = (typeof FORMAS)[number]['valor'];

const SEXOS = [
  { valor: 'mujer', texto: 'Mujer' },
  { valor: 'hombre', texto: 'Hombre' },
] as const;

const EJERCICIO = [
  { valor: 'sedentario', titulo: 'Ninguno', detalle: 'Casi todo el día sentado.' },
  { valor: 'ligero', titulo: '1 o 2 días por semana', detalle: 'Ejercicio de vez en cuando.' },
  { valor: 'moderado', titulo: '3 a 5 días por semana', detalle: 'Gimnasio, correr, nadar o un deporte.' },
  { valor: 'activo', titulo: '6 o 7 días por semana', detalle: 'Entrenas casi todos los días.' },
  { valor: 'muy_activo', titulo: 'Todos los días y trabajo físico', detalle: 'Entrenas fuerte y tu trabajo es de mucho movimiento.' },
] as const;

const OBJETIVOS = [
  { valor: 'bajar', texto: 'Bajar' },
  { valor: 'mantener', texto: 'Mantener' },
  { valor: 'subir', texto: 'Subir' },
] as const;

type Falla = Partial<Record<'sexo' | 'nacimiento' | 'altura' | 'peso' | 'actividad' | 'objetivo' | 'permiso' | 'kcal', string>>;

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  alCalcular: (c: Cuerpo) => void;
  alEscribir: (kcal: number) => void;
  alQuitar: () => void;
  alCerrar: () => void;
}

/** La meta de calorías: calculada con los datos del cuerpo, o escrita a mano sin dar ninguno. */
export default function HojaMeta({ datos, hoy, alCalcular, alEscribir, alQuitar, alCerrar }: Props) {
  const c = datos.cuerpo;
  const kg = pesoDe(datos, hoy);
  const actual = metaDe(datos, hoy);
  const [forma, setForma] = useState<Forma>(datos.metaKcal !== null ? 'a-mano' : 'calculada');
  const [sexo, setSexo] = useState<Sexo | ''>(c?.sexo ?? '');
  const [nacimiento, setNacimiento] = useState(c?.nacimiento ?? '');
  const [altura, setAltura] = useState(c ? String(c.alturaCm) : '');
  const [peso, setPeso] = useState(kg === null ? '' : paraCampo(kg));
  const [actividad, setActividad] = useState<Actividad | ''>(c?.actividad ?? '');
  const [objetivo, setObjetivo] = useState<Objetivo | ''>(c?.objetivo ?? '');
  const [ritmo, setRitmo] = useState<Ritmo>(c?.ritmo ?? 'despacio');
  const [acepta, setAcepta] = useState(false);
  const [kcal, setKcal] = useState(datos.metaKcal === null ? '' : String(datos.metaKcal));
  const [falla, setFalla] = useState<Falla>({});
  const [tocada, setTocada] = useState(false);
  const formulario = useRef<HTMLDivElement>(null);

  /** Pone un valor y borra el error que tuviera ese campo. */
  const con =
    <T,>(cual: keyof Falla, poner: (v: T) => void) =>
    (v: T) => {
      poner(v);
      setTocada(true);
      setFalla(({ [cual]: _, ...otras }) => otras);
    };

  const alturaCm = leerDecimal(altura);
  const pesoKg = Math.round(leerDecimal(peso) * 10) / 10;
  const anios = nacimiento ? edad(nacimiento, hoy) : null;
  const menor = anios !== null && anios < MAYOR_DE_EDAD;
  /** Un año a medio escribir */
  const otroAnio = anios !== null && anios > 110;
  const completo = sexo && nacimiento && !otroAnio && actividad && objetivo && dentro(alturaCm, LIMITES.alturaCm) && dentro(pesoKg, LIMITES.pesoKg);
  const cuerpo: Cuerpo | null = completo ? { sexo, nacimiento, alturaCm, pesoKg, actividad, objetivo, ritmo } : null;
  const r = cuerpo && calcular(cuerpo, pesoKg, hoy);
  const deLaFormula = c && kg !== null ? calcular(c, kg, hoy) : null;
  const escrita = Number(kcal);
  const calculada = forma === 'calculada';

  const guardar = () => {
    const f: Falla = calculada
      ? {
          ...(!sexo && { sexo: 'Escoge una opción.' }),
          ...(!nacimiento && { nacimiento: 'Escoge tu fecha de nacimiento.' }),
          ...(otroAnio && { nacimiento: 'Revisa el año.' }),
          ...(menor && { nacimiento: 'La fórmula es solo para mayores de 18 años.' }),
          ...(!dentro(alturaCm, LIMITES.alturaCm) && { altura: 'Entre 120 y 220 cm.' }),
          ...(!dentro(pesoKg, LIMITES.pesoKg) && { peso: 'Entre 20 y 400 kg.' }),
          ...(!actividad && { actividad: 'Escoge una opción.' }),
          ...(!objetivo && { objetivo: 'Escoge una opción.' }),
          ...(!datos.permisoPeso && !acepta && { permiso: FALTA_PERMISO }),
        }
      : { ...(!dentro(escrita, LIMITES.metaKcal) && { kcal: 'Escribe un número entre 1.000 y 6.000.' }) };
    setFalla(f);
    const primera = Object.keys(f)[0];
    if (primera) return formulario.current?.querySelector<HTMLElement>(`[data-campo=${primera}] input`)?.focus();
    if (!calculada) alEscribir(escrita);
    else if (cuerpo) alCalcular(cuerpo);
  };

  /** Para los que no son campos de texto: el error va debajo del grupo. */
  const error = (cual: keyof Falla) =>
    falla[cual] && (
      <p className="error" role="alert">
        {falla[cual]}
      </p>
    );

  return (
    <Hoja
      titulo="Meta de calorías"
      alCerrar={alCerrar}
      aMedias={tocada}
      pie={
        <>
          {calculada && (
            <p className="pie-total" aria-live="polite">
              {r ? (
                <strong>{redondo(r.kcal)} kcal al día</strong>
              ) : (
                <span>{menor ? 'La fórmula es solo para mayores de 18 años.' : 'Completa los datos y aquí sale tu meta.'}</span>
              )}
            </p>
          )}
          <div className="pie-fila">
            {actual && (
              <button type="button" className="boton boton-suave boton-solo-icono" onClick={alQuitar} aria-label="Quitar la meta">
                <Icono nombre="basura" />
              </button>
            )}
            <button type="button" className="boton" onClick={guardar}>
              Guardar meta
            </button>
          </div>
        </>
      }
    >
      <Segmento
        etiqueta="Cómo poner la meta"
        opciones={FORMAS}
        valor={forma}
        alCambiar={(f) => {
          setForma(f);
          setFalla({});
        }}
      />
      {calculada ? (
        <div className="campos" ref={formulario}>
          <div data-campo="sexo">
            <p className="etiqueta">Sexo</p>
            <Segmento etiqueta="Sexo" opciones={SEXOS} valor={sexo} alCambiar={con('sexo', setSexo)} />
            {error('sexo')}
          </div>
          <Campos alTerminar={() => {}}>
            <div data-campo="nacimiento">
              <CampoFecha
                etiqueta="Fecha de nacimiento"
                valor={nacimiento}
                alCambiar={con('nacimiento', setNacimiento)}
                // Con un tope, el calendario se abre cerca de donde está la fecha y no en hoy.
                hasta={`${Number(hoy.slice(0, 4)) - MAYOR_DE_EDAD}${hoy.slice(4)}`}
                error={falla.nacimiento}
                obligatoria
              />
            </div>
            <div className="campos-dos">
              <div data-campo="altura">
                <CampoNumero etiqueta="Estatura" valor={altura} alCambiar={con('altura', setAltura)} unidad="cm" ejemplo="165" entero error={falla.altura} />
              </div>
              <div data-campo="peso">
                <CampoNumero etiqueta="Peso" valor={peso} alCambiar={con('peso', setPeso)} unidad="kg" ejemplo="65,5" ultimo error={falla.peso} />
              </div>
            </div>
          </Campos>
          <div data-campo="actividad">
            <p className="etiqueta">Cuánto ejercicio vas a hacer</p>
            <Escoger etiqueta="Cuánto ejercicio vas a hacer" opciones={EJERCICIO} valor={actividad} alCambiar={con('actividad', setActividad)} />
            {error('actividad')}
          </div>
          <div data-campo="objetivo">
            <p className="etiqueta">Qué quieres lograr con tu peso</p>
            <Segmento etiqueta="Qué quieres lograr con tu peso" opciones={OBJETIVOS} valor={objetivo} alCambiar={con('objetivo', setObjetivo)} />
            {error('objetivo')}
          </div>
          {objetivo === 'subir' && (
            <Escoger
              etiqueta="Qué tan rápido"
              opciones={(['despacio', 'rapido'] as const).map((valor) => {
                const mas = r && Math.round((r.gasto * ajuste('subir', valor)) / 10) * 10;
                return {
                  valor,
                  titulo: valor === 'despacio' ? 'Despacio' : 'Más rápido',
                  detalle: `${mas ? `Unas ${redondo(mas)} kcal más al día: cerca de ${decimal(kilosAlMes(mas))} kg al mes` : 'Se sube de peso'}, ${
                    valor === 'despacio' ? 'con menos grasa' : 'pero también más grasa'
                  }.`,
                };
              })}
              valor={ritmo}
              alCambiar={con('objetivo', setRitmo)}
            />
          )}
          {!datos.permisoPeso && (
            <div data-campo="permiso">
              <Casilla marcada={acepta} alCambiar={con('permiso', setAcepta)} error={falla.permiso}>
                <TextoPermisoPeso />
              </Casilla>
            </div>
          )}
          {r && cuerpo && (
            <p className="ayuda">
              Gastas unas {redondo(r.gasto)} kcal al día
              {cuerpo.objetivo === 'mantener' ? ', y esa es la meta' : `, y se le ${cuerpo.objetivo === 'bajar' ? 'resta' : 'suma'} un ${porciento(Math.abs(ajuste(cuerpo.objetivo, ritmo)))}`}.
              {r.minimo && ` Como daba menos de ${redondo(r.kcal)}, se deja en ese mínimo.`} Es una estimación con la fórmula de Mifflin-St Jeor, y se ajusta sola cuando
              anotas tu peso.
            </p>
          )}
        </div>
      ) : (
        <div className="campos" ref={formulario}>
          <Campos alTerminar={guardar}>
            <div data-campo="kcal">
              <CampoNumero
                etiqueta="Calorías al día"
                valor={kcal}
                alCambiar={con('kcal', setKcal)}
                unidad="kcal"
                ejemplo={deLaFormula ? String(deLaFormula.kcal) : '2000'}
                entero
                ultimo
                error={falla.kcal}
              />
            </div>
          </Campos>
          {dentro(escrita, LIMITES.metaKcal) && escrita < META_BAJA && (
            <p className="advertencia" role="status">
              <Icono nombre="alerta" tamano={20} />
              <span>Es muy poco para la mayoría de los adultos. Úsala solo si te la dio un médico o un nutricionista.</span>
            </p>
          )}
          <p className="ayuda">
            {deLaFormula
              ? `La calculada para ti es ${redondo(deLaFormula.kcal)} kcal. Puedes volver a ella cuando quieras.`
              : 'Por ejemplo, la que te dio tu nutricionista. Así no tienes que dar tu peso ni ningún otro dato.'}
          </p>
        </div>
      )}
    </Hoja>
  );
}
