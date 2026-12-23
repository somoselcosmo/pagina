import { isoDe, MESES } from '../../base/fechas';
import { ajuste, edad, kilosAlMes, MAYOR_DE_EDAD, VASO, VASOS } from './cuentas';
import { decimal, litros, redondo } from './porciones';
import Rueda, { type OpcionRueda } from './Rueda';
import type { Actividad, Objetivo, Ritmo, Sexo } from './tipos';

/* Lo que se escoge en la bienvenida y en los ajustes: las ruedas y las listas de opciones. */

const rango = (desde: number, hasta: number) => Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);
const numeros = (desde: number, hasta: number): OpcionRueda<number>[] =>
  rango(desde, hasta).map((n) => ({ valor: n, texto: String(n) }));

/** Donde empieza la rueda del peso si todavía no se sabe ninguno. */
export const PESO_INICIAL = 65;
const EDAD_MAXIMA = 100;
const diasDelMes = (mes: number, anio: number) => new Date(anio, mes + 1, 0).getDate();

/** Donde empiezan las ruedas de la fecha: el 1 de enero de hace 25 años. */
export const fechaPorDefecto = (hoy: string) => `${Number(hoy.slice(0, 4)) - 25}-01-01`;

/** La fecha de nacimiento con tres ruedas: día, mes y año. Dice la edad mientras se escoge. */
export function SelectorFecha({ valor, hoy, alCambiar }: { valor: string; hoy: string; alCambiar: (iso: string) => void }) {
  const [a, m, d] = valor.split('-').map(Number);
  const anioActual = Number(hoy.slice(0, 4));
  const maxDia = diasDelMes(m - 1, a);
  const poner = (anio: number, mes: number, dia: number) =>
    alCambiar(isoDe(new Date(anio, mes - 1, Math.min(dia, diasDelMes(mes - 1, anio)))));
  const anios = edad(valor, hoy);

  return (
    <div className="av-selector">
      <div className="av-ruedas">
        <Rueda etiqueta="Día" ancho="22%" opciones={numeros(1, maxDia)} valor={Math.min(d, maxDia)} alCambiar={(v) => poner(a, m, v)} />
        <Rueda
          etiqueta="Mes"
          ancho="44%"
          opciones={MESES.map((texto, i) => ({ valor: i + 1, texto }))}
          valor={m}
          alCambiar={(v) => poner(a, v, d)}
        />
        <Rueda
          etiqueta="Año"
          ancho="30%"
          opciones={numeros(Math.min(a, anioActual - EDAD_MAXIMA), Math.max(a, anioActual - MAYOR_DE_EDAD)).reverse()}
          valor={a}
          alCambiar={(v) => poner(v, m, d)}
        />
      </div>
      <p className="av-selector-nota">{anios >= MAYOR_DE_EDAD ? `Tienes ${anios} años` : `La fórmula es para mayores de ${MAYOR_DE_EDAD} años`}</p>
    </div>
  );
}

/** La altura, en centímetros. */
export function SelectorAltura({ valor, alCambiar }: { valor: number; alCambiar: (cm: number) => void }) {
  return (
    <div className="av-selector">
      <div className="av-ruedas">
        <Rueda etiqueta="Altura en centímetros" ancho="40%" opciones={numeros(120, 220)} valor={valor} alCambiar={alCambiar} />
        <span className="av-ruedas-unidad">cm</span>
      </div>
      <p className="av-selector-nota">{(valor / 100).toFixed(2).replace('.', ',')} m</p>
    </div>
  );
}

const DECIMALES = rango(0, 9).map((n) => ({ valor: n, texto: `,${n}` }));

/** El peso en kilos, con un decimal: dos ruedas, los kilos y las décimas. */
export function SelectorPeso({ valor, alCambiar }: { valor: number; alCambiar: (kg: number) => void }) {
  const kilos = Math.floor(valor + 1e-9);
  const decimas = Math.round((valor - kilos) * 10);
  return (
    <div className="av-selector">
      <div className="av-ruedas">
        <Rueda etiqueta="Kilos" ancho="34%" opciones={numeros(Math.min(30, kilos), Math.max(200, kilos))} valor={kilos} alCambiar={(k) => alCambiar(k + decimas / 10)} />
        <Rueda etiqueta="Décimas de kilo" ancho="22%" opciones={DECIMALES} valor={decimas} alCambiar={(dd) => alCambiar(kilos + dd / 10)} />
        <span className="av-ruedas-unidad">kg</span>
      </div>
    </div>
  );
}

/** La meta de agua en vasos de 250 ml. Se guarda en ml. */
export function SelectorVasos({ valor, alCambiar }: { valor: number; alCambiar: (ml: number) => void }) {
  const vasos = Math.round(valor / VASO);
  return (
    <div className="av-selector">
      <div className="av-ruedas">
        <Rueda
          etiqueta="Vasos de agua al día"
          ancho="34%"
          opciones={numeros(VASOS.min, VASOS.max)}
          valor={vasos}
          alCambiar={(v) => alCambiar(v * VASO)}
        />
        <span className="av-ruedas-unidad">vasos</span>
      </div>
      <p className="av-selector-nota">{litros(vasos * VASO)} litros al día</p>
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

export const PREGUNTA_OBJETIVO = '¿Qué quieres lograr?';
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
    const extra = Math.round((gastoKcal * ajuste('subir', r)) / 10) * 10;
    // Espacios que no se parten: el número y su unidad quedan en el mismo renglón.
    const kilos = `${decimal(kilosAlMes(extra))}\u00a0kg`;
    const kcal = `${redondo(extra)}\u00a0kcal`;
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

interface PropsLista<T> {
  etiqueta: string;
  opciones: { valor: T; titulo: string; detalle?: string }[];
  valor?: T;
  alElegir: (v: T) => void;
}

/** Las opciones grandes, una por renglón. */
export function ListaOpciones<T extends string>({ etiqueta, opciones, valor, alElegir }: PropsLista<T>) {
  return (
    <div className="av-opciones" role="radiogroup" aria-label={etiqueta}>
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="radio"
          aria-checked={valor === o.valor}
          className={`av-opcion ${valor === o.valor ? 'av-activa' : ''}`}
          onClick={() => alElegir(o.valor)}
        >
          <span>
            <strong>{o.titulo}</strong>
            {o.detalle && <small>{o.detalle}</small>}
          </span>
          <span className="av-opcion-marca" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
