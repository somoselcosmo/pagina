import { litros, VASO_ML, VASOS_A_MANO } from '../lib/agua';
import { AJUSTE_SUBIR, edad, kilosAlMes } from '../lib/calculos';
import { aISO, diasDelMes, MESES } from '../lib/fechas';
import { decimal, entero } from '../lib/formato';
import type { Actividad, Objetivo, Ritmo, Sexo } from '../lib/tipos';
import Rueda, { type OpcionRueda } from './Rueda';

const rango = (desde: number, hasta: number) => Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);
const numeros = (desde: number, hasta: number): OpcionRueda<number>[] =>
  rango(desde, hasta).map((n) => ({ valor: n, texto: String(n) }));

export const EDAD_MINIMA = 14;
export const EDAD_MAXIMA = 100;

/** Fecha por defecto: 1 de enero de hace 25 años. */
export function fechaPorDefecto(hoy = new Date()) {
  return aISO(new Date(hoy.getFullYear() - 25, 0, 1));
}

/** Fecha de nacimiento con tres ruedas: día, mes y año. Muestra la edad en vivo. */
export function SelectorFecha({ valor, alCambiar }: { valor: string; alCambiar: (iso: string) => void }) {
  const [a, m, d] = valor.split('-').map(Number);
  const anioActual = new Date().getFullYear();
  const maxDia = diasDelMes(m - 1, a);
  const poner = (anio: number, mes: number, dia: number) =>
    alCambiar(aISO(new Date(anio, mes - 1, Math.min(dia, diasDelMes(mes - 1, anio)))));
  const anios = edad(valor);

  return (
    <div className="selector">
      <div className="ruedas">
        <Rueda etiqueta="Día" ancho="22%" opciones={numeros(1, maxDia)} valor={Math.min(d, maxDia)} alCambiar={(v) => poner(a, m, v)} />
        <Rueda
          etiqueta="Mes"
          ancho="44%"
          opciones={MESES.map((nombre, i) => ({ valor: i + 1, texto: nombre }))}
          valor={m}
          alCambiar={(v) => poner(a, v, d)}
        />
        <Rueda
          etiqueta="Año"
          ancho="30%"
          opciones={numeros(anioActual - EDAD_MAXIMA, anioActual - EDAD_MINIMA).reverse()}
          valor={a}
          alCambiar={(v) => poner(v, m, d)}
        />
      </div>
      <p className="selector-nota">{anios >= EDAD_MINIMA ? `Tienes ${anios} años` : `La app es para mayores de ${EDAD_MINIMA} años`}</p>
    </div>
  );
}

/** Altura en centímetros. */
export function SelectorAltura({ valor, alCambiar }: { valor: number; alCambiar: (cm: number) => void }) {
  return (
    <div className="selector">
      <div className="ruedas">
        <Rueda etiqueta="Altura en centímetros" ancho="40%" opciones={numeros(120, 220)} valor={valor} alCambiar={alCambiar} />
        <span className="ruedas-unidad">cm</span>
      </div>
      <p className="selector-nota">{decimal(valor / 100, 2)} m</p>
    </div>
  );
}

const DECIMALES = rango(0, 9).map((n) => ({ valor: n, texto: `,${n}` }));

/** Peso en kilos con un decimal: dos ruedas (kilos y décimas). */
export function SelectorPeso({ valor, alCambiar }: { valor: number; alCambiar: (kg: number) => void }) {
  const kilos = Math.floor(valor + 1e-9);
  const decimas = Math.round((valor - kilos) * 10);
  return (
    <div className="selector">
      <div className="ruedas">
        <Rueda etiqueta="Kilos" ancho="34%" opciones={numeros(30, 200)} valor={kilos} alCambiar={(k) => alCambiar(k + decimas / 10)} />
        <Rueda etiqueta="Décimas de kilo" ancho="22%" opciones={DECIMALES} valor={decimas} alCambiar={(dd) => alCambiar(kilos + dd / 10)} />
        <span className="ruedas-unidad">kg</span>
      </div>
    </div>
  );
}

/** Meta de agua en vasos de 250 ml (se guarda en ml). */
export function SelectorVasos({ valor, alCambiar }: { valor: number; alCambiar: (ml: number) => void }) {
  const vasos = Math.round(valor / VASO_ML);
  return (
    <div className="selector">
      <div className="ruedas">
        <Rueda
          etiqueta="Vasos de agua al día"
          ancho="34%"
          opciones={numeros(VASOS_A_MANO.min, VASOS_A_MANO.max)}
          valor={vasos}
          alCambiar={(v) => alCambiar(v * VASO_ML)}
        />
        <span className="ruedas-unidad">vasos</span>
      </div>
      <p className="selector-nota">{litros(vasos * VASO_ML)} litros al día</p>
    </div>
  );
}

export const OPCIONES_SEXO: { valor: Sexo; titulo: string }[] = [
  { valor: 'mujer', titulo: 'Mujer' },
  { valor: 'hombre', titulo: 'Hombre' },
];

/** Cuánto ejercicio vas a hacer: el que piensas hacer, aunque todavía no hayas empezado. */
export const ACTIVIDADES: { valor: Actividad; titulo: string; detalle: string }[] = [
  { valor: 'sedentario', titulo: 'Ninguno', detalle: 'Sin ejercicio y casi todo el día sentado' },
  { valor: 'ligero', titulo: '1 o 2 días por semana', detalle: 'Ejercicio de vez en cuando' },
  { valor: 'moderado', titulo: '3 a 5 días por semana', detalle: 'Gimnasio, correr, nadar o un deporte' },
  { valor: 'activo', titulo: '6 o 7 días por semana', detalle: 'Entrenas casi todos los días' },
  { valor: 'muy_activo', titulo: 'Todos los días y trabajo físico', detalle: 'Entrenas fuerte y tu trabajo es de mucho movimiento' },
];

export const PREGUNTA_EJERCICIO = '¿Cuánto ejercicio vas a hacer?';
export const AYUDA_EJERCICIO = 'Cuenta el que piensas hacer, aunque todavía no hayas empezado.';

export const OBJETIVOS: { valor: Objetivo; titulo: string; detalle: string }[] = [
  { valor: 'bajar', titulo: 'Bajar de peso', detalle: 'Comer un poco menos de lo que gastas' },
  { valor: 'mantener', titulo: 'Mantener mi peso', detalle: 'Comer lo mismo que gastas' },
  { valor: 'subir', titulo: 'Subir de peso', detalle: 'Comer un poco más de lo que gastas, para ganar peso y músculo' },
];

export const PREGUNTA_RITMO = '¿Qué tan rápido quieres subir?';

export const NOMBRE_RITMO: Record<Ritmo, string> = { despacio: 'Despacio', rapido: 'Más rápido' };

/** Las dos opciones de ritmo, con las kcal de más y los kilos al mes según lo que gasta la persona. */
export function opcionesRitmo(gastoKcal: number): { valor: Ritmo; titulo: string; detalle: string }[] {
  return (['despacio', 'rapido'] as const).map((r) => {
    const extra = Math.round((gastoKcal * AJUSTE_SUBIR[r]) / 10) * 10;
    // Espacios que no se parten: el número y su unidad quedan en el mismo renglón.
    const kilos = `${decimal(kilosAlMes(extra))}\u00a0kg`;
    const kcal = `${entero(extra)}\u00a0kcal`;
    return {
      valor: r,
      titulo: NOMBRE_RITMO[r],
      detalle:
        r === 'despacio'
          ? `Unas ${kcal} más al día. Subes cerca de ${kilos} al mes, con menos grasa.`
          : `Unas ${kcal} más al día. Subes cerca de ${kilos} al mes, pero también más grasa.`,
    };
  });
}

/** Lista de opciones grandes (una por renglón). */
export function ListaOpciones<T extends string>({
  opciones, valor, alElegir,
}: {
  opciones: { valor: T; titulo: string; detalle?: string }[];
  valor?: T;
  alElegir: (v: T) => void;
}) {
  return (
    <div className="opciones" role="radiogroup">
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="radio"
          aria-checked={valor === o.valor}
          className={`opcion ${valor === o.valor ? 'activa' : ''}`}
          onClick={() => alElegir(o.valor)}
        >
          <span>
            <strong>{o.titulo}</strong>
            {o.detalle && <small>{o.detalle}</small>}
          </span>
          <span className="opcion-marca" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
